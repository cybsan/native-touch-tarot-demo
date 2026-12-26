/* Animated cosmic background: nebula, twinkling stars, sacred geometry, sparkles.
   Uses requestAnimationFrame, caps particle counts, and calms down for prefers-reduced-motion. */
(function (global) {
  const canvas = document.createElement("canvas");
  canvas.id = "cosmos";
  canvas.setAttribute("aria-hidden", "true");
  const stars = document.getElementById("stars");
  if (stars && stars.parentNode) stars.parentNode.insertBefore(canvas, stars.nextSibling);
  else document.body.insertBefore(canvas, document.body.firstChild);
  const ctx = canvas.getContext("2d");

  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reduced = !!(mq && mq.matches);
  let calmPref = false; // user toggle
  let W = 0, H = 0, dpr = 1;
  let starList = [], dust = [], shooters = [];
  let raf = 0, last = 0, t = 0;
  let running = false;
  let pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  const PAL = {
    pink: [231, 163, 180],
    gold: [240, 215, 140],
    plum: [140, 90, 190],
    white: [255, 255, 255]
  };

  function isPhone() { return Math.min(window.innerWidth, window.innerHeight) < 600; }
  function calm() { return reduced || calmPref; }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, isPhone() ? 1.5 : 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    seed();
    if (calm()) drawStatic();
  }

  function seed() {
    const area = W * H;
    const nStars = Math.min(isPhone() ? 90 : 190, Math.round(area / 7000));
    const nDust = Math.min(isPhone() ? 22 : 48, Math.round(area / 26000));
    starList = [];
    for (let i = 0; i < nStars; i++) {
      const pick = Math.random();
      const col = pick < 0.55 ? PAL.white : pick < 0.75 ? PAL.gold : pick < 0.92 ? PAL.pink : PAL.plum;
      starList.push({
        x: Math.random() * W, y: Math.random() * H,
        r: rand(0.5, 1.8) * (Math.random() < 0.08 ? 1.9 : 1),
        p: rand(0, Math.PI * 2), s: rand(0.6, 2.2),
        depth: rand(0.2, 1), col, flare: Math.random() < 0.07
      });
    }
    dust = [];
    for (let i = 0; i < nDust; i++) {
      const pick = Math.random();
      dust.push({
        x: Math.random() * W, y: Math.random() * H,
        r: rand(1.2, 3.2), vy: rand(6, 18), vx: rand(-4, 4),
        p: rand(0, Math.PI * 2), col: pick < 0.5 ? PAL.gold : PAL.pink
      });
    }
  }

  function nebula(time) {
    // soft drifting clouds
    const blobs = [
      { x: 0.18, y: 0.22, r: 0.55, c: [90, 52, 140], a: 0.34, sp: 0.05 },
      { x: 0.82, y: 0.3, r: 0.5, c: [170, 80, 130], a: 0.26, sp: 0.04 },
      { x: 0.5, y: 0.85, r: 0.6, c: [58, 36, 110], a: 0.38, sp: 0.03 },
      { x: 0.7, y: 0.7, r: 0.35, c: [200, 120, 150], a: 0.14, sp: 0.06 }
    ];
    ctx.globalCompositeOperation = "lighter";
    blobs.forEach((b, i) => {
      const ox = Math.sin(time * b.sp + i) * 0.05 + (pointer.x - 0.5) * 0.02 * (i + 1);
      const oy = Math.cos(time * b.sp * 0.8 + i * 2) * 0.04 + (pointer.y - 0.5) * 0.02;
      const cx = (b.x + ox) * W, cy = (b.y + oy) * H;
      const rr = b.r * Math.max(W, H);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, "rgba(" + b.c.join(",") + "," + b.a + ")");
      g.addColorStop(0.5, "rgba(" + b.c.join(",") + "," + b.a * 0.35 + ")");
      g.addColorStop(1, "rgba(" + b.c.join(",") + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    });
    ctx.globalCompositeOperation = "source-over";
  }

  function polygon(cx, cy, r, n, rot) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = rot + i * Math.PI * 2 / n;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }

  function sacred(time) {
    const cx = W * 0.5 + (pointer.x - 0.5) * -18;
    const cy = H * 0.42 + (pointer.y - 0.5) * -12;
    const R = Math.min(W, H) * (isPhone() ? 0.46 : 0.42);
    ctx.save();
    ctx.lineWidth = 1;
    // flower of life rings
    const rot = time * 0.03;
    ctx.strokeStyle = "rgba(240,215,140,0.10)";
    for (let ring = 1; ring <= 2; ring++) {
      const count = ring * 6;
      for (let i = 0; i < count; i++) {
        const a = rot + i * Math.PI * 2 / count + (ring === 2 ? Math.PI / 6 : 0);
        const x = cx + Math.cos(a) * R * 0.34 * ring;
        const y = cy + Math.sin(a) * R * 0.34 * ring;
        ctx.beginPath(); ctx.arc(x, y, R * 0.34, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, Math.PI * 2); ctx.stroke();
    // outer rings and ticks
    ctx.strokeStyle = "rgba(231,163,180,0.12)";
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.1, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(240,215,140,0.16)";
    for (let i = 0; i < 36; i++) {
      const a = -rot * 1.5 + i * Math.PI * 2 / 36;
      const r1 = R * 1.02, r2 = R * (i % 3 === 0 ? 1.1 : 1.06);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    // rotating triangles (hexagram)
    ctx.strokeStyle = "rgba(231,163,180,0.13)";
    polygon(cx, cy, R * 0.98, 3, rot * 2 - Math.PI / 2); ctx.stroke();
    polygon(cx, cy, R * 0.98, 3, -rot * 2 + Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = "rgba(240,215,140,0.09)";
    polygon(cx, cy, R * 0.7, 6, -rot); ctx.stroke();
    ctx.restore();
  }

  function drawStars(time, dt) {
    starList.forEach((s) => {
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.s + s.p));
      if (!calm()) {
        s.y += dt * 3 * s.depth;
        if (s.y > H + 2) { s.y = -2; s.x = Math.random() * W; }
      }
      const px = s.x + (pointer.x - 0.5) * 14 * s.depth;
      const py = s.y + (pointer.y - 0.5) * 10 * s.depth;
      ctx.fillStyle = "rgba(" + s.col.join(",") + "," + tw.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(px, py, s.r, 0, Math.PI * 2); ctx.fill();
      if (s.flare && tw > 0.7) {
        const L = s.r * 6 * tw;
        ctx.strokeStyle = "rgba(" + s.col.join(",") + "," + (tw * 0.5).toFixed(3) + ")";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(px - L, py); ctx.lineTo(px + L, py); ctx.moveTo(px, py - L); ctx.lineTo(px, py + L); ctx.stroke();
      }
    });
  }

  function drawDust(time, dt) {
    ctx.globalCompositeOperation = "lighter";
    dust.forEach((d) => {
      if (!calm()) {
        d.y -= d.vy * dt;
        d.x += (d.vx + Math.sin(time + d.p) * 6) * dt;
        if (d.y < -6) { d.y = H + 6; d.x = Math.random() * W; }
        if (d.x < -6) d.x = W + 6; if (d.x > W + 6) d.x = -6;
      }
      const a = 0.35 + 0.35 * Math.sin(time * 1.7 + d.p);
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4);
      g.addColorStop(0, "rgba(" + d.col.join(",") + "," + a.toFixed(3) + ")");
      g.addColorStop(1, "rgba(" + d.col.join(",") + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalCompositeOperation = "source-over";
  }

  function drawShooters(dt) {
    if (calm()) return;
    if (shooters.length < 2 && Math.random() < dt * 0.18) {
      shooters.push({ x: rand(W * 0.1, W * 0.9), y: rand(0, H * 0.3), vx: rand(-380, -220), vy: rand(120, 220), life: 1 });
    }
    shooters = shooters.filter((s) => s.life > 0);
    shooters.forEach((s) => {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt * 0.9;
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.18, s.y - s.vy * 0.18);
      g.addColorStop(0, "rgba(255,240,250," + Math.max(0, s.life).toFixed(3) + ")");
      g.addColorStop(1, "rgba(231,163,180,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 0.18, s.y - s.vy * 0.18); ctx.stroke();
    });
  }

  function paint(time, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    nebula(time);
    sacred(time);
    drawStars(time, dt);
    drawDust(time, dt);
    drawShooters(dt);
  }

  function drawStatic() {
    if (!W) return;
    paint(0, 0);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    t += dt;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    paint(t, dt);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (calm()) { stop(); drawStatic(); return; }
    if (running || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function applyCalmClass() {
    document.documentElement.classList.toggle("calm", calm());
  }

  function setCalm(v) {
    calmPref = !!v;
    applyCalmClass();
    if (calm()) { stop(); drawStatic(); } else start();
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });
  window.addEventListener("pointermove", (e) => {
    if (calm()) return;
    pointer.tx = e.clientX / Math.max(1, W);
    pointer.ty = e.clientY / Math.max(1, H);
  }, { passive: true });
  if (mq) {
    const onChange = (e) => { reduced = e.matches; applyCalmClass(); if (calm()) { stop(); drawStatic(); } else start(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  resize();
  applyCalmClass();
  start();

  global.NTT = global.NTT || {};
  global.NTT.fx = { setCalm, isCalm: calm, systemReduced: () => reduced };
})(window);
