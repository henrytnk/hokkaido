import type { Metadata, Viewport } from "next";
import { Shippori_Mincho, Zen_Kaku_Gothic_New } from "next/font/google";
import { draftMode } from "next/headers";
import { leavePreview } from "./actions";
import { Footer, Header, WhatsApp } from "@/components/chrome";
import { Motion } from "@/components/motion";
import { themeCss } from "@/lib/theme";
import { getSite, SITE_URL } from "@/lib/wp";
import "./globals.css";

const mincho = Shippori_Mincho({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mincho",
});
const gothic = Zen_Kaku_Gothic_New({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-gothic",
});

export async function generateMetadata(): Promise<Metadata> {
  const { options: o } = await getSite();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: o.nome ?? "", template: `%s | ${o.nome_curto}` },
    description: o.seo_padrao,
    openGraph: {
      siteName: o.nome,
      locale: "pt_BR",
      type: "website",
      images: o.seo_imagem_padrao ? [o.seo_imagem_padrao.url] : undefined,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { options } = await getSite();
  return { themeColor: options.cor_neve };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [site, draft] = await Promise.all([getSite(), draftMode()]);
  const o = site.options;
  const organization = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: o.nome,
    alternateName: o.nome_ja,
    url: SITE_URL,
    telephone: o.telefone,
    email: o.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: o.endereco,
      addressLocality: o.cidade,
      postalCode: o.cep,
      addressCountry: "BR",
    },
    sameAs: (o.redes || []).map((r) => r.url),
  };
  return (
    <html
      lang="pt-BR"
      className={`${mincho.variable} ${gothic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss(o) }} />
        <script
          dangerouslySetInnerHTML={{
            __html: `matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.classList.add("motion")`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body>
        <a
          href="#conteudo"
          className="sr-only bg-fg px-6 py-3 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50"
        >
          Ir para o conteúdo
        </a>
        {draft.isEnabled && (
          <form
            action={leavePreview}
            className="flex items-center justify-center gap-4 bg-fg px-5 py-2 text-sm text-bg"
          >
            Você está vendo uma prévia.
            <button type="submit" className="underline underline-offset-4">
              Sair da prévia
            </button>
          </form>
        )}
        <Header site={site} />
        <main id="conteudo">{children}</main>
        <Footer site={site} />
        <WhatsApp number={site.options.whatsapp} />
        <Motion />
      </body>
    </html>
  );
}
