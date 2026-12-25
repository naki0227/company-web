/** @jsxRuntime automatic */
/** @jsxImportSource react */
// Blocks that the company top and the portfolio both have. Styles: public/site/ink.css.
import type { ReactNode } from "react";
import type { Lang } from "./i18n";
import { latin } from "./look";
import { bookOf, fanOf, type ProductId } from "./products";
import { Shelf } from "./stickers";

export type Link = { label: string; href: string };

/** Where a name may break. */
const breakable = (name: string) => name.replace("五十音", "五十音\u200b");
const isProduct = ({ href }: Link) => href.startsWith("https:") && !href.startsWith("https://github.com/");
const away = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : undefined);

export function Heading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className={latin(children)} data-letters="">
      {children}
    </h2>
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

/** One product: its book and three screens on one side, words on the other. `at`: its place in the list; the sides alternate. */
export function ProductRow({ id, name, headline, alt, links, lang, at, meta, children }: Row & { lang: Lang; at: number; meta: ReactNode; children?: ReactNode }) {
  const flip = at % 2 === 1;
  return (
    <article className={`p${flip ? " is-flip" : ""}`} id={id}>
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

/** Newest posts. They are in Japanese on every page. */
export function PostList({ posts, lang }: { posts: { slug: string; title: string; date: string; description?: string }[]; lang: Lang }) {
  return (
    <ul className="news" lang={lang === "en" ? "ja" : undefined}>
      {posts.map((p) => (
        <li key={p.slug}>
          <a href={`/blog/${p.slug}`}>
            <time dateTime={p.date}>{p.date.replace(/-/g, ".")}</time>
            <strong>{p.title}</strong>
            {p.description && <span>{p.description}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
