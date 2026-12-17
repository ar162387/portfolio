"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { DiscoveryCallLink } from "../studio/DiscoveryCallLink";
import styles from "./Contact.module.css";

const choices = [
  "A website", "A website my team can edit", "Software for my business", "An app",
  "An AI receptionist", "Connect or automate something", "Help with something I already have",
  "Not sure yet",
];
const regions = ["UK", "US", "Pakistan"] as const;
type Region = typeof regions[number];
const uk = "+44 7459 137977";
const pakistan = ["+92 302 9309083", "+92 324 6882889"];
const inbox = "Vibe.coderz83@gmail.com";
const founder = "founder@vibecoderzz.com";
const whatsapp = (phone: string) => "https://wa.me/" + phone.replace(/\D/g, "");

function WhatsApp() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function watchLocation(refresh: () => void) {
  window.addEventListener("hashchange", refresh);
  window.addEventListener("popstate", refresh);
  return () => {
    window.removeEventListener("hashchange", refresh);
    window.removeEventListener("popstate", refresh);
  };
}

function getRegion(): Region {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  if (zone === "Asia/Karachi") return "Pakistan";
  return /^(America|US)\/|^Pacific\/Honolulu/.test(zone) ? "US" : "UK";
}

const places: Record<Region, string> = { UK: "Central London", US: "United States", Pakistan: "Wapda Town, Lahore" };

function Direct({ region }: { region: Region }) {
  return (
    <>
      <p className={styles.place}><MapPin aria-hidden />{places[region]}</p>
      {region === "Pakistan" ? pakistan.map(phone => (
        <div className={styles.line} key={phone}>
          <a href={`tel:${phone.replaceAll(" ", "")}`} aria-label={`Call ${phone}`}><i><Phone aria-hidden /></i>{phone}</a>
          <a href={whatsapp(phone)} aria-label={`WhatsApp ${phone}`}><i><WhatsApp /></i></a>
        </div>
      )) : (
        <div className={styles.line}><a href={whatsapp(uk)} aria-label={`WhatsApp ${uk}`}><i><WhatsApp /></i>{uk}</a></div>
      )}
    </>
  );
}

export function Contact() {
  const need = useSyncExternalStore(watchLocation, () =>
    new URLSearchParams(window.location.search).get("need")?.trim().slice(0,120) || "", () => "");
  const defaultRegion = useSyncExternalStore(watchLocation, getRegion, () => "UK" as const);
  const [selectedRegion, selectRegion] = useState<Region>();
  const region = selectedRegion || defaultRegion;
  const [selection, select] = useState<{ need: string; choice: string }>();
  const choice = selection?.need === need ? selection.choice : need || "Not sure yet";
  const [details, setDetails] = useState("");
  const [name, setName] = useState("");
  const [replyTo, setReplyTo] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [problem, setProblem] = useState("");
  // One message keeps one number, so pressing send twice saves it once.
  const messageId = useRef("");

  const message = [
    choice === "Not sure yet" ? "Hi Vibecoderzz, can we talk about my project?" : `Hi Vibecoderzz, I need ${choice.charAt(0).toLowerCase() + choice.slice(1)}.`,
    details.trim(), name.trim(), replyTo.trim(),
  ].filter(Boolean).join("\n");
  const subject = name.trim() ? `${choice} for ${name.trim()}` : choice;
  const phone = region === "Pakistan" ? pakistan[0] : uk;
  const mail = `mailto:${inbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  const chat = `${whatsapp(phone)}?text=${encodeURIComponent(message)}`;

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (state === "sending") return;
    const digits = replyTo.replace(/\D/g, "").length;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(replyTo.trim()) && (!/^[+\d\s().-]+$/.test(replyTo.trim()) || digits < 7 || digits > 15)) {
      setProblem("Check your email or phone number, so we can reply.");
      document.getElementById("contact-reply")?.focus();
      return;
    }
    setProblem(""); setState("sending");
    messageId.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({ id: messageId.current, need: choice, details, name, replyTo, website }),
      });
      if (!response.ok) throw new Error();
      messageId.current = "";
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <section id="contact" className={styles.contact}>
      <div className={`sheet ${styles.layout}`}>
        <div>
          <h2 className="title">What do you need?</h2>
          <div className={styles.regions} role="group" aria-label="Choose your country">
            {regions.map(item => (
              <button key={item} type="button" aria-pressed={region === item} onClick={() => selectRegion(item)}>{item}</button>
            ))}
          </div>
          <div className={styles.direct}>
            <Direct region={region} />
            <noscript><Direct region="US" /><Direct region="Pakistan" /></noscript>
            {[inbox, founder].map(address => (
              <div className={styles.line} key={address}><a href={`mailto:${address}`}><i><Mail aria-hidden /></i>{address}</a></div>
            ))}
          </div>
          <DiscoveryCallLink className="press">Book a call</DiscoveryCallLink>
        </div>
        {state === "sent" ? (
          <div className={`${styles.slip} ${styles.sent}`} role="status">
            <h3>Got it, {name.trim().split(/\s+/)[0]}.</h3>
            <p>We’ll reply to {replyTo.trim()}.</p>
            <button type="button" onClick={() => { setDetails(""); setState("idle"); }}>Send another</button>
          </div>
        ) : (
          <form className={styles.slip} onSubmit={send} onChange={() => { messageId.current = ""; setProblem(""); if (state === "failed") setState("idle"); }}>
            <label>I need
              <select value={choice} onChange={event => select({need, choice: event.target.value})}>
                {need && !choices.includes(need) && <option>{need}</option>}
                {choices.map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>Tell us a little
              <textarea rows={3} value={details} maxLength={2000}
                onChange={event => setDetails(event.target.value)}
                placeholder="I run a garage. We keep jobs in a notebook." />
            </label>
            <div className={styles.pair}>
              <label>Your name
                <input required autoComplete="name" value={name} maxLength={80} onChange={event => setName(event.target.value)} />
              </label>
              <label>Email or phone
                <input id="contact-reply" required autoComplete="email" value={replyTo} maxLength={254}
                  aria-invalid={Boolean(problem)} aria-describedby={problem ? "contact-problem" : undefined}
                  onChange={event => setReplyTo(event.target.value)} />
              </label>
            </div>
            <label className={styles.trap} aria-hidden>Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} />
            </label>
            {problem && <p id="contact-problem" role="alert">{problem}</p>}
            {state === "failed" && <p role="alert">That didn’t send. Your message is ready on WhatsApp or email instead.</p>}
            <div className={styles.send}>
              <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button>
              <a href={chat} target="_blank" rel="noopener noreferrer" aria-label="Send on WhatsApp"><WhatsApp /></a>
              <a href={mail} aria-label="Send by email"><Mail aria-hidden /></a>
              <Link href="/privacy">Privacy</Link>
            </div>
            <noscript>Please use WhatsApp or email instead.</noscript>
          </form>
        )}
      </div>
    </section>
  );
}
