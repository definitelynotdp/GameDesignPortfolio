/* ══════════════════════════════════════════════════════════════
   CURSOR.JS — v4
   Gold dot (instant) + lagging ring (lerp).

   FIX: cursor disconnect on scroll was caused by using
   clientX/Y for the dot position but the ring's lerp was
   tracking to different coordinates after scroll.
   Solution: use clientX/clientY for BOTH — these are always
   relative to the viewport (not the document), so they stay
   correct regardless of scroll position.

   Both elements are position:fixed and pointer-events:none.
══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var dot  = document.querySelector('.cursor-dot');
  var ring = document.querySelector('.cursor-ring');

  if (!dot || !ring) return;
  if (window.matchMedia('(hover: none)').matches) return;

  /* Current viewport-relative mouse position.
     Start off-screen so ring is invisible until first mousemove — 
     prevents the ring snapping from centre on page load/switch. */
  var mx = -200;
  var my = -200;
  var rx = -200, ry = -200;

  /* Reduced inertia vs v3 (was 0.13), not zero */
  var LERP = 0.18;

  /* Hide dot and ring until first mouse move */
  dot.style.opacity  = '0';
  ring.style.opacity = '0';

  /* ── Mouse move ─────────────────────────────────────────── */
  document.addEventListener('mousemove', function (e) {
    /* clientX/Y: viewport-relative, scroll-independent */
    mx = e.clientX;
    my = e.clientY;

    /* Reveal on first move */
    dot.style.opacity  = '';
    ring.style.opacity = '';

    /* Dot is instant */
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  /* ── Ring lerp RAF ──────────────────────────────────────── */
  function tick() {
    rx += (mx - rx) * LERP;
    ry += (my - ry) * LERP;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ── Hover states ───────────────────────────────────────── */
  var TARGETS = 'a, button, .project-card, .skill-tag, .contact-link, .theme-pill, .nav-burger';

  document.addEventListener('mouseover', function (e) {
    if (e.target.closest(TARGETS)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(TARGETS)) document.body.classList.remove('cursor-hover');
  });

  /* ── Click ──────────────────────────────────────────────── */
  document.addEventListener('mousedown', function () { document.body.classList.add('cursor-click'); });
  document.addEventListener('mouseup',   function () { document.body.classList.remove('cursor-click'); });

  /* ── Window leave/enter ─────────────────────────────────── */
  document.addEventListener('mouseleave', function () { document.body.classList.add('cursor-out'); });
  document.addEventListener('mouseenter', function () { document.body.classList.remove('cursor-out'); });

})();
