import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderAsync } from "@resvg/resvg-js";
import satori from "satori";
import sharp from "sharp";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOGO, LOGO_BOX } from "../src/logo";
import { STICKERS, TINTS, type StickerId } from "../src/sticker-list";

// Open Graph images (1200×630), one per page and per post, drawn at build time: the page's own
// ground and ink (ink.css), its title, and beside it the product's screens or a sticker. Fonts are fetched from Google Fonts as TrueType,
// with the Japanese face subset to just the characters the cards use.

export type Card = {
  /** Output path, e.g. "og/blog/site-renewal.png". */
  file: string;
  /** One line under the title. */
  kicker: string;
  title: string;
  /** "name" is the portfolio card: an open book with the logo and the name; "title" is a wrapped headline. */
  variant?: "name" | "title";
  /** The page's world in ink.css, e.g. "t-study". White without one. */
  theme?: string;
  /** Three screens under public/img/fan. */
  fan?: readonly string[];
  /** Lies on the screens, or alone in their place. */
  sticker?: StickerId;
};

const W = 1200;
const H = 630;
const GROUND = "#fcfcfc";
const INK = "#232323";

type Rgb = [number, number, number];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
/** What `color-mix(in srgb, a share%, b)` is in the browser: the drawing library has no such thing. */
const mix = (a: string, share: number, b: string) => `#${rgb(a).map((x, i) => Math.round((x * share + rgb(b)[i] * (100 - share)) / 100).toString(16).padStart(2, "0")).join("")}`;

/** Ground and ink of a world, read from the stylesheet the pages use. */
function world(css: string, theme?: string) {
  const [, ground, ink] = (theme && new RegExp(`\\.${theme} \\{ --bg: (#\\w{6}); --ink: (#\\w{6});`).exec(css)) || [];
  if (theme && !ground) throw new Error(`no colours for ${theme} in ink.css`);
  return { ground: ground ?? GROUND, ink: ink ?? INK };
}

/** A sticker as the site draws it (ink.css, StickerBody), with the colours worked out. */
function sticker(css: string, id: StickerId, x: number, y: number, size: number, turn: number) {
  const st = TINTS[id];
  const value = (name: string) => {
    const [, share, other] = new RegExp(`--${name}: color-mix\\(in srgb, var\\(--st\\) (\\d+)%, (#\\w+)\\)`).exec(css) ?? [];
    if (!share) throw new Error(`ink.css: how is --${name} mixed?`);
    return mix(st, Number(share), other.length === 4 ? "#ffffff" : other);
  };
  const paint: Record<string, string> = { ink: value("ink"), in: value("in"), deep: value("deep"), lat: "Montserrat", jp: "Noto Sans JP" };
  const rules = [...css.matchAll(/^\.ink [^{]+\{[^}]+\}/gm)].map((m) => m[0].replace(/var\(--(\w+)\)/g, (_, k: string) => paint[k]).replace(/font: (\d+) (\d+px) ([^;]+);/g, "font-weight: $1; font-size: $2; font-family: $3;").replace(/\.ink /g, `.ink-${id} `)).join(""); // a style is the whole picture's: each sticker keeps to its own
  const width = /stroke-width: (\d+);/.exec(css.slice(css.indexOf(".cut *")))![1];
  const drawing = renderToStaticMarkup(createElement(STICKERS[id])).replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const body = (fill: string, more = "") => `<g ${more}><g class="body" style="color:${fill}">${drawing}</g></g>`;
  return `<style>${rules} .body * { fill: currentColor; stroke: currentColor; stroke-width: ${width}; stroke-linecap: round; stroke-linejoin: round; } .body text { display: none; }</style>
<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size / 96}) translate(-48 -48)">
${body("#000", 'transform="translate(5 8)" opacity=".2" filter="url(#soft)"')}${body(mix(st, 74, "#000000"), 'transform="translate(1.6 2.4)"')}${body(st, 'filter="url(#puff)"')}<g class="ink-${id}" filter="url(#puff)">${drawing}</g></g>`;
}

const FILTERS = `<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="puff" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="16" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="l" in2="SourceAlpha" operator="in" result="c"/><feComposite in="SourceGraphic" in2="c" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0"/></filter>
<filter id="cast" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="16"/></filter>`;

const shots = new Map<string, Promise<string>>();
/** A screen as a PNG: the drawing library reads no WebP. */
const shot = (root: string, base: string) => {
  if (!shots.has(base)) shots.set(base, sharp(join(root, `public/img/fan/${base}-600.webp`)).resize(420).png().toBuffer().then((b) => `data:image/png;base64,${b.toString("base64")}`));
  return shots.get(base)!;
};

/** The pages of the open book on the portfolio card. */
const BOOK = { x: 140, y: 184, w: 920, h: 372 };

