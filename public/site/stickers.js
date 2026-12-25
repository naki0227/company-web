/* Motion shared by the company top, the portfolio and the blog. No dependencies.
   Everything physical is one kind of spring, so an interruption carries on from the current
   position and speed; the loop sleeps when all springs rest. Each section has its own move,
   and every one of them plays once:
     [data-letters]  a heading's letters drop in, orange, and turn to ink
     .st[data-land]  a sticker flies in and slaps down; what is under it gives a little
     .sh             a product's screens come out of its book and open into a fan
     [data-piece]    one piece of the logo slides into the others
     [data-card]     the business card swings round and lands
     [data-stage]    a hero: the stickers are thrown out of [data-play] (the logo's triangle, which
                     throws them again when pressed) or [data-origin] (the book in front of the fan)
   With reduced motion or Save-Data nothing here runs and everything is already in place.
   Static pages mount by themselves; the company top calls Stickers.mount() after React. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);
  var rad = Math.PI / 180;
  var springs = [], stickers = [], boards = [];
  var stage, play, origin, tri, raf = 0, last = 0, mounted = false, timers = [];

  /* stiffness = (2π / seconds)², damping = 4π(1 − bounce) / seconds */
  function make(x, seconds, bounce) {
    var w = (2 * Math.PI) / seconds, o = { x: x, v: 0, to: x, k: w * w, c: 2 * w * (1 - bounce) };
    springs.push(o);
    return o;
  }
  function clamp(x, a) { return Math.max(-a, Math.min(a, x)); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function Sticker(el) {
    var r = parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0;
    var o = {
      el: el, sh: el.querySelector(".st-sh"), bd: el.querySelector(".st-bd"), rest: r,
      x: make(0, 0.62, 0.22), y: make(0, 0.62, 0.22), h: make(0, 0.6, 0.12), s: make(1, 0.5, 0.2),
      rx: make(0, 0.8, 0.3), ry: make(0, 0.8, 0.3), rz: make(r, 0.8, 0.25), busy: 0, falling: null
    };
    stickers.push(o);
    return o;
  }
  /* Something flat that leans: a product screen or the business card. */
  function Board(el, max) {
    var b = { el: el, max: max, rx: make(0, 0.5, 0.1), ry: make(0, 0.5, 0.1), y: make(0, 0.7, 0.2), s: make(1, 0.4, 0.35), busy: 0 };
    boards.push(b);
    return b;
  }

  function draw() {
    stickers.forEach(function (o) {
      var h = Math.max(0, o.h.x);
      if (o.falling && h < 0.06) { o.falling.s.v = -0.5; o.falling = null; } /* touches down: the board gives */
      o.el.style.transform = "translate(" + o.x.x.toFixed(2) + "px," + o.y.x.toFixed(2) + "px)";
      o.el.style.zIndex = h > 0.12 ? 3 : "";
      o.el.classList.toggle("is-fly", o.s.x < 0.97 || Math.abs(o.rx.x) > 24 || Math.abs(o.ry.x) > 36);
      o.bd.style.transform = "perspective(900px) translateZ(" + (h * 150).toFixed(1) + "px) rotateX(" + o.rx.x.toFixed(2) + "deg) rotateY(" + o.ry.x.toFixed(2) + "deg) rotate(" + o.rz.x.toFixed(2) + "deg) scale(" + Math.max(0.01, o.s.x).toFixed(3) + ")";
      /* the higher it flies, the further away and the fainter its shadow */
      o.sh.style.transform = "translate(" + (6 + h * 60).toFixed(1) + "px," + (10 + h * 120).toFixed(1) + "px) scale(" + (Math.max(0.12, Math.abs(Math.cos(o.ry.x * rad))) * o.s.x).toFixed(3) + "," + (Math.max(0.12, Math.abs(Math.cos(o.rx.x * rad))) * o.s.x).toFixed(3) + ") rotate(" + o.rz.x.toFixed(2) + "deg)";
      o.sh.style.opacity = (0.17 / (1 + h * 1.2)).toFixed(3);
    });
    if (tri) play.style.transform = "translate(" + tri.x.x.toFixed(2) + "px," + tri.y.x.toFixed(2) + "px) rotate(" + tri.a.x.toFixed(2) + "deg) scale(" + tri.s.x.toFixed(3) + ")";
    boards.forEach(function (b) {
      b.el.style.transform = "perspective(1400px) translateY(" + b.y.x.toFixed(1) + "px) rotateX(" + b.rx.x.toFixed(2) + "deg) rotateY(" + b.ry.x.toFixed(2) + "deg) scale(" + b.s.x.toFixed(4) + ")";
    });
  }
  function tick(now) {
    var dt = Math.min(0.034, (now - last) / 1000 || 0.016), n = Math.ceil(dt * 240), d = dt / n, moving = false;
    last = now;
    springs.forEach(function (s) {
      if (s.x === s.to && !s.v) return;
      for (var i = 0; i < n; i++) { s.v += (s.k * (s.to - s.x) - s.c * s.v) * d; s.x += s.v * d; }
      if (Math.abs(s.to - s.x) < 0.004 && Math.abs(s.v) < 0.02) { s.x = s.to; s.v = 0; } else moving = true;
    });
    draw();
    raf = moving ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  /* ---- the hero stage: suck the stickers into the triangle, then throw them out ---- */
  function toPlay(o) {
    var p = origin.getBoundingClientRect(), e = stage.getBoundingClientRect();
    return [p.left + p.width / 2 - e.left - (o.el.offsetLeft + o.el.offsetWidth / 2), p.top + p.height / 2 - e.top - (o.el.offsetTop + o.el.offsetHeight / 2)];
  }
  function throwOut(o, i) {
    var d = toPlay(o), side = d[0] > 0 ? -1 : 1;
    o.busy = 0;
    o.x.x = d[0]; o.y.x = d[1]; o.s.x = 0.08; o.h.x = 0.1; o.h.v = 7;
    o.x.v = o.y.v = o.s.v = 0;
    o.x.to = o.y.to = o.h.to = o.rx.to = o.ry.to = 0; o.s.to = 1; o.rz.to = o.rest;
    o.rx.x = (i % 2 ? 1 : -1) * (150 + i * 22); o.ry.x = side * (260 - i * 14); o.rz.x = o.rest - side * 60;
    o.el.style.visibility = "";
  }
  function setStage() {
    var own = [].filter.call(stage.querySelectorAll(".st"), function (el) { return !el.closest(".bk"); }).map(Sticker);
    if (play) tri = { a: make(0, 0.35, 0.1), x: make(0, 0.35, 0.1), y: make(0, 0.35, 0.1), s: make(1, 0.3, 0.35) };
    if (play) play.disabled = false;
    function burst() {
      if (tri) {
        play.classList.add("is-hot");
        tri.s.v = 7;
        later(function () { play.classList.remove("is-hot"); }, 1100);
      }
      own.forEach(function (o, i) { later(function () { throwOut(o, i); wake(); }, i * 45); });
      wake();
    }
    if (play) play.addEventListener("click", function () {
      timers.forEach(clearTimeout); timers = [];
      play.classList.add("is-hot");
      tri.s.v = -6;
      own.forEach(function (o) {
        var d = toPlay(o);
        o.busy = 1; o.x.to = d[0]; o.y.to = d[1]; o.s.to = 0.08; o.h.to = 0.25;
      });
      later(burst, 330);
      wake();
    });
    /* On the company top the stickers are buttons: the pressed one hops and turns once. */
    own.forEach(function (o) {
      if (o.el.tagName === "BUTTON") o.el.addEventListener("click", function () { o.ry.x -= 360; o.h.v = 6; wake(); });
    });
    /* The keyboard gets the same lift as the pointer. */
    own.forEach(function (o) {
      o.el.addEventListener("focus", function () { if (o.el.matches(":focus-visible")) { o.h.to = 0.22; o.rx.to = 12; wake(); } });
      o.el.addEventListener("blur", function () { o.h.to = 0; o.rx.to = 0; wake(); });
    });
    /* First throw, once the mark is in place — unless the page opened further down. */
    if (scrollY < innerHeight / 2) {
      own.forEach(function (o) { o.el.style.visibility = "hidden"; });
      if (window.pageTurn) window.pageTurn.then(burst, burst); else later(burst, 420);
    }
  }

  /* ---- leaning towards the pointer ---- */
  function look(px, py) {
    if (tri) {
      var r = play.parentElement.getBoundingClientRect();
      if (r.bottom > 0) {
        var dx = px - (r.left + r.width * 0.87), dy = py - (r.top + r.height * 0.47), len = Math.hypot(dx, dy) || 1, near = Math.min(1, len / 160);
        tri.x.to = (dx / len) * (dx < 0 ? 4 : 9) * near;
        tri.y.to = (dy / len) * 9 * near;
        tri.a.to = clamp(Math.atan2(dy, Math.abs(dx)) / rad, 14) * near; /* behind it, it only tips up or down: the mark never faces backwards */
      }
    }
    stickers.forEach(function (o) {
      if (o.busy) return;
      var b = o.el.getBoundingClientRect();
      if (b.bottom < -50 || b.top > innerHeight + 50) return;
      var x = (px - b.left - b.width / 2) / b.width, y = (py - b.top - b.height / 2) / b.height, d = Math.hypot(x, y), g = Math.max(0, 1 - d / 1.7);
      o.ry.to = x * 34 * g; o.rx.to = -y * 34 * g; o.h.to = d < 0.6 ? 0.22 : 0;
    });
    boards.forEach(function (b) {
      if (b.busy) return;
      var c = b.el.parentElement.getBoundingClientRect();
      if (c.top > innerHeight || c.bottom < 0) return;
      b.ry.to = clamp((px - c.left - c.width / 2) / Math.max(c.width, 420), 1) * b.max;
      b.rx.to = -clamp((py - c.top - c.height / 2) / Math.max(c.height, 420), 1) * b.max;
    });
    wake();
  }

  /* ---- entrances, each played once when it is first seen ---- */
  function dropLetters(el) {
    var text = el.textContent, box = document.createElement("span"), sr = document.createElement("span"), all = [];
    sr.className = "sr"; sr.textContent = text; box.setAttribute("aria-hidden", "true");
    text.split(/( )/).forEach(function (word) {
      if (word === " ") return box.appendChild(document.createTextNode(" "));
      var w = document.createElement("span");
      w.style.cssText = "display:inline-block;white-space:nowrap";
      Array.from(word).forEach(function (ch) {
        var s = document.createElement("span");
        s.style.display = "inline-block"; s.textContent = ch; w.appendChild(s); all.push(s);
      });
      box.appendChild(w);
    });
    el.textContent = ""; el.appendChild(sr); el.appendChild(box); el.style.opacity = "";
    var end;
    all.forEach(function (s, i) {
      end = s.animate([
        { transform: "translateY(-0.95em) rotate(" + (i % 2 ? 16 : -16) + "deg)", opacity: 0, color: "#f08c4f", easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: "none", opacity: 1, color: "#f08c4f", offset: 0.42, easing: "cubic-bezier(0,0,.3,1)" },
        { transform: "translateY(-0.12em) scale(.98,1.03)", color: "#f08c4f", offset: 0.62, easing: "cubic-bezier(.7,0,1,1)" },
        { transform: "none", offset: 0.8 },
        { transform: "none", color: "#232323" }
      ], { duration: 620, delay: i * 38, fill: "backwards" });
    });
    if (end) end.finished.then(function () { el.textContent = text; }, function () { el.textContent = text; });
  }
  function land(o, board) {
    var side = o.rest > 0 ? 1 : -1;
    o.h.x = 1.7; o.h.v = -3; o.y.x = -150; o.x.x = side * 90;
    o.ry.x = side * 300; o.rx.x = -120; o.rz.x = o.rest + side * 40;
    o.falling = board; o.busy = 0;
    o.el.style.visibility = "";
    wake();
  }
  var FROM = { "lg-bar": "translate(-92px,43px)", "lg-base": "translate(-96px,12px)", "lg-play": "translate(110px,0)" };
  function slidePiece(el) {
    var on = el.querySelector(".on"), key = on.getAttribute("class").split(" ")[0];
    el.style.opacity = "";
    on.animate([
      { transform: FROM[key], opacity: 0, fill: "#f08c4f", easing: "cubic-bezier(.05,.7,.1,1)" },
      { transform: "none", opacity: 1, fill: "#f08c4f", offset: 0.55 },
      { transform: "none", fill: "#232323" }
    ], { duration: 950, delay: (parseInt(el.getAttribute("data-piece"), 10) || 0) * 170, fill: "backwards" });
  }

  /* The fan. `is-in` puts the screens inside the book at once; taking it off lets them spring out. */
  function pack(sh) {
    var fan = sh.querySelector(".fan"), one = fan.querySelector(".fan-i"), book = sh.querySelector(".bk"), at = sh.querySelector(".show-bk") || book;
    sh.style.setProperty("--dx", at.offsetLeft + at.offsetWidth / 2 - fan.offsetLeft - fan.offsetWidth / 2 + "px");
    sh.style.setProperty("--dy", at.offsetTop + at.offsetHeight / 2 - fan.offsetTop - one.offsetTop - one.offsetHeight / 2 + "px");
    sh.classList.add("is-in");
    void one.offsetWidth;
  }
  function open(sh) {
    sh.classList.add("is-pop", "is-out");
    setTimeout(function () { sh.classList.remove("is-in"); }, 130);
    setTimeout(function () { sh.classList.remove("is-pop"); }, 620);
    setTimeout(function () { sh.classList.remove("is-out"); }, 1300);
  }

  function mount() {
    if (still || mounted) return;
    mounted = true;
    document.documentElement.classList.add("js");
    stage = document.querySelector("[data-stage]"); play = document.querySelector("[data-play]");
    origin = play || document.querySelector("[data-origin]");
    if (stage && origin) setStage();
    var shelves = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { shelves.unobserve(e.target); open(e.target); } });
    }, { threshold: 0.45 });
    [].forEach.call(document.querySelectorAll(".sh"), function (sh) {
      var r = sh.getBoundingClientRect(), hero = sh === stage;
      if (r.bottom < 0) return;
      if (r.top < innerHeight * 0.75) {
        /* In sight at load: after a page turn the book has just been shut, so its screens come out again. */
        if (window.pageTurn) { pack(sh); window.pageTurn.then(function () { open(sh); }, function () { open(sh); }); }
        else if (hero) { pack(sh); setTimeout(function () { open(sh); }, 260); }
        return;
      }
      pack(sh);
      shelves.observe(sh);
    });
    document.documentElement.classList.remove("wait");
    var jobs = new Map();
    function when(el, prep, run) {
      /* what is on screen at load, or already scrolled past, is simply there */
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return;
      prep(); jobs.set(el, run);
    }
    [].forEach.call(document.querySelectorAll("[data-tilt]"), function (el) { Board(el, 9); });
    [].forEach.call(document.querySelectorAll("[data-card]"), function (el) {
      var b = Board(el.firstElementChild, 14);
      when(el, function () { b.el.style.visibility = "hidden"; }, function () {
        b.el.style.visibility = ""; b.busy = 1;
        b.ry.x = -112; b.rx.x = 24; b.y.x = -90;
        b.ry.k = b.rx.k = Math.pow(2 * Math.PI / 1.05, 2); b.ry.c = b.rx.c = (4 * Math.PI * 0.66) / 1.05;
        later(function () { b.busy = 0; }, 900);
        wake();
      });
    });
    [].forEach.call(document.querySelectorAll(".st"), function (el) {
      if (stage && stage.contains(el)) return;
      var o = Sticker(el), host = el.closest("[data-tilt], [data-card]"), board = null;
      boards.forEach(function (b) { if (host && (b.el === host || b.el.parentElement === host)) board = b; });
      if (el.hasAttribute("data-land") && !(window.pageTurn && el.closest(".bk"))) when(el, function () { el.style.visibility = "hidden"; o.busy = 1; }, function (i) {
        later(function () { land(o, board); }, 160 + i * 130 + (board && board.busy ? 520 : 0));
      });
    });
    [].forEach.call(document.querySelectorAll("[data-letters]"), function (el) { when(el, function () { el.style.opacity = 0; }, function () { dropLetters(el); }); });
    [].forEach.call(document.querySelectorAll("[data-piece]"), function (el) { when(el, function () { el.style.opacity = 0; }, function () { slidePiece(el); }); });
    var io = new IntersectionObserver(function (es) {
      var n = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        io.unobserve(e.target); jobs.get(e.target)(n++);
      });
    }, { rootMargin: "0px 0px -14% 0px" });
    jobs.forEach(function (_, el) { io.observe(el); });

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      var asked = 0, at;
      addEventListener("pointermove", function (e) {
        at = [e.clientX, e.clientY];
        if (!asked) asked = requestAnimationFrame(function () { asked = 0; look(at[0], at[1]); });
      }, { passive: true });
    }
  }

  window.Stickers = { mount: mount };
  if (!document.getElementById("root")) mount();
})();
