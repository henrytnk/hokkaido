import type { EventInfo, Link } from "./types";

const date = (iso: string) => new Date(`${iso}T12:00:00Z`);
const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...options }).format(date(iso));

export const day = (iso: string) => part(iso, { day: "numeric" });
export const month = (iso: string) => part(iso, { month: "long" });
export const year = (iso: string) => part(iso, { year: "numeric" });
export const weekday = (iso: string) => part(iso, { weekday: "long" });

export function fullDate(e: EventInfo) {
  if (!e.start) return "";
  const long = (iso: string) => part(iso, { day: "numeric", month: "long", year: "numeric" });
  return e.end && e.end !== e.start ? `${long(e.start)} a ${long(e.end)}` : `${weekday(e.start)}, ${long(e.start)}`;
}

const hour = (time: string) => {
  const [h, m] = time.split(":");
  return `${Number(h)}h${m === "00" ? "" : m}`;
};
export function hours(e: EventInfo) {
  if (!e.startTime) return "";
  return e.endTime ? `${hour(e.startTime)} às ${hour(e.endTime)}` : hour(e.startTime);
}

export const hasLink = (link: Link | "" | undefined): link is Link => Boolean(link && link.url);

/** The user name in "@name", "name" or a full Instagram address. */
export const instagramUser = (value: string) =>
  value.trim().match(/^(?:@|(?:https?:\/\/)?(?:www\.)?instagram\.com\/)?([\w.]{1,30})\/?(?:\?.*)?$/i)?.[1] ?? "";

/** Turns a phone, e-mail or address typed in WordPress into something clickable. */
export function contactHref(value: string, note = "") {
  const text = value.trim();
  if (/^https?:\/\//.test(text)) return text;
  if (/^\S+@\S+\.\S+$/.test(text)) return `mailto:${text}`;
  const digits = text.replace(/\D/g, "");
  if (digits.length < 8) return null;
  // Numbers typed without an area code are from São Paulo.
  const local = digits.length < 10 ? `11${digits}` : digits;
  const number = local.startsWith("55") && local.length > 11 ? local : `55${local}`;
  return /whatsapp/i.test(note) ? `https://wa.me/${number}` : `tel:+${number}`;
}

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Adds ids to the h2s and returns them as a list for the side index. */
export function withHeadings(html: string) {
  const headings: { id: string; text: string }[] = [];
  const out = html.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const id = slugify(text) || `parte-${headings.length + 1}`;
    headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, headings };
}
