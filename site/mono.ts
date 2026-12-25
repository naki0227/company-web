// /portfolio-mono — a trial look for the portfolio, not linked and not indexed.
// The page is ink on white; orange appears only on what is moving, and all other colour
// comes from the product screens. The logo's play triangle is a real button: it throws
// the seven products out as die-cut stickers. Facts are the ones in site/profile.ts.
import { art, workArt } from "./art";
import { lazyCss } from "./fonts";
import { LOGO, LOGO_BOX } from "./logo";
import { SITE, dot, esc, external } from "./pages";
import type { Post } from "./posts";
import { about, activities, capabilities, facts, person, skills, works, type Work } from "./profile";

const slug = (w: Work) => (workArt[w.name] ?? "Note").replace(/Icon$/, "").toLowerCase();

/** Each drawing once as ink and once as a fat white silhouette, for <use>. */
function symbols() {
  return works
    .map((w) => {
      const inner = art(workArt[w.name]).replace(/^<svg[^>]*>|<\/svg>$/g, "");
      return `<symbol id="ink-${slug(w)}" viewBox="0 0 96 96" overflow="visible"><g class="ink">${inner}</g></symbol><symbol id="cut-${slug(w)}" viewBox="0 0 96 96" overflow="visible"><g class="cut">${inner}</g></symbol>`;
    })
    .join("");
}

/** A die-cut sticker: a shadow on the page, a few stacked silhouettes for thickness, the drawing on top. */
function sticker(id: string) {
  const copy = (kind: string, cls: string, z = "") => `<svg class="${cls}" viewBox="0 0 96 96"${z}><use href="#${kind}-${id}"/></svg>`;
  return `<span class="st-sh">${copy("cut", "")}</span><span class="st-bd">${[0, 1, 2, 3].map((i) => copy("cut", i === 3 ? "st-top" : "st-side", ` style="transform:translateZ(${i * 3 - 9}px)"`)).join("")}${copy("ink", "st-ink")}</span>`;
}

/** Home of each sticker on the stage: x%, y%, size, tilt — then the same for a phone. */
const HOMES: Record<string, string> = {
  study: "--x:15;--y:25;--s:172;--r:-9;--mx:16;--my:15;--ms:92",
  career: "--x:41;--y:13.5;--s:126;--r:7;--mx:48;--my:9;--ms:74",
  map: "--x:82;--y:21;--s:150;--r:-6;--mx:86;--my:18;--ms:84",
  sound: "--x:9;--y:64;--s:124;--r:8;--mx:11;--my:46;--ms:68",
  kana: "--x:91;--y:62;--s:160;--r:9;--mx:88;--my:48;--ms:80",
  stall: "--x:28;--y:88;--s:160;--r:-5;--mx:24;--my:91;--ms:92",
  underground: "--x:69;--y:88;--s:156;--r:6;--mx:75;--my:91;--ms:92",
};

const piece = (key: keyof typeof LOGO, cls = "") => `<path class="lg-${key}${cls}" d="${LOGO[key]}"/>`;
const mark = (cls: string) => `<svg class="${cls}" viewBox="${LOGO_BOX}" aria-hidden="true">${piece("bar")}${piece("base")}${piece("play")}</svg>`;

function media(w: Work) {
  if (!w.shot) return "";
  const { base, widths, ratio, alt, shape } = w.shot;
  return `<img src="${base}-${widths[0]}.webp" srcset="${widths.map((x) => `${base}-${x}.webp ${x}w`).join(", ")}" sizes="${shape === "phone" ? "(max-width: 900px) 62vw, 330px" : "(max-width: 900px) 90vw, 620px"}" width="${widths[0]}" height="${Math.round(widths[0] * ratio)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

function workRow(w: Work) {
  const id = slug(w);
  return `
  <article class="w is-${w.shot?.shape ?? "none"}" id="${id}">
    <div class="w-media">${media(w)}<span class="st w-st" aria-hidden="true">${sticker(id)}</span></div>
    <div class="w-text">
      <h3${/^[\x20-\x7e]+$/.test(w.name) ? ' class="lat"' : ""}>${esc(w.name)}</h3>
      <p class="w-sum">${esc(w.summary)}</p>
      <p class="w-meta">${esc(w.status)}<span>${esc(w.stack.join(" / "))}</span></p>
      <p>${esc(w.problem)}</p>
      <details><summary>つくり方${w.learning ? "と、学んだこと" : ""}</summary><div><p>${esc(w.approach)}</p>${w.learning ? `<p>${esc(w.learning)}</p>` : ""}</div></details>
      <p class="w-links">${w.links.map((l) => `<a href="${l.href}"${external(l.href)}>${esc(l.label)}</a>`).join("")}</p>
    </div>
  </article>`;
}

function fonts(html: string) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, "");
  const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");
  const chars = [...new Set([...text.replace(/\s/g, " "), ...ascii])].sort().join("");
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${lazyCss("https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=swap")}
${lazyCss(`https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap&text=${encodeURIComponent(chars)}`)}`;
}

