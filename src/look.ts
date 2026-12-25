import type { CSSProperties } from "react";

/** The latin face is for text that has nothing else in it. */
export const latin = (text: string) => (/^[\x20-\x7e]+$/.test(text) ? "lat" : undefined);

/** Where a product's name may break. */
export const breakable = (name: string) => name.replace("五十音", "五十音\u200b").replace("！", "！\u200b");

/** A sticker's home on a stage, "x% y% size tilt" and "x% y% size" for a phone. Goes on a `.st-home`. */
export const homeStyle = (home: string) => {
  const [x, y, s, r, mx, my, ms] = home.split(" ");
  return { "--x": x, "--y": y, "--s": s, "--r": r, "--mx": mx, "--my": my, "--ms": ms } as CSSProperties;
};
