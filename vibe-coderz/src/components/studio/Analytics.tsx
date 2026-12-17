"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const measurementId = "G-F2ZSD4EL60";
const consentKey = "vibecoderzz_analytics_consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, parameters: Record<string, string> = {}) {
  window.gtag?.("event", name, parameters);
}

export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [ready, setReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Until the saved answer is read, the banner stays hidden so it never flashes.
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const savedConsent = window.localStorage.getItem(consentKey);
    const restoreConsent = window.setTimeout(() => {
      if (savedConsent === "granted" || savedConsent === "denied") {
        setConsent(savedConsent);
      }
      setChecked(true);
    }, 0);

    const openSettings = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a[href="#cookie-settings"]');
      if (link) {
        event.preventDefault();
        setSettingsOpen(true);
      }
    };
    document.addEventListener("click", openSettings);
    return () => {
      window.clearTimeout(restoreConsent);
      document.removeEventListener("click", openSettings);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    trackEvent("page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname, ready]);

  useEffect(() => {
    if (!ready) return;
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      if (link.href.startsWith("mailto:")) {
        trackEvent("email_click", { link_location: window.location.pathname });
      } else if (link.getAttribute("href") === "/contact") {
        trackEvent("cta_contact_click", {
          link_text: link.textContent?.trim().slice(0, 100) || "Contact",
          link_location: window.location.pathname,
        });
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [ready]);

  const bannerOpen = checked && (consent === null || settingsOpen);
  // Lets CSS keep other floating widgets out of the way while the banner is open.
  useEffect(() => {
    const root = document.documentElement;
    if (bannerOpen) root.dataset.consentPending = "true";
    else delete root.dataset.consentPending;
    return () => {
      delete root.dataset.consentPending;
    };
  }, [bannerOpen]);

  const saveConsent = (value: "granted" | "denied") => {
    window.localStorage.setItem(consentKey, value);
    if(value==="denied" && ready) window.location.reload();
    setConsent(value);
    setSettingsOpen(false);
  };

  return (
    <>
      {consent === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" onLoad={() => setReady(true)} />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${measurementId}', { send_page_view: false });`}
          </Script>
        </>
      )}
      {bannerOpen && (
        <aside data-settings={settingsOpen} className="cookie-banner" aria-label="Cookie preferences">
          <span>Can we count visits with Google Analytics?</span>
          <button type="button" onClick={() => saveConsent("denied")}>No</button>
          <button type="button" onClick={() => saveConsent("granted")}>Yes</button>
          <Link href="/privacy">Privacy</Link>
        </aside>
      )}
    </>
  );
}
