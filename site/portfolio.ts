// /portfolio, and below it /works and /experience, in both languages. The first is the short version:
// one screen for each thing there is to say, and books that go on. It is ink on white; orange appears only on what is
// moving, and all other colour comes from the product screens. The logo's play triangle is
// a real button: it turns a page of the book the hero is, and other products look out of it. Facts are the ones in
// site/profile.ts and site/profile-en.ts.
import { createElement as el } from "react";
import { Heading, PageIndex, PostList, ProductRow, ToToc } from "../src/blocks";
import { ROUTES, SHELL } from "../src/i18n";
import { breakable, homeStyle, latin } from "../src/look";
import { PRODUCTS, type ProductId } from "../src/products";
import { SiteFooter, SiteHeader } from "../src/shell";
import type { StickerId } from "../src/sticker-list";
import { Social } from "../src/social";
import { BookLink, BusinessCard, Mark, Shelf, Sticker, StickerBody, StickerDefs } from "../src/stickers";
import type { Card } from "./og";
import { SITE, esc, external, fontLinks, htmlDocument, layout, sheets, type Lang } from "./pages";
import type { Post } from "./posts";
import { learningEntries, learningStatus } from "./learning";
import { about, activities, capabilities, facts, jobs, person, skills, works, type Jobs, type Work } from "./profile";
import { aboutEn, activitiesEn, capabilitiesEn, factsEn, jobsEn, personEn, skillsEn, worksEn } from "./profile-en";
import { html } from "./shell";

const COPY = {
  ja: {
    nav: { works: "つくったもの", jobs: "仕事とインターン", ways: "できること", writing: "書いたもの", learning: "学習ログ", contact: "お問い合わせ", skills: "使う技術", about: "わたしについて" },
    works: { title: "つくったもの", lead: "なぜつくったか、どうつくったか。", short: "7つのアプリとゲームを、個人でつくっています。", book: "つくり方を読む", description: "長瀬唯楓がつくったもの。StudyReel、job match、Useful Map、Logiscore、五十音マインスイーパー、あそび横丁、梅田地下ナビの、つくった理由とつくり方。" },
    experience: { title: "経歴とスキル", lead: "インターンで学んだこと、使う技術、これまでのこと。", short: "", book: "くわしく読む", description: "長瀬唯楓の経歴とスキル。長期・短期インターン、使う技術、学歴と活動。" },
    film: "自己紹介の動画を再生（22秒、YouTube）",
    alt: "五十音マインスイーパー、StudyReel、あそび横丁の画面",
    up: "もどる",
    next: "次のページ",
    jobs: { long: "長期インターン", short: "短期インターン", contract: "業務委託" },
    open: ["募集中です", "Web・iOS・バックエンドの開発をお受けします。まだ形が決まっていない段階でも、ご相談ください。", "相談する"],
    post: "Zenn の記事を読む",
    play: ["ページをめくる", "おしてみて"],
    more: ["つくり方", "つくり方と、学んだこと"],
    postsNote: "",
    allPosts: "すべての記事を見る",
    contact: "お仕事のご相談、インターンや採用のお話、技術の雑談も歓迎です。",
  },
  en: {
    nav: { works: "Work", jobs: "Experience", ways: "What I do", writing: "Writing", learning: "Learning log", contact: "Contact", skills: "Tools", about: "About me" },
    works: { title: "Work", lead: "Why I made each one, and how.", short: "Seven apps and games, all made by me.", book: "How they are made", description: "What Ibuki Nagase has made, why and how: StudyReel, job match, Useful Map, Logiscore, Gojuon Minesweeper, Asobi Yokocho and Umeda Underground Navi." },
    experience: { title: "Experience and skills", lead: "Internships, the tools I use, and the way here.", short: "", book: "Read more", description: "Ibuki Nagase's experience and skills: long and short internships, tools, education and activities." },
    film: "Play the self-introduction (22 seconds, YouTube)",
    alt: "Screens of Gojuon Minesweeper, StudyReel and Asobi Yokocho",
    up: "Back",
    next: "Next page",
    jobs: { long: "Internships", short: "Short internships", contract: "Contract work" },
    open: ["Open to work", "I take on web, iOS and backend development. It is fine if the idea has no fixed shape yet.", "Talk to me"],
    post: "Read my post on Zenn (Japanese)",
    play: ["Turn the page", "press me"],
    more: ["How I built it", "How I built it, and what I learned"],
    postsNote: "The blog is written in Japanese.",
    allPosts: "All posts",
    contact: "Work, internships, hiring or just talking tech: email is the best way to reach me.",
  },
} as const;

