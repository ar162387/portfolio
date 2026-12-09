import { DeliveryBlueprint } from "@/components/studio/Experience";
import { notFound } from "next/navigation";
import Link from "next/link";
import { services } from "@/data/studio";
import { PageIntro, Label, Button, CTA } from "@/components/studio/Shared";
import {
  pageMetadata,
  jsonLd,
  absolute,
  organizationId,
  areaServed,
  breadcrumbLd,
} from "@/lib/seo";
import { CareSection } from "@/components/studio/VoiceSections";
import { HeroDemo } from "@/components/studio/HeroDemo";
import { industries } from "@/data/industries";
import { CallToJob, MissedCalls } from "@/components/studio/HomeVisuals";
// Only the two current services are valid routes, including direct URL visits.
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  return s
    ? pageMetadata(s.seoTitle, s.seoDescription, `/services/${slug}`)
    : { title: "Service not found" };
}
export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumbs shell">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/services">Services</Link>
        <span>/</span>
        <span>{s.name}</span>
      </nav>
      <PageIntro
        label={s.slug === "voice-agents" ? "AI VOICE RECEPTIONISTS / THE FRONT DESK" : "CUSTOM CRM & SOFTWARE / BEHIND THE DESK"}
        title={s.slug === "voice-agents" ? "You’re needed elsewhere. Your callers still need you." : "The call is over. The admin doesn’t have to take all day."}
        description={s.summary}
      />
      {s.slug === "voice-agents" ? <MissedCalls /> : <CallToJob heading={<>From enquiry to <em>paid invoice.</em></>} />}
      <section className="detail-layout shell">
        <div className="detail-body">
          <h2>{s.slug === "voice-agents" ? "A receptionist built around your working day." : "From enquiry to booking and invoice."}</h2>
          <p>{s.detail}</p>
          <h2>{s.slug === "voice-agents" ? "What goes into a useful call." : "What your team needs to get the job done."}</h2>
          <DeliveryBlueprint
            items={s.deliverables}
            group={s.group}
            service={s.slug}
          />
          <Link href="/work" className="text-link">
            Explore our project work ↗
          </Link>
        </div>
        <aside className="detail-aside">
          <Label>IS THIS FOR YOU?</Label>
          <h3>A good fit for</h3>
          <p>{s.fit}</p>
          <Button href={s.slug === "voice-agents" ? "/contact" : "/contact?service=software"}>{s.slug === "voice-agents" ? "Request your demo" : "Discuss your workflow"}</Button>
        </aside>
      </section>
      {s.slug === "voice-agents" && <><section className="service-demo shell"><HeroDemo /></section><section className="shell page-content"><Label>BY BUSINESS</Label><div className="industry-links">{industries.map((x) => <Link key={x.slug} href={`/ai-receptionist/${x.slug}`}>AI receptionist for {x.name.toLowerCase()}</Link>)}</div></section><CareSection /></>}
      <section className="shell page-content">
        <Label>{s.slug === "voice-agents" ? "SOFTWARE FOR THE NEXT STEP" : "HELP WITH THE FIRST ENQUIRY"}</Label>
        <div className="service-links">
          {services
            .filter((x) => x.slug !== s.slug)
            .map((x) => (
              <Link key={x.slug} href={`/services/${x.slug}`}>
                {x.name}
                <span>↗</span>
              </Link>
            ))}
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@graph": [
              {
                "@type": "Service",
                "@id": absolute(`/services/${s.slug}#service`),
                name: s.name,
                serviceType:
                  s.slug === "voice-agents"
                    ? "AI voice receptionist"
                    : "Custom software development",
                description: s.seoDescription,
                url: absolute(`/services/${s.slug}`),
                provider: { "@id": organizationId() },
                areaServed,
              },
              breadcrumbLd([
                { name: "Home", path: "/" },
                { name: "Services", path: "/services" },
                { name: s.name, path: `/services/${s.slug}` },
              ]),
            ],
          }),
        }}
      />
      <CTA software={s.slug === "custom-software"} />
    </>
  );
}
