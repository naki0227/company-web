import { createElement as el } from "react";
import { PostList, Toc } from "../src/blocks";
import { ROUTES, SHELL, type Lang } from "../src/i18n";
import { SiteFooter, SiteHeader, type Page } from "../src/shell";
import { PRODUCTS, type ProductId } from "../src/products";
import type { StickerId } from "../src/sticker-list";
import { BookLink, Mark, Sticker, StickerDefs } from "../src/stickers";
import { lazyCss } from "./fonts";
import type { Post, Update } from "./posts";
import { bookGroups, bookPath, booksPath, findBook } from "./books";
import { person } from "./profile";
import { cardTags, html, trail } from "./shell";

export const SITE = "https://enludus.com";

const STATIC_PATHS = [
  ...Object.values(ROUTES).flatMap((route) => Object.values(route)),
  "/blog",
  "/privacy",
  "/products/studyreel",
  "/products/studyreel-privacy",
  "/products/studyreel-school",
  "/products/hibimachi",
  "/products/hibimachi-privacy",
  "/products/encura-privacy",
  "/products/preplay-privacy",
  "/products/encura-terms",
  "/products/useful-map",
  "/products/career",
  "/products/logiscore",
  "/products/gojuon-minesweeper",
  "/products/tamahebi",
  "/products/tamahebi-privacy",
  "/products/shorts-publisher",
  "/products/shorts-publisher-privacy",
  "/products/shorts-publisher-terms",
];

export function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dot(date: string) {
  return date.replace(/-/g, ".");
}

export function external(href: string) {
  return /^https?:\/\//.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
}

export type Head = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  jsonLd?: object;
  noindex?: boolean;
  /** Path of the Open Graph card, e.g. "/og/portfolio.png". */
  image: string;
  lang?: Lang;
  /** hreflang alternates, e.g. { ja: "/portfolio", en: "/en/portfolio" }. */
  alternates?: Record<Lang, string>;
};

export type { Lang };

/** Hides the hero's stickers until stickers.js throws them, for three seconds at most. index.html and en.html hold the same line. */
const WAIT = `<script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData)){document.documentElement.classList.add("wait");setTimeout(function(){document.documentElement.classList.remove("wait")},3000)}</script>\n`;

const LOCALE = { ja: "ja_JP", en: "en_US" } as const;

/**
 * Montserrat for Latin headings and dates, Noto Sans JP for the rest — the same pair as the company top.
 * The Japanese face is requested with `text=` holding exactly the characters on this
 * page, so each page downloads a small subset instead of the whole face.
 */
export function fontLinks(html: string) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, "");
  const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
  const chars = [...new Set([...text, ...ascii])].filter((c) => !/[\n\t]/.test(c)).sort().join("");
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${lazyCss("https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=swap")}
${lazyCss(`https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap&text=${encodeURIComponent(chars)}`)}`;
}

/** One sticker for a page's heading. stickers.js slaps it on. */
/** The sticker of the product a post is about, by its tags; without one, that of its kind. */
export const subject = (post: Post): StickerId => {
  const product = (Object.keys(ABOUT) as (keyof typeof ABOUT)[]).find((tag) => post.tags.includes(tag));
  return product ? PRODUCTS[ABOUT[product]].sticker : postSticker(post);
};
const ABOUT = { StudyReel: "studyreel", UsefulMap: "usefulmap", "job match": "career", Logiscore: "logiscore", 五十音マインスイーパー: "minesweeper", あそび横丁: "asobi", umeda_underground_map: "umeda" } as const satisfies Record<string, ProductId>;
const postSticker = (post: Post): StickerId => (post.kind === "tech" ? "pencil" : "mug");

type Sheet = { href: string; kind: string; title: string; sticker: StickerId; prev?: boolean };
/** Links to the pages before and after, as sheets with a lifted corner. */
export const sheets = (label: string, list: (Sheet | false | undefined)[]) => {
  const links = list.map((s) => s && `<a class="sheet${s.prev ? " is-prev" : ""}" href="${s.href}"><small>${esc(s.kind)}</small><strong>${esc(s.title)}</strong>${html(el(Sticker, { id: s.sticker, className: "sheet-st", land: true }))}</a>`).filter(Boolean).join("");
  return links && `<nav class="sheets" aria-label="${label}">${links}</nav>`;
};
const sticker = (id: StickerId) => html(el(Sticker, { id, className: "head-st", land: true }));

/** The head every static page shares: title, canonical, hreflang, Open Graph, analytics, JSON-LD. */
export function htmlDocument(head: Head, assets: { theme?: string; ground?: string; fonts: string; css: string[]; js: string[]; /** The page throws stickers on load. */ motion?: boolean }, body: string) {
  const url = SITE + head.path;
  const lang = head.lang ?? "ja";
  return `<!doctype html>
