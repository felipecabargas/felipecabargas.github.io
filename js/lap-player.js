/* Lap player: replays a real GPS lap on a map with a synced speed trace.
   Usage: <figure class="lap-player" data-lap-src="/data/....json"></figure>
   The JSON has hz, lat[], lon[], alt[], kmh[] (one entry per GPS sample). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function fmtT(t) { return Math.floor(t / 60) + ":" + (t % 60).toFixed(1).padStart(4, "0"); }

  function build(fig, d) {
    var n = d.lat.length, hz = d.hz || 10, R = 6371000;
    var cosL = Math.cos(d.lat[0] * Math.PI / 180);
    var pts = [];
    for (var i = 0; i < n; i++) {
      pts.push({ x: (d.lon[i] - d.lon[0]) * Math.PI / 180 * R * cosL, y: (d.lat[i] - d.lat[0]) * Math.PI / 180 * R, v: d.kmh[i], t: i / hz });
    }
    // lateral g from the path: speed² × curvature, over a ±4-sample window
    pts.forEach(function (p, i) {
      var a = pts[Math.max(i - 4, 0)], c = pts[Math.min(i + 4, n - 1)];
      var ax = p.x - a.x, ay = p.y - a.y, bx = c.x - p.x, by = c.y - p.y;
      var la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), lc = Math.hypot(c.x - a.x, c.y - a.y);
      var k = la && lb && lc ? 2 * (ax * by - ay * bx) / (la * lb * lc) : 0;
      p.g = Math.abs((p.v / 3.6) * (p.v / 3.6) * k / 9.81);
    });
    var lapT = pts[n - 1].t;

    // ── layout ──
    var caption = fig.querySelector("figcaption");
    fig.innerHTML = "";
    var top = document.createElement("div"); top.className = "lp-top";
    top.innerHTML = '<span class="lp-time">0:00.0</span><span class="lp-speed"><b>0</b> km/h</span><span class="lp-g"><b>0.0</b> g lateral</span>' +
      '<button type="button" class="lp-play" aria-label="Pause">Pause</button>';
    fig.appendChild(top);

    var W = 640, H = 300, P = 18;
    var map = el("svg", { viewBox: "0 0 " + W + " " + H, class: "lp-map", role: "img", "aria-label": "GPS track of the lap" }, fig);
    var xs = pts.map(function (p) { return p.x; }), ys = pts.map(function (p) { return p.y; });
    var minX = Math.min.apply(0, xs), maxX = Math.max.apply(0, xs), minY = Math.min.apply(0, ys), maxY = Math.max.apply(0, ys);
    var sc = Math.min((W - 2 * P) / (maxX - minX), (H - 2 * P) / (maxY - minY));
    var ox = (W - (maxX - minX) * sc) / 2, oy = (H - (maxY - minY) * sc) / 2;
    function mx(x) { return ox + (x - minX) * sc; }
    function my(y) { return H - (oy + (y - minY) * sc); }
    // track coloured by speed: slow = cool, fast = warm
    for (i = 1; i < n; i++) {
      var f = (pts[i].v - 30) / 150;
      el("line", { x1: mx(pts[i - 1].x), y1: my(pts[i - 1].y), x2: mx(pts[i].x), y2: my(pts[i].y),
        stroke: "hsl(" + (220 - 220 * Math.max(0, Math.min(1, f))) + ",85%,58%)", "stroke-width": 4, "stroke-linecap": "round" }, map);
    }
    var dot = el("circle", { r: 7, class: "lp-dot" }, map);

    var CW = 640, CH = 120;
    var chart = el("svg", { viewBox: "0 0 " + CW + " " + CH, preserveAspectRatio: "none", class: "lp-chart", role: "img", "aria-label": "Speed and lateral g over the lap" }, fig);
    function cx(t) { return t / lapT * CW; }
    var speedD = pts.map(function (p, i) { return (i ? "L" : "M") + cx(p.t).toFixed(1) + " " + (CH - 6 - p.v / 190 * (CH - 12)).toFixed(1); }).join("");
    var gD = pts.map(function (p, i) { return (i ? "L" : "M") + cx(p.t).toFixed(1) + " " + (CH - 6 - Math.min(p.g, 2) / 2 * (CH - 12)).toFixed(1); }).join("");
    el("path", { d: gD, class: "lp-g-line" }, chart);
    el("path", { d: speedD, class: "lp-speed-line" }, chart);
    var cursor = el("line", { x1: 0, x2: 0, y1: 0, y2: CH, class: "lp-cursor" }, chart);

    var legend = document.createElement("div"); legend.className = "lp-legend";
    legend.innerHTML = '<span class="k-speed">Speed</span><span class="k-g">Lateral g</span><span class="lp-hint">Drag the chart to scrub</span>';
    fig.appendChild(legend);
    if (caption) fig.appendChild(caption);

    var tEl = top.querySelector(".lp-time"), vEl = top.querySelector(".lp-speed b"), gEl = top.querySelector(".lp-g b"), btn = top.querySelector(".lp-play");

    function show(idx) {
      var p = pts[idx];
      dot.setAttribute("cx", mx(p.x)); dot.setAttribute("cy", my(p.y));
      var X = cx(p.t); cursor.setAttribute("x1", X); cursor.setAttribute("x2", X);
      tEl.textContent = fmtT(p.t); vEl.textContent = Math.round(p.v); gEl.textContent = p.g.toFixed(1);
    }

    // ── playback: real time, loops; drag to scrub ──
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var playing = !reduced, pos = 0, last = performance.now(), visible = true, dragging = false;
    function setPlaying(p) { playing = p; btn.textContent = p ? "Pause" : "Play"; btn.setAttribute("aria-label", p ? "Pause" : "Play"); }
    setPlaying(playing);
    btn.addEventListener("click", function () { setPlaying(!playing); });
    function scrub(e) {
      var r = chart.getBoundingClientRect();
      pos = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 0.999) * n;
      show(Math.floor(pos));
    }
    chart.addEventListener("pointerdown", function (e) { dragging = true; setPlaying(false); chart.setPointerCapture(e.pointerId); scrub(e); });
    chart.addEventListener("pointermove", function (e) { if (dragging) scrub(e); });
    chart.addEventListener("pointerup", function () { dragging = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(fig);
    function tick(now) {
      var dt = Math.max(0, Math.min((now - last) / 1000, 0.1)); last = now;
      if (playing && visible && !document.hidden) { pos = (pos + dt * hz) % n; show(Math.floor(pos)); }
      requestAnimationFrame(tick);
    }
    show(0);
    requestAnimationFrame(tick);
  }

  document.querySelectorAll("[data-lap-src]").forEach(function (fig) {
    fetch(fig.dataset.lapSrc).then(function (r) { return r.json(); }).then(function (d) { build(fig, d); })
      .catch(function () { var p = document.createElement("p"); p.className = "lp-error"; p.textContent = "The lap data couldn't be loaded."; fig.insertBefore(p, fig.firstChild); });
  });
})();
