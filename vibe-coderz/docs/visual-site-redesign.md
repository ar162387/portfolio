# Visual site redesign (December 2026)

## Why
Feedback: the site was text-heavy and hard to read for trade-business owners and
visitors whose first language is not English. A first pass cut the copy, which then
looked half empty. The second pass follows one principle (taken from studying
deptloy.com, without copying its design): **say little, show the product working
with small animated mockups.**

## Rules
- One heading per block. No stacked labels, second headings or repeated lines.
- Plain offer first: "An AI receptionist that answers your calls."
- Prefer a live demo or an animated product mockup over an illustration.
- Sample data is labelled as a sample (e.g. "Oak Heating & Plumbing, a sample business").
- No unverified claims (e.g. "24/7").

## Sections and where they are used
| Component | File | Used on |
|---|---|---|
| `HeroDemo` – live sample receptionist (plumbing, garage doors, salon) with floating status tags | `components/studio/HeroDemo.tsx` | Home hero, `/services/voice-agents` |
| `KeywordStrip` – scrolling list of industries/services (takes `items`) | `components/studio/HomeVisuals.tsx` | Home, About (past project types) |
| `MissedCalls` – three situations, each a phone notification of what the AI did | `HomeVisuals.tsx` | Home, `/services/voice-agents` |
| `CallToJob` – call transcript → CRM card moves to Booked → automation steps; replays every 12 s while visible (takes `heading`, `anchor`) | `HomeVisuals.tsx` | Home, About, `/services/custom-software` |
| `MethodJourney` – "How it works" with a worked-example mockup per step | `components/studio/Experience.tsx` | Home, About |
| `CTA` – one line, button, three trust points | `components/studio/Shared.tsx` | All pages |
| Floating AI button – "AI assistant · live", compact on phones | `components/studio/VoiceAssistant.tsx` | All pages |

Removed: the illustrated call flow (`CallExample`), the old demo section
(`DemoSection`, `AssistantTrigger`) and the long About text blocks.

## Motion and accessibility
- Animations start when a section scrolls into view (`InView`, IntersectionObserver).
- They stop for the site's motion toggle (`[data-motion="off"]`) and
  `prefers-reduced-motion`; animated items are then shown in their final state.
- Small green text uses `--ok-text` (darker in light theme, brighter in dark) to pass
  WCAG contrast.
- Mockups are `aria-hidden`; each card keeps a real heading and text for readers and search.

## Verification
- PageSpeed on the live homepage after release: 100 / 100 / 100 / 100 (performance,
  accessibility, best practices, SEO) on mobile and desktop.
- Checked at 1440×900 and 375×812: no horizontal overflow on Home, About and both
  service pages.

## Industry pages (added 9 Dec 2026)
`/ai-receptionist/[slug]` targets "AI receptionist for <trade>" searches. Content lives in
`src/data/industries.ts`; the page is `src/app/ai-receptionist/[slug]/page.tsx`.

| Slug | Live demo | Targets |
|---|---|---|
| `plumbing-heating` | Oak Heating and Plumbing | AI receptionist for plumbers, heating engineers, HVAC |
| `garage-doors` | Johnny Garage Doors | AI receptionist / answering service for garage door companies |
| `salons` | Willow Salon | AI receptionist for hair and beauty salons |

Each page has: hero with the demo locked to that trade (`HeroDemo only=`), three trade-specific
call notifications (`MissedCalls moments=`), a job sheet that fills in (`JobSheet`), four
trade FAQs, and links to the other trades. Schema: `Service` (with `audience`) +
`BreadcrumbList`. They are in the sitemap and `public/llms.txt`, and linked from
`/services/voice-agents`.

To add a trade: add an entry to `industries` (it needs a `NicheKey` demo in
`src/lib/niche-demos.ts`). The route, sitemap entry and cross-links follow automatically;
add the llms.txt line by hand. Keep claims in line with the voice service: booking "where
supported", no prices or 24/7 promises unless confirmed.

Note: the older top-level `/[niche]` pages (e.g. `/garage-doors`) are noindex outreach
demos and stay separate from these indexable pages.
