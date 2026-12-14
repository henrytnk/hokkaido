import "server-only";
import { cache } from "react";
import type { Entry, Site } from "./types";

const API = `${(process.env.WORDPRESS_URL ?? "http://localhost:8890").replace(/\/$/, "")}/wp-json/hokkaido/v1`;
export const SECRET = process.env.HOKKAIDO_SECRET ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Every WordPress answer shares this tag. WordPress clears it when someone saves. */
export const TAG = "wordpress";

async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(API + path, {
    next: { tags: [TAG], revalidate: 3600 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`WordPress respondeu ${res.status} em ${path}`);
  return res.json();
}

export const getSite = cache(async (): Promise<Site> => {
  const site = await get<Site>("/site");
  if (!site) throw new Error("O plugin Hokkaido Core não está ativo no WordPress.");
  return site;
});

export const getEntry = cache((path: string) => get<Entry>(`/content?path=${encodeURIComponent(path)}`));

export async function getPaths() {
  return (await get<{ path: string; modified: string; noindex: boolean }[]>("/paths")) ?? [];
}

export async function getPreview(id: string): Promise<Entry | null> {
  const res = await fetch(`${API}/preview/${encodeURIComponent(id)}`, {
    cache: "no-store",
    headers: { "x-hokkaido-secret": SECRET },
  });
  return res.ok ? res.json() : null;
}

export function sendContact(body: Record<string, string>) {
  return fetch(`${API}/contact`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      "x-hokkaido-secret": SECRET,
    },
    body: JSON.stringify(body),
  });
}
