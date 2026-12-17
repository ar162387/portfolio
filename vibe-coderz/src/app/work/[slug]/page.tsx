import Link from "next/link";
import { notFound } from "next/navigation";
import { VoiceAssistant } from "@/components/studio/VoiceAssistant";
import { ProjectDetail } from "@/components/ticket/Project";
import { projects } from "@/data/portfolio";
import { stories } from "@/data/portfolioStories";
import {
  absolute,
  pageMetadata,
  jsonLd,
  breadcrumbLd,
  organizationId,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.address.split("/").pop()! }));
}

async function getProject({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.address === "/work/" + slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await getProject(props);
  return pageMetadata(
    p.name + " · " + p.service,
    p.line + " " + stories[p.id].built,
    p.address,
  );
}

export default async function WorkDetail(props: Props) {
  const p = await getProject(props);
  const data = {
    "@graph": [
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Our work", path: "/work" },
        { name: p.name, path: p.address },
      ]),
      {
        "@type": "CreativeWork",
        name: p.name,
        description: p.line,
        url: absolute(p.address),
        creator: { "@id": organizationId() },
        image: p.stills.map((src) => absolute("/work/" + src)),
      },
    ],
  };
  return (
    <>
      <ProjectDetail project={p}>
        {p.id === "receptionist" && (
          <>
            <VoiceAssistant niche="garage-doors" inline compact />
            <p className="saved">We save the text of your call. <Link href="/privacy">Privacy</Link></p>
          </>
        )}
      </ProjectDetail>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
      />
    </>
  );
}
