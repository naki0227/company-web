/* The header on every page: the menu on small screens, and the choice of language. */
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
    var link = e.target.closest(".hd a");
    if (!link) return;
    set(burger, false);
    var lang = link.getAttribute("data-lang");
    if (!lang) return;
    /* The edge redirect on "/" reads the cookie, so the choice holds before any script runs. */
    try {
      document.cookie = "enludus-lang=" + lang + "; path=/; max-age=31536000; samesite=lax";
      localStorage.setItem("enludus-lang", lang);
    } catch { /* blocked storage: the switch still leads to the other page */ }
  });
  document.addEventListener("keydown", function (e) {
    var burger = document.querySelector('[data-burger][aria-expanded="true"]');
    if (e.key !== "Escape" || !burger) return;
    set(burger, false);
    burger.focus();
  });
})();
