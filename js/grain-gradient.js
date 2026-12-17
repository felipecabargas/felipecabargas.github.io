/*!
 * grain-gradient.js — animated grainy WebGL gradient backgrounds. No dependencies.
 *
 *   <div data-grain-gradient="aurora"></div>          // auto-mounts on load
 *   GrainGradient.mount(el, { preset: "ribbon", palette: "ember" })
 *
 * Presets:  halo, ribbon, bloom, tide, beams, aurora
 * Palettes: ember, violet, glacier, acid, mono, aurora  (or colors: ["#hex","#hex","#hex"])
 */
(function (root) {
  "use strict";
  var PRESETS = { halo: 0, ribbon: 1, bloom: 2, tide: 3, beams: 4, aurora: 5 };
  var DEFAULT_PALETTE = { halo: "ember", ribbon: "ember", bloom: "ember", tide: "ember", beams: "ember", aurora: "aurora" };
  var PALETTES = {
    ember:   [[1.00,0.30,0.12],[0.25,0.55,1.00],[1.00,0.85,0.70]],
    violet:  [[0.62,0.20,1.00],[1.00,0.35,0.60],[1.00,0.85,1.00]],
    glacier: [[0.10,0.45,1.00],[0.30,1.00,0.90],[0.90,1.00,1.00]],
    acid:    [[0.55,1.00,0.15],[0.05,0.55,0.50],[1.00,1.00,0.80]],
    mono:    [[0.80,0.80,0.80],[0.35,0.35,0.40],[1.00,1.00,1.00]],
    aurora:  [[0.15,1.00,0.55],[0.50,0.25,1.00],[0.75,1.00,0.90]]
  };
  var DEFAULTS = { preset: "aurora", palette: null, colors: null, grain: 0.06, speed: 0.8,
                   background: "#050505", fps: 60, pauseOffscreen: true, maxDpr: 2 };

  var VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }";
  var FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform float uMode;
uniform float uMode2;
uniform float uMix;
uniform float uGrain;
uniform vec3  uA, uB, uC, uBg;

float lum0(vec3 c){ return clamp(dot(c,vec3(.299,.587,.114))*3.,0.,1.); }
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.1; a*=.5; } return v; }
vec2 warp(vec2 p, float t, float amt){
  return p + amt*vec2(fbm(p*1.1+vec2(t*.07,0.))-.5, fbm(p*1.1+vec2(5.2,-t*.06))-.5);
}

// Each mode returns (core, edge, hot)
vec3 halo(vec2 p, float t){
  p = warp(p, t, .25);
  vec2 c = vec2(.15*sin(t*.11), -1.55 + .05*sin(t*.17));
  float R = 1.35;
  float d = length(p-c) - R;                       // >0 outside the disc
  float ang = atan(p.y-c.y, p.x-c.x);
  float fade = smoothstep(.15, 1.0, sin(ang)) ;    // strongest at the top of the arc
  float edge = exp(-pow(d/.045, 2.)) * fade;
  float core = exp(-max(d,0.)*3.2) * step(0.,d) * fade * (.7+.3*sin(ang*3.+t*.4));
  core += exp(-pow(d/.25,2.))*.35*fade;
  float inner = smoothstep(0., -.35, d);           // eclipse: dark inside
  core *= 1.-inner*.9;
  return vec3(core, edge*1.4, pow(edge,3.)*.8);
}

vec3 ribbon(vec2 p, float t){
  p = warp(p, t, .25);
  vec2 c = vec2(1.45 + .12*sin(t*.13), -1.25 + .1*cos(t*.11));
  float R = 2.05 + .08*sin(t*.09);
  float d = length(p-c) - R;
  float ang = atan(p.y-c.y, p.x-c.x);
  float along = ang*2.2 + t*.25;
  float w = .38 + .14*sin(along) + .06*sin(along*2.3 - t*.3);      // width
  float twist = sin(along*.8 - t*.2);                               // which side the edge light sits on
  float n = d / w;
  float tail = smoothstep(-.7, .6, p.y + p.x*.35 + 1.15);           // fade toward lower end
  float core = exp(-n*n*1.6) * tail;
  float edge = exp(-pow((n + .95*twist)/.35, 2.)) * tail;
  float hot  = exp(-pow(n/.18,2.)) * smoothstep(.2,1.,twist) * tail * .6;
  return vec3(core, edge, hot);
}

