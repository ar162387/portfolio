import { DiscoveryCallAutoOpen, DiscoveryCallLink } from "@/components/studio/DiscoveryCallLink";
import { ArrowUpRight, Moon, PhoneIncoming, Users } from "lucide-react";
import { HeroDemo } from "@/components/studio/HeroDemo";
import { CareSection, FounderNote } from "@/components/studio/VoiceSections";
import { Label, ServicesSection, Process, CTA } from "@/components/studio/Shared";

export const metadata = { alternates: { canonical: "/" } };

const questions = [
  ["Does this replace our receptionist?", "It can cover routine enquiries when your team is busy, or provide agreed after-hours coverage. We decide what stays with your staff and when the agent should hand over. Your team remains part of the call flow."],
  ["Can it actually book an appointment?", "Where your calendar supports the required integration, we can build and test direct booking. Otherwise, the agent captures a request for your team to confirm. Callers should always know which one has happened."],
  ["What if it doesn't know the answer?", "We define the information it can use and the questions that go to a person. The next step may be a transfer or a callback request, depending on your coverage and phone setup."],
  ["Will we need a new CRM?", "Only if your current workflow needs one. We review your existing tools first. Custom CRM, booking and invoicing software is a separately scoped project."],
  ["What does it cost?", "The quote depends on your call flow, integrations, usage and support needs. We agree setup costs, ongoing care, included usage and any overage rate before launch. Bring your call volumes if you have them."],
  ["Do you only work in one industry?", "We work across Home Services and Health & Beauty in the USA, UK and Australia. The call flow is tailored to your business. We check the fit of each workflow and integration together."],
];

export default function Home() {
  return <>
    <DiscoveryCallAutoOpen />
    <section className="hero voice-hero shell">
      <div className="hero-topline"><Label>AI RECEPTIONISTS · CRM · AUTOMATION</Label><span className="availability"><i /> USA · UK · Australia</span></div>
      <div className="hero-body">
        <div className="hero-copy">
          <h1>An AI receptionist<br /><em>that answers your calls.</em></h1>
          <p>For trades, salons and clinics. It answers questions, takes details and books jobs while you work.</p>
          <div className="hero-actions"><DiscoveryCallLink className="button orange-button">Book a free demo <ArrowUpRight size={18} /></DiscoveryCallLink><a className="text-link" href="#services">What we build <ArrowUpRight size={17} /></a></div>
        </div>
        <HeroDemo />
      </div>
    </section>
    <section className="voice-coverage shell" id="coverage">
      <h2 className="simple-heading">Calls you can’t take, <em>answered.</em></h2>
      <div className="voice-coverage-grid">
        <article><PhoneIncoming size={25} strokeWidth={1.4} /><h3>On a job</h3></article>
        <article><Users size={25} strokeWidth={1.4} /><h3>With a customer</h3></article>
        <article><Moon size={25} strokeWidth={1.4} /><h3>After hours</h3></article>
      </div>
    </section>
    <ServicesSection />
    <CareSection />
    <FounderNote />
    <Process />
    <section className="faq-section shell"><Label>QUESTIONS</Label><div>{questions.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></section>
    <CTA />
  </>;
}
