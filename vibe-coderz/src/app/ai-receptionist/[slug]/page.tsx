import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { DiscoveryCallLink } from "@/components/studio/DiscoveryCallLink";
import { HeroDemo } from "@/components/studio/HeroDemo";
import { JobSheet, MissedCalls } from "@/components/studio/HomeVisuals";
import { Label, CTA } from "@/components/studio/Shared";
import { industries, findIndustry } from "@/data/industries";
import { pageMetadata, jsonLd, absolute, organizationId, areaServed, breadcrumbLd } from "@/lib/seo";

// Only the industries listed in src/data/industries.ts are valid routes.
export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = findIndustry(slug);
  return i ? pageMetadata(i.seoTitle, i.seoDescription, `/ai-receptionist/${slug}`) : { title: "Not found" };
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = findIndustry(slug);
  if (!i) notFound();
  const path = `/ai-receptionist/${i.slug}`;
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumbs shell">
        <Link href="/">Home</Link><span>/</span>
        <Link href="/services/voice-agents">AI receptionists</Link><span>/</span>
        <span>{i.name}</span>
      </nav>
      <section className="hero voice-hero industry-hero shell">
        <div className="hero-topline"><Label>{i.label}</Label><span className="availability"><i /> USA · UK · Australia</span></div>
        <div className="hero-body">
          <div className="hero-copy">
            <h1>{i.h1[0]}<br /><em>{i.h1[1]}</em></h1>
            <p>{i.intro}</p>
            <div className="hero-actions">
              <DiscoveryCallLink className="button orange-button">Book a free demo <ArrowUpRight size={18} /></DiscoveryCallLink>
              <Link className="text-link" href="/services/voice-agents">How it works <ArrowUpRight size={17} /></Link>
            </div>
          </div>
          <HeroDemo only={i.demo} />
        </div>
      </section>
      <MissedCalls moments={i.moments} />
      <JobSheet title={i.sheetTitle} fields={i.sheet} badge={i.urgentLabel} after={i.after} />
      <section className="faq-section industry-faq shell">
        <Label>QUESTIONS</Label>
        <div>{i.faqs.map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div>
      </section>
      <section className="shell page-content">
        <Label>OTHER BUSINESSES</Label>
        <div className="industry-links">
          {industries.filter((x) => x.slug !== i.slug).map((x) => <Link key={x.slug} href={`/ai-receptionist/${x.slug}`}>AI receptionist for {x.name.toLowerCase()}</Link>)}
          <Link href="/services/custom-software">CRM & business software</Link>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@graph": [
              {
                "@type": "Service",
                "@id": absolute(`${path}#service`),
                name: i.seoTitle,
                serviceType: "AI receptionist",
                description: i.seoDescription,
                url: absolute(path),
                provider: { "@id": organizationId() },
                areaServed,
                audience: { "@type": "BusinessAudience", name: i.name },
              },
              breadcrumbLd([
                { name: "Home", path: "/" },
                { name: "AI receptionists", path: "/services/voice-agents" },
                { name: i.name, path },
              ]),
            ],
          }),
        }}
      />
      <CTA />
    </>
  );
}
