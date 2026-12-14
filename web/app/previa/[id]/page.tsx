import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { EntryView } from "@/components/entry";
import { getPreview, getSite } from "@/lib/wp";

export const metadata: Metadata = { title: "Prévia", robots: { index: false } };

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  if (!(await draftMode()).isEnabled) notFound();
  const [entry, site] = await Promise.all([getPreview((await params).id), getSite()]);
  if (!entry) notFound();
  return <EntryView entry={entry} options={site.options} />;
}
