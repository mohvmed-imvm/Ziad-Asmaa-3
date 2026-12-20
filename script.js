/* ==================================================================
   ١) غيّر من هنا: الأسماء والباسورد والتاريخ
   ================================================================== */
const CONFIG = {
  from: "أسماء",
  to:   "زياد",
  password: "2007",
  target: "2027-01-20T00:00:00+02:00"   // نص ليلة راس السنة بتوقيت القاهرة
};
/* ================================================================== */

(function () {
  "use strict";

  document.querySelectorAll("[data-name]").forEach(function (el) {
    var v = CONFIG[el.getAttribute("data-name")];
    if (v) el.textContent = v;
  });

  /* ---------- كشف العناصر عند النزول ---------- */
  var rvs = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- ١) شاشة القفل ---------- */
  var dots = Array.prototype.slice.call(document.querySelectorAll("#dots i"));
  var openBtn = document.getElementById("openBtn");
  var pwErr = document.getElementById("pwErr");
  var keypad = document.getElementById("keypad");
  var lockSec = document.getElementById("lock");
  var giftSec = document.getElementById("gift");
  var entry = "";
  var unlocked = false;   /* الباسورد اتكتب صح */
  var opened = false;     /* صندوق الهدية اتفتح — ده اللي بيفتح الصفحة فعلاً */

  /* ---------- السكرول مقفول خالص لحد ما الباسورد يتكتب ---------- */
  function blockScroll(e) { if (!opened) { e.preventDefault(); } }
  document.addEventListener("touchmove", blockScroll, { passive: false });
  document.addEventListener("wheel", blockScroll, { passive: false });
  document.addEventListener("gesturestart", blockScroll, { passive: false });
  document.addEventListener("touchstart", function (e) {
    if (!opened && e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  window.addEventListener("scroll", function () {
    if (!opened && (window.pageYOffset || document.documentElement.scrollTop)) window.scrollTo(0, 0);
  });
  window.addEventListener("hashchange", function () { if (!opened) window.scrollTo(0, 0); });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  function paint() {
    dots.forEach(function (d, i) { d.classList.toggle("on", i < entry.length); });
    openBtn.classList.toggle("ready", entry.length === 4);
    var pwField = document.getElementById("pwField");
    if (pwField) pwField.classList.toggle("ready", entry.length === 4);
  }
  function fail() {
    keypad.classList.add("shake");
    dots.forEach(function (d) { d.classList.add("shake"); });
    pwErr.classList.add("show");
    setTimeout(function () {
      keypad.classList.remove("shake");
      dots.forEach(function (d) { d.classList.remove("shake"); });
      entry = ""; paint();
    }, 620);
    setTimeout(function () { pwErr.classList.remove("show"); }, 2600);
  }
  function succeed() {
    unlocked = true;
    window.scrollTo(0, 0);
    /* الصفحة تفضل مقفولة: الهدية بقت هي البوابة، والصندوق هو اللي بيفتح */
    if (giftSec) giftSec.classList.add("gate");
    lockSec.style.position = "absolute";
    lockSec.style.top = "0";
    lockSec.style.left = "0";
    lockSec.style.right = "0";
    lockSec.style.zIndex = "5";
    lockSec.style.pointerEvents = "none";
    lockSec.style.transition = "opacity .45s ease";
    requestAnimationFrame(function () { lockSec.style.opacity = "0"; });
    setTimeout(function () {
      lockSec.style.display = "none";
      window.scrollTo(0, 0);
    }, 520);
  }
  function submit() {
    if (unlocked) return;
    if (entry.length < 4) { pwErr.classList.add("show"); setTimeout(function(){pwErr.classList.remove("show");},1800); return; }
    if (entry === CONFIG.password) succeed(); else fail();
  }

  keypad.addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]");
    if (!b || unlocked) return;
    var k = b.getAttribute("data-k");
    if (k === "del") { entry = entry.slice(0, -1); }
    else if (entry.length < 4) { entry += k; }
    paint();
  });
  openBtn.addEventListener("click", submit);
  document.addEventListener("keydown", function (e) {
    if (!opened && (e.key === " " || e.key === "PageDown" || e.key === "PageUp" || e.key === "ArrowDown" ||
        e.key === "ArrowUp" || e.key === "Home" || e.key === "End")) { e.preventDefault(); return; }
    if (unlocked) return;
    if (/^[0-9]$/.test(e.key)) { if (entry.length < 4) entry += e.key; paint(); }
    else if (e.key === "Backspace") { entry = entry.slice(0, -1); paint(); }
    else if (e.key === "Enter") { submit(); }
  });

  /* ---------- ٢) فتح الهدية ---------- */
  var giftBox = document.getElementById("giftBox");
  var giftHint = document.getElementById("giftHint");
  function openGift() {
    if (opened) return;
    opened = true;
    /* الصندوق اتفتح: نفك القفل ونرجّع السكرول الطبيعي */
    document.documentElement.classList.remove("locked");
    document.body.classList.remove("locked");
    if (giftSec) giftSec.classList.remove("gate");
    window.scrollTo(0, 0);
    giftBox.classList.add("opening");

    var au = document.getElementById("audio");
    if (au && au.paused) { var pr = au.play(); if (pr && pr.catch) pr.catch(function () {}); }
    sync(true);   /* الأسطوانة تلف مع الهدية، وتقف أول ما الأغنية تقف */
    setTimeout(function () {
      giftBox.classList.remove("opening");
      giftBox.classList.add("open");
      if (giftHint) giftHint.textContent = "كل سنة وإنتي طيب 💛";
      for (var i = 0; i < 28; i++) {
        var s = document.createElement("span"), a = Math.PI * (1.05 + Math.random() * .9), r = 90 + Math.random() * 130;
        s.className = "spark";
        s.style.setProperty("--dx", (Math.cos(a) * r).toFixed(0) + "px");
        s.style.setProperty("--dy", (Math.sin(a) * r).toFixed(0) + "px");
        giftBox.appendChild(s);
      }
      giftBox.querySelectorAll(".spark").forEach(function (s, i) {
        s.style.animation = "sparkUp 1.5s ease-out " + (i * 25) + "ms forwards";
      });
    }, 650);
    setTimeout(function () {
      document.getElementById("tree").scrollIntoView({ behavior: "smooth" });
    }, 2400);
  }
  giftBox.addEventListener("click", openGift);
  giftBox.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGift(); }
  });

  /* ---------- ٣) شجرة الذكريات ---------- */
  var photos = Array.prototype.map.call(document.querySelectorAll('.month img'), function (im) { return im.src; });
  // [left%, top px, rotate deg]
  var spots = [
    [50, 26, -3], [36, 74, 4], [64, 74, -5],
    [28, 128, 5], [50, 128, -2], [72, 128, 4],
    [21, 184, -4], [41, 184, 3], [61, 184, -3], [79, 184, 5],
    [17, 242, 4], [38, 242, -3], [59, 242, 3], [81, 242, -4]
  ];
  var treeBox = document.getElementById("treeBox");
  spots.forEach(function (s, i) {
    var d = document.createElement("div");
    d.className = "p";
    d.style.left = s[0] + "%";
    d.style.top = s[1] + "px";
    d.style.setProperty("--r", s[2] + "deg");
    var im = document.createElement("img");
    im.src = photos[i % photos.length];
    im.alt = "";
    im.loading = "lazy";
    im.decoding = "async";
    d.appendChild(im);
    treeBox.appendChild(d);
  });

  /* ---------- ٤) الأغنية ---------- */
  var audio = document.getElementById("audio");
  var playBtn = document.getElementById("playBtn");
  var icoPlay = document.getElementById("icoPlay");
  var icoPause = document.getElementById("icoPause");
  var vinyl = document.getElementById("vinyl");
  var fill = document.getElementById("fill");
  var progress = document.getElementById("progress");
  var songSec = document.getElementById("song");

  function sync(playing) {
    icoPlay.style.display = playing ? "none" : "block";
    icoPause.style.display = playing ? "block" : "none";
    songSec.classList.toggle("playing", playing);
    playBtn.setAttribute("aria-label", playing ? "وقّف الأغنية" : "شغّل الأغنية");
  }
  playBtn.addEventListener("click", function () {
    if (audio.paused) {
      /* الأسطوانة تلف من أول ما تدوس على الزرار، مش مستنية حدث play من الصوت */
      sync(true);
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      audio.pause();
      sync(false);
    }
  });
  audio.addEventListener("play", function () { sync(true); });
  audio.addEventListener("playing", function () { sync(true); });
  audio.addEventListener("pause", function () { sync(false); });
  audio.addEventListener("ended", function () { sync(false); });
  audio.addEventListener("timeupdate", function () {
    var d = audio.duration || 0;
    if (d) fill.style.width = (audio.currentTime / d * 100) + "%";
  });
  progress.addEventListener("click", function (e) {
    var r = progress.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width;
    if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, x)) * audio.duration;
  });

  /* ---------- ٥) الرسالة سطر سطر ---------- */
  var lines = document.getElementById("lines");
  Array.prototype.forEach.call(lines.querySelectorAll("p"), function (p, i) {
    p.style.setProperty("--n", i);
  });
  if ("IntersectionObserver" in window) {
    var ioL = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { lines.classList.add("in"); ioL.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    ioL.observe(lines);
  } else { lines.classList.add("in"); }

  /* ---------- ٦) العد التنازلي ---------- */
  var AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n, pad) {
    var s = String(n);
    if (pad && s.length < pad) s = ("000" + s).slice(-pad);
    return s.replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  var cdD = document.getElementById("cd-d"), cdH = document.getElementById("cd-h"),
      cdM = document.getElementById("cd-m"), cdS = document.getElementById("cd-s");
  var target = new Date(CONFIG.target).getTime();
  function tick() {
    var diff = target - Date.now();
    if (diff <= 0) { cdD.textContent = cdH.textContent = cdM.textContent = cdS.textContent = "٠٠"; return; }
    var s = Math.floor(diff / 1000);
    cdD.textContent = ar(Math.floor(s / 86400), 2);
    cdH.textContent = ar(Math.floor(s % 86400 / 3600), 2);
    cdM.textContent = ar(Math.floor(s % 3600 / 60), 2);
    cdS.textContent = ar(s % 60, 2);
  }
  tick();
  setInterval(tick, 1000);
})();


