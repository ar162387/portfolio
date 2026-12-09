import { NextRequest, NextResponse } from "next/server";
import type { SessionToken } from "@fishaudio/agent-react";

const headers = { "Cache-Control": "no-store" };

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

export async function createFishDemoSession(request: NextRequest, agentId: string | undefined) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return error("Invalid origin.", 403);
  }

  const apiKey = process.env.FISH_API_KEY;
  if (!apiKey || !agentId) return error("The demo is temporarily unavailable.", 503);

  try {
    const response = await fetch("https://api.fish.audio/v1/agent/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ agent_id: agentId }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      console.warn("Fish demo session request failed", { status: response.status });
      if (response.status === 429) return error("The demo is busy. Try again in a moment.", 429);
      return error("The demo is temporarily unavailable.", 503);
    }

    const session = await response.json() as SessionToken;
    return NextResponse.json(session, { headers });
  } catch {
    return error("Couldn’t connect to the demo. Please try again.", 503);
  }
}
