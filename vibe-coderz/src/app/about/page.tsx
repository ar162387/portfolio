import { StudioPrinciples } from "@/components/studio/Experience";
import { PageIntro, Process, CTA } from "@/components/studio/Shared";
import { CallToJob, KeywordStrip } from "@/components/studio/HomeVisuals";
import { pageMetadata } from "@/lib/seo";
import { FounderNote } from "@/components/studio/VoiceSections";
export const metadata = pageMetadata(
  "Shah Abdur Rehman, Founder",
  "Meet Shah Abdur Rehman, founder of Vibecoderzz, who builds AI receptionists and custom CRM, booking and invoicing software for service businesses.",
  "/about",
);
export default function About() {
  return (
    <>
      <PageIntro
        label="THE STUDIO / OUR POINT OF VIEW"
        title="There’s a person behind the agent."
        description="I’m Shah Abdur Rehman. I build AI receptionists, CRM and business software for service businesses."
      />
      <KeywordStrip
        label="What I have built"
        items={["AI voice receptionists", "CRM software", "Booking & invoicing", "Building management", "Restaurant operations", "Mobile apps", "Location-based shopping", "Workflow automation"]}
      />
      <FounderNote />
      <CallToJob heading={<>What I <em>build.</em></>} />
      <StudioPrinciples />
      <Process />
      <CTA />
    </>
  );
}
