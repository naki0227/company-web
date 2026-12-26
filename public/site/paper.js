/* Pages are paper.
   - A link that is drawn as a book (`a.bk`) opens where it lies: its cover swings, its pages riffle,
     and the view moves into the page. Coming back, the view pulls out and the book shuts in its place.
   - Any other link turns one page: forward, or back when the reader goes up, to the page before, or presses the back button.
   The motion is CSS, at the end of ink.css; this file picks it and measures the book. Loaded
   without defer: pagereveal fires before the first paint. */
(function () {
  "use strict";
  var root = document.documentElement, pressed = null, prev = false;
  function path(url) { return new URL(url, location.href).pathname.replace(/\/$/, ""); }
  function depth(url) { return path(url).replace(/^\/en(?=\/|$)/, "").split("/").length - 1; }
  function seen(r) { return r.bottom > 40 && r.top < innerHeight - 40 && r.right > 0 && r.left < innerWidth; }
  /* The book that leads to a page: the one just pressed, or the first one on screen. */
  function bookTo(url) {
    var all = [].filter.call(document.querySelectorAll("a.bk"), function (a) { return path(a.href) === path(url); });
    if (all.indexOf(pressed) >= 0) return pressed;
    return all.filter(function (a) { return seen(a.getBoundingClientRect()); })[0] || all[all.length - 1];
  }
  function name(book, value) {
    var front = book && book.querySelector(".bk-front");
    if (front) front.style.viewTransitionName = value;
  }
  /* The page is as wide as the screen, the book is not: k scales the page into the book, and only
     its top left --pw x --ph shows until the view moves in. k1 is the size at which the spread fits. */
  function measure(r) {
    var k = Math.max(r.width / innerWidth, r.height / innerHeight), pw = r.width / k, ph = r.height / k;
    var k1 = Math.max(k, Math.min((0.66 * innerHeight) / ph, (0.46 * innerWidth) / pw));
    var v = { bx: r.left + "px", by: r.top + "px", k: k, pw: pw + "px", ph: ph + "px", k1: k1, x1: innerWidth / 2 + "px", y1: (innerHeight - ph * k1) / 2 + "px" };
    for (var n in v) root.style.setProperty("--" + n, v[n]);
  }

  addEventListener("click", function (e) { pressed = e.target.closest ? e.target.closest("a.bk") : null; prev = !!(e.target.closest && e.target.closest("a.is-prev")); }, true);
  /* No view transitions between pages here: the book opens on this side, then the page loads. */
  if (!("onpagereveal" in window) && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    addEventListener("click", function (e) {
      if (!pressed || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var book = pressed;
      e.preventDefault();
      book.classList.add("is-going");
      setTimeout(function () { location.href = book.href; }, 400);
    });
    addEventListener("pageshow", function () { [].forEach.call(document.querySelectorAll(".is-going"), function (b) { b.classList.remove("is-going"); }); });
  }

  addEventListener("pageswap", function (e) {
    if (!e.viewTransition) return;
    /* The page being left gets a name of its own, so the loose pages can lie between the two. */
    root.style.viewTransitionName = "past";
    var to = e.activation && e.activation.entry && e.activation.entry.url;
    var book = to && bookTo(to), r = book && book.getBoundingClientRect();
    try {
      sessionStorage.removeItem("book");
      if (prev) sessionStorage.setItem("prev", "1");
      if (r && seen(r)) {
        name(book, "cover");
        sessionStorage.setItem("book", JSON.stringify({ to: path(to), left: r.left, top: r.top, width: r.width, height: r.height, theme: book.className }));
      }
    } catch { /* no storage: one page is turned instead */ }
    e.viewTransition.finished.finally(function () { root.style.viewTransitionName = ""; name(book, ""); });
  });
  addEventListener("pageshow", function () { root.style.viewTransitionName = ""; });

  addEventListener("pagereveal", function (e) {
    var vt = e.viewTransition;
    if (!vt) return;
    var a = window.navigation && navigation.activation, from = a && a.from && a.from.url, opened = null, book = null;
    var back = !!from && (a.navigationType === "traverse" ? a.entry.index < a.from.index : depth(location.href) < depth(from));
    try { if (sessionStorage.getItem("prev")) back = true; sessionStorage.removeItem("prev"); } catch { /* as above */ }
    try { opened = JSON.parse(sessionStorage.getItem("book")); sessionStorage.removeItem("book"); } catch { /* as above */ }
    if (opened && opened.to !== path(location.href)) opened = null;
    if (!opened && back) {
      book = bookTo(from);
      /* Where the browser is about to scroll anyway; now, so the book can be measured. */
      var target = a.navigationType !== "traverse" && location.hash && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    if (back && vt.types) vt.types.add("back");
    window.pageTurn = vt.finished;
    if (!vt.types || !(opened || book)) { if (vt.types) vt.types.add("leaf"); return; }

    vt.types.add("book");
    name(book, "cover");
    if (opened) measure(opened);
    var box = document.createElement("div");
    box.className = "loose-pages " + (opened ? opened.theme : book.className).replace(/\bbk\S*/g, "");
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = Array(10).join("<i></i>");
    (document.body || root).appendChild(box);
    if (book) vt.ready.then(function () {
      /* The scroll position is settled by now. A book that is off screen cannot be shut. */
      var r = book.getBoundingClientRect();
      if (seen(r)) {
        var on = true;
        vt.finished.finally(function () { on = false; });
        /* Follows the book in case the page still scrolls or a font moves it. */
        var shut = document.getAnimations().filter(function (m) { return m.effect.pseudoElement === "::view-transition-group(cover)"; })[0];
        (function follow() {
          if (!on) return;
          measure(book.getBoundingClientRect());
          /* The cover lies still for the last 58ms. Ending there, not after them: once the animation has
             finished, Chromium draws one more frame of the book without its cover. */
          if (shut && shut.currentTime > shut.effect.getComputedTiming().duration - 55) vt.skipTransition();
          else requestAnimationFrame(follow);
        })();
        return;
      }
      vt.types.delete("book");
      vt.types.add("leaf");
    }, function () {});
    vt.finished.finally(function () { box.remove(); name(book, ""); });
  });
})();
