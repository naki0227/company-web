import { useEffect, useState } from "react";
import latestPosts from "virtual:latest-posts";
import { Heading, PostList, ProductRow } from "./blocks";
import { LangContext, useCopy, useLang } from "./copy-context";
import { PORTFOLIO, SHELL, type Lang } from "./i18n";
import { homeStyle, latin } from "./look";
import { bookOf, fanOf, PRODUCTS, type ProductId } from "./products";
import { SiteFooter, SiteHeader } from "./shell";
import type { StickerId } from "./sticker-list";
import { BookLink, BusinessCard, Fan, FanScreen, Sticker, StickerBody, StickerDefs } from "./stickers";

// The company top: ink on white, colour only from the product screens. The hero is a fan of the
// products' screens coming out of a book: a sticker, or a screen at the side, turns the fan and
// changes the book. The look is shared with the portfolio and the blog (public/site/ink.css),
// and so is the motion (public/site/stickers.js).

declare global {
  interface Window {
    Stickers?: { mount: () => void };
  }
}

const EMAIL = "contact@enludus.com";

/** The products on the hero's fan, and where each one's sticker lies around it (homeStyle). */
const HERO: [ProductId, string][] = [
  ["studyreel", "2 9 92 -9 6 5 58"],
  ["usefulmap", "99 12 80 8 95 6 52"],
  ["career", "91 78 80 -7 90 79 52"],
  ["logiscore", "8 76 72 7 9 76 46"],
  ["minesweeper", "22 90 86 6 20 94 54"],
];
const WAYS: StickerId[] = ["camera", "window", "handoff"];

/** Five screens on one fan, three of them in sight. The one in front decides which book lies before it. */
function Hero() {
  const t = useCopy();
  const lang = useLang();
  const items = HERO.map(([id, home]) => ({ ...t.products.items.find((p) => p.id === id)!, home }));
  const n = items.length;
  const [{ index, turned }, setFan] = useState({ index: 0, turned: false });
  const show = (i: number) => setFan((f) => (f.index === i ? f : { index: i, turned: true }));
  const shown = items[index];
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1 className={latin(t.hero.title)}>{t.hero.title}</h1>
        <p>{t.hero.lead}</p>
      </div>
      <div className="show sh" data-stage="">
        <Fan>
          {items.map((p, i) => {
            const at = ((i - index + n + 2) % n) - 2;
            return <FanScreen key={p.id} base={`${fanOf(p.id, lang)}-2`} at={at} alt={at ? "" : p.alt} eager onClick={at ? () => show(i) : undefined} />;
          })}
        </Fan>
        {items.map((p, i) => (
          <button key={p.id} type="button" className="st st-home show-st" style={homeStyle(p.home)} aria-label={p.name} aria-pressed={i === index} onClick={() => show(i)}>
            <StickerBody id={PRODUCTS[p.id].sticker} />
          </button>
        ))}
        <div className={`show-bk${turned ? " is-new" : ""}`} key={shown.id} data-origin="">
          <BookLink title={shown.name} {...bookOf(shown.id, lang)} />
        </div>
        <p className="sr" aria-live="polite">
          {shown.name}
        </p>
      </div>
    </section>
  );
}

function Products() {
  const t = useCopy();
  const lang = useLang();
  return (
    <section className="sec" id="products" aria-labelledby="h-products">
      <Heading id="h-products">{t.products.label}</Heading>
      {t.products.items.map((p, i) => (
        <ProductRow key={p.id} {...p} lang={lang} at={i} />
      ))}
    </section>
  );
}

function Decisions() {
  const t = useCopy();
  return (
    <section className="sec" aria-labelledby="h-ways">
      <Heading id="h-ways">{t.decisions.label}</Heading>
      <ol className="ways">
        {t.decisions.items.map((d, i) => (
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
  );
}

function Journal() {
  const t = useCopy();
  const lang = useLang();
  if (!latestPosts.length) return null;
  return (
    <section className="sec" aria-labelledby="h-news">
      <Heading id="h-news">{t.journal.label}</Heading>
      <div className="journal">
        <div>
          <BookLink href="/blog" theme="t-blog" sticker="pencil" title="Blog" label={t.journal.all} land />
          {t.journal.note && <p>{t.journal.note}</p>}
        </div>
        <PostList posts={latestPosts} lang={lang} />
      </div>
    </section>
  );
}

function Company() {
  const t = useCopy();
  const lang = useLang();
  return (
    <section className="sec" id="company" aria-labelledby="h-company">
      <Heading id="h-company">{t.company.label}</Heading>
      <div className="company">
        <BookLink href={PORTFOLIO[lang]} theme="t-card" title="Ibuki Nagase" label={SHELL[lang].portfolio} />
        <dl>
          {t.company.rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v.includes("@") ? <a href={`mailto:${v}`}>{v}</a> : v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Contact() {
  const t = useCopy();
  return (
    <section className="sec contact" id="contact" aria-labelledby="h-contact">
      <Heading id="h-contact">{t.contact.label}</Heading>
      <p>{t.contact.lead}</p>
      <BusinessCard email={EMAIL} stickers={["map", "sound", "career"]} />
    </section>
  );
}

export default function App({ lang }: { lang: Lang }) {
  useEffect(() => window.Stickers?.mount(), []);
  return (
    <LangContext.Provider value={lang}>
      <StickerDefs ids={[...HERO.map(([id]) => PRODUCTS[id].sticker), PRODUCTS.asobi.sticker, "pencil", ...WAYS]} />
      <SiteHeader lang={lang} page="home" />
      <main>
        <Hero />
        <Products />
        <Decisions />
        <Journal />
        <Company />
        <Contact />
      </main>
      <SiteFooter lang={lang} page="home" />
    </LangContext.Provider>
  );
}
