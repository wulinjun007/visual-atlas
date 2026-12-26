/* AI ATLAS — hero canvas: cobalt horizon dot-field (stars, planet limb, orbits) */
(function () {
  "use strict";

  var AI = (window.ATLAS = window.ATLAS || {});
  var hero = document.querySelector(".v2-hero");
  if (!hero) return;

  var wrap = hero.querySelector(".v2-hero__shader");
  var canvas = hero.querySelector(".v2-hero__canvas");
  if (!wrap || !canvas) return;

  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  var W = 0, H = 0, DPR = 1;
  var dark = true;
  var running = false;
  var raf = 0;
  var lastTime = 0;
  var clock = 0;
  var inView = true;
  var tabVisible = !document.hidden;
  var scrollProgress = 0;
  var scrollTarget = 0;
  var pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45, active: false };
  var parallax = { x: 0, y: 0 };

  var stars = [];
  var dots = [];
  var rings = [];
  var beacons = [];
  var geo = { cx: 0, cy: 0, R: 0, topY: 0 };
  var planetLayer = document.createElement("canvas");

  function rand(a, b) { return a + Math.random() * (b - a); }

  function computeGeometry() {
    var topY = H * (W < 640 ? 0.62 : 0.60);
    var R = W * 1.05;
    var cx = W / 2;
    var cy = topY + R;
    return { cx: cx, cy: cy, R: R, topY: topY };
  }

  function build() {
    var s = Math.min(1.3, Math.max(0.68, W / 1440));
    geo = computeGeometry();

    /* --- stars --- */
    stars = [];
    var count = Math.round((W * H) / 3400);
    for (var i = 0; i < count; i++) {
      var big = Math.random() < 0.055;
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.86,
        r: big ? rand(1.25, 2.05) : rand(0.35, 1.05),
        a: big ? rand(0.72, 1) : rand(0.22, 0.82),
        tw: rand(0, Math.PI * 2),
        sp: rand(0.35, 1.7),
        blue: Math.random() < 0.34,
        big: big
      });
    }

    /* --- planet surface dots (concentric dotted rows hugging the limb) --- */
    dots = [];
    var dr = 15 * s;
    var maxDepth = (H - geo.topY) + 40;
    var rows = Math.ceil(maxDepth / dr) + 2;
    for (var k = 1; k <= rows; k++) {
      var r = geo.R - k * dr;
      if (r <= 0) break;
      var maxSin = Math.min(1, (geo.cx + 30) / r);
      var aMax = Math.asin(maxSin);
      var step = (11.5 * s) / r;
      var depthFade = Math.pow(Math.max(0, 1 - k / rows), 0.55);
      for (var a = -aMax; a <= aMax; a += step) {
        var y = geo.cy - Math.cos(a) * r;
        if (y > H + 6) continue;
        var centerBias = 0.55 + 0.45 * Math.cos(a);
        var alpha = (0.12 + 0.52 * depthFade) * centerBias;
        if (Math.random() < 0.03) alpha = Math.min(0.95, alpha + 0.35);
        dots.push({
          x: geo.cx + Math.sin(a) * r,
          y: y,
          r: rand(0.75, 1.35) * s,
          a: alpha
        });
      }
    }

    /* --- orbit rings --- */
    rings = [
      { rx: W * 0.60, ry: W * 0.185, rot: -0.30, y: geo.topY - H * 0.035, alpha: 0.24, speed: 0.045, phase: 0.6, dash: null },
      { rx: W * 0.82, ry: W * 0.30, rot: 0.24, y: geo.topY - H * 0.005, alpha: 0.16, speed: -0.03, phase: 2.4, dash: null },
      { rx: W * 0.46, ry: W * 0.115, rot: -0.52, y: geo.topY - H * 0.105, alpha: 0.15, speed: 0.06, phase: 4.1, dash: [2, 6] }
    ];

    /* --- bright beacons sitting on the limb --- */
    beacons = [-0.22, 0.16, 0.34].map(function (dx, idx) {
      var x = geo.cx + dx * W;
      var dy = Math.sqrt(Math.max(0, geo.R * geo.R - dx * W * dx * W));
      return { x: x, y: geo.cy - dy, phase: idx * 1.9, size: idx === 1 ? 1.25 : 1 };
    });

    renderPlanetLayer();
  }

  function renderPlanetLayer() {
    var pw = Math.max(1, Math.round(W * DPR));
    var ph = Math.max(1, Math.round(H * DPR));
    planetLayer.width = pw;
    planetLayer.height = ph;
    var g = planetLayer.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.clearRect(0, 0, W, H);

    var cx = geo.cx, cy = geo.cy, R = geo.R;

    /* outer atmosphere halo */
    var haloR = Math.max(W, H) * 0.24;
    var halo = g.createRadialGradient(cx, cy, R - 6, cx, cy, R + haloR);
    halo.addColorStop(0, "rgba(126, 174, 255, 0.55)");
    halo.addColorStop(0.10, "rgba(59, 130, 246, 0.33)");
    halo.addColorStop(0.32, "rgba(37, 99, 235, 0.13)");
    halo.addColorStop(0.66, "rgba(29, 78, 216, 0.045)");
    halo.addColorStop(1, "rgba(29, 78, 216, 0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, W, H);

    /* planet disk */
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.clip();
    var disk = g.createLinearGradient(0, geo.topY, 0, H);
    disk.addColorStop(0, "rgba(15, 26, 58, 0.90)");
    disk.addColorStop(0.25, "rgba(9, 16, 38, 0.94)");
    disk.addColorStop(1, "rgba(5, 9, 22, 0.985)");
    g.fillStyle = disk;
    g.fillRect(0, 0, W, H);

    /* inner rim glow along the limb */
    var rim = g.createRadialGradient(cx, cy, R - Math.min(150, R * 0.2), cx, cy, R);
    rim.addColorStop(0, "rgba(59, 130, 246, 0)");
    rim.addColorStop(0.75, "rgba(59, 130, 246, 0.10)");
    rim.addColorStop(1, "rgba(147, 197, 253, 0.34)");
    g.fillStyle = rim;
    g.fillRect(0, 0, W, H);

    /* faint latitude structure lines */
    g.strokeStyle = "rgba(147, 197, 253, 0.055)";
    g.lineWidth = 1;
    var dr = 15 * Math.min(1.3, Math.max(0.68, W / 1440));
    for (var k = 4; k < 40; k += 4) {
      var rr = R - k * dr;
      if (rr <= 0) break;
      g.beginPath();
      g.arc(cx, cy, rr, Math.PI * 1.12, Math.PI * 1.88);
      g.stroke();
    }

    /* surface dots */
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      g.fillStyle = "rgba(147, 197, 253, " + d.a.toFixed(3) + ")";
      g.beginPath();
      g.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      g.fill();
    }

    /* limb bloom */
    g.lineWidth = 9;
    g.strokeStyle = "rgba(96, 165, 250, 0.16)";
    g.beginPath();
    g.arc(cx, cy, R - 1, Math.PI * 0.96, Math.PI * 2.04);
    g.stroke();

    /* bright limb line with glow */
    g.save();
    g.shadowColor = "rgba(96, 165, 250, 0.95)";
    g.shadowBlur = 24;
    g.strokeStyle = "rgba(214, 232, 255, 0.95)";
    g.lineWidth = 1.7;
    g.beginPath();
    g.arc(cx, cy, R, Math.PI * 0.94, Math.PI * 2.06);
    g.stroke();
    g.restore();

    /* hot spots on the horizon */
    [-0.18, 0.06, 0.27].forEach(function (dx, idx) {
      var hx = cx + dx * W;
      var hy = cy - Math.sqrt(Math.max(0, R * R - dx * W * dx * W));
      var hr = (idx === 1 ? 210 : 150) * Math.min(1.25, Math.max(0.7, W / 1440));
      var hg = g.createRadialGradient(hx, hy, 0, hx, hy, hr);
      hg.addColorStop(0, idx === 1 ? "rgba(191, 219, 254, 0.34)" : "rgba(147, 197, 253, 0.22)");
      hg.addColorStop(0.45, "rgba(59, 130, 246, 0.10)");
      hg.addColorStop(1, "rgba(59, 130, 246, 0)");
      g.fillStyle = hg;
      g.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    });

    g.restore();
  }

  function resize() {
    var rect = wrap.getBoundingClientRect();
    W = Math.max(rect.width, 320);
    H = Math.max(rect.height, 480);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    if (!running) renderStatic();
  }

  function draw(time) {
    ctx.clearRect(0, 0, W, H);

    /* smooth pointer + scroll */
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;
    parallax.x = (pointer.x - 0.5) * -16;
    parallax.y = (pointer.y - 0.45) * -9;
    scrollProgress += (scrollTarget - scrollProgress) * 0.08;

    var px = parallax.x * 0.35;
    var py = parallax.y * 0.35;

    /* stars */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.72 + 0.28 * Math.sin(time * s.sp + s.tw);
      var alpha = s.a * tw;
      var x = s.x + parallax.x * (s.big ? 1.15 : 0.8);
      var y = s.y + parallax.y * (s.big ? 1.15 : 0.8);
      if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
      if (s.big) {
        ctx.save();
        ctx.shadowColor = s.blue ? "rgba(147,197,253,0.9)" : "rgba(255,255,255,0.85)";
        ctx.shadowBlur = 10;
        ctx.fillStyle = s.blue ? "rgba(196, 222, 255," + alpha.toFixed(3) + ")" : "rgba(255,255,255," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = s.blue
          ? "rgba(191, 219, 254," + alpha.toFixed(3) + ")"
          : "rgba(255,255,255," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* orbit rings + moving satellites */
    for (var rIdx = 0; rIdx < rings.length; rIdx++) {
      var ring = rings[rIdx];
      ctx.save();
      ctx.translate(geo.cx + px * 0.6, ring.y + py * 0.6);
      ctx.rotate(ring.rot);
      ctx.strokeStyle = "rgba(147, 197, 253, " + ring.alpha + ")";
      ctx.lineWidth = 1;
      if (ring.dash) ctx.setLineDash(ring.dash);
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      /* satellite */
      var t = ring.phase + time * ring.speed;
      var sx = Math.cos(t) * ring.rx;
      var sy = Math.sin(t) * ring.ry;
      ctx.shadowColor = "rgba(147, 197, 253, 0.95)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "rgba(236, 245, 255, 0.95)";
      ctx.beginPath();
      ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* planet layer */
    var shiftY = scrollProgress * 46;
    ctx.drawImage(planetLayer, px * 0.5, py * 0.5 + shiftY, W, H);

    /* beacons pulsing on the limb */
    for (var bIdx = 0; bIdx < beacons.length; bIdx++) {
      var b = beacons[bIdx];
      var pulse = 0.55 + 0.45 * Math.sin(time * 1.15 + b.phase);
      var bx = b.x + px * 0.5;
      var by = b.y + py * 0.5 + shiftY;
      var bg = ctx.createRadialGradient(bx, by, 0, bx, by, 26 * b.size);
      bg.addColorStop(0, "rgba(224, 240, 255, " + (0.75 * pulse + 0.2).toFixed(3) + ")");
      bg.addColorStop(0.35, "rgba(125, 190, 255, " + (0.35 * pulse).toFixed(3) + ")");
      bg.addColorStop(1, "rgba(59, 130, 246, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, 26 * b.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(244, 249, 255, 0.95)";
      ctx.beginPath();
      ctx.arc(bx, by, 1.9 * b.size, 0, Math.PI * 2);
      ctx.fill();
    }

    /* subtle bottom vignette to blend into the next section */
    var veil = ctx.createLinearGradient(0, H - 170, 0, H);
    veil.addColorStop(0, "rgba(9, 10, 14, 0)");
    veil.addColorStop(1, "rgba(9, 10, 14, 0.55)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, H - 170, W, 170);
  }

  function renderStatic() {
    if (!dark) return;
    draw(0);
  }

  function frame(now) {
    if (!running) return;
    var dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    clock += dt;
    draw(clock);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || !dark || reduced.matches) return;
    running = true;
    lastTime = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function clear() {
    ctx.clearRect(0, 0, W, H);
  }

  function syncRunning() {
    if (!dark) {
      stop();
      clear();
      return;
    }
    if (reduced.matches) {
      stop();
      renderStatic();
      return;
    }
    if (inView && tabVisible) start();
    else stop();
  }

  function setTheme(isDark) {
    dark = !!isDark;
    wrap.setAttribute("data-ready", "true");
    if (dark) {
      build();
      syncRunning();
    } else {
      stop();
      clear();
    }
  }

  /* --- scroll parallax for hero content --- */
  function computeScroll(immediate) {
    if (reduced.matches) {
      hero.style.removeProperty("--hero-scroll-shift");
      hero.style.removeProperty("--hero-scroll-opacity");
      scrollTarget = 0;
      return;
    }
    var rect = hero.getBoundingClientRect();
    var span = Math.max(rect.height * 0.85, 1);
    var progress = Math.max(0, Math.min(1.25, -rect.top / span));
    scrollTarget = progress;
    if (immediate) scrollProgress = progress;
    var clamped = Math.max(0, Math.min(1, progress));
    hero.style.setProperty("--hero-scroll-shift", (clamped * 84).toFixed(1) + "px");
    hero.style.setProperty("--hero-scroll-opacity", Math.max(0.14, 1 - clamped * 1.12).toFixed(3));
  }

  /* --- events --- */
  var scrollRaf = 0;
  window.addEventListener("scroll", function () {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(function () { scrollRaf = 0; computeScroll(false); });
  }, { passive: true });

  wrap.addEventListener("pointermove", function (e) {
    if (!finePointer.matches && e.pointerType !== "mouse") return;
    var rect = wrap.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.tx = (e.clientX - rect.left) / rect.width;
    pointer.ty = (e.clientY - rect.top) / rect.height;
  }, { passive: true });
  hero.addEventListener("pointerleave", function () {
    pointer.tx = 0.5;
    pointer.ty = 0.45;
  }, { passive: true });

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () { resize(); });
    ro.observe(wrap);
  } else {
    window.addEventListener("resize", resize);
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      inView = entries.some(function (entry) { return entry.isIntersecting; });
      syncRunning();
    }, { rootMargin: "80px 0px", threshold: 0.01 });
    io.observe(hero);
  }

  document.addEventListener("visibilitychange", function () {
    tabVisible = !document.hidden;
    syncRunning();
  });

  var onMotionChange = function () {
    computeScroll(true);
    syncRunning();
    if (reduced.matches && dark) renderStatic();
  };
  if (reduced.addEventListener) reduced.addEventListener("change", onMotionChange);
  else if (reduced.addListener) reduced.addListener(onMotionChange);

  /* --- boot --- */
  resize();
  computeScroll(true);
  dark = AI.resolvedTheme ? AI.resolvedTheme() === "dark" : true;
  setTheme(dark);

  ATLAS.heroEngine = {
    setTheme: setTheme,
    resize: resize
  };
})();
