import Image from "next/image";
import { day, instagramUser, month, withHeadings } from "@/lib/format";
import type { Img, Options, Section, SectionOf } from "@/lib/types";
import { AlbumGrid, EventList, GroupList, PaperGrid } from "./cards";
import { ContactList, Map } from "./chrome";
import { ContactForm } from "./contact-form";
import { Falling } from "./falling";
import { Gallery } from "./gallery";
import { HeadingText } from "./heading-text";
import { InstagramFeed } from "./instagram";
import { Buttons, Link, MoreLink } from "./link";
import { Photo } from "./photo";
import { Star } from "./star";

const Lines = ({ text }: { text: string }) =>
  text.split(/\r?\n/).map((line, i) => (
    <span key={i} className="block">
      <HeadingText>{line}</HeadingText>
    </span>
  ));

export function Prose({
  html,
  className = "",
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      className={`rich ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Shared frame: a thin line, the title on the left and the content on the right. */
/** "wide" fills the row when there is no heading. "full" always does, with the heading on top. */
function Frame({
  s,
  wide = false,
  full = false,
  children,
}: {
  s: Section;
  wide?: boolean;
  full?: boolean;
  children?: React.ReactNode;
}) {
  const heading = Boolean(s.titulo || s.texto || s.ja);
  return (
    <section
      id={s.ancora || undefined}
      className={`tone-${s.fundo || "neve"} scroll-mt-18`}
    >
      <div className="wrap">
        <div className="grid gap-x-10 gap-y-12 border-t border-line py-16 md:py-28 lg:grid-cols-12">
          {heading && (
            <div
              data-reveal
              className={children && !full ? "lg:col-span-4" : "lg:col-span-8"}
            >
              {s.ja && (
                <p lang="ja" className="mb-3 font-ja text-lg text-muted">
                  {s.ja}
                </p>
              )}
              {s.titulo && (
                <h2 className="text-title">
                  <HeadingText>{s.titulo}</HeadingText>
                </h2>
              )}
              {s.texto && <p className="mt-5 max-w-md text-muted">{s.texto}</p>}
            </div>
          )}
          {children && (
            <div
              className={`min-w-0 ${full || (wide && !heading) ? "lg:col-span-12" : "lg:col-span-8 lg:col-start-5"}`}
            >
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const focus = {
  esquerda: "object-[33%_50%]",
  centro: "object-center",
  direita: "object-[67%_50%]",
};

function Hero({ s }: { s: SectionOf<"hero"> }) {
  const e = s.evento;
  return (
    <section
      id={s.ancora || undefined}
      data-dark-top={(s.imagem && !s.imagem_clara) || undefined}
      className={`under-bar relative isolate overflow-hidden ${s.imagem ? (s.imagem_clara ? "tone-ceu" : "tone-indigo") : "tone-neve"}`}
    >
      {s.imagem && (
        <>
          {/* Taller than the section, so it can slide without showing an edge. */}
          <div
            data-parallax
            className="absolute inset-x-0 -top-[16%] bottom-0 -z-10"
          >
            <Image
              src={s.imagem.url}
              alt=""
              fill
              preload
              sizes="(min-width: 48rem) max(100vw, 130rem), 100rem"
              className={`object-cover ${s.imagem_clara ? "object-bottom" : focus[s.imagem_foco || "centro"]}`}
            />
          </div>
          {!s.imagem_clara && (
            <div className="photo-shade absolute inset-0 -z-10" />
          )}
        </>
      )}
      <div className="absolute inset-0 -z-10">
        <Falling kind={s.movimento} />
      </div>
      <div className="wrap flex min-h-[min(calc(100svh-4.5rem),40rem)] justify-between gap-6 py-12 md:min-h-[min(calc(100svh-4.5rem),56rem)] md:py-16">
        <div className="flex min-w-0 flex-col justify-end">
          <h1 data-intro className="max-w-[12ch] text-display sm:max-w-[16ch]">
            <Lines text={s.titulo ?? ""} />
          </h1>
          {s.texto && (
            <p data-intro className="mt-6 max-w-md text-lg text-muted">
              {s.texto}
            </p>
          )}
          {s.botoes && (
            <div data-intro className="mt-10">
              <Buttons items={s.botoes} />
            </div>
          )}
          {e && (
            <Link
              data-intro
              href={e.path}
              className="group mt-12 flex max-w-md items-baseline gap-5 border-t border-line pt-5"
            >
              <time dateTime={e.start} className="shrink-0 text-muted">
                {day(e.start)} {month(e.start)}
              </time>
              <span className="font-medium transition-colors duration-300 group-hover:text-accent">
                {e.title}
              </span>
            </Link>
          )}
        </div>
        {s.ja && (
          <div
            data-drift
            className="flex shrink-0 flex-col items-center justify-between gap-8 pb-10"
          >
            <p
              lang="ja"
              data-intro
              className="vertical text-[min(11svh,15vw,8.5rem)] leading-none tracking-[0.06em] whitespace-nowrap"
            >
              {s.ja}
            </p>
            <div data-intro>
              <Star tile className="size-[min(6svh,8vw,4rem)]" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Events({ s }: { s: SectionOf<"eventos"> }) {
  const none = s.modo !== "passados" && !s.itens.some((e) => !e.isPast);
  if (s.modo === "passados" && !s.itens.length) return null;
  return (
    <Frame s={s} wide>
      {none && s.vazio && <p className="mb-10 text-lg">{s.vazio}</p>}
      {s.itens.length > 0 && <EventList events={s.itens} />}
      <MoreLink link={s.link} className={s.itens.length ? "mt-10" : ""} />
    </Frame>
  );
}

function TextImage({ s }: { s: SectionOf<"texto_imagem"> }) {
  const images = s.imagens || [];
  const left = s.lado === "esquerda";
  return (
    <section
      id={s.ancora || undefined}
      className={`tone-${s.fundo || "neve"} scroll-mt-18`}
    >
      <div className="wrap">
        <div className="grid items-start gap-x-10 gap-y-12 border-t border-line py-16 md:py-28 lg:grid-cols-12">
          <div
            data-reveal
            className={`lg:col-span-5 ${left ? "lg:order-2 lg:col-start-8" : ""}`}
          >
            {s.ja && (
              <p lang="ja" className="mb-3 font-ja text-lg text-muted">
                {s.ja}
              </p>
            )}
            {s.titulo && (
              <h2 className="text-title">
                <HeadingText>{s.titulo}</HeadingText>
              </h2>
            )}
            <Prose html={s.conteudo} className="mt-8" />
            <MoreLink link={s.link} className="mt-8" />
          </div>
          {images.length > 0 && (
            <div
              data-reveal
              className={`grid gap-6 lg:col-span-6 ${left ? "" : "lg:col-start-7"}`}
            >
              {images.map((img) => (
                <Photo
                  key={img.url}
                  img={img}
                  sizes="(min-width: 64rem) 40rem, 100vw"
                  className="w-full"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function LongText({ s }: { s: SectionOf<"texto"> }) {
  const { html, headings } = withHeadings(s.conteudo);
  return (
    <Frame s={s}>
      {s.sumario && headings.length > 1 && (
        <nav
          aria-label={`Sumário: ${s.titulo}`}
          className="mb-14 max-w-2xl border-t border-line"
        >
          <ol>
            {headings.map((h) => (
              <li key={h.id} className="border-b border-line">
                <a
                  href={`#${h.id}`}
                  className="block py-3 transition-colors duration-300 hover:text-accent"
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <Prose html={html} className="max-w-2xl [&_h2]:scroll-mt-28" />
    </Frame>
  );
}

function Timeline({ s }: { s: SectionOf<"linha_do_tempo"> }) {
  return (
    <Frame s={s}>
      <ol className="border-t border-line">
        {(s.itens || []).map((m, i) => (
          <li
            key={i}
            data-reveal
            className="grid gap-x-10 gap-y-4 border-b border-line py-8 sm:grid-cols-[8rem_1fr] md:py-10"
          >
            <p className="text-title tabular-nums">{m.ano}</p>
            <div>
              <h3 className="text-xl leading-snug">
                <HeadingText>{m.titulo}</HeadingText>
              </h3>
              <p className="mt-3 max-w-xl text-muted">{m.texto}</p>
              {m.imagem && (
                <Photo
                  img={m.imagem}
                  sizes="20rem"
                  className="mt-6 w-full max-w-80"
                />
              )}
            </div>
          </li>
        ))}
      </ol>
      <MoreLink link={s.link} className="mt-10" />
    </Frame>
  );
}

function Table({ s }: { s: SectionOf<"tabela"> }) {
  const columns = s.colunas || [];
  const keys = (["c1", "c2", "c3", "c4", "c5"] as const).slice(
    0,
    columns.length || 3,
  );
  return (
    <Frame s={s}>
      <div
        className="max-w-2xl overflow-x-auto overflow-y-hidden"
        tabIndex={0}
        role="region"
        aria-label={s.titulo || "Tabela"}
      >
        <table className="w-full border-collapse text-left">
          {columns.length > 0 && (
            <thead>
              <tr className="border-b border-fg">
                {columns.map((c) => (
                  <th
                    key={c.nome}
                    scope="col"
                    className="py-4 pr-6 align-bottom leading-snug font-medium"
                  >
                    {c.nome}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {(s.linhas || []).map((row, i) => (
              <tr key={i} className="border-b border-line">
                {keys.map((k) => (
                  <td key={k} className="py-3.5 pr-6 tabular-nums">
                    {row[k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {s.rodape && (
            <tfoot>
              <tr>
                <td colSpan={keys.length} className="pt-6 font-medium">
                  {s.rodape}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </Frame>
  );
}

/** Always three rows: 3 posts each on phones, 5 on tablets and 7 on computers. */
const threeRows =
  "grid-cols-3 md:grid-cols-5 lg:grid-cols-7 max-md:[&>li:nth-child(n+10)]:hidden md:max-lg:[&>li:nth-child(n+16)]:hidden [&>li:nth-child(n+22)]:hidden";

/** The posts chosen in WordPress or, without any, Instagram's own box. */
export function Instagram({ s }: { s: SectionOf<"instagram"> }) {
  const user = instagramUser(s.perfil ?? "");
  const posts = (s.posts || []).filter((post) => post.imagem && post.endereco);
  if (!user) return null;
  return (
    <Frame s={s} full>
      {posts.length > 0 ? (
        <ul data-reveal className={`grid gap-1.5 md:gap-3 ${threeRows}`}>
          {posts.map((post) => (
            <li key={post.endereco}>
              <a
                href={post.endereco}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden"
              >
                {post.imagem && (
                  <Photo
                    img={post.imagem}
                    sizes="(min-width: 64rem) 11rem, (min-width: 48rem) 18vw, 31vw"
                    className="aspect-[3/4] w-full object-cover transition-transform duration-1000 ease-soft group-hover:scale-[1.03]"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <InstagramFeed key={user} user={user} />
      )}
      <MoreLink
        link={{
          url: `https://www.instagram.com/${user}/`,
          title: `@${user}`,
          target: "_blank",
        }}
        className="mt-10"
      />
    </Frame>
  );
}

function Contact({ s, o }: { s: SectionOf<"contato">; o: Options }) {
  return (
    <Frame s={s}>
      <div className="space-y-16">
        <ContactList o={o} />
        {s.mapa && <Map o={o} className="h-96" />}
        {s.formulario && (
          <ContactForm
            subjects={(o.form_assuntos || [])
              .map((a) => a.nome)
              .filter(Boolean)}
            success={o.form_sucesso || "Mensagem enviada. Obrigado!"}
            privacy={o.form_privacidade ?? ""}
          />
        )}
      </div>
    </Frame>
  );
}

/** Photos side by side with the caption below. */
function Figures({ photos }: { photos: Img[] }) {
  return (
    <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
      {photos.map((p) => (
        <figure key={p.url} data-reveal>
          <Photo
            img={p}
            sizes="(min-width: 48rem) 38rem, 100vw"
            className="aspect-[16/10] w-full object-cover"
          />
          {p.caption && (
            <figcaption className="mt-4 leading-relaxed">
              {p.caption}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function Accordion({ s }: { s: SectionOf<"acordeao"> }) {
  return (
    <Frame s={s}>
      <div className="border-t border-line">
        {(s.itens || []).map((item) => (
          <details key={item.pergunta} className="group border-b border-line">
            <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-5 text-xl leading-snug font-medium [&::-webkit-details-marker]:hidden">
              {item.pergunta}
              <svg
                viewBox="0 0 24 24"
                className="size-5 shrink-0 transition-transform duration-500 ease-soft group-open:rotate-45"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M12 4v16M4 12h16" />
              </svg>
            </summary>
            <Prose html={item.resposta} className="max-w-2xl pb-8" />
          </details>
        ))}
      </div>
    </Frame>
  );
}

function One({ s, o }: { s: Section; o: Options }) {
  switch (s.layout) {
    case "hero":
      return <Hero s={s} />;
    case "eventos":
      return <Events s={s} />;
    case "grupos":
      return (
        <Frame s={s} full wide>
          <GroupList groups={s.itens} />
          <MoreLink link={s.link} className="mt-10" />
        </Frame>
      );
    case "texto_imagem":
      return <TextImage s={s} />;
    case "texto":
      return <LongText s={s} />;
    case "linha_do_tempo":
      return <Timeline s={s} />;
    case "tabela":
      return <Table s={s} />;
    case "galerias":
      return (
        <Frame s={s} wide>
          <AlbumGrid albums={s.itens} />
          <MoreLink link={s.link} className="mt-10" />
        </Frame>
      );
    case "fotos":
      return (
        <Frame s={s} wide>
          {s.formato === "legenda" ? (
            <Figures photos={s.fotos || []} />
          ) : (
            <Gallery photos={s.fotos || []} />
          )}
          <MoreLink link={s.link} className="mt-14" />
        </Frame>
      );
    case "jornais":
      return (
        <Frame s={s} wide>
          <PaperGrid papers={s.itens} />
        </Frame>
      );
    case "instagram":
      return <Instagram s={s} />;
    case "acordeao":
      return <Accordion s={s} />;
    case "chamada":
      return (
        <Frame s={s}>
          <Buttons items={s.botoes} />
        </Frame>
      );
    case "contato":
      return <Contact s={s} o={o} />;
    default:
      return null;
  }
}

export function Sections({
  sections,
  options,
}: {
  sections: Section[];
  options: Options;
}) {
  return sections.map((s, i) => <One key={i} s={s} o={options} />);
}
