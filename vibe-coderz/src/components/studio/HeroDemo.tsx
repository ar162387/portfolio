"use client";

import { useState } from "react";
import type { NicheKey } from "@/lib/niche-demos";
import { VoiceAssistant } from "./VoiceAssistant";

const demos: { key: NicheKey; label: string; hint: string }[] = [
  { key: "heating-plumbing", label: "Plumbing & heating", hint: "Try: “I’ve got no hot water.”" },
  { key: "garage-doors", label: "Garage doors", hint: "Try: “My door is stuck halfway.”" },
  { key: "salons", label: "Salon", hint: "Try: “Can I book a cut and blow-dry?”" },
];

export function HeroDemo() {
  const [active, setActive] = useState(demos[0]);
  return (
    <div className="hero-demo" id="try">
      <span className="hero-tag t1" aria-hidden="true"><i /> Answering now</span>
      <span className="hero-tag t2" aria-hidden="true">✓ Booked · Thu 2:30</span>
      <span className="hero-tag t3" aria-hidden="true">Saved to CRM</span>
      <div className="hero-demo-top">
        <span className="hero-demo-live"><i aria-hidden="true" /> Live demo</span>
        <h2>Call a sample receptionist</h2>
      </div>
      <div className="hero-demo-chips" role="group" aria-label="Choose a business type">
        {demos.map((d) => (
          <button key={d.key} type="button" aria-pressed={active.key === d.key} onClick={() => setActive(d)}>{d.label}</button>
        ))}
      </div>
      <p className="hero-demo-hint">{active.hint}</p>
      <VoiceAssistant key={active.key} niche={active.key} inline compact />
    </div>
  );
}
