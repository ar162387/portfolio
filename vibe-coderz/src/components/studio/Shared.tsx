import Link from "next/link";
import { Brand } from "./Brand";
import { DiscoveryCallLink } from "./DiscoveryCallLink";
import { MethodJourney, MotionControl } from "./Experience";
import { ArrowUpRight, AudioLines, Database, Workflow } from "lucide-react";
import { studio } from "@/data/studio";
import { PhoneContacts } from "./PhoneContacts";
import { ThemeControl } from "./ThemeControl";
export function Button({
  href,
  children,
  light = false,
}: {
  href: string;
  children: React.ReactNode;
  light?: boolean;
}) {
  if (href.split("?")[0] === "/contact") {
    return <DiscoveryCallLink className={`button ${light ? "light-button" : "orange-button"}`}>{children}<ArrowUpRight size={18} /></DiscoveryCallLink>;
  }
  return (
    <Link
      className={`button ${light ? "light-button" : "orange-button"}`}
      href={href}
    >
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="orange-dot" />
      {children}
    </p>
  );
}
export function PageIntro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <section className="page-intro shell">
      <Label>{label}</Label>
      <h1>{title}</h1>
      <p className="intro-description">{description}</p>
    </section>
  );
}
export function ServicesSection() {
  const offers = [
    { Icon: AudioLines, title: "AI receptionist", text: "Answers calls, takes details and books appointments.", href: "/services/voice-agents", link: "AI receptionists" },
    { Icon: Database, title: "CRM & business software", text: "Customers, jobs and invoices in one place.", href: "/services/custom-software", link: "CRM & business software" },
    { Icon: Workflow, title: "Automation", text: "Connects the two, so call details land where you work.", href: null, link: null },
  ];
  return (
    <section className="services-section shell" id="services">
      <h2 className="simple-heading">What we <em>build.</em></h2>
      <div className="simple-offers">
        {offers.map(({ Icon, title, text, href, link }) => (
          <article key={title}>
            <Icon size={30} strokeWidth={1.3} />
            <h3>{title}</h3>
            <p>{text}</p>
            {href && <Link className="text-link" href={href}>{link} <ArrowUpRight size={16} /></Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
export function Process() {
  return <MethodJourney />;
}
export function CTA({ software = false }: { software?: boolean }) {
  return (
    <section className="cta-section">
      <div className="shell cta-inner">
        <div>
          <h2>{software ? <>Where does the work <em>get stuck?</em></> : <>Hear it with <em>your business.</em></>}</h2>
          <ul className="cta-trust">
            <li>You talk to the person building it</li>
            <li>Tested with you before launch</li>
            <li>Changes when you need them</li>
          </ul>
        </div>
        <div>
          <p className="cta-line">{software ? "Show us the spreadsheet. We’ll find the first fix." : "Tell us what callers ask. We’ll set up a demo."}</p>
          <Button href={software ? "/contact?service=software" : "/contact"}>{software ? "Discuss your workflow" : "Book a free demo"}</Button>
        </div>
        <span className="cta-orbit" aria-hidden="true" />
      </div>
    </section>
  );
}
export function Footer() {
  return (
    <footer className="footer shell">
      <div className="footer-top">
        <Link href="/" className="wordmark">
          <Brand />
        </Link>
        <p>
          AI receptionists.
          <br />
          Custom booking & invoicing software.
        </p>
        <div>
          <a href={`mailto:${studio.email}`}>{studio.email} ↗</a>
          <PhoneContacts placement="footer" />
          <span>Serving businesses in the USA, UK & Australia</span>
          <a href="https://www.instagram.com/vibecoderzai/" target="_blank" rel="noopener noreferrer">Follow the founder · @vibecoderzai ↗</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Vibecoderzz</span>
        <nav aria-label="Footer navigation">
          <Link href="/services">Services</Link>
          <Link href="/work">Work</Link>
          <Link href="/about">Studio</Link>
          <DiscoveryCallLink>Contact</DiscoveryCallLink>
          <Link href="/privacy">Privacy</Link>
          <a href="#cookie-settings">Cookie settings</a>
        </nav>
      </div>
      <div className="footer-preferences">
        <span>Appearance</span>
        <ThemeControl />
        <MotionControl />
      </div>
    </footer>
  );
}
