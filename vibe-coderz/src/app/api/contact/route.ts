import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

// Saves a contact form message in the private lead dashboard.
export async function POST(request: NextRequest) {
  const backend = process.env.VOICE_AGENT_URL?.replace(/\/$/, "");
  const token = process.env.VOICE_AGENT_TOKEN;
  try {
    if (new URL(request.headers.get("origin") || "").host !== request.headers.get("host")) return fail("Invalid origin.", 403);
  } catch {
    return fail("Invalid origin.", 403);
  }
  if (!request.headers.get("content-type")?.includes("application/json")) return fail("Expected JSON.", 415);
  const raw = await request.text();
  if (raw.length > 8000) return fail("Request too large.", 413);
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
  } catch {
    return fail("Invalid JSON.", 400);
  }
  // People never see this field. Programs that fill it in are told it worked.
  if (text(input.website, 10)) return NextResponse.json({ ok: true });
  if (!backend || !token) {
    console.error("Contact form is missing backend configuration");
    return fail("Unavailable.", 503);
  }
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    const response = await fetch(`${backend}/contact`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message_id: text(input.id, 36),
        // The address itself is never sent on or stored.
        visitor: createHmac("sha256", token).update(address).digest("hex"),
        need: text(input.need, 120),
        text: text(input.details, 2000),
        name: text(input.name, 80),
        reply_to: text(input.replyTo, 254),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return NextResponse.json({ ok: true });
    console.error("Contact backend rejected the message", { status: response.status });
    return response.status === 422 ? fail("Check your name and how we can reply.", 422) : fail("Unavailable.", response.status === 429 ? 429 : 503);
  } catch (cause) {
    console.error("Contact message failed", { errorType: cause instanceof Error ? cause.name : "unknown" });
    return fail("Unavailable.", 503);
  }
}
