const point = (r: number, angle: number, cx = 100, cy = 100) =>
  `${(cx + r * Math.sin(angle)).toFixed(2)},${(cy - r * Math.cos(angle)).toFixed(2)}`;

const STEP = (2 * Math.PI) / 7;
const ARM = Math.atan2(19.5, 97);
const white = Array.from({ length: 7 }, (_, i) => {
  const a = i * STEP;
  return [point(99, a - ARM), point(92, a), point(99, a + ARM), point(19.5 / Math.sin(STEP / 2), a + STEP / 2)].join(
    " ",
  );
}).join(" ");
const red = Array.from({ length: 7 }, (_, i) => [point(87, i * STEP), point(22, (i + 0.5) * STEP)].join(" ")).join(" ");

/** The seven-pointed star of Hokkaido, redrawn from the association's emblem. */
export function Star({ className, tile = false }: { className?: string; tile?: boolean }) {
  return (
    <svg viewBox={tile ? "-14 -14 228 228" : "0 0 200 200"} className={className} aria-hidden="true">
      {tile && <rect x="-14" y="-14" width="228" height="228" className="fill-emblem" />}
      <polygon points={white} fill="white" />
      <polygon points={red} className="fill-seal" />
    </svg>
  );
}

/** The same star as a red seal, like the stamp that signs a Japanese print. */
export function Seal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 280" className={className} aria-hidden="true">
      <rect width="280" height="280" className="fill-seal" />
      <polygon points={white} fill="white" transform="translate(40 40)" />
    </svg>
  );
}
