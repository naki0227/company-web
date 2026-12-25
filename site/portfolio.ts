// /portfolio and /en/portfolio. The page is ink on white; orange appears only on what is
// moving, and all other colour comes from the product screens. The logo's play triangle is
// a real button: it throws the products out as die-cut stickers. Facts are the ones in
// site/profile.ts and site/profile-en.ts.
import { art, workArt } from "./art";
import { lazyCss } from "./fonts";
import { LOGO, LOGO_BOX } from "./logo";
import { SITE, dot, esc, external, htmlDocument, type Lang } from "./pages";
import type { Post } from "./posts";
import { about, activities, capabilities, facts, person, skills, works, type Work } from "./profile";
import { aboutEn, activitiesEn, capabilitiesEn, factsEn, personEn, skillsEn, worksEn } from "./profile-en";

const COPY = {
  ja: {
    skip: "本文へ移動",
    home: ["/ja", "Enludus トップページ"],
    navLabel: "このページの中",
    nav: ["つくったもの", "書いたもの", "できること", "わたしについて", "お問い合わせ"],
    switchTo: ["/en/portfolio", "en", "English"],
    play: ["つくったものを飛ばす", "おしてみて"],
    more: ["つくり方", "つくり方と、学んだこと"],
    postsNote: "",
    allPosts: "すべての記事を見る",
    contact: "お仕事のご相談、インターンや採用のお話、技術の雑談も歓迎です。",
    foot: [["/blog", "ブログ"], ["/privacy", "プライバシーポリシー"]],
  },
  en: {
    skip: "Skip to content",
    home: ["/", "Enludus home"],
    navLabel: "On this page",
    nav: ["Work", "Writing", "What I do", "About", "Contact"],
    switchTo: ["/portfolio", "ja", "日本語"],
    play: ["Scatter my work", "press me"],
    more: ["How I built it", "How I built it, and what I learned"],
    postsNote: "The blog is written in Japanese.",
    allPosts: "All posts",
    contact: "Work, internships, hiring or just talking tech: email is the best way to reach me.",
    foot: [["/blog", "Blog (Japanese)"], ["/privacy", "Privacy (Japanese)"]],
  },
} as const;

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

/** The product itself, rather than its guide page, source or post, is the button that stands out. */
const isProduct = (href: string) => /^https:/.test(href) && !href.startsWith("https://github.com/");

