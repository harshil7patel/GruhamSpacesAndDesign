import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  // Prune stale buckets periodically to keep memory bounded
  if (rateBuckets.size > 500) {
    for (const [key, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }

  const recent = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    return { limited: true, retryAfterSec };
  }

  recent.push(now);
  rateBuckets.set(ip, recent);
  return { limited: false, retryAfterSec: 0 };
}

function stripControlChars(value: string, preserveNewlines = false): string {
  return preserveNewlines
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim()
    : value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim();
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { error: "Unsupported content type." },
        { status: 415 }
      );
    }

    const ip = getClientIp(request);
    const { limited, retryAfterSec } = isRateLimited(ip);
    if (limited) {
      return NextResponse.json(
        { error: "Too many enquiries submitted. Please wait a few minutes or message us on WhatsApp." },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSec) },
        }
      );
    }

    const rawText = await request.text();
    if (rawText.length > 16_000) {
      return NextResponse.json(
        { error: "Request payload is too large." },
        { status: 413 }
      );
    }

    const body = JSON.parse(rawText) as Record<string, unknown>;
    const name = stripControlChars(String(body?.name ?? ""));
    const phone = stripControlChars(String(body?.phone ?? ""));
    const email = stripControlChars(String(body?.email ?? ""));
    const spaceType = stripControlChars(String(body?.spaceType ?? ""));
    const message = stripControlChars(String(body?.message ?? ""), true);
    const website = String(body?.website ?? "").trim(); // Honeypot

    // Silently accept if honeypot is filled (bot trap)
    if (website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (name.length < 1 || name.length > 120) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 }
      );
    }

    if (!/^[+\d\s().-]{6,40}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone or WhatsApp number." },
        { status: 400 }
      );
    }

    if (email && (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (spaceType.length < 1 || spaceType.length > 100) {
      return NextResponse.json(
        { error: "Please choose or enter an enquiry topic." },
        { status: 400 }
      );
    }

    if (message.length < 1 || message.length > 3000) {
      return NextResponse.json(
        { error: "Please share a few details about your space." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        {
          error:
            "Enquiry service is temporarily unavailable. Please reach us directly on WhatsApp.",
        },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("enquiries").insert({
      name,
      phone,
      email: email || null,
      space_type: spaceType,
      message,
    });

    if (error) {
      return NextResponse.json(
        { error: "Could not save enquiry. Please try again or use WhatsApp." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}
