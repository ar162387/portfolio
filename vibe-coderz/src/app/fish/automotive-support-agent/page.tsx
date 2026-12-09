import type { Metadata } from "next";
import { FishDemoCall } from "@/components/studio/FishDemoCall";

export const metadata: Metadata = {
  title: "Automotive Support Agent",
  description: "Try the automotive support voice agent.",
  robots: { index: false, follow: false },
};

export default function AutomotiveSupportAgentPage() {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-8 sm:py-20">
      <h1 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">
        Automotive Support Agent
      </h1>
      <FishDemoCall
        agentLabel="Automotive Support"
        sessionEndpoint="/api/demo/fish/automotive-support-agent/session"
      />
      <p className="text-center text-xs text-[var(--muted)]">
        Fish Audio processes your microphone audio and stores a call transcript.
      </p>
    </section>
  );
}
