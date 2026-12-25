import { useEffect, useState, type CSSProperties } from "react";
import latestPosts from "virtual:latest-posts";
import { LangContext, useCopy, useLang } from "./copy-context";
import { homePath, type Lang, type Product } from "./i18n";
import type { StickerId } from "./sticker-list";
import { BusinessCard, Mark, Sticker, StickerBody, StickerDefs } from "./stickers";

// The company top: ink on white, colour only from the product screens. The hero's stickers
// are the product switch — press one and the phone turns over to that product's screen.
// The look is shared with the portfolio and the blog (public/site/ink.css), and so is the
// motion (public/site/stickers.js); this file only adds the phone's turn.

declare global {
  interface Window {
    Stickers?: { mount: () => void };
  }
}

const EMAIL = "contact@enludus.com";

/** Each product's sticker and its home around the phone (x%, y%, size, tilt; then the same on a phone). */
const HERO: Record<string, { id: StickerId; home: string }> = {
  studyreel: { id: "study", home: "11 17 176 -9 12 17 104" },
  usefulmap: { id: "map", home: "88 13 150 8 88 14 92" },
  career: { id: "career", home: "93 47 136 -7 92 47 80" },
  logiscore: { id: "sound", home: "6 53 126 7 8 50 78" },
  minesweeper: { id: "kana", home: "17 87 158 6 14 85 94" },
};
/** The world each guide opens into (ink.css). */
const THEME: Record<string, string> = { studyreel: "t-study", usefulmap: "t-map", career: "t-career", logiscore: "t-sound", minesweeper: "t-kana" };
const WAYS: StickerId[] = ["camera", "window", "handoff"];

const homeStyle = (home: string) => {
  const [x, y, s, r, mx, my, ms] = home.split(" ");
  return { "--x": x, "--y": y, "--s": s, "--r": r, "--mx": mx, "--my": my, "--ms": ms } as CSSProperties;
};
const isLatin = (text: string) => /^[\x20-\x7e]+$/.test(text);

