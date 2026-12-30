import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { copy, SHELL } from "../src/i18n";
import { BOOK_LABEL } from "../src/products";
import { companyCards, companyPages } from "./company";
import { fillPages, handWrittenCards, withShell } from "./shell";
import { renderCards, type Card } from "./og";
import { loadPosts, type Post } from "./posts";
import { bookGroups } from "./books";
import { portfolioCards, portfolioPages } from "./portfolio";
import { blogIndexPage, feed, fontLinks, logPages, notFoundPage, postPage, readingPages, sitemap, subject } from "./pages";

/** The notes of one version are read from the app's page; every list of posts leaves them out. */
const listed = (posts: Post[]) => posts.filter((p) => p.kind !== "release");

/** Every generated text file, keyed by its output path. */
function pages(posts: Post[]) {
  const articles = listed(posts);
  const files = new Map<string, string>([
    ...portfolioPages(articles),
    ...companyPages(),
    ...readingPages(articles),
    ["blog.html", blogIndexPage(articles)],
    ["404.html", notFoundPage(articles)],
    ["blog/feed.xml", feed(articles.filter((p) => !p.draft))],
    ["sitemap.xml", sitemap(posts.filter((p) => !p.draft))],
  ]);
  for (const post of posts) {
    files.set(`blog/${post.slug}.html`, postPage(post, posts));
    for (const [file, page] of logPages(post)) files.set(file, page);
  }
  return files;
}

/** Open Graph cards: the two tops, the portfolio, the other company pages, the blog, every post and the hand-written pages. */
const TOP = ["kana-2", "study-2", "map-2"];

function cards(posts: Post[], root: string): Card[] {
  const dot = (date: string) => date.replace(/-/g, ".");
  return [
    { file: "og/home.png", kicker: "Apps and games by one person", title: "Things to get excited about.", fan: TOP },
    { file: "og/ja.png", kicker: "個人でつくるアプリとゲーム", title: "ワクワクを\u200bつくる。", fan: TOP },
    { file: "og/blog.png", kicker: "つくっているもの、学んだこと、考えたことの記録。", title: "Blog", theme: "t-blog", sticker: "pencil" },
    { file: "og/blog/books.png", kicker: "読書と技術学習の記録", title: "読んだ技術書・技術誌", theme: "t-blog", sticker: "pencil" },
    ...bookGroups(posts).map(({ book }): Card => ({ file: `og/blog/books/${book.id}.png`, kicker: "読書記録", title: book.title, theme: "t-blog", sticker: "pencil" })),
    ...portfolioCards(),
    ...companyCards(),
    ...posts.map((p): Card => ({ file: `og/blog/${p.slug}.png`, kicker: dot(p.date), title: p.title, theme: "t-blog", sticker: subject(p) })),
    ...handWrittenCards(root),
  ];
}

/** Maps a request path to a generated file the way Vercel's cleanUrls does. */
function fileFor(url: string) {
  const path = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\/+|\/+$/g, "");
  if (!path || /\.(xml|html|png)$/.test(path)) return path;
  return `${path}.html`;
}

/**
 * Builds /portfolio, /products, /about, /contact, /blog, /blog/<slug>, the 404 page, the RSS feed, the sitemap and
 * the Open Graph images from site/profile.ts and content/blog/*.md. Drafts show up in
 * `npm run dev` only.
 */
const LATEST = "virtual:latest-posts";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

/** Every character the company top can show: both languages and the newest post titles. */
const topText = (posts: Post[]) => [...strings([copy, SHELL, BOOK_LABEL]), ...posts.slice(0, 3).map((p) => p.title), "→←↗©·—「」、。・（）"].join("");

export function contentPages(): Plugin {
  let root = process.cwd();
  let out = "";
  const ogCache = new Map<string, Uint8Array>();
  return {
    name: "enludus-content-pages",
    configResolved(config) {
      root = config.root;
      out = resolve(root, config.build.outDir);
    },
    // The company top lists the newest posts; they are baked in at build time.
    resolveId(id) {
      return id === LATEST ? `\0${LATEST}` : undefined;
    },
    async transformIndexHtml(html) {
      if (!html.includes("<!-- fonts:")) return html;
      const posts = await loadPosts(root, { includeDrafts: false });
      return html.replace(/<!-- fonts:.*?-->/, fontLinks(topText(listed(posts))));
    },
    async load(id) {
      if (id !== `\0${LATEST}`) return;
      const posts = await loadPosts(root, { includeDrafts: false });
      const latest = listed(posts).slice(0, 3).map(({ slug, title, date }) => ({ slug, title, date }));
      return `export default ${JSON.stringify(latest)};`;
    },
    configureServer(server) {
      server.watcher.add(`${root}/content`);
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? "/";
        if (/^\/en\/?(\?|$)/.test(url)) {
          req.url = url.replace(/^\/en\/?/, "/en.html");
          return next();
        }
        const file = fileFor(url);
        if (!file) return next();
        try {
          const posts = await loadPosts(root, { includeDrafts: true });
          if (file.startsWith("og/")) {
            const card = cards(posts, root).find((c) => c.file === file);
            if (!card) return next();
            const key = JSON.stringify(card);
            if (!ogCache.has(key)) {
              const [png] = (await renderCards(root, [card], (m) => server.config.logger.warn(m))).values();
              ogCache.set(key, png);
            }
            res.setHeader("Content-Type", "image/png");
            return res.end(ogCache.get(key));
          }
          const body = pages(posts).get(file) ?? (await readFile(`${root}/public/${file}`, "utf8").then((page) => withShell(page, root, file), () => undefined));
          if (body === undefined) return next();
          res.setHeader("Content-Type", file.endsWith(".xml") ? "application/xml; charset=utf-8" : "text/html; charset=utf-8");
          res.end(body);
        } catch (error) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(String(error));
        }
      });
    },
    /** public/ is copied by now; its pages get the site's header and footer. */
    async writeBundle() {
      await fillPages(out, root);
    },
    async generateBundle() {
      const posts = await loadPosts(root, { includeDrafts: false });
      for (const [fileName, source] of pages(posts)) {
        this.emitFile({ type: "asset", fileName, source });
      }
      for (const [fileName, source] of await renderCards(root, cards(posts, root), (m) => this.warn(m))) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
