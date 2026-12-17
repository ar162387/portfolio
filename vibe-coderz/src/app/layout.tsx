import {Frame} from "@/components/ticket/Frame";
import type { Metadata } from "next";
import "./globals.css";
import { studio } from "@/data/studio";
import { jsonLd, absolute, organizationId, areaServed } from "@/lib/seo";

// The two co-founders, with the roles shown on /about.
const founders = [
  ["rana-ahmad", "Rana Ahmad", "Co-founder and CEO"],
  ["shah-abdur-rehman", "Shah Abdur Rehman", "Co-founder and COO"],
].map(([id, name, jobTitle]) => ({
  "@type": "Person",
  "@id": absolute(`/about#${id}`),
  name,
  jobTitle,
  url: absolute("/about"),
  worksFor: { "@id": organizationId() },
}));
export const metadata: Metadata = {
  metadataBase: new URL(studio.url),
  title: {
    default: "Websites, business software, apps and AI | Vibecoderzz",
    template: "%s | Vibecoderzz",
  },
  description:
    "We build the website or app your customers use and the software your team runs it with. London and Lahore.",
  openGraph: {
    type: "website",
    siteName: "Vibecoderzz",
    locale: "en_US",
    images: [{ url: "/share.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/mona-sans-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var root=document.documentElement;var media=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;var saved;try{saved=localStorage.getItem("vibecoderzz-theme")}catch(e){}var choice=saved==="light"||saved==="dark"?saved:"system";root.dataset.themeChoice=choice;function sync(){var current=root.dataset.themeChoice;root.dataset.theme=current==="system"?(media&&media.matches?"dark":"light"):current}sync();if(media){var changed=function(){if(root.dataset.themeChoice==="system")sync()};if(media.addEventListener)media.addEventListener("change",changed);else if(media.addListener)media.addListener(changed)}})();(function(){try{if(sessionStorage.getItem("vibecoderzz-opened"))return;sessionStorage.setItem("vibecoderzz-opened","1")}catch(e){return}var root=document.documentElement;root.dataset.loading="";setTimeout(function(){delete root.dataset.loading},8000)})()`,
          }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Frame>{children}</Frame>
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
                    "Websites and shops, business software, apps and AI for businesses in the UK, the US and Pakistan.",
                  logo: { "@type": "ImageObject", url: absolute("/logo.png") },
                  sameAs: [
                    "https://www.instagram.com/vibecoderzai/",
                    "https://www.linkedin.com/company/vibecoderzzz/",
                  ],
                  areaServed,
                  address: [
                    { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
                    { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
                  ],
                  founder: founders.map((f) => ({ "@id": f["@id"] })),
                },
                ...founders,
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