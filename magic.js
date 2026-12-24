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
  var hero = $("top"), sky = $("sky"), ctx = sky.getContext("2d"), W = 0, H = 0, heroH = 1, vh = 1, vw = 1;
  var stars = [], sparks = [], arcAt = 700, nextBoom = 2600, last = 0, t0 = 0;
  var TINT = ["#ffd27a", "#ffffff", "#ff9dc4", "#a9b8ff"];
  for (var i = 0; i < 70; i++) stars.push([Math.random(), Math.pow(Math.random(), 1.5) * .62, rnd(.6, 1.7), rnd(0, 6)]);

  function measure() {
    var k = Math.min(2, window.devicePixelRatio || 1);
    vh = window.innerHeight; vw = root.clientWidth; heroH = hero.offsetHeight; W = hero.clientWidth; H = heroH;
    sky.width = W * k; sky.height = H * k; ctx.setTransform(k, 0, 0, k, 0, 0);
  }
  function boom(x, y, n, power) {
    var c = TINT[Math.floor(Math.random() * TINT.length)], c2 = TINT[Math.floor(Math.random() * TINT.length)];
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, v = power * (i % 2 ? 1 : .62) * rnd(.92, 1.08);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, life: rnd(1.1, 1.7), age: 0, c: i % 2 ? c : c2, r: 1.7, trail: 1 });
    }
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
    if (p > 1) { arcAt = now + 13000; boom(W / 2 + castleH * .44, H * .93 - castleH * .5, 22, 95); }
    else if (p > 0) {
      var e = p * p * (3 - 2 * p), a = Math.PI * (1.02 - e * .96), ax = W / 2 + Math.cos(a) * castleH * .47, ay = H * .9 - castleH * .3 - Math.sin(a) * castleH * .74;
      for (i = 0; i < 4; i++) sparks.push({ x: ax + rnd(-3, 3), y: ay + rnd(-3, 3), vx: rnd(-14, 14), vy: rnd(-8, 16), g: 14, life: rnd(.7, 2), age: 0, c: i % 2 ? "#fff" : "#ffd27a", r: rnd(.7, 2.1) });
      ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; glint(ax, ay, 13);
    }
    if (now > nextBoom) {
      nextBoom = now + rnd(1500, 3400);
      boom(W * (Math.random() < .5 ? rnd(.06, .3) : rnd(.7, .94)), H * rnd(.3, .52), 26, rnd(75, 125));
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i]; s.age += dt;
      if (s.age > s.life) { sparks.splice(i, 1); continue; }
      s.vy += s.g * dt; if (s.trail) { s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      ctx.globalAlpha = 1 - s.age / s.life; ctx.fillStyle = ctx.strokeStyle = s.c;
      if (s.trail) { ctx.lineWidth = s.r; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .09, s.y - s.vy * .09); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function glint(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .18 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.closePath(); ctx.fill();
  }

  /* ================= parallax ================= */
  // each hero layer: how far it lags behind the scroll, and how far it leans with the mouse
  var DEPTH = [[".castle", .3, -5], [".t0", .11, 13], [".t1", .07, 8], [".t2", .03, 4], [".c1", .5, 16], [".c2", .42, 22], [".c3", .36, 10], [".h1", .16, -9], [".h2", .05, -16], [".bush-l", .015, -30], [".bush-r", .015, -30]];
  var layers = [], copy, castleH = 400, movers = [], mx = 0, my = 0, tx = 0, ty = 0, dirty = true, raf = 0;

  function heroDepth() {
    var y = clamp(window.pageYOffset, 0, heroH);
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    layers.forEach(function (l) {
      l[0].style.setProperty("--px", (mx * l[2]).toFixed(2) + "px");
      l[0].style.setProperty("--py", (y * l[1] + my * l[2] * .35).toFixed(2) + "px");
    });
    copy.style.setProperty("--py", (y * .45).toFixed(1) + "px");
    copy.style.setProperty("--o", clamp(1 - y / (heroH * .42), 0, 1).toFixed(2));
  }
  function pageDepth() {
    var wide = vw >= 800, r = movers.map(function (m) { return m.box.getBoundingClientRect(); });
    movers.forEach(function (m, i) {
      var b = r[i];
      if (b.bottom < -200 || b.top > vh + 200) return;
      var off = b.top + b.height / 2 - vh / 2;
      if (m.bits) m.bits.forEach(function (d) { d[0].style.transform = "translate3d(0," + (off * d[1]).toFixed(1) + "px,0)"; });
      if (m.photo) {
        m.photo.style.setProperty("--p", clamp(off / vh, -1, 1).toFixed(3));
        m.photo.style.transform = wide ? "translate3d(0," + (off * -.07).toFixed(1) + "px,0)" : "";
      }
      if (m.wall) m.box.style.setProperty("--w", (clamp(off / (vh / 2 + b.height / 2), -1, 1) * 34).toFixed(1) + "px");
    });
  }
  function frame(t) {
    raf = 0;
    var inHero = window.pageYOffset < heroH;
    if (inHero) { drawSky(t); if (!calm) heroDepth(); }
    if (dirty && !calm) { pageDepth(); dirty = false; }
    if (inHero && !calm && !doc.hidden) raf = requestAnimationFrame(frame);
  }
  function wake() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }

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
    var box = doc.createElement("div"), bits = [];
    box.className = "drift"; box.setAttribute("aria-hidden", "true");
    FLOAT[i % 3].forEach(function (f, j) {
      var d = doc.createElement("i");
      d.style.cssText = "left:" + f[1] + "%;top:" + f[2] + "%;width:" + f[3] + "px;height:" + f[3] + "px";
      d.innerHTML = '<svg viewBox="0 0 40 40" style="transform:rotate(' + (j % 2 ? 14 : -12) + 'deg)">' + BIT[f[0]] + "</svg>";
      box.appendChild(d); bits.push([d, f[4]]);
    });
    section.insertBefore(box, section.firstChild);
    return bits;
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
  function middle(id) { var r = $(id).getBoundingClientRect(); return r.top < vh * .6 && r.bottom > vh * .35; }
  function sometimes() {
    var every = Math.max(4, window.ALBUM.popupsEvery || 9) * 1000;
    setTimeout(function () {
      // stay out of the way on the castle page, during the quiz, in the letter, and behind an open photo
      if (can() && window.pageYOffset > heroH * .6 && !$("viewer").open && !middle("game") && !middle("letter")) {
        if (Math.random() < .45) peek(); else shoot(Math.random() < .35 ? 2 : 1);
      }
      sometimes();
    }, every * rnd(.75, 1.3));
  }

  /* the castle page itself, alive even while the gate is locked */
  function size() { measure(); castleH = $("castle").offsetHeight; wake(); }
  (function () {
    layers = DEPTH.map(function (d) { return [hero.querySelector(d[0]), d[1], d[2]]; });
    copy = hero.querySelector(".hero-copy");
    size();
    window.addEventListener("resize", size);
    if (calm) return;
    window.addEventListener("scroll", wake, { passive: true });
    doc.addEventListener("visibilitychange", wake);
    hero.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { tx = e.clientX / vw * 2 - 1; ty = e.clientY / vh * 2 - 1; } });
    hero.addEventListener("pointerleave", function () { tx = ty = 0; });
  })();

  /* called by app.js once every section is on the page */
  function start() {
    pics = window.ALBUM.popups || [];
    size();
    if (calm) return;
    [$("album")].concat([].slice.call(doc.querySelectorAll(".chapter"))).forEach(function (s, i) {
      movers.push({ box: s, bits: scatter(s, i), photo: s.querySelector(".photo") });
    });
    doc.querySelectorAll(".wall").forEach(function (w) { movers.push({ box: w, wall: true }); });
    wake(); sometimes();
    // have the flying photos ready before the first one is needed
    setTimeout(function () { pics.forEach(function (p) { ASSET(p).then(function (u) { new Image().src = u; }, function () {}); }); }, 1500);
  }

  return { start: start, shoot: shoot, peek: peek };
})();
