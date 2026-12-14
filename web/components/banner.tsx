import type { CSSProperties } from "react";
import type { Img } from "@/lib/types";
import { Photo } from "./photo";

// Fixed numbers, so the server and the browser draw the same snow.
const flakes = Array.from({ length: 26 }, (_, i) => {
  const near = i % 4 === 0;
  return {
    left: `${(i * 61.8 + 4) % 100}%`,
    "--size": `${near ? 7 + (i % 3) : 3 + (i % 3)}px`,
    "--sway": `${(i % 2 ? 1 : -1) * (14 + (i % 5) * 7)}px`,
    animationDuration: `${near ? 13 + (i % 5) : 19 + (i % 7) * 1.5}s`,
    animationDelay: `${-((i * 7.3) % 26)}s`,
  } as CSSProperties;
});

const Snow = () => (
  <div aria-hidden="true" className="snow pointer-events-none absolute inset-0 overflow-clip">
    {flakes.map((style, i) => (
      <i key={i} style={style} />
    ))}
  </div>
);

/** A page opening with an illustration that melts into the background color. */
export function Banner({
  img,
  color,
  snow,
  children,
}: {
  img: Img;
  color?: string;
  snow?: boolean;
  children: React.ReactNode;
}) {
  const bg = color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : "var(--site-soft)";
  return (
    <header className="relative isolate overflow-clip bg-bg" style={{ "--bg": bg } as CSSProperties}>
      <div className="wrap grid items-center gap-y-6 pt-16 pb-6 md:pt-24 lg:min-h-[min(40rem,78svh)] lg:grid-cols-12 lg:py-12">
        <div className="relative z-10 lg:col-span-5 lg:col-start-1 lg:row-start-1">{children}</div>
        <div data-drift className="-mx-5 md:mx-0 lg:col-span-8 lg:col-start-5 lg:row-start-1 lg:-mr-10">
          <div data-intro>
            <Photo img={img} sizes="(min-width: 64rem) 60vw, 100vw" className="soft-edges h-auto w-full" priority />
          </div>
        </div>
      </div>
      {snow && <Snow />}
    </header>
  );
}
