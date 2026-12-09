import type { Metadata } from "next";
import { FishDemoCall } from "@/components/studio/FishDemoCall";

export const metadata: Metadata = {
  title: "Vibe Coderz Voice Demo",
  description: "Talk with the Vibe Coderz voice agent.",
  robots: { index: false, follow: false },
};

export default function FishDemoPage() {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-8 sm:py-20">
      <h1 className="text-center text-4xl font-semibold tracking-tight sm:text-5xl">
        Vibe Coderz Voice Demo
      </h1>
      <p className="mt-3 text-center text-sm text-[var(--muted)]">
        Ask about AI receptionists or custom CRM software.
      </p>
      <FishDemoCall />
      <p className="text-center text-xs text-[var(--muted)]">
        Fish Audio processes your microphone audio and stores a call transcript.
      </p>
    </section>
  );
}
