/** @jsxRuntime automatic */
/** @jsxImportSource react */
// Blocks that more than one page has. Styles: public/site/ink.css.
import type { ReactNode } from "react";
import { copy, ROUTES, SHELL, type Lang } from "./i18n";
import { breakable, latin } from "./look";
import { bookOf, fanOf, type ProductId } from "./products";
import { BookLink, Shelf } from "./stickers";

export type Link = { label: string; href: string };

const isProduct = ({ href }: Link) => href.startsWith("https:") && !href.startsWith("https://github.com/");
const away = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : undefined);

export function Heading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className={latin(children)} data-letters="">
      {children}
    </h2>
  );
}

/** Who runs Enludus, and the book about them: on the top and on /about. `about`: the book of /about lies beside it. */
export function Facts({ lang, about }: { lang: Lang; about?: boolean }) {
  const { company, facts } = copy[lang];
  const { label, rows } = facts;
  return (
    <section className="sec" id="facts" aria-labelledby="h-facts">
      <Heading id="h-facts">{label}</Heading>
      <div className={about ? "beside is-two" : "beside"}>
        <dl className="facts">
          {rows.map(({ name, value }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value.includes("@") ? <a href={ROUTES.contact[lang]}>{value}</a> : value}</dd>
            </div>
          ))}
        </dl>
        {about && <BookLink href={ROUTES.about[lang]} theme="t-paper" title="Enludus" label={company.more} />}
        <BookLink href={ROUTES.portfolio[lang]} theme="t-card" title="Ibuki Nagase" label={SHELL[lang].portfolio} />
      </div>
    </section>
  );
}

/** A row of buttons. The product itself stands out, rather than its source or an article. */
function Links({ links }: { links: Link[] }) {
  const main = links.find(isProduct);
  return (
    <p className="p-links">
      {[...links].sort((a, b) => Number(b === main) - Number(a === main)).map((l) => (
        <a key={l.href} className={l === main ? "pill main" : "pill"} href={l.href} {...away(l.href)}>
          {l.label}
        </a>
      ))}
    </p>
  );
}

type Row = { id: ProductId; name: string; headline: string; alt: string; links: Link[] };

/** One product: words, its book and three of its screens. `at`: its place in a list whose sides alternate; without one the screens
    stand in a row, whole and sharp, as in a catalogue. */
export function ProductRow({ id, name, headline, alt, links, lang, at, meta, children }: Row & { lang: Lang; at?: number; meta: ReactNode; children?: ReactNode }) {
  const plain = at === undefined;
  const flip = !plain && at % 2 === 1;
  return (
    <article className={`p${plain ? " is-plain" : flip ? " is-flip" : ""}`} id={id}>
      <Shelf fan={fanOf(id, lang)} alt={alt} flip={flip} title={name} {...bookOf(id, lang)} />
      <div className="p-text">
        <h3 className={latin(name)}>{breakable(name)}</h3>
        <p className="p-headline">{headline}</p>
        <p className="p-meta">{meta}</p>
        {children}
        <Links links={links} />
      </div>
    </article>
  );
}

type Entry = { slug: string; title: string; date: string; /** Instead of the date, when it needs more than that. */ label?: string; description?: string };

/** Posts, or the updates of one; `slug` is the path below /blog/. They are in Japanese on every page. */
export function PostList({ posts, lang, tight }: { posts: Entry[]; lang: Lang; /** A long list, one line or two each. */ tight?: boolean }) {
  return (
    <ul className={tight ? "news is-tight" : "news"} lang={lang === "en" ? "ja" : undefined}>
      {posts.map((p) => (
        <li key={p.slug}>
          <a href={`/blog/${p.slug}`}>
            <time dateTime={p.date}>{p.label ?? p.date.replace(/-/g, ".")}</time>
            <strong>{p.title}</strong>
            {p.description && <span>{p.description}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

export type TocItem = { id: string; text: string };

/** Leads back to the contents once they are out of sight (public/site/shell.js). */
export const ToToc = ({ lang }: { lang: Lang }) => (
  <a className="to-toc" href="#toc">
    {SHELL[lang].toc}
  </a>
);

/** Contents of a page that is read from top to bottom: a post, a guide, a policy. It goes first inside
    a `.with-toc`: beside the text it stays in view and shows where the reader is; on a narrow screen it
    lies above the text, folded up if it is long. `children`: links to other pages. */
export function Toc({ items, lang, children }: { items: TocItem[]; lang: Lang; children?: ReactNode }) {
  return (
    <>
      <nav className="toc" id="toc" aria-label={SHELL[lang].toc}>
        <details open={items.length <= 7}>
          <summary>{SHELL[lang].toc}</summary>
          <ol>
            {items.map(({ id, text }) => (
              <li key={id}>
                <a href={`#${id}`}>{text}</a>
              </li>
            ))}
          </ol>
        </details>
        {children}
      </nav>
      <ToToc lang={lang} />
    </>
  );
}

/** Contents of a wide page, which has no room beside it: links near its top and, once those are out of
    sight, index tabs on the right edge. */
export function PageIndex({ items, lang }: { items: TocItem[]; lang: Lang }) {
  const links = items.map(({ id, text }) => (
    <a key={id} href={`#${id}`}>
      {text}
    </a>
  ));
  return (
    <>
      <nav className="index" id="toc" aria-label={SHELL[lang].onPage}>
        {links}
      </nav>
      <nav className="tabs" aria-label={SHELL[lang].toc}>
        {links}
      </nav>
      <ToToc lang={lang} />
    </>
  );
}
