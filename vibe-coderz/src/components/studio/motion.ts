"use client";

import { useSyncExternalStore } from "react";

// Films and diagrams always play, unless the visitor's own device asks for less motion.
const query = () => matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(callback: () => void) {
  const media = query();
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
export function useStudioMotion() {
  return useSyncExternalStore(subscribe, () => !query().matches, () => false);
}