/** The portfolio's own opening: a black book, open, with screens looking out over the top. */
async function book(root: string, css: string, card: Card) {
  const { x, y, w, h: tall } = BOOK;
  const [left, front, right] = await Promise.all(card.fan!.map((base) => shot(root, base)));
  const sw = 176;
  const sh = (sw * 9) / 5;
  const screen = (href: string, o: number) =>
    `<g transform="translate(${600 + o * 196} ${o ? 62 : 38}) rotate(${o * 7})"><rect x="${-sw / 2 + 5}" y="8" width="${sw}" height="${sh}" rx="22" opacity=".16" filter="url(#cast)"/><g transform="translate(${-sw / 2} 0)"><rect x="-1" y="-1" width="${sw + 2}" height="${sh + 2}" rx="23" opacity=".1"/><image width="${sw}" height="${sh}" href="${href}" clip-path="url(#round)"/></g></g>`;
  const lie: [StickerId, number, number, number][] = [["study", 128, 168, -10], ["map", 1080, 172, 9], ["sound", 104, 410, -8], ["kana", 1110, 446, 8]];
  const logo = Object.values(LOGO).map((d) => `<path d="${d}"/>`).join("");
  const [, , bw, bh] = LOGO_BOX.split(" ").map(Number);
  const scale = 262 / bw;
  return `<defs><clipPath id="round"><rect width="${sw}" height="${sh}" rx="22"/></clipPath><linearGradient id="gutter"><stop offset="0" stop-opacity="0"/><stop offset=".5" stop-opacity=".17"/><stop offset="1" stop-opacity="0"/></linearGradient></defs>
${screen(left, -1)}${screen(right, 1)}${screen(front, 0)}
<rect x="${x}" y="${y + 18}" width="${w + 12}" height="${tall + 8}" rx="12" opacity=".3" filter="url(#cast)"/><rect x="${x - 11}" y="${y - 11}" width="${w + 22}" height="${tall + 22}" rx="12" fill="#141414"/><rect x="${x}" y="${y}" width="${w}" height="${tall}" rx="6" fill="#fff"/><rect x="${x + w / 2 - 64}" y="${y}" width="128" height="${tall}" fill="url(#gutter)"/>
<g transform="translate(${x + w / 4 + 6 - (bw * scale) / 2} ${y + tall / 2 - (bh * scale) / 2}) scale(${scale})"><g transform="translate(5 8)" opacity=".2" filter="url(#soft)">${logo}</g><g fill="#1c1c1c" filter="url(#puff)">${logo}</g></g>
${lie.map(([id, sx, sy, turn]) => sticker(css, id, sx, sy, 118, turn)).join("")}`;
}

