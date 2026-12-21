"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/types";
import { Link } from "./link";

const clean = (url: string) => url.replace(/\/$/, "") || "/";

const Chevron = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`size-3.5 transition-transform duration-300 ease-soft ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    aria-hidden="true"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`size-4 shrink-0 ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/**
 * The main menu. On wide screens a list of items opens below its parent when the pointer rests on it,
 * when it gets keyboard focus, or with a tap on the arrow. The last item, Contato, is drawn as a button.
 * On narrow screens everything sits in a full screen panel.
 */
export function Nav({ items }: { items: MenuItem[] }) {
  const path = clean(usePathname());
  const menu = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const isActive = (item: MenuItem): boolean =>
    path === clean(item.url) ||
    (clean(item.url) !== "/" && path.startsWith(`${clean(item.url)}/`)) ||
    item.children.some(isActive);

  useEffect(() => {
    const close = (e: Event) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : !bar.current?.contains(e.target as Node)
      )
        setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  // Following any link closes whatever was open.
  const closeOnLink = (e: React.MouseEvent) => {
    if ((e.target as Element).closest("a")) {
      setOpen(null);
      menu.current?.close();
    }
  };

  const last = items.at(-1);
  const cta =
    last && last.children.length === 0 && /contato/i.test(last.url)
      ? last
      : null;
  const links = cta ? items.slice(0, -1) : items;

  return (
    <nav
      aria-label="Principal"
      className="flex items-center gap-2"
      onClick={closeOnLink}
    >
      <ul ref={bar} className="hidden items-center gap-1 lg:flex">
        {links.map((item) => {
          const active = isActive(item);
          const shown = open === item.url;
          return (
            <li
              key={item.url}
              className="group/item relative"
              onMouseLeave={() => shown && setOpen(null)}
            >
              <div className="flex items-center">
                <Link
                  href={item.url}
                  target={item.target}
                  aria-current={path === clean(item.url) ? "page" : undefined}
                  className={`relative flex h-11 items-center px-3 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-300 hover:text-seal ${active ? "text-seal" : ""}`}
                >
                  {item.title}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 bottom-1.5 h-px origin-left bg-seal transition-transform duration-500 ease-soft ${active ? "scale-x-100" : "scale-x-0 group-hover/item:scale-x-100"}`}
                  />
                </Link>
                {item.children.length > 0 && (
                  <button
                    type="button"
                    aria-expanded={shown}
                    aria-label={`Ver itens de ${item.title}`}
                    className="-ml-2 flex h-11 w-7 items-center justify-center transition-colors duration-300 hover:text-seal"
                    onClick={() => setOpen(shown ? null : item.url)}
                  >
                    <Chevron
                      className={`${shown ? "rotate-180" : "group-hover/item:rotate-180"}`}
                    />
                  </button>
                )}
              </div>
              {item.children.length > 0 && (
                <div
                  className={`absolute top-full left-0 z-10 pt-3 transition duration-300 ease-soft ${
                    shown
                      ? "visible translate-y-0 opacity-100"
                      : "invisible translate-y-1 opacity-0 group-focus-within/item:visible group-focus-within/item:translate-y-0 group-focus-within/item:opacity-100 group-hover/item:visible group-hover/item:translate-y-0 group-hover/item:opacity-100"
                  }`}
                >
                  <ul className="w-72 border border-line bg-bg p-2 text-fg shadow-[0_18px_40px_-18px_rgb(10_18_36/0.25)]">
                    {item.children.map((child) => {
                      const here = path === clean(child.url);
                      return (
                        <li key={child.url}>
                          <Link
                            href={child.url}
                            target={child.target}
                            aria-current={here ? "page" : undefined}
                            className={`group/link flex items-center justify-between gap-4 px-4 py-3 transition-colors duration-300 hover:bg-[color-mix(in_oklab,var(--site-dark)_5%,transparent)] ${here ? "text-seal" : ""}`}
                          >
                            {child.title}
                            <Arrow className="-translate-x-1 text-seal opacity-0 transition duration-300 ease-soft group-hover/link:translate-x-0 group-hover/link:opacity-100" />
                          </Link>
                        </li>
                      );
                    })}
                    <li className="mt-2 border-t border-line pt-2">
                      <Link
                        href={item.url}
                        target={item.target}
                        className="flex items-center justify-between gap-4 px-4 py-3 text-sm text-muted transition-colors duration-300 hover:text-seal"
                      >
                        Ver todos
                        <Arrow />
                      </Link>
                    </li>
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {cta && (
        <Link
          href={cta.url}
          target={cta.target}
          aria-current={path === clean(cta.url) ? "page" : undefined}
          className={`ml-4 hidden h-11 items-center border px-5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-300 lg:flex ${
            path === clean(cta.url)
              ? "border-emblem bg-emblem text-white"
              : "border-[var(--bar-ink)] text-[var(--bar-ink)] hover:border-emblem hover:bg-emblem hover:text-white"
          }`}
        >
          {cta.title}
        </Link>
      )}

      <button
        type="button"
        className="-mr-3 flex size-12 items-center justify-center lg:hidden"
        aria-haspopup="dialog"
        aria-label="Abrir menu"
        onClick={() => menu.current?.showModal()}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 8h16M4 16h16" />
        </svg>
      </button>

      <dialog
        ref={menu}
        aria-label="Menu"
        data-lenis-prevent
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg text-fg backdrop:bg-transparent"
      >
        <div className="wrap flex min-h-full flex-col">
          <div className="flex h-18 shrink-0 items-center justify-between border-b border-line">
            <span className="text-sm tracking-[0.18em] text-muted uppercase">
              Menu
            </span>
            <button
              type="button"
              className="-mr-3 flex size-12 items-center justify-center"
              aria-label="Fechar menu"
              onClick={() => menu.current?.close()}
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="py-4">
            {links.map((item) => (
              <li key={item.url} className="border-b border-line">
                <Link
                  href={item.url}
                  target={item.target}
                  aria-current={path === clean(item.url) ? "page" : undefined}
                  className={`flex items-center justify-between gap-4 py-4 font-title text-2xl ${isActive(item) ? "text-seal" : ""}`}
                >
                  {item.title}
                  <Arrow className="size-5 text-muted" />
                </Link>
                {item.children.length > 0 && (
                  <ul className="-mt-1 grid grid-cols-2 gap-2 pb-5">
                    {item.children.map((child) => (
                      <li key={child.url}>
                        <Link
                          href={child.url}
                          target={child.target}
                          aria-current={
                            path === clean(child.url) ? "page" : undefined
                          }
                          className={`flex min-h-12 items-center border border-line px-4 py-2 text-[0.9375rem] leading-snug ${path === clean(child.url) ? "border-seal text-seal" : ""}`}
                        >
                          {child.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          {cta && (
            <Link
              href={cta.url}
              target={cta.target}
              className="mt-auto mb-8 flex h-14 items-center justify-center bg-emblem text-white"
            >
              {cta.title}
            </Link>
          )}
        </div>
      </dialog>
    </nav>
  );
}
