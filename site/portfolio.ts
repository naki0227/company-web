// /portfolio and /en/portfolio. The page is ink on white; orange appears only on what is
// moving, and all other colour comes from the product screens. The logo's play triangle is
// a real button: it throws the products out as die-cut stickers. Facts are the ones in
// site/profile.ts and site/profile-en.ts.
import { createElement as el } from "react";
import { Heading, PostList, ProductRow } from "../src/blocks";
import { PORTFOLIO } from "../src/i18n";
import { LOGO, LOGO_BOX } from "../src/logo";
import { homeStyle } from "../src/look";
import { PRODUCTS, type ProductId } from "../src/products";
import { SiteFooter, SiteHeader } from "../src/shell";
import { BusinessCard, Mark, Sticker, StickerBody, StickerDefs } from "../src/stickers";
import { SITE, esc, external, fontLinks, htmlDocument, type Lang } from "./pages";
import type { Post } from "./posts";
import { about, activities, capabilities, facts, jobs, person, skills, works, type Jobs, type Work } from "./profile";
import { aboutEn, activitiesEn, capabilitiesEn, factsEn, jobsEn, personEn, skillsEn, worksEn } from "./profile-en";
import { html } from "./shell";

const COPY = {
  ja: {
    skip: "本文へ移動",
    navLabel: "このページの中",
    nav: ["つくったもの", "書いたもの", "できること", "仕事とインターン", "わたしについて", "お問い合わせ"],
    jobs: { long: "長期インターン", short: "短期インターン", contract: "業務委託" },
    open: ["募集中です", "Web・iOS・バックエンドの開発をお受けします。まだ形が決まっていない段階でも、ご相談ください。", "相談する"],
    post: "Zenn の記事を読む",
    play: ["つくったものを飛ばす", "おしてみて"],
    more: ["つくり方", "つくり方と、学んだこと"],
    postsNote: "",
    allPosts: "すべての記事を見る",
    contact: "お仕事のご相談、インターンや採用のお話、技術の雑談も歓迎です。",
  },
  en: {
    skip: "Skip to content",
    navLabel: "On this page",
    nav: ["Work", "Writing", "What I do", "Experience", "About", "Contact"],
    jobs: { long: "Internships", short: "Short internships", contract: "Contract work" },
    open: ["Open to work", "I take on web, iOS and backend development. It is fine if the idea has no fixed shape yet.", "Talk to me"],
    post: "Read my post on Zenn (Japanese)",
    play: ["Scatter my work", "press me"],
    more: ["How I built it", "How I built it, and what I learned"],
    postsNote: "The blog is written in Japanese.",
    allPosts: "All posts",
    contact: "Work, internships, hiring or just talking tech: email is the best way to reach me.",
  },
} as const;

/** Where each sticker lies on the stage (homeStyle). */
const HOMES: Record<ProductId, string> = {
  studyreel: "16 20 122 -9 13 12 66",
  career: "40 11 92 7 47 6 54",
  usefulmap: "81 17 112 -6 87 13 62",
  logiscore: "8 62 90 8 9 45 50",
  minesweeper: "92 60 116 9 91 47 58",
  asobi: "29 90 114 -5 23 92 66",
  umeda: "70 91 108 6 76 92 64",
};

const piece = (key: keyof typeof LOGO) => `<path class="lg-${key}" d="${LOGO[key]}"/>`;

function workRow(w: Work, lang: Lang, at: number) {
  const { id, name, summary, alt, links } = w;
  return el(
    ProductRow,
    { key: id, id, name, headline: summary, alt, links, lang, at, meta: [el("b", { key: 0 }, w.status), el("span", { key: 1 }, w.stack.join(" / "))] },
    el("p", { className: "w-why" }, w.problem),
    el("details", null, el("summary", null, COPY[lang].more[w.learning ? 1 : 0]), el("div", null, el("p", null, w.approach), w.learning && el("p", null, w.learning))),
  );
}

/** A term and what belongs to it: a name in bold and a line about it, once or several times. */
const row = (term: string, items: (readonly [name: string, text: string, more?: string, award?: string])[]) =>
  `<div><dt>${esc(term)}</dt>${items.map(([name, text, more = "", award]) => `<dd><strong>${esc(name)}</strong><span>${award ? `<b>${esc(award)}</b>` : ""}${esc(text)}${more}</span></dd>`).join("")}</div>`;

