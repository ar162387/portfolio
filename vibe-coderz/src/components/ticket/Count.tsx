"use client";

import { useEffect, useRef } from "react";
import { useStudioMotion } from "../studio/motion";
import s from "./Count.module.css";

const text = (value: number, digits: number) =>
  value.toLocaleString("en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Counts up from zero the first time it is properly in view.
export function Count({ value, before = "", after = "" }: { value: number; before?: string; after?: string }) {
  const shown = useRef<HTMLSpanElement>(null);
  const motion = useStudioMotion();
  const digits = String(value).split(".")[1]?.length ?? 0;
  const end = before + text(value, digits) + after;
  useEffect(() => {
    const node = shown.current;
    if (!motion || !node) return;
    const write = (n: number) => { node.textContent = before + text(n, digits) + after; };
    let frame = 0;
    write(0);
    let wait = 0;
    const run = () => {
      middle.disconnect();
      screen.disconnect();
      clearTimeout(wait);
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 1600);
        write(value * (1 - (1 - t) ** 4));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    // Start once the number has cleared the bottom third of the screen.
    const middle = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) run(); }, { threshold: 1, rootMargin: "0px 0px -33% 0px" });
    // A number that stays lower down, with no more page to scroll, must not sit at zero.
    const screen = new IntersectionObserver(([entry]) => {
      clearTimeout(wait);
      if (entry.isIntersecting) wait = window.setTimeout(run, 3000);
    }, { threshold: 1 });
    middle.observe(node);
    screen.observe(node);
    return () => { middle.disconnect(); screen.disconnect(); clearTimeout(wait); cancelAnimationFrame(frame); write(value); };
  }, [motion, value, before, after, digits]);
  return (
    <span className={s.count}>
      <span className={s.end}>{end}</span>
      <span ref={shown} aria-hidden>{end}</span>
    </span>
  );
}

export type Figure = { value: number; before?: string; after?: string; label: string };
export function Figures({ items, small = false }: { items: readonly Figure[]; small?: boolean }) {
  return (
    <ul className={`${s.figures} ${small ? s.small : ""}`}>
      {items.map(({ label, ...number }) => (
        <li key={label}><strong><Count {...number} /></strong> {label}</li>
      ))}
    </ul>
  );
}
