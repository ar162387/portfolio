import { Questions } from "@/components/ticket/Questions";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Questions about websites, software, apps and AI",
  "Plain answers about price, timing, AI receptionists, apps and working with us from the UK, US or Pakistan.",
  "/questions",
);

export default function QuestionsPage() {
  return <Questions full />;
}
