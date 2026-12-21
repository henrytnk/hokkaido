"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Img } from "@/lib/types";

const arrow =
  "flex size-12 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white hover:text-black transition-colors duration-300";

export function Gallery({
  photos,
  columns = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  ratio = "aspect-[4/3]",
}: {
  photos: Img[];
  columns?: string;
  ratio?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const photo = photos[index];
  const move = (step: number) =>
    setIndex((i) => (i + step + photos.length) % photos.length);

  return (
    <>
      <ul className={`grid gap-3 md:gap-5 ${columns}`}>
        {photos.map((p, i) => (
          <li key={p.url} data-reveal>
            <button
              type="button"
              className="group block w-full overflow-hidden"
              aria-label={`Ampliar: ${p.alt || `foto ${i + 1}`}`}
              onClick={() => {
                setIndex(i);
                setOpen(true);
                dialog.current?.showModal();
              }}
            >
              <Image
                src={p.url}
                width={p.width}
                height={p.height}
                alt=""
                sizes="(min-width: 64rem) 18rem, 50vw"
                className={`w-full object-cover transition-transform duration-1000 ease-soft group-hover:scale-[1.02] ${ratio}`}
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label="Fotos"
        data-lenis-prevent
        className="m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-4 text-white"
        onClose={(e) => setOpen(e.currentTarget.open)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="mx-auto flex h-full max-w-5xl flex-col items-center justify-center gap-5">
          {/* Only while open, so closed galleries do not download large photos. */}
          {open && (
            <Image
              key={photo.url}
              src={photo.url}
              width={photo.width}
              height={photo.height}
              alt={photo.alt}
              loading="eager"
              sizes="90vw"
              className="h-auto max-h-[72dvh] w-auto max-w-full object-contain"
              style={{
                width: `min(100%, ${Math.max(photo.width, Math.min(photo.width * 2, 760))}px)`,
              }}
            />
          )}
          <p className="text-center text-sm" aria-live="polite">
            {photo.caption} {index + 1} / {photos.length}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className={arrow}
              aria-label="Foto anterior"
              onClick={() => move(-1)}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              className={arrow}
              aria-label="Fechar"
              onClick={() => dialog.current?.close()}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <button
              type="button"
              className={arrow}
              aria-label="Próxima foto"
              onClick={() => move(1)}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
