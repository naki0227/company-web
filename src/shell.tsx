/** @jsxRuntime automatic */
/** @jsxImportSource react */
// The header and footer of every page: the company top (React), the portfolio and the blog (site/*.ts)
// and the hand-written pages under public/ (site/shell.ts puts them in). The menu and the language
// switch are worked by public/site/shell.js, so they behave the same everywhere.
import type { CSSProperties, ReactNode } from "react";
import { ROUTES, SHELL, type Lang } from "./i18n";
import { Social } from "./social";
import { Mark } from "./stickers";

export type Page = keyof typeof ROUTES | "blog" | "";
/** `inside`: the page lies below the one named, as a post does below the blog. */
type Where = { lang: Lang; page: Page; inside?: boolean };

const menu = (lang: Lang) => [
  { key: "products", href: ROUTES.products[lang] },
  { key: "blog", href: "/blog" },
  { key: "portfolio", href: ROUTES.portfolio[lang] },
  { key: "about", href: ROUTES.about[lang] },
  { key: "quick", href: ROUTES.quick[lang] },
] as const;

/** Pages of both languages that lie below one in the menu. */
const PARENT: Partial<Record<Page, Page>> = { works: "portfolio", experience: "portfolio", learning: "portfolio" };

/** "page" on the page itself, "true" on the section it belongs to. */
const current = (key: Page, { page, inside }: Where) => (key !== (PARENT[page] ?? page) ? undefined : inside || PARENT[page] ? "true" : "page");

function Brand({ lang, page }: { lang: Lang; page: Page }) {
  return (
    <a className="hd-brand" href={page === "home" ? "#top" : ROUTES.home[lang]} aria-label={SHELL[lang].home}>
      <Mark className="mark" />
      Enludus
    </a>
  );
}

export function SiteHeader(where: Where) {
  const { lang, page, inside } = where;
  const t = SHELL[lang];
  const pair = !inside && page in ROUTES ? ROUTES[page as keyof typeof ROUTES] : undefined;
  return (
    <header className="hd">
      <Brand lang={lang} page={page} />
      <nav className="hd-nav" id="menu" aria-label={t.menuLabel}>
        {menu(lang).map(({ key, href }, i) => (
          <a key={key} href={href} style={{ "--i": i } as CSSProperties} aria-current={current(key, where)}>
            {t[key]}
          </a>
        ))}
        <Social at={menu(lang).length} />
      </nav>
      <div className="hd-end">
        {pair && (
          <div className="lang" role="group" aria-label={t.langLabel}>
            {(["ja", "en"] as const).map((code) => (
              <a key={code} href={pair[code]} hrefLang={code} lang={code} aria-current={code === lang ? "true" : undefined}>
                {code.toUpperCase()}
              </a>
            ))}
          </div>
        )}
        <a className="pill main" href={ROUTES.contact[lang]} aria-current={current("contact", where)}>
          {t.contact}
        </a>
        <button className="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label={t.menu} data-burger="">
          <span />
        </button>
      </div>
    </header>
  );
}

/** `children`: links that only this page needs, such as an app's own terms. */
export function SiteFooter({ lang, page, children }: { lang: Lang; page: Page; children?: ReactNode }) {
  const t = SHELL[lang];
  return (
    <footer className="ft">
      <Brand lang={lang} page={page} />
      <nav aria-label={t.footerLabel}>
        {children}
        {menu(lang).map(({ key, href }) => (
          <a key={key} href={href}>
            {t[key]}
          </a>
        ))}
        <a href={ROUTES.contact[lang]}>{t.contact}</a>
        {page === "blog" && <a href="/blog/feed.xml">RSS</a>}
        <a href="/privacy">{t.privacy}</a>
        {/* Shown by public/site/analytics.js, where there is something to set. */}
        <button type="button" hidden data-analytics="" aria-controls="consent" aria-expanded="false">
          {t.analytics}
        </button>
      </nav>
      <span>© 2026 Enludus</span>
      <p className="ft-affiliate">{lang === "ja" ? "Amazonのアソシエイトとして、Enludusは適格販売により収入を得ています。" : "As an Amazon Associate, Enludus earns from qualifying purchases."}</p>
    </footer>
  );
}
