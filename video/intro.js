/* Every frame is a function of time: seek(t) places everything, nothing is simulated. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, p) => a + (b - a) * p;
  const at = (t, a, d) => clamp((t - a) / d);
  const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2), out = (p) => 1 - (1 - p) ** 4, into = (p) => p ** 3;
  /* A damped spring from 0 to 1, starting at t = 0. */
  const spring = (t, f = 2.2, d = 6) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(2 * Math.PI * f * t));
  const HOT = [240, 140, 79], INK = [35, 35, 35], WHITE = [255, 255, 255];
  const col = (a, b, p) => `rgb(${a.map((x, i) => Math.round(mix(x, b[i], p)))})`;

  const ring = $$("#ring .st"), RX = [-640, 590, 700, -720, -380, 330, 40], RY = [-250, -300, 160, 190, 350, 370, -400], RZ = [-10, 9, -8, 8, 6, -9, 12];
  const END = [[-650, -270], [640, -290], [690, 130], [-700, 120], [-560, 390], [570, 400], [0, 0]];
  const rest = { play: [0.867, 0.47], bar: [0.4, 0.18], base: [0.4, 0.72] };
  ring.forEach((el) => {
    /* Thicker than on the site: these are seen from the side, up close. */
    const bd = el.querySelector(".st-bd"), side = el.querySelector(".st-side");
    [-24, -21, -18, -15, -12].forEach((z) => { const c = side.cloneNode(true); c.style.transform = `translateZ(${z}px)`; bd.prepend(c); });
  });
  function sticker(el, x, y, s, h, rx, ry, rz) {
    el.style.visibility = s > 0.02 ? "" : "hidden";
    el.style.transform = `translate(${x}px, ${y - h * 90}px) scale(${s * (1 + h * 0.25)})`;
    el.querySelector(".st-bd").style.transform = `perspective(1300px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
    const sh = el.querySelector(".st-sh");
    sh.style.transform = `translate(${7 + h * 60}px, ${11 + h * 170}px) rotate(${rz}deg) scaleX(${Math.max(0.12, Math.abs(Math.cos((ry * Math.PI) / 180)))})`;
    sh.style.opacity = 0.17 / (1 + h * 1.6);
  }
  function piece(id, x, y, s, o = {}) {
    const el = $("#" + id), [ox, oy] = rest[id];
    el.style.visibility = o.off ? "hidden" : "";
    el.style.setProperty("--c", o.c || "#232323");
    /* x, y: where the middle of the piece goes, from the middle of the logo. */
    el.style.transform = `translate(${x - (ox - 0.5) * 620}px, ${y - (oy - 0.5) * 578}px) scale(${s * (o.sx || 1)}, ${s * (o.sy || 1)})`;
    el.querySelector(".piece-bd").style.transform = `perspective(1500px) rotateX(${o.rx || 0}deg) rotateY(${o.ry || 0}deg) rotateZ(${o.rz || 0}deg)`;
    const h = o.h || 0;
    el.querySelector(".piece-sh").style.transform = `translate(${10 + h * 10}px, ${16 + h * 60}px)`;
    el.querySelector(".piece-sh").style.opacity = 0.17 / (1 + h);
  }
  const home = (id) => [(rest[id][0] - 0.5) * 620, (rest[id][1] - 0.5) * 578];
  function drop(els, t, start, step, orangeFor) {
    els.forEach((el, i) => {
      const u = t - start - i * step, p = spring(u, 1.7, 7);
      el.style.opacity = clamp(u / 0.08);
      el.style.transform = `translateY(${(1 - p) * -170}px) rotate(${(1 - p) * (i % 2 ? 16 : -16)}deg)`;
      el.style.color = col(HOT, INK, clamp((u - orangeFor) / 0.35));
    });
  }

  /* Right edge and middle of every letter in the two lines, measured before anything moves. */
  const lines = $$("#say p").map((p) => [...p.children].map((c) => { const r = c.getBoundingClientRect(); return [r.right, r.top + r.height / 2 + 4]; }));

  /* When each thing happens, in seconds. */
  const T = { burst: 1.25, back: 2.75, logo: 3.25, name: 4.45, say: 6.95, book: 9.75, open: 10.35, flips: [12.15, 13.55, 14.8, 15.95], shut: 17.25, end: 18.3, total: 20.6 };
  window.DURATION = T.total;
  const spread = [T.open + 0.45, ...T.flips.map((x) => x + 0.4)];

  window.seek = function (t) {
    /* ---- the triangle, the stickers, the logo ---- */
    const intro = t < T.say + 0.6;
    $("#logo").style.visibility = $("#ring").style.visibility = "";
    let lx = 960, ly = 540, ls = 1;
    const aside = inOut(at(t, T.name - 0.25, 0.7));
    lx = mix(960, 530, aside); ls = mix(1, 0.98, aside);
    const leave = into(at(t, T.say - 0.45, 0.5));
    lx -= leave * 1500; $("#name").style.transform = `translateX(${-leave * 1900}px)`;
    $("#logo").style.transform = `translate(${lx}px, ${ly}px) scale(${ls})`;
    $("#logo").style.visibility = intro ? "" : "hidden";
    $("#name").style.visibility = t > T.name && intro ? "" : "hidden";

    /* The fall: two bounces, flattened a little at each landing. */
    let y, sq = 0;
    const g = 5200, h1 = 900, t1 = Math.sqrt((2 * h1) / g), v2 = 0.42 * g * t1, d2 = (2 * v2) / g, v3 = 0.4 * v2, d3 = (2 * v3) / g;
    if (t < t1) y = -h1 + (g * t * t) / 2;
    else if (t < t1 + d2) { const u = t - t1; y = -(v2 * u - (g * u * u) / 2); }
    else if (t < t1 + d2 + d3) { const u = t - t1 - d2; y = -(v3 * u - (g * u * u) / 2); }
    else y = 0;
    [[t1, 0.3], [t1 + d2, 0.15], [t1 + d2 + d3, 0.06]].forEach(([w, a]) => { const u = t - w; if (u > 0) sq += a * Math.exp(-13 * u) * Math.cos(24 * u); });
    const wind = at(t, T.burst - 0.22, 0.22), pop = t - T.burst, suck = at(t, T.back, 0.5);
    const hot = clamp(at(t, T.burst - 0.2, 0.18)) * (1 - at(t, T.logo + 1.0, 0.4));
    const fly = inOut(at(t, T.logo - 0.05, 0.62)), [px, py] = home("play");
    let s = 1.75 - 0.3 * Math.sin(wind * Math.PI * 0.5) * (pop <= 0 ? 1 : 0) + (pop > 0 ? (spring(pop, 3, 7) - 1) * -0.12 * Math.exp(-pop) : 0);
    if (pop > 0) s = 1.45 + 0.3 * spring(pop, 2.6, 6);
    s += 0.18 * Math.sin(Math.PI * at(t, T.back + 0.35, 0.3));
    piece("play", mix(0, px, fly), mix(y, py, fly) - Math.sin(fly * Math.PI) * 170, mix(s, 1, fly), {
      c: col(INK, HOT, hot), sy: 1 - sq, sx: 1 + sq * 0.7, h: Math.min(3, -Math.min(0, y) / 260) + Math.sin(fly * Math.PI) * 1.4,
      ry: t < t1 ? (1 - t / t1) * -200 : pop > 0 && t < T.logo ? 360 * out(clamp(pop / 1.1)) : fly * 360, rz: Math.sin(fly * Math.PI) * -18,
      rx: pop > 0 && t < T.logo ? Math.sin(pop * 3) * 10 : 0,
    });
    [["base", 0.42, -1], ["bar", 0.6, 1]].forEach(([id, w, dir]) => {
      const u = t - T.logo - w, p = spring(u, 1.5, 7), [hx, hy] = home(id);
      piece(id, hx - (1 - p) * 900, hy + (1 - p) * 190 * dir, 1, { off: u <= 0, c: col(HOT, INK, at(u, 0.45, 0.4)), rz: (1 - p) * -14 * dir, ry: (1 - p) * -50, h: Math.abs(1 - p) });
    });
    /* The whole mark gives when the last piece lands. */
    const bump = t - T.logo - 0.78; if (bump > 0) $("#logo").style.transform += ` scale(${1 + 0.05 * Math.exp(-7 * bump) * Math.sin(20 * bump)})`;

    /* ---- stickers: out of the triangle, back into it, and around the book at the end ---- */
    ring.forEach((el, i) => {
      if (t < T.end - 0.2) {
        const u = t - T.burst - i * 0.045, p = u > 0 ? spring(u, 0.95, 4.6) : 0, k = into(clamp(suck * 1.25 - i * 0.03)), side = RX[i] < 0 ? -1 : 1;
        const e = Math.exp(-3.1 * Math.max(0, u)), bob = Math.sin(t * 2 + i) * 6 * clamp(u - 0.6);
        sticker(el, 960 + RX[i] * p * (1 - k), 540 + (RY[i] * p + bob) * (1 - k), u > 0 ? clamp(0.1 + p * 0.95) * (1 - k * 0.95) : 0,
          clamp(e * 1.3) + k, (i % 2 ? 1 : -1) * 320 * e + k * 160, side * 520 * e + k * side * 200, RZ[i] - side * 90 * e);
        if (t > T.back + 0.6) el.style.visibility = "hidden";
      } else {
        const u = t - T.end - i * 0.09, p = out(clamp(u / 0.42)), hit = u - 0.42, [ex, ey] = END[i];
        const wob = hit > 0 ? Math.exp(-7 * hit) * Math.sin(26 * hit) : 0, away = 1 - p;
        sticker(el, 960 + ex * (1 + away * 0.9), 540 + ey * (1 + away * 0.9), i < 6 && u > 0 ? 1.05 : 0, away * 1.6, away * 260 + wob * 16, away * -300 + wob * 10, RZ[i] + away * 120);
      }
    });

    drop($$("#name i"), t, T.name, 0.055, 0.3);
    const jp = $("#name span"), q = out(at(t, T.name + 0.95, 0.4)); jp.style.opacity = q; jp.style.transform = `translateX(${(1 - q) * 40}px)`;

    /* ---- what it is for ---- */
    const say = $("#say"), gone = into(at(t, T.book - 0.35, 0.45));
    say.style.visibility = t > T.say && t < T.book + 0.15 ? "" : "hidden";
    say.style.transform = `translateY(${gone * -900}px)`;
    drop($$("#say p:first-child i"), t, T.say, 0.07, 0.5);
    drop($$("#say p:last-child i"), t, T.say + 0.88, 0.07, 0.4);
    /* The four letters of "wakuwaku" cannot sit still. */
    $$("#say p:first-child i").slice(0, 4).forEach((el, i) => {
      const u = t - T.say - 0.85 - i * 0.09;
      if (u > 0) el.style.transform = `translateY(${-46 * Math.abs(Math.sin(u * 7.2)) * Math.exp(-0.35 * u)}px) rotate(${7 * Math.sin(u * 7.2) * (i % 2 ? 1 : -1)}deg)`;
    });

    /* ---- the book ---- */
    const book = $("#book"), come = spring(t - T.book, 1.15, 5.6), shut = inOut(at(t, T.shut, 0.95)), open = inOut(at(t, T.open, 0.8));
    book.style.visibility = t > T.book ? "" : "hidden";
    const spread_ = open * (1 - shut), hold = at(t, T.end, 2.2);
    const bx = mix(-340, 0, spread_), by = (1 - come) * 1150;
    book.style.transform = `translate(${bx}px, ${by}px) scale(${mix(0.86, 1, spread_) + hold * 0.02}) rotate(${(1 - come) * 14 + (1 - spread_) * -3 * (1 - clamp(shut * 1.2))}deg)`;
    book.style.filter = "drop-shadow(18px 34px 34px rgba(0,0,0,.24))";
    const pages = $$(".leaf.page").reverse(), n = pages.length;
    const turn = (el, a, right, left) => {
      /* In order on the right until it has turned half way, then in the opposite order on the left. */
      el.style.zIndex = a < 0.5 ? right : left;
      el.style.transform = `rotateY(${-180 * a}deg)`;
    };
    turn($("#front"), open * (1 - inOut(at(t, T.shut + 0.25, 0.75))), 40, 1);
    turn($("#back"), 0, 0, 0);
    pages.forEach((el, i) => {
      const go = i < n - 1 ? inOut(at(t, T.flips[i], 0.72)) : 0;
      const ret = i < n - 1 ? inOut(at(t, T.shut + (n - 2 - i) * 0.09, 0.5)) : 0;
      turn(el, go * (1 - ret), 20 - i, 21 + i);
      const u = t - spread[i], img = el.querySelector("img"), st = el.querySelector(".slap");
      const rise = spring(u, 1.3, 7);
      img.style.transform = `translateY(${(1 - rise) * 260}px) rotate(${(1 - rise) * 7}deg)`; img.style.opacity = clamp(u / 0.06);
      const v = u - 0.28, p = out(clamp(v / 0.3)), hit = v - 0.3, wob = hit > 0 ? Math.exp(-8 * hit) * Math.sin(28 * hit) : 0;
      sticker(st, 0, 0, v > 0 ? 1 : 0, (1 - p) * 2, (1 - p) * 200 + wob * 18, (1 - p) * -240, -8 + (1 - p) * 90);
    });
    $$(".who").forEach((el) => {
      const face = el.parentElement, i = ["t-study", "t-map", "t-career", "t-sound", "t-kana"].findIndex((c) => face.classList.contains(c));
      const p = out(at(t, spread[i] - 0.05, 0.45)); el.style.opacity = p; el.style.transform = `translate(${(1 - p) * -60}px, -50%)`;
    });
    /* ---- the triangle leads the sentence in, then jumps into the logo on the cover ---- */
    const jump = inOut(at(t, T.book + 0.12, 0.55));
    if (t > T.say - 0.05 && jump < 1) {
      /* Just ahead of the letter that is landing: every letter takes 0.07 s. */
      const lead = (l, from) => {
        const u = Math.max(0, (t - from) / 0.07 + 1.2), i = Math.min(l.length - 1, Math.floor(u));
        return [mix(i ? l[i - 1][0] : l[0][0] - 206, l[i][0], clamp(u - i)) + 84, l[i][1]];
      };
      const A = lead(lines[0], T.say), B = lead(lines[1], T.say + 0.88), hop = inOut(at(t, T.say + 0.5, 0.36));
      const to = $("#c-play").getBoundingClientRect(), up = Math.sin(hop * Math.PI), over = Math.sin(jump * Math.PI);
      const x = mix(mix(A[0], B[0], hop), to.left + to.width * 0.47, jump), y = mix(mix(A[1], B[1], hop) - up * 130, to.top + to.height / 2, jump) - over * 260;
      $("#logo").style.visibility = "";
      $("#logo").style.transform = "none";
      $("#logo").style.zIndex = 5;
      piece("play", x, y, mix(0.8 * out(at(t, T.say - 0.05, 0.3)), to.width / (0.278 * 620), jump), { c: col(HOT, WHITE, at(jump, 0.8, 0.2)), rz: up * 60, ry: jump * 360, h: over * 2 + up });
      $("#bar").style.visibility = $("#base").style.visibility = "hidden";
    } else if (t > T.say) $("#logo").style.visibility = $("#play").style.visibility = "hidden";
    $("#c-play").style.opacity = t > T.book && jump < 1 ? 0 : 1;

    /* The triangle has the last word. */
    const z = t - T.end - 0.75, on = clamp(z / 0.15);
    const c = $("#c-play"); c.style.fill = col(WHITE, HOT, on);
    c.style.transformBox = "fill-box"; c.style.transformOrigin = "40% 50%"; c.style.transform = `scale(${1 + (z > 0 ? 0.35 * Math.exp(-4.5 * z) * Math.sin(16 * z) : 0)})`;
  };
})();
