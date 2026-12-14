import type { Options } from "./types";

const hex = (value: string | undefined, fallback: string) =>
  value && /^#[0-9a-f]{3,8}$/i.test(value) ? value : fallback;

/** Colors and title font chosen in WordPress become CSS variables. */
export function themeCss(o: Options) {
  const vars = {
    "--site-bg": hex(o.cor_neve, "#FFFFFF"),
    "--site-soft": hex(o.cor_gelo, "#F5F6F7"),
    "--site-fg": hex(o.cor_tinta, "#14171C"),
    "--site-accent": hex(o.cor_vermelho, "#C8202F"),
    "--site-dark": hex(o.cor_indigo, "#14284B"),
    "--site-title": o.fonte_titulos === "mincho" ? "var(--font-mincho)" : "var(--font-gothic)",
  };
  return `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";")}}`;
}