<html lang="${lang}"${assets.theme ? ` class="${assets.theme}"` : ""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(head.title)}</title>
<meta name="description" content="${esc(head.description)}">
${head.noindex ? '<meta name="robots" content="noindex">\n' : ""}<link rel="canonical" href="${url}">
<meta property="og:type" content="${head.type ?? "website"}">
<meta property="og:site_name" content="Enludus">
<meta property="og:locale" content="${LOCALE[lang]}">
${head.alternates ? Object.entries(head.alternates).map(([l, path]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${path}">`).join("\n") + "\n" : ""}
<meta property="og:title" content="${esc(head.title)}">
<meta property="og:description" content="${esc(head.description)}">
<meta property="og:url" content="${url}">
${cardTags(head.image, head.title)}
<meta name="theme-color" content="${assets.ground ?? "#fcfcfc"}">
<meta name="google-adsense-account" content="ca-pub-1806737602764042">
<script src="/site/paper.js"></script>
${assets.motion ? WAIT : ""}<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="alternate" type="application/rss+xml" title="Enludus ブログ" href="/blog/feed.xml">
${assets.fonts}
${assets.css.map((x) => `<link rel="stylesheet" href="${x}">`).join("\n")}
${assets.js.map((x) => `<script src="${x}" defer></script>`).join("\n")}
<script defer src="/_vercel/insights/script.js"></script>
${head.jsonLd ? `<script type="application/ld+json">${JSON.stringify(head.jsonLd)}</script>\n` : ""}</head>
${body}
</html>
`;
}

type Place = {
  page: Page;
  /** The page lies below the one named in `page`. */
  inside?: boolean;
  /** A world of ink.css and its ground. White without one. */
  theme?: string;
  ground?: string;
  css: string[];
  js?: string[];
  stickers?: StickerId[];
};

/** Everything around the content of a generated page. The portfolio's is its own: its hero waits for the stickers. */
export function layout(head: Head, { page, inside, theme, ground, css, js = [], stickers }: Place, main: string) {
  const lang = head.lang ?? "ja";
  const body = `<body>
${stickers ? html(el(StickerDefs, { ids: [...new Set(stickers)] })) : ""}
<a class="skip" href="#main">${SHELL[lang].skip}</a>
${html(el(SiteHeader, { lang, page, inside }))}
<main id="main">
${main}
</main>
${html(el(SiteFooter, { lang, page }))}
</body>`;
  return htmlDocument(head, { theme, ground, fonts: fontLinks(`${head.title} ${body}`), css: ["/site/ink.css", ...css], js: ["/site/shell.js", ...js, "/site/stickers.js"] }, body).replace("</head>", () => `${trail(main)}</head>`);
}

const BLOG: Place = { page: "blog", theme: "t-blog", ground: "#f8f3e9", css: ["/site/site.css"], js: ["/site/site.js"] };

const kindLabel = (post: Post) => ({ story: "読みもの", tech: "技術記事", release: "更新履歴" })[post.kind];

function postRows(posts: Post[]) {
  if (!posts.length) return `<p class="empty">最初の記事を準備しています。</p>`;
  return `<ol class="posts">${posts
    .map(
      (post) => `
    <li data-tags="${esc([`kind:${post.kind}`, ...post.tags].join("|"))}" data-reveal>
      <a class="post-row" href="/blog/${post.slug}">
        <time datetime="${post.date}">${dot(post.date)}</time>
        <strong class="post-row-title">${post.draft ? '<b class="badge">下書き</b>' : ""}${esc(post.title)}</strong>
        <span class="post-row-desc">${esc(post.description)}</span>
        <span class="post-row-tags">${[kindLabel(post), ...post.tags.map((t) => `#${esc(t)}`)].map((t) => `<span>${t}</span>`).join("")}</span>
      </a>
    </li>`,
    )
    .join("")}
  </ol>`;
}

export function blogIndexPage(posts: Post[]) {
  // Two kinds only. Tags are links on each post; site.js adds a button for the one in ?tag=.
  const filter = posts.length
    ? `<div class="filter" role="group" aria-label="記事を絞り込む" data-filter hidden>
    <button type="button" aria-pressed="true" data-tag="">すべて</button><button type="button" aria-pressed="false" data-tag="kind:story">読みもの</button><button type="button" aria-pressed="false" data-tag="kind:tech">技術記事</button>
  </div>`
    : "";
  const main = `
<section class="head" aria-labelledby="blog-title">
  <h1 class="lat" id="blog-title" data-letters>Blog</h1>
  ${sticker("pencil")}
  <p>つくっているもの、学んだこと、考えたことの記録。</p>
  <p><a class="pill" href="${booksPath}">読んだ技術書・技術誌 →</a></p>
</section>
<section class="list" aria-label="記事一覧">
  ${filter}
  ${postRows(posts)}
  <p class="empty" data-filter-empty hidden>このタグの記事はまだありません。</p>
</section>`;
  return layout(
    {
      title: "ブログ | Enludus",
      description: "長瀬唯楓のブログ。プロダクト開発、設計、学んだことの記録。",
      path: "/blog",
      image: "/og/blog.png",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "Enludus ブログ",
        url: `${SITE}/blog`,
        author: { "@type": "Person", name: person.name },
      },
    },
    { ...BLOG, stickers: ["pencil"] },
    main,
  );
}

/** Reading sources, grouped without copying the articles. */
export function readingPages(posts: Post[]) {
  const groups = bookGroups(posts);
  const index = layout(
    { title: "読んだ技術書・技術誌 | Enludus", description: "読書をきっかけに学んだ技術と検証の記録。書籍・技術誌ごとに記事を探せます。", path: booksPath, image: "/og/blog/books.png" },
    { ...BLOG, inside: true, stickers: ["pencil"] },
    `<section class="head reading-head" aria-labelledby="books-title">
  ${crumb([["ブログ", "/blog"], ["読んだ技術書・技術誌"]])}
  <h1 id="books-title">読んだ技術書・技術誌</h1>
  <p>読んだ箇所から、気になったことを調べたり実際に試したりした記録。読書中の本も含めています。</p>
</section>
<section class="list" aria-label="書籍・技術誌一覧">
  <ol class="posts">${groups.map(({ book, posts: notes }) => `<li>
    <a class="post-row" href="${bookPath(book.id)}">
      <time datetime="${notes[0].date}">${dot(notes[0].date)}</time>
      <strong class="post-row-title">${esc(book.title)}</strong>
      <span class="post-row-desc">${esc(book.publisher)} · ${book.kind} · ${notes.length}件の読書記録</span>
      <span class="post-row-tags">詳細を見る →</span>
    </a>
  </li>`).join("")}</ol>
</section>`
  );
  const files: [string, string][] = [["blog/books.html", index]];
  for (const { book, posts: notes } of groups) {
    const main = `<section class="head reading-head" aria-labelledby="book-title">
  ${crumb([["ブログ", "/blog"], ["読んだ技術書・技術誌", booksPath], [book.title]])}
  <h1 id="book-title">${esc(book.title)}</h1>
  <p>${esc(book.publisher)} · ${book.kind} · ${notes.length}件の読書記録</p>
  <div class="book-links">
    <a class="pill" href="${esc(book.source)}"${external(book.source)}>出版社の紹介ページ ↗</a>
    ${book.amazon ? `<a class="pill" href="${esc(book.amazon)}" target="_blank" rel="sponsored noopener" referrerpolicy="strict-origin-when-cross-origin">Amazonで見る（広告） ↗</a>` : ""}
  </div>
  ${book.amazon ? '<p class="book-affiliate-note">Amazonのアソシエイトとして、Enludusは適格販売により収入を得ています。</p>' : ""}
</section>
<section class="list" aria-label="この本の読書記録">
  ${postRows(notes)}
</section>`;
    files.push([`blog/books/${book.id}.html`, layout(
      { title: `${book.title}の読書記録 | Enludus`, description: `${book.title}を読んで学んだこと、試したことの記録。`, path: bookPath(book.id), image: `/og/blog/books/${book.id}.png`, noindex: notes.every((p) => p.draft) },
      { ...BLOG, inside: true, stickers: ["pencil"] }, main
    )]);
  }
  return files;
}

function related(post: Post, all: Post[]) {
  // Most shared tags first, then newest. Drafts never point at each other in production
  // because they are not loaded there.
  return all
    .filter((p) => p.slug !== post.slug && p.kind !== "release")
    .map((p) => ({ p, score: p.tags.filter((t) => post.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, 3)
    .map((x) => x.p);
}

const LOG = "更新の記録";
const logPath = (post: Post) => `/blog/${post.slug}/log`;
/** An update as an entry of a PostList. The year is said around it. */
const entry = ({ path, date, label, summary }: Update) => ({ slug: path.replace("/blog/", ""), title: summary, date, label: label.slice(5) });

/** At the end of a post whose updates have pages of their own: the book they are in, and the newest five. */
const logBook = (post: Post) => `<section class="log" id="log" aria-labelledby="h-log">
    <h2 id="h-log">${LOG}</h2>
    <div class="journal">
      <div>${html(el(BookLink, { href: logPath(post), theme: "t-paper", sticker: "leaf", title: LOG, label: `${post.log.length}回分を読む`, land: true }))}</div>
      ${html(el(PostList, { posts: post.log.slice(-5).reverse().map(entry), lang: "ja", tight: true }))}
    </div>
  </section>`;

const crumb = (steps: [name: string, href?: string][]) => `<nav class="crumb" aria-label="パンくず">${steps.map(([name, href]) => (href ? `<a href="${href}">${esc(name)}</a>` : esc(name))).join(" / ")}</nav>`;

/** Every update of a post, newest first, by month. */
function logPage(post: Post) {
  const months = new Map<string, Update[]>();
  for (const u of post.log.toReversed()) months.set(u.date.slice(0, 7), [...(months.get(u.date.slice(0, 7)) ?? []), u]);
  const items = [...months.keys()].map((m) => ({ id: `m${m}`, text: `${m.slice(0, 4)}年${Number(m.slice(5))}月` }));
  const toc = items.length >= 3 ? html(el(Toc, { items, lang: "ja" })) : "";
  const main = `
<article class="post">
  <header class="post-head">
    ${crumb([["ブログ", "/blog"], [post.short, `/blog/${post.slug}`], [LOG]])}
    <h1>${LOG}</h1>
    <p class="post-lead">「<a href="/blog/${post.slug}">${esc(post.title)}</a>」に足してきたことです。</p>
  </header>
  <div class="post-body${toc ? " with-toc" : ""}">
    ${toc}
    <div class="months">${[...months.values()].map((list, i) => `<section aria-labelledby="${items[i].id}"><h2 id="${items[i].id}">${items[i].text}</h2>${html(el(PostList, { posts: list.map(entry), lang: "ja", tight: true }))}</section>`).join("")}</div>
  </div>
</article>`;
  return layout(
    { title: `${post.short}：${LOG} | Enludus ブログ`, description: `「${post.title}」の${LOG}。${post.log.length} 回分を日付ごとに読めます。`, path: logPath(post), image: `/og/blog/${post.slug}.png`, noindex: post.draft },
    { ...BLOG, inside: true },
    main,
  );
}

function updatePage(post: Post, i: number) {
  const u = post.log[i];
  const before = post.log[i - 1];
  const after = post.log[i + 1];
  const main = `
<article class="post">
  <header class="post-head">
    ${crumb([["ブログ", "/blog"], [post.short, `/blog/${post.slug}`], [LOG, logPath(post)], [u.label]])}
    <h1>${esc(u.label)} の更新</h1>
    <p class="post-meta"><span>${u.minutes}分で読めます</span></p>
  </header>
  <div class="post-body">
    <div class="prose">
${u.html}
    </div>
  </div>
  ${sheets("前後の更新", [
    before && { href: before.path, kind: "前の更新", title: before.label, sticker: "leaf", prev: true },
    after ? { href: after.path, kind: "次の更新", title: after.label, sticker: "leaf" } : { href: logPath(post), kind: "もくじ", title: `${LOG}に戻る`, sticker: "book" },
  ])}
</article>`;
  return layout(
    {
      title: `${post.short} の更新 ${u.label} | Enludus ブログ`,
      description: `${u.summary}。`,
      path: u.path,
      image: `/og/blog/${post.slug}.png`,
      type: "article",
      noindex: post.draft,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: `${post.short} の更新 ${u.label}`,
        datePublished: u.date,
        inLanguage: "ja",
        url: SITE + u.path,
        isPartOf: { "@type": "BlogPosting", headline: post.title, url: `${SITE}/blog/${post.slug}` },
        author: { "@type": "Person", name: person.name, url: `${SITE}/portfolio` },
      },
    },
    { ...BLOG, inside: true, stickers: ["leaf", "book"] },
    main,
  );
}

/** The pages of a post's updates: their contents, and one for each. */
export const logPages = (post: Post): [string, string][] =>
  post.log.length ? [[`${logPath(post).slice(1)}.html`, logPage(post)], ...post.log.map((u, i): [string, string] => [`${u.path.slice(1)}.html`, updatePage(post, i)])] : [];

export function postPage(post: Post, all: Post[]) {
  // Versions follow versions, articles follow articles.
  const release = post.kind === "release";
  const book = findBook(post.book);
  const row = all.filter((p) => (p.kind === "release") === release);
  const i = row.indexOf(post);
  const newer = row[i - 1];
  const older = row[i + 1];
  const url = `${SITE}/blog/${post.slug}`;
  const share = `https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`;
  const more = related(post, all);
  const parts = post.log.length ? [...post.toc, { id: "log", text: LOG }] : post.toc;
  const toc = parts.length >= 3 ? html(el(Toc, { items: parts, lang: "ja" })) : "";
  const pager = sheets("前後の記事", [
    older && { href: `/blog/${older.slug}`, kind: release ? "前のバージョン" : "前の記事", title: older.title, sticker: postSticker(older), prev: true },
    newer && { href: `/blog/${newer.slug}`, kind: release ? "次のバージョン" : "次の記事", title: newer.title, sticker: postSticker(newer) },
  ]);
  const main = `
<article class="post">
  <header class="post-head">
    <p class="post-meta">${release ? `<a href="/products/${post.slug.replace(/-\d[\d-]*$/, "")}#releases">更新履歴</a>` : '<a href="/blog">Blog</a>'}<time datetime="${post.date}">${dot(post.date)}</time>${
      post.updated ? `<span>更新 <time datetime="${post.updated}">${dot(post.updated)}</time></span>` : ""
    }<span>${post.minutes}分で読めます</span>${release ? "" : `<span>${kindLabel(post)}</span>`}${post.draft ? '<b class="badge">下書き</b>' : ""}</p>
    <h1>${esc(post.title)}</h1>
    ${book ? `<p class="post-meta reading-source">読書記録：<a href="${bookPath(book.id)}">${esc(book.title)}</a></p>` : ""}
    ${post.description ? `<p class="post-lead">${esc(post.description)}</p>` : ""}
    ${post.tags.length ? `<ul class="tags">${post.tags.map((t) => `<li><a href="/blog?tag=${encodeURIComponent(t)}">#${esc(t)}</a></li>`).join("")}</ul>` : ""}
  </header>
  <div class="post-body${toc ? " with-toc" : ""}">
    ${toc}
    <div class="prose">
${post.html}
    </div>
  </div>
  ${post.log.length ? logBook(post) : ""}
  <footer class="post-foot">
    <a class="author" href="/portfolio">
      ${html(el(Mark, { className: "mark" }))}
      <span><strong>${esc(person.name)}</strong>${esc(person.role)}</span>
    </a>
    <div class="share">
      <a class="pill" href="${share}" target="_blank" rel="noopener noreferrer">X でシェア</a>
      <button class="pill" type="button" data-copy="${url}" hidden>リンクをコピー</button>
    </div>
  </footer>
  ${pager}
  ${more.length ? `<section class="related" aria-labelledby="related-title">
    <h2 id="related-title">関連する記事</h2>
    ${postRows(more)}
  </section>` : ""}
</article>`;
  return layout(
    {
      title: `${post.title} | Enludus ブログ`,
      description: post.description || post.title,
      path: `/blog/${post.slug}`,
      image: `/og/blog/${post.slug}.png`,
      type: "article",
      noindex: post.draft,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: "ja",
        url: `${SITE}/blog/${post.slug}`,
        author: { "@type": "Person", name: person.name, url: `${SITE}/portfolio` },
        publisher: { "@type": "Organization", name: "Enludus", url: SITE },
        keywords: post.tags.join(", "),
      },
    },
    { ...BLOG, inside: true, stickers: ["pencil", "mug", ...(post.log.length ? (["leaf"] as const) : [])] },
    main,
  );
}

export function notFoundPage(posts: Post[]) {
  const main = `
<section class="head" aria-labelledby="nf-title">
  <h1 class="lat" id="nf-title" data-letters>404</h1>
  ${sticker("handoff")}
  <p>お探しのページは見つかりませんでした。<br>移動したか、URL が変わった可能性があります。</p>
</section>
<section class="list" aria-label="行き先">
  <ol class="posts nf-links">
    ${[
      ["/", "Enludus トップ", "Enludus とプロダクトの紹介"],
      ["/", "Enludus (English)", "The top page in English"],
      ["/products", "製品", "つくって、運営しているもの"],
      ["/portfolio", "Portfolio", "長瀬 唯楓のポートフォリオ"],
      ["/blog", "Blog", posts[0] ? `最新：${posts[0].title}` : "記事の一覧"],
    ]
      .map(
        ([href, title, desc]) => `<li><a class="post-row" href="${href}"><time>${href}</time><strong class="post-row-title">${esc(title)}</strong><span class="post-row-desc">${esc(desc)}</span></a></li>`,
      )
      .join("")}
  </ol>
</section>`;
  return layout(
    { title: "ページが見つかりません | Enludus", description: "お探しのページは見つかりませんでした。", path: "/404", image: "/og/blog.png", noindex: true },
    { ...BLOG, page: "", theme: "t-lost", ground: "#efefef", stickers: ["handoff"] },
    main,
  );
}

export function feed(posts: Post[]) {
  const items = posts
    .slice(0, 30)
    .map(
      (p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}/blog/${p.slug}</link>
    <guid>${SITE}/blog/${p.slug}</guid>
    <pubDate>${new Date(`${p.date}T09:00:00+09:00`).toUTCString()}</pubDate>
    <description>${esc(p.description)}</description>
${p.tags.map((t) => `    <category>${esc(t)}</category>`).join("\n")}
  </item>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Enludus ブログ</title>
  <link>${SITE}/blog</link>
  <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  <description>長瀬唯楓のブログ。プロダクト開発、設計、学んだことの記録。</description>
  <language>ja</language>
${items}
</channel>
</rss>
`;
}

export function sitemap(posts: Post[]) {
  const urls = [
    ...STATIC_PATHS.map((path) => `  <url><loc>${SITE}${path}</loc></url>`),
    `  <url><loc>${SITE}${booksPath}</loc></url>`,
    ...bookGroups(posts).map(({ book, posts: notes }) => `  <url><loc>${SITE}${bookPath(book.id)}</loc><lastmod>${notes[0].updated ?? notes[0].date}</lastmod></url>`),
    ...posts.flatMap((p) => [
      `  <url><loc>${SITE}/blog/${p.slug}</loc><lastmod>${p.updated ?? p.date}</lastmod></url>`,
      ...(p.log.length ? [{ path: logPath(p), date: p.log.at(-1)!.date }, ...p.log] : []).map((u) => `  <url><loc>${SITE}${u.path}</loc><lastmod>${u.date}</lastmod></url>`),
    ]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}
