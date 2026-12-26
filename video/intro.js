/* Every frame is a function of time: seek(t) places everything, nothing is simulated. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, p) => a + (b - a) * p;
  const at = (t, a, d) => clamp((t - a) / d);
  const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), out = (p) => 1 - (1 - p) ** 4, into = (p) => p ** 3;
  /* A damped spring from 0 to 1, starting at t = 0. */
  const spring = (t, f = 2.2, d = 6) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t));
  const INK = [35, 35, 35], WHITE = [255, 255, 255];
  /* The accents of the five products, in the order of the pages (ink.css). */
  const HOTS = [[91, 141, 187], [90, 156, 76], [53, 168, 232], [139, 128, 216], [47, 134, 173]];
  const col = (a, b, p) => `rgb(${a.map((x, i) => Math.round(mix(x, b[i], p)))})`;

  /* When each thing happens, in seconds. `turns[i]` turns leaf i; leaf 0 is the cover. */
  const T = { turns: [1.75, 4.75, 7.35, 9.55, 11.45, 13.35, 15.25], turn: 0.78, shut: 17.35, end: 18.45, total: 21.6 };
  window.DURATION = T.total;
  /* The product pages lie open from here. */
  const spread = T.turns.slice(2).map((x) => x + 0.5);

  const back = $("#back"), leaves = $$(".leaf").filter((el) => el !== back), pops = $$(".pop"), ring = $$("#ring .st"), whos = $$(".who");
  const RX = [-640, 640, 690, -700, -560, 570], RY = [-270, -290, 110, 110, 370, 380], RZ = [-10, 9, 8, -8, 7, -8];

  /* A sticker swells up where it lies, wobbling like jelly: wide while it is low, tall while it is high. */
  function swell(el, u, x, y, turn, gone = 0) {
    const s = spring(u, 2.1, 6.2) * (1 - gone), j = u > 0 ? Math.exp(-5.5 * u) * Math.sin(2 * Math.PI * 2.1 * u) * 0.22 : 0;
    el.style.visibility = s > 0.02 ? "" : "hidden";
    el.style.transform = `translate(${x}px, ${y}px) scale(${s * (1 + j)}, ${s * (1 - j)})`;
    el.querySelector(".st-bd").style.transform = `rotate(${turn}deg)`;
    el.querySelector(".st-sh").style.transform = `translate(9px, 15px) rotate(${turn}deg)`;
  }
  /* Letters pop up from their line, each in a product's colour, and turn to ink. */
  function rise(els, t, start, step) {
    els.forEach((el, i) => {
      const u = t - start - i * step, p = spring(u, 1.9, 7);
      el.style.opacity = clamp(u / 0.06);
      el.style.transformOrigin = "50% 90%";
      el.style.transform = `translateY(${(1 - p) * 60}px) scale(${mix(0.3, 1, p)})`;
      el.style.color = col(HOTS[i % 5], INK, at(u, 0.75, 0.4));
    });
  }

  window.seek = function (t) {
    const first = inOut(at(t, T.turns[0], 1)), shut = inOut(at(t, T.shut, 1)), open = first * (1 - shut);

    /* ---- the book falls, lands, and lies open in the middle ---- */
    const book = $("#book"), g = 5200, h1 = 1150, t1 = Math.sqrt((2 * h1) / g), v2 = 0.3 * g * t1, d2 = (2 * v2) / g;
    let y = 0, squash = 0;
    if (t < t1) y = -h1 + (g * t * t) / 2;
    else if (t < t1 + d2) { const u = t - t1; y = -(v2 * u - (g * u * u) / 2); }
    [[t1, 0.07], [t1 + d2, 0.03]].forEach(([w, a]) => { const u = t - w; if (u > 0) squash += a * Math.exp(-13 * u) * Math.cos(26 * u); });
    const tilt = (1 - open) * -3 + (t < t1 ? (1 - t / t1) * -16 : 0), breathe = 0.012 * Math.sin((t - 2) * 0.9) * open;
    const low = mix(-70, 0, open); /* shut, it lies in the middle of the picture */
    book.style.transform = `translate(${mix(-400, 0, open)}px, ${y + low}px) scale(${mix(0.86, 1, open) * (1 + squash * 0.6) + breathe}, ${mix(0.86, 1, open) * (1 - squash) + breathe}) rotate(${tilt}deg)`;

    /* ---- the leaves, in order on the right, and the other way round once turned ---- */
    back.style.zIndex = 0;
    leaves.forEach((el, i) => {
      const n = T.turns.length;
      const go = i < n ? inOut(at(t, T.turns[i], i ? T.turn : 1)) : 0;
      const ret = i < n ? inOut(at(t, T.shut + (n - 1 - i) * 0.055, 0.62)) : 0, a = go * (1 - ret);
      el.style.zIndex = a < 0.5 ? 40 - i : 41 + i;
      el.style.transform = `rotateY(${-180 * a}deg)`;
    });
    /* The board under the left pages comes with the cover. */
    book.style.filter = "drop-shadow(16px 30px 30px rgba(0,0,0,.2))";

    /* ---- first spread: the name, and screens looking out over the top ---- */
    rise($$(".name i"), t, T.turns[0] + 0.55, 0.05);
    const jp = $(".name span"), q = out(at(t, T.turns[0] + 1.35, 0.4)); jp.style.opacity = q; jp.style.transform = `translateX(${(1 - q) * 30}px)`;
    $$("#peek img").forEach((el, i) => {
      const o = i - 1, p = spring(t - T.turns[0] - 1.05 - i * 0.09, 1.3, 6.5) - into(at(t, T.turns[1] - 0.35 + i * 0.04, 0.3));
      el.style.transform = `translate(${o * 280}px, ${(1 - p) * 330 + o * o * 34}px) rotate(${o * 7}deg)`;
      el.style.visibility = p > 0.01 ? "" : "hidden";
    });

    /* ---- second spread: what it is for. The letters of "wakuwaku" cannot sit still ---- */
    const [waku, make] = $$(".say").map((el) => [...el.children]);
    rise(waku, t, T.turns[1] + 0.6, 0.075);
    waku.slice(0, 4).forEach((el, i) => {
      const u = t - T.turns[1] - 1.25 - i * 0.09;
      if (u > 0) el.style.transform = `translateY(${-34 * Math.abs(Math.sin(u * 7)) * Math.exp(-0.3 * u)}px) rotate(${7 * Math.sin(u * 7) * (i % 2 ? 1 : -1)}deg)`;
    });
    rise(make, t, T.turns[1] + 1.1, 0.075);

    /* ---- a product to a spread: its name on the left, its screens stand up from the right page ---- */
    pops.forEach((el, i) => {
      const from = spread[i], till = (T.turns[i + 3] ?? T.shut) - 0.2, gone = into(at(t, till, 0.24)), imgs = [...el.querySelectorAll("img")];
      el.style.visibility = t > from && t < till + 0.26 ? "" : "hidden";
      imgs.forEach((img, k) => {
        const o = [-1, 1, 0][k], u = t - from - [0.12, 0.18, 0][k], p = spring(u, 1.35, 6.4) * (1 - gone), fan = clamp(p);
        /* Out of the paper: flat on the page first, upright at the end. */
        img.style.transform = `perspective(1600px) translate(${o * 168 * p}px, ${(1 - p) * 210 + Math.abs(o) * 30}px) rotate(${o * 10 * p}deg) rotateX(${(1 - fan) * 78}deg) scale(${mix(0.55, 1, p) * (o ? 0.93 : 1)})`;
        img.style.opacity = clamp(u / 0.05) * (1 - at(gone, 0.7, 0.3));
      });
      const st = el.querySelector(".st");
      swell(st, t - from - 0.4, 0, 0, -9, gone);
      st.style.visibility = t > from + 0.4 && t < till + 0.2 ? "" : "hidden";
    });
    whos.forEach((el, i) => {
      const p = out(at(t, spread[i] - 0.12, 0.5)); el.style.opacity = p; el.style.transform = `translateX(${(1 - p) * -50}px)`;
    });

    /* ---- shut again: the stickers swell up around it, and the triangle takes their colours ---- */
    ring.forEach((el, i) => {
      const u = t - T.end - i * 0.11, bob = Math.sin(t * 2.1 + i * 1.3) * 5 * clamp(u - 0.6);
      swell(el, u, 960 + RX[i], 540 + RY[i] - 20 + bob, RZ[i]);
    });
    const url = $("#url"), w = spring(t - T.end - 0.75, 1.6, 7); url.style.opacity = clamp((t - T.end - 0.75) / 0.1); url.style.transform = `translateY(${(1 - w) * 40}px)`;
    const z = t - T.end - 0.5, k = Math.max(0, z / 0.42), play = $(".cover-mark .lg-play");
    play.style.fill = z < 0 ? "#fff" : col(k < 1 ? WHITE : HOTS[Math.floor(k - 1) % 5], HOTS[Math.floor(k) % 5], clamp((k % 1) * 2.2));
    play.style.transformBox = "fill-box"; play.style.transformOrigin = "40% 50%"; play.style.transform = `scale(${1 + (z > 0 ? 0.3 * Math.exp(-4.5 * z) * Math.sin(16 * z) : 0)})`;
  };
})();
