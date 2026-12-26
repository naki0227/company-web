/** @jsxRuntime automatic */
/** @jsxImportSource react */
// /products, /about, /contact and /quick, in both languages. Names, headlines and links of the products are
// the top's (src/i18n.ts); what only these pages say is here. Layout: public/site/company.css.
import type { ReactNode } from "react";
import { Facts, Heading, PageIndex, ProductRow, ToToc } from "../src/blocks";
import { copy, ROUTES, SHELL, type Lang } from "../src/i18n";
import { breakable, latin } from "../src/look";
import { PRODUCTS } from "../src/products";
import type { StickerId } from "../src/sticker-list";
import { Social } from "../src/social";
import { BusinessCard, Mark, Sticker } from "../src/stickers";
import type { Card } from "./og";
import { layout } from "./pages";
import { person } from "./profile";
import { html } from "./shell";

type Key = "products" | "about" | "contact" | "quick";
type Small = { id: string; sticker: StickerId; kind: "use" | "play"; name: string; headline: string; meta: string; links: { label: string; href: string }[] };

const STORE = "https://apps.apple.com/jp/app";

const TEXT = {
  ja: {
    products: {
      title: "製品",
      lead: "しんどいことを楽にするものと、夢中で遊べるもの。個人でつくって、運営しています。",
      description: "Enludus の製品一覧。StudyReel、Useful Map、job match、Logiscore、EnCura、五十音マインスイーパー、あそび横丁、ころがれ！タマヘビ、Preplay。",
    },
    about: {
      title: "Enludus について",
      lead: copy.ja.company.lead,
      description: "Enludus は長瀬唯楓が個人で運営するソフトウェアの屋号です。名前の由来、いつも決めていること、運営者情報。",
    },
    contact: {
      title: "お問い合わせ",
      lead: "どんなことも、メールで受け付けています。",
      description: "Enludus へのお問い合わせ。製品の質問や不具合、お仕事の相談、インターンや採用の話はメールでどうぞ。",
    },
    quick: {
      title: "リンクまとめ",
      lead: "長瀬 唯楓がつくっているものと、書いているところ。",
      description: "Enludus（長瀬唯楓）のリンク集。アプリとゲームの App Store と Web、GitHub、Zenn、SNS、ポートフォリオ、ブログ、お問い合わせへすぐに飛べます。",
    },
    links: { apps: "アプリとゲーム", me: "コード・記事・SNS", site: "このサイト" },
    kinds: { use: "つかう", play: "あそぶ" },
    small: [
      { id: "encura", sticker: "museum", kind: "use", name: "EnCura", headline: "美術館に行く前も、行ったあとも楽しめるアートガイド。", meta: "iPhone・iPad（iOS 15 以降）。無料。", links: [{ label: "App Store", href: `${STORE}/id6756042890` }, { label: "プライバシーポリシー", href: "/products/encura-privacy" }] },
      { id: "tamahebi", sticker: "snake", kind: "play", name: "ころがれ！タマヘビ", headline: "ひっぱって転がす、ヘビのビリヤード。", meta: "iPhone・iPad（iOS 18 以降）。無料、追加のステージなどは買い切り。", links: [{ label: "App Store", href: `${STORE}/id6830031291` }, { label: "遊び方", href: "/products/tamahebi" }] },
      { id: "preplay", sticker: "party", kind: "play", name: "Preplay", headline: "道具も準備もいらない遊びを、その場に合わせて選ぶ。", meta: "iPhone・iPad（iOS 15 以降）。無料。", links: [{ label: "App Store", href: `${STORE}/id6758872014` }, { label: "プライバシーポリシー", href: "/products/preplay-privacy" }] },
    ] as Small[],
    name: ["名前とロゴ", "Enlightenment（啓蒙）と、ラテン語で「遊び」を意味する Ludus を合わせました。ロゴは、開いた本と再生の三角です。"],
    mails: [
      { title: "製品のこと", text: "使い方の質問や、不具合の報告。製品名、端末と OS のバージョン、何をしたときに起きたかを書いてもらえると、早く調べられます。", subject: "製品について", body: "製品名：\n端末と OS のバージョン：\n何をしたときに、どうなったか：\n" },
      { title: "お仕事の相談", text: "Web・iOS・バックエンドの開発をお受けします。まだ形が決まっていない段階でも大丈夫です。", subject: "お仕事の相談", body: "" },
      { title: "インターン・採用、そのほか", text: "感想や、技術の雑談も歓迎です。", subject: "Enludus への連絡", body: "" },
    ],
    write: "メールを書く",
    privacy: "いただいたメールの扱いは、プライバシーポリシーに書いています。",
  },
  en: {
    products: {
      title: "Products",
      lead: "Some take the strain out of something tiring, some are simply games. All made and run by one person.",
      description: "Everything Enludus makes: StudyReel, Useful Map, job match, Logiscore, EnCura, Gojuon Minesweeper, Asobi Yokocho, Tamahebi and Preplay.",
    },
    about: {
      title: "About Enludus",
      lead: copy.en.company.lead,
      description: "Enludus is the trade name under which Ibuki Nagase makes and runs software. Where the name comes from, what is always decided the same way, and who runs it.",
    },
    contact: {
      title: "Contact",
      lead: "Whatever it is about, email is the way.",
      description: "Contact Enludus by email: product questions and bug reports, work, internships and hiring.",
    },
    quick: {
      title: "All links",
      lead: "What Ibuki Nagase makes, and where to find the rest.",
      description: "Every Enludus link in one place: apps and games on the App Store and the web, GitHub, Zenn, social accounts, the portfolio, the blog and contact.",
    },
    links: { apps: "Apps and games", me: "Code, articles, social", site: "On this site" },
    kinds: { use: "Tools", play: "Games" },
    small: [
      { id: "encura", sticker: "museum", kind: "use", name: "EnCura", headline: "An art guide for before and after the museum.", meta: "iOS 15+, iPhone and iPad. Free. In Japanese.", links: [{ label: "App Store", href: `${STORE}/id6756042890` }, { label: "Privacy", href: "/products/encura-privacy" }] },
      { id: "tamahebi", sticker: "snake", kind: "play", name: "Tamahebi", headline: "Pull back and let go: billiards with a snake.", meta: "iOS 18+, iPhone and iPad. Free, with one-time purchases for more stages.", links: [{ label: "App Store", href: `${STORE}/id6830031291` }, { label: "How to play (Japanese)", href: "/products/tamahebi" }] },
      { id: "preplay", sticker: "party", kind: "play", name: "Preplay", headline: "Picks a game for right here, with nothing to bring or prepare.", meta: "iOS 15+, iPhone and iPad. Free. In Japanese.", links: [{ label: "App Store", href: `${STORE}/id6758872014` }, { label: "Privacy", href: "/products/preplay-privacy" }] },
    ] as Small[],
    name: ["Name and logo", "Enlightenment, and Ludus, the Latin word for play. The logo is an open book with a play button."],
    mails: [
      { title: "A product", text: "Questions and bug reports. The product, your device and OS version, and what you were doing when it happened help me find it sooner.", subject: "About a product", body: "Product:\nDevice and OS version:\nWhat I did, and what happened:\n" },
      { title: "Work", text: "I take on web, iOS and backend development. It is fine if the idea has no fixed shape yet.", subject: "Work", body: "" },
      { title: "Internships, hiring, anything else", text: "Thoughts on a product or a chat about tech are welcome too.", subject: "Hello", body: "" },
    ],
    write: "Write an email",
    privacy: "How your email is handled is in the privacy policy (Japanese).",
  },
} as const;

