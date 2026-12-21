import type { AlbumCard, EventCard, GroupCard, PaperCard } from "@/lib/types";
import { HeadingText } from "./heading-text";
import { Arrow, Link } from "./link";
import { Photo } from "./photo";

/** A card per group: its drawing on its own soft color, then the name. */
export function GroupList({ groups }: { groups: GroupCard[] }) {
  return (
    <ul
      className={`grid gap-x-8 gap-y-12 sm:grid-cols-2 ${groups.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
    >
      {groups.map((g) => {
        const art = g.art ?? g.image;
        const bg = /^#[0-9a-f]{3,8}$/i.test(g.color)
          ? g.color
          : "var(--site-soft)";
        const drawing = art && !/\.jpe?g$/i.test(art.url);
        return (
          <li key={g.id} data-reveal>
            <Link href={g.path} className="group block">
              <span
                className="block aspect-[16/10] overflow-hidden"
                style={{ background: bg }}
              >
                {art && (
                  <Photo
                    img={{ ...art, alt: "" }}
                    sizes="(min-width: 64rem) 26rem, (min-width: 40rem) 50vw, 100vw"
                    className={`size-full transition-transform duration-1000 ease-soft group-hover:scale-[1.03] ${drawing ? "object-contain p-3" : "object-cover"}`}
                  />
                )}
              </span>
              <span className="mt-5 flex items-start justify-between gap-6">
                <span>
                  <span className="block text-xl leading-snug font-medium transition-colors duration-300 group-hover:text-accent">
                    <HeadingText>{g.title}</HeadingText>
                  </span>
                  {g.ja && (
                    <span lang="ja" className="mt-1 block font-ja text-muted">
                      {g.ja}
                    </span>
                  )}
                </span>
                <Arrow className="mt-1 size-5" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function EventList({ events }: { events: EventCard[] }) {
  return (
    <ul className="border-t border-line">
      {events.map((e) => (
        <li key={e.id} data-reveal className="border-b border-line">
          <Link
            href={e.path}
            className="group grid gap-x-10 gap-y-6 py-10 sm:grid-cols-[11rem_1fr_auto]"
          >
            {e.image && (
              <Photo
                img={e.image}
                sizes="11rem"
                className={`w-44 ${e.isPast ? "opacity-70 grayscale-[35%]" : ""}`}
              />
            )}
            <div className="sm:col-start-2">
              {e.isPast && (
                <p className="mb-3 inline-block border border-line px-2.5 py-0.5 text-sm text-muted">
                  Realizado
                </p>
              )}
              <h3 className="text-title transition-colors duration-300 group-hover:text-accent">
                <HeadingText>{e.title}</HeadingText>
              </h3>
              {e.ja && (
                <p className="mt-1.5 font-ja text-lg" lang="ja">
                  {e.ja}
                </p>
              )}
              {e.summary && (
                <p className="mt-6 whitespace-pre-line text-muted">
                  {e.summary}
                </p>
              )}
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
              <Photo
                img={p.image}
                sizes="(min-width: 64rem) 18rem, 50vw"
                className="w-full border border-line"
              />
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
