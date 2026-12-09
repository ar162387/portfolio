import { StudioExperience } from "@/components/studio/Experience";
import type { Metadata } from "next";
import "./globals.css";
import "./experience.css";
import "./voice-agency.css";
import { Navigation } from "@/components/studio/Interactive";
import { Footer } from "@/components/studio/Shared";
import { studio } from "@/data/studio";
import { jsonLd, absolute, organizationId, areaServed } from "@/lib/seo";
import { Analytics } from "@/components/studio/Analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { VoiceAssistantMount } from "@/components/studio/VoiceAssistantMount";
export const metadata: Metadata = {
  metadataBase: new URL(studio.url),
  title: {
    default: "AI Receptionists for Service Businesses | Vibecoderzz",
    template: "%s | Vibecoderzz",
  },
  description:
    "AI receptionists that answer routine calls, capture enquiries and help callers book, for home services and health & beauty in the USA, UK and Australia.",
  openGraph: {
    type: "website",
    siteName: "Vibecoderzz",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var root=document.documentElement;var media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;var saved;try{saved=localStorage.getItem("vibecoderzz-theme")}catch(e){}var choice=saved==="light"||saved==="dark"?saved:"system";root.dataset.themeChoice=choice;function sync(){var current=root.dataset.themeChoice;root.dataset.theme=current==="system"?(media&&media.matches?"dark":"light"):current}sync();if(media){var changed=function(){if(root.dataset.themeChoice==="system")sync()};if(media.addEventListener)media.addEventListener("change",changed);else if(media.addListener)media.addListener(changed)}})()`,
          }}
        />
      </head>
      <body>
        <Analytics />
        <VercelAnalytics />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navigation />
        <StudioExperience />
        <main id="main">{children}</main>
        <Footer />
        {process.env.VOICE_AGENT_URL && <VoiceAssistantMount />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": organizationId(),
                  name: studio.name,
                  url: absolute("/"),
                  email: studio.email,
                  description:
                    "AI receptionists and custom CRM, booking and invoicing software for service businesses.",
                  logo: absolute("/logo-vc.png"),
                  sameAs: ["https://www.instagram.com/vibecoderzai/"],
                  areaServed,
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: "Central London",
                    addressCountry: "GB",
                  },
                  founder: {
                    "@type": "Person",
                    "@id": absolute("/about#founder"),
                    name: "Shah Abdur Rehman",
                    url: absolute("/about"),
                  },
                },
                {
                  "@type": "WebSite",
                  "@id": absolute("/#website"),
                  url: absolute("/"),
                  name: studio.name,
                  publisher: { "@id": organizationId() },
                  inLanguage: "en",
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
