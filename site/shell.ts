import { readdirSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement as el, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Lang } from "../src/i18n";
import { Toc, type TocItem } from "../src/blocks";
import { PRODUCTS } from "../src/products";
import { SiteFooter, SiteHeader, type Page } from "../src/shell";
import { STICKERS, type StickerId } from "../src/sticker-list";
import { Sticker, StickerDefs } from "../src/stickers";
import type { Card } from "./og";
import { withReleases } from "./releases";

export const html = (node: ReactNode) => renderToStaticMarkup(el(Fragment, null, node));

/** The hand-written pages that ask for the site's header and footer, relative to public/. */
export function handWritten(dir: string) {
  return ["privacy.html", ...readdirSync(join(dir, "products")).filter((f) => f.endsWith(".html")).map((f) => `products/${f}`)];
}

const plain = (markup: string) => markup.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (_, c: string) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" })[c]!).trim();

/**
 * Fills `<nav data-toc>…</nav>` with the page's h2s; links written inside it stay, below the list.
 * A heading is reached by its own id or by that of the section it opens, and gets an id if it has
 * neither. `data-toc="…"` on a heading gives it a shorter name there, an empty one leaves it out.
 */
function withToc(page: string, lang: Lang) {
  if (!page.includes("<nav data-toc>")) return page;
  const items: TocItem[] = [];
  let section = "";
  const body = page.replace(/<section\b[^>]*?\bid="([^"]+)"[^>]*>|<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (all, opened: string | undefined, attrs: string, inner: string) => {
    if (opened) {
      section = opened;
      return all;
    }
    const name = attrs.match(/ data-toc="([^"]*)"/)?.[1];
    const text = name ?? plain(inner);
    const own = attrs.match(/\bid="([^"]+)"/)?.[1] ?? section;
    const id = own || `s${items.length + 1}`;
    section = "";
    if (text) items.push({ id, text });
    return `<h2${attrs.replace(/ data-toc="[^"]*"/, "")}${own ? "" : ` id="${id}"`}>${inner}</h2>`;
  });
  if (items.length < 3) throw new Error(`contents of ${items.length} headings: ${page.match(/<title>(.*?)<\/title>/)?.[1]}`);
  return body.replace(/<nav data-toc>([\s\S]*?)<\/nav>/, (_, more: string) => html(el(Toc, { items, lang })).replace("</details>", (end) => end + more));
}

/** The picture shown where a link to the page is posted. */
export const cardTags = (image: string, alt: string) => `<meta property="og:image" content="https://enludus.com${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@enludus">`;

/** What a hand-written page says about itself: "StudyReel — 勉強した時間を… | Enludus" is a name and a line about it. */
function facts(page: string) {
  const [name, line = ""] = plain(page.match(/<title>([\s\S]*?)<\/title>/)![1]).replace(/ \| Enludus$/, "").split(/ — |｜/);
  const path = page.match(/<link rel="canonical" href="https:\/\/enludus\.com([^"]*)"/)?.[1];
  return { name, line, path, description: page.match(/<meta name="description" content="([^"]*)"/)?.[1], theme: page.match(/<html[^>]*class="(t-\w+)/)?.[1] };
}
const cardFile = (file: string) => `og/${file.replace(/\.html$/, ".png")}`;

/** Their share cards. A page in a product's world shows that product's screens. */
export const handWrittenCards = (root: string): Card[] =>
  handWritten(join(root, "public")).map((file) => {
    const { name, line, theme } = facts(readFileSync(join(root, "public", file), "utf8"));
    const product = Object.values(PRODUCTS).find((p) => p.theme === theme);
    const own = file.includes("tamahebi") ? "snake" : file.includes("encura") ? "museum" : file.includes("preplay") ? "party" : undefined;
    return { file: cardFile(file), title: name, kicker: line, theme, sticker: product?.sticker ?? own, fan: product && [1, 2, 3].map((n) => `${product.sticker}-${n}`) };
  });

/** Their Open Graph tags: the card, and whatever else of the set the page does not have. */
function withCard(page: string, file: string) {
  const { name, path, description } = facts(page);
  const rest = Object.entries({ type: "website", site_name: "Enludus", title: `${name} | Enludus`, description, url: path && `https://enludus.com${path}` })
    .filter(([key, value]) => value && !page.includes(`property="og:${key}"`))
    .map(([key, value]) => `<meta property="og:${key}" content="${value}">`);
  return page.replace("</head>", () => `${[...rest, cardTags(`/${cardFile(file)}`, name)].join("\n")}\n</head>`);
}

/** Fills `<span data-sticker="study"></span>`, and `<svg data-stickers></svg>` with the drawings they use. */
function withStickers(page: string) {
  const ids = new Set<StickerId>();
  const filled = page.replace(/<span data-sticker="([a-z]+)"(?: class="([^"]*)")?><\/span>/g, (_, id: string, className?: string) => {
    if (!(id in STICKERS)) throw new Error(`no sticker "${id}"`);
    ids.add(id as StickerId);
    return html(el(Sticker, { id: id as StickerId, className, land: true }));
  });
  return filled.replace("<svg data-stickers></svg>", () => html(el(StickerDefs, { ids: [...ids] })));
}

/** The trail at the top of a page, once more for search engines. */
export function trail(page: string) {
  const crumb = page.match(/<nav class="crumb"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  const steps = crumb?.split(" / ").map((step) => ({ name: plain(step), href: step.match(/href="([^"#]+)/)?.[1] }));
  if (!steps || steps.length < 2) return "";
  const list = steps.map(({ name, href }, i) => ({ "@type": "ListItem", position: i + 1, name, ...(href && { item: new URL(href, "https://enludus.com").href }) }));
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: list })}</script>`;
}

/**
 * Fills `<header data-site></header>` and `<footer data-site>…</footer>` in a page under public/, and
 * the contents and an app's versions if it asks for them. Links written inside the footer stay, in front of the site's own.
 */
export function withShell(source: string, root: string, file: string) {
  const page = withReleases(source, root);
  const lang: Lang = /<html[^>]*\slang="en"/.test(page) ? "en" : "ja";
  const where = { lang, page: (page.includes("https://enludus.com/products/") ? "products" : "") as Page, inside: true };
  return withCard(withToc(withStickers(page), lang), file)
    .replace(/<header data-site><\/header>/, () => html(el(SiteHeader, where)))
    .replace(/<footer data-site>([\s\S]*?)<\/footer>/, (_, own: string) => html(el(SiteFooter, where)).replace(/(<nav[^>]*>)/, (nav) => nav + own))
    .replace("</head>", () => `${trail(page)}</head>`);
}

/** After Vite has copied public/ into the output folder. */
export async function fillPages(out: string, root: string) {
  for (const file of handWritten(out)) {
    const path = join(out, file);
    const filled = withShell(await readFile(path, "utf8"), root, file);
    if (!filled.includes('class="hd"') || !filled.includes('class="ft"') || /data-(site|releases|stickers?)\b/.test(filled)) throw new Error(`${file}: no <header data-site> or <footer data-site>`);
    await writeFile(path, filled);
  }
}
