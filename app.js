/* Builds the album. gate.js calls this once the gate is unlocked. */
window.START = function () {
  "use strict";
  var A = window.ALBUM;
  var $ = function (id) { return document.getElementById(id); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---- drawings shown until real photos are added ---- */
  var HILL = '<path d="M0 400Q110 340 220 390T400 370V500H0z" fill="#d63a7c"/>';
  var DRAW = {
    plane: '<rect width="400" height="500" fill="#ff9dc1"/><circle cx="300" cy="120" r="52" fill="#ffd27a"/><path d="M20 440Q120 420 170 330T262 236" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round"/><path d="M240 236 356 168 318 296 288 256z" fill="#fff"/><path d="M356 168 288 256 280 292 268 244z" fill="#ffd3e3"/><path d="M0 350q30-40 70-20 30-40 74-8 50-10 50 38H0zM230 420q24-34 60-16 34-34 66 0 30-6 44 20v26H230z" fill="#ffeaf2"/><path d="M0 450q200-50 400 0v50H0z" fill="#ff7fae"/>',
    tea: '<rect width="400" height="500" fill="#ffc2d8"/><path d="M0 330h400v170H0z" fill="#d63a7c"/><path d="M0 330q20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0 20 26 40 0" fill="#ffeaf2"/><ellipse cx="190" cy="404" rx="132" ry="22" fill="#8e1450"/><ellipse cx="190" cy="396" rx="128" ry="20" fill="#ffeaf2"/><path d="M92 260h196q0 126-98 126T92 260z" fill="#fff"/><path d="M286 278q54-8 44 32-10 36-62 32" fill="none" stroke="#fff" stroke-width="16"/><ellipse cx="190" cy="260" rx="98" ry="17" fill="#b51d62"/><path d="M190 350c-46-30-22-54 0-34 22-20 46 4 0 34z" fill="#f58cb4"/><path d="M160 222q-20-28 0-54t0-54M218 222q-20-28 0-54t0-54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
    wheel: (function () {
      var s = '<rect width="400" height="500" fill="#a01355"/>', c = ["#ffd27a", "#ffb3cf", "#fff", "#f58cb4"];
      [[50, 60], [120, 30], [340, 50], [370, 150], [30, 180], [250, 24]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#ffd27a"/>'; });
      s += HILL + '<path d="M200 220 130 440M200 220l70 220" stroke="#ffd3e3" stroke-width="10"/><circle cx="200" cy="220" r="130" fill="none" stroke="#ffb3cf" stroke-width="8"/><circle cx="200" cy="220" r="104" fill="none" stroke="#f58cb4" stroke-width="3"/>';
      for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + .2, x = 200 + 130 * Math.cos(a), y = 220 + 130 * Math.sin(a); s += '<path d="M200 220 ' + x + ' ' + y + '" stroke="#f58cb4" stroke-width="4"/><path d="M' + (x - 20) + ' ' + (y + 6) + 'h40q0 28-20 28t-20-28z" fill="' + c[i % 4] + '"/><path d="M' + (x - 22) + ' ' + (y + 2) + 'q22-26 44 0z" fill="' + c[(i + 1) % 4] + '"/>'; }
      return s + '<circle cx="200" cy="220" r="15" fill="#ffd27a"/>';
    })(),
    beach: '<rect width="400" height="500" fill="#ffa3c4"/><circle cx="200" cy="250" r="78" fill="#ffd27a"/><path d="M0 250h400v130H0z" fill="#d63a7c"/><path d="M130 272h140M150 296h100M168 320h64" stroke="#ffd27a" stroke-width="7" stroke-linecap="round"/><path d="M0 350q50-20 100 0t100 0 100 0 100 0v150H0z" fill="#ffeaf2"/><path d="M0 368q50-20 100 0t100 0 100 0 100 0v132H0z" fill="#ffc9dd"/><path d="M296 460 262 296" stroke="#8e1450" stroke-width="7" stroke-linecap="round"/><path d="M170 324q12-84 88-46 86-4 96 0-46-66-110-52-74 18-74 98z" fill="#c4246a"/><path d="M170 324q26-22 54-26 8-52 34-70-88 6-88 96zM290 284q26-14 64-6-34-50-96-50 26 22 32 56z" fill="#fff"/>',
    cake: '<rect width="400" height="500" fill="#f58cb4"/><path d="M0 40Q100 110 200 50T400 60" fill="none" stroke="#8e1450" stroke-width="3"/><path d="M40 62l36 4-22 34zM120 72l36-8-10 38zM220 44l36 0-16 38zM310 44l36 4-20 34z" fill="#ffd27a"/><path d="M0 410h400v90H0z" fill="#8e1450"/><ellipse cx="200" cy="412" rx="150" ry="20" fill="#ffeaf2"/><rect x="84" y="300" width="232" height="108" rx="10" fill="#fff"/><path d="M84 312q0-12 12-12h208q12 0 12 12v22q-19 30-38 0-20 30-39 0-19 30-39 0-19 30-39 0-19 30-39 0-19 30-38 0z" fill="#c4246a"/><rect x="128" y="210" width="144" height="90" rx="10" fill="#ffd3e3"/><path d="M128 222q0-12 12-12h120q12 0 12 12v14q-18 26-36 0-18 26-36 0-18 26-36 0-18 26-36 0z" fill="#fff"/><path d="M172 210v-46M228 210v-46" stroke="#b51d62" stroke-width="10"/><path d="M172 124q18 24 0 36-18-12 0-36zM228 124q18 24 0 36-18-12 0-36z" fill="#ffd27a"/>',
    snow: (function () {
      var s = '<rect width="400" height="500" fill="#c4246a"/><circle cx="96" cy="100" r="42" fill="#ffeaf2"/><path d="M0 330Q100 270 210 320T400 290V500H0z" fill="#ffb3cf"/>';
      [[80, 320, 1], [330, 300, 1.25]].forEach(function (t) { s += '<g transform="translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')"><path d="M0-100 34-46H18L46 0H-46L-18-46H-34z" fill="#8e1450"/><path d="M0-100 18-71Q0-60-18-71z" fill="#fff"/><path d="M-6 0H6V18H-6z" fill="#4a0b2e"/></g>'; });
      s += '<path d="M150 300h112v84H150z" fill="#ffeaf2"/><path d="M134 304 206 236l72 68z" fill="#fff"/><path d="M190 384v-34a16 16 0 0 1 32 0v34z" fill="#c4246a"/><rect x="160" y="320" width="22" height="22" fill="#ffd27a"/><rect x="232" y="320" width="22" height="22" fill="#ffd27a"/><path d="M0 400Q140 350 260 392T400 380V500H0z" fill="#fff"/>';
      for (var i = 0; i < 26; i++) s += '<circle cx="' + (i * 83 % 400) + '" cy="' + (i * 131 % 300) + '" r="' + (2.5 + i % 3) + '" fill="#fff"/>';
      return s;
    })()
  };

  function drawing(name) {
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + (DRAW[name] || DRAW.tea) + "</svg>";
  }
  function fill(img) { ASSET(img.dataset.path).then(function (u) { img.src = u; }, function () { img.onerror(); }); }  function picture(item, alt) {
    var p = el("span", "pic");
    if (!item.photo) { p.innerHTML = drawing(item.drawing); return p; }
    var img = new Image();
    img.alt = alt || ""; img.decoding = "sync"; img.dataset.path = item.photo;
    if (item.focus) img.style.objectPosition = item.focus;
    img.onerror = function () { p.innerHTML = drawing(item.drawing); };
    p.appendChild(img);
    fill(img);
    return p;
  }

  /* a blurred photo behind a section, tinted with that section's own colour so the words stay readable */
  function back(section, path, spot) {
    if (!path) return;
    var b = el("div", "back"), i = picture({ photo: path, focus: spot }, "").firstChild;
    b.setAttribute("aria-hidden", "true"); b.appendChild(i); section.insertBefore(b, section.firstChild);
  }

  /* ---- photo viewer ---- */
  var viewer = $("viewer"), resume = false;
  function tidy() {
    var v = viewer.querySelector("video");
    if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
    $("viewer-body").textContent = "";
    if (resume) { resume = false; playMusic(); }
  }
  viewer.addEventListener("close", tidy);
  function view(item, caption) {
    var body = $("viewer-body"), pic;
    if (item.video) {
      pic = document.createElement("video");
      pic.controls = true; pic.autoplay = true; pic.setAttribute("playsinline", "");
      ASSET(item.photo).then(function (u) { pic.poster = u; }, function () {});
      ASSET(item.video).then(function (u) { if (pic.isConnected) { pic.src = u; var p = pic.play(); if (p && p.catch) p.catch(function () {}); } }, function () { body.lastChild.textContent = "This video could not load. Close it and try again."; });
      resume = songReady && !song.paused && !fadingOut;
      if (resume) pauseMusic();
    } else {
      pic = picture(item, caption);
      pic.className = "pic big";
      var svg = pic.querySelector("svg");
      if (svg) svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    }
    body.textContent = "";
    body.appendChild(pic); body.appendChild(el("p", "", caption));
    if (viewer.showModal) viewer.showModal(); else viewer.setAttribute("open", "");
  }
  function closeViewer() { if (viewer.close) viewer.close(); else { viewer.removeAttribute("open"); tidy(); } }
  $("viewer-close").onclick = closeViewer;
  viewer.onclick = function (e) { if (e.target === viewer) closeViewer(); };

  /* ---- text ---- */
  document.title = A.title;
  $("title").textContent = A.title;
  $("intro").textContent = A.intro;
  $("welcome-title").textContent = "Welcome home, " + A.herName;
  var start = /^(\d{4})-(\d\d)-(\d\d)$/.exec(A.startDate || ""), days = 0;
  if (start) days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(+start[1], start[2] - 1, +start[3])) / 864e5 + 0.1);
  days = Math.max(days, A.daysAtLeast || 0);
  $("welcome-text").textContent = (days > 0 ? days.toLocaleString("en") + " days together, and I would do every one again. " : "") +
    "These are my favourite pages from our second year. There is a game after them, and a letter after that.";
  $("foot").textContent = "Made for " + A.herName + " by " + A.yourName + ".";

  /* ---- chapters ---- */
  var BOW = '<svg class="bow" viewBox="0 0 104 60" aria-hidden="true"><path d="M46 30 30 58l14-4 8-18 8 18 14 4-16-28z" fill="#d9a03f"/><path d="M52 28Q22-6 6 8q-6 22 4 38 16 6 42-18Q82-6 98 8q6 22-4 38-16 6-42-18z" fill="#ffd27a"/><path d="M50 27Q34 14 18 16M54 27q16-13 32-11" fill="none" stroke="#d9a03f" stroke-width="3" stroke-linecap="round"/><rect x="42" y="17" width="20" height="22" rx="8" fill="#eab552"/></svg>';
  // the highlights are a stage: curtains() in magic.js opens and closes it as she scrolls
  if (!calm) (function () {
    var s = el("section", "hall lace"), pin = el("div", "pin");
    A.chapters.forEach(function (c) {
      var show = el("div", "show"), b = el("button", "shot"), cap = el("div", "cap"); b.type = "button";
      b.setAttribute("aria-label", "Enlarge photo: " + c.title); b.onclick = function () { view(c, c.title); };
      b.appendChild(picture({ photo: c.photo, drawing: c.drawing, focus: c.stage || c.focus }, c.title).firstChild);
      var im = b.querySelector("img"); if (im) im.onload = function () { if (im.naturalWidth > im.naturalHeight) b.classList.add("flat"); };
      cap.appendChild(el("h2", "", c.title)); cap.appendChild(el("p", "when", c.when)); cap.appendChild(el("p", "", c.text));
      show.appendChild(b); show.appendChild(cap); pin.appendChild(show);
    });
    pin.appendChild(el("div", "drape l")); pin.appendChild(el("div", "drape r")); pin.appendChild(el("div", "valance"));
    s.appendChild(pin); $("chapters").appendChild(s);
  })();
  else A.chapters.forEach(function (c) {
    var s = el("section", "chapter lace"), g = el("div", "spread"), ph = el("div", "photo"), w = el("div", "words");
    var f = el("button", "frame f-" + (c.frame || "arch")); f.type = "button";
    f.setAttribute("aria-label", "Enlarge photo: " + c.title);
    f.innerHTML = BOW;
    var mat = el("span", "mat"); mat.appendChild(picture(c, c.title)); f.appendChild(mat);
    f.onclick = function () { view(c, c.title); };
    ph.appendChild(f);
    w.appendChild(el("h2", "", c.title)); w.appendChild(el("p", "when", c.when)); w.appendChild(el("p", "", c.text));
    g.appendChild(ph); g.appendChild(w); s.appendChild(g); back(s, c.back); $("chapters").appendChild(s);
  });

  var PLAY = '<svg class="play" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#ffd27a"/><path d="M26 20.500 45 32 26 43.500z" fill="#4a0b2e" stroke="#4a0b2e" stroke-width="3" stroke-linejoin="round"/></svg>';
  // the page stands still while a red ribbon brings the photos in one at a time (moved by reel() in magic.js)
  function ribbon(group) {
    // ribbons that follow each other share one page, so the next chapter begins without scrolling down
    var before = $("galleries").lastChild, s = before && before.classList.contains("reel") ? before : null, pin = el("div", "scene-act"), head = el("div", "reel-head");
    if (!s) group.opening = ""; // the title is written by the ribbon of the chapter before it
    if (group.opening) { pin.classList.add("act"); var tide = el("div", "tide"); back(tide, group.back); pin.tide = tide; }
    head.appendChild(el("h2", "", group.title)); head.appendChild(el("p", "lead", group.text)); head.appendChild(el("p", "count"));
    pin.appendChild(head);
    if (group.opening) {
      // the letters of Chapter 2 in one stroke; bridge() in magic.js ties the ribbon to both ends of it
      var WORD = "C-40 16 30 -14 66 2C84 12 74 34 60 28C36 4 6 26 6 62C6 98 40 110 68 96C92 84 110 40 124 6C130 -12 120 -20 114 -6C108 16 106 60 104 100C108 70 128 46 142 56C154 66 140 96 150 100C160 104 170 92 176 80C174 54 202 42 218 56C200 44 176 56 176 80C176 104 198 106 208 88C214 78 217 66 218 54C215 72 210 98 222 100C232 101 242 76 248 50C246 84 242 122 240 146C242 110 244 70 256 56C270 42 292 54 288 78C284 102 262 104 252 94C270 110 300 92 312 56C318 38 322 18 324 4C318 40 312 78 318 94C324 106 340 96 350 82C364 78 378 64 372 54C364 42 346 56 346 78C346 104 368 106 384 90C394 78 398 62 403 48C408 56 418 60 428 56C420 70 414 96 422 100C456 108 484 58 498 30C510 0 550 0 550 30C550 60 512 78 494 100C514 88 536 106 564 98", CROSS = "M300 42C314 34 330 40 346 32";
      pin.insertAdjacentHTML("beforeend", '<svg class="script" viewBox="-14 -34 592 196" role="img" aria-label="Chapter 2" data-word="' + WORD + '">' + ["shade", "edge", "silk", "shine"].map(function (c) { return '<path class="' + c + '" pathLength="1"/>' + '<path class="' + c + ' cross" d="' + CROSS + '" pathLength="1"/>'; }).join("") + "</svg>");
    }
    pin.insertAdjacentHTML("beforeend", '<svg class="belt" aria-hidden="true"></svg>');
    group.items.forEach(function (p) {
      var b = el("button", "leaf"), body = el("span", "body snap"), pic = picture(p, ""); b.type = "button";
      if (p.video) { pic.insertAdjacentHTML("beforeend", PLAY); b.setAttribute("aria-label", "Play video: " + p.caption); }
      body.appendChild(pic); body.appendChild(el("span", "", p.caption)); b.appendChild(body);
      b.insertAdjacentHTML("beforeend", group.opening ? BOW : BOW.replace(/#d9a03f/g, "#8f0a20").replace(/#ffd27a/g, "#e3304b").replace(/#eab552/g, "#b81230"));
      b.onclick = function () { view(p, p.caption); };
      pin.appendChild(b);
    });
    if (!s) { s = el("section", "gallery reel lace"); s.appendChild(el("div", "pin")); $("galleries").appendChild(s); }
    s.firstChild.appendChild(pin);
    if (pin.tide) s.firstChild.insertBefore(pin.tide, s.firstChild.firstChild); // behind every ribbon and photo
  }
  A.galleries.forEach(function (group) {
    if (group.scroll === "ribbon" && !calm) { ribbon(group); return; }
    var s = el("section", "gallery lace"), wall = el("div", "wall");
    s.appendChild(el("h2", "", group.title)); s.appendChild(el("p", "lead", group.text));
    group.items.forEach(function (p) {
      var b = el("button", "snap"), pic = picture(p, ""); b.type = "button";
      if (p.video) { pic.insertAdjacentHTML("beforeend", PLAY); b.setAttribute("aria-label", "Play video: " + p.caption); }
      b.appendChild(pic); b.appendChild(el("span", "", p.caption));
      b.onclick = function () { view(p, p.caption); };
      wall.appendChild(b);
    });
    s.appendChild(wall); back(s, group.back); $("galleries").appendChild(s);
  });

  /* ---- our dream trip ---- */
  (function () {
    var D = A.dream, s = $("dream");
    if (!D) return;
    var g = el("div", "spread"), left = el("div", "words"), right = el("div", "trip"), scene = el("div", "scene"), list = el("ul", "wishes"), note = el("p", "note");
    var SPOT = [[92, 92, 1], [318, 74, 1.15], [205, 48, .85], [44, 190, .75], [364, 186, .8]], TINT = ["#ffd27a", "#ff9dc4", "#fff", "#a9b8ff", "#ffd27a"];
    var wishes = D.wishes.slice(0, SPOT.length), sky = "", lit = 0;
    for (var i = 0; i < 30; i++) sky += '<circle cx="' + (i * 137 % 400) + '" cy="' + (i * 83 % 300) + '" r="' + (1 + i % 3 * .5) + '" fill="#fff" opacity=".7"/>';
    wishes.forEach(function (t, n) {
      var rays = "";
      for (var k = 0; k < 16; k++) {
        var a = k * Math.PI / 8, far = k % 2 ? 40 : 56, c = Math.cos(a), d = Math.sin(a);
        rays += '<path d="M' + c * 14 + " " + d * 14 + "L" + c * far + " " + d * far + '"/><circle cx="' + c * (far + 7) + '" cy="' + d * (far + 7) + '" r="2.6"/>';
      }
      sky += '<g transform="translate(' + SPOT[n][0] + " " + SPOT[n][1] + ") scale(" + SPOT[n][2] + ')"><g class="burst" stroke="' + TINT[n] + '" fill="' + TINT[n] + '" stroke-width="3" stroke-linecap="round">' + rays + "</g></g>";
    });
    scene.innerHTML = '<svg class="night" viewBox="0 0 400 440" aria-hidden="true">' + sky + '</svg><div class="far-castle" role="img" aria-label="The castle at night"></div>' +
      '<svg class="ground" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26Q110 0 220 16T400 12V60H0z" fill="#b51d62"/></svg>' +
      '<svg class="plane" viewBox="0 0 150 60" aria-hidden="true"><path d="M2 54Q50 52 92 32" fill="none" stroke="#ffd3e3" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/><path d="M96 26 146 6 122 50 114 34z" fill="#fff"/><path d="M146 6 114 34 112 48 106 30z" fill="#ffb3cf"/></svg>';
    var far = scene.querySelector(".far-castle");
    far.innerHTML = $("castle").innerHTML;
    far.querySelectorAll("svg").forEach(function (v) { v.removeAttribute("style"); });

    var pass = el("dl", "pass");
    [["From", D.from], ["To", D.to], ["Travellers", A.herName + " and " + A.yourName], ["When", D.when]].forEach(function (r) {
      var d = el("div"); d.appendChild(el("dt", "", r[0])); d.appendChild(el("dd", "", r[1])); pass.appendChild(d);
    });

    note.setAttribute("aria-live", "polite"); note.textContent = "Tap a wish to light its firework.";
    var bursts = scene.querySelectorAll(".burst");
    wishes.forEach(function (t, n) {
      var li = el("li"), b = el("button", "wish"); b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2Q22 18 38 20 22 22 20 38 18 22 2 20 18 18 20 2z"/></svg>';
      b.appendChild(el("span", "", t));
      b.onclick = function () {
        var on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(on)); bursts[n].classList.toggle("on", on); lit += on ? 1 : -1;
        note.textContent = lit === wishes.length ? D.done : lit + " of " + wishes.length + " lit.";
        if (on && lit === wishes.length) { if (scene.getBoundingClientRect().top < 0) scene.scrollIntoView({ block: "start" }); MAGIC.shoot(2); }
      };
      li.appendChild(b); list.appendChild(li);
    });

    left.appendChild(el("h2", "", D.title)); left.appendChild(el("p", "", D.text)); left.appendChild(list); left.appendChild(note);
    right.appendChild(scene); right.appendChild(pass);
    g.appendChild(right); g.appendChild(left); s.appendChild(g); s.hidden = false;
  })();

  var BACKS = A.backs || {};
  back($("dream"), BACKS.dream, "50% 45%"); back($("game"), BACKS.game, "74% 8%"); back($("letter"), BACKS.letter, "54% 0%"); back(document.querySelector("footer"), BACKS.foot, "50% 60%");

  /* ---- castle gates ---- */
  var hero = $("top"), busy = false;
  window.OPEN_GATES = function () {
    var album = $("album");
    if (calm) { playMusic(); album.scrollIntoView(); album.focus({ preventScroll: true }); return; }
    if (busy) return; busy = true;
    playMusic();
    hero.classList.add("opening");
    setTimeout(function () {
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, album.offsetTop);
      album.focus({ preventScroll: true });
      hero.classList.remove("opening");
      document.documentElement.style.scrollBehavior = "";
      busy = false;
      setTimeout(function () { MAGIC.shoot(2); }, 900);
    }, 1900);
  };

  /* ---- music ---- */
  var song = null, songReady = false, wanted = false, mb = $("music");
  if (A.music) {
    song = window.SONG || new Audio(); mb.hidden = false;
    ASSET(A.music).then(function (u) { song.src = u; song.loop = true; songReady = true; if (wanted) playMusic(); }, function () { mb.hidden = true; });
    song.onplay = song.onpause = function () { if (songReady) face(!song.paused && !fadingOut); };
    song.onerror = function () { if (songReady) mb.hidden = true; };
    mb.onclick = function () { if (!songReady || song.paused || fadingOut) { rig(); playMusic(); } else { rig(); pauseMusic(); } };
  }
  function face(on) { mb.classList.toggle("playing", on); mb.setAttribute("aria-label", on ? "Pause our song" : "Play our song"); }
  // the song swells in and fades away. iPhones ignore a page's volume, so there the sound goes through a mixer instead
  var fadingOut = false, level = 0, fader = 0, mixer = null, desk = null, volumeWorks = (function () { var a = new Audio(); a.volume = .5; return a.volume === .5; })();
  function loud(v) { level = v; if (mixer) mixer.gain.value = v * v; else if (volumeWorks) song.volume = v * v; }
  function rig() {
    var Desk = window.AudioContext || window.webkitAudioContext;
    if (volumeWorks || mixer || !Desk) return;
    desk = desk || new Desk();
    desk.resume().then(function () {
      if (mixer || desk.state !== "running") return;
      var gain = desk.createGain(); gain.gain.value = level * level;
      desk.createMediaElementSource(song).connect(gain); gain.connect(desk.destination); mixer = gain;
    }).catch(function () {});
  }
  function fade(to, ms, done) {
    clearInterval(fader);
    var from = level, began = Date.now();
    fader = setInterval(function () {
      var p = Math.min(1, (Date.now() - began) / ms);
      loud(from + (to - from) * p);
      if (p === 1) { clearInterval(fader); if (done) done(); }
    }, 25);
  }
  function playMusic() {
    if (!song) return;
    wanted = true;
    if (!songReady) return;
    fadingOut = false;
    if (desk && desk.state !== "running") desk.resume();
    if (song.paused) loud(0);
    var p = song.play();
    face(true); fade(1, 1600);
    if (p && p.catch) p.catch(function () { if (song.paused) face(false); });
  }
  function pauseMusic() {
    fadingOut = true; face(false);
    fade(0, 900, function () { song.pause(); fadingOut = false; });
  }
  /* ---- crown ---- */
  var Q = A.questions, crown = $("crown"), at = 0, firstTry = 0;
  var tips = [[200, 34], [112, 62], [288, 62], [32, 92], [368, 92]], colours = ["#c4246a", "#ff7fb0", "#8e1450", "#fff"];
  (function () {
    var spots = tips.slice(0, Math.min(5, Q.length)), n = Q.length - spots.length;
    for (var i = 0; i < n; i++) { var x = 200 + (i - (n - 1) / 2) * Math.min(60, 270 / n); spots.push([x, 210 + 10 * (1 - Math.pow((x - 200) / 150, 2)), 1]); }
    var s = '<path d="M52 196 32 92l58 58 22-88 46 80 42-108 42 108 46-80 22 88 58-58-20 104q-148 34-296 0z" fill="#f3bb50"/><path d="M32 92l58 58 22-88 46 80 42-108v179q-80 0-148-17z" fill="#ffd27a"/><path d="M52 190q148 34 296 0l-6 46q-142 30-284 0z" fill="#eab552"/><path d="M52 190q148 34 296 0M58 236q142 30 284 0" fill="none" stroke="#c98a2b" stroke-width="5" stroke-linecap="round"/>';
    spots.forEach(function (p, i) {
      var r = p[2] ? 13 : 17, c = colours[i % 4];
      s += '<circle class="socket" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/><g class="gem"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + c + '" stroke="#fff3d6" stroke-width="3"/><path d="M' + (p[0] - r * .5) + ' ' + (p[1] - r * .1) + 'q' + r * .1 + '-' + r * .45 + ' ' + r * .55 + '-' + r * .5 + '" fill="none" stroke="' + (c === "#fff" ? "#f58cb4" : "#fff") + '" stroke-width="3" stroke-linecap="round"/></g>';
    });
    crown.innerHTML = s;
  })();
  function label(n) { crown.setAttribute("aria-label", "Your crown, with " + n + " of " + Q.length + " jewels set"); }

  var card = $("card"), WRONG = ["Hmm, try again.", "Not that one. I am pretending not to be hurt.", "So close. Guess again."];
  function ask(focus) {
    var q = Q[at], missed = 0;
    card.textContent = "";
    card.appendChild(el("p", "count", "Jewel " + (at + 1) + " of " + Q.length));
    if (q.photo) card.appendChild(picture(q, "Photo clue"));
    var h = el("h3", "", q.ask); h.tabIndex = -1; card.appendChild(h);
    var box = el("div", "opts"), note = el("p", "note");
    note.setAttribute("aria-live", "polite");
    q.options.forEach(function (o, i) {
      var b = el("button", "opt", o); b.type = "button";
      b.onclick = function () {
        if (i + 1 !== q.answer) { b.disabled = true; b.classList.add("no"); note.textContent = WRONG[missed++ % WRONG.length]; return; }
        b.classList.add("yes");
        box.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        if (!missed) firstTry++;
        crown.querySelectorAll(".gem")[at].classList.add("on");
        at++; label(at); MAGIC.shoot(1);
        note.textContent = q.after;
        var next = el("button", "btn", at < Q.length ? "Next jewel" : "Finish my crown"); next.type = "button";
        next.onclick = function () { if (at < Q.length) ask(true); else finish(); };
        if (q.reveal) { var r = picture({ photo: q.reveal, focus: q.focus }, ""); r.classList.add("reveal"); if (q.tall) r.classList.add("tall"); card.appendChild(r); }
        card.appendChild(next); next.focus({ preventScroll: true });
      };
      box.appendChild(b);
    });
    card.appendChild(box); card.appendChild(note);
    if (focus) {
      h.focus({ preventScroll: true });
      // the last card may have been much taller, so bring the new question back to a comfortable spot
      var top = card.getBoundingClientRect().top;
      if (top < 12 || top > window.innerHeight * .45) window.scrollTo({ top: window.pageYOffset + top - Math.min(90, window.innerHeight * .1), behavior: "instant" });
    }
  }

  function petals() {
    if (calm) return;
    for (var i = 0; i < 36; i++) {
      var p = el("i", "petal");
      p.style.cssText = "left:" + Math.random() * 100 + "vw;background:" + ["#ffeaf2", "#f58cb4", "#ffd27a", "#c4246a"][i % 4] + ";--x:" + (Math.random() * 160 - 80) + "px;--r:" + Math.random() * 900 + "deg;animation-duration:" + (2.6 + Math.random() * 2.4) + "s;animation-delay:" + Math.random() + "s";
      p.addEventListener("animationend", function () { this.remove(); });
      document.body.appendChild(p);
    }
  }

  function finish() {
    crown.classList.add("done"); petals(); MAGIC.shoot(6);
    card.textContent = "";
    var h = el("h3", "", "All hail " + A.herName); h.tabIndex = -1;
    card.appendChild(h);
    card.appendChild(el("p", "", "You got " + firstTry + " of " + Q.length + " on the first try. Your letter is unsealed."));
    var go = el("button", "btn", "Go to my letter"); go.type = "button";
    go.onclick = function () { $("letter").scrollIntoView(); env.focus({ preventScroll: true }); };
    var again = el("button", "btn", "Play again"); again.type = "button"; again.style.marginLeft = ".6rem";
    again.onclick = function () {
      at = firstTry = 0; label(0); crown.classList.remove("done");
      crown.querySelectorAll(".gem").forEach(function (g) { g.classList.remove("on"); });
      ask(true);
    };
    card.appendChild(go); card.appendChild(again); h.focus({ preventScroll: true });
    if (env.disabled) {
      release(); env.disabled = false;
      $("letter-title").textContent = "Your letter is open";
      $("letter-hint").textContent = "Tap the seal to read it.";
      setTimeout(lift, calm ? 0 : 1500);
    }
  }

  /* ---- no peeking: the page ends at the game until the crown is finished ---- */
  var release = (function () {
    var root = document.documentElement, game = $("game"), says = $("tease"), LINES = A.tease || [], line = 0, pull = 0, letGo = 0, hide = 0, spoke = 0, from = null;
    root.classList.add("waiting");
    function atEnd() { return !viewer.open && window.pageYOffset > 0 && window.pageYOffset + window.innerHeight >= root.scrollHeight - 3; }
    function speak() {
      var now = Date.now();
      clearTimeout(hide); hide = setTimeout(function () { says.classList.remove("on"); }, 1900);
      if (!LINES.length || now - spoke < 1500) return;
      spoke = now; says.textContent = LINES[line++ % LINES.length];
      says.style.setProperty("--r", (line % 2 ? -2.5 : 2) + "deg"); says.classList.add("on");
    }
    function stretch(px) {
      pull = Math.min(130, px); game.classList.remove("spring");
      if (!calm) game.style.transform = "translateY(" + (-130 * (1 - Math.exp(-pull / 90))).toFixed(1) + "px)";
      if (pull > 14) speak();
    }
    function snap() { clearTimeout(letGo); if (!pull) return; pull = 0; game.classList.add("spring"); game.style.transform = ""; }
    function wheel(e) {
      if (e.deltaY <= 0 || e.ctrlKey || !atEnd()) return;
      stretch(pull + Math.min(40, e.deltaY * (e.deltaMode ? 16 : 1) * .4));
      clearTimeout(letGo); letGo = setTimeout(snap, 110);
    }
    function move(e) {
      if (e.touches.length > 1) return;
      var y = e.touches[0].clientY;
      if (!atEnd()) { from = null; return; }
      if (from == null || y > from) from = y;
      if (from - y > 4) stretch((from - y) * .8); else snap();
    }
    function up() { from = null; snap(); }
    function key(e) {
      var down = e.key === "ArrowDown" || e.key === "PageDown" || e.key === "End" || (e.key === " " && !e.shiftKey);
      if (!down || !atEnd() || (e.key === " " && /BUTTON|INPUT|A/.test(e.target.tagName))) return;
      stretch(80); clearTimeout(letGo); letGo = setTimeout(snap, 130);
    }
    window.addEventListener("wheel", wheel, { passive: true }); window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("touchend", up); window.addEventListener("touchcancel", up); window.addEventListener("keydown", key);
    return function () {
      snap(); says.classList.remove("on"); root.classList.remove("waiting");
      window.removeEventListener("wheel", wheel); window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up); window.removeEventListener("touchcancel", up); window.removeEventListener("keydown", key);
      $("letter").hidden = false; document.querySelector("footer").hidden = false;
    };
  })();

  /* ---- letter ---- */
  // the game holds still with its last line at the bottom of the screen, and the letter page slides up over it
  function hold() { var g = $("game"); g.style.top = Math.min(0, window.innerHeight - g.offsetHeight) + "px"; }
  hold(); window.addEventListener("resize", hold);
  if (window.ResizeObserver) new ResizeObserver(hold).observe($("game"));
  // the letter page rises a little by itself, to show there is more; any touch or scroll takes over
  function lift() {
    var from = window.pageYOffset, to = $("letter").getBoundingClientRect().top + from - window.innerHeight * .66, start = 0, stop = false;
    if (to <= from) return;
    if (calm) { window.scrollTo(0, to); return; }
    function halt() { stop = true; }
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (n) { window.addEventListener(n, halt, { passive: true, once: true }); });
    requestAnimationFrame(function go(t) {
      if (stop) return;
      if (!start) start = t;
      var p = Math.min(1, (t - start) / 1500), e = 1 - Math.pow(1 - p, 4);
      window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
      if (p < 1) requestAnimationFrame(go);
    });
  }
  var env = $("envelope"), paper = $("paper"), reader = $("reader"), opening = false;
  function read() {
    opening = false;
    if (reader.showModal) reader.showModal(); else reader.setAttribute("open", "");
    paper.scrollTop = 0; paper.focus({ preventScroll: true });
  }
  $("reader-close").onclick = function () { if (reader.close) reader.close(); else reader.removeAttribute("open"); };
  reader.onclick = function (e) { if (e.target === reader) $("reader-close").onclick(); };
  // only the letter scrolls while it is open, never the page behind it
  ["wheel", "touchmove"].forEach(function (n) { reader.addEventListener(n, function (e) { if (!paper.contains(e.target)) e.preventDefault(); }, { passive: false }); });
  env.onclick = function () {
    if (opening) return;
    if (env.classList.contains("open")) { read(); return; }
    if (A.letterGreeting) paper.appendChild(el("p", "dear", A.letterGreeting));
    A.letter.forEach(function (t) { paper.appendChild(el("p", "", t)); });
    if (A.signOff) paper.appendChild(el("p", "sign", A.signOff));
    if (A.reward) paper.appendChild(el("p", "reward", A.reward));
    opening = true; env.classList.add("open"); env.setAttribute("aria-label", "Read the letter again"); $("letter-hint").style.opacity = 0;
    env.scrollIntoView({ block: "center" });
    setTimeout(read, calm ? 0 : 2300);
  };

  label(0); ask(false); MAGIC.start();
};
