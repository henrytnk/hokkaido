import { contactHref, hasLink } from "@/lib/format";
import type { Options, Site } from "@/lib/types";
import { Link, MoreLink } from "./link";
import { Nav } from "./nav";
import { Photo } from "./photo";
import { Star } from "./star";

export function Header({ site }: { site: Site }) {
  const o = site.options;
  return (
    <>
      {o.aviso_ativo && o.aviso_texto && (
        <p className="bg-seal px-5 py-2.5 text-center text-sm text-white">
          {o.aviso_texto}{" "}
          {hasLink(o.aviso_link) && (
            <Link
              href={o.aviso_link.url}
              target={o.aviso_link.target}
              className="underline underline-offset-4"
            >
              {o.aviso_link.title}
            </Link>
          )}
        </p>
      )}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="wrap flex h-18 items-center justify-between gap-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            {o.logo ? (
              <Photo img={o.logo} sizes="12rem" className="h-9 w-auto" />
            ) : (
              <Star tile className="size-9 shrink-0" />
            )}
            <span className="max-w-52 text-[0.8125rem] leading-[1.3] font-medium text-balance">
              {o.nome}
            </span>
          </Link>
          <Nav items={site.menus.principal} />
        </div>
      </header>
    </>
  );
}

export function Map({ o, className = "" }: { o: Options; className?: string }) {
  const address = [o.endereco, o.bairro, o.cidade].filter(Boolean).join(", ");
  if (!address) return null;
  return (
    <iframe
      title={`Mapa: ${address}`}
      src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={`block w-full border-0 bg-line ${className}`}
    />
  );
}

const networks: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  outro: "Link",
};

export function ContactList({ o }: { o: Options }) {
  const rows: [string, string, string?][] = [
    [
      "Endereço",
      [o.endereco, o.bairro, o.cidade, o.cep].filter(Boolean).join(", "),
    ],
    ["Metrô", o.metro ?? ""],
    ["Telefone", o.telefone ?? "", contactHref(o.telefone ?? "") ?? undefined],
    ["E-mail", o.email ?? "", `mailto:${o.email}`],
    ...(o.redes || []).map((r): [string, string, string] => [
      networks[r.rede] ?? r.rede,
      r.url,
      r.url,
    ]),
  ];
  return (
    <dl className="border-t border-line">
      {rows
        .filter(([, value]) => value)
        .map(([name, value, href]) => (
          <div
            key={name + value}
            className="grid gap-x-10 border-b border-line py-4 sm:grid-cols-[8rem_1fr]"
          >
            <dt className="text-muted">{name}</dt>
            <dd className="min-w-0 break-words">
              {href ? (
                <a
                  href={href}
                  className="transition-colors duration-300 hover:text-accent"
                >
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export function Footer({ site }: { site: Site }) {
  const o = site.options;
  return (
    <footer className="tone-gelo">
      <div className="wrap grid gap-x-10 gap-y-14 py-20 md:py-28 lg:grid-cols-12">
        <div className={o.rodape_mapa ? "lg:col-span-5" : "lg:col-span-12"}>
          <p className="max-w-md font-title text-title font-medium text-balance">
            {o.nome}
          </p>
          {o.rodape_texto && (
            <p className="mt-4 max-w-md text-muted">{o.rodape_texto}</p>
          )}
          <address className="mt-10 max-w-md border-t border-line not-italic">
            {(o.rodape_itens || []).map((item) => {
              const href = item.url ? contactHref(item.url) : null;
              return (
                <p
                  key={item.rotulo + item.texto}
                  className="flex flex-wrap gap-x-4 border-b border-line py-3 leading-relaxed"
                >
                  <span className="w-24 shrink-0 text-muted">
                    {item.rotulo}
                  </span>
                  {href ? (
                    <a
                      href={href}
                      className="min-w-0 break-all transition-colors duration-300 hover:text-accent"
                    >
                      {item.texto}
                    </a>
                  ) : (
                    <span className="min-w-0">{item.texto}</span>
                  )}
                </p>
              );
            })}
          </address>
          <MoreLink link={o.rodape_link} className="mt-10" />
        </div>
        {o.rodape_mapa && (
          <Map o={o} className="h-80 lg:col-span-6 lg:col-start-7 lg:h-full" />
        )}
        {site.menus.rodape.length > 0 && (
          <nav aria-label="Rodapé" className="lg:col-span-12">
            <ul className="flex flex-wrap gap-x-8 text-sm">
              {site.menus.rodape.map((item) => (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    target={item.target}
                    className="inline-block py-3 transition-colors duration-300 hover:text-accent"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {o.rodape_copy && (
          <p className="text-sm text-muted lg:col-span-12">{o.rodape_copy}</p>
        )}
      </div>
    </footer>
  );
}

/** Round button in the bottom right corner that opens a WhatsApp chat. */
export function WhatsApp({ number }: { number?: string }) {
  const href = contactHref(number ?? "", "WhatsApp");
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale conosco pelo WhatsApp"
      className="group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#25D366] md:right-6 md:bottom-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-full mr-3 translate-x-2 rounded-full bg-fg px-4 py-2 text-sm font-medium whitespace-nowrap text-bg opacity-0 shadow-lg shadow-black/10 transition duration-300 ease-soft group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
      >
        Fale conosco pelo WhatsApp
      </span>
      <svg
        viewBox="0 0 32 32"
        className="size-7 transition-transform duration-300 ease-soft group-hover:scale-110"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3Zm0 23.8c-1.95 0-3.86-.52-5.53-1.51l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.76 10.76 0 0 1 5.2 16c0-5.97 4.86-10.82 10.84-10.82 5.96 0 10.8 4.85 10.8 10.82 0 5.98-4.84 10.8-10.8 10.8Zm5.93-8.1c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.86-1.62-1.93-1.81-2.25-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.1-.22.05-.41-.03-.57-.08-.16-.73-1.77-1-2.42-.27-.64-.54-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.15 1.33 3.36c.16.22 2.3 3.5 5.56 4.91.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
      </svg>
    </a>
  );
}
