/* Shared behaviour for cabargas.com: theme toggle, sticky nav over the hero,
   CPH/SCL clocks, borealis/australis switch, topic-gradient article headers. */
(function () {
  "use strict";
  var root = document.documentElement;

  // ── Theme: follows the system; the button stores an explicit choice ──
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function current() { return root.dataset.theme || (mq && mq.matches ? "dark" : "light"); }
  function label() {
    document.querySelectorAll(".theme-btn").forEach(function (b) {
      var dark = current() === "dark";
      b.textContent = dark ? "☀" : "☾";
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    });
  }
  label();
  if (mq && mq.addEventListener) mq.addEventListener("change", label);
  document.querySelectorAll(".theme-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      label();
    });
  });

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
