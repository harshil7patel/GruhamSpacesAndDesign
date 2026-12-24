export function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(" ");
}

/** Allow only safe relative paths or http(s) URLs to prevent javascript: XSS. */
export function safeHref(raw: string | null | undefined, fallback = "/contact"): string {
  const value = (raw ?? "").trim();
  if (!value) return fallback;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return value;
    }
  } catch {
    // Reject malformed or dangerous schemes
  }
  return fallback;
}
