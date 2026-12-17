import { About } from "@/components/ticket/About";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "About Vibecoderzz: a team of three in London and Lahore",
  "Rana Ahmad, Shah Abdur Rehman and Ali Haider build websites, apps and software from Central London and Lahore. Show us how you work and try a first version.",
  "/about",
);

export default function AboutPage() {
  return <About full />;
}
