import type { Img } from "@/lib/types";
import { Photo } from "./photo";

/** Below this width a photo would look soft stretched across the screen, so it sits beside the title instead. */
const SHARP_WIDTH = 1000;

/**
 * A page opening with a real photo. Large photos fill the whole width, with the title on a dark shade
 * so it stays easy to read. Small photos keep their sharp size, next to the title.
 */
export function PhotoBanner({
  img,
  label,
  children,
}: {
  img: Img;
  label: string;
  children: React.ReactNode;
}) {
  const kicker = (
    <p
      data-intro
      className="mb-6 flex items-center gap-4 text-sm tracking-[0.18em] uppercase"
    >
      <span aria-hidden="true" className="h-px w-10 bg-seal" />
      {label}
    </p>
  );

  if (img.width < SHARP_WIDTH) {
    return (
      <header data-dark-top className="banner under-bar bg-emblem text-white">
        <div className="wrap grid items-center gap-10 py-16 md:py-24 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6 [&_.text-muted]:text-white/75">
            {kicker}
            {children}
          </div>
          <figure data-intro className="lg:col-span-6 lg:col-start-7">
            <Photo
              img={img}
              sizes="(min-width: 64rem) 40vw, 100vw"
              className="h-auto w-full"
              priority
            />
            {img.alt && (
              <figcaption className="mt-3 text-sm text-white/60">
                {img.alt}
              </figcaption>
            )}
          </figure>
        </div>
      </header>
    );
  }

  return (
    <header
      data-dark-top
      className="banner under-bar relative isolate flex min-h-[min(44rem,78svh)] overflow-clip bg-emblem text-white"
    >
      <div data-drift className="absolute inset-x-0 -top-10 -bottom-10 -z-20">
        <Photo
          img={img}
          sizes="100vw"
          className="size-full object-cover"
          priority
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(10_18_36/0.86),rgb(10_18_36/0.45)_45%,rgb(10_18_36/0.12)_75%),linear-gradient(to_right,rgb(10_18_36/0.7),transparent_65%)]"
      />
      <div className="wrap flex flex-col justify-end pt-32 pb-12 md:pb-20">
        <div className="max-w-3xl [&_.text-muted]:text-white/80">
          {kicker}
          {children}
        </div>
      </div>
    </header>
  );
}
