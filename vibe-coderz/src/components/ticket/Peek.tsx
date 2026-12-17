"use client";
import { useEffect, useRef } from "react";
import { Mark } from "./Mark";
import s from "./Peek.module.css";

// The big helmet in the footer. It rises when the footer is reached, watches the
// pointer, and looks around by itself when nothing is happening.
export function Peek() {
  const corner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = corner.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let frame = 0;
    const look = (x: number, y: number) => {
      el.style.setProperty("--x", x.toFixed(3));
      el.style.setProperty("--y", y.toFixed(3));
    };
    const wait = (ms: number) => {
      clearTimeout(timer);
      timer = window.setTimeout(wander, ms);
    };
    let side = -1;
    // Left, right, and now and then straight ahead.
    function wander() {
      side = -side;
      if (Math.random() < 0.28) look(0, 0);
      else look(side * (0.55 + Math.random() * 0.45), Math.random() * 1.5 - 1);
      wait(1100 + Math.random() * 1500);
    }
    const limit = (n: number) => Math.max(-1, Math.min(1, n));
    const watch = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        look(
          limit((event.clientX - box.left - box.width / 2) / (innerWidth * 0.4)),
          limit((event.clientY - box.top - box.height / 2) / (innerHeight * 0.4)),
        );
        wait(1800);
      });
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        el.toggleAttribute("data-down", !entry.isIntersecting);
        clearTimeout(timer);
        removeEventListener("pointermove", watch);
        removeEventListener("pointerdown", watch);
        if (!entry.isIntersecting) return;
        wait(900);
        addEventListener("pointermove", watch, { passive: true });
        addEventListener("pointerdown", watch, { passive: true });
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", watch);
      removeEventListener("pointerdown", watch);
    };
  }, []);
  return (
    <div className={s.corner} ref={corner} aria-hidden>
      <div className={s.helmet}>
        <Mark />
      </div>
    </div>
  );
}