/** The logo has three pieces and there are three things to say, so each one inks its own piece. */
const PIECES = ["base", "bar", "play"] as const;

export function monoPage(posts: Post[]) {
  const body = `<body>
<svg class="defs" aria-hidden="true"><defs>
<filter id="puff" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="16" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="c"/><feComposite in="SourceGraphic" in2="c" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0"/></filter>
${symbols()}</defs></svg>
<a class="skip" href="#main">本文へ移動</a>
<header class="top">
  <a class="top-brand" href="/ja" aria-label="Enludus トップページ">${mark("top-mark")}</a>
  <nav aria-label="このページの中"><a href="#works">つくったもの</a><a href="#writing">書いたもの</a><a href="#skills">できること</a><a href="#about">わたしについて</a></nav>
  <a class="top-mail" href="#contact">お問い合わせ</a>
</header>
<main id="main">
<section class="hero" aria-labelledby="name">
  <div class="stage" data-stage>
    ${works.map((w) => `<a class="st stage-st" href="#${slug(w)}" aria-label="${esc(w.name)}" style="${HOMES[slug(w)]}">${sticker(slug(w))}</a>`).join("\n    ")}
    <div class="lock">
      <div class="lock-mark">
        <svg class="lg" viewBox="${LOGO_BOX}" aria-hidden="true">${piece("bar")}${piece("base")}</svg>
        <button class="play" type="button" aria-label="つくったものを飛ばす" data-play disabled><svg viewBox="236 92 90 100" aria-hidden="true">${piece("play")}</svg></button>
        <p class="note" aria-hidden="true">おしてみて<svg viewBox="0 0 60 46"><path d="M56 6C44 2 30 8 30 18s14 10 13 1S24 14 8 36M8 36l1-12M8 36l12-3"/></svg></p>
      </div>
      <h1 id="name"><span class="sr">${esc(person.name)}（</span><span class="lat">Ibuki<br>Nagase</span><span class="sr">）</span></h1>
    </div>
  </div>
  <div class="intro">
    <p class="intro-who"><strong>${esc(person.name)}</strong>${esc(person.role)}<br>${person.school.map(esc).join("<br>")}</p>
    <p class="intro-lead">${esc(person.lead)}</p>
  </div>
</section>

<section class="sec" id="works" aria-labelledby="h-works">
  <h2 id="h-works">つくったもの</h2>
  ${works.map(workRow).join("")}
</section>

<section class="sec" id="writing" aria-labelledby="h-writing">
  <h2 id="h-writing">書いたもの</h2>
  <ul class="posts">${posts.slice(0, 3).map((p) => `
    <li><a href="/blog/${p.slug}"><time datetime="${p.date}">${dot(p.date)}</time><strong>${esc(p.title)}</strong><span>${esc(p.description)}</span></a></li>`).join("")}
  </ul>
  <p><a class="pill" href="/blog">すべての記事を見る</a></p>
</section>

<section class="sec" id="skills" aria-labelledby="h-skills">
  <h2 id="h-skills">できること</h2>
  <ul class="caps">${capabilities.map((c, i) => `
    <li>${`<svg class="cap-mark" viewBox="${LOGO_BOX}" aria-hidden="true">${(["bar", "base", "play"] as const).map((k) => piece(k, k === PIECES[i] ? " on" : "")).join("")}</svg>`}<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join("")}
  </ul>
  <dl class="skills">${skills.map(([a, b, c]) => `<div><dt>${a}</dt><dd><strong>${esc(b)}</strong><span>${esc(c)}</span></dd></div>`).join("")}</dl>
</section>

<section class="sec" id="about" aria-labelledby="h-about">
  <h2 id="h-about">わたしについて</h2>
  <div class="about">
    <div class="about-text">${about.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    <dl class="about-side">${facts.map(([, v, n]) => `<div><dt>${esc(v)}</dt><dd>${esc(n)}</dd></div>`).join("")}${activities.map(([, v, n]) => `<div><dt>${esc(v)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>
  </div>
</section>

<section class="sec contact" id="contact" aria-labelledby="h-contact">
  <h2 id="h-contact">お問い合わせ</h2>
  <p>お仕事のご相談、インターンや採用のお話、技術の雑談も歓迎です。</p>
  <div class="card-wrap" data-card>
    <a class="card" href="mailto:${person.email}">${mark("card-mark")}<span class="card-word">ENLUDUS</span><span class="card-mail">${person.email}</span></a>
  </div>
  <p class="contact-links">${person.links.map((l) => `<a href="${l.href}"${external(l.href)}>${l.label}</a>`).join("")}<a href="/privacy">プライバシーポリシー</a></p>
</section>
</main>
</body>`;
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(person.name)} — Portfolio（試作） | Enludus</title>
<meta name="description" content="${esc(person.name)}のポートフォリオの試作。">
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}/portfolio">
<meta name="theme-color" content="#fcfcfc">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
${fonts(body)}
<link rel="stylesheet" href="/site/mono.css">
<script src="/site/mono.js" defer></script>
</head>
${body}
</html>
`;
}
