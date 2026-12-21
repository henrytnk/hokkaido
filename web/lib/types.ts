export type Img = {
  url: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};
export type Link = { url: string; title: string; target: string };
export type Tone = "neve" | "gelo" | "indigo";
export type Button = { link: Link | ""; estilo: "cheio" | "contorno" };

export type MenuItem = {
  title: string;
  url: string;
  target: string;
  children: MenuItem[];
};

export type Options = {
  nome?: string;
  nome_curto?: string;
  nome_ja?: string;
  logo?: Img | false | null;
  endereco?: string;
  bairro?: string;
  cidade?: string;
  cep?: string;
  metro?: string;
  telefone?: string;
  whatsapp?: string;
  email?: string;
  mapa_url?: string;
  redes?: { rede: string; url: string }[] | false;
  cor_indigo?: string;
  cor_vermelho?: string;
  cor_neve?: string;
  cor_gelo?: string;
  cor_tinta?: string;
  fonte_titulos?: "mincho" | "gothic";
  aviso_ativo?: boolean;
  aviso_texto?: string;
  aviso_link?: Link | "";
  rodape_link?: Link | "";
  rodape_itens?: { rotulo: string; texto: string; url: string }[] | false;
  rodape_mapa?: boolean;
  rodape_texto?: string;
  rodape_copy?: string;
  form_assuntos?: { nome: string }[] | false;
  form_sucesso?: string;
  form_privacidade?: string;
  seo_padrao?: string;
  seo_imagem_padrao?: Img | false | null;
};

export type Site = {
  options: Options;
  menus: { principal: MenuItem[]; rodape: MenuItem[] };
};

type Card = {
  id: number;
  title: string;
  path: string;
  image: Img | null;
  ja: string;
};
export type EventInfo = {
  start: string;
  end: string;
  startTime: string;
  endTime: string;
  place: string;
  price: string;
  summary: string;
  isPast: boolean;
};
export type EventCard = Card & EventInfo;
export type GroupCard = Card & {
  summary: string;
  art: Img | null;
  color: string;
};
export type AlbumCard = Card & { summary: string; year: string; count: number };
export type PaperCard = Card & { number: string; month: string };

type Base = {
  ja?: string;
  fundo?: Tone;
  ancora?: string;
  titulo?: string;
  texto?: string;
  link?: Link | "";
};
export type Moment = {
  ano: string;
  titulo: string;
  texto: string;
  imagem: Img | false | null;
};

export type Section =
  | (Base & {
      layout: "hero";
      botoes: Button[] | false;
      imagem: Img | false | null;
      imagem_clara?: boolean;
      imagem_foco?: "esquerda" | "centro" | "direita";
      movimento?: Movement;
      evento: EventCard | null;
    })
  | (Base & {
      layout: "eventos";
      modo: string;
      vazio: string;
      itens: EventCard[];
    })
  | (Base & { layout: "grupos"; itens: GroupCard[] })
  | (Base & {
      layout: "texto_imagem";
      conteudo: string;
      imagens: Img[] | false;
      lado: "direita" | "esquerda";
    })
  | (Base & { layout: "texto"; conteudo: string; sumario: boolean })
  | (Base & { layout: "linha_do_tempo"; itens: Moment[] | false })
  | (Base & {
      layout: "tabela";
      colunas: { nome: string }[] | false;
      linhas: Record<"c1" | "c2" | "c3" | "c4" | "c5", string>[] | false;
      rodape: string;
    })
  | (Base & { layout: "galerias"; itens: AlbumCard[] })
  | (Base & {
      layout: "fotos";
      fotos: Img[] | false;
      formato?: "grade" | "legenda";
    })
  | (Base & { layout: "jornais"; itens: PaperCard[] })
  | (Base & {
      layout: "instagram";
      perfil: string;
      posts?: { imagem: Img | false | null; endereco: string }[] | false;
    })
  | (Base & {
      layout: "acordeao";
      itens: { pergunta: string; resposta: string }[] | false;
    })
  | (Base & { layout: "chamada"; botoes: Button[] | false })
  | (Base & { layout: "contato"; formulario: boolean; mapa: boolean });

export type SectionOf<L extends Section["layout"]> = Extract<
  Section,
  { layout: L }
>;

type EntryBase = {
  id: number;
  title: string;
  path: string;
  modified: string;
  image: Img | null;
  seo: {
    title: string;
    description: string;
    image: Img | null;
    noindex: boolean;
  };
  sections: Section[];
};
export type PageEntry = EntryBase & {
  type: "pagina";
  fields: Top & {
    mostrar_cabecalho?: boolean;
    titulo_ja?: string;
    introducao?: string;
  };
};
export type Movement = "" | "neve" | "petalas" | "bolhas" | "luzes";
/** The picture, color and movement at the top of a page. */
export type Top = {
  capa?: Img | false | null;
  capa_cor?: string;
  capa_movimento?: Movement;
};
export type EventEntry = EntryBase &
  EventInfo & {
    type: "evento";
    fields: Top & {
      titulo_ja?: string;
      descricao?: string;
      destaques?:
        { nome: string; nome_ja: string; imagem: Img | false | null }[] | false;
      link?: Link | "";
      fotos?: Img[] | false;
    };
  };
export type GroupEntry = EntryBase & {
  type: "grupo";
  fields: Top & {
    titulo_ja?: string;
    resumo?: string;
    encontros?: string;
    local?: string;
    descricao?: string;
    instagram?: string;
    contatos?: { nome: string; valor: string; nota: string }[] | false;
    fotos?: Img[] | false;
    eventos?:
      | {
          titulo: string;
          data?: string;
          texto?: string;
          fotos?: Img[] | false;
        }[]
      | false;
  };
};
export type AlbumEntry = EntryBase & {
  type: "galeria";
  fields: Top & {
    titulo_ja?: string;
    ano?: string;
    resumo?: string;
    fotos?: Img[] | false;
  };
};
export type PaperEntry = EntryBase & {
  type: "jornal";
  fields: Top & {
    numero?: string;
    mes?: string;
    pdf?: { url: string; name: string } | false | null;
    paginas?: Img[] | false;
  };
};
export type Entry =
  PageEntry | EventEntry | GroupEntry | AlbumEntry | PaperEntry;
