import type { NicheKey } from "@/lib/niche-demos";
import type { Moment } from "@/components/studio/HomeVisuals";

/**
 * Industry landing pages for the AI receptionist (/ai-receptionist/[slug]).
 * Keep claims in line with the voice-agents service: booking only "where supported",
 * a person takes over when needed, and nothing about prices or 24/7 cover until confirmed.
 */
export type Industry = {
  slug: string;
  demo: NicheKey;
  name: string; // short, for breadcrumbs and links
  label: string;
  seoTitle: string;
  seoDescription: string;
  h1: [string, string]; // plain line, emphasised line
  intro: string;
  hint: string;
  moments: Moment[];
  sheetTitle: string;
  sheet: [string, string][]; // field, sample value
  urgentLabel: string;
  after: string[];
  faqs: [string, string][];
};

export const industries: Industry[] = [
  {
    slug: "plumbing-heating",
    demo: "heating-plumbing",
    name: "Plumbing & heating",
    label: "AI RECEPTIONIST · PLUMBERS & HEATING ENGINEERS",
    seoTitle: "AI Receptionist for Plumbers & Heating Engineers",
    seoDescription:
      "An AI receptionist for plumbing, heating and HVAC businesses. It answers while you're on a job, spots urgent calls and takes the details you need to quote.",
    h1: ["An AI receptionist", "for plumbers and heating engineers."],
    intro: "It answers while your hands are full, takes the job details and tells you what's urgent.",
    hint: "Try: “The radiators work, but I’ve got no hot water.”",
    moments: [
      { icon: "wrench", title: "Under a sink", time: "10:12 am", line: "Boiler service, new customer", result: "Booked · Tue 8:30" },
      { icon: "flame", title: "No heating", time: "6:48 pm", line: "Elderly customer, no heat", result: "Marked urgent · You’re notified" },
      { icon: "moon", title: "After hours", time: "9:35 pm", line: "Dripping tap, not urgent", result: "Callback booked · 8:00" },
    ],
    sheetTitle: "Job sheet",
    sheet: [["Name", "Sarah K."], ["Postcode", "LS6 2AB"], ["Problem", "No hot water, radiators OK"], ["Boiler", "Combi, about 8 years old"], ["Best time", "Tomorrow morning"]],
    urgentLabel: "Urgent: no hot water",
    after: ["Call ends", "Job sheet sent to you", "Urgent? You’re told straight away", "Booked into your calendar, where supported"],
    faqs: [
      ["What happens with an emergency call?", "You decide what counts as urgent, such as no heating, no hot water or an active leak. The receptionist flags those calls and passes them to you straight away in the way agreed at setup, instead of leaving them in a list."],
      ["Will it give prices or quotes?", "Only the prices you approve, such as a call-out fee or a standard boiler service. Anything that needs a look first is booked as a visit or a callback, so it never guesses a quote."],
      ["Does it work with my calendar or job software?", "Where your calendar or job system has a supported connection, it can book straight in. If not, it takes the request and sends you the details to confirm."],
      ["Do you cover the UK, USA and Australia?", "Yes. We set up the receptionist for your area, your opening hours and the way your customers describe their problems."],
    ],
  },
  {
    slug: "garage-doors",
    demo: "garage-doors",
    name: "Garage doors",
    label: "AI RECEPTIONIST · GARAGE DOOR COMPANIES",
    seoTitle: "AI Receptionist for Garage Door Companies",
    seoDescription:
      "An AI receptionist for garage door repair and installation companies. It answers while you're on the van, sorts urgent repairs and books quote visits.",
    h1: ["An AI receptionist", "for garage door companies."],
    intro: "It answers while you’re on a ladder, sorts the stuck doors from the new quotes and books the visit.",
    hint: "Try: “My roller door is stuck halfway. Can someone come today?”",
    moments: [
      { icon: "wrench", title: "On an install", time: "11:20 am", line: "New door quote, double garage", result: "Quote visit · Thu 10:00" },
      { icon: "incoming", title: "Door stuck", time: "7:55 am", line: "Car trapped inside", result: "Marked urgent · You’re notified" },
      { icon: "moon", title: "After hours", time: "8:40 pm", line: "Remote stopped working", result: "Callback booked · 8:30" },
    ],
    sheetTitle: "Repair request",
    sheet: [["Name", "Mark T."], ["Postcode", "M20 4PL"], ["Door type", "Electric roller door"], ["Problem", "Stuck halfway, car inside"], ["Access", "Side gate open"]],
    urgentLabel: "Urgent: car trapped",
    after: ["Call ends", "Repair request sent to you", "Urgent? You’re told straight away", "Quote visit booked, where supported"],
    faqs: [
      ["Can it tell a repair from a new door enquiry?", "Yes. It asks what the caller needs, then follows the right path: urgent repairs are flagged to you, and new doors are booked as quote visits."],
      ["Will it quote for a new door?", "No. Sizes, materials and motors need a visit, so it books the visit and passes on the details. It can share any standard fees you approve."],
      ["What does it ask on a repair call?", "The door type, what’s wrong, whether a car is trapped, the address and the best time to visit. You get it all as one tidy request."],
      ["Do you cover the UK, USA and Australia?", "Yes. It is set up for your service area, your hours and the door types you work on."],
    ],
  },
  {
    slug: "salons",
    demo: "salons",
    name: "Salons",
    label: "AI RECEPTIONIST · HAIR & BEAUTY SALONS",
    seoTitle: "AI Receptionist for Hair & Beauty Salons",
    seoDescription:
      "An AI receptionist for hair and beauty salons. It answers when you're with a client, books appointments and handles consultations and changes.",
    h1: ["An AI receptionist", "for hair and beauty salons."],
    intro: "It answers while you’re with a client, books the appointment and handles the questions you hear every day.",
    hint: "Try: “Can I book a cut and blow-dry on Saturday?”",
    moments: [
      { icon: "scissors", title: "Mid-colour", time: "1:15 pm", line: "Cut and blow-dry, Saturday", result: "Booked · Sat 11:00" },
      { icon: "calendar", title: "Changing plans", time: "4:30 pm", line: "Move Friday appointment", result: "Moved · Fri 3:00" },
      { icon: "moon", title: "After closing", time: "8:05 pm", line: "First colour, needs patch test", result: "Consultation booked" },
    ],
    sheetTitle: "Booking",
    sheet: [["Name", "Amira R."], ["Service", "Cut & blow-dry"], ["Stylist", "Any available"], ["When", "Saturday 11:00"], ["Notes", "First visit"]],
    urgentLabel: "New client",
    after: ["Call ends", "Booking added, where supported", "Client gets a confirmation", "You see it before the next client"],
    faqs: [
      ["Can it book with my booking system?", "Where your salon software has a supported connection, it books straight into it. Otherwise it takes the request and sends it to you to confirm."],
      ["What about colour and patch tests?", "You set the rules. For example, a first colour can be booked as a consultation or patch test first, so the right appointment goes in the diary."],
      ["Can clients move or cancel?", "Yes, within the rules you agree, such as your notice period. Anything outside those rules is passed to you."],
      ["Do you cover the UK, USA and Australia?", "Yes. It uses your services, your stylists’ names and your opening hours."],
    ],
  },
];

export const findIndustry = (slug: string) => industries.find((i) => i.slug === slug);
