(function (global) {
  const zones = () => global.NTT.data.ZONES;

  function createMap(canvas, hooks) {
    const ctx = canvas.getContext("2d");
    const state = {
      x: 0.18,
      y: 0.78,
      tx: 0.18,
      ty: 0.78,
      running: false,
      unlocked: {},
      look: null,
      dpr: 1
    };

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.dpr = dpr;
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(280, Math.floor(rect.height * dpr));
    }

    function zoneUnlocked(zone, completed) {
      return zone.unlockAfter.every((id) => completed.includes(id));
    }

    function drawSky(w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1a2150");
      g.addColorStop(0.45, "#243056");
      g.addColorStop(1, "#1c3a32");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(231,163,180,0.9)";
      ctx.beginPath();
      ctx.arc(w * 0.86, h * 0.14, Math.min(w, h) * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      for (let i = 0; i < 40; i++) {
        const sx = ((i * 97) % 100) / 100 * w;
        const sy = ((i * 53) % 42) / 100 * h;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    function drawLand(w, h) {
      ctx.fillStyle = "#2d5a45";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.quadraticCurveTo(w * 0.25, h * 0.42, w * 0.5, h * 0.52);
      ctx.quadraticCurveTo(w * 0.75, h * 0.62, w, h * 0.48);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.fillStyle = "#3d6b4e";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.7);
      ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.55, h * 0.72);
      ctx.quadraticCurveTo(w * 0.8, h * 0.84, w, h * 0.68);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = "rgba(224,194,122,0.55)";
      ctx.lineWidth = 6 * state.dpr;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.8);
      ctx.quadraticCurveTo(w * 0.34, h * 0.7, w * 0.5, h * 0.48);
      ctx.quadraticCurveTo(w * 0.64, h * 0.34, w * 0.78, h * 0.32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.5);
      ctx.quadraticCurveTo(w * 0.5, h * 0.62, w * 0.52, h * 0.74);
      ctx.stroke();
    }

    function drawLandmark(zone, w, h, open) {
      const x = zone.x * w;
      const y = zone.y * h;
      ctx.save();
      ctx.globalAlpha = open ? 1 : 0.45;
      if (zone.id === "taurus") {
        ctx.fillStyle = "#6fbf7a";
        ctx.beginPath(); ctx.arc(x, y, 22 * state.dpr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e7a3b4";
        ctx.beginPath(); ctx.arc(x - 10 * state.dpr, y - 6 * state.dpr, 5 * state.dpr, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 8 * state.dpr, y + 4 * state.dpr, 4 * state.dpr, 0, Math.PI * 2); ctx.fill();
      } else if (zone.id === "virgo") {
        ctx.fillStyle = "#d4c27a";
        for (let i = -2; i <= 2; i++) {
          ctx.fillRect(x + i * 8 * state.dpr, y - 18 * state.dpr, 3 * state.dpr, 28 * state.dpr);
        }
        ctx.fillStyle = "#8fbf8a";
        ctx.beginPath(); ctx.ellipse(x, y + 12 * state.dpr, 26 * state.dpr, 8 * state.dpr, 0, 0, Math.PI * 2); ctx.fill();
      } else if (zone.id === "capricorn") {
        ctx.fillStyle = "#8d93a8";
        ctx.beginPath();
        ctx.moveTo(x - 28 * state.dpr, y + 16 * state.dpr);
        ctx.lineTo(x, y - 28 * state.dpr);
        ctx.lineTo(x + 30 * state.dpr, y + 16 * state.dpr);
        ctx.fill();
        ctx.fillStyle = "#f7f1e8";
        ctx.beginPath();
        ctx.moveTo(x - 8 * state.dpr, y - 14 * state.dpr);
        ctx.lineTo(x, y - 28 * state.dpr);
        ctx.lineTo(x + 8 * state.dpr, y - 14 * state.dpr);
        ctx.fill();
      } else {
        ctx.fillStyle = "#e0c27a";
        ctx.beginPath(); ctx.arc(x, y, 14 * state.dpr, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#3a2458";
        ctx.lineWidth = 2 * state.dpr;
        ctx.beginPath(); ctx.arc(x, y, 20 * state.dpr, 0, Math.PI * 2); ctx.stroke();
      }
      if (open) {
        ctx.strokeStyle = "rgba(240,215,140,0.9)";
        ctx.lineWidth = 2 * state.dpr;
        ctx.beginPath();
        ctx.arc(x, y, 30 * state.dpr, 0, Math.PI * 2);
        ctx.stroke();
      }
      const label = open ? zone.name : zone.name + " · locked";
      ctx.font = `${12 * state.dpr}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = "center";
      const tw = ctx.measureText(label).width;
      const ly = y + 46 * state.dpr;
      ctx.fillStyle = "rgba(11,16,36,0.72)";
      ctx.fillRect(x - tw / 2 - 6 * state.dpr, ly - 12 * state.dpr, tw + 12 * state.dpr, 18 * state.dpr);
      ctx.fillStyle = "#f7f1e8";
      ctx.fillText(label, x, ly);
      ctx.restore();
    }

    function drawPlayer(w, h) {
      const x = state.x * w;
      const y = state.y * h;
      const look = state.look || {};
      const skin = global.NTT.art.SKINS[Number(look.skin) || 0];
      const hair = global.NTT.art.HAIR_COLORS[Number(look.hairColor) || 0];
      const s = state.dpr;
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath(); ctx.ellipse(x, y + 16 * s, 12 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = look.outfit === "tunic" ? "#2f6b4f" : look.outfit === "dress" ? "#7a3d62" : "#3d2a62";
      ctx.beginPath(); ctx.ellipse(x, y + 4 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(x, y - 12 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(x, y - 16 * s, 8 * s, Math.PI, 0); ctx.fill();
    }

    function frame() {
      if (!state.running) return;
      const w = canvas.width;
      const h = canvas.height;
      const dx = state.tx - state.x;
      const dy = state.ty - state.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.004) {
        state.x += dx * 0.08;
        state.y += dy * 0.08;
      }
      drawSky(w, h);
      drawLand(w, h);
      const completed = hooks.completed();
      zones().forEach((z) => drawLandmark(z, w, h, zoneUnlocked(z, completed)));
      drawPlayer(w, h);
      requestAnimationFrame(frame);
    }

    function hitZone(px, py) {
      const rect = canvas.getBoundingClientRect();
      const x = (px - rect.left) / rect.width;
      const y = (py - rect.top) / rect.height;
      let best = null;
      let bestD = 0.09;
      zones().forEach((z) => {
        const d = Math.hypot(z.x - x, z.y - y);
        if (d < bestD) { bestD = d; best = z; }
      });
      return { zone: best, x, y };
    }

    function onPointer(ev) {
      const pt = ev.changedTouches ? ev.changedTouches[0] : ev;
      const hit = hitZone(pt.clientX, pt.clientY);
      if (hit.zone) {
        state.tx = hit.zone.x;
        state.ty = hit.zone.y + 0.06;
        hooks.onZone(hit.zone);
      } else {
        state.tx = Math.max(0.06, Math.min(0.94, hit.x));
        state.ty = Math.max(0.2, Math.min(0.9, hit.y));
      }
    }

    canvas.addEventListener("pointerdown", onPointer);

    return {
      start(look) {
        state.look = look;
        resize();
        if (!state.running) {
          state.running = true;
          requestAnimationFrame(frame);
        }
      },
      stop() { state.running = false; },
      resize,
      setLook(look) { state.look = look; }
    };
  }

  global.NTT = global.NTT || {};
  global.NTT.map = { createMap };
})(window);
