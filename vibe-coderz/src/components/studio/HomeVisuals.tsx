"use client";

import Link from "next/link";
import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, CalendarClock, Check, Flame, Moon, PhoneIncoming, Scissors, Users, Wrench } from "lucide-react";

/** Adds `is-in` once the element scrolls into view, so CSS animations start then.
 *  With `replayEvery` (ms), the sequence restarts while the section stays on screen. */
function InView({ as: Tag = "div", className = "", replayEvery, children }: { as?: "div" | "section"; className?: string; replayEvery?: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) setInView(true);
      if (visible && !replayEvery) io.disconnect();
    }, { threshold: 0, rootMargin: "0px 0px -20% 0px" });
    io.observe(el);
    const timer = replayEvery ? window.setInterval(() => {
      if (visible && document.documentElement.dataset.motion !== "off" && !matchMedia("(prefers-reduced-motion: reduce)").matches) setCycle((c) => c + 1);
    }, replayEvery) : 0;
    return () => { io.disconnect(); window.clearInterval(timer); };
  }, [replayEvery]);
  // Changing the key remounts the children, which restarts their CSS animations.
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`${className} ${inView ? "is-in" : ""}`}><React.Fragment key={cycle}>{children}</React.Fragment></Tag>;
}

const strip = ["AI receptionist", "Plumbers", "Heating & HVAC", "Electricians", "Garage doors", "Salons", "Clinics", "Custom CRM", "Booking & invoicing", "Workflow automation"];

export function KeywordStrip({ items = strip, label = "Who we work with and what we build" }: { items?: string[]; label?: string }) {
  return (
    <div className="kw-strip" aria-label={label}>
      <div className="kw-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined}>
            {items.map((s) => <li key={s}>{s}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}

const momentIcons = { incoming: PhoneIncoming, users: Users, moon: Moon, wrench: Wrench, flame: Flame, scissors: Scissors, calendar: CalendarClock };
export type Moment = { icon: keyof typeof momentIcons; title: string; time: string; line: string; result: string };

const defaultMoments: Moment[] = [
  { icon: "incoming", title: "On a job", time: "9:14 am", line: "Boiler service", result: "Booked · Mon 9:00" },
  { icon: "users", title: "With a customer", time: "2:03 pm", line: "Leaking tap, new customer", result: "Details sent to you" },
  { icon: "moon", title: "After hours", time: "11:42 pm", line: "No heating, urgent", result: "Callback booked · 8:00" },
];

export function MissedCalls({ moments = defaultMoments, heading }: { moments?: Moment[]; heading?: ReactNode }) {
  return (
    <InView as="section" className="voice-coverage shell moments">
      <h2 className="simple-heading">{heading ?? <>Calls you can’t take, <em>answered.</em></>}</h2>
      <div className="moments-grid">
        {moments.map(({ icon, title, time, line, result }, i) => { const Icon = momentIcons[icon]; return (
          <article key={title} style={{ ["--d" as string]: `${i * 0.25}s` }}>
            <div className="moment-head"><Icon size={22} strokeWidth={1.5} /><h3>{title}</h3></div>
            <div className="notif" aria-hidden="true">
              <div className="notif-row"><span className="notif-app">AI receptionist</span><span>{time}</span></div>
              <p className="notif-line">Call answered · {line}</p>
              <p className="notif-result"><Check size={13} /> {result}</p>
            </div>
            <p className="sr-only">{`${line}: ${result}`}</p>
          </article>
        ); })}
      </div>
    </InView>
  );
}

export function CallToJob({ heading, anchor = false }: { heading?: ReactNode; anchor?: boolean }) {
  return (
    <InView as="section" className="call-to-job shell" replayEvery={12000}>
      {anchor && <div id="services" className="anchor" />}
      <h2 className="simple-heading">{heading ?? <>From call to <em>booked job.</em></>}</h2>
      <div className="ctj-grid">
        <article className="ctj-card">
          <div className="ctj-visual ctj-call" aria-hidden="true">
            <div className="ctj-top"><span className="ctj-dot" /> Live call <span className="ctj-bars">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span></div>
            <p className="bubble caller">Can someone fix my boiler Thursday?</p>
            <p className="bubble agent">Thursday 2:30 works. You’re booked.</p>
            <div className="slot"><span>THU</span><strong>2:30 PM</strong><em><Check size={12} /> Booked</em></div>
          </div>
          <h3>AI receptionist</h3>
          <p>Answers, takes details, books the job.</p>
          <Link className="text-link" href="/services/voice-agents">AI receptionists <ArrowUpRight size={16} /></Link>
        </article>
        <article className="ctj-card">
          <div className="ctj-visual ctj-crm" aria-hidden="true">
            <div className="ctj-top">Your CRM</div>
            <div className="kanban">
              <div><span>New</span><b className="lead moving">Sarah K. · Boiler</b><b className="lead">Tom B. · Tap</b></div>
              <div><span>Booked</span><b className="lead ghost">Sarah K. · Boiler</b><b className="lead">Lea M. · Service</b></div>
              <div><span>Paid</span><b className="lead">Dan R. · Radiator</b></div>
            </div>
          </div>
          <h3>CRM & business software</h3>
          <p>Customers, jobs and invoices in one place.</p>
          <Link className="text-link" href="/services/custom-software">Business software <ArrowUpRight size={16} /></Link>
        </article>
        <article className="ctj-card">
          <div className="ctj-visual ctj-flow" aria-hidden="true">
            <div className="ctj-top">Automation <span className="ctj-run">Running</span></div>
            <ol>
              <li>Call ends</li>
              <li>Saved to CRM</li>
              <li>Text sent to customer</li>
              <li>You get notified</li>
            </ol>
          </div>
          <h3>Automation</h3>
          <p>Connects them, so nothing gets typed twice.</p>
        </article>
      </div>
    </InView>
  );
}

/** A job sheet that fills in field by field, next to the steps that follow the call. */
export function JobSheet({ title, fields, badge, after }: { title: string; fields: [string, string][]; badge: string; after: string[] }) {
  return (
    <InView as="section" className="job-sheet-section shell" replayEvery={14000}>
      <h2 className="simple-heading">What it <em>writes down.</em></h2>
      <div className="job-sheet-grid">
        <div className="ctj-visual job-sheet">
          <div className="ctj-top">{title} <span className="sheet-badge">{badge}</span></div>
          <dl>
            {fields.map(([k, v], i) => (
              <div key={k} style={{ ["--d" as string]: `${0.3 + i * 0.45}s` }}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="ctj-visual ctj-flow">
          <div className="ctj-top">After the call</div>
          <ol>{after.map((a) => <li key={a}>{a}</li>)}</ol>
        </div>
      </div>
    </InView>
  );
}