/** Where each sticker lies on the stage (homeStyle). */
const HOMES: Record<ProductId, string> = {
  studyreel: "13 27 118 -9 13 16 62",
  career: "28 13 88 7 8 34 50",
  usefulmap: "87 24 108 -6 87 13 58",
  logiscore: "7 66 88 8 7 62 50",
  minesweeper: "94 62 110 9 93 59 54",
  asobi: "23 95 108 -5 23 95 60",
  umeda: "78 94 104 6 76 95 58",
};

/** What looks out over the book, three screens at a time, and the colour the triangle takes with them. */
const PEEK = [
  { hot: "#5b8dbb", screens: ["kana-2", "study-2", "stall-2"] },
  { hot: "#5a9c4c", screens: ["career-2", "map-2", "underground-2"] },
  { hot: "#8b80d8", screens: ["study-3", "sound-2", "kana-1"] },
];
const peek = PEEK.map(
  ({ hot, screens }, i) =>
    `<span class="peek-set${i ? "" : " is-on"}" data-hot="${hot}">${screens.map((s, o) => `<img src="/img/fan/${s}-600.webp" srcset="/img/fan/${s}-300.webp 300w, /img/fan/${s}-600.webp 600w" sizes="(max-width: 900px) 28vw, 210px" width="600" height="1080" alt="" decoding="async" style="--o:${o - 1}">`).join("")}</span>`,
).join("");

function workRow(w: Work, lang: Lang, at: number) {
  const { id, name, summary, alt, links } = w;
  return el(
    ProductRow,
    { key: id, id, name, headline: summary, alt, links, lang, at, meta: [el("b", { key: 0 }, w.status), el("span", { key: 1 }, w.stack.join(" / "))] },
    el("p", { className: "w-why" }, w.problem),
    el("details", { className: "fold" }, el("summary", null, COPY[lang].more[w.learning ? 1 : 0]), el("div", null, el("p", null, w.approach), w.learning && el("p", null, w.learning))),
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
      return k === "contract" ? row(names[k], [[open[0], open[1], `<a class="pill main" href="${ROUTES.contact[lang]}">${open[2]}</a>`]]) : "";
    })
    .join("");
}

/** The logo has three pieces and there are three things to say, so each one inks its own piece. */
const PIECES = ["base", "bar", "play"] as const;

/** What a language has to say. */
const facing = (lang: Lang) =>
  lang === "en"
    ? { person: { ...person, ...personEn }, works: worksEn, jobs: jobsEn, capabilities: capabilitiesEn, skills: skillsEn, about: aboutEn, facts: factsEn, activities: activitiesEn }
    : { person, works, jobs, capabilities, skills, about, facts, activities };

/** Names, each with a few words: the short version of a page below. */
const digest = (rows: { href: string; name: string; text: string; id?: string }[]) =>
  `<ul class="digest">${rows.map((r) => `<li${r.id ? ` id="${r.id}"` : ""}><a href="${r.href}"><strong>${esc(r.name)}</strong><span>${esc(r.text)}</span></a></li>`).join("")}</ul>`;

/** The self-introduction on YouTube: the 11 letters after `v=`. While it is empty the page has no film. */
const FILM: string = "uq4FsK9P-gw";
/** Nothing is fetched from YouTube until it is pressed (public/site/shell.js); without scripts it is a link. */
const film = (label: string) =>
  FILM && `
<section class="film">
  <a href="https://www.youtube.com/watch?v=${FILM}" data-film="${FILM}" aria-label="${esc(label)}"><img src="/img/film/intro-1280.webp" width="1280" height="720" alt="" loading="lazy" decoding="async"></a>
</section>`;

const FRONT: readonly [string, string, string] = ["kana-2", "study-2", "stall-2"];

