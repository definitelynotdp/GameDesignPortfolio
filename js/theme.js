/* ══════════════════════════════════════════════════════════════
   THEME.JS — v4
   Simple approach: toggle data-theme on <html>.
   CSS transition on body (background 0.4s, color 0.4s) handles
   the visual fade. No layers, no clip-path, no complexity.
   Saved to localStorage as 'layla-theme'.
══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var KEY = "layla-theme";
  var DARK = "dark";
  var LIGHT = "light";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(KEY, theme);
  }

  /* ── 1. Immediate Execution ── */
  var saved = localStorage.getItem(KEY) || DARK;
  applyTheme(saved);

  /* ── 2. Toggle Logic ── */
  function toggle() {
    var current = document.documentElement.getAttribute("data-theme") || DARK;
    var next = current === DARK ? LIGHT : DARK;
    applyTheme(next);
  }

  /* ── 3. Listen for changes ── */
  document.addEventListener("click", function (e) {
    if (e.target.closest(".theme-pill")) {
      toggle();
    }
  });

  /* Listen for Storage events (fixes theme in other open tabs) */
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) applyTheme(e.newValue);
  });

  /* ── Keyboard shortcut: Shift+T ──────────────────────────── */
  document.addEventListener("keydown", function (e) {
    if (e.shiftKey && e.key === "T") toggle();
  });
})();
