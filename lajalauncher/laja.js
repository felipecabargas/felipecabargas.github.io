/* The page behaves like the launcher: one list, and an alphabet that bends around your finger. */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = document.documentElement.lang;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  $$(".langs a").forEach(function (a) { a.addEventListener("click", function () { try { localStorage.setItem("laja-lang", a.hreflang); } catch (e) {} }); });

  // ── Clock ──
  (function tick() {
    var now = new Date();
    $$("#time, .up .time").forEach(function (el) { el.textContent = now.toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit", hour12: false }); });
    var day = now.toLocaleDateString(lang === "en" ? "en-GB" : lang, { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
    $$("#date, .up .date").forEach(function (el) { el.textContent = day.charAt(0).toUpperCase() + day.slice(1); });
    setTimeout(tick, 60000 - now % 60000);
  })();

  // ── Waterfall ──
  // Vertical lines fall over a ledge. Where they cross the letters of the name they turn white, and they part around the pointer
  // with the same curve as the alphabet.
  var canvas = $("#water"), hero = $(".hero");
  var gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (gl) (function () {
    var frag = "precision highp float;uniform vec2 R;uniform vec3 M;uniform float T,F,S,E;uniform sampler2D N;" +
      "float h(float n){return fract(sin(n*127.1)*43758.5453);}" +
      "float part(float x,float y){float d=x-M.x,k=R.y*.16;return x-M.z*S*9.*exp(-y*y/(2.*k*k))*exp(-abs(d)/(S*15.))*d/(abs(d)+S*2.);}" +
      "void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float y=p.y-M.y;" +
      "float x=part(p.x,y),grow=abs(part(p.x+1.,y)-x),c=floor(x/S);" +
      // Distance to the line in screen pixels, so lines keep their thickness and only the gaps open.
      "float f=abs(fract(x/S)-.5)/max(grow,.02);" +
      "float a=h(c),b=h(c+71.),cx=(c+.5)*S,u=(cx-R.x*.5)/(R.x*.5);" +
      "float top=R.y*(.13+.11*u*u+.012*a),end=R.y*(.64+.17*b);" +
      "end=min(end,mix(top,R.y*1.1,clamp(F*1.5-.5*a,0.,1.)));" +
      "float m=texture2D(N,vec2(cx/R.x,p.y/R.y)).r;" +
      "float s=fract(p.y/(R.y*(.35+.5*b))-T*(.10+.16*a)+a*9.);s=smoothstep(.0,.9,s)*smoothstep(1.,.96,s);" +
      "float w=mix(.13+.06*s,.36,m);float px=1./S;float line=1.-smoothstep(w-px*.6,w+px*.6,f);" +
      "float cap=smoothstep(0.,S*.4,p.y-top)*max(smoothstep(0.,S*.4,end-p.y),m*step(1.,F));" +
      "vec3 deep=vec3(.055,.231,.227),dim=vec3(.10,.36,.345),mint=vec3(.494,.784,.741),foam=vec3(.945,.965,.957);" +
      "vec3 col=mix(mix(dim,mint,s*s*.75),mix(foam*.86,foam,s),m);" +
      "gl_FragColor=vec4(mix(deep,col,line*cap*(1.-.72*(1.-m)*smoothstep(R.x-E*1.15,R.x-E*.8,p.x))),1.);}";
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
    var u = {}; ["R", "M", "T", "F", "S", "N", "E"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

    var W, H, dpr, at = { x: 0, y: 0, z: 0 }, to = { x: 0, y: 0, z: 0 }, visible = true, started = performance.now();
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.width = Math.round(hero.clientWidth * dpr); H = canvas.height = Math.round(hero.clientHeight * dpr);
      gl.viewport(0, 0, W, H);
      var t = document.createElement("canvas"); t.width = W; t.height = H;
      var c = t.getContext("2d"), px = 1000;
      c.fillStyle = "#000"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff";
      c.font = "500 " + px + "px 'Laja Narrow'";
      var m = c.measureText("Laja"), ink = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      px *= Math.min(W * .74 / m.width, H * .62 / ink);
      c.font = "500 " + px + "px 'Laja Narrow'"; m = c.measureText("Laja");
      c.fillText("Laja", (W - m.width) / 2 - W * .015, H * .49 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
      if (still) draw(4000);
    }
    function draw(now) {
      var t = (now - started) / 1000;
      if (!to.z && !still) { at.x = W * (.5 + .34 * Math.sin(t * .31 + 2)); at.y = H * (.5 + .2 * Math.sin(t * .47)); at.z += (.55 - at.z) * .02; }
      else { at.x += (to.x - at.x) * .16; at.y += (to.y - at.y) * .16; at.z += (to.z - at.z) * .09; }
      gl.uniform2f(u.R, W, H); gl.uniform3f(u.M, at.x, at.y, at.z); gl.uniform1f(u.T, t);
      gl.uniform1f(u.F, still ? 1 : 1 - Math.pow(1 - clamp(t / 1.9, 0, 1), 2)); gl.uniform1f(u.S, (innerWidth < 700 ? 6 : clamp(innerWidth / 170, 7, 11)) * dpr);
      gl.uniform1f(u.E, $(".rail").clientWidth * dpr);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(now) { if (visible) draw(now); requestAnimationFrame(loop); }
    hero.addEventListener("pointermove", function (e) { to.x = e.clientX * dpr; to.y = (e.clientY - hero.getBoundingClientRect().top) * dpr; if (!to.z && at.z < .1) { at.x = to.x; at.y = to.y; } to.z = 1; if (still) { at.x = to.x; at.y = to.y; at.z = 1; draw(4000 + started); } });
    hero.addEventListener("pointerleave", function () { to.z = 0; });
    addEventListener("resize", size);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
    document.fonts.load("500 100px 'Laja Narrow'", "Laja").then(function () { size(); started = performance.now(); if (!still) requestAnimationFrame(loop); });
  })();
  else hero.classList.add("plain");

  // ── Each section spills over the next, line by line ──
  var blocks = $$(".hero, .entry, footer");
  var falls = $$(".fall").map(function (svg, n) { return { svg: svg, path: $("path", svg), from: blocks[n], seed: n * 17.3 }; });
  function spill() {
    var gap = clamp(innerWidth / 38, 17, 36), wide = gap * .54, count = Math.ceil(innerWidth / gap);
    falls.forEach(function (f) {
      var top = f.svg.getBoundingClientRect().top;
      if (top > innerHeight + 10 || top < -280) return;
      var grown = still ? .8 : clamp((innerHeight - top) / (innerHeight * .95), 0, 1), d = "";
      if (innerWidth < 960 && f.svg.parentNode.id === "tabletop") grown *= .5; // That section's heading sits higher.
      for (var i = 0; i < count; i++) {
        // One slow wave with a small ripple, short where the alphabet is.
        var x = (i + .5) / count, wave = .5 + .5 * Math.sin(x * (5 + f.seed % 3) + f.seed), long = 24 + 150 * wave * wave + (i % 2 ? 16 : 0);
        if ((i + 1) * gap > innerWidth - rail.clientWidth * .95) long = 14;
        d += "M" + ((i + .5) * gap).toFixed(1) + ",-20V" + (long * grown - wide / 2).toFixed(1);
      }
      f.path.setAttribute("d", d); f.path.setAttribute("stroke-width", wide);
    });
  }
  falls.forEach(function (f) { f.path.setAttribute("stroke", getComputedStyle(f.from).getPropertyValue("--bg") || "#0e3b3a"); f.path.setAttribute("stroke-linecap", "round"); });

  // ── Alphabet ──
  var rail = $(".rail"), curve = $("path", rail), links = $$("a", rail), bubble = $(".bubble", rail), list = $(".index ol"), items = $$(".index li");
  var sections = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var finger = 0, bend = 0, goal = 0, held = null, current = -1, busy = false;
  function rest(i) { return (i + .5) / links.length; }
  function shape() {
    var h = rail.clientHeight, wide = h * .13, far = Math.min(118, innerWidth * .2) * bend, d = "";
    var out = function (y) { var t = (y - finger) / wide; return far * Math.exp(-t * t / 2); };
    for (var y = 0; y <= h; y += 6) d += (y ? "L" : "M") + (256 - 9 - out(y)).toFixed(1) + "," + y;
    curve.setAttribute("d", d);
    links.forEach(function (a, i) { var y = rest(i) * h; a.style.top = y + "px"; a.style.transform = "translateX(" + -out(y) * 1.02 + "px)"; });
    bubble.style.transform = "translateY(" + finger + "px)";
  }
  function ease() { bend += (goal - bend) * (still ? 1 : .2); shape(); if (Math.abs(goal - bend) > .003) requestAnimationFrame(ease); else { bend = goal; busy = false; shape(); } }
  function bendTo(v) { goal = v; if (!busy) { busy = true; requestAnimationFrame(ease); } else shape(); }
  function hold(e) {
    var box = rail.getBoundingClientRect(); finger = clamp(e.clientY - box.top, 0, box.height);
    var i = clamp(Math.floor(finger / box.height * links.length), 0, links.length - 1);
    if (i !== held) {
      held = i; bubble.textContent = links[i].textContent; if (navigator.vibrate) try { navigator.vibrate(6); } catch (x) {}
      items.forEach(function (li, n) { li.classList.toggle("on", n === i); }); list.style.transform = "translateY(" + -items[i].offsetTop + "px)";
    }
    shape();
  }
  rail.addEventListener("pointerdown", function (e) { if (e.button) return; e.preventDefault(); rail.setPointerCapture(e.pointerId); document.body.classList.add("held"); held = null; hold(e); bendTo(1); });
  rail.addEventListener("pointermove", function (e) {
    if (document.body.classList.contains("held")) return hold(e);
    if (e.pointerType === "mouse") { finger = e.clientY - rail.getBoundingClientRect().top; bendTo(.42); shape(); }
  });
  rail.addEventListener("pointerleave", function () { if (!document.body.classList.contains("held")) bendTo(0); });
  function release(go) {
    if (!document.body.classList.contains("held")) return;
    if (go && held !== null) { sections[held].scrollIntoView({ behavior: "instant" }); history.replaceState(null, "", links[held].hash); }
    document.body.classList.remove("held"); held = null; bendTo(0);
  }
  rail.addEventListener("pointerup", function () { release(true); });
  rail.addEventListener("pointercancel", function () { release(false); });
  rail.addEventListener("click", function (e) { if (e.detail) e.preventDefault(); }); // Mouse and touch are handled above. Keyboard follows the links.

  function where() {
    var mid = innerHeight * .5, i = -1;
    sections.forEach(function (s, n) { if (s.getBoundingClientRect().top <= mid) i = n; });
    var end = $("footer").getBoundingClientRect().top <= mid;
    var at = end ? -1 : i;
    // Each letter takes the ink of whatever is behind it, so it stays readable where two sections meet.
    var tops = blocks.map(function (b) { return b.getBoundingClientRect().top; }), box = rail.getBoundingClientRect();
    var ink = function (y) { var n = 0; tops.forEach(function (t, k) { if (t <= y) n = k; }); return getComputedStyle(blocks[n]).getPropertyValue("--ink") || "#f1f6f4"; };
    links.forEach(function (a, n) { a.style.setProperty("--here", ink(box.top + rest(n) * box.height)); });
    rail.style.setProperty("--rail-ink", ink(mid));
    if (at !== current) { current = at; links.forEach(function (a, n) { if (n === at) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }
  }
  var queued = false;
  function scrolled() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; spill(); where(); unfold(); stand(); }); } }
  addEventListener("scroll", scrolled, { passive: true });
  addEventListener("resize", function () { shape(); scrolled(); });

  // ── Describe ──
  var typed = $(".typed"), made = $(".made"), asks = $$(".asks button"), typing, glasses = 5;
  var words = JSON.parse($("#words").textContent);
  var makers = {
    water: function () {
      var bars = ""; for (var i = 0; i < 8; i++) bars += "<i" + (i < glasses ? ' class="on"' : "") + "></i>";
      made.innerHTML = '<div class="row"><div><div class="n">' + glasses + "<i> / 8</i></div>" + words.glasses + '</div><div class="pm"><button type="button" aria-label="' + words.less + '">−</button><button type="button" aria-label="' + words.more + '">+</button></div></div><div class="bars">' + bars + "</div>";
      $$("button", made).forEach(function (b, n) { b.onclick = function () { glasses = clamp(glasses + (n ? 1 : -1), 0, 8); makers.water(); $$("button", made)[n].focus({ preventScroll: true }); }; });
    },
    year: function () { var p = passed(); made.innerHTML = '<div class="row"><div><div class="n">' + Math.floor(p * 100) + "<i>%</i></div>" + words.year.replace("{y}", new Date().getFullYear()) + "</div>" + ring(p) + "</div>"; },
    today: function () { made.innerHTML = words.todo.map(function (t) { return '<label><input type="checkbox"><span>' + t + "</span></label>"; }).join(""); }
  };
  function passed() { var n = new Date(), y = n.getFullYear(), a = new Date(y, 0, 1); return (n - a) / (new Date(y + 1, 0, 1) - a); }
  function ring(p) { return '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="' + (p * 100).toFixed(1) + ' 100"/></svg>'; }
  function ask(b) {
    asks.forEach(function (o) { o.setAttribute("aria-pressed", o === b); });
    clearInterval(typing); var text = b.textContent, n = still ? text.length : 0;
    typed.textContent = text.slice(0, n); if (still) return makers[b.dataset.make]();
    typing = setInterval(function () { typed.textContent = text.slice(0, ++n); if (n >= text.length) { clearInterval(typing); makers[b.dataset.make](); } }, 26);
  }
  asks.forEach(function (b) { b.addEventListener("click", function () { ask(b); }); });
  makers.water();

  // ── Wallpaper fade ──
  var fade = $("#fade");
  function setFade(input) { fade.dataset.mode = input.dataset.mode; fade.style.setProperty("--amount", input.value / 100); $("output", input.parentNode).textContent = input.value + "%"; where(); }
  $$("#fade input").forEach(function (i) { i.addEventListener("input", function () { setFade(i); }); i.addEventListener("focus", function () { setFade(i); }); i.addEventListener("pointerdown", function () { setFade(i); }); });

  // ── Foldables: opens as it comes into view, or by hand ──
  var phone = $(".phone"), crease = $("#crease"), byHand = false;
  function open(v) { phone.style.setProperty("--open", v); $(".stage").style.setProperty("--open", v); }
  crease.addEventListener("input", function () { byHand = true; open(crease.value / 100); });
  function unfold() {
    if (byHand) return;
    var box = phone.getBoundingClientRect(), v = clamp((innerHeight * .92 - box.top) / (innerHeight * .62), 0, 1);
    v = still ? 1 : v * v * (3 - 2 * v); crease.value = v * 100; open(v);
  }

  // ── Side by side: opens when it comes into view, then on every tap ──
  var duo = $(".duo"), split = $(".split");
  function pair(open) { split.classList.toggle("open", open); duo.setAttribute("aria-expanded", open); }
  duo.addEventListener("click", function () { pair(!split.classList.contains("open")); });
  $(".swap").addEventListener("click", function () {
    pair(false);
    setTimeout(function () {
      split.classList.toggle("swapped");
      var icons = $(".pair", duo), names = duo.lastElementChild;
      icons.appendChild(icons.firstElementChild); names.textContent = names.textContent.split(" + ").reverse().join(" + ");
      setTimeout(function () { pair(true); }, 60);
    }, still ? 0 : 450);
  });
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); pair(true); } }, { threshold: .5 }).observe(split);

  // ── Tabletop: scrolling through the section folds the phone ──
  var tabletop = $("#tabletop"), onTable = $(".stand");
  function stand() {
    var box = tabletop.getBoundingClientRect(); if (!still && (box.top > innerHeight || box.bottom < 0)) return;
    var v = still ? 1 : clamp((-box.top / (box.height - innerHeight) - .1) / .68, 0, 1);
    v = v * v * (3 - 2 * v); onTable.style.setProperty("--bend", v.toFixed(4)); onTable.classList.toggle("standing", v > .6);
  }
  var keys = $$(".keys button"), track = $(".track i"), played = 37, playing = true;
  var icon = { pause: "M6 4h4v16H6zm8 0h4v16h-4z", play: "M7 4v16l13-8z" };
  keys[0].onclick = function () { played = 0; }; keys[2].onclick = function () { played = 0; };
  keys[1].onclick = function () { playing = !playing; $("path", keys[1]).setAttribute("d", playing ? icon.pause : icon.play); };
  setInterval(function () { if (playing && !still) played = (played + .12) % 100; track.style.width = played + "%"; }, 250);

  // ── Icons ──
  var look = $(".look");
  $$("#icons .pick button").forEach(function (b, n, all) { b.addEventListener("click", function () { look.dataset.icons = b.dataset.icons; all.forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); }); });
  $("#size").addEventListener("input", function () { look.style.setProperty("--size", this.value / 100); $("output", this.parentNode).textContent = this.value + "%"; });

  // ── Widgets: resize one, the rest make room ──
  var you = $(".w.you"), grip = $(".grip"), span = { x: 2, y: 2 }, drag;
  $("#gone").textContent = Math.floor(passed() * 100) + "%";
  $("svg", you).outerHTML = ring(passed()).replace(' class="ring"', "");
  function resize(x, y) {
    x = clamp(x, 1, 4); y = clamp(y, 1, 3); if (x === span.x && y === span.y) return;
    span = { x: x, y: y }; you.style.setProperty("--x", x); you.style.setProperty("--y", y);
    you.toggleAttribute("data-tiny", x === 1 && y === 1); you.toggleAttribute("data-tall", y > x || (x === y && x > 1));
    grip.setAttribute("aria-label", words.size.replace("{x}", x).replace("{y}", y));
  }
  you.toggleAttribute("data-tall", true);
  grip.addEventListener("pointerdown", function (e) { grip.setPointerCapture(e.pointerId); var b = you.getBoundingClientRect(); drag = { l: b.left, t: b.top, c: b.width / span.x }; });
  grip.addEventListener("pointermove", function (e) { if (drag) { var b = you.getBoundingClientRect(); resize(Math.round((e.clientX - b.left) / drag.c), Math.round((e.clientY - b.top) / drag.c)); } });
  ["pointerup", "pointercancel"].forEach(function (t) { grip.addEventListener(t, function () { drag = null; }); });
  grip.addEventListener("keydown", function (e) { var k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (k) { e.preventDefault(); resize(span.x + k[0], span.y + k[1]); } });

  shape(); scrolled();
  // Once, when the alphabet's own entry arrives, it shows what it does.
  if (!still) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting && !document.body.classList.contains("held")) { o.disconnect(); finger = rail.clientHeight * rest(0); bendTo(.8); setTimeout(function () { if (!document.body.classList.contains("held")) bendTo(0); }, 1100); } }, { threshold: .45 }).observe($("#alphabet"));
})();
