/* ══════════════════════════════════════════════════════════════
   NAV.JS — v4
   - Scroll shrink: adds .scrolled to .nav after 40px
   - Mobile: hamburger open/close with Escape key support
   - Active link: highlights current page link by URL match
   - Logo draw-on: animates stroke-dashoffset after fonts.ready
══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var nav    = document.querySelector('.nav');
  var burger = document.querySelector('.nav-burger');
  var mobile = document.querySelector('.nav-mobile');

  /* ── Scroll shrink ──────────────────────────────────────── */
  if (nav) {
    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 40); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Mobile menu ─────────────────────────────────────────── */
  if (burger && mobile) {
    burger.addEventListener('click', function () {
      var open = burger.classList.toggle('open');
      mobile.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      burger.setAttribute('aria-expanded', String(open));
    });

    mobile.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        burger.classList.remove('open');
        mobile.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobile.classList.contains('open')) {
        burger.classList.remove('open');
        mobile.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ── Active nav link by current page URL ─────────────────── */
  var currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link[href]').forEach(function (link) {
    var href = link.getAttribute('href').split('/').pop();
    if (href === currentFile) link.classList.add('active');
  });

  /* ── Logo draw-on after fonts.ready ──────────────────────── */
  /* SVG <text> doesn't expose getTotalLength() reliably.
     Instead we use a large stroke-dasharray and transition
     stroke-dashoffset from that value to 0.
     fonts.ready ensures Amsterdam Handwriting is loaded first. */
  document.fonts.ready.then(function () {
    var logoText = document.querySelector('.logo-text');
    if (!logoText) return;

    var DASH = 1200; /* larger than any possible text stroke length */
    logoText.style.strokeDasharray  = DASH;
    logoText.style.strokeDashoffset = DASH;

    /* Force a layout pass so the browser registers the initial state
       before we start the transition */
    requestAnimationFrame(function () {
      logoText.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.16,1,0.3,1)';
      logoText.style.strokeDashoffset = '0';

      /* After draw-on finishes, fill the text with the gradient */
      logoText.addEventListener('transitionend', function () {
        logoText.classList.add('drawn');
        logoText.style.strokeDasharray  = '';
        logoText.style.strokeDashoffset = '';
        logoText.style.transition       = '';
      }, { once: true });
    });
  });

})();