function workRow(w: Work, lang: Lang) {
  const id = slug(w);
  const main = w.links.find((l) => isProduct(l.href));
  return `
  <article class="w is-${w.shot?.shape ?? "none"}" id="${id}">
    <div class="w-media">${media(w)}<span class="st w-st" aria-hidden="true">${sticker(id)}</span></div>
    <div class="w-text">
      <h3${/^[\x20-\x7e]+$/.test(w.name) ? ' class="lat"' : ""}>${esc(w.name)}</h3>
      <p class="w-sum">${esc(w.summary)}</p>
      <p class="w-meta">${esc(w.status)}<span>${esc(w.stack.join(" / "))}</span></p>
      <p>${esc(w.problem)}</p>
      <details><summary>${COPY[lang].more[w.learning ? 1 : 0]}</summary><div><p>${esc(w.approach)}</p>${w.learning ? `<p>${esc(w.learning)}</p>` : ""}</div></details>
      <p class="w-links">${w.links.map((l) => `<a href="${l.href}"${l === main ? ' class="main"' : ""}${external(l.href)}>${esc(l.label)}</a>`).join("")}</p>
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

export function portfolioPage(posts: Post[], lang: Lang = "ja") {
  const en = lang === "en";
  const t = COPY[lang];
  const p = en ? { ...person, ...personEn } : person;
  const list = en ? worksEn : works;
  /** Japanese set inside the English page. */
  const jp = en ? ' lang="ja"' : "";
  const heading = (id: string, text: string) => `<h2 id="h-${id}"${en ? ' class="lat"' : ""}>${text}</h2>`;
  const body = `<body>
<svg class="defs" aria-hidden="true"><defs>
<filter id="puff" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="16" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="c"/><feComposite in="SourceGraphic" in2="c" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0"/></filter>
${symbols()}</defs></svg>
<a class="skip" href="#main">${t.skip}</a>
<header class="top">
  <a class="top-brand" href="${t.home[0]}" aria-label="${t.home[1]}">${mark("top-mark")}</a>
  <nav aria-label="${t.navLabel}">${["works", "writing", "skills", "about"].map((id, i) => `<a href="#${id}">${t.nav[i]}</a>`).join("")}</nav>
  <a class="top-lang" href="${t.switchTo[0]}" hreflang="${t.switchTo[1]}" lang="${t.switchTo[1]}">${t.switchTo[2]}</a>
  <a class="top-mail" href="#contact">${t.nav[4]}</a>
</header>
<main id="main">
<section class="hero" aria-labelledby="name">
  <div class="stage" data-stage>
    ${list.map((w) => `<a class="st stage-st" href="#${slug(w)}" aria-label="${esc(w.name)}" style="${HOMES[slug(w)]}">${sticker(slug(w))}</a>`).join("\n    ")}
    <div class="lock">
      <div class="lock-mark">
        <svg class="lg" viewBox="${LOGO_BOX}" aria-hidden="true">${piece("bar")}${piece("base")}</svg>
        <button class="play" type="button" aria-label="${t.play[0]}" data-play disabled><svg viewBox="236 92 90 100" aria-hidden="true">${piece("play")}</svg></button>
        <p class="note" aria-hidden="true">${t.play[1]}<svg viewBox="0 0 60 46"><path d="M56 6C44 2 30 8 30 18s14 10 13 1S24 14 8 36M8 36l1-12M8 36l12-3"/></svg></p>
      </div>
      <h1 id="name">${en ? "" : `<span class="sr">${esc(person.name)}（</span>`}<span class="lat">Ibuki <br>Nagase</span>${en ? "" : '<span class="sr">）</span>'}</h1>
    </div>
  </div>
  <div class="intro">
    <p class="intro-who"><strong${jp}>${esc(person.name)}</strong>${esc(p.role)}<br>${p.school.map(esc).join("<br>")}</p>
    <p class="intro-lead">${esc(p.lead)}</p>
  </div>
</section>

<section class="sec" id="works" aria-labelledby="h-works">
  ${heading("works", t.nav[0])}
  ${list.map((w) => workRow(w, lang)).join("")}
</section>

<section class="sec" id="writing" aria-labelledby="h-writing">
  ${heading("writing", t.nav[1])}
  <ul class="posts"${jp}>${posts.slice(0, 3).map((x) => `
    <li><a href="/blog/${x.slug}"><time datetime="${x.date}">${dot(x.date)}</time><strong>${esc(x.title)}</strong><span>${esc(x.description)}</span></a></li>`).join("")}
  </ul>
  <p class="posts-all"><a class="pill" href="/blog">${t.allPosts}</a>${t.postsNote ? `<span>${t.postsNote}</span>` : ""}</p>
</section>

<section class="sec" id="skills" aria-labelledby="h-skills">
  ${heading("skills", t.nav[2])}
  <ul class="caps">${(en ? capabilitiesEn : capabilities).map((c, i) => `
    <li><svg class="cap-mark" viewBox="${LOGO_BOX}" aria-hidden="true">${(["bar", "base", "play"] as const).map((k) => piece(k, k === PIECES[i] ? " on" : "")).join("")}</svg><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join("")}
  </ul>
  <dl class="skills">${(en ? skillsEn : skills).map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd><strong>${esc(b)}</strong><span>${esc(c)}</span></dd></div>`).join("")}</dl>
</section>

<section class="sec" id="about" aria-labelledby="h-about">
  ${heading("about", t.nav[3])}
  <div class="about">
    <div class="about-text">${(en ? aboutEn : about).map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    <dl class="about-side">${[...(en ? factsEn : facts), ...(en ? activitiesEn : activities)].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
  </div>
</section>

<section class="sec contact" id="contact" aria-labelledby="h-contact">
  ${heading("contact", t.nav[4])}
  <p>${t.contact}</p>
  <div class="card-wrap" data-card>
    <a class="card" href="mailto:${person.email}">${mark("card-mark")}<span class="card-word">ENLUDUS</span><span class="card-mail">${person.email}</span></a>
  </div>
  <p class="contact-links">${person.links.map((l) => `<a href="${l.href === "/ja" ? t.home[0] : l.href}"${external(l.href)}>${l.label}</a>`).join("")}${t.foot.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}</p>
</section>
</main>
</body>`;
  return htmlDocument(
    {
      title: en ? "Ibuki Nagase — Portfolio | Enludus" : "長瀬 唯楓 — Portfolio | Enludus",
      description: en
        ? `Portfolio of Ibuki Nagase. ${personEn.lead} StudyReel, job match, Useful Map, Logiscore and more — what I've made and how I think.`
        : `${person.name}（Ibuki Nagase）のポートフォリオ。${person.lead}StudyReel・job match・Useful Map・Logiscore など、つくったものと考え方をまとめています。`,
      path: en ? "/en/portfolio" : "/portfolio",
      image: "/og/portfolio.png",
      lang,
      alternates: { ja: "/portfolio", en: "/en/portfolio" },
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        mainEntity: {
          "@type": "Person",
          name: en ? "Ibuki Nagase" : person.name,
          alternateName: en ? person.name : "Ibuki Nagase",
          jobTitle: en ? "Software engineer" : "ソフトウェアエンジニア",
          worksFor: { "@type": "Organization", name: "Enludus", url: SITE },
          sameAs: person.links.filter((l) => l.href.startsWith("http")).map((l) => l.href),
        },
      },
    },
    { fonts: fonts(body), css: "/site/portfolio.css", js: "/site/portfolio.js", theme: "#fcfcfc" },
    body,
  );
}
