/* Motion shared by the company top, the portfolio and the blog. No dependencies.
   Everything physical is one kind of spring, so an interruption carries on from the current
   position and speed; the loop sleeps when all springs rest. Each section has its own move,
   and every one of them plays once:
     [data-letters]  a heading's letters drop in, in the page's accent, and turn to ink
     .st[data-land]  a sticker swells up out of the page, like a mochi on the grill
     .sh             a product's screens come out of its book and open into a fan
     [data-piece]    one piece of the logo slides into the others
     [data-card]     the business card swings round and lands
     [data-stage]    a hero: its stickers swell up one after the other
     [data-book]     the portfolio's book opens and screens look out over its top; [data-play], the
                     logo's triangle, turns a page and the next three come up
   With reduced motion or Save-Data nothing here runs and everything is already in place.
   Static pages mount by themselves; the company top calls Stickers.mount() after React. */
(function () {
  "use strict";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!(navigator.connection && navigator.connection.saveData);
  var rad = Math.PI / 180;
  var springs = [], stickers = [], boards = [];
  var stage, raf = 0, last = 0, mounted = false, timers = [];

  /* stiffness = (2π / seconds)², damping = 4π(1 − bounce) / seconds */
  function make(x, seconds, bounce) {
    var w = (2 * Math.PI) / seconds, o = { x: x, v: 0, to: x, k: w * w, c: 2 * w * (1 - bounce) };
    springs.push(o);
    return o;
  }
  var hot = getComputedStyle(document.documentElement).getPropertyValue("--hot").trim(), ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
  function clamp(x, a) { return Math.max(-a, Math.min(a, x)); }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function Sticker(el) {
    var r = parseFloat(getComputedStyle(el).getPropertyValue("--r")) || 0;
    var o = {
      el: el, sh: el.querySelector(".st-sh"), bd: el.querySelector(".st-bd"), rest: r,
      h: make(0, 0.6, 0.12), s: make(1, 0.62, 0.52), /* the size wobbles */
      rx: make(0, 0.8, 0.3), ry: make(0, 0.8, 0.3), rz: make(r, 0.8, 0.25), busy: 0
    };
    stickers.push(o);
    bindPlay(o);
    return o;
  }
  /* Standalone stickers can be played with. A sticker on a book or a linked sheet
     stays part of that link, so its interaction never steals navigation. */
  function bindPlay(o) {
    var el = o.el, button = el.tagName === "BUTTON";
    if (!button && el.closest("a, button, [role=button]")) return;
    if (el.parentElement && el.parentElement.closest('[aria-hidden="true"]')) return;
    if (!o.bd || !o.sh) return;
    if (!button) {
      el.removeAttribute("aria-hidden");
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", document.documentElement.lang === "en" ? "Spin sticker" : "ステッカーを回す");
      o.bd.setAttribute("aria-hidden", "true");
      o.sh.setAttribute("aria-hidden", "true");
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) el.click();
      });
    }
    el.setAttribute("data-playful", "");
    el.addEventListener("click", function () {
      if (o.busy || Math.abs(o.rz.to - o.rz.x) > 720) return;
      o.rz.to += 360;
      o.h.v = 2.2; // a little lift, then gravity and the existing spring land it
      o.s.v = -3.5;
      wake();
    });
    el.addEventListener("focus", function () {
      if (el.matches(":focus-visible")) { o.h.to = 0.22; o.rx.to = 12; wake(); }
    });
    el.addEventListener("blur", function () { o.h.to = 0; o.rx.to = 0; wake(); });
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
      o.el.style.zIndex = h > 0.12 ? 3 : "";
      o.el.classList.toggle("is-fly", Math.abs(o.s.x - o.s.to) > 0.04);
      o.bd.style.transform = "perspective(900px) translateZ(" + (h * 150).toFixed(1) + "px) rotateX(" + o.rx.x.toFixed(2) + "deg) rotateY(" + o.ry.x.toFixed(2) + "deg) rotate(" + o.rz.x.toFixed(2) + "deg) scale(" + Math.max(0.01, o.s.x).toFixed(3) + ")";
      /* the higher it flies, the further away and the fainter its shadow */
      o.sh.style.transform = "translate(" + (6 + h * 60).toFixed(1) + "px," + (10 + h * 120).toFixed(1) + "px) scale(" + (Math.max(0.12, Math.abs(Math.cos(o.ry.x * rad))) * o.s.x).toFixed(3) + "," + (Math.max(0.12, Math.abs(Math.cos(o.rx.x * rad))) * o.s.x).toFixed(3) + ") rotate(" + o.rz.x.toFixed(2) + "deg)";
      o.sh.style.opacity = (0.17 / (1 + h * 1.2)).toFixed(3);
    });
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

  /* ---- stickers ---- */
  function shrink(o) { o.el.style.visibility = "hidden"; o.busy = 1; o.s.x = 0.01; o.s.v = 0; }
  function swell(o) { o.busy = 0; o.el.style.visibility = ""; o.s.to = 1; o.rz.x = o.rest * 2.4; o.h.v = 2.4; wake(); }

  function setStage() {
    var own = [].filter.call(stage.querySelectorAll(".st"), function (el) { return !el.closest(".bk"); }).map(Sticker);
    var book = stage.querySelector("[data-book]");
    function up(wait) { own.forEach(function (o, i) { later(function () { swell(o); }, wait + i * 70); }); }
    if (book) setBook(book, function () { own.forEach(function (o) { o.s.v = -4; }); wake(); });
    /* Unless the page opened further down. */
    if (scrollY >= innerHeight / 2) return;
    own.forEach(shrink);
    if (book) book.classList.add("is-shut");
    function begin() {
      if (book) later(function () { book.style.setProperty("--first", "620ms"); book.classList.remove("is-shut"); }, 260);
      up(book ? 1150 : 420);
    }
    if (window.pageTurn) window.pageTurn.then(begin, begin); else begin();
  }

  /* ---- the portfolio's book ---- */
  function setBook(book, nudge) {
    var play = book.querySelector("[data-play]"), sets = book.querySelectorAll(".peek-set"), at = 0, turning = 0;
    play.disabled = false;
    play.addEventListener("click", function () {
      if (turning) return;
      turning = 1;
      var leaf = document.createElement("div"), next = (at + 1) % sets.length;
      leaf.className = "leaf"; leaf.setAttribute("aria-hidden", "true"); leaf.inert = true;
      /* The leaf that turns has the right page on its front and the left page on its back. */
      [".pg-r", ".pg-l"].forEach(function (side) {
        var page = book.querySelector(side).cloneNode(true);
        page.removeAttribute("id");
        [].forEach.call(page.querySelectorAll("[id]"), function (el) { el.removeAttribute("id"); });
        leaf.appendChild(page);
      });
      book.appendChild(leaf);
      book.style.setProperty("--first", "0ms"); /* on a narrow screen the first three wait for the lid */
      book.style.setProperty("--hot", sets[next].getAttribute("data-hot"));
      play.classList.add("is-hot");
      sets[at].classList.remove("is-on");
      void leaf.offsetWidth;
      leaf.classList.add("is-over");
      setTimeout(function () { at = next; sets[at].classList.add("is-on"); nudge(); }, 420);
      setTimeout(function () { leaf.remove(); play.classList.remove("is-hot"); turning = 0; }, 900);
    });
  }

  /* ---- leaning towards the pointer ---- */
  function look(px, py) {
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
        { transform: "translateY(-0.95em) rotate(" + (i % 2 ? 16 : -16) + "deg)", opacity: 0, color: hot, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: "none", opacity: 1, color: hot, offset: 0.42, easing: "cubic-bezier(0,0,.3,1)" },
        { transform: "translateY(-0.12em) scale(.98,1.03)", color: hot, offset: 0.62, easing: "cubic-bezier(.7,0,1,1)" },
        { transform: "none", offset: 0.8 },
        { transform: "none", color: ink }
      ], { duration: 620, delay: i * 38, fill: "backwards" });
    });
    if (end) end.finished.then(function () { el.textContent = text; }, function () { el.textContent = text; });
  }
  var FROM = { "lg-bar": "translate(-92px,43px)", "lg-base": "translate(-96px,12px)", "lg-play": "translate(110px,0)" };
  function slidePiece(el) {
    var on = el.querySelector(".on"), key = on.getAttribute("class").split(" ")[0];
    el.style.opacity = "";
    on.animate([
      { transform: FROM[key], opacity: 0, fill: hot, easing: "cubic-bezier(.05,.7,.1,1)" },
      { transform: "none", opacity: 1, fill: hot, offset: 0.55 },
      { transform: "none", fill: ink }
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
    stage = document.querySelector("[data-stage]");
    if (stage) setStage();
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
      var o = Sticker(el), onCard = el.closest("[data-card]");
      if (el.hasAttribute("data-land") && !(window.pageTurn && el.closest(".bk"))) when(el, function () { shrink(o); }, function (i) {
        later(function () { swell(o); }, 160 + i * 130 + (onCard ? 520 : 0));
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
