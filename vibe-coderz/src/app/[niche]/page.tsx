import Link from "next/link";
import { notFound } from "next/navigation";
import { VoiceAssistant } from "@/components/studio/VoiceAssistant";
import { isNicheKey, nicheDemos } from "@/lib/niche-demos";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Try the receptionist", robots: { index: false, follow: false } };

export default async function NicheDemoPage({ params }: { params: Promise<{ niche: string }> }) {
  const { niche } = await params;
  if (niche === "sky-global-holidays" || !isNicheKey(niche)) notFound();
  const demo = nicheDemos[niche];
  if (niche === "sadia-khan-salon") return <div className="ticket-site"><section className="niche-demo-page salon-demo-page">
    <div className="salon-demo-heading"><span className="eyebrow">THE SALON FRONT DESK</span><span className="salon-demo-badge">اردو + English</span></div>
    <p className="salon-demo-location">GULBERG, LAHORE · HAIR &amp; BRIDAL</p>
    <h1>Sadia Khan<br /><em>Salon.</em></h1>
    <p className="salon-demo-intro" lang="ur" dir="rtl">آپ کے خاص دن کی تیاری، ایک بات سے شروع ہوتی ہے۔</p>
    <p className="salon-demo-description">Speak naturally in Pakistani Urdu, with English just as you would use it in conversation.</p>
    <div className="salon-demo-services"><span>Bridal &amp; party makeup</span><span>Hair &amp; colour</span><span>Consultations</span></div>
    <div className="salon-demo-opening" lang="ur" dir="rtl"><span>آپ کی receptionist</span><p>السلام علیکم، سعدیہ خان سیلون۔</p></div>
    <VoiceAssistant niche={niche} inline />
    <div className="salon-demo-prompts"><p className="eyebrow">TRY A CONVERSATION</p><p lang="ur" dir="rtl">مجھے بارات کے لیے bridal makeup کی details چاہیے۔</p><p lang="ur" dir="rtl">Saturday کو haircut اور blow-dry کی appointment چاہیے۔</p><p lang="ur" dir="rtl">Hair colour کروانا ہے، پہلے consultation ہو سکتی ہے؟</p></div>
    <p className="niche-demo-note">Made by Vibecoderzz for Sadya Khan Salon &amp; Studio to try. Nothing is booked with the salon.</p>
    <p className="niche-demo-note">Google Gemini handles the call. We save the text. <Link href="/privacy">Privacy</Link></p>
    <details className="salon-demo-details"><summary>Contact the salon</summary><p>Guru Manghat Road, near Nisar Press, Gulberg III, Lahore.</p><p>Makeup: <a href="tel:+923081447392">0308 1447392</a><br />Hair: <a href="tel:+923365701212">0336 5701212</a></p><p><a href="https://www.facebook.com/sadyakhansalonstudio/" target="_blank" rel="noreferrer">Salon Facebook</a> · <a href="https://www.findglocal.com/PK/Lahore/175508-8/4" target="_blank" rel="noreferrer">Contact listing</a></p></details>
  </section></div>;
  return <div className="ticket-site"><section className="niche-demo-page">
    <h1>{demo.title}</h1>
    <p>You are a customer calling <strong>{demo.business}.</strong> {demo.suggestion}</p>
    <VoiceAssistant niche={niche} inline />
    {niche === "roofers" && <p>Use a made-up name and postcode. This demo cannot send a roofer or arrange emergency help.</p>}
    <p>Confirm a sample visit request to see the note prepared for the owner.</p>
    <p className="niche-demo-note">Google Gemini handles the call. We save the text. Nothing is booked. <Link href="/privacy">Privacy</Link></p>
  </section></div>;
}
