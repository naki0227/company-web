/* On every page: the menu on small screens, the header that makes room for
   reading on small screens, and the contents that show where the reader is. */
(function () {
  "use strict";
  function set(burger, open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.closest(".hd").classList.toggle("is-open", open);
  }
  document.addEventListener("click", function (e) {
    var burger = document.querySelector("[data-burger]");
    if (!burger) return;
    if (burger.contains(e.target)) return set(burger, burger.getAttribute("aria-expanded") !== "true");
    if (e.target.closest(".hd a")) set(burger, false);
  });
  document.addEventListener("keydown", function (e) {
    var burger = document.querySelector('[data-burger][aria-expanded="true"]');
    if (e.key !== "Escape" || !burger) return;
    set(burger, false);
    burger.focus();
  });

  /* Small screens (ink.css): the header leaves on the way down and is back on the way up. */
  var header = document.querySelector(".hd"), before = scrollY;
  /* Contents: `list` is what stays in view, `home` is where they are in the page. */
  var list = document.querySelector(".toc, .tabs"), home = document.getElementById("toc"), back = document.querySelector(".to-toc");
  var links = list ? [].slice.call(list.querySelectorAll('a[href^="#"]')) : [];
  var parts = links.map(function (a) { return document.getElementById(decodeURIComponent(a.hash.slice(1))); });
  var fold = home && home.querySelector("details"), marked = null, waiting = false;

  function follow() {
    waiting = false;
    var y = Math.max(0, scrollY), bottom = y + innerHeight > document.documentElement.scrollHeight - 4;
    if (header && Math.abs(y - before) > 6) {
      header.classList.toggle("is-away", y > before && y > 160 && !header.classList.contains("is-open") && !header.contains(document.activeElement));
      before = y;
    }
    if (!home) return;
    var gone = home.getBoundingClientRect().bottom < 0;
    if (back) back.classList.toggle("is-on", gone);
    if (list && list !== home) list.classList.toggle("is-on", gone);
    var now = null;
    parts.forEach(function (part, i) { if (part && (bottom || part.getBoundingClientRect().top < innerHeight * 0.35)) now = links[i]; });
    if (now === marked) return;
    if (marked) marked.removeAttribute("aria-current");
    if (now) {
      now.setAttribute("aria-current", "location");
      /* A list longer than the screen scrolls along. */
      if (list.scrollHeight > list.clientHeight) {
        var a = now.getBoundingClientRect(), box = list.getBoundingClientRect();
        if (a.top < box.top + 40 || a.bottom > box.bottom - 40) list.scrollTop += a.top - box.top - box.height / 2;
      }
    }
    marked = now;
  }
  function soon() { if (!waiting) { waiting = true; requestAnimationFrame(follow); } }
  addEventListener("scroll", soon, { passive: true });
  addEventListener("resize", soon);
  if (header) header.addEventListener("focusin", function () { header.classList.remove("is-away"); });

  if (fold) {
    /* Beside the text there is room for all of it, so it does not fold. */
    var beside = matchMedia("(min-width: 1081px)"), short = fold.open;
    var fit = function () {
      fold.open = beside.matches || short;
      fold.querySelector("summary").tabIndex = beside.matches ? -1 : 0;
    };
    beside.addEventListener("change", fit);
    fit();
    back.addEventListener("click", function () { fold.open = true; });
  }
  follow();
})();

/* A film on YouTube: the player takes the place of its picture when that is pressed, and only then. */
addEventListener("click", function (e) {
  var a = e.target.closest("[data-film]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  var f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + a.dataset.film + "?autoplay=1&rel=0&playsinline=1";
  f.title = a.getAttribute("aria-label");
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin"; /* YouTube answers "error 153" without one */
  a.replaceWith(f);
  f.focus();
});
