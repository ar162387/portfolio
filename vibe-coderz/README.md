# Vibecoderzz — AI receptionists & custom business software

A multi-page studio website built with Next.js 16, React 19, TypeScript, and Tailwind CSS. The two public offers are AI voice receptionists and custom CRM, booking and invoicing software, serving businesses in the USA, UK and Australia. The visual identity combines warm ivory, ink, burnt orange and editorial typography. Pages use little text and let small animated product mockups carry the meaning (see `docs/visual-site-redesign.md`).

## Run locally

```sh
npm install
npm run dev
```

Production verification:

```sh
npm run lint
npm run build
npm run start
```

## Voice assistant prototype

The optional **Talk to the studio** widget uses Pipecat and Gemini Live for voice
conversation, typed messages and speech highlighting, grounded in published service descriptions.
See [voice-agent/README.md](voice-agent/README.md) for private credentials, local
startup, tests, session limits and hosting requirements. Set `VOICE_AGENT_URL` to
enable it. With Cal.com configured, it can offer real availability and create a
confirmed consultation after the visitor approves the slot and contact details.
The private `/studio-admin` dashboard shows stored text transcripts, qualified leads,
conversion progress and bookings. Its FastAPI database layer uses SQLite locally and
PostgreSQL on the planned AWS EC2 backend; the Vercel site only renders and proxies it.

## Content and structure

- `src/data/studio.ts`: service taxonomy, offer details, project corrections, studio notes, and site URL.
- `src/data/content.ts`: original project records and legacy resume content.
- `src/components/studio/Shared.tsx`: reusable server-rendered sections.
- `src/components/studio/Interactive.tsx`: navigation, project filtering, the guided email brief, and pointer-responsive orbital motion.
- `src/components/studio/Experience.tsx`: motion preferences, scroll methodology, service disclosures and diagrams, screenshot explorer, reading guide, and studio principles.
- `src/components/studio/HomeVisuals.tsx`: animated mockup sections (keyword strip, missed-call notifications, call-to-job cards) reused on the homepage, About and service pages.
- `src/components/studio/HeroDemo.tsx`: the live sample-receptionist demo with niche chips.
- `src/app/voice-agency.css`: styles for the visual sections and mockups.
- `src/app/experience.css`: interaction states and motion treatments.
- `src/app/globals.css`: responsive design system.

The public content includes home, services, work, studio, contact, two service details, five case studies, and privacy. Retired service routes redirect to the current services overview, and retired insights routes redirect to home. The old `/resume` route remains accessible with noindex metadata and no automatic print dialog.

See `docs/positioning-blueprint.md` and `docs/instagram-positioning.md` for the shared website and founder-brand direction, source basis, target markets and content sequence. These revisions do not publish changes to Instagram.

## Contact

The three-step enquiry form retains answers while moving between direction, project details, and contact information. It validates a brief and creates an encoded `mailto:` draft addressed to the existing studio email. The visitor reviews and sends it in their email app. It does not store submissions or claim a message was sent. Direct email is available as an alternative. A server-side delivery provider can replace this flow when credentials and delivery requirements are available.

## Search foundations

The canonical production origin is `https://www.vibecoderzz.com`. Set `NEXT_PUBLIC_SITE_URL` only when intentionally changing that origin. Pages have unique titles and descriptions, canonical URLs, indexable HTML, internal links, and social previews. The site generates `/sitemap.xml`, `/robots.txt`, Organization schema, and Service schema. No business results, review ratings, or ranking guarantees were invented.

After deployment, verify the production domain in Google Search Console, submit the sitemap, and inspect representative pages. Analytics is intentionally unconfigured until a real property and measurement requirements are supplied. Preview deployments should be protected or configured with noindex at the hosting layer.

Reference: [Google Search Central developer guide](https://developers.google.com/search/docs/fundamentals/get-started-developers).

## Performance and accessibility

Public pages are prerendered. No Three.js, WebGL, animation framework, custom cursor, or smooth-scroll library is shipped. The hero uses a CSS effect that pauses outside the viewport, when the browser tab is hidden, and on user request. Reduced-motion preferences disable animation. Project images use Next.js responsive image optimisation with lazy loading except for the main case-study image.

Native controls, labelled inputs, keyboard focus styles, Escape dismissal, a skip link, responsive navigation, and native FAQ and service disclosures are included. Service disclosures work without JavaScript. A direct email fallback is available when scripts are disabled.

The methodology tracks the current stage during scrolling. Case studies have thumbnail, swipe, and keyboard image navigation with a native modal viewer. Articles have section navigation that tracks reading position. The studio page includes an interactive principles study. A footer motion switch persists the visitor’s preference, and system reduced-motion settings take precedence. Animations pause offscreen or in hidden tabs. No new animation dependencies were added.

See `docs/REBRAND.md` for the audit, decisions, and launch boundary.
