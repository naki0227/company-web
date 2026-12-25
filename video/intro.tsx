/** @jsxRuntime automatic */
/** @jsxImportSource react */
/* eslint react-refresh/only-export-components: off -- filmed once, never hot-reloaded */
// The markup of the self-introduction video. render.mjs turns it into one HTML page and films it;
// all motion is in intro.js, as a function of time.
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOGO, LOGO_BOX } from "../src/logo";
import type { StickerId } from "../src/sticker-list";
import { Sticker, StickerDefs } from "../src/stickers";

const RING: StickerId[] = ["study", "map", "career", "sound", "kana", "stall", "pencil"];
const BOOKS: { id: StickerId; theme: string; name: string; what: string; img: string }[] = [
  { id: "study", theme: "t-study", name: "StudyReel", what: "勉強した時間を、タイムラプスで残す", img: "studyreel-ja-800" },
  { id: "map", theme: "t-map", name: "Useful Map", what: "歩くか、電車か、車かを比べる", img: "usefulmap-800" },
  { id: "career", theme: "t-career", name: "job match", what: "求人を、自分の軸で読む", img: "career-800" },
  { id: "sound", theme: "t-sound", name: "Logiscore", what: "データを、音にして送る", img: "logiscore-phone-800" },
  { id: "kana", theme: "t-kana", name: "五十音\nマインスイーパー", what: "ことば当てゲーム", img: "minesweeper-800" },
];
const letters = (text: string) => [...text].map((c, i) => <i key={i}>{c === " " ? "\u00a0" : c}</i>);

/** A piece of the logo with real thickness. */
function Piece({ k }: { k: keyof typeof LOGO }) {
  return (
    <div className="piece" id={k}>
      <svg className="piece-sh" viewBox={LOGO_BOX}><path d={LOGO[k]} /></svg>
      <div className="piece-bd">
        {[-24, -21, -18, -15, -12, -9, -6, -3, 0].map((z) => (
          <svg key={z} viewBox={LOGO_BOX} className={z ? "side" : "top"} style={{ transform: `translateZ(${z}px)` }}><path d={LOGO[k]} /></svg>
        ))}
      </div>
    </div>
  );
}
const Face = ({ side, theme, children }: { side: "a" | "b"; theme: string; children?: ReactNode }) => <div className={`face ${side} ${theme}`}>{children}</div>;
const Name = ({ i }: { i: number }) => (
  <Face side="b" theme={BOOKS[i].theme}>
    <div className="who"><b>{BOOKS[i].name}</b><span>{BOOKS[i].what}</span></div>
  </Face>
);
const Screen = ({ i }: { i: number }) => (
  <Face side="a" theme={BOOKS[i].theme}>
    <img src={`/img/products/${BOOKS[i].img}.webp`} alt="" />
    <Sticker id={BOOKS[i].id} className="slap" />
  </Face>
);

export default renderToStaticMarkup(
  <>
    <StickerDefs ids={RING} />
    <div id="ring">{RING.map((id) => <Sticker key={id} id={id} className="ring-st" />)}</div>
    <div id="logo"><Piece k="bar" /><Piece k="base" /><Piece k="play" /></div>
    <div id="name"><p>{letters("Ibuki")}</p><p>{letters("Nagase")}</p><span>長瀬 唯楓</span></div>
    <div id="say"><p>{letters("「これ、本当はもっと楽なはず」")}</p><p>{letters("を、アプリにする。")}</p></div>
    <div id="book">
      <div className="leaf" id="back"><div className="face a cover" /></div>
      {BOOKS.map((_, i) => (
        <div className="leaf page" key={i}>
          <Screen i={i} />
          {i < BOOKS.length - 1 ? <Name i={i + 1} /> : <Face side="b" theme="" />}
        </div>
      )).reverse()}
      <div className="leaf" id="front">
        <div className="face a cover">
          <svg viewBox={LOGO_BOX}>{(["bar", "base", "play"] as const).map((k) => <path key={k} id={`c-${k}`} d={LOGO[k]} />)}</svg>
          <b>ENLUDUS</b>
          <span>enludus.com</span>
        </div>
        <Name i={0} />
      </div>
    </div>
  </>,
);
