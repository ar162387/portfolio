// Makes every logo, icon and social picture from the website's own helmet and font.
// Run: node scripts/build-brand.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { box, eyes, shell, small, visor } from '../src/components/ticket/helmet.ts';
import { lettering } from './lettering.mjs';

const root = path.resolve(import.meta.dirname, '..');
const kit = path.join(root, 'public/brand');
const site = (name) => path.join(root, name);
const black = '#171611', white = '#ffffff', yellow = '#ffdf3c';
const looks = { black: [black, white], white: [white, '#12110c'] };
const [left, top, wide, high] = box.split(' ').map(Number);

const svg = (w, h, body, view = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" viewBox="${view}">${body}</svg>\n`;
const rects = (list) => list.map((e) => `<rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" rx="${e.rx}"/>`).join('');
const helmet = ([ink, face], shape = { visor, eyes }) =>
  `<path fill="${ink}" d="${shell}"/><path fill="${face}" d="${shape.visor}"/><g fill="${ink}">${rects(shape.eyes)}</g>`;
/** The helmet, h tall, with its top left corner at x, y. */
const place = (x, y, h, look, shape) => `<g transform="translate(${x} ${y}) scale(${h / high}) translate(${-left} ${-top})">${helmet(look, shape)}</g>`;
const wider = (h) => (h * wide) / high;
const text = (words, options, fill) => {
  const { d, width } = lettering(words, options);
  return { body: `<path fill="${fill}" d="${d}"/>`, width };
};
/** Helmet and name side by side, as in the website's header. size is the size of the letters. */
function logo(x, y, size, look) {
  const h = size * 1.36, w = wider(h), gap = size * 0.28;
  const name = text('Vibecoderzz', { size, x: x + w + gap, y: y + h / 2 + size * 0.365 }, look[0]);
  return { body: place(x, y, h, look) + name.body, width: w + gap + name.width, height: h };
}
const png = (source, w, h) => sharp(Buffer.from(source), { density: 300 }).resize(w, h).png({ compressionLevel: 9 });
async function save(name, source, width) {
  await fs.writeFile(path.join(kit, `${name}.svg`), source);
  await png(source, width).toFile(path.join(kit, `${name}.png`));
}

// ---- The kit ----
await fs.rm(kit, { recursive: true, force: true });
await fs.mkdir(kit, { recursive: true });
await fs.copyFile(site('scripts/brand-readme.md'), path.join(kit, 'README.md'));
for (const [name, look] of Object.entries(looks)) {
  await save(`helmet-${name}`, svg(wide, high, helmet(look), box), 1024);
  const side = logo(0, 0, 100, look);
  await save(`logo-${name}`, svg(side.width, side.height, side.body), 2400);
  const word = text('Vibecoderzz', { size: 100, y: 282 }, look[0]);
  await save(`logo-stacked-${name}`, svg(word.width, 284, place((word.width - wider(184)) / 2, 0, 184, look) + word.body), 1600);
  // One ink only, for stamps, engraving and embroidery. The visor is a hole.
  const cut = `<mask id="m"><rect x="0" y="0" width="200" height="200" fill="#fff"/><path d="${visor}"/><g fill="#fff">${rects(eyes)}</g></mask><path mask="url(#m)" fill="${look[0]}" d="${shell}"/>`;
  await save(`helmet-one-colour-${name}`, svg(wide, high, cut, box), 1024);
}
/** A square icon. part is how much of it the helmet takes. */
const icon = (size, ground, look, { part = 0.64, shape, round = 0 } = {}) => {
  const h = size * part;
  return svg(size, size, `<rect width="${size}" height="${size}" rx="${size * round}" fill="${ground}"/>${place((size - wider(h)) / 2, (size - h) / 2 + size * 0.005, h, look, shape)}`);
};
await save('app-icon-yellow', icon(1024, yellow, looks.black), 1024);
await save('app-icon-white', icon(1024, white, looks.black), 1024);
await save('app-icon-black', icon(1024, black, looks.white), 1024);
// Round crops on LinkedIn, Instagram and WhatsApp leave the helmet whole.
await png(icon(1080, yellow, looks.black, { part: 0.58 }), 1080).toFile(path.join(kit, 'profile-picture.png'));

// ---- Social covers ----
const headline = (x, y, size) => text('We build both sides.', { size, x, y, track: -0.06 }, black);
const offer = (x, y, size) => text('Websites, business software, apps and AI.', { size, x, y, weight: 640, track: -0.03 }, black);
const cover = (w, h, x, size, giant) =>
  svg(w, h, `<rect width="${w}" height="${h}" fill="${yellow}"/>${place(w - wider(giant) * 0.86, h * 0.14, giant, looks.black)}${headline(x, h * 0.53, size).body}${offer(x + size * 0.03, h * 0.53 + size * 0.68, size * 0.34).body}`);
// LinkedIn lays the profile picture over the lower left of both.
await save('linkedin-company-cover', cover(1512, 256, 330, 92, 340), 1512);
await save('linkedin-personal-cover', cover(1584, 396, 440, 84, 400), 1584);
// The share picture keeps its screens. Only the logo on it is redrawn.
const share = site('public/share.png');
const mast = logo(62, 44, 46, looks.black);
await fs.writeFile(share, await sharp(await fs.readFile(share)).composite([{ input: Buffer.from(svg(1200, 630, `<rect x="40" y="30" width="420" height="92" fill="${yellow}"/>${mast.body}`)) }]).png({ compressionLevel: 9 }).toBuffer());

// ---- The moving helmet, with the website's own movements ----
const css = (await fs.readFile(site('src/components/ticket/Mark.module.css'), 'utf8')).split('\n')
  .filter((line) => !/:global|:hover|wink|^\/\*/.test(line)).join('')
  .replace(/display:block; flex:none; width:1\.33em; height:auto; overflow:visible; /, '');
const moving = `<style>svg{color:${black};--face:${white}}@media(prefers-color-scheme:dark){svg{color:${white};--face:#12110c}}${css}</style><g class="mark"><path class="shell" d="${shell}"/><path class="visor" d="${visor}"/><g class="eyes"><g>${rects(eyes)}</g></g></g>`;
await fs.writeFile(path.join(kit, 'helmet-moving.svg'), svg(400, 400, moving, '-10 -10 220 220'));

// The same movements as a GIF, for email signatures and chat.
const frames = Object.fromEntries([...css.matchAll(/@keyframes (\w+) \{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)].map(([, name, steps]) => [name, [...steps.matchAll(/([\d.%, ]+)\{ transform:([^}]+) \}/g)]
  .flatMap(([, at, value]) => at.split(',').map((p) => {
    const read = (kind) => value.match(new RegExp(`${kind}\\(([^)]+)\\)`))?.[1].split(',').map(parseFloat);
    const [x, y = 0] = read('translate') || [0, 0];
    return [parseFloat(p) / 100, x, y, read('rotate')?.[0] || 0, read('scaleY')?.[0] ?? 1];
  })).sort((a, b) => a[0] - b[0])]));
const at = (name, time, soft = true) => {
  const list = frames[name], i = Math.max(1, list.findIndex((f) => f[0] >= time)), a = list[i - 1], b = list[i];
  let k = (time - a[0]) / (b[0] - a[0]);
  if (soft) k = k * k * (3 - 2 * k);
  return a.slice(1).map((v, n) => v + (b[n + 1] - v) * k);
};
const count = 220, size = 360;
const stills = await Promise.all(Array.from({ length: count }, async (_, i) => {
  const t = i / count, [, , turn] = at('turn', t), [vx, vy] = at('follow', t), [ex, ey] = at('look', t), open = at('blink', (t * 2) % 1, false)[3];
  const lids = eyes.map((e) => ({ ...e, height: e.height * open, y: e.y + (e.height * (1 - open)) / 2, rx: Math.min(e.rx, (e.height * open) / 2) }));
  const body = `<rect x="-40" y="-40" width="280" height="280" fill="${yellow}"/><g transform="rotate(${turn} 100 175)"><path fill="${black}" d="${shell}"/><path fill="${white}" transform="translate(${vx} ${vy})" d="${visor}"/><g fill="${black}" transform="translate(${ex} ${ey})">${rects(lids)}</g></g>`;
  return png(svg(size, size, body, '-40 -40 280 280'), size).toBuffer();
}));
await sharp(stills, { join: { animated: true } }).gif({ delay: Array(count).fill(50), loop: 0, colours: 32, dither: 0 }).toFile(path.join(kit, 'helmet-moving.gif'));

// ---- The website's icons ----
// The tab icon follows the browser's theme. Its eyes are bigger so they hold at 16 pixels.
const tab = `<style>.a{fill:${black}}.b{fill:${white}}@media(prefers-color-scheme:dark){.a{fill:${white}}.b{fill:#12110c}}</style><path class="a" d="${shell}"/><path class="b" d="${small.visor}"/><g class="a">${rects(small.eyes)}</g>`;
await fs.writeFile(site('src/app/icon.svg'), svg(64, 64, tab, '6 5 188 188'));
await png(icon(180, yellow, looks.black, { part: 0.68 }), 180).toFile(site('src/app/apple-icon.png'));
await png(icon(192, yellow, looks.black, { part: 0.72, round: 0.22 }), 192).toFile(site('public/icon-192.png'));
await png(icon(512, yellow, looks.black, { part: 0.72, round: 0.22 }), 512).toFile(site('public/icon-512.png'));
await png(icon(512, yellow, looks.black, { part: 0.52 }), 512).toFile(site('public/icon-maskable-512.png'));
await png(icon(512, white, looks.black, { part: 0.74 }), 512).toFile(site('public/logo.png'));
await fs.copyFile(path.join(kit, 'helmet-black.svg'), site('public/logo.svg'));
// Browsers that cannot show the tab icon above get this one. It is yellow so it shows on any tab.
const sizes = [16, 32, 48];
const tiles = await Promise.all(sizes.map((s) => png(icon(64, yellow, looks.black, { part: 0.86, shape: small, round: 0.2 }), s).toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
tiles.reduce((offset, tile, i) => {
  const entry = 6 + i * 16;
  head[entry] = head[entry + 1] = sizes[i];
  head.writeUInt16LE(1, entry + 4);
  head.writeUInt16LE(32, entry + 6);
  head.writeUInt32LE(tile.length, entry + 8);
  head.writeUInt32LE(offset, entry + 12);
  return offset + tile.length;
}, head.length);
await fs.writeFile(site('src/app/favicon.ico'), Buffer.concat([head, ...tiles]));
console.log('Made the brand kit, the website icons and the share picture.');
