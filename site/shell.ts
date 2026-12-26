import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement as el, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Lang } from "../src/i18n";
import { Toc, type TocItem } from "../src/blocks";
import { SiteFooter, SiteHeader, type Page } from "../src/shell";
import { withReleases } from "./releases";

export const html = (node: ReactNode) => renderToStaticMarkup(el(Fragment, null, node));

/** The hand-written pages that ask for the site's header and footer, relative to public/. */
export async function handWritten(dir: string) {
  return ["privacy.html", ...(await readdir(join(dir, "products"))).filter((f) => f.endsWith(".html")).map((f) => `products/${f}`)];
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
export function withShell(source: string, root: string) {
  const page = withReleases(source, root);
  const lang: Lang = /<html[^>]*\slang="en"/.test(page) ? "en" : "ja";
  const where = { lang, page: (page.includes("https://enludus.com/products/") ? "products" : "") as Page, inside: true };
  return withToc(page, lang)
    .replace(/<header data-site><\/header>/, () => html(el(SiteHeader, where)))
    .replace(/<footer data-site>([\s\S]*?)<\/footer>/, (_, own: string) => html(el(SiteFooter, where)).replace(/(<nav[^>]*>)/, (nav) => nav + own))
    .replace("</head>", () => `${trail(page)}</head>`);
}

/** After Vite has copied public/ into the output folder. */
export async function fillPages(out: string, root: string) {
  for (const file of await handWritten(out)) {
    const path = join(out, file);
    const filled = withShell(await readFile(path, "utf8"), root);
    if (!filled.includes('class="hd"') || !filled.includes('class="ft"') || /data-(site|releases)/.test(filled)) throw new Error(`${file}: no <header data-site> or <footer data-site>`);
    await writeFile(path, filled);
  }
}
