# Discovery call popup — 15 October 2026

Demo CTAs now open the official Cal.com modal over the current page, using
`syed-shah-abdur-rehman/free-discovery-call` (event `7096462`), the event already
configured for the voice agent. Header, primary demo buttons, homepage call link,
and the unavailable-assistant walkthrough link use the shared component.
Software enquiry and footer contact actions also open the shared calendar.
The contact form/page has been deleted. Legacy `/contact` URLs permanently
redirect to `/#book-call`; the homepage consumes that hash and opens the modal.

The embed loads on demand, follows the site's current light/dark theme, and uses
Cal.com's calendar, timezone selection, attendee form and confirmation screen.
A normal booking link remains available without JavaScript or if embed loading
fails. No API key is exposed to the browser. If the agent's event changes, update
the public link in `DiscoveryCallLink.tsx` to match its server configuration.

## Live Cal.com settings

Updated the existing event through the authenticated API and verified:

- Title: 30 Minute Discovery Call; price remains zero.
- Duration: 30 minutes; start interval: 30 minutes.
- Attendee and host confirmation emails enabled.
- Existing single-attendee conflict rules, availability schedule, booking fields
  and Cal Video location retained.
- Live slot response returned 48 half-hour openings in a 24-hour query, each
  exactly 30 minutes long.
- A live availability query around an existing upcoming booking returned zero
  overlapping slots and four adjacent openings.

The previous event settings are saved locally at
`/tmp/vibecoderzz-cal-before-20261015.json`. Existing appointments are unchanged.
No appointment or invitation email was created by testing.

## Voice agent and release status

Local agent prompt, availability tool description and duration response now say
30 minutes. Existing regression failures were repaired by serializing booking
starts with a UTC `Z` suffix and filtering returned starts to the requested local
dates. The midnight test expectation now reflects the actual UTC end of the day.

The shared live event makes new agent bookings 30 minutes long. After approved
AWS reauthentication, deployed only the three duration references to the existing
EC2 service (`i-0a412d5c29d606b71`, `ap-southeast-1`). Preserved all other deployed
code, including the live calendar timezone handling. No active or pending calls
were present before restart. Website change was committed as `d95d67f` and pushed to `origin/main`.
Vercel production deployment `dpl_FUfvmzobtbN934VHJft2zhKzFXG3` is Ready and
aliased to `https://www.vibecoderzz.com` and `https://vibecoderzz.com`.
Deployment URL: `https://portfolio-4bd8sjilm-ar162387s-projects.vercel.app`.
Previous production deployment: `dpl_EkmJopcTjeFPYX1UxVuDFW29yg5V`
(`https://portfolio-cnjlc587c-ar162387s-projects.vercel.app`).
The release used the Git-triggered production build with production settings.

Live verification after restart: generated deployed prompt includes “Appointments
last 30 minutes”; real availability handler returned success, duration 30, and 47
openings for the checked day; authenticated event read confirms length 30 and
interval 30; service health returned available with zero active/pending calls.
No real booking or email was created.

Rollback files: `/opt/vibecoderzz/voice-releases/rollback-discovery-30m-20261015/`.
Deployed SHA-256:
- `bot.py`: `5c167c68caa7ce10e867a99f3dde23ac9269cda664458712135b713a4ca89478`
- `calendar_tools.py`: `1a79ee0171630a61c4afe68121153af5a076126b15f22d98169824e961afd6e9`

The earlier local UTC/date regression repairs were not included in this small live
release: the existing deployed calendar code already handles those cases.

## Validation

- Production Next.js build, TypeScript and targeted ESLint pass.
- 53 Python calendar/server tests and 18 JavaScript regression tests pass.
- Real browser: header opens modal without changing page URL; selecting a slot
  displays name/email/notes/guests and a 30-minute summary.
- Desktop calendar and mobile attendee form were visually checked at 1200px and
  390px. Screenshots are under `output/playwright/discovery-*.png`.
- Final booking submission and email delivery were not exercised.


## Retired routes and legacy contact cleanup — 15 October 2026

Commit `e56bc47` deletes the contact page/form and unused article data, removes
`/contact` from the sitemap, and removes redirects that previously sent retired
service and insights URLs to unrelated pages. The service route accepts only its
statically generated current slugs (`voice-agents`, `custom-software`).

Local production HTTP checks: 18 retired/unknown service and article URLs all
return 404 with noindex. Homepage, service index and both current services return
200. `/contact` and `/contact?service=software` return permanent redirects to the
homepage booking marker. Browser verification confirms the homepage URL and
visible 30-minute Cal.com calendar after following `/contact`. The marker is
consumed so closing the dialog does not cause it to reopen on refresh.

Production build, targeted ESLint, whitespace checks and all 18 JavaScript
regression tests pass. Removed search listings require a search-engine recrawl;
no Search Console removal request was submitted.

Cleanup deployment `dpl_GQAF6vVfJnR4UJsYyiTrwVLPR7Sk` is Ready on production,
aliased to `www.vibecoderzz.com` and `vibecoderzz.com`. Deployment URL:
`https://portfolio-fpvqzz0d7-ar162387s-projects.vercel.app`.
Previous production deployment for rollback: `dpl_FUfvmzobtbN934VHJft2zhKzFXG3`.
