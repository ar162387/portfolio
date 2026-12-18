import { NextRequest, NextResponse } from "next/server";
import { groups, steps, team } from "@/data/studio-facts";
import { offers } from "@/data/offer";
import { projects } from "@/data/portfolio";
import { services, studio } from "@/data/studio";
import { isNicheKey } from "@/lib/niche-demos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 40;

const unavailable = () => NextResponse.json({ error: "Voice is temporarily unavailable." }, { status: 503 });
// Use the same published offers and visible work as the website. Never trust client facts.
const studioServices = offers.map(({ name, slug, points, works }) => {
  const service = services.find((entry) => entry.slug === slug);
  const examples = projects.filter(({ id }) => works.includes(id))
    .map(({ name, line }) => `${name}: ${line}`);
  return {
    name,
    detail: [...points, service?.detail].filter(Boolean).join(" "),
    fit: [service?.fit, ...examples].filter(Boolean).join(" "),
  };
});

async function forward(request: NextRequest) {
  const backend = process.env.VOICE_AGENT_URL;
  const token = process.env.VOICE_AGENT_TOKEN;
  if (!backend || !token) {
    console.error("Voice signaling is missing backend configuration");
    return unavailable();
  }
  // Browser requests stay same-origin; the backend credential never reaches the client.
  const origin = request.headers.get("origin");
  let sameOrigin = false;
  try { sameOrigin = !!origin && new URL(origin).host === request.headers.get("host"); } catch { /* Invalid origin. */ }
  if (request.method !== "GET" && !sameOrigin) {
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  }
  try {
    let body: string | undefined;
    if (request.method !== "GET") {
      if (!request.headers.get("content-type")?.includes("application/json")) {
        return NextResponse.json({ error: "Expected JSON." }, { status: 415 });
      }
      const raw = await request.text();
      if (raw.length > 32_000) return NextResponse.json({ error: "Request too large." }, { status: 413 });
      let payload;
      try { payload = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return NextResponse.json({ error: "Invalid request." }, { status: 400 });
      }
      // Whitelist transport fields. Business context always comes from our published content.
      if (payload.requestData?.niche != null && !isNicheKey(payload.requestData.niche)) {
        return NextResponse.json({ error: "Unknown sample demo." }, { status: 400 });
      }
      body = JSON.stringify(request.method === "POST" ? {
        niche: payload.requestData?.niche,
        sdp: payload.sdp, type: payload.type, pc_id: payload.pc_id, restart_pc: payload.restart_pc,
        greet: payload.requestData?.greet !== false,
        conversation_id: payload.requestData?.conversation_id,
        session_token: payload.requestData?.session_token,
        recovery_attempt: payload.requestData?.recovery_attempt === 1 ? 1 : 0,
        channel: ["voice", "push_to_talk", "text"].includes(payload.requestData?.channel)
          ? payload.requestData.channel : "voice",
        studio_knowledge: payload.requestData?.niche ? { name: studio.name, email: studio.email, services: [] } : {
          name: studio.name,
          email: studio.email,
          services: studioServices,
          reference: JSON.stringify({
            locations: ["Central London, UK", "Wapda Town, Lahore, Pakistan"],
            founderEmail: "founder@vibecoderzz.com",
            team: team.map(({ name, role }) => ({ name, role })),
            process: steps.map(([, description]) => description),
            faq: groups,
          }),
        },
      } : { pc_id: payload.pc_id, candidates: payload.candidates });
    }
    const response = await fetch(new URL(request.method === "GET" ? "health" : "api/offer", `${backend.replace(/\/$/, "")}/`), {
      method: request.method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body, cache: "no-store", signal: AbortSignal.any([request.signal, AbortSignal.timeout(request.method === "GET" ? 4000 : 12000)]),
    });
    if (!response.ok) {
      console.error("Voice signaling backend rejected request", { method: request.method, status: response.status });
      const status = response.status === 429 ? 429 : response.status === 400 || response.status === 422 ? 400 : 503;
      return NextResponse.json({ error: status === 429 ? "The assistant is busy. Please try again shortly." : "Voice is temporarily unavailable." }, { status });
    }
    if (request.method === "GET") {
      const iceResponse = await fetch(new URL("ice", `${backend.replace(/\/$/, "")}/`), {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(4000),
      });
      const ice = iceResponse.ok ? await iceResponse.json() : { ice_servers: [] };
      return NextResponse.json({ available: true, iceServers: ice.ice_servers || [] });
    }
    if (response.status === 204) return new Response(null, { status: 204 });
    return NextResponse.json(await response.json());
  } catch (cause) {
    // Log only the failure category; URLs, credentials, SDP and transcripts stay private.
    console.error("Voice signaling request failed", { method: request.method, errorType: cause instanceof Error ? cause.name : "unknown" });
    return unavailable();
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
