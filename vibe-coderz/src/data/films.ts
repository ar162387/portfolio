// Films that also have a much smaller AV1 copy in /work/media/av1.
const small = new Set([
  "alderwick-home-phone",
  "alderwick-home",
  "heal-home-phone",
  "heal-home",
  "kiir-about-phone",
  "kiir-about",
  "marvdeluxe-home-phone",
  "marvdeluxe-home",
  "midas-home-phone",
  "midas-home",
  "rar-home-phone",
  "rar-home",
  "salon-home-phone",
  "salon-home",
]);

let av1: boolean | undefined;
/** The short looping film, in the smallest format this browser can play. Browser only. */
export function loopSrc(id: string) {
  av1 ??= document.createElement("video").canPlayType('video/mp4; codecs="av01.0.05M.10"') === "probably";
  return `/work/media/${av1 && small.has(id) ? "av1" : "loops"}/${id}.mp4`;
}
export const posterSrc = (id: string) => `/work/media/posters/${id}.webp`;

/** True when the visitor is on a slow or metered connection. */
export function savesData() {
  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(link?.saveData || /2g|3g/.test(link?.effectiveType ?? ""));
}
