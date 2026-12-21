import type { CSSProperties } from "react";
import type { Movement } from "@/lib/types";

// Fixed numbers, so the server and the browser draw the same thing.
const pieces = Array.from({ length: 26 }, (_, i) => {
  const near = i % 4 === 0;
  return {
    left: `${(i * 61.8 + 4) % 100}%`,
    "--size": `${near ? 7 + (i % 3) : 3 + (i % 3)}px`,
    "--sway": `${(i % 2 ? 1 : -1) * (14 + (i % 5) * 7)}px`,
    "--turn": `${(i % 2 ? 1 : -1) * (120 + (i % 4) * 70)}deg`,
    animationDuration: `${near ? 13 + (i % 5) : 19 + (i % 7) * 1.5}s`,
    animationDelay: `${-((i * 7.3) % 26)}s`,
  } as CSSProperties;
});

/** Snow, petals, bubbles or lights drifting over a page top. Only decoration. */
export function Falling({ kind }: { kind?: Movement }) {
  if (!kind) return null;
  const list = kind === "neve" ? pieces : pieces.slice(0, 16);
  return (
    <div
      aria-hidden="true"
      className={`falling falling-${kind} pointer-events-none absolute inset-0 overflow-clip`}
    >
      {list.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}
