# Associação Hokkaido

New website for hokkaido.org.br. WordPress holds the content, Next.js shows it.

| Folder | What it is |
| --- | --- |
| `cms/wp-content/plugins/hokkaido-core` | Content types, ACF fields, API, preview, contact form |
| `cms/wp-content/themes/hokkaido-headless` | Tiny theme that sends visitors to the Next.js site |
| `web` | The website (Next.js, TypeScript, Tailwind) |
| `content` | Texts and photos saved from the old site |
| `scripts` | Local setup and starting content |

## Run it

First time only:

```bash
./scripts/setup.sh
```

Then, in two terminals:

```bash
PHP_CLI_SERVER_WORKERS=4 wp server --path=cms --host=localhost --port=8890
```

```bash
npm --prefix web run dev
```

Site: http://localhost:3000. WordPress: http://localhost:8890/wp-admin (login in `local-login.txt`).

## What can be edited

- **Site Hokkaido**: names, logo, contact, colors, title font, notice bar, footer, form, Google text.
- **Páginas**: every page is a list of sections. Add, remove, hide or drag them.
- **Eventos, Grupos, Galerias, Jornal Geppo**: add and edit items. Events move to "past" by themselves.
- **Aparência > Menus**: main menu and footer menu.
- **Mensagens**: copies of what people send through the form.

Saving in WordPress updates the site right away. "Visualizar" shows a draft before it goes live.

## Design

Tailwind 4.2. The whole stylesheet is `web/app/globals.css`; everything else is utility classes in `web/components`.
Smooth scrolling (Lenis) and the small fades (GSAP) live in `web/components/motion.tsx`. Add `data-reveal` to an
element to make it fade in on scroll. Visitors who ask their device for less motion get none.

## Fields: ACF Pro or Secure Custom Fields

The fields use Repeater, Flexible Content, Gallery and Options Page. Those need **ACF Pro** (paid) or
**Secure Custom Fields** (free, same code base, same functions). The setup script installs the free one. To change,
deactivate it and activate ACF Pro: the content and fields stay the same. Field groups are saved as JSON in
`hokkaido-core/acf-json`.

## Going live

1. Host WordPress on its own address, such as `cms.hokkaido.org.br`, and `web` on any Node host.
2. In `wp-config.php` set `HOKKAIDO_FRONTEND_URL`, `HOKKAIDO_SECRET` and `WP_ENVIRONMENT_TYPE` to `production`.
   While it is `local`, no e-mail is sent.
3. Set the three values from `web/.env.example` on the Node host.
4. Set up SMTP in WordPress so form e-mails arrive.
5. Addresses from the old site (`/contato.html` and others) already redirect.