function jobRows(jobs: Jobs, lang: Lang) {
  const { jobs: names, open, post } = COPY[lang];
  return (["long", "short", "contract"] as const)
    .map((k) => {
      if (jobs[k].length) return row(names[k], jobs[k].map((j) => [j.name, j.text, `<small>${esc(j.when)}</small>${j.post ? `<a class="pill" href="${esc(j.post)}"${external(j.post)}>${post}</a>` : ""}`, j.award]));
      return k === "contract" ? row(names[k], [[open[0], open[1], `<a class="pill main" href="#contact">${open[2]}</a>`]]) : "";
    })
    .join("");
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
  const heading = (id: string, text: string) => html(el(Heading, { id: `h-${id}`, children: text }));
  const body = `<body>
${html(el(StickerDefs, { ids: [...list.map((w) => PRODUCTS[w.id].sticker), "mug"] }))}
<a class="skip" href="#main">${t.skip}</a>
${html(el(SiteHeader, { lang, page: "portfolio" }))}
<main id="main">
<section class="hero" aria-labelledby="name">
  <div class="stage" data-stage>
    ${html(list.map((w) => el("a", { key: w.id, className: "st st-home stage-st", href: `#${w.id}`, "aria-label": w.name, style: homeStyle(HOMES[w.id]) }, el(StickerBody, { id: PRODUCTS[w.id].sticker }))))}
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
    <div>
      <p class="intro-lead">${esc(p.lead)}</p>
      <nav class="index" aria-label="${t.navLabel}">${["works", "writing", "skills", "jobs", "about"].map((id, i) => `<a href="#${id}">${t.nav[i]}</a>`).join("")}</nav>
    </div>
  </div>
</section>

<section class="sec" id="works" aria-labelledby="h-works">
  ${heading("works", t.nav[0])}
  ${html(list.map((w, i) => workRow(w, lang, i)))}
</section>

<section class="sec" id="writing" aria-labelledby="h-writing">
  ${heading("writing", t.nav[1])}
  ${html(el(PostList, { posts: posts.slice(0, 3), lang }))}
  <p class="news-all"><a class="pill" href="/blog">${t.allPosts}</a>${t.postsNote ? `<span>${t.postsNote}</span>` : ""}</p>
</section>

<section class="sec" id="skills" aria-labelledby="h-skills">
  ${heading("skills", t.nav[2])}
  <ul class="caps">${(en ? capabilitiesEn : capabilities).map((c, i) => `
    <li><span data-piece="${i}">${html(el(Mark, { className: "cap-mark", on: PIECES[i] }))}</span><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join("")}
  </ul>
  <dl class="rows">${(en ? skillsEn : skills).map(([a, b, c]) => row(a, [[b, c]])).join("")}</dl>
</section>

<section class="sec" id="jobs" aria-labelledby="h-jobs">
  ${heading("jobs", t.nav[3])}
  <dl class="rows">${jobRows(en ? jobsEn : jobs, lang)}</dl>
</section>

<section class="sec" id="about" aria-labelledby="h-about">
  ${heading("about", t.nav[4])}
  <div class="about">
    <div class="about-text">${(en ? aboutEn : about).map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    <dl class="about-side">${[...(en ? factsEn : facts), ...(en ? activitiesEn : activities)].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    ${html(el(Sticker, { id: "mug", className: "about-st", land: true }))}
  </div>
</section>

<section class="sec contact" id="contact" aria-labelledby="h-contact">
  ${heading("contact", t.nav[5])}
  <p>${t.contact}</p>
  ${html(el(BusinessCard, { email: person.email, stickers: ["study", "kana", "stall"] }))}
  <p class="contact-links">${person.links.map((l) => `<a href="${l.href}"${external(l.href)}>${l.label}</a>`).join("")}</p>
</section>
</main>
${html(el(SiteFooter, { lang, page: "portfolio" }))}
</body>`;
  return htmlDocument(
    {
      title: en ? "Ibuki Nagase — Portfolio | Enludus" : "長瀬 唯楓 — Portfolio | Enludus",
      description: en
        ? `Portfolio of Ibuki Nagase. ${personEn.lead} StudyReel, job match, Useful Map, Logiscore and more — what I've made and how I think.`
        : `${person.name}（Ibuki Nagase）のポートフォリオ。${person.lead}StudyReel・job match・Useful Map・Logiscore など、つくったものと考え方をまとめています。`,
      path: PORTFOLIO[lang],
      image: "/og/portfolio.png",
      lang,
      alternates: PORTFOLIO,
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
    { fonts: fontLinks(body), css: ["/site/ink.css", "/site/portfolio.css"], js: ["/site/shell.js", "/site/stickers.js"], motion: true },
    body,
  );
}