/* فروع نور على شاشة الهدية: خيوط قليلة طويلة، نفس ستايل جاليري الشهور */
(function () {
  var NS = "http://www.w3.org/2000/svg", uid = 0;
  var sec = document.getElementById("gift");
  if (!sec) return;
  function rnd(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  var STRANDS = [[7, 0], [26, 1], [74, 2], [93, 3]];
  var layer = null, lastKey = "";

  function draw(force) {
    var H = sec.offsetHeight, W = sec.clientWidth;
    if (!H || !W || H < 80) return;
    if (!layer || !layer.parentNode) {
      layer = sec.querySelector(":scope > .gal-vines");
      if (!layer) {
        layer = document.createElement("div");
        layer.className = "gal-vines";
        layer.setAttribute("aria-hidden", "true");
        sec.insertBefore(layer, sec.firstChild);
      }
    }
    var key = H + "x" + W;
    if (!force && key === lastKey && layer.firstChild) return;
    lastKey = key;
    layer.innerHTML = "";
    var baseY = docTop(sec);

    STRANDS.forEach(function (c) {
      var xPct = c[0], seed = 17 + c[1] * 31, r = rnd(seed), SW = 54;
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", SW); svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + SW + " " + H);

      var gid = "gvb" + (++uid), defs = document.createElementNS(NS, "defs");
      var g = document.createElementNS(NS, "radialGradient"); g.setAttribute("id", gid);
      [[0, "rgba(255,238,196,1)"], [16, "rgba(255,206,124,.78)"], [40, "rgba(255,178,88,.38)"],
       [68, "rgba(255,158,66,.13)"], [100, "rgba(255,150,60,0)"]].forEach(function (s) {
        var st = document.createElementNS(NS, "stop");
        st.setAttribute("offset", s[0] + "%"); st.setAttribute("stop-color", s[1]); g.appendChild(st);
      });
      defs.appendChild(g); svg.appendChild(defs);

      var pts = [], y = -4;
      while (y < H + 4) {
        var gy = y + baseY;
        pts.push([SW / 2 + Math.sin(gy / 44 + seed) * 5.5, y]);
        y += 12;
      }
      var wire = document.createElementNS(NS, "path");
      wire.setAttribute("d", "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L "));
      wire.setAttribute("class", "wire"); svg.appendChild(wire);

      for (var k = 2; k < pts.length; k += 3) {
        var p = pts[k], side = (k % 8 === 0 ? 1 : -1), bx = p[0] + side * 4.6, by = p[1] + 3;
        var stem = document.createElementNS(NS, "path");
        stem.setAttribute("d", "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " L" + bx.toFixed(1) + " " + by.toFixed(1));
        stem.setAttribute("class", "wire"); svg.appendChild(stem);
        var halo = document.createElementNS(NS, "circle");
        halo.setAttribute("cx", bx.toFixed(1)); halo.setAttribute("cy", by.toFixed(1));
        halo.setAttribute("r", (5.2 + r() * 3.2).toFixed(1)); halo.setAttribute("fill", "url(#" + gid + ")");
        svg.appendChild(halo);
        var core = document.createElementNS(NS, "circle");
        core.setAttribute("cx", bx.toFixed(1)); core.setAttribute("cy", by.toFixed(1));
        core.setAttribute("r", (1.1 + r() * .35).toFixed(2)); core.setAttribute("class", "core");
        core.style.animationDelay = (r() * 3.2).toFixed(2) + "s";
        core.style.animationDuration = (2.6 + r() * 1.8).toFixed(2) + "s";
        svg.appendChild(core);
      }

      var d = document.createElement("div");
      d.className = "gv"; d.style.left = xPct + "%"; d.style.marginLeft = (-SW / 2) + "px";
      d.style.animationDelay = (c[1] * 2.4).toFixed(1) + "s";
      d.appendChild(svg); layer.appendChild(d);
    });
  }

  draw(true);
  window.addEventListener("load", function () { draw(true); });
  document.addEventListener("visibilitychange", function () { draw(true); });
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { draw(true); }, 200); });
  setTimeout(function () { draw(true); }, 500);
  setTimeout(function () { draw(true); }, 1500);
  setTimeout(function () { draw(true); }, 4000);
  setInterval(function () { draw(false); }, 1200);
  try {
    if (window.ResizeObserver) { new ResizeObserver(function () { draw(true); }).observe(sec); }
  } catch (e) {}
  try {
    var mo = new MutationObserver(function () { draw(false); });
    mo.observe(sec, { attributes: true, subtree: true, attributeFilter: ["class", "style"] });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  } catch (e) {}
  document.addEventListener("click", function () { setTimeout(function () { draw(false); }, 60); }, true);
})();


