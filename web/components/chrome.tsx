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
            <Link href={o.aviso_link.url} target={o.aviso_link.target} className="underline underline-offset-4">
              {o.aviso_link.title}
            </Link>
          )}
        </p>
      )}
      <header className="sticky top-0 z-40 border-b border-line bg-bg">
        <div className="wrap flex h-18 items-center justify-between gap-6">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            {o.logo ? (
              <Photo img={o.logo} sizes="12rem" className="h-9 w-auto" />
            ) : (
              <Star tile className="size-9 shrink-0" />
            )}
            <span className="max-w-52 text-[0.8125rem] leading-[1.3] font-medium text-balance">{o.nome}</span>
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
      className={`block w-full border-0 bg-line grayscale ${className}`}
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
    ["Endereço", [o.endereco, o.bairro, o.cidade, o.cep].filter(Boolean).join(", ")],
    ["Metrô", o.metro ?? ""],
    ["Telefone", o.telefone ?? "", contactHref(o.telefone ?? "") ?? undefined],
    ["E-mail", o.email ?? "", `mailto:${o.email}`],
    ...(o.redes || []).map((r): [string, string, string] => [networks[r.rede] ?? r.rede, r.url, r.url]),
  ];
  return (
    <dl className="border-t border-line">
      {rows
        .filter(([, value]) => value)
        .map(([name, value, href]) => (
          <div key={name + value} className="grid gap-x-10 border-b border-line py-4 sm:grid-cols-[8rem_1fr]">
            <dt className="text-muted">{name}</dt>
            <dd className="min-w-0 break-words">
              {href ? (
                <a href={href} className="transition-colors duration-300 hover:text-accent">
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
          <p className="max-w-md font-title text-title font-medium text-balance">{o.nome}</p>
          {o.rodape_texto && <p className="mt-4 max-w-md text-muted">{o.rodape_texto}</p>}
          <address className="mt-10 max-w-md border-t border-line not-italic">
            {(o.rodape_itens || []).map((item) => {
              const href = item.url ? contactHref(item.url) : null;
              return (
                <p
                  key={item.rotulo + item.texto}
                  className="flex flex-wrap gap-x-4 border-b border-line py-3 leading-relaxed"
                >
                  <span className="w-24 shrink-0 text-muted">{item.rotulo}</span>
                  {href ? (
                    <a href={href} className="min-w-0 break-all transition-colors duration-300 hover:text-accent">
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
        {o.rodape_mapa && <Map o={o} className="h-80 lg:col-span-6 lg:col-start-7 lg:h-full" />}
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
        {o.rodape_copy && <p className="text-sm text-muted lg:col-span-12">{o.rodape_copy}</p>}
      </div>
    </footer>
  );
}
