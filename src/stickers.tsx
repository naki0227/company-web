/** @jsxRuntime automatic */
/** @jsxImportSource react */
// The site's shared look: the business-card logo and the products as die-cut stickers.
// Used by the company top (React) and, rendered to strings, by the static pages in site/.
// Styles: public/site/ink.css. Motion: public/site/stickers.js.
import type { CSSProperties } from "react";
import { LOGO, LOGO_BOX } from "./logo";
import { STICKERS, type StickerId } from "./sticker-list";

/** Each drawing once in ink and once as a fat white silhouette, for <use>. Put it once, first in <body>. */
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
              <g className={kind}>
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
