import { contactHref, eventLines, hasLink, typedDate } from "@/lib/format";
import type {
  AlbumEntry,
  Entry,
  EventEntry,
  GroupEntry,
  Options,
  PageEntry,
  PaperEntry,
  Top,
} from "@/lib/types";
import { Banner } from "./banner";
import { PhotoBanner } from "./photo-banner";
import { Gallery } from "./gallery";
import { HeadingText } from "./heading-text";
import { Link, solidButton } from "./link";
import { Photo } from "./photo";
import { Instagram, Prose, Sections } from "./sections";

/** The opening of every page: plain, or with the picture chosen in WordPress. */
/** With a label, a photo opens the page across the full width. Group pages keep their own picture style. */
function Title({
  title,
  ja,
  intro,
  top,
  label,
}: {
  title: string;
  ja?: string;
  intro?: string;
  top: Top;
  label?: string;
}) {
  const long = title.length > 34;
  const text = (
    <>
      <h1
        data-intro
        className={`max-w-[24ch] break-words ${top.capa && long ? "text-[clamp(1.625rem,2.9vw,2.625rem)] leading-[1.18] tracking-[-0.025em]" : "text-display"}`}
      >
        <HeadingText>{title}</HeadingText>
      </h1>
      {ja && (
        <p data-intro lang="ja" className="mt-5 font-ja text-2xl md:text-3xl">
          {ja}
        </p>
      )}
      {intro && (
        <p
          data-intro
          className="mt-6 max-w-xl text-lg whitespace-pre-line text-muted"
        >
          {intro}
        </p>
      )}
    </>
  );
  if (!top.capa)
    return (
      <header className="wrap pt-20 pb-14 md:pt-36 md:pb-20">{text}</header>
    );
  if (label && /\.jpe?g$/i.test(top.capa.url)) {
    return (
      <PhotoBanner img={top.capa} label={label}>
        {text}
      </PhotoBanner>
    );
  }
  return (
    <Banner
      img={top.capa}
      color={top.capa_cor}
      movement={top.capa_movimento}
      big={title.length < 15}
    >
      {text}
    </Banner>
  );
}

