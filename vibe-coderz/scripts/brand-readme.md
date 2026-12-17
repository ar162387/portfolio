# Vibecoderzz brand files

The logo is the two-sided helmet with the name **Vibecoderzz**. It is black on light backgrounds and white on dark ones.

## Which file to use

|Where|File|
|---|---|
|Light or yellow background|`logo-black`|
|Dark background or photo|`logo-white`|
|Narrow or square spaces|`logo-stacked-black`, `logo-stacked-white`|
|Helmet alone|`helmet-black`, `helmet-white`|
|Stamps, engraving, embroidery|`helmet-one-colour-black`, `helmet-one-colour-white`|
|LinkedIn, Instagram and WhatsApp picture|`profile-picture.png`|
|LinkedIn covers|`linkedin-company-cover.png`, `linkedin-personal-cover.png`|
|App stores|`app-icon-yellow`, `app-icon-black`, `app-icon-white`|
|Web pages, moving|`helmet-moving.svg`, changes with light and dark by itself|
|Email signatures and chat, moving|`helmet-moving.gif`|

SVG files stay sharp at any size and need no font. PNG files are ready to upload. Everything except the icons, pictures, covers and GIF has a see-through background.

## Colours

|Name|Code|
|---|---|
|Black|`#171611`|
|White|`#ffffff`|
|Yellow, backgrounds only|`#ffdf3c`|

## Rules

- Leave space around the logo equal to half the helmet's width.
- Smallest size: 16 px for the helmet on its own, 90 px wide with the name.
- Do not colour the helmet yellow, stretch it, tilt it or add shadows. Only the moving version tilts.
- The lettering is Mona Sans, weight 840, 5% tighter than normal.

## Changing it

The drawing is in `src/components/ticket/helmet.ts` and the movements are in `src/components/ticket/Mark.module.css`. After a change to either, run `node scripts/build-brand.mjs`. It remakes this folder, the website's icons and the logo on the share picture.

This file is kept by hand in `scripts/brand-readme.md`.
