"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Archive,
  BadgeCheck,
  CalendarCheck,
  Camera,
  Check,
  CircleAlert,
  Clock,
  Coins,
  FileText,
  Gauge,
  Globe,
  Inbox,
  ListChecks,
  MessageCircle,
  Newspaper,
  Package,
  Receipt,
  Scooter,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { useStudioMotion } from "../studio/motion";
import css from "./Diagram.module.css";

type Story = {
  title: string;
  source: [string, string];
  slip: [string, string, string, string];
  paths: [LucideIcon, string, string, string][];
  say: string[];
};

const stories: Record<string, Story> = {
  connected: {
    title: "One call. Everyone knows.",
    source: ["Jamie calls", "“My garage door is stuck.”"],
    slip: ["Job note", "Jamie", "Garage door repair", "Friday, 3:30 pm"],
    paths: [
      [CalendarCheck, "Calendar", "Slot available", "Friday, 3:30 pm"],
      [
        MessageCircle,
        "Jamie’s phone",
        "Waiting for a time",
        "See you on Friday",
      ],
      [Smartphone, "Your phone", "No new jobs", "Jamie · Garage door"],
    ],
    say: [
      "Jamie calls after closing time.",
      "The AI takes the details and agrees a time with Jamie.",
      "The visit goes into your calendar.",
      "Jamie gets a confirmation.",
      "You have the job on your phone.",
    ],
  },
  invoice: {
    title: "Enter it once.",
    source: ["Almonds", "20 kg sold"],
    slip: ["Invoice", "Total Rs 60,000", "Paid Rs 25,000", "Due Rs 35,000"],
    paths: [
      [Package, "In stock", "140 kg", "120 kg"],
      [Coins, "Customer owes", "Rs 0", "Rs 35,000"],
      [Receipt, "Sales today", "Rs 112,000", "Rs 172,000"],
    ],
    say: [
      "Someone buys almonds and pays part of the bill.",
      "You save one invoice.",
      "The sold almonds come out of stock.",
      "The unpaid amount goes on the customer’s account.",
      "The full sale appears in today’s report.",
    ],
  },
  order: {
    title: "They order. You see it.",
    source: ["Customer’s phone", "Groceries · Rs 2,540"],
    slip: ["AroundYou", "AY-001038", "Cash on delivery", "Rs 2,540"],
    paths: [
      [Inbox, "Shop owner", "No new orders", "Order confirmed"],
      [Scooter, "Delivery", "No rider yet", "Rider on the way"],
      [BadgeCheck, "Customer", "Order placed", "Delivered · Cash paid"],
    ],
    say: [
      "A customer orders from a nearby shop.",
      "Both phones share one order number.",
      "The shop owner confirms the order.",
      "The owner picks a rider. The customer sees the update.",
      "The customer pays cash on delivery.",
    ],
  },
  battery: {
    title: "From a battery to your phone.",
    source: ["Home battery", "82% charged"],
    slip: ["NIMBESS", "Battery reading", "Charge · 82%", "Checked by server"],
    paths: [
      [Gauge, "Owner’s app", "Checking charge", "82% charged"],
      [Camera, "Support", "No new requests", "Help request · 1 photo"],
      [Archive, "History", "Ready to save", "Reading backed up"],
    ],
    say: [
      "A battery sends a reading from home.",
      "The server checks the reading.",
      "The owner sees the charge in the app.",
      "Need help? Send a photo from the same app.",
      "Past readings are stored and backed up.",
    ],
  },
  routing: {
    title: "What happens when they call?",
    source: ["Incoming calls", "A question, a visit or an emergency"],
    slip: [
      "AI receptionist",
      "Check your rules",
      "Take the details",
      "Flag urgent calls",
    ],
    paths: [
      [
        MessageCircle,
        "“Do you cover Croydon?”",
        "Question",
        "Answered from your list",
      ],
      [Clock, "“Can you come on Friday?”", "Visit", "Waiting for your OK"],
      [CircleAlert, "“I smell gas.”", "Emergency", "Marked urgent"],
    ],
    say: [
      "Three callers need different things.",
      "The AI checks the rules you set.",
      "It answers a question about your area.",
      "It takes a booking request for you to confirm.",
      "It gives emergency contact details and flags the call.",
    ],
  },
  website: {
    title: "Write it once. Publish it yourself.",
    source: ["HEAL Pakistan", "A staff member writes an article."],
    slip: ["Article", "Headline", "Photo and story", "Ready to publish"],
    paths: [
      [FileText, "Editor", "Draft", "Published"],
      [Newspaper, "News page", "Earlier articles", "New story listed"],
      [Globe, "Reader", "Browsing the site", "Can read the article"],
    ],
    say: [
      "A staff member has news to share.",
      "They add a headline, a photo and the story.",
      "They press publish.",
      "The article appears on the news page.",
      "Readers can open it on their phones.",
    ],
  },
};

