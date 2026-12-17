/* Shared behaviour for cabargas.com: theme toggle, grain texture, scroll reveal,
   sticky nav over the hero, CPH/SCL clocks, borealis/australis switch with real stars. */
(function () {
  "use strict";
  var root = document.documentElement;

  // ── Theme (dark default, light reading mode) ──
  // The button names the mode it switches to, in words, so it's clear without the icon.
  function isSpanish() {
    return /[?&]lang=es\b/.test(location.search) ||
      !!document.querySelector('.lang-btn.active[data-lang="es"]');
  }
  function labelTheme() {
    var light = root.dataset.theme === "light", es = isSpanish();
    document.querySelectorAll(".theme-btn").forEach(function (b) {
      var icon = b.querySelector(".theme-icon"), label = b.querySelector(".theme-label");
      if (icon) icon.textContent = light ? "☾" : "☀";
      if (label) label.textContent = light ? (es ? "Modo oscuro" : "Dark mode") : (es ? "Modo claro" : "Light mode");
      b.title = light ? (es ? "Cambiar a modo oscuro" : "Switch to dark mode") : (es ? "Cambiar a modo claro" : "Switch to light mode");
    });
  }
  function setTheme(t) {
    if (t === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("theme", t); } catch (e) {}
    labelTheme();
  }
  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () { setTimeout(labelTheme, 0); });
  });
  // the page's language script runs after this file: label again once it has
  document.addEventListener("DOMContentLoaded", labelTheme);
  setTheme(root.dataset.theme === "light" ? "light" : "dark");
  document.querySelectorAll(".theme-btn").forEach(function (b) {
    b.addEventListener("click", function () { setTheme(root.dataset.theme === "light" ? "dark" : "light"); });
  });

  // ── Film-grain texture for CSS gradients ──
  try {
    var n = document.createElement("canvas"); n.width = n.height = 128;
    var x = n.getContext("2d"), d = x.createImageData(128, 128);
    for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0);
    root.style.setProperty("--noise", "url(" + n.toDataURL() + ")");
  } catch (e) {}

  // ── Scroll reveal ──
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add("in"); });

  // ── Nav that floats over the hero, then sticks ──
  var nav = document.querySelector(".site-nav.over-hero");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("stuck", window.scrollY > 40); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // ── Clocks ──
  function tick() {
    document.querySelectorAll("[data-tz]").forEach(function (el) {
      try { el.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: el.dataset.tz }); } catch (e) {}
    });
  }
  if (document.querySelector("[data-tz]")) { tick(); setInterval(tick, 15000); }

  // ── Hero aurora + borealis/australis ──
  // Each sky also gets its real stars, turned to where they sit right now:
  // Polaris and the Big Dipper over Copenhagen, the Southern Cross and the
  // pointers over Santiago. One small SVG, re-aimed once a minute. No loop.
  var hero = document.getElementById("hero-sky");
  if (hero && window.GrainGradient) {
    var SKIES = {
      borealis:  { colors: ["#26ff8c", "#8040ff", "#bfffe6"], em: "#9df5c8", lon: 12.57,
                   note: { en: "Polaris and the Big Dipper, as they sit over Copenhagen now", es: "Polaris y la Osa Mayor, como están ahora sobre Copenhague" } },
      australis: { colors: ["#ff4d8c", "#4080ff", "#ffd9e6"], em: "#ffb3c8", lon: -70.67,
                   note: { en: "The Southern Cross and the pointers, as they sit over Santiago now", es: "La Cruz del Sur y los punteros, como están ahora sobre Santiago" } }
    };
    // [name, RA hours, Dec degrees, magnitude]
    var STARS = {
      borealis: [["Polaris", 2.53, 89.26, 2.0], ["Dubhe", 11.06, 61.75, 1.8], ["Merak", 11.03, 56.38, 2.4],
        ["Phecda", 11.90, 53.69, 2.4], ["Megrez", 12.26, 57.03, 3.3], ["Alioth", 12.90, 55.96, 1.8],
        ["Mizar", 13.40, 54.93, 2.2], ["Alkaid", 13.79, 49.31, 1.9]],
      australis: [["Acrux", 12.44, -63.10, 0.8], ["Mimosa", 12.80, -59.69, 1.3], ["Gacrux", 12.52, -57.11, 1.6],
        ["Imai", 12.25, -58.75, 2.8], ["Ginan", 12.36, -60.40, 3.6], ["Rigil Kentaurus", 14.66, -60.83, -0.3],
        ["Hadar", 14.06, -60.37, 0.6]]
    };
    var LINES = {
      borealis: [["Alkaid", "Mizar", "Alioth", "Megrez", "Phecda", "Merak", "Dubhe", "Megrez"]],
      australis: [["Acrux", "Gacrux"], ["Mimosa", "Imai"], ["Rigil Kentaurus", "Hadar"]]
    };
    var CLOUDS = [["LMC", 5.39, -69.75, 1.0], ["SMC", 0.88, -72.80, 0.7]];
    var LABELS = { borealis: { Polaris: "POLARIS", Dubhe: "URSA MAJOR" }, australis: { Acrux: "CRUX", "Rigil Kentaurus": "α · β CEN" } };
    var NS = "http://www.w3.org/2000/svg";
    var el = function (tag, attrs, parent) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };
    var starsSvg = el("svg", { "class": "hero-stars", "aria-hidden": "true" });
    hero.parentNode.insertBefore(starsSvg, hero.nextSibling);
    var groups = {};

    // Local sidereal time in hours at a longitude, now.
    var lst = function (lon) {
      var d = Date.now() / 864e5 + 2440587.5 - 2451545.0;
      var g = (18.697374558 + 24.06570982441908 * d + lon / 15) % 24;
      return g < 0 ? g + 24 : g;
    };
    var rand = function (a) { // mulberry32
      return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    };

    var draw = function () {
      var w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;
      starsSvg.setAttribute("viewBox", "0 0 " + w + " " + h);
      while (starsSvg.firstChild) starsSvg.removeChild(starsSvg.firstChild);
      var wide = w >= 720, px = w * 0.8, py = h * 0.37, k = Math.min(h * 0.0064, w * 0.0075);
      ["borealis", "australis"].forEach(function (name, idx) {
        var south = name === "australis", sky = SKIES[name];
        var g = el("g", { "class": "sky-" + name }, starsSvg);
        groups[name] = g;
        // background field, fixed per sky
        var r = rand(south ? 7919 : 104729);
        for (var i = 0; i < Math.round(w * h / 9000); i++) {
          el("circle", { cx: (r() * w).toFixed(1), cy: (r() * h * 0.85).toFixed(1), r: (0.4 + r() * 0.8).toFixed(2),
            fill: "#fff", "fill-opacity": (0.15 + r() * 0.45).toFixed(2) }, g);
        }
        if (!wide) return; // phones: the field only, no constellations over the headline
        var H = lst(sky.lon);
        var pos = function (ra, dec) {
          var a = (H - ra) * Math.PI / 12, rr = (90 - Math.abs(dec)) * k;
          return [px + (south ? 1 : -1) * rr * Math.sin(a), py - rr * Math.cos(a)];
        };
        if (south) {
          CLOUDS.forEach(function (c) {
            var p = pos(c[1], c[2]);
            el("ellipse", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), rx: (k * 4 * c[3]).toFixed(1), ry: (k * 2.6 * c[3]).toFixed(1),
              fill: "url(#cloud)" }, g);
          });
        }
        var at = {};
        STARS[name].forEach(function (s) { at[s[0]] = pos(s[1], s[2]); });
        LINES[name].forEach(function (line) {
          el("polyline", { points: line.map(function (n) { return at[n][0].toFixed(1) + "," + at[n][1].toFixed(1); }).join(" "),
            fill: "none", stroke: "#fff", "stroke-opacity": "0.16", "stroke-width": "1" }, g);
        });
        STARS[name].forEach(function (s) {
          var p = at[s[0]], size = Math.max(1, 3.4 - s[3] * 0.7);
          el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: (size * 2.6).toFixed(1), fill: "url(#glow)" }, g);
          el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: size.toFixed(2), fill: "#fff" }, g);
          var label = LABELS[name][s[0]];
          if (label) {
            var t = el("text", { x: (p[0] + 12).toFixed(1), y: (p[1] + 14).toFixed(1) }, g);
            t.textContent = label;
          }
        });
      });
      var defs = el("defs", {}, null);
      defs.innerHTML = '<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="cloud"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
      starsSvg.insertBefore(defs, starsSvg.firstChild);
      showStars();
    };

    var sky = null;
    try { sky = localStorage.getItem("sky"); } catch (e) {}
    if (!SKIES[sky]) {
      // first visit: the sky over the visitor's own hemisphere
      var tz = "";
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
      sky = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Noumea)|^America\/(Santiago|Punta_Arenas|Argentina|Buenos_Aires|Montevideo|Sao_Paulo|Asuncion|La_Paz|Lima|Bahia|Recife|Fortaleza|Maceio|Belem|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Araguaina)|^Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Lubumbashi|Luanda|Blantyre|Antananarivo)|^Indian\/(Mauritius|Reunion|Antananarivo)|^Atlantic\/(Stanley|St_Helena)/.test(tz) ? "australis" : "borealis";
    }
    var bg = GrainGradient.mount(hero, { preset: "aurora", colors: SKIES[sky].colors, grain: 0.06, speed: 0.7, background: "#07080a", maxDpr: 1.5 });
    var noteEl = document.querySelector(".sky-note");
    var showStars = function () {
      for (var n in groups) groups[n].setAttribute("class", "sky-" + n + (n === sky ? " on" : ""));
    };
    var setSky = function (s, remember) {
      sky = s; bg.set({ colors: SKIES[s].colors });
      root.style.setProperty("--hero-em", SKIES[s].em);
      document.querySelectorAll("[data-sky]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.sky === s)); });
      if (noteEl) {
        noteEl.querySelector('[data-lang="en"]').textContent = SKIES[s].note.en;
        noteEl.querySelector('[data-lang="es"]').textContent = SKIES[s].note.es;
      }
      showStars();
      if (remember) { try { localStorage.setItem("sky", s); } catch (e) {} }
    };
    setSky(sky, false);
    draw();
    setInterval(function () { if (!document.hidden) draw(); }, 60000);
    var resizeT;
    window.addEventListener("resize", function () { clearTimeout(resizeT); resizeT = setTimeout(draw, 250); });
    document.querySelectorAll("[data-sky]").forEach(function (b) { b.addEventListener("click", function () { setSky(b.dataset.sky, true); }); });
  }

  // ── Topic-gradient article headers ──
  document.querySelectorAll("[data-article-sky]").forEach(function (el) {
    if (window.GrainGradient) GrainGradient.mount(el, { preset: el.dataset.articleSky, grain: 0.06, speed: 0.5, background: "#07080a", maxDpr: 1.5 });
  });
})();
