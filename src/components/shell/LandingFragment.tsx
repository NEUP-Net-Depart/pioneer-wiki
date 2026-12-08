"use client";

import { useEffect } from "react";

/** The browser can look for a bookmark before the streamed page has inserted its target. */
export function LandingFragment() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      if (window.location.hash !== hash) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const bounds = target.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return null;
}