// Each trade page shows callers from its own trade. Plumbing and heating keeps the general version.
stories["routing-plumbing-heating"] = stories.routing;
stories["routing-garage-doors"] = {
  ...stories.routing,
  paths: [
    [MessageCircle, "“Do you cover Croydon?”", "Question", "Answered from your list"],
    [Clock, "“Can you look at my door on Friday?”", "Visit", "Waiting for your OK"],
    [CircleAlert, "“It’s stuck open and I can’t lock up.”", "Emergency", "Marked urgent"],
  ],
};
stories["routing-roofers"] = {
  ...stories.routing,
  source: ["Roofing calls", "A quote, an inspection or an active leak"],
  paths: [
    [MessageCircle, "“Do you replace flat roofs?”", "Quote", "Scope noted"],
    [Clock, "“Can you inspect the tiles on Friday?”", "Visit", "Waiting for your OK"],
    [CircleAlert, "“Water’s still coming in upstairs.”", "Leak", "Flagged for review"],
  ],
  say: [
    "Three callers need different things.",
    "The receptionist checks for immediate danger first.",
    "It takes details for a flat roof quote.",
    "It notes a preferred inspection time for you to confirm.",
    "It flags an active leak without promising an arrival time.",
  ],
};
stories["routing-salons"] = {
  ...stories.routing,
  source: ["Incoming calls", "A question, a booking or a change"],
  paths: [
    [MessageCircle, "“Do you do colour on Saturdays?”", "Question", "Answered from your list"],
    [Clock, "“Can I have the same stylist as last time?”", "Booking", "Waiting for your OK"],
    [CircleAlert, "“I need to move my 3pm today.”", "Change", "Flagged for you"],
  ],
  say: [
    "Three callers need different things.",
    "The AI checks the rules you set.",
    "It answers a question about your services.",
    "It takes a booking request for you to confirm.",
    "It flags a same-day change so you can sort it.",
  ],
};

// Draw the object that starts each story. The same ink strokes reappear on the slip.
function Source({ kind }: { kind: string }) {
  return (
    <svg
      className={css.object}
      viewBox="0 0 150 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {kind === "battery" ? (
        <>
          <path d="M11 48 75 6l64 42M27 38v54h96V38" />
          <rect x="43" y="43" width="59" height="33" rx="5" fill="white" />
          <path d="M103 54h5v12h-5" />
          <path d="M50 50h37v19H50z" fill="currentColor" stroke="none" />
        </>
      ) : kind === "website" ? (
        <>
          <rect x="18" y="10" width="114" height="80" rx="7" fill="white" />
          <path d="M18 28h114M28 19h1m8 0h1m8 0h1M31 41h82M83 55h34M83 66h25M83 77h32" />
          <path d="M31 78V52h40v26z" fill="var(--wash)" />
          <path d="m32 76 14-14 8 8 6-5 10 11" />
        </>
      ) : kind === "order" ? (
        <>
          <path
            d="M41 50Q24 16 40 16t18 31M67 46 58 16l16-5 12 34M94 45q-3-24 22-26 2 21-22 26Z"
            fill="white"
          />
          <path d="M29 39h92l-7 54H36z" fill="white" />
          <path d="M57 51c0 31 36 31 36 0M54 51h6m30 0h6" />
        </>
      ) : kind === "invoice" ? (
        <>
          <path d="M12 47h126l-9 17H21zm39 17-8 29h64L99 64" fill="white" />
          <circle cx="75" cy="78" r="11" />
          <path d="m75 78 4-5M36 47q-6-16 14-24 15 18 1 24m5-2q-5-18 16-35 20 19 10 36m5 1q-5-23 16-25 15 22 0 25" />
        </>
      ) : (
        <>
          <path
            d="M40 12Q23 20 34 44 55 82 90 90q19 4 25-16l-20-15-12 10q-18-6-31-28l9-12z"
            fill="white"
          />
          {[13, 25, 37].map((r) => (
            <path
              key={r}
              className={css.ring}
              d={`M80 ${47 - r}a${r} ${r} 0 0 1 ${r} ${r}`}
            />
          ))}
        </>
      )}
    </svg>
  );
}

