import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import fontkit from 'next/dist/compiled/@next/font/dist/fontkit/index.js';

// Native vector artwork. Exported lettering is outlined so it needs no installed font.
const root = path.resolve(import.meta.dirname, '..');
const assets = path.join(root, 'public/brand');
const output = path.join(root, 'output/brand');
await fs.mkdir(assets, { recursive: true });
await fs.mkdir(output, { recursive: true });
const color = { orange: '#c74929', cream: '#f4f3ee', ink: '#20211e', muted: '#70726b' };
const fontPath = process.env.BRAND_FONT_PATH || '/System/Library/Fonts/Supplemental/Arial Bold.ttf';
const font = fontkit.default(await fs.readFile(fontPath));
const regular = fontkit.default(await fs.readFile(process.env.BRAND_REGULAR_FONT_PATH || '/System/Library/Fonts/Supplemental/Arial.ttf'));
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;
function lettering(text, x, y, size, fill, weight = font, spacing = 0) {
  const run = weight.layout(text);
  let cursor = 0;
  const scale = size / weight.unitsPerEm;
  const paths = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const result = `<path transform="translate(${(x + cursor + pos.xOffset * scale).toFixed(3)} ${(y - pos.yOffset * scale).toFixed(3)}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`;
    cursor += pos.xAdvance * scale + spacing;
    return result;
  }).join('');
  return `<g fill="${fill}">${paths}</g>`;
}
// Equal-height letters with a restrained seven-degree tilt. The V crosses only
// the C's upper shoulder; its bowl remains complete. The fine keyline clarifies layering.
function monogram(ink, ground) {
  return `<g transform="rotate(-7 32 32)" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path d="M48 24C42 19 33 23 33 32C33 41 42 46 48 40"/><path d="M14 22L23 43L35 22" stroke="${ground}" stroke-width="6.6"/><path d="M14 22L23 43L35 22"/></g>`;
}
function tile(x=0, y=0, size=64) {
  return `<g transform="translate(${x} ${y}) scale(${size/64})"><rect width="64" height="64" rx="14" fill="${color.orange}"/>${monogram(color.cream,color.orange)}</g>`;
}
function wordmark(x, y, scale=1, ink=color.ink) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${tile()}${lettering('vibecoderzz',80,45,42,ink,font,-0.9)}</g>`;
}
async function save(name, source, pngWidth) {
  await fs.writeFile(path.join(assets, `${name}.svg`), source);
  if (pngWidth) await sharp(Buffer.from(source)).resize({width:pngWidth}).png().toFile(path.join(assets,`${name}.png`));
}
const primary = svg(64,64,tile());
await save('mark',primary,1024);
// Monochrome exports use a transparent knockout at the crossing.
for (const [name, ink] of [['ink',color.ink],['cream',color.cream]]) {
  const mono = `<defs><mask id="c-cut"><rect width="64" height="64" fill="white"/><g transform="rotate(-7 32 32)"><path d="M14 22L23 43L35 22" fill="none" stroke="black" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/></g></mask></defs><g fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><g mask="url(#c-cut)"><path transform="rotate(-7 32 32)" d="M48 24C42 19 33 23 33 32C33 41 42 46 48 40"/></g><path transform="rotate(-7 32 32)" d="M14 22L23 43L35 22"/></g>`;
  await save(`mark-${name}`,svg(64,64,mono),1024);
  await save(`wordmark-mono-${name}`,svg(322,64,mono+lettering('vibecoderzz',80,45,42,ink,font,-0.9)),1932);
}
await save('wordmark',svg(322,64,wordmark(0,0)),1932);
await save('wordmark-cream',svg(322,64,wordmark(0,0,1,color.cream)),1932);
await fs.writeFile(path.join(root,'public/logo.svg'),primary);
await fs.writeFile(path.join(root,'src/app/icon.svg'),primary);
await sharp(Buffer.from(primary)).resize(512,512).png().toFile(path.join(root,'public/logo-vc.png'));
await sharp(Buffer.from(primary)).resize(180,180).png().toFile(path.join(root,'src/app/apple-icon.png'));
// PNG-compressed ICO includes small native sizes for legacy favicon requests.
const sizes=[16,32,48];
const frames=await Promise.all(sizes.map(size=>sharp(Buffer.from(primary)).resize(size,size).png().toBuffer()));
const directory=Buffer.alloc(6+16*sizes.length); directory.writeUInt16LE(1,2); directory.writeUInt16LE(sizes.length,4);
let offset=directory.length;
frames.forEach((frame,i)=>{ const pos=6+i*16; directory[pos]=sizes[i]; directory[pos+1]=sizes[i]; directory.writeUInt16LE(1,pos+4); directory.writeUInt16LE(32,pos+6); directory.writeUInt32LE(frame.length,pos+8); directory.writeUInt32LE(offset,pos+12); offset+=frame.length; });
await fs.writeFile(path.join(root,'public/favicon.ico'),Buffer.concat([directory,...frames]));

// Circle-safe company avatar: essential artwork sits well inside the crop.
const avatar=svg(400,400,`<rect width="400" height="400" fill="${color.orange}"/><g transform="translate(48 48) scale(4.75)">${monogram(color.cream,color.orange)}</g>`);
await save('linkedin-company-avatar',avatar,400);
// Personal banner leaves the lower-left area clear for the profile photograph.
const banner=svg(1584,396,`<rect width="1584" height="396" fill="${color.cream}"/><path d="M0 10H1584" stroke="${color.orange}" stroke-width="20"/>${wordmark(574,64,0.85)}${lettering('Your calls, handled.',574,220,65,color.ink,font,-1.9)}${lettering('AI receptionists for service businesses.',578,268,25,color.muted,regular)}${lettering('Built & looked after by Shah Abdur Rehman',578,312,20,color.muted,regular)}${lettering('vibecoderzz.com',578,360,18,color.orange,regular)}`);
await save('linkedin-personal-banner',banner,1584);
// Company Page cover follows LinkedIn's current 1512 × 256 guidance. The lower-left
// remains open for the Page logo overlay; service information stays centered and clear
// of the crop-prone lower-right edge. The two service columns use a calm editorial grid.
const companyBanner=svg(1512,256,`<defs><linearGradient id="field" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1d2925"/><stop offset="1" stop-color="#121916"/></linearGradient><pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#f4f3ee" stroke-opacity=".035"/></pattern></defs><rect width="1512" height="256" fill="url(#field)"/><rect width="1512" height="256" fill="url(#grid)"/><path d="M0 0H1512" stroke="${color.orange}" stroke-width="6"/><path d="M277 31V225" stroke="#f4f3ee" stroke-opacity=".16"/><path d="M887 111V222" stroke="#f4f3ee" stroke-opacity=".2"/><circle cx="277" cy="39" r="4" fill="${color.orange}"/>${lettering('BUILT AROUND THE WAY YOUR BUSINESS RUNS',306,49,12,'#c5cdc5',regular,1.7)}${lettering('AI RECEPTIONISTS',306,103,37,color.cream,font,-0.8)}${lettering('Answer. Qualify. Book.',306,136,17,'#f09a76',font,-0.25)}<path d="M307 160H350M355 160H398M403 160H446M451 160H494M499 160H542M547 160H590M595 160H638M643 160H686M691 160H734M739 160H782M787 160H830" stroke="#f09a76" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="307" cy="160" r="3" fill="${color.orange}"/><circle cx="830" cy="160" r="3" fill="${color.orange}"/>${lettering('CUSTOM BUSINESS SOFTWARE',935,103,36,color.cream,font,-0.9)}${lettering('CRM · Booking · Invoicing',935,136,17,'#f09a76',font,-0.25)}<g transform="translate(936 160)" fill="none" stroke="#aebbb2" stroke-width="1.3"><rect width="96" height="46" rx="5"/><path d="M0 13H96M16 13V46M38 13V46M62 13V46M80 13V46M0 29H96" opacity=".48"/><path d="M106 12H188M106 23H165M106 34H177M106 45H151" stroke-linecap="round"/></g>${lettering('YOUR RULES. YOUR WORKFLOW.',935,226,12,'#c5cdc5',regular,1.3)}`);
await save('linkedin-company-banner',companyBanner,1512);
await sharp(Buffer.from(companyBanner)).flatten({background:color.ink}).jpeg({quality:91,mozjpeg:true}).toFile(path.join(assets,'linkedin-company-banner.jpg'));
const board=svg(1440,1000,`<rect width="1440" height="1120" fill="${color.cream}"/>${lettering('VIBECODERZZ / BRAND IDENTITY',64,58,14,color.muted,regular,1.4)}${lettering('A little tilt. A clear connection.',64,117,36,color.ink,font,-1)}<rect x="64" y="160" width="610" height="470" rx="20" fill="#e9eae2"/>${tile(235,233,268)}${lettering('THE VC MONOGRAM',96,592,13,color.muted,regular,1.2)}<rect x="698" y="160" width="678" height="225" rx="20" fill="#fff"/>${wordmark(748,233,1.7)}<rect x="698" y="409" width="678" height="221" rx="20" fill="${color.ink}"/>${wordmark(748,480,1.7,color.cream)}${lettering('LINKEDIN / COMPANY PAGE COVER · 1512 × 256',64,683,13,color.muted,regular,1.2)}<svg x="64" y="711" width="1312" height="222.1" viewBox="0 0 1512 256">${companyBanner.slice(companyBanner.indexOf('>')+1,companyBanner.lastIndexOf('</svg>'))}</svg>${lettering('TWO SERVICES. ONE PRACTICAL PROMISE: LESS ADMIN INTERRUPTING THE WORK.',64,978,15,color.muted,regular,0.2)}`);
await fs.writeFile(path.join(output,'brand-preview.svg'),board);
await sharp(Buffer.from(board)).png().toFile(path.join(output,'brand-preview.png'));
console.log('Created vector identity, PNG exports, favicons, LinkedIn assets and preview.');