function rememberLang(lang: Lang) {
  try {
    localStorage.setItem("enludus-lang", lang);
    // The edge redirect on "/" reads this cookie, so the choice holds before any script runs.
    document.cookie = `enludus-lang=${lang}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    // Private mode or blocked storage: the switch still navigates.
  }
}

function LangSwitch() {
  const lang = useLang();
  const t = useCopy();
  return (
    <div className="lang" role="group" aria-label={t.meta.switchLabel}>
      {(["ja", "en"] as const).map((code) => (
        <a
          key={code}
          href={homePath[code]}
          hrefLang={code}
          lang={code}
          aria-current={code === lang ? "true" : undefined}
          onClick={() => rememberLang(code)}
        >
          {code.toUpperCase()}
        </a>
      ))}
    </div>
  );
}

function useNav() {
  const t = useCopy();
  const lang = useLang();
  return [
    { href: "#products", label: t.nav.products },
    { href: "/blog", label: t.nav.journal },
    { href: lang === "en" ? "/en/portfolio" : "/portfolio", label: t.nav.founder },
    { href: "#company", label: t.nav.company },
  ];
}

function Header() {
  const t = useCopy();
  const nav = useNav();
  const [open, setOpen] = useState(false);
  return (
    <header className={`hd${open ? " is-open" : ""}`}>
      <a className="hd-brand" href="#top" aria-label={t.meta.homeLabel}>
        <Mark className="mark" />
        Enludus
      </a>
      <nav className="hd-nav" id="menu" aria-label={t.meta.navLabel}>
        {nav.map(({ href, label }, i) => (
          <a key={href} href={href} style={{ "--i": i } as CSSProperties} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="hd-end">
        <LangSwitch />
        <a className="pill main" href="#contact">
          {t.nav.contact}
        </a>
        <button
          className="burger"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={t.meta.menuLabel}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
        </button>
      </div>
    </header>
  );
}

function Shot({ image, priority = false }: { image: Product["image"]; priority?: boolean }) {
  const [small] = image.widths;
  return (
    <img
      src={`${image.base}-${small}.webp`}
      srcSet={image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(", ")}
      sizes={image.shape === "screen" ? "900px" : "(max-width: 900px) 56vw, 310px"}
      width={small}
      height={Math.round(small * image.ratio)}
      alt={image.alt}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}

/** The phone has two faces. Turning puts the next product on the hidden one and rotates by half a turn. */
function Hero() {
  const t = useCopy();
  const items = t.products.items;
  const [{ turn, faces }, setPhone] = useState({ turn: 0, faces: [0, 0] });
  const index = faces[turn % 2];
  const shown = items[index];
  const show = (i: number) =>
    setPhone((p) => {
      if (p.faces[p.turn % 2] === i) return p;
      const turn = p.turn + 1;
      return { turn, faces: turn % 2 ? [p.faces[0], i] : [i, p.faces[1]] };
    });
  // Fetch the screen as soon as a sticker is about to be pressed, so the back is never blank.
  const warm = ({ image }: Product) => {
    const img = new Image();
    img.sizes = "310px";
    img.srcset = image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(", ");
  };
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1 className={isLatin(t.hero.title) ? "lat" : undefined}>{t.hero.title}</h1>
        <p>{t.hero.lead}</p>
      </div>
      <div className="show" data-stage="">
        <div className="phone" data-origin="">
          <div className="flip" style={{ transform: `rotateY(${turn * 180}deg)` }}>
            {faces.map((f, side) => (
              <div key={side} className={`face is-${items[f].image.shape}`} aria-hidden={side !== turn % 2}>
                {/* The back is empty until the first turn. */}
                {(side === 0 || turn > 0) && <Shot image={items[f].image} priority={turn === 0} />}
              </div>
            ))}
          </div>
        </div>
        {items.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="st show-st"
            style={homeStyle(HERO[p.id].home)}
            aria-label={p.name}
            aria-pressed={i === index}
            onPointerEnter={() => warm(p)}
            onFocus={() => warm(p)}
            onClick={() => show(i)}
          >
            <StickerBody id={HERO[p.id].id} />
          </button>
        ))}
        <div className="show-cap">
          <p aria-live="polite">
            <strong className={isLatin(shown.name) ? "lat" : undefined}>{shown.name}</strong>
            <span>{shown.what}</span>
          </p>
          <BookLink href={t.products.guidePaths[shown.id]} theme={THEME[shown.id]} sticker={HERO[shown.id].id} title={shown.name} label={t.products.guide} />
        </div>
      </div>
    </section>
  );
}

function Products() {
  const t = useCopy();
  const x = t.products.extra;
  const article = x.links.find((l) => l.href.startsWith("/"))!;
  return (
    <section className="sec" id="products" aria-labelledby="h-products">
      <Heading id="h-products">{t.products.label}</Heading>
      {t.products.items.map((p) => {
        const guide = t.products.guidePaths[p.id];
        return (
          <article className="p" id={p.id} key={p.id}>
            <div className="p-art">
              <BookLink href={guide} theme={THEME[p.id]} sticker={HERO[p.id].id} title={p.name} label={t.products.guide} land />
            </div>
            <div className="p-text">
              <h3 className={isLatin(p.name) ? "lat" : undefined}>{p.name}</h3>
              <p className="p-headline">{p.headline}</p>
              <p>{p.body}</p>
            </div>
            <div className="p-side">
              <dl>
                {p.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="p-links">
                {p.links.map((l, i) => (
                  <a key={l.href} className={`pill${i ? "" : " main"}`} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ))}
              </p>
            </div>
          </article>
        );
      })}
      <article className="p" id={x.id}>
        <div className="p-art">
          <BookLink href={article.href} theme="t-blog" sticker="stall" title={x.name} label={article.label} land />
        </div>
        <div className="p-text">
          <p className="p-also">{x.label}</p>
          <h3 className={isLatin(x.name) ? "lat" : undefined}>{x.name}</h3>
          <p className="p-headline">{x.headline}</p>
          <p>{x.body}</p>
        </div>
        <div className="p-side">
          <p className="p-links">
            {x.links.filter((l) => l !== article).map((l) => (
              <a
                key={l.href}
                className="pill main"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label}
              </a>
            ))}
          </p>
        </div>
      </article>
    </section>
  );
}

/** The way into a page is a closed book. Pressing it opens it (public/site/paper.js). */
function BookLink({ href, theme, sticker, title, label, land }: { href: string; theme: string; sticker: StickerId; title: string; label: string; land?: boolean }) {
  return (
    <a className={`bk ${theme}`} href={href}>
      <span className="bk-page" />
      <span className="bk-front">
        <Sticker id={sticker} land={land} />
        <b className={isLatin(title) ? "lat" : undefined}>{title}</b>
        <small>{label}</small>
      </span>
    </a>
  );
}

function Heading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className={isLatin(children) ? "lat" : undefined} data-letters="">
      {children}
    </h2>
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
      <ul className="news" lang={lang === "en" ? "ja" : undefined}>
        {latestPosts.map((p) => (
          <li key={p.slug}>
            <a href={`/blog/${p.slug}`}>
              <time dateTime={p.date}>{p.date.replace(/-/g, ".")}</time>
              <strong>{p.title}</strong>
            </a>
          </li>
        ))}
      </ul>
      <p className="news-all">
        <a className="pill" href="/blog">
          {t.journal.all}
        </a>
        {t.journal.note && <span>{t.journal.note}</span>}
      </p>
    </section>
  );
}

function Company() {
  const t = useCopy();
  const lang = useLang();
  const [, founderRow] = t.company.rows;
  return (
    <section className="sec" id="company" aria-labelledby="h-company">
      <Heading id="h-company">{t.company.label}</Heading>
      <div className="company">
        <span data-piece="0">
          <Mark className="company-mark" on="play" />
        </span>
        <dl>
          {t.company.rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                {v.includes("@") ? <a href={`mailto:${v}`}>{v}</a> : v}
                {k === founderRow[0] && <a href={lang === "en" ? "/en/portfolio" : "/portfolio"}>{t.company.founderLink}</a>}
              </dd>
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

function Footer() {
  const t = useCopy();
  const nav = useNav();
  return (
    <footer className="ft">
      <a className="hd-brand" href="#top">
        <Mark className="mark" />
        Enludus
      </a>
      <nav aria-label={t.meta.footerLabel}>
        {nav.map(({ href, label }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        <a href="/privacy">{t.footer.privacy}</a>
      </nav>
      <span>© 2026 Enludus</span>
    </footer>
  );
}

export default function App({ lang }: { lang: Lang }) {
  useEffect(() => window.Stickers?.mount(), []);
  return (
    <LangContext.Provider value={lang}>
      <StickerDefs ids={[...Object.values(HERO).map((h) => h.id), "stall", ...WAYS]} />
      <Header />
      <main>
        <Hero />
        <Products />
        <Decisions />
        <Journal />
        <Company />
        <Contact />
      </main>
      <Footer />
    </LangContext.Provider>
  );
}
