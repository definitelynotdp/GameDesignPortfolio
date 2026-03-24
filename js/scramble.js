/* ══════════════════════════════════════════════════════════════
   SCRAMBLE.JS — v4
   Waits for document.fonts.ready before firing.
   Applied to: [data-scramble="load"], .section-title on scroll,
   .project-name on card hover, .skill-tag on hover.
   Logo has draw-on only (nav.js) — no scramble.
══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&!?×◆▲';

  function scramble(el, finalText, opts) {
    if (!el) return;
    opts = opts || {};
    var text     = finalText || el.textContent.trim();
    var duration = opts.duration  || 650;
    var rate     = opts.frameRate || 38;
    var delay    = opts.delay     || 0;

    if (!el._origText) el._origText = el.textContent;
    if (el._scrambleTimer) clearTimeout(el._scrambleTimer);

    function run() {
      var start = null;
      function frame(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var resolved = Math.floor(p * text.length);
        var out = '';
        for (var i = 0; i < text.length; i++) {
          if (text[i] === ' ' || text[i] === '\n') { out += text[i]; continue; }
          out += i < resolved ? text[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
        }
        el.textContent = out;
        if (p < 1) { el._scrambleRaf = setTimeout(function () { requestAnimationFrame(frame); }, rate); }
        else { el.textContent = text; }
      }
      requestAnimationFrame(frame);
    }

    if (delay > 0) { el._scrambleTimer = setTimeout(run, delay); }
    else { run(); }
  }

  /* ── Wait for fonts ─────────────────────────────────────── */
  document.fonts.ready.then(function () {

    /* Load scramble */
    document.querySelectorAll('[data-scramble="load"]').forEach(function (el, i) {
      scramble(el, null, { delay: i * 150, duration: 850 });
    });

    /* Section titles on scroll entry */
    document.querySelectorAll('.section-title').forEach(function (el) {
      var o = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { scramble(el, null, { duration: 750 }); o.unobserve(el); }
        });
      }, { threshold: 0.3 });
      o.observe(el);
    });

    /* Project card name on hover */
    document.querySelectorAll('.project-card').forEach(function (card) {
      var title = card.querySelector('.project-name');
      if (!title) return;
      card.addEventListener('mouseenter', function () {
        scramble(title, title._origText || title.textContent, { duration: 480, frameRate: 32 });
      });
      card.addEventListener('mouseleave', function () {
        if (title._origText) title.textContent = title._origText;
      });
    });

    /* Skill tag on hover */
    document.querySelectorAll('.skill-tag').forEach(function (tag) {
      tag.addEventListener('mouseenter', function () {
        scramble(tag, tag._origText || tag.textContent, { duration: 280, frameRate: 22 });
      });
      tag.addEventListener('mouseleave', function () {
        if (tag._origText) tag.textContent = tag._origText;
      });
    });

  });

  window.scrambleText = scramble;

})();