export function Diagram({ kind }: { kind: string }) {
  const story = stories[kind];
  const motion = useStudioMotion();
  return story ? (
    <Sequence key={kind + motion} kind={kind} story={story} motion={motion} />
  ) : null;
}

function Sequence({
  kind,
  story,
  motion,
}: {
  kind: string;
  story: Story;
  motion: boolean;
}) {
  const end = story.say.length - 1;
  const [step, setStep] = useState(motion ? 0 : end);
  const [seen, setSeen] = useState(false);
  const [moving, setMoving] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const title = useId();
  const playing = motion && seen;

  useEffect(() => {
    const node = stage.current!;
    let visible = false;
    const refresh = () => setSeen(visible && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.35;
        refresh();
      },
      { threshold: [0, 0.35], rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => {
        if (step === end) setStep(0);
        else if (!moving) setMoving(true);
        else {
          setMoving(false);
          setStep(step + 1);
        }
      },
      step === end ? 3500 : moving ? 720 : 1580,
    );
    return () => window.clearTimeout(timer);
  }, [end, moving, playing, step]);

  return (
    <section
      className={css.figure}
      data-kind={kind}
      data-motion={motion}
      data-running={playing}
      aria-labelledby={title}
    >
      <h2 id={title}>{story.title}</h2>
      <div className={css.stage} ref={stage} aria-hidden="true">
        <div className={css.origin}>
          <Source kind={kind} />
          <div>
            <strong>{story.source[0]}</strong>
            {story.source[1]}
          </div>
        </div>
        <div className={css.feed} data-active={moving && step === 0} />
        <div className={css.slip} data-received={step > 0}>
          <ListChecks size={30} />
          <strong>{story.slip[0]}</strong>
          {story.slip.slice(1).map((line) => (
            <span key={line}>{line}</span>
          ))}
          <i />
        </div>
        {story.paths.map(([Icon, label, before, after], index) => (
          <div
            className={css.branch}
            key={label}
            data-done={step >= index + 2}
            data-active={step === index + 2}
            data-travel={step === index + 1 && moving}
          >
            <svg
              className={css.wire}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path
                d={
                  [
                    "M0 150 C50 150 50 50 100 50",
                    "M0 50 H100",
                    "M0 -50 C50 -50 50 50 100 50",
                  ][index]
                }
                pathLength="100"
              />
            </svg>
            <div className={css.result}>
              <Icon size={28} />
              <div>
                <strong>{label}</strong>
                <div className={css.value}>
                  <span>{before}</span>
                  <span>{after}</span>
                </div>
              </div>
              {step >= index + 2 && <Check size={22} />}
            </div>
          </div>
        ))}
      </div>
      <ol className={css.sr}>
        {story.say.map((line, index) => (
          <li key={line}>
            {line} {index < 2 ? "" : story.paths[index - 2].slice(1).join(", ")}
          </li>
        ))}
      </ol>
      <p className={css.caption} aria-hidden="true">{story.say[step]}</p>
    </section>
  );
}
