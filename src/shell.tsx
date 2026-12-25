/** @jsxRuntime automatic */
/** @jsxImportSource react */
// The header and footer of every page: the company top (React), the portfolio and the blog (site/*.ts)
// and the hand-written pages under public/ (site/shell.ts puts them in). The menu and the language
// switch are worked by public/site/shell.js, so they behave the same everywhere.
import type { CSSProperties, ReactNode } from "react";
import { HOME, PORTFOLIO, SHELL, type Lang } from "./i18n";
import { Mark } from "./stickers";

export type Page = "home" | "portfolio" | "blog" | "";

/** The pages that exist in both languages. */
const PAIRS: Partial<Record<Page, Record<Lang, string>>> = { home: HOME, portfolio: PORTFOLIO };

/** A section of the top: an in-page link there, a link to the top from anywhere else. */
const onTop = (lang: Lang, page: Page, section: string) => (page === "home" ? "" : HOME[lang]) + section;

const menu = (lang: Lang, page: Page): { key: Page; href: string; label: string }[] => [
  { key: "", href: onTop(lang, page, "#products"), label: SHELL[lang].products },
  { key: "blog", href: "/blog", label: SHELL[lang].blog },
  { key: "portfolio", href: PORTFOLIO[lang], label: SHELL[lang].portfolio },
  { key: "", href: onTop(lang, page, "#company"), label: SHELL[lang].company },
];

function Brand({ lang, page }: { lang: Lang; page: Page }) {
  return (
    <a className="hd-brand" href={page === "home" ? "#top" : HOME[lang]} aria-label={SHELL[lang].home}>
      <Mark className="mark" />
      Enludus
    </a>
  );
}

export function SiteHeader({ lang, page }: { lang: Lang; page: Page }) {
  const t = SHELL[lang];
  const pair = PAIRS[page];
  return (
    <header className="hd">
      <Brand lang={lang} page={page} />
      <nav className="hd-nav" id="menu" aria-label={t.menuLabel}>
        {menu(lang, page).map(({ key, href, label }, i) => (
          <a key={href} href={href} style={{ "--i": i } as CSSProperties} aria-current={key && key === page ? "page" : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <div className="hd-end">
        {pair && (
          <div className="lang" role="group" aria-label={t.langLabel}>
            {(["ja", "en"] as const).map((code) => (
              <a key={code} href={pair[code]} hrefLang={code} lang={code} aria-current={code === lang ? "true" : undefined} data-lang={code}>
                {code.toUpperCase()}
              </a>
            ))}
          </div>
        )}
        <a className="pill main" href={page === "portfolio" ? "#contact" : onTop(lang, page, "#contact")}>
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
        {menu(lang, page).map(({ href, label }) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        {page === "blog" && <a href="/blog/feed.xml">RSS</a>}
        <a href="/privacy">{t.privacy}</a>
      </nav>
      <span>© 2026 Enludus</span>
    </footer>
  );
}
