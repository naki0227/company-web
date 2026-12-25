import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement as el, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Lang } from "../src/i18n";
import { SiteFooter, SiteHeader } from "../src/shell";

export const html = (node: ReactNode) => renderToStaticMarkup(el(Fragment, null, node));

/** The hand-written pages that ask for the site's header and footer, relative to public/. */
export async function handWritten(dir: string) {
  return ["privacy.html", ...(await readdir(join(dir, "products"))).filter((f) => f.endsWith(".html")).map((f) => `products/${f}`)];
}

/**
 * Fills `<header data-site></header>` and `<footer data-site>…</footer>` in a page under public/.
 * Links written inside the footer stay, in front of the site's own.
 */
export function withShell(page: string) {
  const lang: Lang = /<html[^>]*\slang="en"/.test(page) ? "en" : "ja";
  return page
    .replace(/<header data-site><\/header>/, () => html(el(SiteHeader, { lang, page: "" })))
    .replace(/<footer data-site>([\s\S]*?)<\/footer>/, (_, own: string) => html(el(SiteFooter, { lang, page: "" })).replace(/(<nav[^>]*>)/, (nav) => nav + own));
}

/** After Vite has copied public/ into the output folder. */
export async function fillPages(out: string) {
  for (const file of await handWritten(out)) {
    const path = join(out, file);
    const filled = withShell(await readFile(path, "utf8"));
    if (!filled.includes('class="hd"') || !filled.includes('class="ft"') || filled.includes("data-site")) throw new Error(`${file}: no <header data-site> or <footer data-site>`);
    await writeFile(path, filled);
  }
}
