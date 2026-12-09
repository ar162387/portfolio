import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ClipboardCheck, Headphones, SlidersHorizontal } from "lucide-react";
import { Label } from "./Shared";

export function CareSection() {
  const care = [
    { Icon: ClipboardCheck, title: "Your rules, set before launch" },
    { Icon: Headphones, title: "Calls checked for gaps" },
    { Icon: SlidersHorizontal, title: "Changes when you need them" },
  ];
  return <section className="voice-care-section shell" id="ongoing-care"><h2 className="simple-heading">Looked after <em>after launch.</em></h2><div className="voice-care-grid">{care.map(({ Icon, title }) => <article key={title}><Icon size={26} strokeWidth={1.4} /><h3>{title}</h3></article>)}</div></section>;
}

export function FounderNote() {
  return <section className="founder-note shell"><figure className="founder-portrait"><Image src="/images/shah-founder-portrait.png" alt="Shah Abdur Rehman, founder of Vibecoderzz, holding a telephone in a studio portrait" width={1122} height={1402} sizes="(max-width: 760px) calc(100vw - 48px), (max-width: 1100px) 38vw, 440px" /></figure><div><Label>SHAH ABDUR REHMAN / FOUNDER</Label><h2>I build it.<br /><em>Then I try to break it.</em></h2><p>I share the builds and the tests, so you can see how I work.</p><Link className="text-link" href="https://www.instagram.com/vibecoderzai/" target="_blank" rel="noopener noreferrer">See the work behind the work <ArrowUpRight size={16} /></Link></div></section>;
}
