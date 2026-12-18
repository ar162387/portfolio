"use client";

import { useState } from "react";
import Link from "next/link";
import { House, Scissors, Warehouse, Wrench } from "lucide-react";
import { VoiceAssistant } from "../studio/VoiceAssistant";
import { industries } from "@/data/industries";
import { nicheDemos } from "@/lib/niche-demos";
import s from "./Agents.module.css";

const icons = { roofers: House, "heating-plumbing": Wrench, "garage-doors": Warehouse, salons: Scissors };
const agents = industries.map((trade) => ({
  slug: trade.slug,
  niche: trade.demo,
  Icon: icons[trade.demo],
  name: trade.name,
  // "It answers while your hands are full." + "Your name, postcode…"
  text: `${trade.line} It asks for ${trade.asks[0].toLowerCase()}${trade.asks.slice(1)}`,
  title: nicheDemos[trade.demo].business,
  prompt: `You’re the customer. Try “${trade.say}”`,
}));

// Choose who to call. The call box is ready at once.
export function Agents() {
  const [index, choose] = useState(0);
  const agent = agents[index];
  return (
    <section className={`sheet ${s.agents}`} id="agent">
      <div className={s.words}>
        <h2 className="title">Call one of our AI receptionists.</h2>
        <p aria-live="polite">{agent.text}</p>
      </div>
      <div className={s.side}>
        <div className={s.box} data-agent>
          <div className={s.chips} role="group" aria-label="Choose who to call">
            {agents.map(({ name, Icon }, i) => (
              <button key={name} type="button" aria-pressed={i === index} onClick={() => choose(i)}>
                <Icon aria-hidden />{name}
              </button>
            ))}
          </div>
          <VoiceAssistant key={agent.name} niche={agent.niche} title={agent.title} prompt={agent.prompt} inline />
        </div>
        <p><Link href={`/ai-receptionist/${agent.slug}`}>How it works for {agent.name.toLowerCase()}</Link></p>
        <p>We save the text of the call. <Link href="/privacy">Privacy</Link></p>
      </div>
    </section>
  );
}
