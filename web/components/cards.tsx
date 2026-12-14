import type { AlbumCard, EventCard, GroupCard, PaperCard } from "@/lib/types";
import { HeadingText } from "./heading-text";
import { Arrow, Link } from "./link";
import { Photo } from "./photo";

export function GroupList({ groups }: { groups: GroupCard[] }) {
  return (
    <ul className="border-t border-line">
      {groups.map((g) => (
        <li key={g.id} data-reveal className="border-b border-line">
          <Link
            href={g.path}
            className="group flex items-center justify-between gap-6 py-6 transition-colors duration-300 hover:text-accent md:py-7"
          >
            <span className="font-title text-title font-medium">
              <HeadingText>{g.title}</HeadingText>
            </span>
            <Arrow className="size-6" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function EventList({ events }: { events: EventCard[] }) {
  return (
    <ul className="border-t border-line">
      {events.map((e) => (
        <li key={e.id} data-reveal className="border-b border-line">
          <Link href={e.path} className="group grid gap-x-10 gap-y-6 py-10 sm:grid-cols-[11rem_1fr_auto]">
            {e.image && <Photo img={e.image} sizes="11rem" className="w-44" />}
            <div className="sm:col-start-2">
              <h3 className="text-title transition-colors duration-300 group-hover:text-accent">
                <HeadingText>{e.title}</HeadingText>
              </h3>
              {e.ja && (
                <p className="mt-1.5 font-ja text-lg" lang="ja">
                  {e.ja}
                </p>
              )}
              {e.summary && <p className="mt-6 whitespace-pre-line text-muted">{e.summary}</p>}
            </div>
            <Arrow className="mt-1.5 hidden size-6 sm:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AlbumGrid({ albums }: { albums: AlbumCard[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((a) => (
        <li key={a.id} data-reveal>
          <Link href={a.path} className="group block">
            {a.image && (
              <span className="block overflow-hidden">
                <Photo
                  img={a.image}
                  sizes="(min-width: 64rem) 25rem, 100vw"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-1000 ease-soft group-hover:scale-[1.02]"
                />
              </span>
            )}
            <h3 className="mt-5 text-xl leading-snug transition-colors duration-300 group-hover:text-accent">
              <HeadingText>{a.title}</HeadingText>
            </h3>
            {a.summary && <p className="mt-2 text-muted">{a.summary}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function PaperGrid({ papers }: { papers: PaperCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {papers.map((p) => (
        <li key={p.id} data-reveal>
          <Link href={p.path} className="group block">
            {p.image && (
              <Photo img={p.image} sizes="(min-width: 64rem) 18rem, 50vw" className="w-full border border-line" />
            )}
            <h3 className="mt-4 text-lg leading-snug transition-colors duration-300 group-hover:text-accent">
              <HeadingText>{p.title}</HeadingText>
            </h3>
            <p className="text-muted">{p.month}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