/* فروع نور ماشية مع جاليري الشهور من أوله لآخره */
(function () {
  var NS = "http://www.w3.org/2000/svg", uid = 0;
  function rnd(seed) { var s = seed; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  var months = Array.prototype.slice.call(document.querySelectorAll(".month"));
  if (!months.length) return;
  var STRANDS = [[7, 0], [26, 1], [74, 2], [93, 3]];

  function docTop(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }

  function drawSection(sec, i, originTop) {
    var H = sec.offsetHeight, W = document.documentElement.clientWidth;
    if (H < 40) return false;
    var layer = sec.querySelector(":scope > .gal-vines");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "gal-vines";
      layer.setAttribute("aria-hidden", "true");
      sec.insertBefore(layer, sec.firstChild);
    }
    var baseY = docTop(sec) - originTop;   // keeps the wave continuous across sections
    if (layer.getAttribute("data-key") === H + "x" + W + "x" + baseY) return true;
    layer.setAttribute("data-key", H + "x" + W + "x" + baseY);
    layer.innerHTML = "";

    STRANDS.forEach(function (c) {
      var xPct = c[0], seed = 17 + c[1] * 31, r = rnd(seed + i * 7), SW = 54;
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", SW); svg.setAttribute("height", H);
      svg.setAttribute("viewBox", "0 0 " + SW + " " + H);

      var gid = "gvb" + (++uid), defs = document.createElementNS(NS, "defs");
      var g = document.createElementNS(NS, "radialGradient"); g.setAttribute("id", gid);
      [[0, "rgba(255,238,196,1)"], [16, "rgba(255,206,124,.78)"], [40, "rgba(255,178,88,.38)"],
       [68, "rgba(255,158,66,.13)"], [100, "rgba(255,150,60,0)"]].forEach(function (s) {
        var st = document.createElementNS(NS, "stop");
        st.setAttribute("offset", s[0] + "%"); st.setAttribute("stop-color", s[1]); g.appendChild(st);
      });
      defs.appendChild(g); svg.appendChild(defs);

      var pts = [], y = -4;
      while (y < H + 4) {
        var gy = y + baseY;
        pts.push([SW / 2 + Math.sin(gy / 44 + seed) * 5.5, y]);
        y += 12;
      }
      var wire = document.createElementNS(NS, "path");
      wire.setAttribute("d", "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" L "));
      wire.setAttribute("class", "wire"); svg.appendChild(wire);

      for (var k = 2; k < pts.length; k += 3) {
        var p = pts[k], side = (k % 8 === 0 ? 1 : -1), bx = p[0] + side * 4.6, by = p[1] + 3;
        var stem = document.createElementNS(NS, "path");
        stem.setAttribute("d", "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " L" + bx.toFixed(1) + " " + by.toFixed(1));
        stem.setAttribute("class", "wire"); svg.appendChild(stem);
        var halo = document.createElementNS(NS, "circle");
        halo.setAttribute("cx", bx.toFixed(1)); halo.setAttribute("cy", by.toFixed(1));
        halo.setAttribute("r", (5.2 + r() * 3.2).toFixed(1)); halo.setAttribute("fill", "url(#" + gid + ")");
        svg.appendChild(halo);
        var core = document.createElementNS(NS, "circle");
        core.setAttribute("cx", bx.toFixed(1)); core.setAttribute("cy", by.toFixed(1));
        core.setAttribute("r", (1.1 + r() * .35).toFixed(2)); core.setAttribute("class", "core");
        core.style.animationDelay = (r() * 3.2).toFixed(2) + "s";
        core.style.animationDuration = (2.6 + r() * 1.8).toFixed(2) + "s";
        svg.appendChild(core);
      }
      var d = document.createElement("div");
      d.className = "gv"; d.style.left = xPct + "%"; d.style.marginLeft = (-SW / 2) + "px";
      d.style.animationDelay = (c[1] * 2.4).toFixed(1) + "s";
      d.appendChild(svg); layer.appendChild(d);
    });
    return true;
  }

  function drawAll() {
    var originTop = docTop(months[0]);
    months.forEach(function (sec, i) { drawSection(sec, i, originTop); });
  }

  drawAll();
  window.addEventListener("load", drawAll);
  var t;
  window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(drawAll, 200); });
  setTimeout(drawAll, 500); setTimeout(drawAll, 1500); setTimeout(drawAll, 4000);
  setInterval(drawAll, 1200);
  try {
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { drawAll(); });
      months.forEach(function (m) { ro.observe(m); });
    }
  } catch (e) {}
})();

/* ================== التلج ================== */
(function () {
  var c = document.createElement("canvas"); c.id = "snow"; c.setAttribute("aria-hidden", "true");
  document.body.appendChild(c);
  var x = c.getContext("2d"), W, H, flakes = [], COUNT = 90;   // زود الرقم لو عايز تلج أكتر
  function size() {
    var d = window.devicePixelRatio || 1;
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  }
  size(); window.addEventListener("resize", size);
  for (var i = 0; i < COUNT; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H,
    r: 1 + Math.random() * 2.6, v: .35 + Math.random() * .9, p: Math.random() * 6 });
  function fall() {
    x.clearRect(0, 0, W, H); x.fillStyle = "#fff";
    flakes.forEach(function (f) {
      f.y += f.v; f.p += .015; f.x += Math.sin(f.p) * .4;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      x.globalAlpha = .35 + f.r / 6;
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.3); x.fill();
    });
    requestAnimationFrame(fall);
  }
  fall();
})();