function portfolioPage(posts: Post[], lang: Lang = "ja") {
  const en = lang === "en";
  const t = COPY[lang];
  const { person: p, works: list, jobs: work, capabilities: caps } = facing(lang);
  /** Japanese set inside the English page. */
  const jp = en ? ' lang="ja"' : "";
  const section = (id: keyof typeof t.nav, more: string, className = "sec") => `
<section class="${className}" id="${id}" aria-labelledby="h-${id}">
  ${html(el(Heading, { id: `h-${id}`, children: t.nav[id] }))}
  ${more}
</section>`;
  const to = { works: ROUTES.works[lang], experience: ROUTES.experience[lang], contact: ROUTES.contact[lang] };
  const body = `<body>
${html(el(StickerDefs, { ids: [...list.map((w) => PRODUCTS[w.id].sticker), "mug", "pencil"] }))}
<a class="skip" href="#main">${SHELL[lang].skip}</a>
${html(el(SiteHeader, { lang, page: "portfolio" }))}
<main id="main">
<section class="hero" aria-labelledby="name">
  <div class="stage" data-stage>
    ${html(list.map((w) => el("a", { key: w.id, className: "st st-home stage-st", href: `${to.works}#${w.id}`, "aria-label": w.name, style: homeStyle(HOMES[w.id]) }, el(StickerBody, { id: PRODUCTS[w.id].sticker }))))}
    <div class="book" data-book style="--hot:${PEEK[0].hot}">
      <div class="peek" aria-hidden="true">${peek}</div>
      <div class="lid">
        <div class="pg pg-l">
          <div class="lock-mark">
            <button class="play" type="button" aria-label="${t.play[0]}" data-play disabled>${html(el(Mark, { className: "lg" }))}</button>
            <p class="note" aria-hidden="true"><span>${t.play[1]}</span><svg viewBox="0 0 40 44"><path d="M27 2C36 9 32 20 24 19s-6-10 1-9 3 19-13 30M12 40l0-12M12 40l12-3"/></svg></p>
          </div>
        </div>
        <div class="cover" aria-hidden="true">${html(el(Mark, { className: "cover-mark" }))}</div>
      </div>
      <div class="pg pg-r">
        <div>
          <h1 id="name">${en ? "" : `<span class="sr">${esc(person.name)}（</span>`}<span class="lat">Ibuki <br>Nagase</span>${en ? "" : '<span class="sr">）</span>'}</h1>
          <p class="lock-field">${esc(p.field)}</p>
        </div>
      </div>
    </div>
  </div>
  <div class="intro">
    <p class="intro-who"><strong${jp}>${esc(person.name)}</strong>${esc(p.role)}<br>${p.school.map(esc).join("<br>")}</p>
    <div>
      <p class="intro-lead">${esc(p.lead)}</p>
      ${html(el(PageIndex, { lang, items: (["works", "jobs", "ways", "writing", "learning", "contact"] as const).map((id) => ({ id, text: t.nav[id] })) }))}
    </div>
  </div>
</section>${film(t.film)}
${section("works", `<div class="p">
    ${html(el(Shelf, { fan: FRONT, alt: t.alt, href: to.works, theme: "t-card", title: t.works.title, label: t.works.book }))}
    <div class="p-text">
      <p class="p-headline">${t.works.short}</p>
      ${digest(list.map((w) => ({ id: w.id, href: `${to.works}#${w.id}`, name: w.name, text: w.status })))}
    </div>
  </div>`)}
${section("jobs", `<div class="beside">
    ${digest([
      ...(["long", "short"] as const).flatMap((k) => work[k].map((j) => ({ href: `${to.experience}#jobs`, name: j.name, text: j.award ?? t.jobs[k] }))),
      ...(work.contract.length ? work.contract.map((j) => ({ href: `${to.experience}#jobs`, name: j.name, text: t.jobs.contract })) : [{ href: to.contact, name: t.jobs.contract, text: t.open[0] }]),
    ])}
    ${html(el(BookLink, { href: to.experience, theme: "t-paper", sticker: "mug", title: t.experience.title, label: t.experience.book, land: true }))}
  </div>`)}
${section("ways", `<ul class="caps">${caps.map((c, i) => `
    <li><span data-piece="${i}">${html(el(Mark, { className: "cap-mark", on: PIECES[i] }))}</span><div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div></li>`).join("")}
  </ul>`)}
${section("writing", `${html(el(PostList, { posts: posts.slice(0, 3).map(({ slug, title, date }) => ({ slug, title, date })), lang }))}
  <p class="news-all"><a class="pill" href="/blog">${t.allPosts}</a> <a class="pill" href="/blog/books">${en ? "Reading notes (Japanese)" : "読んだ技術書・技術誌"}</a>${t.postsNote ? `<span>${t.postsNote}</span>` : ""}</p>`)}
${section("learning", `<div class="beside learning-digest">
    <div>
      <p class="p-headline">${en ? "What I study and try outside of work." : "日々学んだこと、実際に試したこと。"}</p>
      ${digest(learningEntries.slice(0, 3).map((entry) => ({ href: `${ROUTES.learning[lang]}#${entry.id}`, name: entry.title[lang], text: `${entry.date.replace(/-/g, ".")} · ${learningStatus[entry.status][lang]}` })))}
    </div>
    ${html(el(BookLink, { href: ROUTES.learning[lang], theme: "t-paper", sticker: "pencil", title: t.nav.learning, label: en ? "Read the log" : "学習ログを見る", land: true }))}
  </div>`)}
${section("contact", `<p>${t.contact}</p>
  ${html(el(BusinessCard, { email: person.email, stickers: ["study", "kana", "stall"] }))}
  <p class="contact-links">${html(el(Social, { named: true }))}</p>`, "sec contact")}
</main>
${html(el(SiteFooter, { lang, page: "portfolio" }))}
</body>`;
  return htmlDocument(
    {
      title: en ? "Ibuki Nagase — Portfolio | Enludus" : "長瀬 唯楓 — Portfolio | Enludus",
      description: en
        ? `Portfolio of Ibuki Nagase. ${p.field}. ${p.lead} StudyReel, job match, Useful Map, Logiscore and more.`
        : `${person.name}（Ibuki Nagase）のポートフォリオ。${p.field}。${p.lead}StudyReel・job match・Useful Map・Logiscore などをつくっています。`,
      path: ROUTES.portfolio[lang],
      image: "/og/portfolio.png",
      lang,
      alternates: ROUTES.portfolio,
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

type Key = "works" | "experience";
const STICKER: Record<Key, StickerId> = { works: "stall", experience: "mug" };

/** A page below the portfolio: where it lies, its title, its contents, and the way on. */
function below(key: Key, lang: Lang, index: string, main: string, stickers: StickerId[]) {
  const t = COPY[lang];
  const { title, lead, description } = t[key];
  const other = key === "works" ? "experience" : "works";
  return layout(
    { title: `${title} — ${lang === "en" ? "Ibuki Nagase" : person.name} | Enludus`, description, path: ROUTES[key][lang], image: `/og/${key}${lang === "en" ? "-en" : ""}.png`, lang, alternates: ROUTES[key] },
    { page: key, css: ["/site/company.css", "/site/portfolio.css"], stickers: [STICKER[key], STICKER[other], "book", ...stickers] },
    `<section class="head" aria-labelledby="title">
  <nav class="crumb" aria-label="${lang === "en" ? "Breadcrumb" : "パンくず"}"><a href="${ROUTES.portfolio[lang]}">${SHELL[lang].portfolio}</a> / ${title}</nav>
  ${html(el("h1", { id: "title", className: latin(title), "data-letters": "" }, title))}
  ${html(el(Sticker, { id: STICKER[key], className: "head-st" }))}
  <p>${lead}</p>
  ${index}
</section>
${main}
<div class="sec on">${sheets(t.next, [
      { href: ROUTES.portfolio[lang], kind: t.up, title: SHELL[lang].portfolio, sticker: "book", prev: true },
      { href: ROUTES[other][lang], kind: t.next, title: t[other].title, sticker: STICKER[other] },
    ])}</div>`,
  );
}

function worksPage(lang: Lang) {
  const { works: list } = facing(lang);
  const pick = `<nav class="pick" id="toc" aria-label="${SHELL[lang].onPage}"><ul>${list.map((w) => `<li><a href="#${w.id}">${html(el(Sticker, { id: PRODUCTS[w.id].sticker }))}<span>${esc(breakable(w.name))}</span></a></li>`).join("")}</ul></nav>`;
  return below("works", lang, pick, `<section class="sec" aria-label="${COPY[lang].works.title}">${html(list.map((w, i) => workRow(w, lang, i)))}</section>${html(el(ToToc, { lang }))}`, list.map((w) => PRODUCTS[w.id].sticker));
}

function experiencePage(lang: Lang) {
  const t = COPY[lang];
  const { jobs: work, skills: tools, about: words, facts: school, activities: rest } = facing(lang);
  const section = (id: "jobs" | "skills" | "about", more: string) => `<section class="sec" id="${id}" aria-labelledby="h-${id}">${html(el(Heading, { id: `h-${id}`, children: t.nav[id] }))}${more}</section>`;
  return below(
    "experience",
    lang,
    html(el(PageIndex, { lang, items: (["jobs", "skills", "about"] as const).map((id) => ({ id, text: t.nav[id] })) })),
    `${section("jobs", `<dl class="rows">${jobRows(work, lang)}</dl>`)}
${section("skills", `<dl class="rows">${tools.map(([a, b, c]) => row(a, [[b, c]])).join("")}</dl>`)}
${section("about", `<div class="about">
    <div class="about-text">${words.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    <dl class="about-side">${[...school, ...rest].map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
  </div>`)}`,
    [],
  );
}

function learningPage(lang: Lang) {
  const en = lang === "en";
  const title = COPY[lang].nav.learning;
  const lead = en ? "A record of what I learn and test, one day at a time." : "日々学んだこと、試したことを記録します。";
  const days = [...new Set(learningEntries.map((entry) => entry.date))];
  return layout(
    { title: `${title} — ${en ? "Ibuki Nagase" : person.name} | Enludus`, description: lead, path: ROUTES.learning[lang], image: `/og/learning${en ? "-en" : ""}.png`, lang, alternates: ROUTES.learning },
    { page: "learning", css: ["/site/company.css", "/site/portfolio.css"], stickers: ["pencil"] },
    `<section class="head" aria-labelledby="title">
  <nav class="crumb" aria-label="${en ? "Breadcrumb" : "パンくず"}"><a href="${ROUTES.portfolio[lang]}">${SHELL[lang].portfolio}</a> / ${title}</nav>
  <h1 id="title"${latin(title) ? ' class="lat"' : ""} data-letters>${title}</h1>
  ${html(el(Sticker, { id: "pencil", className: "head-st" }))}
  <p>${lead}</p>
  <p><a class="pill" href="/blog/books">${en ? "Reading notes (Japanese)" : "読んだ技術書・技術誌"} →</a></p>
</section>
<section class="learning-log" aria-label="${title}">
  ${days.map((date) => `<section class="learning-day" aria-labelledby="day-${date}">
    <h2 id="day-${date}"><time datetime="${date}">${date.replace(/-/g, ".")}</time></h2>
    <ol class="learning-entries">${learningEntries.filter((entry) => entry.date === date).map((entry) => `<li id="${esc(entry.id)}">
      <p class="learning-status">${learningStatus[entry.status][lang]}</p>
      <h3>${esc(entry.title[lang])}</h3>
      <p>${esc(entry.summary[lang])}</p>
      <a class="pill" href="${esc(entry.source.href)}"${external(entry.source.href)}>${esc(entry.source.label[lang])} →</a>
    </li>`).join("")}</ol>
  </section>`).join("")}
</section>
<div class="sec on">${sheets(COPY[lang].next, [{ href: ROUTES.portfolio[lang], kind: COPY[lang].up, title: SHELL[lang].portfolio, sticker: "pencil", prev: true }])}</div>`,
  );
}

const PAGES = { works: worksPage, experience: experiencePage };
const KEYS = Object.keys(PAGES) as Key[];

/** Output path and HTML of each page. */
export const portfolioPages = (posts: Post[]) =>
  (["ja", "en"] as const).flatMap((lang): [string, string][] => [
    [`${ROUTES.portfolio[lang].slice(1)}.html`, portfolioPage(posts, lang)],
    [`${ROUTES.learning[lang].slice(1)}.html`, learningPage(lang)],
    ...KEYS.map((key): [string, string] => [`${ROUTES[key][lang].slice(1)}.html`, PAGES[key](lang)]),
  ]);

/** What a page's share card shows. */
const CARD: Record<Key, Partial<Card>> = { works: { fan: FRONT }, experience: { sticker: STICKER.experience } };
export const portfolioCards = (): Card[] => [
  { file: "og/portfolio.png", kicker: person.name, title: "Ibuki Nagase", variant: "name", fan: FRONT },
  { file: "og/learning.png", kicker: person.name, title: COPY.ja.nav.learning, sticker: "pencil" },
  { file: "og/learning-en.png", kicker: "Ibuki Nagase", title: COPY.en.nav.learning, sticker: "pencil" },
  ...KEYS.flatMap((key) => [
    { file: `og/${key}.png`, kicker: "長瀬 唯楓のポートフォリオ", title: COPY.ja[key].title, ...CARD[key] },
    { file: `og/${key}-en.png`, kicker: "Portfolio of Ibuki Nagase", title: COPY.en[key].title, ...CARD[key] },
  ]),
];
