/* The castle, the fireworks, the parallax and the flying photos. */
window.MAGIC = (function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var $ = function (id) { return doc.getElementById(id); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ================= castle ================= */
  var TONE = {
    far:   { wall: "#e08fb9", light: "#efaccc", shade: "#c273a3", roof: "#6877c6", dark: "#505ca8", lit: "#8f9de2", trim: "#8a3f7a" },
    mid:   { wall: "#f8b9d2", light: "#ffd9e7", shade: "#e08fb4", roof: "#4d63be", dark: "#394a9b", lit: "#8095e4", trim: "#98306f" },
    front: { wall: "#ffd3e2", light: "#fff0f5", shade: "#f0a5c3", roof: "#3f57b5", dark: "#2e418f", lit: "#748adf", trim: "#8e1450" }
  };
  var GOLD = "#ffd27a", GOLD2 = "#dfa23c";

  function rect(x, y, w, h, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"/>'; }
  function path(d, f, extra) { return '<path d="' + d + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function arch(x, y, w, h, T) {
    var r = w / 2;
    return path("M" + (x - r) + " " + (y + h) + "V" + y + "Q" + (x - r) + " " + (y - r * 1.1) + " " + x + " " + (y - r * 2) + "Q" + (x + r) + " " + (y - r * 1.1) + " " + (x + r) + " " + y + "V" + (y + h) + "z", "url(#glow)", ' stroke="' + T.trim + '" stroke-width="' + Math.max(1.6, w * .24) + '"');
  }
  function finial(x, y, s) {
    return '<path d="M' + x + " " + (y + 3) + "V" + (y - s) + '" stroke="' + GOLD + '" stroke-width="' + Math.max(1.6, s * .14) + '" stroke-linecap="round"/><circle cx="' + x + '" cy="' + (y - s * .32) + '" r="' + s * .2 + '" fill="' + GOLD + '"/>';
  }
  function cone(x, y, rx, h, T) {
    var cx = rx * .44, cy = y - h * .26, sag = rx * .3;
    return path("M" + (x - rx) + " " + y + "Q" + (x - cx) + " " + cy + " " + x + " " + (y - h) + "Q" + (x + cx) + " " + cy + " " + (x + rx) + " " + y + "Q" + x + " " + (y + sag) + " " + (x - rx) + " " + y + "z", T.roof) +
      path("M" + x + " " + (y - h) + "Q" + (x + cx) + " " + cy + " " + (x + rx) + " " + y + "Q" + (x + rx * .6) + " " + (y + sag * .75) + " " + (x + rx * .22) + " " + (y + sag * .5) + "Q" + (x + rx * .14) + " " + (y - h * .4) + " " + x + " " + (y - h) + "z", T.dark) +
      path("M" + x + " " + (y - h) + "Q" + (x - cx) + " " + cy + " " + (x - rx) + " " + y + "L" + (x - rx * .66) + " " + (y + sag * .3) + "Q" + (x - rx * .24) + " " + (y - h * .32) + " " + x + " " + (y - h) + "z", T.lit) +
      '<path d="M' + (x - rx) + " " + y + "Q" + x + " " + (y + sag) + " " + (x + rx) + " " + y + '" fill="none" stroke="' + GOLD + '" stroke-width="' + Math.max(1.6, rx * .1) + '" stroke-linecap="round"/>';
  }
  /* one round tower with a flared top and a pointed roof; hang = a little turret stuck to a wall */
  function tower(o, tone) {
    var T = TONE[tone], x = o.x, t = o.top, w = o.w, h = w / 2, b = o.base || 646, e = Math.max(2.5, w * .14), g = Math.max(6, w * .34), s = "";
    s += rect(x - h, t, w, b - t, T.wall) + rect(x - h, t, w * .24, b - t, T.light) + rect(x + h - w * .32, t, w * .32, b - t, T.shade);
    if (o.hang) s += path("M" + (x - h) + " " + b + "h" + w + "L" + x + " " + (b + w * .95) + "z", T.shade) + '<circle cx="' + x + '" cy="' + (b + w * .95) + '" r="' + w * .12 + '" fill="' + GOLD + '"/>';
    s += path("M" + (x - h - e) + " " + (t - 1) + "h" + (w + 2 * e) + "v" + g * .5 + "L" + (x + h) + " " + (t + g) + "h" + -w + "L" + (x - h - e) + " " + (t + g * .5) + "z", T.light);
    s += path("M" + (x + h * .3) + " " + (t - 1) + "H" + (x + h + e) + "v" + g * .5 + "L" + (x + h) + " " + (t + g) + "H" + (x + h * .3) + "z", T.shade);
    s += rect(x - h, t + g, w, Math.max(1.4, w * .05), GOLD2);
    s += cone(x, t, h + e + 1.5, o.roof, T) + finial(x, t - o.roof, Math.max(9, w * .5));
    (o.win || []).forEach(function (y) { s += arch(x, y, w * .27, w * .36, T); });
    if (o.flag) s += path("M" + (x + 1) + " " + (t - o.roof - w * .52) + "q11-5 22 1-6 4 0 9-11-5-22 0z", "#ff7fb0");
    return s;
  }
  function wall(x1, x2, top, tone) {
    var T = TONE[tone], n = Math.max(2, Math.round((x2 - x1) / 17)), u = (x2 - x1) / n, d = "M" + x1 + " 646V" + top;
    for (var i = 0; i < n; i++) d += "h" + u * .28 + "v-9h" + u * .44 + "v9h" + u * .28;
    return path(d + "V646z", T.wall) + rect(x1, top + 5, x2 - x1, 3, T.shade) + rect(x1, top + 10, x2 - x1, 1.8, GOLD2);
  }
  function dormer(x, y, w, T) {
    return rect(x - w / 2, y, w, w * 1.05, T.light) + path("M" + (x - w * .72) + " " + y + "L" + x + " " + (y - w * 1.5) + "L" + (x + w * .72) + " " + y + "z", T.lit) + path("M" + x + " " + (y - w * 1.5) + "L" + (x + w * .72) + " " + y + "H" + x + "z", T.roof) + arch(x, y + w * .42, w * .42, w * .42, T);
  }
  function banner(x, y) {
    return path("M" + (x - 8) + " " + y + "h16v40l-8-8-8 8z", "#d63a7c") + rect(x - 10, y - 2, 20, 3.4, GOLD) + path("M" + x + " " + (y + 23) + "c-11-7-5-14 0-8 5-6 11 1 0 8z", "#ffd3e3");
  }

  function drawCastle() {
    var T = TONE.mid, F = TONE.front, L = [];
    L[0] = tower({ x: 214, top: 262, w: 27, roof: 96, win: [300] }, "far") + tower({ x: 390, top: 244, w: 27, roof: 100, win: [284] }, "far") +
      tower({ x: 256, top: 206, w: 22, roof: 88, win: [240] }, "far") + tower({ x: 350, top: 192, w: 22, roof: 92, win: [226] }, "far") +
      tower({ x: 166, top: 330, w: 24, roof: 80 }, "far") + tower({ x: 438, top: 322, w: 24, roof: 82 }, "far");

    // the great spire and the keep
    L[1] = tower({ x: 301, top: 176, w: 46, roof: 146, win: [214, 254], flag: 1 }, "mid") +
      tower({ x: 273, top: 206, w: 14, roof: 48, base: 236, hang: 1 }, "mid") + tower({ x: 329, top: 198, w: 14, roof: 50, base: 228, hang: 1 }, "mid") +
      rect(246, 318, 110, 330, T.wall) + rect(246, 318, 22, 330, T.light) + rect(326, 318, 30, 330, T.shade) +
      path("M238 320L266 250H336L364 320z", T.roof) + path("M301 250H336L364 320H314z", T.dark) + path("M238 320L266 250H276L254 320z", T.lit) +
      '<path d="M266 250H336M238 320H364" stroke="' + GOLD + '" stroke-width="3" stroke-linecap="round"/>' +
      dormer(275, 296, 15, T) + dormer(301, 288, 18, T) + dormer(327, 296, 15, T) +
      tower({ x: 246, top: 300, w: 20, roof: 66, base: 372, hang: 1, win: [328] }, "mid") + tower({ x: 356, top: 300, w: 20, roof: 66, base: 372, hang: 1, win: [328] }, "mid") +
      '<circle cx="301" cy="360" r="20" fill="' + GOLD2 + '"/><circle cx="301" cy="360" r="16" fill="url(#glow)"/>' + path("M301 371c-19-12-9-23 0-14 9-9 19 2 0 14z", "#c4246a") +
      arch(280, 412, 11, 18, T) + arch(301, 408, 13, 22, T) + arch(322, 412, 11, 18, T);

    // the wings
    L[2] = wall(150, 250, 456, "mid") + wall(352, 452, 448, "mid") +
      tower({ x: 196, top: 372, w: 42, roof: 112, win: [410, 452] }, "mid") + tower({ x: 408, top: 356, w: 42, roof: 118, win: [394, 438], flag: 1 }, "mid") +
      tower({ x: 232, top: 410, w: 22, roof: 66, win: [440] }, "mid") + tower({ x: 370, top: 402, w: 22, roof: 68, win: [432] }, "mid") +
      tower({ x: 140, top: 434, w: 32, roof: 84, win: [470] }, "mid") + tower({ x: 464, top: 424, w: 32, roof: 88, win: [460] }, "mid");

    // the front wall and the gatehouse
    L[3] = wall(74, 246, 536, "front") + wall(354, 526, 536, "front") +
      arch(116, 578, 11, 18, F) + arch(168, 578, 11, 18, F) + arch(200, 578, 11, 18, F) + arch(400, 578, 11, 18, F) + arch(432, 578, 11, 18, F) + arch(484, 578, 11, 18, F) +
      tower({ x: 74, top: 512, w: 42, roof: 88, win: [552], flag: 1 }, "front") + tower({ x: 526, top: 512, w: 42, roof: 88, win: [552], flag: 1 }, "front") +
      rect(244, 470, 112, 178, F.wall) + path("M238 472L300 416L362 472z", F.light) + path("M300 416L362 472H300z", F.shade) +
      '<path d="M236 473L300 414L364 473z" fill="none" stroke="' + GOLD + '" stroke-width="4" stroke-linejoin="round"/>' + path("M300 463c-20-13-10-25 0-15 10-10 20 2 0 15z", "#d63a7c") +
      tower({ x: 238, top: 482, w: 34, roof: 84, win: [518] }, "front") + tower({ x: 362, top: 482, w: 34, roof: 84, win: [518] }, "front") +
      banner(238, 546) + banner(362, 546) +
      path("M256 648V552Q256 512 300 490Q344 512 344 552V648z", GOLD) + path("M262 648V553Q262 518 300 498Q338 518 338 553V648z", "#8e1450") +
      path("M266 648V554Q266 523 300 505Q334 523 334 554V648z", "url(#glow)") +
      '<g class="door left">' + path("M266 648V554Q266 523 300 505V648z", "#d63a7c") + '<path d="M277 648V531M289 648V515M266 560H300M266 600H300" stroke="#a01355" stroke-width="2.2"/><circle cx="294" cy="582" r="3.4" fill="' + GOLD + '"/></g>' +
      '<g class="door right">' + path("M334 648V554Q334 523 300 505V648z", "#d63a7c") + '<path d="M323 648V531M311 648V515M334 560H300M334 600H300" stroke="#a01355" stroke-width="2.2"/><circle cx="306" cy="582" r="3.4" fill="' + GOLD + '"/></g>';

    $("castle").innerHTML = L.map(function (s, i) { return '<svg class="tier t' + i + '" viewBox="0 0 600 660" aria-hidden="true">' + s + "</svg>"; }).join("");
  }
  drawCastle();

  /* ================= sky: stars, fireworks, the arc of light ================= */
  var hero = $("top"), sky = $("sky"), ctx = sky.getContext("2d"), over = $("boom"), top2d = over.getContext("2d"), wet = false, W = 0, H = 0, heroH = 1, vh = 1, vw = 1;
  var stars = [], sparks = [], arcAt = 700, last = 0, t0 = 0;
  var TINT = ["#ffd27a", "#ffffff", "#ff9dc4", "#a9b8ff"];
  for (var i = 0; i < 70; i++) stars.push([Math.random(), Math.pow(Math.random(), 1.5) * .62, rnd(.6, 1.7), rnd(0, 6)]);

  function measure() {
    var k = Math.min(1.5, window.devicePixelRatio || 1);
    vh = window.innerHeight; vw = root.clientWidth; heroH = hero.offsetHeight; W = hero.clientWidth; H = heroH;
    sky.width = W * k; sky.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0);
    over.width = W * k; over.height = H * k; top2d.setTransform(k, 0, 0, k, 0, 0); top2d.lineCap = "round";
  }
  function boom(x, y, n, power) {
    var c = TINT[Math.floor(Math.random() * TINT.length)], c2 = TINT[Math.floor(Math.random() * TINT.length)];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, v = power * (i % 2 ? 1 : .62) * rnd(.92, 1.08);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, life: rnd(1.1, 1.7), age: 0, c: i % 2 ? c : c2, r: 2.4, trail: 1, top: 1 });
    }
  }
  /* a firework right where she taps the castle page */
  function light(e) {
    if (calm || e.target.closest("form") || hero.classList.contains("opening")) return;
    var b = hero.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, big = clamp(W * .3, 150, 270);
    if (sparks.length > 500) sparks.splice(0, 150);
    boom(x, y, 36, big); boom(x, y, 18, big * .5);
    for (var i = 0; i < 14; i++) sparks.push({ x: x, y: y, vx: rnd(-90, 90), vy: rnd(-110, 50), g: 90, life: rnd(.8, 1.8), age: 0, c: i % 2 ? "#fff" : "#ffd27a", r: rnd(1, 2.6), top: 1 });
  }
  function drawSky(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!t0) t0 = t;
    var now = t - t0, i, s, p;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    for (i = 0; i < stars.length; i++) {
      s = stars[i]; ctx.globalAlpha = calm ? .7 : .45 + .45 * Math.sin(now / 700 + s[3]);
      ctx.beginPath(); ctx.arc(s[0] * W, s[1] * H, s[2], 0, 7); ctx.fill();
    }
    if (calm) { ctx.globalAlpha = 1; return; }

    // the arc: a bright star that sweeps over the castle and leaves glitter behind
    p = (now - arcAt) / 1900;
    if (p > 1) { arcAt = now + 13000; }
    else if (p > 0) {
      var e = p * p * (3 - 2 * p), a = Math.PI * (1.02 - e * .96), ax = W / 2 + Math.cos(a) * castleH * .47, ay = H * .9 - castleH * .3 - Math.sin(a) * castleH * .74;
      for (i = 0; i < 4; i++) sparks.push({ x: ax + rnd(-3, 3), y: ay + rnd(-3, 3), vx: rnd(-14, 14), vy: rnd(-8, 16), g: 14, life: rnd(.7, 2), age: 0, c: i % 2 ? "#fff" : "#ffd27a", r: rnd(.7, 2.1) });
      ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; glint(ax, ay, 13);
    }
    if (wet) { top2d.clearRect(0, 0, W, H); wet = false; }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i]; s.age += dt;
      if (s.age > s.life) { sparks.splice(i, 1); continue; }
      s.vy += s.g * dt; if (s.trail) { s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      var c = s.top ? top2d : ctx; if (s.top) wet = true;
      c.globalAlpha = 1 - s.age / s.life; c.fillStyle = c.strokeStyle = s.c;
      if (s.trail) { c.lineWidth = s.r; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * .09, s.y - s.vy * .09); c.stroke(); }
      else { c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function glint(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .18 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
  }

  /* ================= parallax =================
     Scroll movement is handed to the browser (scroll timelines), so it stays in step with the page
     and never waits for this script. Older browsers get the same movement from frame() below. */
  // each hero layer: how far it lags behind the scroll, and how far it leans with the mouse
  var DEPTH = [[".castle", .3, -5], [".t0", .11, 13], [".t1", .07, 8], [".t2", .03, 4], [".c1", .5, 16], [".c2", .42, 22], [".c3", .36, 10], [".h1", .16, -9], [".h2", .05, -16], [".bush-l", .015, -30], [".bush-r", .015, -30]];
  var NATIVE = !!window.ViewTimeline && !!Element.prototype.animate;
  var layers = [], castleH = 400, drifts = [], lines = new Map(), mx = 0, my = 0, tx = 0, ty = 0, raf = 0;

  // move el from +amp to -amp while box crosses the screen; the hero instead goes from 0 down to amp as it leaves
  function drift(el, box, amp, unit, fade) { drifts.push({ el: el, box: box, amp: amp, unit: unit || "px", fade: fade }); }
  function ends(d) { var a = d.amp(d.box.offsetHeight); return d.box === hero ? [0, a] : [a, -a]; }
  function lay() {
    drifts.forEach(function (d) {
      d.ends = ends(d);
      if (!NATIVE) return;
      if (d.anim) d.anim.cancel();
      var line = lines.get(d.box);
      if (!line) lines.set(d.box, line = new ViewTimeline({ subject: d.box, axis: "block" }));
      var range = d.box === hero ? "exit" : "cover", f = [{ translate: "0 " + d.ends[0] + d.unit }, { translate: "0 " + d.ends[1] + d.unit }];
      d.anim = d.el.animate(f, { timeline: line, rangeStart: range + " 0%", rangeEnd: range + " 100%", fill: "both" });
      if (d.fade && !d.fading) d.fading = d.el.animate([{ opacity: 1 }, { opacity: 0, offset: .42 }, { opacity: 0 }], { timeline: line, rangeStart: "exit 0%", rangeEnd: "exit 100%", fill: "both" });
    });
  }
  function byHand() {
    var seen = new Map();
    drifts.forEach(function (d) { if (!seen.has(d.box)) seen.set(d.box, d.box.getBoundingClientRect()); });
    drifts.forEach(function (d) {
      var b = seen.get(d.box), t;
      if (b.bottom < -200 || b.top > vh + 200) return;
      t = clamp(d.box === hero ? -b.top / heroH : (vh - b.top) / (vh + b.height), 0, 1);
      d.el.style.translate = "0 " + (d.ends[0] + (d.ends[1] - d.ends[0]) * t).toFixed(2) + d.unit;
      if (d.fade) d.el.style.opacity = clamp(1 - t / .42, 0, 1).toFixed(2);
    });
  }
  function lean() {
    if (Math.abs(tx - mx) + Math.abs(ty - my) < .002) return;
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    layers.forEach(function (l) {
      l[0].style.setProperty("--px", (mx * l[1]).toFixed(2) + "px");
      l[0].style.setProperty("--py", (my * l[1] * .35).toFixed(2) + "px");
    });
  }
  function frame(t) {
    raf = 0;
    var inHero = window.pageYOffset < heroH;
    if (inHero) { drawSky(t); if (!calm) lean(); }
    if (!NATIVE && !calm) byHand();
    if (inHero && !calm && !doc.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ================= pages that hold still while she scrolls ================= */
  function ease(v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  /* keeps a section pinned and calls draw(distance), gliding towards the scroll position so a notchy mouse wheel still looks like one smooth pull */
  function pinned(sec, early, fit, draw) {
    var pin = sec.querySelector(".pin"), S = 0, V = 0, cur = null, busy = 0, then = 0;
    function where() { return clamp(-sec.getBoundingClientRect().top, -S * early, sec.offsetHeight - S); }
    function size() {
      if (pin.clientHeight === S && pin.clientWidth === V) return;
      S = pin.clientHeight; V = pin.clientWidth;
      sec.style.height = S + fit(S, V) + "px";
      draw(cur = where());
    }
    function glide(t) {
      busy = 0;
      var to = where(), dt = Math.min(.05, (t - then) / 1000 || .016); then = t;
      cur += (to - cur) * (1 - Math.exp(-11 * dt));
      if (Math.abs(to - cur) < .4) cur = to;
      draw(cur);
      if (cur !== to) busy = requestAnimationFrame(glide); else then = 0;
    }
    size();
    window.addEventListener("resize", size);
    window.addEventListener("scroll", function () { if (!busy && cur !== where()) busy = requestAnimationFrame(glide); }, { passive: true });
  }

  /* ================= the curtains =================
     A stage: the curtains open on a photo, close, and open again on the next one. */
  function curtains(sec) {
    var l = sec.querySelector(".drape.l"), r = sec.querySelector(".drape.r"), S = 1, now = -1;
    var shows = [].map.call(sec.querySelectorAll(".show"), function (n) { return { n: n, shot: n.querySelector("img,svg"), cap: n.querySelector(".cap") }; }), N = shows.length;
    pinned(sec, 0, function (h) { S = h; return S * (1.5 * N - .35); }, function (y) {
      var q = y / S / 1.5, i = clamp(Math.floor(q), 0, N - 1), f = q - i, open = Math.min(ease(f, .02, .34), i === N - 1 ? 1 : 1 - ease(f, .8, 1)), t = ease(f, .24, .44);
      if (i !== now) { now = i; shows.forEach(function (x, k) { x.n.style.visibility = k === i ? "visible" : "hidden"; }); }
      l.style.transform = "scaleX(" + (1 - .9 * open).toFixed(4) + ") skewY(" + (-3 * open).toFixed(3) + "deg)";
      r.style.transform = "scaleX(" + (1 - .9 * open).toFixed(4) + ") skewY(" + (3 * open).toFixed(3) + "deg)";
      shows[i].shot.style.transform = "scale(" + (1.26 - .24 * ease(f, 0, .8)).toFixed(4) + ")";
      shows[i].cap.style.opacity = t.toFixed(3); shows[i].cap.style.transform = "translate3d(0," + (50 * (1 - t)).toFixed(1) + "px,0)";
    });
  }

  /* ================= the ribbon =================
     It comes in from the right and is pulled to the left in one piece, and each bow that reaches the middle opens into a photo.
     Between two chapters it is still the same ribbon: it turns from red to gold, narrows to a thread, the thread writes
     the next chapter's title, and then it widens again and brings the next photos. */
  var RED = ["#b30c28", "#d91c3c", "#f4566c", "#c31231", "#ff9aa9"], GILT = ["#c98a2b", "#f0b94f", "#fff0c2", "#ffd27a", "#fffaf0"], dye = 0;
  function satin(id, C, from, gap) {
    return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x1="' + from + '" x2="' + (from + gap) + '" y1="0" y2="0">' + [[0, 0], [.2, 1], [.3, 2], [.4, 1], [.62, 3], [.78, 1], [1, 0]].map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + C[s[1]] + '"/>'; }).join("") + "</linearGradient>";
  }
  /* draws a strip of ribbon along mid(x) with thickness wide(x); extra adds more layers from the same outline */
  function strip(W, mid, wide, fill, stitch) {
    var top = [], low = [], hi = [], lo = [], line = [], x, y, t;
    for (var i = 0; i <= 180; i++) {
      x = W * i / 180; y = mid(x); t = wide(x) / 2;
      top.push(x.toFixed(1) + " " + (y - t).toFixed(2)); low.unshift(x.toFixed(1) + " " + (y + t).toFixed(2)); line.push(x.toFixed(1) + " " + y.toFixed(2));
      hi.push(x.toFixed(1) + " " + (y - t + 5).toFixed(2)); lo.push(x.toFixed(1) + " " + (y + t - 5).toFixed(2));
    }
    var d = "M" + top.join("L") + "L" + low.join("L") + "z";
    return { d: d, line: "M" + line.join("L"), svg: '<path d="' + d + '" transform="translate(0 7)" fill="#4a0b2e" opacity=".14"/><path d="' + d + '" fill="' + fill + '"/>', stitches: '<path d="M' + hi.join("L") + "M" + lo.join("L") + '" fill="none" stroke="' + stitch + '" stroke-width="1.6" stroke-dasharray="6 5"/>' };
  }

  function reel(sec) {
    var pin = sec.querySelector(".pin"), acts = [].slice.call(sec.querySelectorAll(".scene-act")), from = [], S = 1, V = 1, BRIDGE = 5.2;
    var plays = acts.map(function (box, n) { return chapter(box, n > 0, n < acts.length - 1); });
    var links = acts.slice(1).map(function (box) { return bridge(box); });
    pinned(sec, 0, function (h, v) {
      var total = 0; S = h; V = v;
      plays.forEach(function (p, n) {
        if (n) total += S * BRIDGE;
        from[n] = total; total += p.fit(S, V);
        if (n) links[n - 1].fit(S, V, p);
      });
      return total;
    }, function (y) {
      plays.forEach(function (p, n) {
        var at = y - from[n], a, now = {}, link = links[n - 1], next = links[n], v;
        if (!n) {
          a = at / p.intro;
          now = { rise: ease(a, .04, .5), born: 1, sub: 1 - ease(a, .02, .22), count: ease(a, .8, .99), open: ease(a, .8, 1), slide: (V / 2 + p.lead + 30) * (1 - ease(a, .16, .84)) };
          at -= p.intro;
        } else {
          v = at / S + BRIDGE;
          link.draw(v);
          p.box.tide.style.opacity = ease(v, .05, .75).toFixed(3);
          now = { rise: ease(v, 3.4, 4.15), born: ease(v, 2.6, 2.95), sub: 1 - ease(v, 3.4, 3.7), count: ease(v, 4.8, 5.1), open: ease(v, 4.65, 5.05), slide: link.card - link.gone(v), low: Math.min(S * .17, V * .24) };
        }
        if (next) {
          v = (y - from[n + 1]) / S + BRIDGE;
          now.slide -= next.gone(v); now.gild = ease(v, .05, .62); now.leave = ease(v, .05, .5);
        }
        p.draw(at, now);
      });
    });
    plays.forEach(function (p, n) {
      p.cards.forEach(function (c, k) {
        c.n.addEventListener("focus", function () {
          if (!c.n.matches(":focus-visible")) return;
          window.scrollTo({ top: sec.getBoundingClientRect().top + window.pageYOffset + from[n] + p.intro + k * p.step + 2, behavior: "instant" });
        });
      });
    });
  }

  /* one chapter: its heading, its length of wide ribbon, and its photos */
  function chapter(box, joined, more) {
    var head = box.querySelector(".reel-head"), sub = box.querySelector(".lead"), count = box.querySelector(".count"), belt = box.querySelector(".belt"), second = null;
    var cards = [].map.call(box.querySelectorAll(".leaf"), function (n) { return { n: n, body: n.querySelector(".body"), bow: n.querySelector(".bow") }; });
    var N = cards.length, S = 0, V = 0, w, gap, up, A, T, h, shown = 0, last = "";
    var me = { box: box, cards: cards, intro: 0, fit: fit, draw: draw };
    if (more) { second = belt.cloneNode(false); belt.parentNode.insertBefore(second, belt.nextSibling); }
    function wave(x) { return h / 2 + A * Math.sin((x - gap) / gap * Math.PI * 2); }

    // a plain wavy length of ribbon, a bit wider than the screen; draw() slides it and cuts its ends
    function weave(node, C) {
      var W = Math.ceil(V + gap * 2 + 20), ink = "satin" + ++dye, r = strip(W, wave, function () { return T; }, "url(#" + ink + ")", C[4]);
      node.setAttribute("viewBox", "0 0 " + W + " " + h); node.style.width = W + "px"; node.style.height = h + "px"; node.style.marginTop = -h / 2 + "px";
      node.innerHTML = "<defs>" + satin(ink, C, 0, gap) + "</defs>" + r.svg + r.stitches;
    }
    function fit(H, v) {
      S = H; V = v; last = "";
      w = Math.min(V * .72, S * .62 - 62, 420); gap = w * (V < 800 ? 1.16 : 1.42); T = clamp(w * .16, 36, 54); A = T * .42; h = T * 2.6;
      me.gap = gap; me.lead = w / 2 + (V < 800 ? 34 : 90); me.T = T; me.A = A;
      me.intro = joined ? 0 : S * 1.25; me.step = Math.max(300, S * .52);
      // where this ribbon hands over to the thread, counted in bows after the last photo: always just off the screen
      me.after = Math.ceil((V / 2 + 40) / gap) * gap;
      box.style.setProperty("--leaf", w.toFixed(1) + "px");
      cards.forEach(function (c) { c.h = c.n.offsetHeight; });
      up = S / 2 - (V < 800 ? 48 : 52);
      weave(belt, joined ? GILT : RED); if (second) weave(second, GILT);
      return me.intro + me.step * (N - 1) + S * .35;
    }
    /* y: distance scrolled into the photos. see: how the heading looks, how far the first photo is open, and how far the whole ribbon is shifted */
    function draw(y, see) {
      var key = y + JSON.stringify(see); if (key === last) return; last = key;
      var q = clamp(y / me.step, 0, N - 1), i = Math.floor(q), f = q - i, low = see.low || 0, t = see.rise, k, x, o, now, cut;
      head.style.transform = "translate3d(0," + (low - (up + low) * t).toFixed(2) + "px,0) scale(" + ((1 - (V < 800 ? .3 : .38) * t) * (.6 + .4 * see.born)).toFixed(4) + ")";
      // a joined heading fades out below the writing and back in at the top, so it never crosses the letters
      head.style.opacity = (see.born * (1 - (see.leave || 0)) * (joined ? clamp((Math.abs(t - .5) - .42) / .08, 0, 1) : 1)).toFixed(3); sub.style.opacity = see.sub.toFixed(3); count.style.opacity = see.count.toFixed(3);
      var first = V / 2 - (i + ease(f, 0, .62)) * gap + see.slide;
      for (k = 0; k < N; k++) {
        x = first + k * gap; o = k === 0 ? see.open : ease(q, k - .54, k - .18);
        var c = cards[k], off = x < -w || x > V + w;
        if (c.off !== off) { c.off = off; c.n.style.visibility = off ? "hidden" : ""; }
        if (off) continue;
        c.n.style.transform = "translate3d(" + (x - w / 2).toFixed(2) + "px," + (-c.h / 2).toFixed(2) + "px,0)";
        c.body.style.transform = "perspective(1100px) rotate(" + (k % 2 ? 1.6 : -1.8) + "deg) rotateY(" + (88 * (1 - o)).toFixed(2) + "deg) scale(" + (.45 + .55 * o).toFixed(4) + ")";
        c.body.style.opacity = o > .01 ? 1 : 0;
        c.bow.style.transform = "translate3d(-50%," + (-(c.h / 2 + 2) * o).toFixed(2) + "px,0) translateY(-50%)";
        c.n.style.pointerEvents = o > .6 ? "" : "none";
      }
      // the two ends: a swallowtail where the ribbon really ends, a straight edge where it carries on as the thread
      var l = first - (joined ? gap : me.lead), r = first + (N - 1) * gap + (more ? me.after : me.lead), n1 = joined ? 0 : T * .6, n2 = more ? 0 : T * .6;
      x = ((first - 10) % gap + gap) % gap - gap - gap + 10;
      if (x + gap <= -10) x += gap;
      var a = Math.max(l, -60) - x, b = Math.min(r, V + 60) - x;
      cut = l < -40 && r > V + 40 ? "" : b - a < 2 + n1 + n2 ? "inset(0 100% 0 0)" : "polygon(" + [[a, 0], [b, 0], [b - n2, wave(b - n2)], [b, 999], [a, 999], [a + n1, wave(a + n1)]].map(function (c) { return c[0].toFixed(2) + "px " + c[1].toFixed(1) + "px"; }).join(",") + ")";
      [belt, second].forEach(function (n) { if (n) { n.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)"; n.style.clipPath = cut; } });
      if (second) second.style.opacity = (see.gild || 0).toFixed(3);
      now = Math.min(N, Math.floor(q + .4) + 1);
      if (now !== shown) { shown = now; count.textContent = now + " of " + N; }
    }
    return me;
  }

  /* the stretch between two chapters: ribbon narrows, thread writes, ribbon widens. Positions are counted from the last photo before it. */
  function bridge(box) {
    var script = box.querySelector(".script"), down = doc.createElementNS("http://www.w3.org/2000/svg", "svg"), up, S, V, k, Lt, join, begin, mid, end, last = "";
    var strokes = [].slice.call(script.querySelectorAll("path")), me = { card: 0, fit: fit, draw: draw, gone: gone }, start = 0;
    down.setAttribute("class", "taper"); down.setAttribute("aria-hidden", "true"); up = down.cloneNode(false);
    box.insertBefore(down, script); box.insertBefore(up, script);

    function taper(node, p, back) {
      var T = p.T, A = p.A, gap = p.gap, yb = S * .57, yl = S * .43 - 4 * k, id = "satin" + ++dye, far = back ? Lt : 0;
      function z(x) { return ease(back ? Lt - x : x, 0, Lt); }
      function y(x) { return yb + (yl - yb) * z(x) + A * (1 - z(x)) * Math.sin((x - far) / gap * Math.PI * 2); }
      function fadeIn(name, colour) { return '<linearGradient id="' + id + name + '" gradientUnits="userSpaceOnUse" x1="' + (back ? Lt : 0) + '" x2="' + (back ? 0 : Lt) + '" y1="0" y2="0"><stop offset=".45" stop-color="' + colour + '" stop-opacity="0"/><stop offset="1" stop-color="' + colour + '"/></linearGradient>'; }
      var body = strip(Lt, y, function (x) { return T + (10 * k - T) * z(x); }, "url(#" + id + ")", "url(#" + id + "s)"), rim = strip(Lt, y, function (x) { return T + (13 * k - T) * z(x); }, "url(#" + id + "e)", "none");
      node.setAttribute("viewBox", "0 0 " + Lt + " " + S); node.setAttribute("preserveAspectRatio", "none"); node.style.width = Lt + 2 + "px"; /* a pixel longer at both ends, so no gap can show at the joins */ node.style.height = S + "px";
      node.innerHTML = "<defs>" + satin(id, GILT, far, gap) + fadeIn("e", "#b9761f") + fadeIn("g", "#ffd27a") + fadeIn("h", "#fff1c9") +
        '<linearGradient id="' + id + 's" gradientUnits="userSpaceOnUse" x1="' + (back ? Lt : 0) + '" x2="' + (back ? 0 : Lt) + '" y1="0" y2="0"><stop offset="0" stop-color="' + GILT[4] + '"/><stop offset=".5" stop-color="' + GILT[4] + '" stop-opacity="0"/></linearGradient></defs>' +
        rim.svg.slice(rim.svg.indexOf("<path", 5)) + body.svg + '<path d="' + body.d + '" fill="url(#' + id + 'g)"/>' + body.stitches + '<path d="' + body.line + '" fill="none" stroke="url(#' + id + 'h)" stroke-width="' + 2.4 * k + '"/>';
    }
    function fit(H, v, p) {
      S = H; V = v; last = ""; k = Math.min(V * .88, 760) / 592;
      var reach = V / 2 / k + 24, a = Math.min(-190, 282 - reach), b = Math.max(700, 282 + reach);
      strokes.forEach(function (n) { if (!n.classList.contains("cross")) n.setAttribute("d", "M" + a + " 60C" + (a + 50) + " 60 -170 58 -120 42" + script.dataset.word + "C" + (b - 120) + " 60 " + (b - 60) + " 60 " + b + " 60"); });
      Lt = Math.max(V * .7, p.gap * 1.1);
      join = p.after; begin = join + Lt; mid = begin + (282 - a) * k; end = mid + (b - 282) * k;
      me.card = end + Lt + p.gap;
      taper(down, p, false); taper(up, p, true);
      // the thread starts writing when its beginning reaches the right edge
      for (start = 0; start < 2.2 && V / 2 + begin - gone(start) > V + 20; start += .02);
    }
    function gone(v) { return mid * ease(v, 0, 2.3) + (me.card - mid) * ease(v, 3.4, 4.8); }
    function draw(v) {
      v = clamp(v, 0, 5.2); if (v === last) return; last = v;
      var g = gone(v), c = V / 2, pen = clamp((v - start) / (2.75 - start), 0, 1), bar = ease(v, 2.7, 2.85);
      pen = 1 - Math.pow(1 - pen, 1.35);
      place(down, c + join - g - 1, Lt + 2); place(up, c + end - g - 1, Lt + 2);
      script.style.transform = "translate(-50%,-50%) translate3d(" + (mid - g).toFixed(2) + "px,0,0)";
      script.style.visibility = c + mid - g < -V - 800 * k || pen === 0 ? "hidden" : "";
      strokes.forEach(function (n) {
        var s = n.classList.contains("cross") ? bar : pen;
        n.style.strokeDasharray = s === 1 ? "none" : s.toFixed(4) + " 3"; n.style.opacity = s > .001 ? "" : 0;
      });
      up.style.opacity = pen === 1 ? 1 : 0;
    }
    function place(n, x, W) { var off = x > V + 40 || x + W < -40; n.style.visibility = off ? "hidden" : ""; if (!off) n.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)"; }
    return me;
  }
  var BIT = {
    heart: '<path d="M20 36C-8 18 6-2 20 10 34-2 48 18 20 36z"/>',
    spark: '<path d="M20 0Q22 18 40 20 22 22 20 40 18 22 0 20 18 18 20 0z"/>',
    crown: '<path d="M4 34 1 10l11 9 8-15 8 15 11-9-3 24z"/>'
  };
  // shape, left %, top %, size, how fast it floats
  var FLOAT = [
    [["heart", 5, 4, 34, .2], ["spark", 84, 9, 26, .34], ["crown", 78, 93, 34, .16], ["spark", 12, 88, 20, .42], ["heart", 93, 52, 22, .28], ["spark", 48, 97, 16, .5]],
    [["spark", 8, 7, 28, .36], ["heart", 88, 5, 30, .18], ["spark", 90, 90, 18, .46], ["crown", 8, 94, 32, .2], ["spark", 2, 48, 18, .3], ["heart", 55, 96, 18, .4]],
    [["crown", 82, 5, 34, .22], ["spark", 14, 4, 20, .4], ["heart", 6, 91, 28, .3], ["spark", 72, 96, 24, .24], ["heart", 95, 60, 18, .44], ["spark", 1, 40, 16, .34]]
  ];
  function scatter(section, i) {
    var box = doc.createElement("div");
    box.className = "drift"; box.setAttribute("aria-hidden", "true");
    FLOAT[i % 3].forEach(function (f, j) {
      var d = doc.createElement("i");
      d.style.cssText = "left:" + f[1] + "%;top:" + f[2] + "%;width:" + f[3] + "px;height:" + f[3] + "px";
      d.innerHTML = '<svg viewBox="0 0 40 40" style="transform:rotate(' + (j % 2 ? 14 : -12) + 'deg)">' + BIT[f[0]] + "</svg>";
      box.appendChild(d); drift(d, section, function (h) { return (vh + h) / 2 * f[4]; });
    });
    var under = section.querySelector(":scope>.back"); section.insertBefore(box, under ? under.nextSibling : section.firstChild);
  }

  /* ================= her photos, flying in ================= */
  var stage = $("stage"), pics = [], deck = [], side = 1, HEARTS = ["#ff7fb0", "#ffd27a", "#c4246a", "#fff"];
  var CROWN = '<svg class="tiara" viewBox="0 0 40 34"><path d="M4 32 1 8l11 9 8-15 8 15 11-9-3 24z" fill="#ffd27a" stroke="#dfa23c" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="25" r="3.4" fill="#c4246a"/></svg>';
  function draw() {
    if (!deck.length) deck = pics.slice().sort(function () { return Math.random() - .5; });
    return deck.pop();
  }
  function sticker(size) {
    var d = doc.createElement("div"), img = new Image();
    d.className = "sticker"; d.style.width = d.style.height = size + "px";
    img.alt = ""; ASSET(draw()).then(function (u) { img.src = u; }, function () { d.remove(); }); d.appendChild(img); d.insertAdjacentHTML("beforeend", CROWN);
    stage.appendChild(d);
    return d;
  }
  function play(node, frames, opt) {
    var a = node.animate(frames, opt);
    a.onfinish = a.oncancel = function () { node.remove(); };
  }
  function puff(x, y, dir) {
    for (var i = 0; i < 7; i++) {
      var h = doc.createElement("i"), s = rnd(12, 24), dx = dir * rnd(40, 170), dy = rnd(-150, 60);
      h.className = "puff"; h.style.cssText = "width:" + s + "px;height:" + s + "px";
      h.innerHTML = '<svg viewBox="0 0 40 40" fill="' + HEARTS[i % 4] + '">' + BIT[i % 3 ? "heart" : "spark"] + "</svg>";
      stage.appendChild(h);
      play(h, [{ transform: "translate(" + x + "px," + y + "px) scale(.2)", opacity: 1 }, { transform: "translate(" + (x + dx) + "px," + (y + dy) + "px) scale(1) rotate(" + rnd(-90, 90) + "deg)", opacity: 1, offset: .6 }, { transform: "translate(" + (x + dx * 1.2) + "px," + (y + dy + 60) + "px) scale(.6)", opacity: 0 }], { duration: rnd(800, 1300), easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
    }
  }
  /* shot out of the side like a cannon: up, over, and away */
  function shootOne() {
    side = -side;
    var size = clamp(vw * .29, 100, 176), dir = side, x0 = dir > 0 ? -size : vw, y0 = vh * rnd(.55, .78), top = vh * rnd(.1, .3), rise = 1.05;
    var g = 2 * (y0 - top) / (rise * rise), T = rise * (1 + Math.sqrt((vh + size * 1.3 - top) / (y0 - top)));
    var dist = dir * (vw * rnd(.62, 1) + size), spin = dir * (Math.random() < .2 ? 360 : rnd(18, 60)), f = [], N = 30;
    for (var i = 0; i <= N; i++) {
      var t = T * i / N, y = top + .5 * g * (t - rise) * (t - rise), pop = Math.min(1, .35 + t * 2.4);
      f.push({ transform: "translate3d(" + (x0 + dist * i / N).toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (dir * -22 + spin * i / N).toFixed(1) + "deg) scale(" + pop.toFixed(2) + ")" });
    }
    play(sticker(size), f, { duration: T * 1000, fill: "both" });
    puff(dir > 0 ? -10 : vw - 10, y0 + size / 2, dir);
  }
  /* pops her head in from the edge, wiggles, and hides again */
  function peek() {
    side = -side;
    var size = clamp(vw * .34, 116, 200), dir = side, out = dir > 0 ? -size * 1.15 : vw + size * .15, inn = dir > 0 ? -size * .22 : vw - size * .78, y = vh * rnd(.16, .6);
    var at = function (x, r) { return "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + dir * r + "deg)"; };
    play(sticker(size), [
      { transform: at(out, -30), easing: "cubic-bezier(.2,1.4,.4,1)" }, { transform: at(inn, 16), offset: .2, easing: "ease-in-out" },
      { transform: at(inn, 6), offset: .36, easing: "ease-in-out" }, { transform: at(inn, 20), offset: .52, easing: "ease-in-out" },
      { transform: at(inn, 8), offset: .68, easing: "ease-in-out" }, { transform: at(inn, 16), offset: .8, easing: "cubic-bezier(.6,0,.9,.4)" }, { transform: at(out, -20) }
    ], { duration: 3400, fill: "both" });
  }
  function can() { return !calm && pics.length && !doc.hidden && !!stage.animate; }
  function shoot(n) {
    if (!can()) return;
    for (var i = 0; i < (n || 1); i++) setTimeout(shootOne, i * 230);
  }
  function middle(id) { var n = id.nodeType ? id : $(id), r = n && n.getBoundingClientRect(); return n && r.top < vh * .6 && r.bottom > vh * .35; }
  function sometimes() {
    var every = Math.max(4, window.ALBUM.popupsEvery || 9) * 1000;
    setTimeout(function () {
      // stay out of the way on the castle page, on the ribbon, during the quiz, in the letter, and behind an open photo
      if (can() && window.pageYOffset > heroH * .6 && !$("viewer").open && !middle("game") && !middle("letter") && ![].some.call(doc.querySelectorAll(".reel"), middle)) {
        if (Math.random() < .45) peek(); else shoot(Math.random() < .35 ? 2 : 1);
      }
      sometimes();
    }, every * rnd(.75, 1.3));
  }

  /* the castle page itself, alive even while the gate is locked */
  function size() {
    if (window.innerHeight === vh && root.clientWidth === vw) return;
    measure(); castleH = $("castle").offsetHeight; if (!calm) lay(); wake();
  }
  (function () {
    DEPTH.forEach(function (d) {
      var n = hero.querySelector(d[0]);
      layers.push([n, d[2]]);
      drift(n, hero, function (h) { return h * d[1]; });
    });
    drift(hero.querySelector(".hero-copy"), hero, function (h) { return h * .45; }, "px", true);
    size();
    window.addEventListener("resize", size);
    if (calm) return;
    window.addEventListener("scroll", wake, { passive: true });
    doc.addEventListener("visibilitychange", wake);
    hero.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; } });
    hero.addEventListener("click", light);
    hero.addEventListener("pointerleave", function () { tx = ty = 0; });
  })();

  /* called by app.js once every section is on the page */
  function start() {
    pics = window.ALBUM.popups || [];
    if (calm) return;
    [$("album")].concat([].slice.call(doc.querySelectorAll(".chapter"))).forEach(function (s, i) {
      scatter(s, i);
      var photo = s.querySelector(".photo"), img = s.querySelector(".frame img");
      if (photo) drift(photo, s, function (h) { return vw >= 800 ? (vh + h) / 2 * -.07 : 0; });
      if (img) drift(img, s, function () { return -6; }, "%");
    });
    doc.querySelectorAll(".chapter>.back img,.dream>.back img,footer>.back img").forEach(function (n) { drift(n, n.parentNode.parentNode, function () { return -7; }, "%"); });
    doc.querySelectorAll(".wall").forEach(function (wall) {
      [].forEach.call(wall.children, function (n, i) { drift(n, wall, function () { return vw >= 800 ? (i % 3 === 1 ? 51 : 0) : (i % 2 ? 34 : 0); }); });
    });
    var hall = doc.querySelector(".hall"); if (hall) curtains(hall);
    doc.querySelectorAll(".reel").forEach(reel);
    lay(); wake(); sometimes();
  }
  return { start: start, shoot: shoot, peek: peek };
})();
