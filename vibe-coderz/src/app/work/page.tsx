import Link from "next/link";
import { projects } from "@/data/portfolio";
import { offers } from "@/data/offer";
import { Work } from "@/components/ticket/Work";
import css from "@/components/ticket/Portfolio.module.css";
import { pageMetadata, jsonLd, breadcrumbLd } from "@/lib/seo";

export const metadata = pageMetadata(
  "Our work: websites, software, apps and AI",
  "See websites, shops, apps, business software and AI working. Watch both sides of an order or try the AI receptionist.",
  "/work",
);

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const { service } = await searchParams;
  const offer = offers.find((o) => o.slug === service);
  return (
    <section className="sheet">
      <h1 className="title">Our work</h1>
      <nav className={css.filters} aria-label="Filter work by service">
        <Link href="/work" aria-current={!offer ? "page" : undefined}>
          All
        </Link>
        {offers.map((o) => (
          <Link
            key={o.slug}
            href={`/work?service=${o.slug}`}
            aria-current={offer === o ? "page" : undefined}
          >
            {o.name}
          </Link>
        ))}
      </nav>
      {offer ? (
        <Work eager lead={offer.works.length % 2 === 1} ids={offer.works} />
      ) : (
        <>
          <Work eager lead ids={projects.filter((p) => p.level === "featured").map((p) => p.id)} />
          <Work small ids={projects.filter((p) => p.level !== "featured").map((p) => p.id)} />
        </>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbLd([
              { name: "Home", path: "/" },
              { name: "Our work", path: "/work" },
            ]),
          ),
        }}
      />
    </section>
  );
}
