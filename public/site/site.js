/* Blog, posts and 404. No dependencies. Motion stops for prefers-reduced-motion and saveData. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = reduce || !!(navigator.connection && navigator.connection.saveData);
  var hasIO = "IntersectionObserver" in window;
  root.classList.add("js");

  /* Mobile menu: the burger opens the icon menu; items drop in .125 s apart (CSS). */
  var burger = document.querySelector("[data-burger]");
  if (burger) {
    burger.addEventListener("click", function () {
      var open = burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(open));
      burger.closest(".hd").classList.toggle("is-open", open);
    });
  }

  /* Reveal once. Whatever is already on screen at load is never hidden. */
  if (!still && hasIO) {
    var els = [].slice.call(document.querySelectorAll("[data-reveal]"));
    var io = new IntersectionObserver(function (entries) {
      var n = 0; /* rows that arrive together go top to bottom, 60 ms apart */
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.style.transitionDelay = Math.min(n++, 4) * 60 + "ms";
        el.classList.add("is-in");
        requestAnimationFrame(function () { el.classList.remove("is-pre"); });
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("is-pre");
      io.observe(el);
    });
  }

  /* Copy the post URL. The button stays hidden where the Clipboard API is missing. */
  var copy = document.querySelector("[data-copy]");
  if (copy && navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener("click", function () {
      navigator.clipboard.writeText(copy.getAttribute("data-copy")).then(function () {
        copy.textContent = "コピーしました";
        setTimeout(function () { copy.textContent = "リンクをコピー"; }, 2000);
      });
    });
  }

  /* Copy button on code blocks. Hidden where the Clipboard API is missing. */
  if (navigator.clipboard) {
    [].slice.call(document.querySelectorAll(".prose .code")).forEach(function (block) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "コピー";
      btn.addEventListener("click", function () {
        navigator.clipboard.writeText(block.querySelector("pre").innerText).then(function () {
          btn.textContent = "コピーしました";
          setTimeout(function () { btn.textContent = "コピー"; }, 2000);
        });
      });
      block.classList.add("has-copy");
      block.appendChild(btn);
    });
  }

  /* Blog filter. A tag link on a post opens /blog?tag=…, which gets a button of its own. Without JS every post is listed and the buttons stay hidden. */
  var filter = document.querySelector("[data-filter]");
  if (filter) {
    var rows = [].slice.call(document.querySelectorAll(".posts > li"));
    var empty = document.querySelector("[data-filter-empty]");
    var apply = function (tag, push) {
      var shown = 0;
      rows.forEach(function (row) {
        var hit = !tag || row.getAttribute("data-tags").split("|").indexOf(tag) >= 0;
        row.hidden = !hit;
        if (hit) shown++;
      });
      [].forEach.call(filter.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-tag") === tag));
      });
      if (empty) empty.hidden = shown > 0;
      if (push) history.replaceState(null, "", tag ? "?tag=" + encodeURIComponent(tag) : location.pathname);
    };
    filter.hidden = false;
    filter.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) apply(b.getAttribute("data-tag"), true);
    });
    var initial = new URLSearchParams(location.search).get("tag");
    if (initial) {
      if (![].some.call(filter.children, function (b) { return b.getAttribute("data-tag") === initial; })) {
        var own = document.createElement("button");
        own.type = "button";
        own.setAttribute("data-tag", initial);
        own.textContent = "#" + initial;
        filter.appendChild(own);
      }
      apply(initial, false);
    }
  }
})();
