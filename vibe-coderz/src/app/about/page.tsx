import { About } from "@/components/ticket/About";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "About",
  "Meet the people at Vibecoderzz, a studio in London and Lahore that builds websites, business software, apps and AI.",
  "/about",
);

export default function AboutPage() {
  return <About full />;
}
