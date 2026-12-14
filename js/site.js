/* Shared behaviour for cabargas.com: theme toggle, grain texture, scroll reveal,
   sticky nav over the hero, CPH/SCL clocks, borealis/australis switch. */
(function () {
  "use strict";
  var root = document.documentElement;

  // ── Theme (dark default, light reading mode) ──
  function setTheme(t) {
    if (t === "light") root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("theme", t); } catch (e) {}
    document.querySelectorAll(".theme-btn").forEach(function (b) {
      b.textContent = t === "light" ? "☾" : "☀";
      b.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
    });
  }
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
  var hero = document.getElementById("hero-sky");
  if (hero && window.GrainGradient) {
    var SKIES = {
      borealis:  { colors: ["#26ff8c", "#8040ff", "#bfffe6"], em: "#9df5c8" },
      australis: { colors: ["#ff4d8c", "#4080ff", "#ffd9e6"], em: "#ffb3c8" }
    };
    var sky = "borealis";
    try { sky = localStorage.getItem("sky") || sky; } catch (e) {}
    if (!SKIES[sky]) sky = "borealis";
    var bg = GrainGradient.mount(hero, { preset: "aurora", colors: SKIES[sky].colors, grain: 0.06, speed: 0.7, background: "#07080a", maxDpr: 1.5 });
    var setSky = function (s) {
      sky = s; bg.set({ colors: SKIES[s].colors });
      root.style.setProperty("--hero-em", SKIES[s].em);
      document.querySelectorAll("[data-sky]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.sky === s)); });
      try { localStorage.setItem("sky", s); } catch (e) {}
    };
    setSky(sky);
    document.querySelectorAll("[data-sky]").forEach(function (b) { b.addEventListener("click", function () { setSky(b.dataset.sky); }); });
  }

  // ── Topic-gradient article headers ──
  document.querySelectorAll("[data-article-sky]").forEach(function (el) {
    if (window.GrainGradient) GrainGradient.mount(el, { preset: el.dataset.articleSky, grain: 0.06, speed: 0.5, background: "#07080a", maxDpr: 1.5 });
  });
})();
