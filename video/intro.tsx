/** @jsxRuntime automatic */
/** @jsxImportSource react */
/* eslint react-refresh/only-export-components: off -- filmed once, never hot-reloaded */
// The markup of the self-introduction video: one book, from its cover to its last page. render.mjs
// turns it into one HTML page and films it; all motion is in intro.js, as a function of time.
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PRODUCTS, type ProductId } from "../src/products";
import { Mark, Sticker, StickerDefs } from "../src/stickers";

const BOOKS: { id: ProductId; name: string; what: string }[] = [
  { id: "studyreel", name: "StudyReel", what: "勉強した時間を、\nタイムラプスで残す" },
  { id: "usefulmap", name: "Useful Map", what: "歩くか、電車か、車かを比べる" },
  { id: "career", name: "job match", what: "求人を、自分の軸で読む" },
  { id: "logiscore", name: "Logiscore", what: "データを、音にして送る" },
  { id: "minesweeper", name: "五十音\nマインスイーパー", what: "ことば当てゲーム" },
];
/** Around the shut book at the end. */
const RING = [...BOOKS.map((b) => PRODUCTS[b.id].sticker), PRODUCTS.asobi.sticker];
const letters = (text: string) => [...text].map((c, i) => <i key={i}>{c}</i>);

/** A leaf of the book: `a` is seen while it lies on the right, `b` once it is turned. */
const Leaf = ({ id, a, b }: { id?: string; a: ReactNode; b: ReactNode }) => (
  <div className="leaf" id={id}>
    {a}
    {b}
  </div>
);
const Face = ({ side, className = "", children }: { side: "a" | "b"; className?: string; children?: ReactNode }) => <div className={`face ${side} ${className}`}>{children}</div>;
const Name = ({ i }: { i: number }) => (
  <Face side="b" className={PRODUCTS[BOOKS[i].id].theme}>
    <div className="who">
      <b>{BOOKS[i].name}</b>
      <span>{BOOKS[i].what}</span>
    </div>
  </Face>
);
const screens = (names: string[]) => names.map((n) => <img key={n} src={`/img/fan/${n}-600.webp`} alt="" />);

export default renderToStaticMarkup(
  <>
    <StickerDefs ids={RING} />
    <div id="book">
      <div id="peek">{screens(["kana-2", "study-2", "stall-2"])}</div>
      <Leaf id="back" a={<Face side="a" className="cover" />} b={null} />
      <Leaf
        a={
          <Face side="a" className="cover">
            <Mark className="cover-mark" />
            <b>ENLUDUS</b>
          </Face>
        }
        b={<Face side="b" className="board"><div className="page"><Mark className="page-mark" /></div></Face>}
      />
      <Leaf
        a={
          <Face side="a">
            <div className="name">
              <p>{letters("Ibuki")}</p>
              <p>{letters("Nagase")}</p>
              <span>長瀬 唯楓</span>
            </div>
          </Face>
        }
        b={<Face side="b"><p className="say">{letters("ワクワクを")}</p></Face>}
      />
      <Leaf a={<Face side="a"><p className="say">{letters("つくる。")}</p></Face>} b={<Name i={0} />} />
      {BOOKS.map((p, i) => (
        <Leaf key={p.id} a={<Face side="a" className={PRODUCTS[p.id].theme} />} b={i < BOOKS.length - 1 ? <Name i={i + 1} /> : <Face side="b" />} />
      ))}
      {/* What stands up out of the right page */}
      {BOOKS.map((p) => (
        <div className="pop" key={p.id}>
          {screens([1, 3, 2].map((n) => `${PRODUCTS[p.id].sticker}-${n}`))}
          <Sticker id={PRODUCTS[p.id].sticker} />
        </div>
      ))}
    </div>
    <div id="ring">{RING.map((id) => <Sticker key={id} id={id} />)}</div>
    <p id="url">enludus.com</p>
  </>,
);
