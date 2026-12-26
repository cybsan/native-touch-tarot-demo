(function (global) {
  const zones = () => global.NTT.data.ZONES;

  function createMap(canvas, hooks) {
    const ctx = canvas.getContext("2d");
    const state = {
      x: 0.18, y: 0.88, tx: 0.18, ty: 0.88,
      running: false, look: null, dpr: 1, t: 0, last: 0, fireflies: []
    };

    function calm() { return !!(global.NTT.fx && global.NTT.fx.isCalm()); }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.dpr = dpr;
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(280, Math.floor(rect.height * dpr));
      seedFireflies();
    }

    function seedFireflies() {
      const n = canvas.width < 700 ? 16 : 30;
      state.fireflies = [];
      for (let i = 0; i < n; i++) {
        state.fireflies.push({ x: Math.random(), y: 0.35 + Math.random() * 0.6, p: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 0.8, r: 1 + Math.random() * 1.6 });
      }
    }

    function zoneUnlocked(zone, completed) {
      return zone.unlockAfter.every((id) => completed.includes(id));
    }

    function hexParts(hex) {
      const n = parseInt(hex.slice(1), 16);
      return (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255);
    }
    function hexA(hex, a) { return "rgba(" + hexParts(hex) + "," + a + ")"; }

    function glow(x, y, r, rgb, alpha) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(" + rgb + "," + alpha + ")");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    function drawSky(w, h, t) {
      const s = state.dpr;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0c1130");
      g.addColorStop(0.35, "#241a4a");
      g.addColorStop(0.6, "#3a2458");
      g.addColorStop(1, "#1b2a3a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const drift = calm() ? 0 : Math.sin(t * 0.15) * 0.03;
      glow(w * (0.3 + drift), h * 0.2, Math.max(w, h) * 0.45, "120,70,170", 0.35);
      glow(w * (0.75 - drift), h * 0.32, Math.max(w, h) * 0.35, "200,100,150", 0.22);
      ctx.restore();

      for (let i = 0; i < 70; i++) {
        const sx = ((i * 97) % 100) / 100 * w;
        const sy = ((i * 53) % 46) / 100 * h;
        const tw = calm() ? 0.7 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + i));
        ctx.fillStyle = i % 6 === 0 ? "rgba(240,215,140," + tw + ")" : "rgba(255,255,255," + tw * 0.85 + ")";
        const r = (i % 9 === 0 ? 1.8 : 1.1) * s;
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      }

      const mx = w * 0.86, my = h * 0.15, mr = Math.min(w, h) * 0.065;
      const pulse = calm() ? 1 : 1 + Math.sin(t * 0.8) * 0.06;
      glow(mx, my, mr * 4.2 * pulse, "231,163,180", 0.45);
      const mg = ctx.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr);
      mg.addColorStop(0, "#fbe3e8");
      mg.addColorStop(0.55, "#e7a3b4");
      mg.addColorStop(1, "#b86f88");
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(170,100,125,0.35)";
      [[-0.3, 0.2, 0.18], [0.25, -0.25, 0.12], [0.3, 0.35, 0.1]].forEach((c) => {
        ctx.beginPath(); ctx.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save();
      ctx.translate(w * 0.5, h * 0.36);
      ctx.rotate(calm() ? 0 : t * 0.02);
      ctx.strokeStyle = "rgba(240,215,140,0.13)";
      ctx.lineWidth = 1 * s;
      const R = Math.min(w, h) * 0.3;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, R * 0.82, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.stroke();
      }
      ctx.restore();
    }

    function hill(w, h, base, amp1, amp2, color1, color2) {
      const g = ctx.createLinearGradient(0, h * base, 0, h);
      g.addColorStop(0, color1);
      g.addColorStop(1, color2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, h * base);
      ctx.quadraticCurveTo(w * 0.25, h * (base - amp1), w * 0.5, h * base);
      ctx.quadraticCurveTo(w * 0.75, h * (base + amp2), w, h * (base - amp1 * 0.6));
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
    }

    function drawMountains(w, h) {
      const peaks = [[0.05, 0.5, 0.12], [0.3, 0.46, 0.1], [0.62, 0.42, 0.14], [0.8, 0.34, 0.12], [0.95, 0.46, 0.1]];
      peaks.forEach((p, i) => {
        const x = p[0] * w, top = p[1] * h, half = p[2] * w;
        ctx.fillStyle = i % 2 ? "#2a2250" : "#33275c";
        ctx.beginPath();
        ctx.moveTo(x - half, h * 0.56);
        ctx.lineTo(x, top);
        ctx.lineTo(x + half, h * 0.56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(243,220,230,0.55)";
        const rise = h * 0.56 - top;
        ctx.beginPath();
        ctx.moveTo(x - half * 0.22, top + rise * 0.22);
        ctx.lineTo(x, top);
        ctx.lineTo(x + half * 0.22, top + rise * 0.22);
        ctx.lineTo(x + half * 0.08, top + rise * 0.18);
        ctx.lineTo(x, top + rise * 0.26);
        ctx.lineTo(x - half * 0.1, top + rise * 0.17);
        ctx.closePath();
        ctx.fill();
      });
      const mist = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.6);
      mist.addColorStop(0, "rgba(231,163,180,0)");
      mist.addColorStop(0.6, "rgba(231,163,180,0.10)");
      mist.addColorStop(1, "rgba(231,163,180,0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, h * 0.46, w, h * 0.14);
    }

    function tree(x, y, size) {
      ctx.fillStyle = "#2a1d2e";
      ctx.fillRect(x - size * 0.08, y - size * 0.3, size * 0.16, size * 0.32);
      ctx.fillStyle = "#1f4a38";
      for (let i = 0; i < 3; i++) {
        const yy = y - size * (0.25 + i * 0.22);
        const ww = size * (0.5 - i * 0.12);
        ctx.beginPath();
        ctx.moveTo(x - ww, yy);
        ctx.lineTo(x, yy - size * 0.42);
        ctx.lineTo(x + ww, yy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "rgba(143,191,138,0.25)";
      ctx.beginPath();
      ctx.moveTo(x - size * 0.2, y - size * 0.5);
      ctx.lineTo(x, y - size * 0.9);
      ctx.lineTo(x + size * 0.05, y - size * 0.55);
      ctx.closePath();
      ctx.fill();
    }

    function drawLand(w, h, t) {
      const s = state.dpr;
      drawMountains(w, h);
      hill(w, h, 0.55, 0.1, 0.08, "#2a5a46", "#1e4436");
      hill(w, h, 0.68, 0.08, 0.1, "#356b4e", "#244e3c");
      hill(w, h, 0.84, 0.06, 0.05, "#3f7a56", "#2a5640");

      ctx.strokeStyle = "rgba(240,215,140,0.08)";
      ctx.lineWidth = 1 * s;
      for (let k = 0; k < 4; k++) {
        const yy = 0.72 + k * 0.07;
        ctx.beginPath();
        ctx.moveTo(0, h * yy);
        ctx.quadraticCurveTo(w * 0.3, h * (yy - 0.06), w * 0.55, h * yy);
        ctx.quadraticCurveTo(w * 0.8, h * (yy + 0.05), w, h * (yy - 0.03));
        ctx.stroke();
      }

      [[0.06, 0.66, 0.12], [0.36, 0.6, 0.09], [0.66, 0.56, 0.1], [0.92, 0.62, 0.13], [0.42, 0.9, 0.1], [0.7, 0.92, 0.12]].forEach((p) => {
        tree(p[0] * w, p[1] * h, p[2] * h);
      });

      const path = new Path2D();
      path.moveTo(w * 0.16, h * 0.8);
      path.quadraticCurveTo(w * 0.34, h * 0.7, w * 0.5, h * 0.48);
      path.quadraticCurveTo(w * 0.64, h * 0.34, w * 0.78, h * 0.32);
      const branch = new Path2D();
      branch.moveTo(w * 0.5, h * 0.5);
      branch.quadraticCurveTo(w * 0.5, h * 0.62, w * 0.52, h * 0.74);
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(240,215,140,0.18)";
      ctx.lineWidth = 16 * s;
      ctx.stroke(path); ctx.stroke(branch);
      ctx.strokeStyle = "rgba(224,194,122,0.75)";
      ctx.lineWidth = 4 * s;
      ctx.stroke(path); ctx.stroke(branch);
      if (!calm()) {
        ctx.setLineDash([2 * s, 18 * s]);
        ctx.lineDashOffset = -t * 30 * s;
        ctx.strokeStyle = "rgba(255,245,220,0.95)";
        ctx.lineWidth = 4 * s;
        ctx.stroke(path); ctx.stroke(branch);
        ctx.setLineDash([]);
      }
      ctx.restore();

      for (let i = 0; i < 26; i++) {
        const fx = ((i * 61) % 97) / 97 * w;
        const fy = (0.6 + ((i * 37) % 38) / 100) * h;
        if (i % 3 === 0) {
          ctx.fillStyle = i % 2 ? "rgba(231,163,180,0.85)" : "rgba(240,215,140,0.85)";
          for (let k = 0; k < 5; k++) {
            const a = k * Math.PI * 2 / 5;
            ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2.4 * s, fy + Math.sin(a) * 2.4 * s, 1.6 * s, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = "#fff6d8";
          ctx.beginPath(); ctx.arc(fx, fy, 1.1 * s, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = "rgba(160,210,150,0.45)";
          ctx.lineWidth = 1.2 * s;
          ctx.beginPath();
          ctx.moveTo(fx, fy); ctx.lineTo(fx - 2 * s, fy - 6 * s);
          ctx.moveTo(fx, fy); ctx.lineTo(fx + 2 * s, fy - 7 * s);
          ctx.stroke();
        }
      }
    }

    function drawFireflies(w, h, t) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      state.fireflies.forEach((f) => {
        const x = (f.x + (calm() ? 0 : Math.sin(t * f.s + f.p) * 0.02)) * w;
        const y = (f.y + (calm() ? 0 : Math.cos(t * f.s * 0.7 + f.p) * 0.02)) * h;
        const a = calm() ? 0.5 : 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 * f.s + f.p));
        glow(x, y, f.r * 6 * state.dpr, "240,230,150", a);
      });
      ctx.restore();
    }

    function pentagram(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + i * 4 * Math.PI / 5;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    function drawLandmark(zone, w, h, open, t) {
      const s = state.dpr;
      const x = zone.x * w;
      const y = zone.y * h;
      ctx.save();
      ctx.globalAlpha = open ? 1 : 0.5;

      if (open) {
        const pulse = calm() ? 1 : 1 + Math.sin(t * 1.6 + zone.x * 5) * 0.12;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        glow(x, y, 58 * s * pulse, "240,215,140", 0.45);
        ctx.restore();
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(calm() ? 0 : t * 0.4);
        ctx.strokeStyle = "rgba(240,215,140,0.9)";
        ctx.lineWidth = 1.6 * s;
        ctx.setLineDash([6 * s, 5 * s]);
        ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(231,163,180,0.95)";
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 34 * s, Math.sin(a) * 34 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      ctx.fillStyle = "rgba(20,16,40,0.55)";
      ctx.beginPath(); ctx.ellipse(x, y + 20 * s, 26 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();

      if (zone.id === "taurus") {
        const g = ctx.createRadialGradient(x - 6 * s, y - 8 * s, 2 * s, x, y, 24 * s);
        g.addColorStop(0, "#9ad89a");
        g.addColorStop(1, "#3f8a5a");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 22 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#e0c27a";
        ctx.lineWidth = 2 * s;
        ctx.beginPath(); ctx.arc(x, y + 2 * s, 13 * s, Math.PI, 0); ctx.stroke();
        [[-10, -6], [8, 4], [0, -10], [-4, 8], [11, -6]].forEach((p, i) => {
          ctx.fillStyle = i % 2 ? "#f3c2cc" : "#f0d78c";
          ctx.beginPath(); ctx.arc(x + p[0] * s, y + p[1] * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
        });
      } else if (zone.id === "virgo") {
        ctx.fillStyle = "#e6cf7e";
        for (let i = -2; i <= 2; i++) {
          ctx.save();
          ctx.translate(x + i * 6 * s, y + 12 * s);
          ctx.rotate(i * 0.16);
          ctx.fillRect(-1.4 * s, -26 * s, 2.8 * s, 28 * s);
          for (let k = 0; k < 4; k++) {
            ctx.beginPath(); ctx.ellipse(-2.6 * s, (-24 + k * 5) * s, 2.4 * s, 3.6 * s, -0.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(2.6 * s, (-24 + k * 5) * s, 2.4 * s, 3.6 * s, 0.5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        ctx.fillStyle = "#b5486a";
        ctx.fillRect(x - 9 * s, y + 2 * s, 18 * s, 4 * s);
        ctx.fillStyle = "#6fae78";
        ctx.beginPath(); ctx.ellipse(x, y + 14 * s, 26 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
      } else if (zone.id === "capricorn") {
        const g = ctx.createLinearGradient(x, y - 30 * s, x, y + 16 * s);
        g.addColorStop(0, "#b9bfd6");
        g.addColorStop(1, "#5c6280");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 30 * s, y + 16 * s);
        ctx.lineTo(x - 6 * s, y - 18 * s);
        ctx.lineTo(x, y - 30 * s);
        ctx.lineTo(x + 12 * s, y - 8 * s);
        ctx.lineTo(x + 32 * s, y + 16 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f7f1e8";
        ctx.beginPath();
        ctx.moveTo(x - 8 * s, y - 15 * s);
        ctx.lineTo(x, y - 30 * s);
        ctx.lineTo(x + 7 * s, y - 14 * s);
        ctx.lineTo(x + 2 * s, y - 18 * s);
        ctx.lineTo(x - 2 * s, y - 13 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(30,26,60,0.25)";
        ctx.beginPath();
        ctx.moveTo(x, y - 30 * s);
        ctx.lineTo(x + 12 * s, y - 8 * s);
        ctx.lineTo(x + 32 * s, y + 16 * s);
        ctx.lineTo(x + 4 * s, y + 16 * s);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "#cdbf9a";
        for (let i = 0; i < 7; i++) {
          const a = i * Math.PI * 2 / 7;
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(a) * 18 * s, y + Math.sin(a) * 8 * s + 6 * s, 4 * s, 6 * s, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const g = ctx.createRadialGradient(x, y, 1, x, y, 15 * s);
        g.addColorStop(0, "#fff1c0");
        g.addColorStop(1, "#d4a94e");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 14 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#5a3474";
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.arc(x, y, 11 * s, 0, Math.PI * 2); ctx.stroke();
        pentagram(x, y, 10 * s);
      }

      ctx.restore();
    }

    function drawLabel(zone, w, h, open) {
      const s = state.dpr;
      const x = zone.x * w;
      const y = zone.y * h;
      ctx.save();
      ctx.globalAlpha = open ? 1 : 0.7;
      const label = open ? zone.name : zone.name + " · locked";
      ctx.font = (12 * s) + 'px "Trebuchet MS", sans-serif';
      ctx.textAlign = "center";
      const tw = ctx.measureText(label).width;
      const ly = y + 50 * s;
      const bx = x - tw / 2 - 8 * s, bw = tw + 16 * s, bh = 19 * s;
      ctx.fillStyle = "rgba(11,16,36,0.78)";
      ctx.strokeStyle = open ? "rgba(240,215,140,0.7)" : "rgba(160,150,190,0.4)";
      ctx.lineWidth = 1 * s;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, ly - 13 * s, bw, bh, 9 * s); else ctx.rect(bx, ly - 13 * s, bw, bh);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = open ? "#f7f1e8" : "#c9c0d4";
      ctx.fillText(label, x, ly);
      ctx.restore();
    }

    function drawPlayer(w, h, t) {
      const s = state.dpr;
      const x = state.x * w;
      const y = state.y * h;
      const look = state.look || {};
      const art = global.NTT.art;
      const skin = art.SKINS[Number(look.skin) || 0] || art.SKINS[1];
      const hair = art.HAIR_COLORS[Number(look.hairColor) || 0] || art.HAIR_COLORS[1];
      const oc = art.outfitColors(look.outfit);
      const aura = (art.AURAS.find((a) => a.id === (look.aura || "pink")) || art.AURAS[0]);
      const moving = Math.hypot(state.tx - state.x, state.ty - state.y) > 0.004;
      const bob = calm() ? 0 : Math.sin(t * (moving ? 10 : 2.2)) * (moving ? 1.6 : 0.8) * s;
      const k = Math.max(1, Math.min(1.5, w / (700 * s))) * s;
      const facing = state.tx < state.x - 0.002 ? -1 : 1;

      ctx.save();
      ctx.translate(x, y + bob);

      if (aura.id !== "none") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        glow(0, -22 * k, 40 * k, hexParts(aura.hex), 0.5);
        ctx.restore();
        ctx.strokeStyle = hexA(aura.hex, 0.7);
        ctx.lineWidth = 1.2 * s;
        ctx.beginPath(); ctx.ellipse(0, 4 * k, 18 * k, 5 * k, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath(); ctx.ellipse(0, 5 * k, 12 * k, 3.5 * k, 0, 0, Math.PI * 2); ctx.fill();

      ctx.scale(facing, 1);
      const skirt = look.outfit === "dress" || look.outfit === "gown";
      const robe = look.outfit === "robe";

      if (look.hair === "waves" || look.hair === "braids" || look.hair === "curls") {
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.moveTo(-7 * k, -40 * k);
        ctx.quadraticCurveTo(-10 * k, -26 * k, -8 * k, -16 * k);
        ctx.lineTo(8 * k, -16 * k);
        ctx.quadraticCurveTo(10 * k, -26 * k, 7 * k, -40 * k);
        ctx.closePath();
        ctx.fill();
      }
      if (look.hair === "ponytail") {
        ctx.strokeStyle = hair;
        ctx.lineWidth = 3.5 * k;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-5 * k, -42 * k); ctx.quadraticCurveTo(-12 * k, -36 * k, -10 * k, -24 * k); ctx.stroke();
      }
      if (look.hair === "bun") {
        ctx.fillStyle = hair;
        ctx.beginPath(); ctx.arc(-1 * k, -49 * k, 3.5 * k, 0, Math.PI * 2); ctx.fill();
      }

      if (skirt || robe) {
        const hem = robe ? -1 * k : -6 * k;
        const g = ctx.createLinearGradient(0, -30 * k, 0, hem);
        g.addColorStop(0, oc.main);
        g.addColorStop(1, oc.dark);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-5 * k, -30 * k);
        ctx.lineTo(5 * k, -30 * k);
        ctx.lineTo(11 * k, hem);
        ctx.quadraticCurveTo(0, hem + 3 * k, -11 * k, hem);
        ctx.closePath();
        ctx.fill();
        if (!robe) {
          ctx.fillStyle = skin;
          ctx.fillRect(-4 * k, -6 * k, 2.6 * k, 6 * k);
          ctx.fillRect(1.4 * k, -6 * k, 2.6 * k, 6 * k);
        }
      } else {
        ctx.fillStyle = oc.legs || "#2a2348";
        ctx.fillRect(-5 * k, -20 * k, 3.6 * k, 18 * k);
        ctx.fillRect(1.4 * k, -20 * k, 3.6 * k, 18 * k);
      }
      ctx.fillStyle = oc.boots;
      ctx.fillRect(-5.4 * k, -2.5 * k, 4.4 * k, 3.5 * k);
      ctx.fillRect(1 * k, -2.5 * k, 4.4 * k, 3.5 * k);

      if (look.outfit === "cloak") {
        ctx.fillStyle = oc.dark;
        ctx.beginPath();
        ctx.moveTo(-6 * k, -32 * k);
        ctx.lineTo(6 * k, -32 * k);
        ctx.lineTo(10 * k, -8 * k);
        ctx.lineTo(-10 * k, -8 * k);
        ctx.closePath();
        ctx.fill();
      }

      const tg = ctx.createLinearGradient(-7 * k, 0, 7 * k, 0);
      tg.addColorStop(0, oc.dark);
      tg.addColorStop(0.5, oc.main);
      tg.addColorStop(1, oc.dark);
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-7 * k, -33 * k);
      ctx.quadraticCurveTo(0, -35 * k, 7 * k, -33 * k);
      ctx.lineTo(4.5 * k, -25 * k);
      ctx.lineTo(5.5 * k, -19 * k);
      ctx.lineTo(-5.5 * k, -19 * k);
      ctx.lineTo(-4.5 * k, -25 * k);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = oc.trim;
      ctx.fillRect(-5 * k, -21 * k, 10 * k, 1.2 * k);
      ctx.strokeStyle = look.outfit === "tunic" || skirt ? skin : oc.main;
      ctx.lineWidth = 2.6 * k;
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-6.5 * k, -32 * k); ctx.lineTo(-8 * k, -21 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6.5 * k, -32 * k); ctx.lineTo(8 * k, -21 * k); ctx.stroke();

      if (look.accessory === "scarf") {
        ctx.strokeStyle = "#e7a3b4";
        ctx.lineWidth = 2.4 * k;
        ctx.beginPath(); ctx.moveTo(-4 * k, -34 * k); ctx.quadraticCurveTo(0, -31 * k, 4 * k, -34 * k); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2 * k, -32 * k); ctx.quadraticCurveTo(4 * k, -27 * k, 2 * k, -23 * k); ctx.stroke();
      }

      ctx.fillStyle = skin;
      ctx.fillRect(-1.6 * k, -37 * k, 3.2 * k, 4 * k);
      ctx.beginPath(); ctx.ellipse(0, -41 * k, 5.6 * k, 6.4 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, -42 * k, 6.2 * k, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(3 * k, -44 * k, -1 * k, -43 * k);
      ctx.closePath();
      ctx.fill();
      if (look.hair === "bob") {
        ctx.fillRect(-6.2 * k, -43 * k, 2 * k, 8 * k);
        ctx.fillRect(4.2 * k, -43 * k, 2 * k, 8 * k);
      }
      ctx.fillStyle = "#1c1220";
      ctx.beginPath(); ctx.arc(2.2 * k, -40.5 * k, 0.8 * k, 0, Math.PI * 2); ctx.fill();

      if (look.accessory === "hat") {
        ctx.fillStyle = "#2a2148";
        ctx.beginPath(); ctx.ellipse(0, -45.5 * k, 9 * k, 2 * k, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#3d2a62";
        ctx.fillRect(-5 * k, -52 * k, 10 * k, 7 * k);
      }
      if (look.accessory === "circlet") {
        ctx.fillStyle = "#f0d78c";
        ctx.beginPath(); ctx.arc(0, -46 * k, 1.3 * k, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function frame(now) {
      if (!state.running) return;
      const dt = Math.min(0.05, (now - (state.last || now)) / 1000);
      state.last = now;
      if (!calm()) state.t += dt;
      const w = canvas.width;
      const h = canvas.height;
      const dx = state.tx - state.x;
      const dy = state.ty - state.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.004) {
        state.x += dx * 0.08;
        state.y += dy * 0.08;
      }
      const t = state.t;
      drawSky(w, h, t);
      drawLand(w, h, t);
      const completed = hooks.completed();
      zones().forEach((z) => drawLandmark(z, w, h, zoneUnlocked(z, completed), t));
      drawFireflies(w, h, t);
      drawPlayer(w, h, t);
      zones().forEach((z) => drawLabel(z, w, h, zoneUnlocked(z, completed)));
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
        state.ty = Math.min(0.93, hit.zone.y + 0.13);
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
        state.last = 0;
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

