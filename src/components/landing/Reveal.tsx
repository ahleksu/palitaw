"use client";

import { useLayoutEffect } from "react";

// Marks every [data-reveal] element on the page as shown when it scrolls into view.
// Elements already on screen at mount are shown at once, so nothing above the fold flickers.
// The hidden state only applies after this runs (the pl-reveal-ready class), so content never stays hidden without JS.
export function RevealRoot() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.shown = "";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const viewport = window.innerHeight;
    for (const item of items) {
      const box = item.getBoundingClientRect();
      if (box.top < viewport && box.bottom > 0) item.dataset.shown = "";
      else observer.observe(item);
    }
    root.classList.add("pl-reveal-ready");
    return () => {
      observer.disconnect();
      root.classList.remove("pl-reveal-ready");
    };
  }, []);
  return null;
}