vec3 bloom(vec2 p, float t){
  p = warp(p, t, .6);
  float core = 0., edge = 0.;
  for (int i=0; i<4; i++){
    float fi = float(i);
    vec2 c = vec2(sin(t*.07*(1.+fi*.3)+fi*1.7)*.9, cos(t*.06*(1.+fi*.2)+fi*2.3)*.6);
    float r = length(p-c);
    float g = exp(-r*r*(2.2+fi*.6));
    if (mod(fi,2.)<1.) core += g; else edge += g;
  }
  return vec3(core*.9, edge*.9, pow(core*edge,2.)*.5);
}

vec3 tide(vec2 p, float t){
  p = warp(p, t, .3);
  float y = .25*sin(p.x*1.6 + t*.35) + .12*sin(p.x*3.1 - t*.27);
  float w = .18 + .14*(.5+.5*sin(p.x*1.3 - t*.4));
  float d = (p.y - y) / w;
  float core = exp(-d*d*1.4);
  float edge = exp(-pow((d+1.)/.4,2.));
  float hot  = exp(-pow((d-.2)/.25,2.)) * (.5+.5*sin(p.x*2.-t*.5)) * .5;
  return vec3(core, edge, hot);
}

vec3 beams(vec2 p, float t){
  vec2 o = vec2(-1.1, 1.25);
  vec2 q = p - o;
  float ang = atan(q.y, q.x);
  float r = length(q);
  float rays = 0.;
  rays += pow(.5+.5*sin(ang*9.  + t*.12 + fbm(vec2(ang*3., t*.05))*4.), 6.);
  rays += pow(.5+.5*sin(ang*17. - t*.09), 10.)*.6;
  float spread = smoothstep(-2.2, -.6, ang) * smoothstep(.3, -.9, ang);
  float reach = exp(-r*.55) ;
  float core = rays * spread * reach * 1.4 + exp(-r*r*.9)*.6;
  float edge = exp(-r*r*.25) * spread * .45;
  return vec3(core, edge, exp(-r*r*3.)*.8);
}

// ── Aurora, modelled on the real thing ──
// A curtain is a thin sheet hanging along the magnetic field, folded in long smooth waves.
// Brightness with height follows how incoming electrons deposit energy in the air: a
// Chapman profile, with a sharp lower border (~100 km), a peak, and a long fade upward.
// Colour follows altitude: a thin N2 fringe at the bottom (uC), the 557.7 nm oxygen green
// in the main band (uA), and the diffuse 630 nm oxygen glow high above it (uB).
// Rays are field-aligned, so they vary along the curtain but not up it; brighter rays reach higher.
float n1(float x){ float i = floor(x), f = fract(x); float u = f*f*f*(f*(f*6.-15.)+10.);
  return mix(hash(vec2(i, 3.7)), hash(vec2(i+1., 3.7)), u); }
