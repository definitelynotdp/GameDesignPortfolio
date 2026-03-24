/* ══════════════════════════════════════════════════════════════
   EFFECTS.JS — v4
   1. SCROLL REVEAL  — IntersectionObserver, fire-once
   2. PARALLAX       — hero orbs shift on scroll
   3. GEO CANVAS     — node graph, works in BOTH themes,
                       mouse attraction with REDUCED inertia
                       (resistance added, less drift),
                       click burst
   4. 3D CARD TILT   — mouse-move perspective tilt
   5. PAGE TRANSITION — fade on project link clicks
   Dice removed from this file — may be added to Turbo
   project write-up page separately.
══════════════════════════════════════════════════════════════ */

(function () {
  "use strict";

  /* ══ 1. SCROLL REVEAL ════════════════════════════════════════ */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -80px 0px", threshold: 0.08 },
    );
    revealEls.forEach(function (el) {
      obs.observe(el);
    });
  }

  /* ══ 2. PARALLAX ═════════════════════════════════════════════ */
  var parallaxEls = document.querySelectorAll("[data-parallax]");
  if (parallaxEls.length) {
    function updateParallax() {
      var sy = window.scrollY;
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.dataset.parallax) || 0.1;
        el.style.transform = "translateY(" + sy * speed + "px)";
      });
    }
    window.addEventListener("scroll", updateParallax, { passive: true });
    updateParallax();
  }

  /* ══ 3. GEO CANVAS ═══════════════════════════════════════════
     Works in both Shafaq (dark) and Fajar (light) themes.
     Reads CSS variables on each frame so it adapts to theme
     changes automatically.

     Mouse behaviour:
     - Nodes drift slowly toward cursor when within range
     - RESISTANCE added: nodes slow down faster (higher drag)
     - REDUCED inertia: velocity decays more aggressively
     - Click: burst nodes outward from click point           */

  var canvas = document.getElementById("hero-geo");

  if (canvas) {
    var ctx = canvas.getContext("2d");
    var W, H, nodes, raf;
    var mouse = { x: -9999, y: -9999 };

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      W = rect.width;
      H = rect.height;
    }

    function makeNodes(n) {
      return Array.from({ length: n }, function (_, i) {
        return {
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 2.5 + 1.2,
          gold: i < Math.floor(n * 0.22),
          phase: Math.random() * Math.PI * 2,
          freqX: 0.18 + Math.random() * 0.45,
          freqY: 0.18 + Math.random() * 0.45,
          bx: 0,
          by: 0 /* burst velocity */,
        };
      });
    }

    /* Read current theme to determine node/line colours */
    function getTheme() {
      return document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    }

    var MAX_DIST = 140;
    /* DRAG: velocity multiplied each frame — slows mouse-attracted
       motion but never kills the idle drift completely.
       Base velocity is preserved by re-injecting a tiny random
       nudge each frame so nodes always breathe even without mouse. */
    var DRAG = 0.97;

    function draw(ts) {
      ctx.clearRect(0, 0, W, H);
      var t = ts * 0.001;
      var theme = getTheme();

      nodes.forEach(function (node) {
        /* Decay burst */
        node.bx *= 0.88;
        node.by *= 0.88;

        /* Mouse attraction — only within range */
        var dx = mouse.x - node.x;
        var dy = mouse.y - node.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 160 && dist > 1) {
          var str = node.gold ? 0.00045 : 0.00022;
          node.vx += (dx / dist) * str * dist;
          node.vy += (dy / dist) * str * dist;
        }

        /* Apply drag to damp mouse-attracted spikes */
        node.vx *= DRAG;
        node.vy *= DRAG;

        /* Idle breathing motion */
        var cx = W * 0.5;
        var cy = H * 0.5;

        /* Gentle center pull so nodes don't drift to the border */
        node.vx += (cx - node.x) * 0.000008;
        node.vy += (cy - node.y) * 0.000008;

        /* Independent per-node drift — different frequencies per node
           so they never synchronise into a disc */
        node.vx += Math.sin(t * node.freqX + node.phase) * 0.009;
        node.vy += Math.cos(t * node.freqY + node.phase + 1.2) * 0.009;

        /* Minimum speed so nodes never fully stall */
        var spd0 = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
        if (spd0 < 0.12) {
          var nudge = 0.12 / (spd0 || 0.01);
          node.vx *= nudge;
          node.vy *= nudge;
        }

        /* Soft edge repulsion */
        var edgePad = 48;
        if (node.x < edgePad) node.vx += (edgePad - node.x) * 0.0008;
        if (node.x > W - edgePad) node.vx -= (node.x - (W - edgePad)) * 0.0008;
        if (node.y < edgePad) node.vy += (edgePad - node.y) * 0.0008;
        if (node.y > H - edgePad) node.vy -= (node.y - (H - edgePad)) * 0.0008;

        /* Speed cap */
        var spd = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
        if (spd > 1.0) {
          node.vx = (node.vx / spd) * 1.0;
          node.vy = (node.vy / spd) * 1.0;
        }

        node.x += node.vx + node.bx;
        node.y += node.vy + node.by;

        /* Bounce edges */
        if (node.x < 20 || node.x > W - 20) node.vx *= -1;
        if (node.y < 20 || node.y > H - 20) node.vy *= -1;
        node.x = Math.max(20, Math.min(W - 20, node.x));
        node.y = Math.max(20, Math.min(H - 20, node.y));
      });

      /* Draw connections */
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i],
            b = nodes[j];
          var ddx = a.x - b.x,
            ddy = a.y - b.y;
          var d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d > MAX_DIST) continue;

          var alpha = 1 - d / MAX_DIST;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);

          if (theme === "light") {
            /* Light theme: darker lines for contrast */
            if (a.gold && b.gold) {
              ctx.strokeStyle = "rgba(139,90,16," + alpha * 0.35 + ")";
              ctx.lineWidth = 1;
            } else if (a.gold || b.gold) {
              ctx.strokeStyle = "rgba(139,90,16," + alpha * 0.2 + ")";
              ctx.lineWidth = 0.7;
            } else {
              ctx.strokeStyle = "rgba(78,111,174," + alpha * 0.18 + ")";
              ctx.lineWidth = 0.5;
            }
          } else {
            /* Dark theme */
            if (a.gold && b.gold) {
              ctx.strokeStyle = "rgba(249,168,37," + alpha * 0.28 + ")";
              ctx.lineWidth = 1;
            } else if (a.gold || b.gold) {
              ctx.strokeStyle = "rgba(251,197,53," + alpha * 0.18 + ")";
              ctx.lineWidth = 0.7;
            } else {
              ctx.strokeStyle = "rgba(51,78,130," + alpha * 0.16 + ")";
              ctx.lineWidth = 0.5;
            }
          }
          ctx.stroke();
        }
      }

      /* Draw nodes */
      nodes.forEach(function (node) {
        var pulse = 1 + Math.sin(t * 1.5 + node.phase) * 0.2;
        var r = node.r * pulse;

        if (node.gold) {
          var grd = ctx.createRadialGradient(
            node.x,
            node.y,
            0,
            node.x,
            node.y,
            r * 3.5,
          );
          if (theme === "light") {
            /* Light mode: warm amber glow — no dark halo */
            grd.addColorStop(0, "rgba(180,110,20,0.5)");
            grd.addColorStop(0.5, "rgba(180,110,20,0.15)");
            grd.addColorStop(1, "rgba(180,110,20,0)");
          } else {
            grd.addColorStop(0, "rgba(251,197,53,0.85)");
            grd.addColorStop(0.5, "rgba(249,168,37,0.3)");
            grd.addColorStop(1, "rgba(249,168,37,0)");
          }
          ctx.beginPath();
          ctx.arc(node.x, node.y, r * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
          ctx.fillStyle =
            theme === "light" ? "rgba(160,96,0,0.9)" : "rgba(251,197,53,0.9)";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
          ctx.fillStyle =
            theme === "light"
              ? "rgba(78,111,174,0.45)"
              : "rgba(51,78,130,0.55)";
          ctx.fill();
        }
      });

      /* Rotating hex structure */
      drawHex(t, theme);
      raf = requestAnimationFrame(draw);
    }

    function drawHex(t, theme) {
      var cx = W * 0.5,
        cy = H * 0.5,
        maxR = Math.min(W, H) * 0.46;
      for (var ring = 1; ring <= 3; ring++) {
        var r = maxR * (ring / 3);
        var rot = t * 0.04 * (ring % 2 === 0 ? 1 : -1);
        ctx.beginPath();
        for (var s = 0; s < 6; s++) {
          var a = (s / 6) * Math.PI * 2 + rot;
          var x = cx + Math.cos(a) * r;
          var y = cy + Math.sin(a) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        var hexAlpha = theme === "light" ? 0.07 : 0.04;
        ctx.strokeStyle =
          "rgba(196,131,26," + (hexAlpha + (ring === 2 ? 0.02 : 0)) + ")";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - maxR, cy);
      ctx.lineTo(cx + maxR, cy);
      ctx.moveTo(cx, cy - maxR);
      ctx.lineTo(cx, cy + maxR);
      ctx.strokeStyle =
        theme === "light" ? "rgba(78,111,174,0.06)" : "rgba(196,131,26,0.03)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    /* Mouse tracking — use window mousemove, offset by canvas rect */
    window.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    /* Click burst — nodes near click point fly outward */
    window.addEventListener("click", function (e) {
      var rect = canvas.getBoundingClientRect();
      var cx = e.clientX - rect.left;
      var cy = e.clientY - rect.top;
      if (cx < 0 || cx > W || cy < 0 || cy > H) return;

      nodes.forEach(function (node) {
        var dx = node.x - cx,
          dy = node.y - cy;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120 && d > 0.5) {
          var force = (1 - d / 120) * (node.gold ? 4.5 : 2.8);
          node.bx = (dx / d) * force;
          node.by = (dy / d) * force;
        }
      });
    });

    function init() {
      resize();
      nodes = makeNodes(28);
      if (raf) cancelAnimationFrame(raf);
      requestAnimationFrame(draw);
    }

    window.addEventListener("resize", function () {
      resize();
      nodes = makeNodes(28);
    });
    init();
  }

  /* ══ 4. 3D CARD TILT ═════════════════════════════════════════ */
  document.querySelectorAll(".project-card").forEach(function (card) {
    var TILT = 7;

    card.addEventListener("mousemove", function (e) {
      var rect = card.getBoundingClientRect();
      var nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      var ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      card.style.transition =
        "transform 0.15s ease, border-color 0.3s ease, box-shadow 0.4s ease";
      card.style.transform =
        "perspective(900px) rotateX(" +
        ny * TILT * -1 +
        "deg) rotateY(" +
        nx * TILT +
        "deg) translateZ(4px)";
    });

    card.addEventListener("mouseleave", function () {
      card.style.transition =
        "transform 0.5s var(--ease-out), border-color 0.3s ease, box-shadow 0.4s ease";
      card.style.transform =
        "perspective(900px) rotateX(0) rotateY(0) translateZ(0)";
    });
  });

  /* ══ 5. PAGE TRANSITION ══════════════════════════════════════ */
  var overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:7999;pointer-events:none;background:var(--crust);opacity:0;transition:opacity 0.4s ease;";
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);

  document.querySelectorAll(".project-card-link").forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = link.getAttribute("href");
      if (!href || href === "#") return;
      e.preventDefault();
      overlay.style.opacity = "1";
      overlay.style.pointerEvents = "all";
      setTimeout(function () {
        window.location.href = href;
      }, 420);
    });
  });
})();
