import fs from 'node:fs';
import fontkit from 'next/dist/compiled/@next/font/dist/fontkit/index.js';

// Turns text into outlines of the website's own font, so brand files need no font installed.
const open = fontkit.default || fontkit;
const file = new URL('../public/fonts/mona-sans-latin-variable.woff2', import.meta.url);
const load = () => open(fs.readFileSync(file));
const plain = load();
const weights = {};
// Fontkit reads woff2 letters at their lightest weight only. A second copy of the font applies the rest.
const heavier = (weight) => (weights[weight] ??= (() => {
  const font = load();
  font.variationCoords = [100, weight];
  return font._variationProcessor;
})());
const point = (x, y, onCurve = true, endContour = false) => ({
  x, y, onCurve, endContour,
  copy() { return point(this.x, this.y, this.onCurve, this.endContour); },
});
function letter(glyph, change) {
  const source = glyph._decode(), parts = source.components;
  const base = parts ? parts.map((p) => point(p.dx, p.dy, true, true)) : (source.points || []).map((p) => point(p.x, p.y, p.onCurve, p.endContour));
  // The last four points carry the letter's width.
  const all = [...base, ...[0, glyph.advanceWidth, 0, 0].map((x) => point(x, 0, false, true))];
  change.transformPoints(glyph.id, all);
  const left = all[base.length].x, advance = all[base.length + 1].x - left;
  const points = parts
    ? parts.flatMap((p, i) => letter(plain.getGlyph(p.glyphID), change).points.map((q) => point(q.x * p.scaleX + q.y * p.scale10 + all[i].x, q.y * p.scaleY + q.x * p.scale01 + all[i].y, q.onCurve, q.endContour)))
    : all.slice(0, base.length).map((q) => point(q.x - left, q.y, q.onCurve, q.endContour));
  return { points, advance };
}
function outline(points, at) {
  const first = points.findIndex((p) => p.onCurve);
  const start = first < 0 ? { x: (points[0].x + points.at(-1).x) / 2, y: (points[0].y + points.at(-1).y) / 2 } : points[first];
  const rest = first < 0 ? points : [...points.slice(first + 1), ...points.slice(0, first)];
  let d = `M${at(start)}`, bend = null;
  for (const p of rest) {
    if (p.onCurve) { d += bend ? `Q${at(bend)} ${at(p)}` : `L${at(p)}`; bend = null; }
    else { if (bend) d += `Q${at(bend)} ${at({ x: (bend.x + p.x) / 2, y: (bend.y + p.y) / 2 })}`; bend = p; }
  }
  return `${d}${bend ? `Q${at(bend)} ${at(start)}` : ''}Z`;
}
/** Text with its baseline at y. Returns the path, and the width it takes up. */
export function lettering(text, { size, weight = 840, track = -0.05, x = 0, y = 0 }) {
  const scale = size / plain.unitsPerEm, change = heavier(weight), run = plain.layout(text);
  let cursor = x, d = '';
  run.glyphs.forEach((glyph, i) => {
    const { points, advance } = letter(glyph, change);
    const at = (p) => `${+(cursor + p.x * scale).toFixed(2)} ${+(y - p.y * scale).toFixed(2)}`;
    let shape = [];
    for (const p of points) {
      shape.push(p);
      if (p.endContour) { d += outline(shape, at); shape = []; }
    }
    cursor += (advance + run.positions[i].xAdvance - glyph.advanceWidth) * scale + track * size;
  });
  return { d, width: cursor - x - track * size };
}
