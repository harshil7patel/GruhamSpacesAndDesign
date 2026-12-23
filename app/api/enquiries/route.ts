import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const spaceType = String(body?.spaceType ?? "").trim();
    const message = String(body?.message ?? "").trim();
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

    if (phone.length < 6 || phone.length > 40) {
      return NextResponse.json(
        { error: "Please enter a valid phone or WhatsApp number." },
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
            "Database is not connected yet. Add NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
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