function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="border-t border-line">
      {rows
        .filter(([, value]) => value)
        .map(([name, value], i) => (
          <div key={i} className="border-b border-line py-4">
            <dt className="text-sm text-muted">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

const Body = ({
  children,
  aside,
}: {
  children: React.ReactNode;
  aside: React.ReactNode;
}) => (
  <div className="wrap">
    <div className="grid gap-x-10 gap-y-12 border-t border-line py-14 md:py-24 lg:grid-cols-12">
      {aside && <aside className="lg:col-span-4">{aside}</aside>}
      <div className="max-w-2xl min-w-0 space-y-14 lg:col-span-8 lg:col-start-5">
        {children}
      </div>
    </div>
  </div>
);

function Page({ e, o }: { e: PageEntry; o: Options }) {
  return (
    <>
      {e.fields.mostrar_cabecalho !== false ? (
        <Title
          title={e.title}
          ja={e.fields.titulo_ja}
          intro={e.fields.introducao}
          top={e.fields}
          label="Associação Hokkaido"
        />
      ) : (
        e.sections[0]?.layout !== "hero" && (
          <h1 className="sr-only">{e.title}</h1>
        )
      )}
      <Sections sections={e.sections} options={o} />
    </>
  );
}

function Event({ e }: { e: EventEntry }) {
  const photos = e.fields.fotos || [];
  const extras = e.fields.destaques || [];
  return (
    <>
      <Title
        title={e.title}
        ja={e.fields.titulo_ja}
        intro={eventLines(e)}
        top={e.fields}
        label="Evento"
      />
      <Body
        aside={
          e.image && (
            <Photo
              img={e.image}
              sizes="24rem"
              className="w-full max-w-96"
              priority
            />
          )
        }
      >
        {extras.length > 0 && (
          <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2">
            {extras.map((x) => (
              <li
                key={x.nome}
                className="flex items-center gap-4 border-b border-line py-4"
              >
                {x.imagem && (
                  <Photo
                    img={x.imagem}
                    sizes="5rem"
                    className="size-16 object-cover"
                  />
                )}
                <span>
                  <span lang="ja" className="font-ja block text-xl">
                    {x.nome_ja}
                  </span>
                  {x.nome}
                </span>
              </li>
            ))}
          </ul>
        )}
        {e.fields.descricao && <Prose html={e.fields.descricao} />}
        {hasLink(e.fields.link) && !e.isPast && (
          <Link
            href={e.fields.link.url}
            target={e.fields.link.target}
            className={solidButton}
          >
            {e.fields.link.title}
          </Link>
        )}
        {photos.length > 0 && (
          <Gallery photos={photos} columns="grid-cols-2 sm:grid-cols-3" />
        )}
      </Body>
    </>
  );
}

function Group({ e }: { e: GroupEntry }) {
  const f = e.fields;
  const photos = f.fotos || [];
  // Up to three photos sit beside the text. With more, the first one does and the rest go below.
  const beside = photos.length > 3 ? photos.slice(0, 1) : photos;
  const below = photos.slice(beside.length);
  const events = (f.eventos || []).filter(
    (event) => event.fotos && event.fotos.length > 0,
  );
  const facts: [string, React.ReactNode][] = [
    ["Quando", f.encontros],
    ["Onde", f.local],
    ...(f.contatos || []).map((c): [string, React.ReactNode] => {
      const href = contactHref(c.valor, c.nota);
      return [
        c.nome,
        <>
          {href ? (
            <a
              href={href}
              className="break-all transition-colors duration-300 hover:text-accent"
            >
              {c.valor.replace(/^https?:\/\/|\/$/g, "")}
            </a>
          ) : (
            c.valor
          )}
          {c.nota && <span className="block text-sm text-muted">{c.nota}</span>}
        </>,
      ];
    }),
  ];
  const aside = photos.length > 0 || facts.some(([, value]) => value);
  return (
    <>
      {/* A real photo (no falling snow or petals) opens across the full width, like the other pages.
          Drawings keep their soft banner. */}
      <Title
        title={e.title}
        ja={f.titulo_ja}
        intro={f.resumo}
        top={f}
        label={f.capa_movimento ? undefined : "Grupos Hokkaido"}
      />
      <Body
        aside={
          aside && (
            <div className="space-y-10 lg:sticky lg:top-28">
              {beside.length > 0 && (
                <Gallery
                  photos={beside}
                  columns={
                    beside.length > 1
                      ? "grid-cols-2 lg:grid-cols-1"
                      : "grid-cols-1"
                  }
                  ratio=""
                />
              )}
              {facts.some(([, value]) => value) && <Facts rows={facts} />}
            </div>
          )
        }
      >
        {f.descricao && <Prose html={f.descricao} />}
      </Body>
      {below.length > 0 && (
        <div className="wrap">
          <div className="border-t border-line py-14 md:py-24">
            <Gallery photos={below} />
          </div>
        </div>
      )}
      {events.map((event, i) => (
        <section key={i} className="wrap">
          <div className="grid gap-x-10 gap-y-8 border-t border-line py-14 md:py-20 lg:grid-cols-12">
            <header className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <h2 className="text-title text-balance">{event.titulo}</h2>
                {event.data && <p className="mt-2 text-muted">{typedDate(event.data)}</p>}
                {event.texto && <Prose html={event.texto} className="mt-6" />}
              </div>
            </header>
            <div className="min-w-0 lg:col-span-8">
              <Gallery
                photos={event.fotos || []}
                columns="grid-cols-2 sm:grid-cols-3"
              />
            </div>
          </div>
        </section>
      ))}
      {f.instagram && (
        <Instagram
          s={{
            layout: "instagram",
            titulo: "Nosso Insta",
            perfil: f.instagram,
          }}
        />
      )}
    </>
  );
}

function Album({ e }: { e: AlbumEntry }) {
  return (
    <>
      <Title
        title={e.title}
        ja={e.fields.titulo_ja}
        intro={e.fields.resumo}
        top={e.fields}
        label="Galeria de fotos"
      />
      <div className="wrap">
        <div className="border-t border-line py-14 md:py-24">
          <Gallery photos={e.fields.fotos || []} />
        </div>
      </div>
    </>
  );
}

function Paper({ e }: { e: PaperEntry }) {
  return (
    <>
      <Title
        title={e.title}
        intro={e.fields.mes}
        top={e.fields}
        label="Jornal"
      />
      <div className="wrap">
        <div className="border-t border-line py-14 md:py-24">
          {e.fields.pdf && (
            <a href={e.fields.pdf.url} className={`${solidButton} mb-14`}>
              Baixar PDF
            </a>
          )}
          <Gallery photos={e.fields.paginas || []} ratio="aspect-[5/7]" />
        </div>
      </div>
    </>
  );
}

export function EntryView({
  entry,
  options,
}: {
  entry: Entry;
  options: Options;
}) {
  switch (entry.type) {
    case "evento":
      return <Event e={entry} />;
    case "grupo":
      return <Group e={entry} />;
    case "galeria":
      return <Album e={entry} />;
    case "jornal":
      return <Paper e={entry} />;
    default:
      return <Page e={entry} o={options} />;
  }
}
