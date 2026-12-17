import type { Tech } from "@/components/ticket/Tech";
import type { Figure } from "@/components/ticket/Count";

export const stories: Record<
  string,
  {
    problem?: string;
    built: string;
    stack: Tech[];
    numbers?: readonly Figure[];
    captions: string[];
  }
> = {
  nimbess: {
    problem:
      "A battery on the wall tells you very little when something is wrong.",
    built:
      "An iPhone app shows the charge and readings for each part. If something looks wrong, the owner can send photos to support. The team can see which battery needs help.",
    stack: ["React Native", "Python", "PostgreSQL"],
    numbers: [
      { value: 2500, label: "home batteries" },
      { value: 1.16, after: " million", label: "requests a day" },
    ],
    captions: [
      "Charge at a glance",
      "Inside the battery",
      "Battery readings",
      "Ask for help",
    ],
  },
  blackstone: {
    problem:
      "Stock is in one book, sales in another, and who owes what is in someone's head.",
    built:
      "A system for a trading business: invoices, stock, customers, suppliers, brokers, pay and reports. Ask “Who still owes us money?” and it checks the records for you.",
    stack: ["React", "Node", "MongoDB"],
    numbers: [
      { value: 64, before: "Rs ", after: " million", label: "in sales and purchases" },
    ],
    captions: [
      "Today’s sales",
      "Making the invoice",
      "Stock after the sale",
      "Who owes what",
      "The AI answer",
    ],
  },
  building: {
    problem:
      "Residents call, contractors call, and the manager writes it twice.",
    built:
      "Residents scan a code and book. The manager approves. Repairs, contractors, keys and notices sit in the same place. The team can also ask a question about the house rules and see where the answer came from.",
    stack: ["React", "Laravel"],
    captions: [
      "Start a booking",
      "Waiting for approval",
      "On the calendar",
      "Repair jobs",
      "The house rule it found",
    ],
  },
  pioneer: {
    problem: "The company total looks fine until you ask where it went.",
    built:
      "A system for a construction company. Every payment, supplier and daily report belongs to a site.",
    stack: ["React", "Node", "MongoDB"],
    numbers: [
      { value: 256, before: "Rs ", after: " million", label: "in and out on one building project" },
    ],
    captions: [
      "Costs at a glance",
      "One site’s account",
      "All building projects",
      "The daily report",
    ],
  },
  tgif: {
    problem:
      "Phone orders get missed, and weekly plans live in someone's head.",
    built:
      "Customers order lunch on their phones. The same order appears in the kitchen for staff to confirm. Regulars can plan a week ahead.",
    stack: ["React", "Node", "MongoDB"],
    captions: [
      "Choose lunch",
      "The kitchen gets the order",
      "Order details",
      "Confirmation on the phone",
    ],
  },
  doorstep: {
    problem: "Small shops have the goods but no way to sell online.",
    built:
      "One app. Customers order from shops that deliver to them. Owners manage stock, orders and riders. It works in English, Urdu and Roman Urdu on Android.",
    stack: ["React Native", ".NET", "PostgreSQL"],
    captions: [
      "Shopping in Urdu",
      "The basket",
      "The owner sees the order",
      "Choose a rider",
      "Order delivered",
    ],
  },
  heal: {
    problem: "Every small change needed a developer.",
    built:
      "A website, and a private area where staff write articles, add pictures, post events and publish.",
    stack: ["React", "Supabase"],
    captions: [
      "Before the article goes up",
      "The staff library",
      "Ready to go live",
      "Published on the website",
    ],
  },
  marvdeluxe: {
    problem: "The shop looked after buyers. Nothing looked after the owner.",
    built:
      "A shop where you choose a bag and a colour, and an owner's area for stock, orders and parcels.",
    stack: ["Next.js", "Supabase"],
    captions: ["The shopping bag", "Choose a colour", "Managing orders"],
  },
  alderwick: {
    problem: "People know what they want. They don't know what it's called.",
    built:
      "A website for window companies. People try different opening styles and add their choice to a quote request.",
    stack: ["HTML", "CSS", "JavaScript"],
    captions: ["Window styles", "Opening a window", "The quote request"],
  },
  receptionist: {
    problem: "You're on a ladder. The phone rings. They call the next number.",
    built:
      "An AI assistant that asks for the caller’s name, job and preferred time. It can check a calendar where one is connected. A business phone line needs a separate setup.",
    stack: ["Pipecat", "Google Gemini"],
    captions: [],
  },
  leadfinder: {
    problem:
      "Finding customers takes hours of searching and writing the same message again.",
    built:
      "You pick a trade and some towns. Six AI workers search, check details and write a draft. Nothing goes out without your approval.",
    stack: ["React", "Python", "PostgreSQL"],
    captions: [
      "Choose a trade",
      "The search begins",
      "Results to review",
      "A first draft",
      "Customer records",
    ],
  },
  salon: {
    built:
      "Slide between before and after, pick a service and a day, and send it on WhatsApp. The salon confirms the time.",
    stack: ["HTML", "JavaScript"],
    captions: ["Salon home page", "Compare treatments", "Request a time"],
  },
  rar: {
    built:
      "A clothing shop where people browse full-screen collections on a computer or phone.",
    stack: ["React", "Supabase"],
    captions: [
      "Clothing collections",
      "Desktop shopping",
      "Shopping on a phone",
    ],
  },
  midas: {
    built: "Choose a trip. WhatsApp opens with the trip already named.",
    stack: ["Next.js"],
    captions: ["Find a trip", "Compare tours", "Trips on a phone"],
  },
  kiir: {
    built:
      "A research institute's site with articles, events, courses and an area for staff.",
    stack: ["Next.js", "Supabase"],
    captions: [
      "About the institute",
      "Research on desktop",
      "Research on a phone",
    ],
  },
  chenab: {
    built:
      "Sell milk at the counter. Stock, regular customers and the day's profit keep up.",
    stack: ["React"],
    captions: ["The till", "Making a sale", "Sale saved", "Stock on hand"],
  },
  zipperz: {
    built:
      "A bag shop. Filter, look closer, add to the basket and stay where you were.",
    stack: ["HTML", "JavaScript"],
    captions: ["The shop", "Bag details"],
  },
};
