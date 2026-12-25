/* /portfolio and /en/portfolio. No dependencies. Everything that moves is one kind of spring, so a press
   in the middle of a throw carries on from the current position and speed. The loop sleeps
   when all springs are at rest. With reduced motion or Save-Data nothing moves: the stickers
   simply sit where they land. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);
  var stage = document.querySelector("[data-stage]");
  var play = document.querySelector("[data-play]");
  if (still || !stage || !play) return; /* the button stays disabled, as in the HTML */
  play.disabled = false;
  document.documentElement.classList.add("js");

  /* stiffness = (2π / seconds)², damping = 4π(1 − bounce) / seconds */
  function spring(x, seconds, bounce) {
    var w = (2 * Math.PI) / seconds;
    return { x: x, v: 0, to: x, k: w * w, c: 2 * w * (1 - bounce) };
  }
  var rad = Math.PI / 180;
  var all = []; /* every spring */
  function make(x, s, b) { var o = spring(x, s, b); all.push(o); return o; }

  function Sticker(el) {
    var r = parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0;
    return {
      el: el, sh: el.querySelector(".st-sh"), bd: el.querySelector(".st-bd"), rest: r,
      x: make(0, 0.62, 0.22), y: make(0, 0.62, 0.22), h: make(0, 0.6, 0.12), s: make(1, 0.5, 0.2),
      rx: make(0, 0.8, 0.3), ry: make(0, 0.8, 0.3), rz: make(r, 0.8, 0.25), busy: 0
    };
  }
  var onStage = [].map.call(stage.querySelectorAll(".st"), Sticker);
  var onWorks = [].map.call(document.querySelectorAll(".w-st"), Sticker);
  var stickers = onStage.concat(onWorks);
  var tri = { a: make(0, 0.35, 0.1), x: make(0, 0.35, 0.1), y: make(0, 0.35, 0.1), s: make(1, 0.3, 0.35) };
  var cardWrap = document.querySelector("[data-card]");
  var card = cardWrap && { el: cardWrap.firstElementChild, rx: make(0, 0.5, 0), ry: make(0, 0.5, 0) };

  function draw() {
    stickers.forEach(function (o) {
      var h = Math.max(0, o.h.x);
      o.el.style.transform = "translate(" + o.x.x.toFixed(2) + "px," + o.y.x.toFixed(2) + "px)";
      o.el.style.zIndex = h > 0.12 ? 3 : "";
      o.el.classList.toggle("is-fly", o.s.x < 0.97 || Math.abs(o.rx.x) > 24 || Math.abs(o.ry.x) > 36);
      o.bd.style.transform = "perspective(900px) translateZ(" + (h * 150).toFixed(1) + "px) rotateX(" + o.rx.x.toFixed(2) + "deg) rotateY(" + o.ry.x.toFixed(2) + "deg) rotate(" + o.rz.x.toFixed(2) + "deg) scale(" + Math.max(0.01, o.s.x).toFixed(3) + ")";
      /* the higher it flies, the further away and the fainter its shadow */
      o.sh.style.transform = "translate(" + (6 + h * 60).toFixed(1) + "px," + (10 + h * 120).toFixed(1) + "px) scale(" + (Math.max(0.12, Math.abs(Math.cos(o.ry.x * rad))) * o.s.x).toFixed(3) + "," + (Math.max(0.12, Math.abs(Math.cos(o.rx.x * rad))) * o.s.x).toFixed(3) + ") rotate(" + o.rz.x.toFixed(2) + "deg)";
      o.sh.style.opacity = (0.17 / (1 + h * 1.2)).toFixed(3);
    });
    play.style.transform = "translate(" + tri.x.x.toFixed(2) + "px," + tri.y.x.toFixed(2) + "px) rotate(" + tri.a.x.toFixed(2) + "deg) scale(" + tri.s.x.toFixed(3) + ")";
    if (card) card.el.style.transform = "rotateX(" + card.rx.x.toFixed(2) + "deg) rotateY(" + card.ry.x.toFixed(2) + "deg)";
  }

  var raf = 0, last = 0;
  function tick(now) {
    var dt = Math.min(0.034, (now - last) / 1000 || 0.016), n = Math.ceil(dt * 240), d = dt / n, moving = false;
    last = now;
    all.forEach(function (s) {
      for (var i = 0; i < n; i++) { s.v += (s.k * (s.to - s.x) - s.c * s.v) * d; s.x += s.v * d; }
      if (Math.abs(s.to - s.x) < 0.004 && Math.abs(s.v) < 0.02) { s.x = s.to; s.v = 0; } else moving = true;
    });
    draw();
    raf = moving ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  /* From a sticker's home to the triangle. */
  function toPlay(o) {
    var p = play.getBoundingClientRect(), e = stage.getBoundingClientRect();
    return [p.left + p.width / 2 - e.left - (o.el.offsetLeft + o.el.offsetWidth / 2), p.top + p.height / 2 - e.top - (o.el.offsetTop + o.el.offsetHeight / 2)];
  }
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function throwOut(o, i) {
    var d = toPlay(o), side = d[0] > 0 ? -1 : 1;
    o.busy = 0;
    o.x.x = d[0]; o.y.x = d[1]; o.s.x = 0.08; o.h.x = 0.1; o.h.v = 7;
    o.x.v = o.y.v = o.s.v = 0;
    o.x.to = o.y.to = o.h.to = o.rx.to = o.ry.to = 0; o.s.to = 1; o.rz.to = o.rest;
    o.rx.x = (i % 2 ? 1 : -1) * (150 + i * 22); o.ry.x = side * (260 - i * 14); o.rz.x = o.rest - side * 60;
    o.el.style.visibility = "";
  }
  function burst() {
    play.classList.add("is-hot");
    tri.s.v = 7;
    onStage.forEach(function (o, i) { later(function () { throwOut(o, i); wake(); }, i * 45); });
    later(function () { play.classList.remove("is-hot"); }, 1100);
    wake();
  }
  play.addEventListener("click", function () {
    timers.forEach(clearTimeout); timers = [];
    play.classList.add("is-hot");
    tri.s.v = -6;
    onStage.forEach(function (o) {
      var d = toPlay(o);
      o.busy = 1; o.x.to = d[0]; o.y.to = d[1]; o.s.to = 0.08; o.h.to = 0.25;
    });
    later(burst, 330);
    wake();
  });

  /* The triangle looks at the pointer; stickers near it lean towards it. */
  function look(px, py) {
    var r = play.parentElement.getBoundingClientRect();
    if (r.bottom > 0) {
      var dx = px - (r.left + r.width * 0.87), dy = py - (r.top + r.height * 0.47), len = Math.hypot(dx, dy) || 1, near = Math.min(1, len / 160);
      tri.x.to = (dx / len) * (dx < 0 ? 4 : 9) * near;
      tri.y.to = (dy / len) * 9 * near;
      tri.a.to = Math.max(-14, Math.min(14, Math.atan2(dy, Math.abs(dx)) / rad)) * near; /* behind it, it only tips up or down: the mark never faces backwards */
    }
    stickers.forEach(function (o) {
      if (o.busy) return;
      var b = o.el.getBoundingClientRect();
      if (b.bottom < -50 || b.top > innerHeight + 50) return;
      var x = (px - b.left - b.width / 2) / b.width, y = (py - b.top - b.height / 2) / b.height, d = Math.hypot(x, y), g = Math.max(0, 1 - d / 1.7);
      o.ry.to = x * 34 * g; o.rx.to = -y * 34 * g; o.h.to = d < 0.6 ? 0.22 : 0;
    });
    if (card) {
      var c = cardWrap.getBoundingClientRect();
      if (c.top < innerHeight && c.bottom > 0) {
        card.ry.to = Math.max(-1, Math.min(1, (px - c.left - c.width / 2) / c.width)) * 16;
        card.rx.to = -Math.max(-1, Math.min(1, (py - c.top - c.height / 2) / c.height)) * 14;
      }
    }
    wake();
  }
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var asked = 0, at;
    addEventListener("pointermove", function (e) {
      at = [e.clientX, e.clientY];
      if (!asked) asked = requestAnimationFrame(function () { asked = 0; look(at[0], at[1]); });
    }, { passive: true });
  }
  /* The keyboard gets the same lift. */
  onStage.forEach(function (o) {
    o.el.addEventListener("focus", function () { if (o.el.matches(":focus-visible")) { o.h.to = 0.22; o.rx.to = 12; wake(); } });
    o.el.addEventListener("blur", function () { o.h.to = 0; o.rx.to = 0; wake(); });
  });

  /* First throw, once the mark is in place — unless the page opened further down. */
  if (scrollY < innerHeight / 2) {
    onStage.forEach(function (o) { o.el.style.visibility = "hidden"; });
    later(burst, 420);
  }
})();
