import type { MetadataRoute } from "next";
import { getPaths, SITE_URL } from "@/lib/wp";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await getPaths())
    .filter((p) => !p.noindex)
    .map((p) => ({ url: SITE_URL + p.path.replace(/(.)\/$/, "$1"), lastModified: p.modified }));
}
