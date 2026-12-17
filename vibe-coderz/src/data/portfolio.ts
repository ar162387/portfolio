type Entry = {
  id: string;
  name: string;
  service: string;
  address: string;
  level: string;
  /** Set to true to take a project off the whole site. Set to false to bring it back. */
  hidden?: boolean;
  line: string;
  logo: string | null;
  /** The live website. */
  link?: string;
  appStore?: string;
  playStore?: string;
  diagram: "" | "battery" | "invoice" | "order" | "routing";
  note?: string;
  films: { id: string; width: number; height: number }[];
  stills: string[];
};

const all: Entry[] = [
  {
    id: "nimbess",
    name: "NIMBESS",
    service: "Apps and devices",
    address: "/work/nimbess",
    level: "featured",
    line: "Your home battery, on your phone.",
    logo: "logos/nimbess.svg",
    appStore: "https://apps.apple.com/app/id6843161117",
    diagram: "battery",
    note: "On the App Store. We built the app and run the server on AWS, with two databases, an archive and nightly backups. The battery comes from its maker.",
    films: [
      {
        id: "nimbess-app",
        width: 720,
        height: 1560,
      },
    ],
    stills: [
      "stills/nimbess-home.webp",
      "stills/nimbess-inside.webp",
      "stills/nimbess-battery.webp",
      "stills/nimbess-help.webp",
    ],
  },
  {
    id: "blackstone",
    name: "BlackStone",
    service: "Business software",
    address: "/work/blackstone-crm",
    level: "featured",
    line: "One invoice. Everything else follows.",
    logo: "logos/blackstone-mark.svg",
    diagram: "invoice",
    films: [
      {
        id: "blackstone-sale",
        width: 1440,
        height: 900,
      },
      {
        id: "blackstone-ai",
        width: 1440,
        height: 1000,
      },
    ],
    stills: [
      "stills/blackstone-1-dashboard.webp",
      "stills/blackstone-2-invoice.webp",
      "stills/blackstone-5-stock.webp",
      "stills/blackstone-6-dues.webp",
      "stills/blackstone-ai-answer.webp",
    ],
  },
  {
    id: "building",
    name: "Building Management",
    service: "Business software",
    address: "/work/bms-system",
    level: "featured",
    line: "Book a room without calling anyone.",
    logo: null,
    diagram: "",
    films: [
      {
        id: "building-resident",
        width: 780,
        height: 1688,
      },
      {
        id: "building-manager",
        width: 1440,
        height: 900,
      },
      {
        id: "building-ai",
        width: 1440,
        height: 900,
      },
    ],
    stills: [
      "stills/building-phone-1.webp",
      "stills/building-2-booking-pending.webp",
      "stills/building-5-calendar.webp",
      "stills/building-6-work-orders.webp",
      "stills/building-ai-dog-answer.webp",
    ],
  },
  {
    id: "pioneer",
    name: "Pioneer",
    service: "Business software",
    address: "/work/pioneer",
    level: "featured",
    line: "See which site is spending the money.",
    logo: "logos/pioneer.svg",
    diagram: "",
    films: [
      {
        id: "pioneer-costs",
        width: 1280,
        height: 806,
      },
    ],
    stills: [
      "stills/pioneer-dashboard.webp",
      "stills/pioneer-ledger.webp",
      "stills/pioneer-projects.webp",
      "stills/pioneer-report.webp",
    ],
  },
  {
    id: "tgif",
    name: "TGIF Dabba",
    service: "Websites and shops",
    address: "/work/tgif-food",
    level: "featured",
    line: "Lunch orders, straight to the kitchen.",
    logo: "logos/tgif-dabba.svg",
    diagram: "",
    films: [
      {
        id: "tgif-customer",
        width: 780,
        height: 1688,
      },
      {
        id: "tgif-kitchen",
        width: 1440,
        height: 898,
      },
    ],
    stills: [
      "stills/tgif-phone-menu.webp",
      "stills/tgif-dashboard-new-order.webp",
      "stills/tgif-dashboard-order.webp",
      "stills/tgif-phone-confirmed.webp",
    ],
  },
  {
    id: "doorstep",
    name: "AroundYou",
    service: "Apps and devices",
    address: "/work/around-you",
    level: "featured",
    line: "Order from the shops around you.",
    logo: "logos/aroundyou.svg",
    playStore: "https://play.google.com/store/apps/details?id=com.aroundyou.app&hl=en",
    diagram: "order",
    films: [
      {
        id: "aroundyou-customer",
        width: 780,
        height: 1734,
      },
      {
        id: "aroundyou-owner",
        width: 780,
        height: 1734,
      },
    ],
    stills: [
      "stills/aroundyou-market-urdu.webp",
      "stills/aroundyou-cart.webp",
      "stills/aroundyou-owner-order.webp",
      "stills/aroundyou-owner-riders.webp",
      "stills/aroundyou-status-deliver.webp",
    ],
  },
  {
    id: "heal",
    name: "HEAL Pakistan",
    service: "Websites and shops",
    address: "/work/heal-pakistan",
    level: "featured",
    line: "Write it, press publish, it's on the website.",
    logo: "logos/heal-pakistan.svg",
    link: "https://healpak.org",
    diagram: "",
    films: [
      {
        id: "heal-home",
        width: 1440,
        height: 900,
      },
      {
        id: "heal-editor",
        width: 1440,
        height: 900,
      },
      {
        id: "heal-publications",
        width: 1440,
        height: 900,
      },
      {
        id: "heal-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/heal-editor-0-before.webp",
      "stills/heal-editor-2-library.webp",
      "stills/heal-editor-4-ready.webp",
      "stills/heal-editor-6-website.webp",
    ],
  },
  {
    id: "marvdeluxe",
    name: "MarvDeluxe",
    service: "Websites and shops",
    address: "/work/marvdeluxe",
    level: "featured",
    line: "A bag shop, and the room behind it.",
    logo: "logos/marvdeluxe.svg",
    link: "https://marvdeluxe.com",
    diagram: "",
    films: [
      {
        id: "marvdeluxe-home",
        width: 1440,
        height: 900,
      },
      {
        id: "marvdeluxe-basket",
        width: 1280,
        height: 800,
      },
      {
        id: "marvdeluxe-owner",
        width: 1280,
        height: 800,
      },
      {
        id: "marvdeluxe-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/marvdeluxe-bag.webp",
      "stills/marvdeluxe-product.webp",
      "stills/marvdeluxe-orders.webp",
    ],
  },
  {
    id: "alderwick",
    name: "Alderwick",
    service: "Websites and shops",
    address: "/work/alderwick",
    level: "featured",
    line: "Choose a window by opening it.",
    logo: "logos/alderwick.svg",
    diagram: "",
    films: [
      {
        id: "alderwick-windows",
        width: 1280,
        height: 800,
      },
      {
        id: "alderwick-home",
        width: 1440,
        height: 900,
      },
      {
        id: "alderwick-windows-phone",
        width: 390,
        height: 844,
      },
      {
        id: "alderwick-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/alderwick-home.webp",
      "stills/alderwick-windows.webp",
      "stills/alderwick-quote.webp",
    ],
  },
  {
    id: "receptionist",
    name: "AI receptionist",
    service: "AI and automation",
    address: "/work/ai-receptionist",
    level: "featured",
    line: "Answers the calls you can't.",
    logo: null,
    diagram: "routing",
    films: [],
    stills: [],
  },
  {
    id: "leadfinder",
    name: "AI lead finder",
    service: "AI and automation",
    address: "/work/ai-lead-finder",
    level: "featured",
    line: "Six AI workers. You have the last word.",
    logo: null,
    diagram: "",
    films: [
      {
        id: "agents-office",
        width: 1050,
        height: 660,
      },
      {
        id: "agents-run",
        width: 1440,
        height: 900,
      },
    ],
    stills: [
      "stills/agents-1-plan.webp",
      "stills/agents-2-working.webp",
      "stills/agents-4-done.webp",
      "stills/agents-5-draft.webp",
      "stills/agents-7-crm.webp",
    ],
  },
  {
    id: "salon",
    name: "Sadya Khan Salon",
    service: "Websites and shops",
    address: "/work/sadya-khan",
    level: "more",
    hidden: true,
    line: "Pick a look, pick a day, send it on WhatsApp.",
    logo: "logos/sadya-khan.svg",
    diagram: "",
    films: [
      {
        id: "salon-home",
        width: 1440,
        height: 900,
      },
      {
        id: "salon-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/salon-home.webp",
      "stills/salon-hair.webp",
      "stills/salon-enquiry.webp",
    ],
  },
  {
    id: "rar",
    name: "RAR Studio",
    service: "Websites and shops",
    address: "/work/rar-studio",
    level: "more",
    line: "A clothing shop, made in Pakistan.",
    logo: "logos/rar-studio.svg",
    link: "https://rarstudio.co",
    diagram: "",
    films: [
      {
        id: "rar-home",
        width: 1440,
        height: 900,
      },
      {
        id: "rar-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/rar-home.webp",
      "stills/rarstudio-top-desk.webp",
      "stills/rarstudio-top-phone.webp",
    ],
  },
  {
    id: "midas",
    name: "Midas Travel",
    service: "Websites and shops",
    address: "/work/midas-travel",
    level: "more",
    line: "Choose a trip and ask about it in one press.",
    logo: "logos/midas.svg",
    diagram: "",
    films: [
      {
        id: "midas-home",
        width: 1440,
        height: 900,
      },
      {
        id: "midas-enquiry",
        width: 1280,
        height: 800,
      },
      {
        id: "midas-home-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/midas-top-desk.webp",
      "stills/midas-tours.webp",
      "stills/midas-top-phone.webp",
    ],
  },
  {
    id: "kiir",
    name: "KIIR",
    service: "Websites and shops",
    address: "/work/kiir",
    level: "more",
    line: "Articles, events and courses for a research institute.",
    logo: "logos/kiir.svg",
    diagram: "",
    films: [
      {
        id: "kiir-about",
        width: 1440,
        height: 900,
      },
      {
        id: "kiir-about-phone",
        width: 780,
        height: 1686,
      },
    ],
    stills: [
      "stills/kiir-about.webp",
      "stills/kiir-top-desk.webp",
      "stills/kiir-top-phone.webp",
    ],
  },
  {
    id: "chenab",
    name: "Chenab Milk",
    service: "Business software",
    address: "/work/chenab-milk",
    level: "more",
    line: "A till for a dairy shop.",
    logo: null,
    diagram: "",
    films: [
      {
        id: "chenab-sale",
        width: 1280,
        height: 800,
      },
    ],
    stills: [
      "stills/chenab-dashboard.webp",
      "stills/chenab-sale.webp",
      "stills/chenab-saved.webp",
      "stills/chenab-stock.webp",
    ],
  },
  {
    id: "zipperz",
    name: "Zipperz",
    service: "Websites and shops",
    address: "/work/zipperz",
    level: "more",
    line: "Browse bags without losing your place.",
    logo: "logos/zipperz.svg",
    diagram: "",
    films: [
      {
        id: "zipperz-shop",
        width: 1280,
        height: 806,
      },
    ],
    stills: ["stills/zipperz-home.webp", "stills/zipperz-product.webp"],
  },
];
export type Project = Entry;
export const projects = all.filter((p) => !p.hidden);

/** Pictures taken on a phone. They are shown inside a phone frame. */
export const isPhoneStill = (src: string) => /phone|nimbess|aroundyou/.test(src);
