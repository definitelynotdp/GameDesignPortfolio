/* ══════════════════════════════════════════════════════════════
   NAV-COMPONENT.JS — v4
   Injects shared nav into pages using <div id="nav-root">.
   Path prefix auto-detected by URL depth.
══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  var ROOT = window.location.pathname.includes("/projects/") ? "../../" : "";

  var html =
    '\
<div class="cursor-dot" aria-hidden="true"></div>\
<div class="cursor-ring" aria-hidden="true"></div>\
<nav class="nav" role="navigation" aria-label="Main navigation">\
  <a href="' +
    ROOT +
    'index.html" class="nav-logo" aria-label="Dev. — Home">\
    <svg viewBox="0 0 130 50" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="overflow:visible;height:42px;width:auto">\
      <defs>\
        <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">\
          <stop offset="0%" stop-color="#FBC535"/>\
          <stop offset="50%" stop-color="#F9A825"/>\
          <stop offset="100%" stop-color="#C4831A"/>\
        </linearGradient>\
      </defs>\
      <text class="logo-text" x="6" y="40"\
        font-family="\'Amsterdam Handwriting\', cursive"\
        font-size="42" fill="none" stroke="url(#logo-grad)"\
        stroke-width="1" paint-order="stroke fill">Dev.</text>\
    </svg>\
  </a>\
  <ul class="nav-links" role="list">\
    <li><a href="' +
    ROOT +
    'about.html" class="nav-link" data-page="about">About</a></li>\
    <li><a href="' +
    ROOT +
    'work.html" class="nav-link" data-page="work">Work</a></li>\
    <li><a href="' +
    ROOT +
    'contact.html" class="nav-link" data-page="contact">Contact</a></li>\
  </ul>\
  <button class="theme-pill" aria-label="Toggle light/dark theme" role="switch">\
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>\
    <div class="theme-thumb" aria-hidden="true"></div>\
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>\
  </button>\
  <button class="nav-burger" aria-label="Open menu" aria-expanded="false">\
    <span></span><span></span><span></span>\
  </button>\
</nav>\
<div class="nav-mobile" role="dialog" aria-modal="true" aria-label="Mobile navigation">\
  <a href="' +
    ROOT +
    'about.html" class="nav-link">About</a>\
  <a href="' +
    ROOT +
    'work.html" class="nav-link">Work</a>\
  <a href="' +
    ROOT +
    'contact.html" class="nav-link">Contact</a>\
  <button class="theme-pill" aria-label="Toggle theme" role="switch" style="margin-top:16px">\
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>\
    <div class="theme-thumb"></div>\
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>\
  </button>\
</div>';

  var root = document.getElementById("nav-root");
  if (!root) return;
  root.innerHTML = html;

  /* Mark active link */
  var page = root.dataset.active;
  if (page) {
    root
      .querySelectorAll('.nav-link[data-page="' + page + '"]')
      .forEach(function (el) {
        el.classList.add("active");
      });
  }
})();
