"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Holds the line of logos still until it is on screen, so it always opens on the first brand.
export function Roll({ className, children }: { className: string; children: ReactNode }) {
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = line.current;
    if (!node) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.rolling = "";
      seen.disconnect();
    }, { rootMargin: "0px 0px -15% 0px" });
    seen.observe(node);
    return () => seen.disconnect();
  }, []);
  return <div ref={line} className={className}>{children}</div>;
}