float chapman(float z){ return exp(1. - z - exp(-z)); }          // peaks at 1 when z = 0
vec3 aurora(vec2 p, float t){
  float green = 0., high = 0., fringe = 0.;
  for (int i=0; i<3; i++){
    float fi = float(i);
    float depth = 1. - fi*.28;                                   // farther curtains: lower, flatter, dimmer
    float x = p.x + fi*4.3;
    // the fold: two long waves plus a slow wander, nothing finer
    float fold = .55*sin(x*.9 + t*.06 + fi*1.7)
               + .25*sin(x*1.9 - t*.045 + fi*4.1)
               + .35*(n1(x*.55 + t*.03 + fi*9.) - .5);
    float base = -.30 + fi*.20 + fold*.42*depth;
    float d = (p.y - base) / depth;                              // height above the lower border
    // field-aligned rays: smooth bands along the curtain that drift sideways
    float s = x*(4.5 + fi*1.5) - t*(.10 + fi*.03) + .8*sin(x*.7 + t*.05);
    float ray = .55*n1(s) + .30*n1(s*2.13 + 5.) + .15*n1(s*4.31 + 9.);
    ray = smoothstep(.15, .85, ray);
    float reach = .55 + .75*ray;                                 // bright rays stand taller
    // the curtain fades in and out along its length, softly
    float env = smoothstep(.15, .75, n1(x*.35 - t*.015 + fi*13.));
    float w = env*(1. - fi*.22);
    // below the border the fall-off is the same everywhere (the atmosphere stops the electrons);
    // above it, each ray sets how far the light reaches
    float H = d < 0. ? .035 + fi*.045 : .085*reach;       // farther curtains: softer border (more air in between)
    green  += chapman(d/H - .35) * (.55 + .45*ray) * w;
    high   += chapman((d - .32*reach)/(.20*reach)) * (.30 + .20*ray) * w;
    fringe += exp(-pow((d - .02)/.035, 2.)) * (.3 + .7*ray) * w * .32 * depth*depth;
  }
  return vec3(green*1.25, high*.8, fringe);
}

