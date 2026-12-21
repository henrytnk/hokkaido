"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const subscribe = (change: () => void) => {
  window.addEventListener("scroll", change, { passive: true });
  return () => window.removeEventListener("scroll", change);
};
const atTop = () => window.scrollY < 8;

/** Half of the background fade in globals.css, so the text swaps when the bar is half white. */
const SWAP_AT = 150;

/**
 * The bar at the top of every page. While the page sits at the very top it is see-through
 * (white text over a dark photo, see globals.css). Once the visitor scrolls it turns white.
 */
export function Bar({ children }: { children: React.ReactNode }) {
  const top = useSyncExternalStore(subscribe, atTop, () => true);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const bar = ref.current;
    if (!bar || bar.hasAttribute("data-ink-top") === top) return;
    const swap = () => {
      bar.setAttribute("data-swap", "");
      bar.toggleAttribute("data-ink-top", top);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => bar.removeAttribute("data-swap")),
      );
    };
    const timer = window.setTimeout(swap, SWAP_AT);
    return () => window.clearTimeout(timer);
  }, [top]);

  return (
    <header
      ref={ref}
      data-top={top || undefined}
      data-ink-top=""
      className="site-bar sticky top-0 z-40 border-b"
    >
      {children}
    </header>
  );
}
