import { createElement as el } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import type { StickerId } from "../src/sticker-list";
import { Mark, Sticker, StickerDefs } from "../src/stickers";
import { lazyCss } from "./fonts";
import type { Post } from "./posts";
import { person } from "./profile";

export const SITE = "https://enludus.com";

const STATIC_PATHS = [
  "/",
  "/ja",
  "/portfolio",
  "/en/portfolio",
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

export type Lang = "ja" | "en";

/** Hides the hero's stickers until stickers.js throws them, for three seconds at most. index.html and ja.html hold the same line. */
const WAIT = `<script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(navigator.connection&&navigator.connection.saveData)){document.documentElement.classList.add("wait");setTimeout(function(){document.documentElement.classList.remove("wait")},3000)}</script>\n`;

const LOCALE = { ja: "ja_JP", en: "en_US" } as const;

const NAV = [["", "/ja#products", "製品"], ["blog", "/blog", "ブログ"], ["", "/portfolio", "代表"], ["", "/ja#company", "運営者情報"]] as const;

const FOOTER = [["/ja", "Enludus トップ"], ["/portfolio", "代表"], ["/blog", "ブログ"], ["/blog/feed.xml", "RSS"], ["/privacy", "プライバシーポリシー"]] as const;

/**
 * Montserrat for Latin headings and dates, Noto Sans JP for the rest — the same pair as the company top.
 * The Japanese face is requested with `text=` holding exactly the characters on this
 * page, so each page downloads a small subset instead of the whole face.
 */
function fontLinks(html: string) {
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

const BRAND = `${html(el(Mark, { className: "mark" }))}Enludus`;
/** One sticker for a page's heading. stickers.js slaps it on. */
const postSticker = (post: Post): StickerId => (post.kind === "tech" ? "pencil" : "mug");
const onSheet = (id: StickerId) => html(el(Sticker, { id, className: "sheet-st", land: true }));
const sticker = (id: StickerId) => html(el(StickerDefs, { ids: [id] })) + html(el(Sticker, { id, className: "head-st", land: true }));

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
<meta property="og:image" content="${SITE}${head.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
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

/** Header and footer of the blog, posts and 404. */
function layout(head: Head, current: "blog" | "", main: string) {
  const nav = NAV.map(([key, href, label], i) => `<a href="${href}" style="--i:${i}"${key && key === current ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const body = `<body>
<a class="skip" href="#main">本文へ移動</a>
<header class="hd">
  <a class="hd-brand" href="/ja" aria-label="Enludus トップページ">${BRAND}</a>
  <nav class="hd-nav" id="menu" aria-label="メインメニュー">${nav}</nav>
  <div class="hd-end">
    <a class="pill main" href="mailto:${person.email}">お問い合わせ</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="メニュー" data-burger><span></span></button>
  </div>
</header>
<main id="main">
${main}
</main>
<footer class="ft">
  <a class="hd-brand" href="/ja">${BRAND}</a>
  <nav aria-label="フッター">
    ${FOOTER.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}
  </nav>
  <span>© ${new Date().getFullYear()} Enludus</span>
</footer>
</body>`;
  return htmlDocument(
    head,
    { ...(current ? { theme: "t-blog", ground: "#f8f3e9" } : { theme: "t-lost", ground: "#efefef" }), fonts: fontLinks(`${head.title} ${body}`), css: ["/site/ink.css", "/site/site.css"], js: ["/site/site.js", "/site/stickers.js"] },
    body,
  );
}

const kindLabel = (post: Post) => (post.kind === "tech" ? "技術記事" : "読みもの");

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
        <span class="post-row-tags">${[kindLabel(post), ...post.tags.map((t) => `#${esc(t)}`)].join("　")}</span>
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
</section>
<section class="list" aria-label="記事一覧">
  ${filter}
  ${postRows(posts)}
  <p class="empty" data-filter-empty hidden>このタグの記事はまだありません。</p>
</section>`;
  return layout(
    {
      title: "ブログ | Enludus",
      description: "Enludus 代表・長瀬唯楓のブログ。プロダクト開発、設計、学んだことの記録。",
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
    "blog",
    main,
  );
}

function related(post: Post, all: Post[]) {
  // Most shared tags first, then newest. Drafts never point at each other in production
  // because they are not loaded there.
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: p.tags.filter((t) => post.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, 3)
    .map((x) => x.p);
}

export function postPage(post: Post, all: Post[]) {
  const i = all.indexOf(post);
  const newer = all[i - 1];
  const older = all[i + 1];
  const url = `${SITE}/blog/${post.slug}`;
  const share = `https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`;
  const more = related(post, all);
  const toc =
    post.toc.length >= 3
      ? `<nav class="toc" aria-label="目次"><p>目次</p><ol>${post.toc
          .map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`)
          .join("")}</ol></nav>`
      : "";
  const pager = [
    older && `<a class="sheet is-prev" href="/blog/${older.slug}"><small>前の記事</small><strong>${esc(older.title)}</strong>${onSheet(postSticker(older))}</a>`,
    newer && `<a class="sheet" href="/blog/${newer.slug}"><small>次の記事</small><strong>${esc(newer.title)}</strong>${onSheet(postSticker(newer))}</a>`,
  ].filter(Boolean).join("");
  const main = `
<article class="post">
  <header class="post-head">
    <p class="post-meta"><a href="/blog">Blog</a><time datetime="${post.date}">${dot(post.date)}</time>${
      post.updated ? `<span>更新 <time datetime="${post.updated}">${dot(post.updated)}</time></span>` : ""
    }<span>${post.minutes}分で読めます</span><span>${kindLabel(post)}</span>${post.draft ? '<b class="badge">下書き</b>' : ""}</p>
    <h1>${esc(post.title)}</h1>
    ${post.description ? `<p class="post-lead">${esc(post.description)}</p>` : ""}
    ${post.tags.length ? `<ul class="tags">${post.tags.map((t) => `<li><a href="/blog?tag=${encodeURIComponent(t)}">#${esc(t)}</a></li>`).join("")}</ul>` : ""}
  </header>
  <div class="post-body${toc ? " has-toc" : ""}">
    ${toc}
    <div class="prose">
${post.html}
    </div>
  </div>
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
  ${pager ? `${html(el(StickerDefs, { ids: ["pencil", "mug"] }))}<nav class="sheets" aria-label="前後の記事">${pager}</nav>` : ""}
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
    "blog",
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
      ["/ja", "Enludus トップ", "Enludus とプロダクトの紹介"],
      ["/", "Enludus (English)", "The top page in English"],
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
    "",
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
  <description>Enludus 代表・長瀬唯楓のブログ。プロダクト開発、設計、学んだことの記録。</description>
  <language>ja</language>
${items}
</channel>
</rss>
`;
}

export function sitemap(posts: Post[]) {
  const urls = [
    ...STATIC_PATHS.map((path) => `  <url><loc>${SITE}${path}</loc></url>`),
    ...posts.map(
      (p) => `  <url><loc>${SITE}/blog/${p.slug}</loc><lastmod>${p.updated ?? p.date}</lastmod></url>`,
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}
