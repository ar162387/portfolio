"use client";

import { useEffect, useRef } from "react";
import { loopSrc, posterSrc, savesData } from "@/data/films";
import { box, shell } from "./helmet";
import { Mark } from "./Mark";
import s from "./Loader.module.css";

// Shown once per visit. layout.tsx sets data-loading before the first paint and
// removes it after 8 seconds whatever happens, so nobody gets stuck here.
const shortest = 1000; // Long enough to see the helmet wake up.
const films = 4000; // Wait this long for films. Their still pictures stand in after that.
const longest = 6500; // Wait this long for type and pictures.

const picture = (src: string) =>
  new Promise<void>((done) => {
    const image = new Image();
    image.onload = image.onerror = () => done();
    image.src = src;
  });

// Some phones refuse to fetch a film before it plays. They report "suspend".
const film = (video: HTMLVideoElement) =>
  new Promise<void>((done) => {
    if (video.readyState >= 4) return done();
    for (const name of ["canplaythrough", "suspend", "error", "emptied"])
      video.addEventListener(name, () => done(), { once: true });
    if (video.hasAttribute("src")) return;
    video.preload = "auto";
    video.src = loopSrc(video.dataset.loop!);
  });

// The helmet flies from the middle of the screen to its place in the header.
async function land(loader: HTMLElement, helmet: HTMLElement) {
  const home = document.querySelector(".signature [data-mark]")?.getBoundingClientRect();
  if (!home?.width || home.bottom < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches || !helmet.animate) return;
  loader.dataset.leaving = "";
  await new Promise((r) => setTimeout(r, 260)); // One last blink.
  const from = helmet.getBoundingClientRect();
  const scale = home.width / from.width;
  const x = home.left + home.width / 2 - from.left - from.width / 2;
  const y = home.top + home.height / 2 - from.top - from.height / 2;
  await helmet
    .animate([{ transform: "none" }, { transform: `translate(${x}px, ${y}px) scale(${scale})` }], {
      duration: 640,
      easing: "cubic-bezier(.65,0,.15,1)",
      fill: "forwards",
    })
    .finished.catch(() => {});
}

export function Loader() {
  const cover = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (!("loading" in root.dataset)) return;
    let stopped = false;
    let full = false;
    let finish = 0;
    // The opening picks its project in the first frame. Look at the page after that.
    const begin = window.setTimeout(() => {
      const videos = [...document.querySelectorAll<HTMLVideoElement>("main video[data-loop]")];
      const pictures = new Set([
        ...videos.map((v) => posterSrc(v.dataset.loop!)),
        ...[...document.querySelectorAll<HTMLImageElement>("main img")].map((i) => i.currentSrc || i.src),
      ]);
      pictures.delete("");
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const moving = still || savesData() ? [] : videos;
      const total = pictures.size + moving.length + 1;
      let ready = 0;
      const step = () => {
        ready += 1;
        // Films still arrive after the helmet is full. They must not empty it again.
        if (!full) bar.current?.style.setProperty("--done", String(ready / total));
      };
      const basics = Promise.all([document.fonts.ready.then(step), ...[...pictures].map((src) => picture(src).then(step))]);
      // Four at a time, from the top of the page down. This carries on after the loader has gone.
      const queue = [...moving];
      const line = async () => {
        for (let next = queue.shift(); next && !stopped; next = queue.shift()) {
          if (next.isConnected) await Promise.race([film(next), new Promise((r) => setTimeout(r, 8000))]);
          step();
        }
      };
      const all = basics.then(() => Promise.all([line(), line(), line(), line()]));
      const at = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms - performance.now())));
      Promise.race([Promise.all([basics, Promise.race([all, at(films)])]), at(longest)])
        .then(() => at(shortest))
        .then(() => {
          if (stopped) return;
          full = true;
          bar.current?.style.setProperty("--done", "1");
          // A moment for the helmet to fill.
          finish = window.setTimeout(async () => {
            if (cover.current && bar.current) await land(cover.current, bar.current);
            delete root.dataset.loading;
          }, 220);
        });
    }, 60);
    return () => {
      stopped = true;
      clearTimeout(begin);
      clearTimeout(finish);
    };
  }, []);
  return (
    <div className={s.loader} role="status" aria-label="Loading" ref={cover}>
      <div className={s.helmet} ref={bar}>
        {[s.empty, s.full].map((look) => (
          <div key={look} className={look}>
            <svg viewBox={box} aria-hidden>
              <path d={shell} />
            </svg>
          </div>
        ))}
        <Mark />
      </div>
      <strong className={s.name} aria-hidden>
        Vibecoderzz
      </strong>
    </div>
  );
}
