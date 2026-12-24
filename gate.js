/* The castle gate.
   On your own computer (content.js is here) it simply opens.
   In the locked copy for GitHub, everything private is scrambled, and only the secret words can unscramble it. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var form = $("gate"), word = $("word"), enter = $("enter"), say = $("intro");
  var info = window.VAULT_INFO, files = null, encKey, macKey, urls = {}, working = false;
  var TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", mp3: "audio/mpeg", m4a: "audio/mp4" };
  var SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

  /* must match the same steps in lock-album.ps1, so only letters and numbers count: capitals, spaces and dashes never matter */
  function tidy(s) {
    return s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  }
  function bytes(b64) { return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }); }
  function text(s) { return new TextEncoder().encode(s); }

  function get(id, tries) {
    return fetch("data/" + id + ".bin").then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      return r.arrayBuffer();
    }).catch(function (e) {
      if (tries <= 1) { e.network = true; throw e; }
      return new Promise(function (done) { setTimeout(done, 900); }).then(function () { return get(id, tries - 1); });
    });
  }
  function unlock(buffer) {
    var all = new Uint8Array(buffer), end = all.length - 32, body = all.subarray(0, end);
    return crypto.subtle.verify("HMAC", macKey, all.subarray(end), body).then(function (good) {
      if (!good) throw new Error("wrong words");
      return crypto.subtle.decrypt({ name: "AES-CBC", iv: body.subarray(0, 16) }, encKey, body.subarray(16));
    });
  }
  function keys(phrase) {
    var s = crypto.subtle, sha = { name: "HMAC", hash: "SHA-256" };
    return s.importKey("raw", text(tidy(phrase)), "PBKDF2", false, ["deriveBits"])
      .then(function (k) { return s.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bytes(info.salt), iterations: info.rounds }, k, 256); })
      .then(function (bits) { return s.importKey("raw", bits, sha, false, ["sign"]); })
      .then(function (k) { return Promise.all([s.sign("HMAC", k, text("encrypt")), s.sign("HMAC", k, text("check"))]); })
      .then(function (k) { return Promise.all([s.importKey("raw", k[0], "AES-CBC", false, ["decrypt"]), s.importKey("raw", k[1], sha, false, ["verify"])]); })
      .then(function (k) { encKey = k[0]; macKey = k[1]; });
  }

  /* gives back an address the page can show, for a photo, video or song */
  window.ASSET = function (path) {
    if (!files) return Promise.resolve(path);
    if (!files[path]) return Promise.reject(new Error("not in the album: " + path));
    if (!urls[path]) {
      urls[path] = get(files[path], 4).then(unlock).then(function (b) {
        return URL.createObjectURL(new Blob([b], { type: TYPES[path.split(".").pop().toLowerCase()] || "" }));
      });
      urls[path].catch(function () { delete urls[path]; });
    }
    return urls[path];
  };

  function free() {
    form.classList.add("free"); word.disabled = true; enter.textContent = "Open the gates"; enter.disabled = false;
    form.onsubmit = function (e) { e.preventDefault(); window.OPEN_GATES(); };
  }

  if (window.ALBUM) { free(); window.START(); return; }

  /* ---- locked ---- */
  document.body.classList.add("locked");
  var question = info && info.question;
  if (question) { word.placeholder = "Your answer"; word.setAttribute("aria-label", question); }
  say.textContent = question || "A little kingdom, built just for you. Say the secret words to come in.";
  if (!info || !window.crypto || !crypto.subtle || !window.TextEncoder) {
    say.textContent = "This browser cannot open the gates. Please open the link in Safari or Chrome.";
    word.disabled = enter.disabled = true;
    form.onsubmit = function (e) { e.preventDefault(); };
    return;
  }
  function refuse(message) {
    working = false; enter.disabled = false; enter.textContent = "Open"; say.textContent = message;
    form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
    word.setAttribute("aria-invalid", "true"); word.focus(); word.select();
  }
  form.onsubmit = function (e) {
    e.preventDefault();
    if (working) return;
    if (!tidy(word.value)) { refuse(question ? "Type your answer first. " + question : "Type the secret words first."); return; }
    working = true; enter.disabled = true; enter.textContent = "Wait"; word.removeAttribute("aria-invalid");
    say.textContent = "Checking with the royal guards...";
    // phones only allow music that starts from a tap, so wake the player now and swap the song in later
    window.SONG = new Audio(SILENCE);
    var p = window.SONG.play(); if (p && p.catch) p.catch(function () {});

    Promise.all([get(info.main, 4), keys(word.value)]).then(function (r) { return unlock(r[0]); }).then(function (plain) {
      var box = JSON.parse(new TextDecoder().decode(plain)), s = document.createElement("script");
      files = box.files; s.textContent = box.content; document.head.appendChild(s);
      word.value = ""; word.blur();
      document.body.classList.remove("locked");
      free(); window.START(); window.OPEN_GATES();
    }).catch(function (err) {
      if (files) { files = null; console.error(err); refuse("Something inside the castle broke. Reload the page and try again."); return; }
      refuse(err.network ? "Could not reach the castle. Check your internet and try again." : question ? "Not quite, try again. " + question : "Those are not the secret words. Try again.");
    });
  };
})();
