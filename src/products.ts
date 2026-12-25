import type { Lang } from "./i18n";
import type { StickerId } from "./sticker-list";

/** One entry per product, for every page that shows it: whether it is a tool or a game, its sticker, the page its book opens and the
    world that page is in (ink.css). The id is also its anchor, on the top and on the portfolio. */
export const PRODUCTS = {
  studyreel: { kind: "use", sticker: "study", guide: "/products/studyreel", theme: "t-study" },
  usefulmap: { kind: "use", sticker: "map", guide: "/products/useful-map", theme: "t-map" },
  career: { kind: "use", sticker: "career", guide: "/products/career", theme: "t-career" },
  logiscore: { kind: "use", sticker: "sound", guide: "/products/logiscore", theme: "t-sound" },
  minesweeper: { kind: "play", sticker: "kana", guide: "/products/gojuon-minesweeper", theme: "t-kana" },
  asobi: { kind: "play", sticker: "stall", guide: "/blog/asobi-yokocho", theme: "t-blog" },
  umeda: { kind: "use", sticker: "underground", guide: "/blog/umeda-underground-map", theme: "t-blog" },
} as const satisfies Record<string, { kind: "use" | "play"; sticker: StickerId; guide: string; theme: string }>;

export type ProductId = keyof typeof PRODUCTS;

/** What is written on the book. The two without a page of their own open their article. */
export const BOOK_LABEL: Record<Lang, { guide: string; post: string }> = {
  ja: { guide: "本をひらく", post: "記事を読む" },
  en: { guide: "Open (Japanese)", post: "Blog post (Japanese)" },
};

/** Three screens per product under public/img/fan. StudyReel has an English set. */
export const fanOf = (id: ProductId, lang: Lang) => (id === "studyreel" && lang === "en" ? "study-en" : PRODUCTS[id].sticker);

/** Everything a product's book needs, apart from the product's name. */
export function bookOf(id: ProductId, lang: Lang) {
  const { sticker, guide, theme } = PRODUCTS[id];
  return { href: guide, theme, sticker, label: BOOK_LABEL[lang][guide.startsWith("/blog/") ? "post" : "guide"] };
}
