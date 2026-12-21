import type { CSSProperties } from "react";
import type { Img, Movement } from "@/lib/types";
import { Falling } from "./falling";
import { Photo } from "./photo";

/** A page opening with an illustration on a soft background color. */
export function Banner({
  img,
  color,
  movement,
  big,
  children,
}: {
  img: Img;
  color?: string;
  movement?: Movement;
  /** Short titles leave more room for the picture. */
  big?: boolean;
  children: React.ReactNode;
}) {
  const bg =
    color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : "var(--site-soft)";
  // Drawings are see-through already. Photos need their edges to fade into the color.
  const edges = /\.jpe?g$/i.test(img.url) ? "soft-edges" : "";
  return (
    <header
      className="banner under-bar relative isolate overflow-clip bg-bg"
      style={{ "--bg": bg } as CSSProperties}
    >
      <div className="wrap grid items-center gap-y-6 pt-16 pb-6 md:pt-24 lg:min-h-[min(40rem,78svh)] lg:grid-cols-12 lg:gap-x-10 lg:py-12">
        <div className="relative z-10 min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-1">
          {children}
        </div>
        <div
          data-drift
          className={`-mx-5 md:mx-0 lg:row-start-1 lg:-mr-10 ${big ? "lg:col-span-8 lg:col-start-5" : "lg:col-span-7 lg:col-start-6"}`}
        >
          <div data-intro>
            <Photo
              img={img}
              sizes="(min-width: 64rem) 60vw, 100vw"
              className={`h-auto w-full ${edges}`}
              priority
            />
          </div>
        </div>
      </div>
      <Falling kind={movement} />
    </header>
  );
}
