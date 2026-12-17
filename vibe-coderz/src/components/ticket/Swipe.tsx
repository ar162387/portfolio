"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import s from "./Swipe.module.css";

// Same condition as Swipe.module.css.
const phone = "(max-width: 699px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";
// The first and last tile rest for this share of the way.
const rest = 0.08;

// On phones the box stops in the middle of the screen. Scrolling on slides its
// tiles past, then the page carries on.
export function Swipe({ tiles, back = false, children }: { tiles: number; back?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = ref.current!;
    const box = track.firstElementChild as HTMLElement;
    // The tiles come last. Some boxes have a list of numbers first.
    const row = [...track.querySelectorAll("ul")].at(-1)!;
    const media = matchMedia(phone);
    let placed = 0;
    let frame = 0;
    let hand = 0;
    const place = (x: number) => {
      row.scrollLeft = x;
      placed = row.scrollLeft;
    };
    const measure = () => {
      const travel = track.offsetHeight - box.offsetHeight;
      const gone = parseFloat(getComputedStyle(box).top) - track.getBoundingClientRect().top;
      return { travel, gone, max: row.scrollWidth - row.clientWidth };
    };
    const follow = () => {
      frame = 0;
      if (!media.matches || hand) return;
      const { travel, gone, max } = measure();
      if (travel <= 0) return;
      // Away from the middle, a sideways drag would not match the page, so only up and down work.
      row.style.touchAction = gone > 0 && gone < travel ? "" : "pan-y";
      const part = Math.min(1, Math.max(0, (gone / travel - rest) / (1 - 2 * rest)));
      place(max * (back ? 1 - part : part));
    };
    const ask = () => { frame ||= requestAnimationFrame(follow); };
    // A finger can still slide the tiles. The page keeps step, so nothing jumps afterwards.
    const slid = () => {
      if (!media.matches || Math.abs(row.scrollLeft - placed) < 2) return;
      const { travel, gone, max } = measure();
      if (gone <= 0 || gone >= travel || max <= 0) return;
      clearTimeout(hand);
      hand = window.setTimeout(() => { hand = 0; }, 160);
      placed = row.scrollLeft;
      const part = back ? 1 - placed / max : placed / max;
      scrollBy({ top: (rest + part * (1 - 2 * rest)) * travel - gone, behavior: "instant" });
    };
    const size = () => {
      track.style.setProperty("--box", `${box.offsetHeight}px`);
      if (!media.matches) {
        row.style.touchAction = "";
        place(0);
      }
      ask();
    };
    const sizes = new ResizeObserver(size);
    sizes.observe(box);
    media.addEventListener("change", size);
    addEventListener("scroll", ask, { passive: true });
    row.addEventListener("scroll", slid, { passive: true });
    return () => {
      sizes.disconnect();
      media.removeEventListener("change", size);
      removeEventListener("scroll", ask);
      row.removeEventListener("scroll", slid);
      cancelAnimationFrame(frame);
      clearTimeout(hand);
    };
  }, [back]);
  return (
    <div ref={ref} className={s.track} style={{ "--tiles": tiles } as CSSProperties}>
      {children}
    </div>
  );
}
