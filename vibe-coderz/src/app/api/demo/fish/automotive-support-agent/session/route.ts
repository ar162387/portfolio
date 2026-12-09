import type { NextRequest } from "next/server";
import { createFishDemoSession } from "@/lib/fish-demo-session";

export const runtime = "nodejs";

export function POST(request: NextRequest) {
  return createFishDemoSession(request, process.env.FISH_AUTOMOTIVE_AGENT_ID);
}
