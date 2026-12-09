import Link from "next/link";
import { notFound } from "next/navigation";
import { VoiceAssistant } from "@/components/studio/VoiceAssistant";
import { isNicheKey, nicheDemos } from "@/lib/niche-demos";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Try a sample receptionist", robots: { index: false, follow: false } };

export default async function NicheDemoPage({ params }: { params: Promise<{ niche: string }> }) {
  const { niche } = await params;
  if (niche === "sky-global-holidays" || !isNicheKey(niche)) notFound();
  const demo = nicheDemos[niche];
  if (niche === "sadia-khan-salon") return <section className="niche-demo-page salon-demo-page">
    <div className="salon-demo-heading"><span className="eyebrow">THE SALON FRONT DESK</span><span className="salon-demo-badge">اردو + English</span></div>
    <p className="salon-demo-location">GULBERG, LAHORE · HAIR &amp; BRIDAL</p>
    <h1>Sadia Khan<br /><em>Salon.</em></h1>
    <p className="salon-demo-intro" lang="ur" dir="rtl">آپ کے خاص دن کی تیاری، ایک بات سے شروع ہوتی ہے۔</p>
    <p className="salon-demo-description">A personalised voice receptionist demo. Speak naturally in Pakistani Urdu, with English just as you would use it in conversation.</p>
    <div className="salon-demo-services"><span>Bridal &amp; party makeup</span><span>Hair &amp; colour</span><span>Consultations</span></div>
    <div className="salon-demo-opening" lang="ur" dir="rtl"><span>آپ کی receptionist</span><p>السلام علیکم، سعدیہ خان سیلون۔</p></div>
    <VoiceAssistant niche={niche} inline />
    <div className="salon-demo-prompts"><p className="eyebrow">TRY A CONVERSATION</p><p lang="ur" dir="rtl">مجھے بارات کے لیے bridal makeup کی details چاہیے۔</p><p lang="ur" dir="rtl">Saturday کو haircut اور blow-dry کی appointment چاہیے۔</p><p lang="ur" dir="rtl">Hair colour کروانا ہے، پہلے consultation ہو سکتی ہے؟</p></div>
    <p className="niche-demo-note">Independent AI demonstration for Sadya Khan Salon &amp; Studio. No real appointment, salon notification or calendar invitation is created. Use a sample first name. A confirmed request produces an on-screen summary.</p>
    <p className="niche-demo-note">Starting a call enables your microphone. Google Gemini processes audio and text; text is saved for demo review. <Link href="/privacy">Privacy details</Link>.</p>
    <details className="salon-demo-details"><summary>Salon contact &amp; listing details</summary><p>Guru Manghat Road, near Nisar Press, Gulberg III, Lahore. Exact building and current opening hours need confirmation.</p><p>Listed makeup contact: <a href="tel:+923081447392">0308 1447392</a><br />Listed hair contact: <a href="tel:+923365701212">0336 5701212</a></p><p><a href="https://www.facebook.com/sadyakhansalonstudio/" target="_blank" rel="noreferrer">Salon Facebook</a> · <a href="https://www.findglocal.com/PK/Lahore/175508-8/4" target="_blank" rel="noreferrer">Contact listing</a></p><p>Public listing contacts; reachability has not been tested. Current prices, packages, hours and artist availability require salon confirmation.</p></details>
  </section>;
  return <section className="niche-demo-page">
    <p className="eyebrow">TRY THE FRONT DESK / UK SAMPLE DEMO</p>
    <h1>{demo.title}</h1>
    <p>Play a customer calling <strong>{demo.business}, a fictional business.</strong> {demo.suggestion} Use a made-up first name.</p>
    <p>This is an AI demo. No real booking or calendar invitation is created.</p>
    <p className="niche-demo-note">Start enables your microphone. Google Gemini processes audio and text; text is saved for demo review. Use sample details only. <Link href="/privacy">Privacy details</Link>.</p>
    <VoiceAssistant niche={niche} inline />
    <p>Confirm a sample appointment request during the call to preview the email an owner would receive. You can then choose to send that labelled sample to your own inbox.</p>
    <p className="niche-demo-note">Demos must be enabled by the studio before a call can start. The homepage has our usual studio sales assistant.</p>
  </section>;
}
