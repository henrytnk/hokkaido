import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryView } from "@/components/entry";
import { eventLines } from "@/lib/format";
import type { EventEntry } from "@/lib/types";
import { getEntry, getPaths, getSite, SITE_URL } from "@/lib/wp";

type Props = { params: Promise<{ slug?: string[] }> };

export async function generateStaticParams() {
  const paths = await getPaths();
  return paths.map(({ path }) => ({ slug: path.split("/").filter(Boolean) }));
}

const load = async (params: Props["params"]) => getEntry(((await params).slug ?? []).map(decodeURIComponent).join("/"));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = await load(params);
  if (!entry) return {};
  const home = entry.path === "/";
  const title = entry.seo.title || (home ? undefined : entry.title);
  const summary =
    entry.type === "evento"
      ? eventLines(entry).replaceAll("\n", ", ")
      : entry.type === "pagina"
        ? entry.fields.introducao
        : "resumo" in entry.fields
          ? entry.fields.resumo
          : "";
  const description = entry.seo.description || summary || undefined;
  const image = entry.seo.image ?? entry.image;
  return {
    ...(title && { title }),
    ...(description && { description }),
    alternates: { canonical: entry.path },
    ...(entry.seo.noindex && { robots: { index: false } }),
    ...(image && { openGraph: { title, description, locale: "pt_BR", images: [image.url] } }),
  };
}

function eventData(e: EventEntry, address: string) {
  const at = (date: string, time: string) => (time ? `${date}T${time}:00-03:00` : date);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: eventLines(e).replaceAll("\n", ", "),
    startDate: at(e.start, e.startTime),
    endDate: at(e.end || e.start, e.endTime),
    location: { "@type": "Place", name: e.place || address, address: e.place || address },
    image: e.image?.url,
    url: SITE_URL + e.path,
  };
}

export default async function Page({ params }: Props) {
  const [entry, site] = await Promise.all([load(params), getSite()]);
  if (!entry) notFound();
  return (
    <>
      {entry.type === "evento" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(eventData(entry, site.options.endereco ?? "")).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <EntryView entry={entry} options={site.options} />
    </>
  );
}
