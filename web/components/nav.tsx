"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/types";
import { Link } from "./link";

const clean = (url: string) => url.replace(/\/$/, "") || "/";

export function Nav({ items }: { items: MenuItem[] }) {
  const path = clean(usePathname());
  const menu = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const isActive = (url: string) => path === clean(url) || (clean(url) !== "/" && path.startsWith(`${clean(url)}/`));

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !bar.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const closeAll = () => {
    setOpen(null);
    menu.current?.close();
  };
  const top =
    "flex min-h-11 max-w-[9.25rem] items-center text-[0.8125rem] leading-[1.35] text-balance transition-colors duration-300 hover:text-accent";

  return (
    <nav aria-label="Principal">
      <ul ref={bar} className="hidden items-center gap-9 lg:flex">
        {items.map((item) => (
          <li key={item.url} className="relative flex items-center gap-1">
            <Link
              href={item.url}
              target={item.target}
              aria-current={isActive(item.url) ? "page" : undefined}
              className={`${top} ${isActive(item.url) ? "text-accent" : ""}`}
              onClick={closeAll}
            >
              {item.title}
            </Link>
            {item.children.length > 0 && (
              <>
                <button
                  type="button"
                  aria-expanded={open === item.url}
                  aria-label={`Abrir lista: ${item.title}`}
                  className="flex h-11 w-7 items-center justify-center"
                  onClick={() => setOpen(open === item.url ? null : item.url)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className={`size-3.5 transition-transform duration-300 ${open === item.url ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M5 9l7 7 7-7" />
                  </svg>
                </button>
                {open === item.url && (
                  <ul className="absolute top-[calc(100%+0.8rem)] -left-6 z-10 w-64 border border-line bg-bg py-3">
                    {item.children.map((child) => (
                      <li key={child.url}>
                        <Link
                          href={child.url}
                          target={child.target}
                          className="block px-6 py-2.5 text-sm transition-colors duration-300 hover:text-accent"
                          onClick={closeAll}
                        >
                          {child.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="flex size-12 items-center justify-center lg:hidden"
        aria-haspopup="dialog"
        aria-label="Menu"
        onClick={() => menu.current?.showModal()}
      >
        <svg
          viewBox="0 0 24 24"
          className="size-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>
      <dialog
        ref={menu}
        aria-label="Menu"
        data-lenis-prevent
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-bg px-5 py-3 text-fg md:px-10"
      >
        <button
          type="button"
          className="ml-auto flex size-12 items-center justify-center"
          aria-label="Fechar"
          onClick={() => menu.current?.close()}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <ul className="mt-4">
          {items.map((item) => (
            <li key={item.url} className="border-b border-line py-3">
              <Link
                href={item.url}
                target={item.target}
                aria-current={path === clean(item.url) ? "page" : undefined}
                className="block py-2 font-title text-title font-medium"
                onClick={closeAll}
              >
                {item.title}
              </Link>
              {item.children.length > 0 && (
                <ul className="pb-2">
                  {item.children.map((child) => (
                    <li key={child.url}>
                      <Link
                        href={child.url}
                        target={child.target}
                        className="block py-2.5 text-muted"
                        onClick={closeAll}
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
      </dialog>
    </nav>
  );
}
