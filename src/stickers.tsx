/** @jsxRuntime automatic */
/** @jsxImportSource react */
// The site's shared look: the business-card logo and the products as puffy stickers, each in its own colour.
// Used by the company top (React) and, rendered to strings, by the static pages in site/.
// Styles: public/site/ink.css. Motion: public/site/stickers.js.
import type { CSSProperties, ReactNode } from "react";
import { LOGO, LOGO_BOX } from "./logo";
import { latin } from "./look";
import { STICKERS, TINTS, type StickerId } from "./sticker-list";

/** Each drawing once in ink and once as the body it lies on, for <use>. Put it once, first in <body>. */
export function StickerDefs({ ids }: { ids: StickerId[] }) {
  return (
    <svg className="defs" aria-hidden="true">
      <defs>
        <filter id="puff" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b" />
          <feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="16" lightingColor="#fff" result="l">
            <feDistantLight azimuth="235" elevation="48" />
          </feSpecularLighting>
          <feComposite in="l" in2="SourceAlpha" operator="in" result="c" />
          <feComposite in="SourceGraphic" in2="c" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0" />
        </filter>
        {ids.map((id) => {
          const Drawing = STICKERS[id];
          return (["ink", "cut"] as const).map((kind) => (
            <symbol key={kind + id} id={`${kind}-${id}`} viewBox="0 0 96 96" overflow="visible">
              <g className={kind} style={{ "--st": TINTS[id] } as CSSProperties}>
                <Drawing />
              </g>
            </symbol>
          ));
        })}
      </defs>
    </svg>
  );
}

const LAYERS = [-9, -6, -3, 0];

/** A shadow on the page, a few stacked silhouettes for thickness, the drawing on top. Goes inside a `.st`. */
export function StickerBody({ id }: { id: StickerId }) {
  return (
    <>
      <span className="st-sh">
        <svg viewBox="0 0 96 96">
          <use href={`#cut-${id}`} />
        </svg>
      </span>
      <span className="st-bd">
        {LAYERS.map((z) => (
          <svg key={z} className={z ? "st-side" : "st-top"} viewBox="0 0 96 96" style={{ transform: `translateZ(${z}px)` }}>
            <use href={`#cut-${id}`} />
          </svg>
        ))}
        <svg className="st-ink" viewBox="0 0 96 96">
          <use href={`#ink-${id}`} />
        </svg>
      </span>
    </>
  );
}

/** A decorative sticker. `land`: it flies in and slaps down the first time it is seen. */
export function Sticker({ id, className = "", land = false, style }: { id: StickerId; className?: string; land?: boolean; style?: CSSProperties }) {
  return (
    <span className={`st ${className}`} aria-hidden="true" style={style} data-land={land ? "" : undefined}>
      <StickerBody id={id} />
    </span>
  );
}

/** The mark in its three pieces. `on` inks one piece and leaves the others pale. */
export function Mark({ className, on }: { className: string; on?: keyof typeof LOGO }) {
  return (
    <svg className={className} viewBox={LOGO_BOX} aria-hidden="true">
      {(["bar", "base", "play"] as const).map((k) => (
        <path key={k} className={`lg-${k}${on === k ? " on" : ""}`} d={LOGO[k]} />
      ))}
    </svg>
  );
}

type Book = { href: string; theme: string; title: string; label: string; sticker?: StickerId; land?: boolean };

/** The way into a page is a closed book. Pressing it opens it (public/site/paper.js). Without a sticker the cover carries the mark. */
export function BookLink({ href, theme, sticker, title, label, land }: Book) {
  return (
    <a className={`bk ${theme}`} href={href}>
      <span className="bk-page" />
      <span className="bk-front">
        {sticker ? <Sticker id={sticker} land={land} /> : <Mark className="bk-mark" />}
        <b className={latin(title)}>{title}</b>
        <small>{label}</small>
      </span>
      <span className="bk-hit" />
    </a>
  );
}

/** One screen of a fan. `at` is its place: -1 left, 0 front, 1 right. Pictures: public/img/fan, 5 : 9, three per product. */
export function FanScreen({ base, at, alt = "", eager, onClick }: { base: string; at: number; alt?: string; eager?: boolean; onClick?: () => void }) {
  return (
    <span className={`fan-i${Math.abs(at) > 1 ? " is-off" : ""}`} style={{ "--o": at } as CSSProperties} onClick={onClick}>
      <img src={`/img/fan/${base}-600.webp`} srcSet={`/img/fan/${base}-300.webp 300w, /img/fan/${base}-600.webp 600w`} sizes="(max-width: 900px) 36vw, 260px" width="600" height="1080" alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
    </span>
  );
}

/** The screens of a fan, and the haze over their lower edge. */
export function Fan({ children }: { children: ReactNode }) {
  return (
    <div className="fan">
      {children}
      <span className="fan-veil" />
    </div>
  );
}

/** A book with three of the product's screens fanned out beside it; they come out of it when it is first seen (stickers.js). */
export function Shelf({ fan, alt, flip, ...book }: Book & { /** A product's three screens, or three screens by name. */ fan: string | readonly [string, string, string]; alt: string; flip?: boolean }) {
  return (
    <div className={`sh${flip ? " is-flip" : ""}`}>
      <Fan>
        {[-1, 0, 1].map((at) => (
          <FanScreen key={at} base={typeof fan === "string" ? `${fan}-${at + 2}` : fan[at + 1]} at={at} alt={at ? "" : alt} />
        ))}
      </Fan>
      <BookLink {...book} land />
    </div>
  );
}

/** The business card, as a mail link. */
export function BusinessCard({ email, stickers }: { email: string; stickers: StickerId[] }) {
  return (
    <div className="card-wrap" data-card="">
      <a className="card" href={`mailto:${email}`}>
        <Mark className="card-mark" />
        <span className="card-word">ENLUDUS</span>
        <span className="card-mail">{email}</span>
      </a>
      {stickers.map((id, i) => (
        <Sticker key={id} id={id} className={`card-st card-st-${i}`} land />
      ))}
    </div>
  );
}
