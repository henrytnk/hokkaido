// Copies the running Next.js site into ./demo as plain files that Netlify can host
// without WordPress. Run through scripts/demo/build.sh.
import { mkdir, writeFile, cp, rm, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BASE = process.env.EXPORT_FROM || "http://localhost:3100";
const WORDPRESS = (process.env.WORDPRESS_URL || "http://localhost:8890").replace(/\/$/, "");
const OUT = path.join(ROOT, "demo");
const UPLOADS = path.join(ROOT, "cms");

const SKIP = /^\/(_next|api|previa|wp-content)\b|\.[a-z0-9]{2,5}$/i;
const pages = new Map();
const files = new Set(["/robots.txt", "/sitemap.xml"]);
const uploads = new Set();
const seen = new Set(["/"]);
const queue = ["/"];

const toPath = (href, from) => {
  if (!href || /^(mailto|tel|javascript|data):|^#/.test(href)) return null;
  let url;
  try { url = new URL(href.replace(/&amp;/g, "&"), BASE + from); } catch { return null; }
  if (url.origin !== BASE || url.search) return null;
  const p = decodeURI(url.pathname).replace(/\/$/, "") || "/";
  return SKIP.test(p) ? null : p;
};

const rewrite = (text) =>
  text
    // Netlify adds an HTML comment to <head>; React then sees a page that differs from its own and
    // rebuilds it. Removing comments and blank text from <head> before React starts avoids that.
    .replace("</head>", "<script>for(const n of [...document.head.childNodes])(n.nodeType===8||(n.nodeType===3&&!n.data.trim()))&&n.remove()</script></head>");

const collect = (text) => {
  for (const m of text.matchAll(/\/wp-content\/uploads\/[^"'\s)\\?,<>]+/g)) uploads.add(decodeURI(m[0]));
  for (const m of text.matchAll(/\/\.netlify\/images\?url=([^&"\\]+)/g)) uploads.add(decodeURIComponent(m[1]));
  for (const m of text.matchAll(/(?:href|src)="(\/[^"?#]+\.(?:svg|png|ico|jpe?g|webp|webmanifest|txt|xml))(?:\?[^"]*)?"/g))
    if (!m[1].startsWith("/_next/") && !m[1].startsWith("/wp-content/")) files.add(m[1]);
};

async function crawl(p) {
  const res = await fetch(BASE + encodeURI(p), { redirect: "manual" });
  if (res.status >= 300 && res.status < 400) {
    const target = toPath(res.headers.get("location") || "", p);
    if (target && !seen.has(target)) { seen.add(target); queue.push(target); }
    return;
  }
  if (res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) {
    console.warn(res.status, p);
    return;
  }
  // Page data must not be edited here (it counts its own length): the site drops the WordPress
  // address itself while building (STATIC_DEMO in web/lib/wp.ts).
  const html = rewrite(await res.text());
  if (html.includes(WORDPRESS)) console.warn("WordPress address left in", p);
  pages.set(p, html);
  collect(html);
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const next = toPath(m[1], p);
    if (next && !seen.has(next)) { seen.add(next); queue.push(next); }
  }
}

async function pool(items, size, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: size }, async () => { while (i < items.length) await fn(items[i++]); }));
}

// 1. Every page reachable from the homepage and the sitemap.
await rm(OUT, { recursive: true, force: true });
const sitemap = await (await fetch(BASE + "/sitemap.xml")).text();
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const p = decodeURI(new URL(m[1]).pathname).replace(/\/$/, "") || "/";
  if (!seen.has(p)) { seen.add(p); queue.push(p); }
}
while (queue.length) {
  const batch = queue.splice(0, queue.length);
  await pool(batch, 6, async (p) => { try { await crawl(p); } catch (e) { console.warn("skip", p, e.message); } });
}
const missing = await fetch(BASE + "/pagina-que-nao-existe-demo");
const notFound = rewrite(await missing.text());
collect(notFound);

for (const [p, html] of pages) {
  const file = path.join(OUT, p === "/" ? "" : p, "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(path.join(OUT, "404.html"), notFound);

// 2. Scripts, styles and fonts built by Next.js, plus the files in public/.
await cp(path.join(ROOT, "web/.next/static"), path.join(OUT, "_next/static"), { recursive: true });
if (existsSync(path.join(ROOT, "web/public"))) await cp(path.join(ROOT, "web/public"), OUT, { recursive: true });
for (const f of files) {
  const res = await fetch(BASE + f);
  if (!res.ok) continue;
  const dest = path.join(OUT, f);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, rewrite(Buffer.from(await res.arrayBuffer()).toString("latin1")), "latin1");
}

// 3. The photos and files from WordPress that the pages use (originals; Netlify resizes them).
let copied = 0;
await pool([...uploads], 16, async (u) => {
  const src = path.join(UPLOADS, u);
  if (!existsSync(src)) return console.warn("missing upload", u);
  const dest = path.join(OUT, u);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(src, dest);
  copied++;
});

// 4. Old addresses and Netlify settings.
const config = await readFile(path.join(ROOT, "web/next.config.ts"), "utf8");
const redirects = [...config.matchAll(/"(\/[^"]+)": "(\/[^"]*)"/g)].map(([, a, b]) => `${a} ${b} 301`);
redirects.push("/galerias /centenario 302");
await writeFile(path.join(OUT, "_redirects"), redirects.join("\n") + "\n");
await writeFile(path.join(OUT, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n");
await writeFile(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");

console.log(`Pages: ${pages.size}  Uploads: ${copied}/${uploads.size}  Redirects: ${redirects.length}`);