/** What lies beside the title: three screens fanned out and melting into the ground, and a sticker. */
async function art(root: string, css: string, card: Card, ground: string) {
  if (card.variant === "name") return book(root, css, card);
  if (!card.fan) return card.sticker ? sticker(css, card.sticker, 982, 300, 270, 9) : "";
  const w = 262;
  const h = (w * 9) / 5;
  const cx = 915;
  const y = 74;
  const [left, front, right] = await Promise.all(card.fan.map((base) => shot(root, base)));
  const screen = (href: string, o: number) =>
    `<g transform="rotate(${o * 13} ${cx} ${y + h * 1.95})"><rect x="${cx - w / 2 + 6}" y="${y + 14}" width="${w}" height="${h}" rx="${w / 8}" opacity=".2" filter="url(#cast)"/><g transform="translate(${cx - w / 2} ${y})"><rect x="-1" y="-1" width="${w + 2}" height="${h + 2}" rx="${w / 8}" opacity=".1"/><image width="${w}" height="${h}" href="${href}" clip-path="url(#round)"/></g></g>`;
  return `<defs><clipPath id="round"><rect width="${w}" height="${h}" rx="${w / 8}"/></clipPath><linearGradient id="veil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground}" stop-opacity="0"/><stop offset=".8" stop-color="${ground}"/></linearGradient></defs>
${screen(left, -1)}${screen(right, 1)}${screen(front, 0)}<rect x="560" y="360" width="640" height="270" fill="url(#veil)"/>${card.sticker ? sticker(css, card.sticker, 742, 452, 150, -9) : ""}`;
}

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
  const chars = [...new Set(cards.map((c) => c.title + c.kicker).join("") + "…あ1")].join("");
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
function phrases(text: string): string[] {
  /* A zero-width space is a break of one's own. */
  if (text.includes("\u200b")) return text.split("\u200b").flatMap(phrases);
  const out: string[] = [];
  for (const { segment } of new Intl.Segmenter("ja", { granularity: "word" }).segment(text)) {
    const tail = /^[\p{Script=Hiragana}\p{P}ー\s]+$/u.test(segment);
    const before = out[out.length - 1] ?? "";
    /* ころがれ！タマ|ヘビ and 7 |日 stay together too. */
    const whole = (/[\p{Script=Katakana}ー]$/u.test(before) && /^\p{Script=Katakana}/u.test(segment)) || (/\d\s*$/.test(before) && /^[^\x20-\x7e]/.test(segment));
    if ((tail || whole) && out.length) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out;
}

const mark = (width: number, ink = INK): Node => ({
  type: "svg",
  props: { width, height: (width * 302) / 324, viewBox: LOGO_BOX, children: Object.values(LOGO).map((d) => ({ type: "path", props: { d, fill: ink } })) },
});

/** The words of the portfolio card, on the right page of its book. */
function nameCard(card: Card): Node {
  const { x, y, w, h: tall } = BOOK;
  return h("div", { width: W, height: H, display: "flex", color: INK }, [
    h("div", { position: "absolute", left: x + w / 2, top: y, width: w / 2, height: tall, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }, [
      h("div", { display: "flex", flexDirection: "column" }, [
        h("div", { display: "flex", flexDirection: "column", fontFamily: "Montserrat", fontWeight: 800, fontSize: 98, lineHeight: 0.95, letterSpacing: -4 }, card.title.split(" ").map((x) => h("div", { display: "flex" }, x))),
        h("div", { display: "flex", marginTop: 28, marginLeft: 6, fontFamily: "Noto Sans JP", fontWeight: 700, fontSize: 32 }, card.kicker),
      ]),
    ]),
  ]);
}

/** The title keeps to the left of the picture; the lower left corner stays empty, X writes there. */
function tree(card: Card, ink: string): Node {
  if (card.variant === "name") return nameCard(card);
  const latin = /^[\x20-\x7e]+$/.test(card.title);
  const room = card.fan ? 505 : card.sticker ? 730 : 1056;
  /* The longest phrase has to fit on a line, and the whole in four. */
  const width = (text: string) => [...text].reduce((n, c) => n + (/[\x20-\x7e]/.test(c) ? 0.62 : 1), 0);
  const parts = phrases(card.title);
  const size = Math.min(card.fan ? 84 : 104, room / Math.max(...parts.map((p) => width(p.trimEnd()))), Math.max(46, (room * 2.4) / width(card.title)));
  return h("div", { width: W, height: H, display: "flex", flexDirection: "column", padding: "56px 72px", color: ink }, [
    h("div", { display: "flex", alignItems: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 36, letterSpacing: -1 }, [mark(62, ink), h("div", { display: "flex", marginLeft: 20 }, "Enludus")]),
    h("div", { display: "flex", flexDirection: "column", justifyContent: "center", flexGrow: 1, width: room, paddingBottom: 48 }, [
      h("div", { display: "flex", flexWrap: "wrap", fontFamily: latin ? "Montserrat" : "Noto Sans JP, Montserrat", fontWeight: latin ? 800 : 700, fontSize: size, lineHeight: latin ? 1.08 : 1.36, letterSpacing: latin ? size * -0.03 : 0 }, parts.map((p) => h("span", { whiteSpace: "pre" }, p))),
      card.kicker && h("div", { display: "flex", flexWrap: "wrap", marginTop: 22, fontFamily: "Noto Sans JP, Montserrat", fontWeight: 700, fontSize: 28, lineHeight: 1.6, opacity: 0.86 }, phrases(card.kicker).map((p) => h("span", { whiteSpace: "pre" }, p))),
    ].filter(Boolean)),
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
  const css = readFileSync(join(root, "public/site/ink.css"), "utf8");
  /* The words are drawn as outlines by satori; only the stickers' own letters need the font files. */
  const dir = mkdtempSync(join(tmpdir(), "og-"));
  const fontFiles = loaded.map((_, i) => join(dir, `${i}.ttf`));
  loaded.forEach((f, i) => writeFileSync(fontFiles[i], Buffer.from(f.data)));
  try {
    const drawn = cards.map(async (card): Promise<[string, Uint8Array]> => {
      const { ground, ink } = world(css, card.theme);
      const words = await satori(tree(card, ink) as never, { width: W, height: H, fonts: loaded });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>${FILTERS}</defs><rect width="${W}" height="${H}" fill="${ground}"/>${await art(root, css, card, ground)}${words}</svg>`;
      const png = (await renderAsync(svg, { font: { fontFiles, loadSystemFonts: false } })).asPng();
      return [card.file, await sharp(png).png({ palette: true, quality: 92 }).toBuffer()];
    });
    for (const [file, png] of await Promise.all(drawn)) out.set(file, png);
  } finally {
    rmSync(dir, { recursive: true });
  }
  return out;
}
