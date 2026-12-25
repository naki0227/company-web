import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import { LOGO, LOGO_BOX } from "../src/logo";

// Open Graph images (1200×630), one per page and per post, drawn at build time: ink on white
// with the business-card logo, like the site. Fonts are fetched from Google Fonts as TrueType,
// with the Japanese face subset to just the characters the cards use.

export type Card = {
  /** Output path, e.g. "og/blog/site-renewal.png". */
  file: string;
  kicker: string;
  title: string;
  /** "name" is the portfolio card: the logo and the name; "title" is a wrapped headline. */
  variant?: "name" | "title";
};

const W = 1200;
const H = 630;
const GROUND = "#fcfcfc";
const INK = "#232323";

type Font = { name: string; data: ArrayBuffer; weight: 700 | 800; style: "normal" };

async function ttf(family: string, weight: number, text?: string) {
  const query = `family=${family.replace(/ /g, "+")}:wght@${weight}${text ? `&text=${encodeURIComponent(text)}` : ""}`;
  // Without a browser user agent, Google Fonts answers with TrueType, which satori reads.
  const css = await (await fetch(`https://fonts.googleapis.com/css2?${query}`)).text();
  const url = /src: url\(([^)]+)\) format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
  if (!url) throw new Error(`no TrueType source for ${family} ${weight}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`font download failed (${res.status}) for ${family}`);
  return res.arrayBuffer();
}

async function fonts(cards: Card[]): Promise<Font[]> {
  const chars = [...new Set(cards.map((c) => c.title + c.kicker).join("") + "長瀬 唯楓enludus.com")].join("");
  const [latin, japanese] = await Promise.all([ttf("Montserrat", 800), ttf("Noto Sans JP", 700, chars)]);
  return [
    { name: "Montserrat", data: latin, weight: 800, style: "normal" },
    { name: "Noto Sans JP", data: japanese, weight: 700, style: "normal" },
  ];
}

// satori takes React-element-shaped objects; building them by hand keeps React out of the build.
type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

/**
 * Splits a Japanese headline into phrases (word + trailing kana/punctuation), so the
 * card wraps between phrases instead of in the middle of a word like ポー|トフォリオ.
 */
function phrases(text: string) {
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {
    const tail = /^[\p{Script=Hiragana}\p{P}ー\s]+$/u.test(segment);
    if (tail && out.length) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out;
}

const mark = (width: number): Node => ({
  type: "svg",
  props: { width, height: (width * 302) / 324, viewBox: LOGO_BOX, children: Object.values(LOGO).map((d) => ({ type: "path", props: { d, fill: INK } })) },
});

/** The portfolio card: the business-card logo beside the name. */
function nameCard(card: Card): Node {
  return h("div", { width: W, height: H, display: "flex", alignItems: "center", justifyContent: "center", background: GROUND, color: INK }, [
    mark(350),
    h("div", { display: "flex", flexDirection: "column", marginLeft: 64 }, [
      h("div", { display: "flex", flexDirection: "column", fontFamily: "Montserrat", fontWeight: 800, fontSize: 142, lineHeight: 0.95, letterSpacing: -5 }, card.title.split(" ").map((x) => h("div", { display: "flex" }, x))),
      h("div", { display: "flex", alignItems: "center", marginTop: 34, fontSize: 32 }, [
        h("div", { display: "flex", fontFamily: "Noto Sans JP", fontWeight: 700 }, "長瀬 唯楓"),
        h("div", { display: "flex", marginLeft: 28, fontFamily: "Montserrat", fontWeight: 800, fontSize: 28 }, "enludus.com"),
      ]),
    ]),
  ]);
}

function tree(card: Card): Node {
  if (card.variant === "name") return nameCard(card);
  const latin = /^[\x20-\x7e]+$/.test(card.title);
  const size = card.title.length > 44 ? 52 : card.title.length > 26 ? 60 : card.title.length > 12 ? 78 : 118;
  return h("div", { width: W, height: H, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "62px 76px 58px", background: GROUND, color: INK }, [
    h("div", { display: "flex", fontFamily: "Montserrat, Noto Sans JP", fontWeight: latin ? 800 : 700, fontSize: 26 }, card.kicker),
    h(
      "div",
      { display: "flex", flexWrap: "wrap", maxWidth: 1040, fontFamily: latin ? "Montserrat" : "Noto Sans JP, Montserrat", fontWeight: latin ? 800 : 700, fontSize: latin ? 92 : size, lineHeight: latin ? 1.05 : 1.42, letterSpacing: latin ? -3 : 0 },
      phrases(card.title).map((p) => h("span", { whiteSpace: "pre" }, p)),
    ),
    h("div", { display: "flex", alignItems: "center", justifyContent: "space-between" }, [
      h("div", { display: "flex", alignItems: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, letterSpacing: -1 }, [mark(74), h("div", { display: "flex", marginLeft: 24 }, "Enludus")]),
      h("div", { display: "flex", fontFamily: "Montserrat", fontWeight: 800, fontSize: 26 }, "enludus.com"),
    ]),
  ]);
}

/**
 * Renders every card. When the fonts cannot be fetched (offline build), each card falls
 * back to a copy of site/og-fallback.png so no page points at a missing image.
 */
export async function renderCards(root: string, cards: Card[], warn: (m: string) => void) {
  const out = new Map<string, Uint8Array>();
  let loaded: Font[];
  try {
    loaded = await fonts(cards);
  } catch (error) {
    warn(`OG images: fonts unavailable (${String(error)}); using site/og-fallback.png`);
    const fallback = readFileSync(join(root, "site/og-fallback.png"));
    for (const card of cards) out.set(card.file, fallback);
    return out;
  }
  for (const card of cards) {
    const svg = await satori(tree(card) as never, { width: W, height: H, fonts: loaded });
    out.set(card.file, new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng());
  }
  return out;
}
