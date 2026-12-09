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
