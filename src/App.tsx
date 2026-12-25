import { useEffect, useState } from "react";
import latestPosts from "virtual:latest-posts";
import { Facts, Heading, PostList, ProductRow } from "./blocks";
import { LangContext, useCopy, useLang } from "./copy-context";
import { ROUTES, SHELL, type Lang } from "./i18n";
import { breakable, homeStyle, latin } from "./look";
import { bookOf, fanOf, PRODUCTS, type ProductId } from "./products";
import { SiteFooter, SiteHeader } from "./shell";
import { BookLink, BusinessCard, Fan, FanScreen, StickerBody, StickerDefs } from "./stickers";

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
/** This many products get a row of their own; the others are books on a shelf, and all are on /products. */
const ROWS = 3;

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
      {t.products.items.slice(0, ROWS).map((p, i) => (
        <ProductRow key={p.id} {...p} lang={lang} at={i} />
      ))}
      <div className="rest">
        <ul>
          {t.products.items.slice(ROWS).map((p) => (
            <li key={p.id} id={p.id}>
              <BookLink title={p.name} {...bookOf(p.id, lang)} land />
              <p>{breakable(p.name)}</p>
            </li>
          ))}
        </ul>
        <a className="pill main" href={ROUTES.products[lang]}>
          {t.products.all}
        </a>
      </div>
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

/** What Enludus is, what is always decided the same way, then who makes it. The reasons are on /about. */
function Company() {
  const t = useCopy();
  const lang = useLang();
  return (
    <section className="sec" id="company" aria-labelledby="h-company">
      <Heading id="h-company">{t.company.label}</Heading>
      <div className="company">
        <div>
          <p>{t.company.lead}</p>
          <h3>{t.decisions.label}</h3>
          <ul>
            {t.decisions.items.map((d) => (
              <li key={d.title}>{d.title}</li>
            ))}
          </ul>
          <a className="pill" href={ROUTES.about[lang]}>
            {t.company.more}
          </a>
        </div>
        <div>
          <h3>{t.company.maker}</h3>
          <BookLink href={ROUTES.portfolio[lang]} theme="t-card" title="Ibuki Nagase" label={SHELL[lang].portfolio} />
        </div>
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
      <StickerDefs ids={[...HERO.map(([id]) => PRODUCTS[id].sticker), PRODUCTS.asobi.sticker, "pencil"]} />
      <SiteHeader lang={lang} page="home" />
      <main>
        <Hero />
        <Products />
        <Journal />
        <Company />
        <Facts lang={lang} />
        <Contact />
      </main>
      <SiteFooter lang={lang} page="home" />
    </LangContext.Provider>
  );
}
