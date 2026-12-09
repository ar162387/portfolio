# Vibecoderzz identity

The website's spelling is retained: **vibecoderzz**.

The VC has a seven-degree tilt, equal-height letterforms and a small overlap at the C's upper shoulder. Do not rotate the tile again or increase the overlap.

## Files

- `mark.svg` / `.png`: primary terracotta tile, 1024 px PNG.
- `wordmark.svg` / `.png`: primary horizontal logo, transparent background, 1932 px PNG.
- `wordmark-cream.svg` / `.png`: horizontal logo for dark backgrounds.
- `mark-ink` / `mark-cream`: transparent single-colour monograms.
- `wordmark-mono-ink` / `wordmark-mono-cream`: transparent single-colour horizontal logos.
- `linkedin-company-avatar.png`: 400 × 400, with the lettering inside a safe central area for a circular crop.
- `linkedin-personal-banner.png`: 1584 × 396; left side reserved for the profile-photo overlap. Keep your headshot as your personal profile image.
- `linkedin-company-banner.png` and `.jpg`: 1512 × 256; company-page cover with the lower-left area open for the Page logo. Both are upload-ready; JPG is compressed for LinkedIn.

PNG files are ready to upload. SVG lettering is outlined and requires no font installation. Cream single-colour artwork is intended for a dark background and can appear blank in a white preview.

## Usage

Colours: terracotta `#c74929`, cream `#f4f3ee`, ink `#20211e`.

Keep at least a quarter of the tile width clear around the logo. Use the mark alone at small sizes; use the full wordmark where the company name needs to be read. Recommended minimum tile size is 24 px; the favicon has dedicated 16, 32 and 48 px exports.

Use the same VC artwork everywhere. Avoid extra asterisks next to the wordmark, stretching, shadows, gradients and additional rotation. The monochrome versions have a transparent knockout at the overlap so they work on different backgrounds.

## Website integration

The header and footer share `src/components/studio/Brand.tsx`. The tab icon is `src/app/icon.svg`, the Apple touch icon is `src/app/apple-icon.png`, and `public/favicon.ico` contains 16, 32 and 48 px images. `public/logo.svg` and `public/logo-vc.png` mirror the primary mark.

## Rebuilding

Run `node scripts/build-brand.mjs` from the project directory. The builder uses the project's Sharp and bundled Fontkit dependencies. It defaults to macOS Arial Bold and Arial. On another machine set `BRAND_FONT_PATH` and `BRAND_REGULAR_FONT_PATH` to matching font files. The supplied SVG and PNG assets are already complete and can be used without rebuilding.

## Cover design research

LinkedIn’s Page image guidance currently recommends a 1512 × 256 px cover, notes that it may be cropped on different screens, and recommends keeping important details centered and away from the edges. This layout reserves the leftmost area for the company logo overlay and keeps the service copy central.

Service naming follows Vibecoderzz’s current offer: AI receptionists, and custom CRM, booking and invoicing software. The copy focuses on the concrete jobs shown on [Smith.ai’s AI receptionist page](https://smith.ai/ai-receptionist) (call intake, booking and escalation) and [Operio Studio](https://operiostudio.com/) (AI receptionist for FAQs, booking and lead capture), while keeping Vibecoderzz’s own services distinct.

Sources: [LinkedIn Page image specifications](https://www.linkedin.com/help/linkedin/answer/a563309/image-specifications-for-your-linkedin-pages-and-career-pages?lang=en), [LinkedIn cover image guidance](https://www.linkedin.com/help/linkedin/answer/a7433061/add-dynamic-cover-images-to-your-linkedin-page), [Smith.ai](https://smith.ai/ai-receptionist), and [Operio Studio](https://operiostudio.com/).

Prepared 23 October 2026. Website changes are local. No LinkedIn profile or company page has been edited.