/** `one` in the heading of the page, `use` in the text. */
const STICKER: Record<Key, StickerId> = { products: "stall", about: "book", contact: "mug", quick: "handoff" };

function page(key: Key, lang: Lang, main: ReactNode, more: { index?: ReactNode; stickers?: StickerId[]; motion?: boolean } = {}) {
  const { title, lead, description } = TEXT[lang][key];
  return layout(
    {
      title: `${title} | Enludus`,
      description,
      path: ROUTES[key][lang],
      image: `/og/${key}${lang === "en" ? "-en" : ""}.png`,
      lang,
      alternates: ROUTES[key],
    },
    { page: key, css: ["/site/company.css"], stickers: [STICKER[key], ...(more.stickers ?? [])] },
    html(
      <>
        <section className="head" aria-labelledby="title">
          <h1 className={latin(title)} id="title" data-letters="">
            {title}
          </h1>
          <Sticker id={STICKER[key]} className="head-st" />
          <p>{lead}</p>
          {more.index}
        </section>
        {main}
      </>,
    ),
  );
}

function productsPage(lang: Lang) {
  const t = TEXT[lang];
  const items = copy[lang].products.items;
  const kinds = (["use", "play"] as const).map((kind) => ({
    kind,
    large: items.filter((p) => PRODUCTS[p.id].kind === kind),
    small: t.small.filter((p) => p.kind === kind),
  }));
  const index = (
    <nav className="pick" id="toc" aria-label={SHELL[lang].onPage}>
      {kinds.map(({ kind, large, small }) => (
        <ul key={kind} aria-label={t.kinds[kind]}>
          {large.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>
                <Sticker id={PRODUCTS[p.id].sticker} />
                <span>{breakable(p.name)}</span>
              </a>
            </li>
          ))}
          {small.map((p) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>
                <Sticker id={p.sticker} />
                <span>{breakable(p.name)}</span>
              </a>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
  return page(
    "products",
    lang,
    <>
      {kinds.map(({ kind, large, small }) => (
        <section key={kind} className="sec" id={kind} aria-labelledby={`h-${kind}`}>
          <Heading id={`h-${kind}`}>{t.kinds[kind]}</Heading>
          {large.map((p, i) => (
            <ProductRow key={p.id} {...p} lang={lang} at={i} />
          ))}
          <ul className="small">
            {small.map((p) => (
              <li key={p.id} id={p.id}>
                <div className="small-art">
                  <Sticker id={p.sticker} land />
                </div>
                <div>
                  <h3 className={latin(p.name)}>{p.name}</h3>
                  <p className="p-headline">{p.headline}</p>
                  <p className="p-meta">{p.meta}</p>
                  <p className="p-links">
                    {p.links.map((l) => (
                      <a key={l.href} className="pill" href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {l.label}
                      </a>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <ToToc lang={lang} />
    </>,
    { index, stickers: [...items.map((p) => PRODUCTS[p.id].sticker), ...t.small.map((p) => p.sticker)] },
  );
}

const WAYS: StickerId[] = ["camera", "window", "handoff"];

function aboutPage(lang: Lang) {
  const t = TEXT[lang];
  const { decisions, facts } = copy[lang];
  const items = [
    { id: "name", text: t.name[0] },
    { id: "ways", text: decisions.label },
    { id: "facts", text: facts.label },
  ];
  return page(
    "about",
    lang,
    <>
      <section className="sec" id="name" aria-labelledby="h-name">
        <Heading id="h-name">{t.name[0]}</Heading>
        <div className="named">
          <Mark className="named-mark" />
          <p>{t.name[1]}</p>
        </div>
      </section>
      <section className="sec" id="ways" aria-labelledby="h-ways">
        <Heading id="h-ways">{decisions.label}</Heading>
        <ol className="ways">
          {decisions.items.map((d, i) => (
            <li key={d.title}>
              <div className="way-art">
                <Sticker id={WAYS[i]} land />
              </div>
              <div>
                <h3>{d.title}</h3>
                <p>{d.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <Facts lang={lang} />
    </>,
    { index: <PageIndex items={items} lang={lang} />, stickers: WAYS },
  );
}

const mailto = (subject: string, body: string) => `mailto:${person.email}?subject=${encodeURIComponent(subject)}${body && `&body=${encodeURIComponent(body)}`}`;

function contactPage(lang: Lang) {
  const t = TEXT[lang];
  return page(
    "contact",
    lang,
    <section className="reach">
      <ul className="mails">
        {t.mails.map((m) => (
          <li key={m.title}>
            <h2>{m.title}</h2>
            <p>{m.text}</p>
            <a className="pill" href={mailto(m.subject, m.body)}>
              {t.write}
            </a>
          </li>
        ))}
      </ul>
      <BusinessCard email={person.email} stickers={["map", "sound", "career"]} />
      <p className="reach-note">
        <a href="/privacy">{t.privacy}</a>
      </p>
    </section>,
    { stickers: ["map", "sound", "career"] },
  );
}

const OUT = { target: "_blank", rel: "noopener noreferrer" };
/** Where a product runs, not its source or its policy. */
const runs = (links: readonly { label: string; href: string }[]) =>
  links.filter((l) => l.href.startsWith("http") && !l.href.includes("github.com")).map((l) => ({ href: l.href, label: l.href.startsWith("https://apps.apple.com/") ? "App Store" : "Web" }));

/** For someone in a hurry, say with a business card in hand: every way out of here, one tap each.
    An app's first link takes the whole row (company.css); a second one lies on top of it. */
function quickPage(lang: Lang) {
  const t = TEXT[lang];
  const shell = SHELL[lang];
  const apps = [...copy[lang].products.items.map((p) => ({ id: p.id as string, sticker: PRODUCTS[p.id].sticker as StickerId, name: p.name, links: p.links })), ...t.small];
  const site = [
    [ROUTES.portfolio[lang], shell.portfolio],
    [ROUTES.products[lang], shell.products],
    ["/blog", shell.blog],
    [ROUTES.contact[lang], shell.contact],
  ];
  return page(
    "quick",
    lang,
    <div className="quick">
      <section aria-labelledby="h-apps">
        <h2 id="h-apps">{t.links.apps}</h2>
        <ul className="quick-apps">
          {apps.map((p) => (
            <li key={p.id}>
              <Sticker id={p.sticker} />
              <strong>{breakable(p.name)}</strong>
              <span>
                {runs(p.links).map((l) => (
                  <a key={l.href} className="pill" href={l.href} {...OUT} aria-label={`${p.name}: ${l.label}`}>
                    {l.label}
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="h-me">
        <h2 id="h-me">{t.links.me}</h2>
        <Social named />
      </section>
      <section aria-labelledby="h-site">
        <h2 id="h-site">{t.links.site}</h2>
        <p className="p-links">
          {site.map(([href, label]) => (
            <a key={href} className="pill" href={href}>
              {label}
            </a>
          ))}
        </p>
      </section>
    </div>,
    { stickers: apps.map((p) => p.sticker) },
  );
}

const PAGES = { products: productsPage, about: aboutPage, contact: contactPage, quick: quickPage };
const KEYS = Object.keys(PAGES) as Key[];

/** Output path and HTML of each page. */
export const companyPages = () => KEYS.flatMap((key) => (["ja", "en"] as const).map((lang): [string, string] => [`${ROUTES[key][lang].slice(1)}.html`, PAGES[key](lang)]));

/** What a page's share card shows. */
const CARD: Record<Key, Partial<Card>> = {
  products: { fan: ["map-2", "study-2", "kana-2"] },
  about: { sticker: STICKER.about },
  contact: { sticker: STICKER.contact },
  quick: { fan: ["career-2", "study-2", "stall-2"] },
};
export const companyCards = (): Card[] =>
  KEYS.flatMap((key) => [
    { file: `og/${key}.png`, kicker: "", title: TEXT.ja[key].title, ...CARD[key] },
    { file: `og/${key}-en.png`, kicker: "", title: TEXT.en[key].title, ...CARD[key] },
  ]);