vec3 shade(float mode, vec2 p, float t){
  if      (mode < .5) return halo(p, t);
  else if (mode < 1.5) return ribbon(p, t);
  else if (mode < 2.5) return bloom(p, t);
  else if (mode < 3.5) return tide(p, t);
  else if (mode < 4.5) return beams(p, t);
  return aurora(p, t);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y * 2.;     // y in [-1,1]
  float t = uTime;

  vec3 m = shade(uMode, p, t);
  if (uMix < .999) m = mix(shade(uMode2, p, t), m, smoothstep(0., 1., uMix));   // crossfade between presets

  vec3 col = uA*m.x + uB*m.y + uC*m.z;
  col = 1. - exp(-col*1.35);                               // soft tone map
  col = col + uBg*(1.-col);                                // background colour
  col *= 1. - .35*dot(uv-.5, uv-.5)*2.;                    // vignette
  float isA = step(4.5, uMode) * smoothstep(0.,1.,uMix) + step(4.5, uMode2) * (1.-smoothstep(0.,1.,uMix));
  if (isA > 0.){                                           // night sky + faint stars for Aurora
    vec2 cell = floor(gl_FragCoord.xy/2.);
    float st = step(.9975, hash(cell)) * (.5+.5*sin(t*2. + hash(cell+3.)*30.));
    col += isA*(vec3(.005,.012,.03)*(1.-uv.y) + st*.35*(1.-lum0(col)));
  }

  // film grain (animated, luminance-weighted so blacks stay deep)
  float g = hash(gl_FragCoord.xy + fract(t*7.13)*vec2(311.7,183.3)) - .5;
  float lum = dot(col, vec3(.299,.587,.114));
  col += g * uGrain * (.35 + .9*sqrt(lum));
  gl_FragColor = vec4(clamp(col,0.,1.), 1.);
}`;

  function hex(h) {
    h = String(h).replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function resolveColors(o) {
    if (o.colors && o.colors.length >= 2) {
      var c = o.colors.map(function (x) { return typeof x === "string" ? hex(x) : x; });
      if (c.length === 2) c.push([1, 1, 1]);
      return c;
    }
    var name = o.palette || DEFAULT_PALETTE[o.preset] || "ember";
    return (PALETTES[name] || PALETTES.ember).map(function (v) { return v.slice(); });
  }
  function cssFallback(el, cols) {
    var rgb = function (v) { return "rgb(" + v.map(function (x) { return Math.round(x * 255); }).join(",") + ")"; };
    el.style.backgroundImage = "radial-gradient(ellipse at 60% 40%, " + rgb(cols[0]) + " 0%, " + rgb(cols[1]) + " 35%, transparent 75%)";
  }

  function mount(el, opts) {
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("GrainGradient: element not found");
    if (el.__grainGradient) el.__grainGradient.destroy();
    var o = {}; for (var k in DEFAULTS) o[k] = DEFAULTS[k]; for (k in (opts || {})) if (opts[k] != null) o[k] = opts[k];
    if (!(o.preset in PRESETS)) o.preset = "aurora";

    // container: canvas fills it, content stays above
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    if (el !== document.body) el.style.isolation = "isolate";
    el.style.backgroundColor = o.background;
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = (el === document.body ? "position:fixed;" : "position:absolute;") +
      "inset:0;width:100%;height:100%;display:block;z-index:-1;pointer-events:none;";
    el.insertBefore(canvas, el.firstChild);

    var cur = resolveColors(o), target = cur.map(function (v) { return v.slice(); });
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) { canvas.remove(); cssFallback(el, cur); return { set: function(){}, destroy: function(){}, canvas: null }; }

    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uRes","uTime","uMode","uMode2","uMix","uGrain","uA","uB","uC","uBg"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var reduced = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var t = 20, last = performance.now(), lastDraw = 0, raf = 0, visible = true, alive = true;
    var shown = PRESETS[o.preset], prev = shown, mixT = 1;

    function resize() {
      var dpr = Math.min(root.devicePixelRatio || 1, o.maxDpr);
      var w = Math.max(1, Math.floor(canvas.clientWidth * dpr)), h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw(dt) {
      resize();
      var want = PRESETS[o.preset];
      if (want !== shown) { prev = shown; shown = want; mixT = 0; }
      mixT = Math.min(mixT + dt / 1.6, 1);
      for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) cur[i][j] += (target[i][j] - cur[i][j]) * Math.min(dt * 1.5, 1);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uMode, shown); gl.uniform1f(U.uMode2, prev); gl.uniform1f(U.uMix, mixT);
      gl.uniform1f(U.uGrain, o.grain);
      gl.uniform3fv(U.uA, cur[0]); gl.uniform3fv(U.uB, cur[1]); gl.uniform3fv(U.uC, cur[2]);
      gl.uniform3fv(U.uBg, hex(o.background));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min((now - last) / 1000, 0.1); last = now;
      if (!visible || document.hidden) return;
      if (now - lastDraw < 1000 / o.fps - 1) return;
      var step = Math.min((now - lastDraw) / 1000, 0.1); lastDraw = now;
      if (!reduced) t += step * o.speed;
      draw(step);
    }
    draw(0);
    if (!reduced) raf = requestAnimationFrame(frame);

    var io = null;
    if (o.pauseOffscreen && "IntersectionObserver" in root) {
      io = new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }); io.observe(el);
    }
    var ro = "ResizeObserver" in root ? new ResizeObserver(function () { if (reduced) draw(0); }) : null;
    if (ro) ro.observe(el);
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cssFallback(el, cur); });

    var api = {
      canvas: canvas,
      set: function (n) {
        for (var k in n) o[k] = n[k];
        if ("preset" in n || "palette" in n || "colors" in n) {
          target = resolveColors(o);
        }
        if (reduced) draw(0);
      },
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        if (io) io.disconnect(); if (ro) ro.disconnect();
        var ext = gl.getExtension("WEBGL_lose_context"); if (ext) ext.loseContext();
        canvas.remove(); delete el.__grainGradient;
      }
    };
    el.__grainGradient = api;
    return api;
  }

  function autoInit() {
    var nodes = document.querySelectorAll("[data-grain-gradient]");
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], d = n.dataset;
      if (n.__grainGradient) continue;
      mount(n, {
        preset: d.grainGradient || undefined,
        palette: d.palette || undefined,
        colors: d.colors ? d.colors.split(",").map(function (s) { return s.trim(); }) : undefined,
        grain: d.grain != null ? parseFloat(d.grain) : undefined,
        speed: d.speed != null ? parseFloat(d.speed) : undefined,
        background: d.background || undefined
      });
    }
  }

  var GrainGradient = { mount: mount, autoInit: autoInit, presets: Object.keys(PRESETS), palettes: Object.keys(PALETTES) };
  if (typeof module === "object" && module.exports) module.exports = GrainGradient;
  root.GrainGradient = GrainGradient;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoInit); else autoInit();
  }
})(typeof window !== "undefined" ? window : this);
