/* Layered 2D character art (v2 stylish Fool) and restyled card faces. */
(function (global) {
  const SKINS = ["#f6dccb", "#e8bb96", "#cc8f62", "#a86b45", "#7a4a32", "#4a2c22"];
  const HAIR_COLORS = ["#1b1410", "#4a2c1a", "#8a4b28", "#d8b46a", "#e2ddd6", "#7a3f86", "#d46a8c", "#3d6fa8"];
  const EYE_COLORS = ["#5b3a24", "#3f7a5a", "#3d6fa8", "#7a5a9a", "#8a8f99", "#c9a24a"];
  const AURAS = [
    { id: "pink", label: "Pink moon", hex: "#e7a3b4" },
    { id: "gold", label: "Gold", hex: "#f0d78c" },
    { id: "plum", label: "Plum", hex: "#a86ad8" },
    { id: "teal", label: "Sea teal", hex: "#6fd8cf" },
    { id: "silver", label: "Starlight", hex: "#dfe6ff" },
    { id: "none", label: "No aura", hex: "transparent" }
  ];

  const OPTIONS = {
    body: [
      { id: "soft", label: "Slender" },
      { id: "tall", label: "Tall" },
      { id: "sturdy", label: "Athletic" }
    ],
    skin: SKINS.map((hex, i) => ({ id: String(i), label: "Tone " + (i + 1), hex })),
    hair: [
      { id: "short", label: "Short" },
      { id: "waves", label: "Long waves" },
      { id: "bun", label: "High bun" },
      { id: "braids", label: "Braids" },
      { id: "curls", label: "Curls" },
      { id: "pixie", label: "Pixie" },
      { id: "ponytail", label: "Ponytail" },
      { id: "bob", label: "Bob" }
    ],
    hairColor: HAIR_COLORS.map((hex, i) => ({ id: String(i), label: "Color " + (i + 1), hex })),
    eyes: EYE_COLORS.map((hex, i) => ({ id: String(i), label: "Eyes " + (i + 1), hex })),
    outfit: [
      { id: "cloak", label: "Traveler cloak", unlock: 1 },
      { id: "tunic", label: "Meadow tunic", unlock: 1 },
      { id: "dress", label: "Grove dress", unlock: 1 },
      { id: "gown", label: "Moon gown", unlock: 1 },
      { id: "vest", label: "Star vest", unlock: 2 },
      { id: "robe", label: "Peak robe", unlock: 3 }
    ],
    accessory: [
      { id: "none", label: "None", unlock: 1 },
      { id: "scarf", label: "Pink scarf", unlock: 1 },
      { id: "pendant", label: "Pentacle", unlock: 1 },
      { id: "circlet", label: "Star circlet", unlock: 1 },
      { id: "hat", label: "Soft hat", unlock: 2 },
      { id: "glasses", label: "Round glasses", unlock: 3 }
    ],
    aura: AURAS
  };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function rgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  let uid = 0;

  /* Body proportions. Figure is about 7.5 heads tall, slender and stylish. */
  function metrics(body) {
    if (body === "tall") return { sx: 1, sy: 1.05, sh: 24, hip: 17, waist: 13.5, ath: 0 };
    if (body === "sturdy") return { sx: 1.04, sy: 1, sh: 27, hip: 17.5, waist: 15, ath: 1 };
    return { sx: 0.97, sy: 1, sh: 23, hip: 16.5, waist: 12.8, ath: 0 };
  }

  const CX = 120;
  const HEAD_Y = 62;

  function hairBack(style, c, cd, cl) {
    const y = HEAD_Y;
    if (style === "waves") {
      return '<path d="M96 ' + (y - 6) + ' C84 ' + (y + 30) + ', 86 ' + (y + 80) + ', 80 ' + (y + 118) + ' Q90 ' + (y + 130) + ' 100 ' + (y + 120) +
        ' Q110 ' + (y + 132) + ' 120 ' + (y + 122) + ' Q130 ' + (y + 132) + ' 140 ' + (y + 120) + ' Q150 ' + (y + 130) + ' 160 ' + (y + 118) +
        ' C154 ' + (y + 80) + ', 156 ' + (y + 30) + ', 144 ' + (y - 6) + ' Z" fill="url(#' + c.hg + ')"/>' +
        '<path d="M92 ' + (y + 30) + ' Q88 ' + (y + 80) + ' 90 ' + (y + 116) + '" stroke="' + cl + '" stroke-width="1.6" fill="none" opacity="0.5"/>' +
        '<path d="M148 ' + (y + 30) + ' Q152 ' + (y + 80) + ' 150 ' + (y + 116) + '" stroke="' + cl + '" stroke-width="1.6" fill="none" opacity="0.5"/>';
    }
    if (style === "braids") {
      let s = '<path d="M100 ' + (y - 10) + ' Q120 ' + (y - 30) + ' 140 ' + (y - 10) + ' L140 ' + (y + 10) + ' L100 ' + (y + 10) + ' Z" fill="' + c.hair + '"/>';
      [-1, 1].forEach((k) => {
        const x = CX + k * 25;
        for (let i = 0; i < 7; i++) {
          const yy = y + 14 + i * 13;
          const xx = x + k * Math.sin(i * 0.9) * 2;
          s += '<ellipse cx="' + xx + '" cy="' + yy + '" rx="6.5" ry="8" fill="' + (i % 2 ? cd : c.hair) + '"/>';
        }
        s += '<circle cx="' + (x + k * 1) + '" cy="' + (y + 106) + '" r="4" fill="#e0c27a"/>';
      });
      return s;
    }
    if (style === "bun") {
      return '<circle cx="' + CX + '" cy="' + (y - 30) + '" r="13" fill="url(#' + c.hg + ')"/>' +
        '<path d="M110 ' + (y - 30) + ' Q120 ' + (y - 40) + ' 130 ' + (y - 30) + '" stroke="' + cl + '" stroke-width="1.4" fill="none" opacity="0.6"/>' +
        '<ellipse cx="' + CX + '" cy="' + (y - 4) + '" rx="24" ry="24" fill="' + c.hair + '"/>';
    }
    if (style === "curls") {
      let s = "";
      const pts = [[-24, 4, 13], [24, 4, 13], [-22, -14, 12], [22, -14, 12], [-12, -24, 13], [12, -24, 13], [0, -27, 14],
        [-27, 22, 11], [27, 22, 11], [-24, 40, 10], [24, 40, 10], [-18, 54, 9], [18, 54, 9]];
      pts.forEach((p, i) => { s += '<circle cx="' + (CX + p[0]) + '" cy="' + (y + p[1]) + '" r="' + p[2] + '" fill="' + (i % 3 === 0 ? cd : c.hair) + '"/>'; });
      return s;
    }
    if (style === "ponytail") {
      return '<path d="M136 ' + (y - 18) + ' C160 ' + (y - 10) + ', 164 ' + (y + 30) + ', 156 ' + (y + 70) + ' C152 ' + (y + 92) + ', 160 ' + (y + 104) + ', 150 ' + (y + 112) +
        ' C142 ' + (y + 100) + ', 146 ' + (y + 80) + ', 146 ' + (y + 60) + ' C146 ' + (y + 30) + ', 140 ' + (y + 4) + ', 130 ' + (y - 12) + ' Z" fill="url(#' + c.hg + ')"/>' +
        '<ellipse cx="' + CX + '" cy="' + (y - 4) + '" rx="23" ry="24" fill="' + c.hair + '"/>';
    }
    if (style === "bob") {
      return '<path d="M97 ' + (y - 8) + ' C92 ' + (y + 14) + ', 92 ' + (y + 30) + ', 96 ' + (y + 40) + ' Q120 ' + (y + 46) + ' 144 ' + (y + 40) +
        ' C148 ' + (y + 30) + ', 148 ' + (y + 14) + ', 143 ' + (y - 8) + ' Z" fill="url(#' + c.hg + ')"/>';
    }
    // short and pixie
    return '<ellipse cx="' + CX + '" cy="' + (y - 4) + '" rx="23" ry="25" fill="' + c.hair + '"/>';
  }

  function hairFront(style, c, cd, cl) {
    const y = HEAD_Y;
    const shine = '<path d="M104 ' + (y - 20) + ' Q112 ' + (y - 26) + ' 124 ' + (y - 24) + '" stroke="' + cl + '" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/>';
    if (style === "pixie") {
      return '<path d="M99 ' + (y - 4) + ' Q100 ' + (y - 28) + ' 122 ' + (y - 27) + ' Q142 ' + (y - 26) + ' 141 ' + (y - 2) + ' Q136 ' + (y - 14) + ' 124 ' + (y - 12) + ' L112 ' + (y - 2) + ' Q106 ' + (y - 10) + ' 99 ' + (y - 4) + ' Z" fill="url(#' + c.hg + ')"/>' + shine;
    }
    if (style === "short") {
      return '<path d="M98 ' + (y - 2) + ' Q98 ' + (y - 28) + ' 120 ' + (y - 28) + ' Q142 ' + (y - 28) + ' 142 ' + (y - 2) + ' Q138 ' + (y - 12) + ' 130 ' + (y - 14) + ' Q120 ' + (y - 8) + ' 112 ' + (y - 14) + ' Q102 ' + (y - 12) + ' 98 ' + (y - 2) + ' Z" fill="url(#' + c.hg + ')"/>' + shine;
    }
    if (style === "bun") {
      return '<path d="M98 ' + (y - 2) + ' Q100 ' + (y - 28) + ' 120 ' + (y - 28) + ' Q140 ' + (y - 28) + ' 142 ' + (y - 2) + ' Q134 ' + (y - 16) + ' 120 ' + (y - 17) + ' Q106 ' + (y - 16) + ' 98 ' + (y - 2) + ' Z" fill="url(#' + c.hg + ')"/>' + shine;
    }
    if (style === "curls") {
      return '<circle cx="104" cy="' + (y - 20) + '" r="9" fill="' + c.hair + '"/><circle cx="118" cy="' + (y - 24) + '" r="9" fill="' + cd + '"/><circle cx="132" cy="' + (y - 21) + '" r="9" fill="' + c.hair + '"/>' +
        '<circle cx="99" cy="' + (y - 8) + '" r="6" fill="' + c.hair + '"/><circle cx="141" cy="' + (y - 8) + '" r="6" fill="' + c.hair + '"/>';
    }
    if (style === "ponytail") {
      return '<path d="M98 ' + (y - 2) + ' Q99 ' + (y - 28) + ' 120 ' + (y - 28) + ' Q142 ' + (y - 28) + ' 142 ' + (y - 2) + ' Q134 ' + (y - 12) + ' 122 ' + (y - 18) + ' Q110 ' + (y - 8) + ' 98 ' + (y - 2) + ' Z" fill="url(#' + c.hg + ')"/>' + shine;
    }
    // waves, braids, bob: side-parted fringe with face-framing strands
    return '<path d="M98 ' + (y + 2) + ' Q97 ' + (y - 28) + ' 120 ' + (y - 28) + ' Q143 ' + (y - 28) + ' 142 ' + (y + 2) +
      ' Q139 ' + (y - 10) + ' 130 ' + (y - 15) + ' Q116 ' + (y - 20) + ' 106 ' + (y - 8) + ' Q101 ' + (y - 2) + ' 98 ' + (y + 2) + ' Z" fill="url(#' + c.hg + ')"/>' +
      '<path d="M99 ' + (y - 4) + ' Q95 ' + (y + 14) + ' 99 ' + (y + 30) + '" stroke="' + c.hair + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M141 ' + (y - 4) + ' Q145 ' + (y + 14) + ' 141 ' + (y + 30) + '" stroke="' + c.hair + '" stroke-width="4" fill="none" stroke-linecap="round"/>' + shine;
  }

  function face(skin, eye, u) {
    const y = HEAD_Y;
    const dark = shade(skin, -60);
    const lip = "#b5566a";
    return '' +
      // ears
      '<ellipse cx="99" cy="' + (y + 4) + '" rx="3.2" ry="5" fill="' + skin + '"/><ellipse cx="141" cy="' + (y + 4) + '" rx="3.2" ry="5" fill="' + skin + '"/>' +
      // face shape: soft oval with defined chin
      '<path d="M99 ' + (y - 6) + ' C99 ' + (y - 24) + ', 141 ' + (y - 24) + ', 141 ' + (y - 6) + ' C141 ' + (y + 8) + ', 137 ' + (y + 18) + ', 130 ' + (y + 24) +
      ' Q120 ' + (y + 31) + ' 110 ' + (y + 24) + ' C103 ' + (y + 18) + ', 99 ' + (y + 8) + ', 99 ' + (y - 6) + ' Z" fill="url(#' + u + 'sk)"/>' +
      // cheek shading
      '<path d="M103 ' + (y + 10) + ' Q106 ' + (y + 20) + ' 112 ' + (y + 24) + '" stroke="' + shade(skin, -25) + '" stroke-width="1.2" fill="none" opacity="0.35"/>' +
      // brows
      '<path d="M105 ' + (y - 5) + ' Q111 ' + (y - 9) + ' 117 ' + (y - 5.5) + '" stroke="' + dark + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      '<path d="M123 ' + (y - 5.5) + ' Q129 ' + (y - 9) + ' 135 ' + (y - 5) + '" stroke="' + dark + '" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
      eyes(y, eye) +
      // nose
      '<path d="M120 ' + (y + 2) + ' Q118.5 ' + (y + 9) + ' 120 ' + (y + 10.5) + ' Q122 ' + (y + 10.5) + ' 122.5 ' + (y + 9) + '" stroke="' + shade(skin, -45) + '" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.8"/>' +
      // lips
      '<path d="M113.5 ' + (y + 16.5) + ' Q116.5 ' + (y + 14.5) + ' 120 ' + (y + 16) + ' Q123.5 ' + (y + 14.5) + ' 126.5 ' + (y + 16.5) + ' Q120 ' + (y + 21.5) + ' 113.5 ' + (y + 16.5) + ' Z" fill="' + lip + '"/>' +
      '<path d="M115 ' + (y + 17) + ' Q120 ' + (y + 18.2) + ' 125 ' + (y + 17) + '" stroke="' + shade(lip, -30) + '" stroke-width="0.7" fill="none"/>' +
      '<ellipse cx="118" cy="' + (y + 18.4) + '" rx="2" ry="0.7" fill="#fff" opacity="0.35"/>' +
      // blush
      '<ellipse cx="107" cy="' + (y + 11) + '" rx="4.5" ry="2.4" fill="#e77f9a" opacity="0.28"/>' +
      '<ellipse cx="133" cy="' + (y + 11) + '" rx="4.5" ry="2.4" fill="#e77f9a" opacity="0.28"/>';
  }

  function eyes(y, eye) {
    let s = "";
    [[111, -1], [129, 1]].forEach((e) => {
      const x = e[0];
      s += '<path d="M' + (x - 5.5) + ' ' + (y + 1) + ' Q' + x + ' ' + (y - 4.5) + ' ' + (x + 5.5) + ' ' + (y + 0.5) + ' Q' + x + ' ' + (y + 4.5) + ' ' + (x - 5.5) + ' ' + (y + 1) + ' Z" fill="#fbf7f2"/>' +
        '<circle cx="' + (x + 0.3) + '" cy="' + (y + 0.4) + '" r="3.1" fill="' + eye + '"/>' +
        '<circle cx="' + (x + 0.3) + '" cy="' + (y + 0.4) + '" r="1.6" fill="#120c18"/>' +
        '<circle cx="' + (x + 1.4) + '" cy="' + (y - 0.9) + '" r="1" fill="#fff"/>' +
        '<path d="M' + (x - 6) + ' ' + (y + 1.2) + ' Q' + x + ' ' + (y - 5.2) + ' ' + (x + 5.8) + ' ' + (y + 0.2) + '" stroke="#1c1220" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (x + e[1] * 5.6) + ' ' + (y + 0.4) + ' l' + (e[1] * 2.2) + ' -1.8" stroke="#1c1220" stroke-width="1.1" stroke-linecap="round"/>';
    });
    return s;
  }

  const OUTFITS = {
    cloak: { main: "#4a2f78", dark: "#2e1c50", accent: "#e7a3b4", trim: "#e0c27a", legs: "#2a2348", boots: "#3a2748" },
    tunic: { main: "#2f7a58", dark: "#1d5239", accent: "#f0d78c", trim: "#e0c27a", legs: "#3b3358", boots: "#4a3428" },
    dress: { main: "#8a3f70", dark: "#5e284c", accent: "#f0d78c", trim: "#f0d78c", legs: null, boots: "#4a2a40" },
    gown: { main: "#2b2f6e", dark: "#171a48", accent: "#e7a3b4", trim: "#f0d78c", legs: null, boots: "#2a2348" },
    vest: { main: "#26305e", dark: "#161c3c", accent: "#e7a3b4", trim: "#e0c27a", legs: "#232a4a", boots: "#2a2030" },
    robe: { main: "#5a3d2c", dark: "#3a261a", accent: "#e0c27a", trim: "#f0d78c", legs: "#3a2a22", boots: "#2e2018" }
  };

  function outfitColors(id) { return OUTFITS[id] || OUTFITS.cloak; }

  function characterSVG(look, opts) {
    const o = Object.assign({ size: 220, label: "Traveler", animate: true }, opts || {});
    look = look || {};
    const u = "c" + (++uid);
    const skin = SKINS[Number(look.skin) || 0] || SKINS[1];
    const hairHex = HAIR_COLORS[Number(look.hairColor) || 0] || HAIR_COLORS[1];
    const eye = EYE_COLORS[Number(look.eyes) || 0] || EYE_COLORS[0];
    const aura = AURAS.find((a) => a.id === (look.aura || "pink")) || AURAS[0];
    const m = metrics(look.body || "soft");
    const outfit = OUTFITS[look.outfit] ? look.outfit : "cloak";
    const oc = OUTFITS[outfit];
    const hair = look.hair || "waves";
    const acc = look.accessory || "none";
    const cd = shade(hairHex, -28);
    const cl = shade(hairHex, 48);
    const c = { hair: hairHex, hg: u + "hg" };
    const skinD = shade(skin, -28);

    const sh = m.sh, hip = m.hip, wa = m.waist;
    const skirt = outfit === "dress" || outfit === "gown";
    const legFill = oc.legs || skin;

    // legs
    let legs = "";
    const legL = CX - 8.5, legR = CX + 8.5;
    if (!skirt) {
      legs =
        '<path d="M' + (CX - hip) + ' 232 Q' + (legL - 7) + ' 300 ' + (legL - 5.5) + ' 352 L' + (legL + 5.5) + ' 352 Q' + (legL + 6) + ' 300 ' + (CX - 1.5) + ' 244 Z" fill="' + legFill + '"/>' +
        '<path d="M' + (CX + hip) + ' 232 Q' + (legR + 7) + ' 300 ' + (legR + 5.5) + ' 352 L' + (legR - 5.5) + ' 352 Q' + (legR - 6) + ' 300 ' + (CX + 1.5) + ' 244 Z" fill="' + legFill + '"/>' +
        '<path d="M' + (legL - 5.5) + ' 300 Q' + legL + ' 306 ' + (legL + 5.5) + ' 300" stroke="rgba(255,255,255,0.08)" stroke-width="1.2" fill="none"/>';
    } else {
      legs =
        '<path d="M' + (legL - 4.5) + ' 330 L' + (legL - 4) + ' 366 L' + (legL + 4) + ' 366 L' + (legL + 4.5) + ' 330 Z" fill="' + skin + '"/>' +
        '<path d="M' + (legR - 4.5) + ' 330 L' + (legR - 4) + ' 366 L' + (legR + 4) + ' 366 L' + (legR + 4.5) + ' 330 Z" fill="' + skin + '"/>';
    }
    const bootTop = skirt ? 360 : 348;
    const boots =
      '<path d="M' + (legL - 5.5) + ' ' + bootTop + ' L' + (legL - 6) + ' 384 Q' + (legL - 12) + ' 386 ' + (legL - 12) + ' 390 L' + (legL + 6) + ' 390 L' + (legL + 5.5) + ' ' + bootTop + ' Z" fill="' + oc.boots + '"/>' +
      '<path d="M' + (legR - 5.5) + ' ' + bootTop + ' L' + (legR - 6) + ' 384 Q' + (legR + 12) + ' 386 ' + (legR + 12) + ' 390 L' + (legR - 6) + ' 390 L' + (legR - 5.5) + ' ' + bootTop + ' Z" fill="' + oc.boots + '"/>' +
      '<path d="M' + (legL - 5.5) + ' ' + (bootTop + 2) + ' L' + (legL + 5.5) + ' ' + (bootTop + 2) + '" stroke="' + oc.trim + '" stroke-width="1.6"/>' +
      '<path d="M' + (legR - 5.5) + ' ' + (bootTop + 2) + ' L' + (legR + 5.5) + ' ' + (bootTop + 2) + '" stroke="' + oc.trim + '" stroke-width="1.6"/>';

    // arms (bare skin base; sleeves drawn with outfit)
    const armL = CX - sh, armR = CX + sh;
    const arms =
      '<path d="M' + (armL + 3) + ' 112 Q' + (armL - 7) + ' 150 ' + (armL - 5) + ' 186 Q' + (armL - 4) + ' 206 ' + (armL - 1) + ' 214" stroke="' + skin + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + (armR - 3) + ' 112 Q' + (armR + 7) + ' 150 ' + (armR + 5) + ' 186 Q' + (armR + 4) + ' 206 ' + (armR + 1) + ' 214" stroke="' + skin + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="' + (armL - 1) + '" cy="218" rx="4.2" ry="5.5" fill="' + skin + '"/><ellipse cx="' + (armR + 1) + '" cy="218" rx="4.2" ry="5.5" fill="' + skin + '"/>';

    // torso base (skin) for neckline shaping
    const torso =
      '<path d="M' + (CX - sh) + ' 110 Q' + CX + ' 100 ' + (CX + sh) + ' 110 L' + (CX + wa + 2) + ' 176 Q' + (CX + hip + 1) + ' 200 ' + (CX + hip) + ' 236 L' + (CX - hip) + ' 236 Q' + (CX - hip - 1) + ' 200 ' + (CX - wa - 2) + ' 176 Z" fill="' + skin + '"/>';

    let back = "";
    let cloth = "";
    let front = "";
    const og = "url(#" + u + "og)";

    if (outfit === "cloak") {
      back =
        '<path class="flow" d="M' + (CX - sh - 4) + ' 108 Q' + CX + ' 96 ' + (CX + sh + 4) + ' 108 L' + (CX + sh + 26) + ' 330 Q' + (CX + 20) + ' 350 ' + CX + ' 340 Q' + (CX - 20) + ' 350 ' + (CX - sh - 26) + ' 330 Z" fill="' + oc.dark + '"/>' +
        '<path d="M' + (CX - sh - 22) + ' 318 Q' + CX + ' 340 ' + (CX + sh + 22) + ' 318" stroke="' + oc.trim + '" stroke-width="2" fill="none" opacity="0.8"/>';
      cloth =
        '<path d="M' + (CX - sh - 1) + ' 110 Q' + CX + ' 100 ' + (CX + sh + 1) + ' 110 L' + (CX + wa + 3) + ' 176 Q' + (CX + hip + 2) + ' 200 ' + (CX + hip + 1) + ' 232 L' + (CX - hip - 1) + ' 232 Q' + (CX - hip - 2) + ' 200 ' + (CX - wa - 3) + ' 176 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX - sh + 4) + ' 112 L' + (CX - 7) + ' 140 L' + CX + ' 128 L' + (CX + 7) + ' 140 L' + (CX + sh - 4) + ' 112 Q' + CX + ' 104 ' + (CX - sh + 4) + ' 112 Z" fill="#f3ead8"/>' +
        '<path d="M' + CX + ' 130 L' + CX + ' 232" stroke="' + oc.trim + '" stroke-width="1.4" opacity="0.8"/>' +
        '<path d="M' + (CX - wa - 3) + ' 178 L' + (CX + wa + 3) + ' 178" stroke="' + oc.dark + '" stroke-width="5"/>' +
        '<rect x="' + (CX - 4) + '" y="174" width="8" height="8" rx="1.5" fill="' + oc.trim + '"/>' +
        '<circle cx="' + CX + '" cy="124" r="3" fill="' + oc.accent + '"/>';
      // sleeves
      cloth +=
        '<path d="M' + (armL + 4) + ' 110 Q' + (armL - 8) + ' 140 ' + (armL - 6) + ' 176" stroke="' + oc.main + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (armR - 4) + ' 110 Q' + (armR + 8) + ' 140 ' + (armR + 6) + ' 176" stroke="' + oc.main + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (armL - 11) + ' 176 L' + (armL - 1) + ' 178" stroke="' + oc.trim + '" stroke-width="2.4"/>' +
        '<path d="M' + (armR + 11) + ' 176 L' + (armR + 1) + ' 178" stroke="' + oc.trim + '" stroke-width="2.4"/>';
    } else if (outfit === "tunic") {
      cloth =
        '<path d="M' + (CX - sh) + ' 110 Q' + CX + ' 101 ' + (CX + sh) + ' 110 L' + (CX + wa + 3) + ' 176 Q' + (CX + hip + 6) + ' 210 ' + (CX + hip + 8) + ' 262 Q' + CX + ' 272 ' + (CX - hip - 8) + ' 262 Q' + (CX - hip - 6) + ' 210 ' + (CX - wa - 3) + ' 176 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX - hip - 7) + ' 254 Q' + CX + ' 264 ' + (CX + hip + 7) + ' 254" stroke="' + oc.trim + '" stroke-width="2.4" fill="none"/>' +
        '<path d="M' + (CX - 8) + ' 108 L' + CX + ' 124 L' + (CX + 8) + ' 108" fill="none" stroke="' + oc.trim + '" stroke-width="2"/>' +
        '<path d="M' + (armL + 4) + ' 110 Q' + (armL - 7) + ' 130 ' + (armL - 6) + ' 150" stroke="' + oc.main + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (armR - 4) + ' 110 Q' + (armR + 7) + ' 130 ' + (armR + 6) + ' 150" stroke="' + oc.main + '" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (CX - wa - 3) + ' 180 Q' + CX + ' 184 ' + (CX + wa + 3) + ' 180" stroke="' + oc.dark + '" stroke-width="4" fill="none"/>' +
        '<path d="M' + CX + ' 190 Q' + (CX - 6) + ' 220 ' + (CX - 2) + ' 250" stroke="' + oc.dark + '" stroke-width="1.2" fill="none" opacity="0.6"/>';
    } else if (outfit === "dress" || outfit === "gown") {
      const hem = outfit === "gown" ? 372 : 344;
      const flare = outfit === "gown" ? 50 : 42;
      back = outfit === "gown"
        ? '<path class="flow" d="M' + (CX - wa) + ' 170 Q' + (CX - 60) + ' 260 ' + (CX - 66) + ' 380 Q' + CX + ' 396 ' + (CX + 66) + ' 380 Q' + (CX + 60) + ' 260 ' + (CX + wa) + ' 170 Z" fill="' + rgba(oc.accent, 0.28) + '"/>'
        : "";
      cloth =
        '<path d="M' + (CX - sh + 3) + ' 112 Q' + CX + ' 104 ' + (CX + sh - 3) + ' 112 L' + (CX + wa + 1) + ' 176 ' +
        'C' + (CX + hip + 10) + ' 230, ' + (CX + flare - 6) + ' ' + (hem - 60) + ', ' + (CX + flare) + ' ' + hem +
        ' Q' + (CX + flare / 2) + ' ' + (hem + 10) + ' ' + CX + ' ' + (hem + 4) + ' Q' + (CX - flare / 2) + ' ' + (hem + 10) + ' ' + (CX - flare) + ' ' + hem +
        ' C' + (CX - flare + 6) + ' ' + (hem - 60) + ', ' + (CX - hip - 10) + ' 230, ' + (CX - wa - 1) + ' 176 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX - 10) + ' 110 Q' + CX + ' 128 ' + (CX + 10) + ' 110" fill="none" stroke="' + skin + '" stroke-width="0" />' +
        '<path d="M' + (CX - 9) + ' 108 Q' + CX + ' 124 ' + (CX + 9) + ' 108 L' + (CX + 6) + ' 106 Q' + CX + ' 116 ' + (CX - 6) + ' 106 Z" fill="' + skin + '"/>' +
        '<path d="M' + (CX - wa - 1) + ' 176 Q' + CX + ' 182 ' + (CX + wa + 1) + ' 176" stroke="' + oc.trim + '" stroke-width="3" fill="none"/>' +
        '<path d="M' + (CX - flare + 4) + ' ' + (hem - 10) + ' Q' + CX + ' ' + (hem - 2) + ' ' + (CX + flare - 4) + ' ' + (hem - 10) + '" stroke="' + oc.trim + '" stroke-width="2" fill="none" opacity="0.9"/>' +
        '<path d="M' + (CX - 6) + ' 186 Q' + (CX - 14) + ' 260 ' + (CX - 22) + ' ' + (hem - 6) + '" stroke="' + oc.dark + '" stroke-width="1.3" fill="none" opacity="0.55"/>' +
        '<path d="M' + (CX + 6) + ' 186 Q' + (CX + 14) + ' 260 ' + (CX + 22) + ' ' + (hem - 6) + '" stroke="' + oc.dark + '" stroke-width="1.3" fill="none" opacity="0.55"/>';
      if (outfit === "gown") {
        let stars = "";
        [[-18, 250], [14, 280], [-4, 320], [26, 340], [-28, 330], [4, 220]].forEach((p) => {
          stars += star(CX + p[0], p[1], 3.2, oc.trim);
        });
        cloth += stars;
      }
    } else if (outfit === "vest") {
      cloth =
        '<path d="M' + (CX - sh) + ' 110 Q' + CX + ' 101 ' + (CX + sh) + ' 110 L' + (CX + wa + 3) + ' 176 Q' + (CX + hip + 2) + ' 200 ' + (CX + hip + 1) + ' 236 L' + (CX - hip - 1) + ' 236 Q' + (CX - hip - 2) + ' 200 ' + (CX - wa - 3) + ' 176 Z" fill="#f1e8d8"/>' +
        '<path d="M' + (armL + 4) + ' 110 Q' + (armL - 8) + ' 140 ' + (armL - 6) + ' 172" stroke="#f1e8d8" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (armR - 4) + ' 110 Q' + (armR + 8) + ' 140 ' + (armR + 6) + ' 172" stroke="#f1e8d8" stroke-width="12" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (CX - sh) + ' 110 Q' + (CX - 12) + ' 104 ' + (CX - 8) + ' 110 L' + (CX - 3) + ' 200 L' + (CX - wa - 3) + ' 196 L' + (CX - wa - 3) + ' 176 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX + sh) + ' 110 Q' + (CX + 12) + ' 104 ' + (CX + 8) + ' 110 L' + (CX + 3) + ' 200 L' + (CX + wa + 3) + ' 196 L' + (CX + wa + 3) + ' 176 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX - sh) + ' 110 L' + (CX - 8) + ' 110 L' + (CX - 3) + ' 150 Z" fill="' + oc.dark + '"/>' +
        '<path d="M' + (CX + sh) + ' 110 L' + (CX + 8) + ' 110 L' + (CX + 3) + ' 150 Z" fill="' + oc.dark + '"/>' +
        star(CX - 12, 150, 3, oc.trim) + star(CX + 12, 164, 2.4, oc.trim) +
        '<path d="M' + (CX - hip - 1) + ' 228 L' + (CX + hip + 1) + ' 228 L' + (CX + hip + 1) + ' 236 L' + (CX - hip - 1) + ' 236 Z" fill="' + oc.dark + '"/>';
    } else if (outfit === "robe") {
      cloth =
        '<path d="M' + (CX - sh - 2) + ' 110 Q' + CX + ' 100 ' + (CX + sh + 2) + ' 110 L' + (CX + hip + 10) + ' 370 Q' + CX + ' 380 ' + (CX - hip - 10) + ' 370 Z" fill="' + og + '"/>' +
        '<path d="M' + (CX - 10) + ' 108 L' + (CX - 6) + ' 372 L' + (CX + 6) + ' 372 L' + (CX + 10) + ' 108 Z" fill="' + oc.accent + '" opacity="0.9"/>' +
        '<path d="M' + (armL + 4) + ' 110 Q' + (armL - 12) + ' 150 ' + (armL - 12) + ' 196 L' + (armL + 2) + ' 196 Q' + (armL + 2) + ' 150 ' + (armL + 8) + ' 116 Z" fill="' + oc.dark + '"/>' +
        '<path d="M' + (armR - 4) + ' 110 Q' + (armR + 12) + ' 150 ' + (armR + 12) + ' 196 L' + (armR - 2) + ' 196 Q' + (armR - 2) + ' 150 ' + (armR - 8) + ' 116 Z" fill="' + oc.dark + '"/>' +
        '<path d="M' + (CX - wa - 6) + ' 180 Q' + CX + ' 186 ' + (CX + wa + 6) + ' 180" stroke="' + oc.dark + '" stroke-width="3" fill="none"/>' +
        star(CX, 250, 4, oc.dark);
    }

    // neck and head
    const neck = '<path d="M113 84 L113 104 Q120 110 127 104 L127 84 Z" fill="' + skin + '"/><path d="M113 90 Q120 98 127 90 L127 84 L113 84 Z" fill="' + skinD + '" opacity="0.6"/>';

    let accessory = "";
    if (acc === "scarf") {
      accessory =
        '<path d="M105 103 Q120 116 135 103 Q137 110 131 113 Q120 120 109 113 Q103 110 105 103 Z" fill="#e7a3b4"/>' +
        '<path d="M107 106 Q120 114 133 106" stroke="#f3c2cc" stroke-width="1.2" fill="none" opacity="0.8"/>' +
        '<path class="flow" d="M124 112 C128 124, 124 138, 129 150 C131 155, 136 154, 135 148 C132 136, 134 124, 131 113 Z" fill="url(#" + u + "scf)"/>' +
        '<path class="flow" d="M114 113 C110 122, 113 130, 110 139 C109 143, 113 144, 114 140 C116 131, 116 122, 118 114 Z" fill="#d98aa0"/>';
    } else if (acc === "pendant") {
      accessory =
        '<path d="M108 106 Q120 128 132 106" fill="none" stroke="#e0c27a" stroke-width="1.6"/>' +
        pentacle(CX, 132, 6);
    } else if (acc === "circlet") {
      accessory =
        '<path d="M100 ' + (HEAD_Y - 12) + ' Q120 ' + (HEAD_Y - 20) + ' 140 ' + (HEAD_Y - 12) + '" stroke="#f0d78c" stroke-width="2" fill="none"/>' +
        star(CX, HEAD_Y - 19, 4.5, "#f0d78c") +
        '<circle cx="106" cy="' + (HEAD_Y - 14) + '" r="1.6" fill="#e7a3b4"/><circle cx="134" cy="' + (HEAD_Y - 14) + '" r="1.6" fill="#e7a3b4"/>';
    } else if (acc === "hat") {
      accessory =
        '<ellipse cx="' + CX + '" cy="' + (HEAD_Y - 18) + '" rx="36" ry="7" fill="#2a2148"/>' +
        '<path d="M102 ' + (HEAD_Y - 18) + ' Q104 ' + (HEAD_Y - 46) + ' 120 ' + (HEAD_Y - 46) + ' Q136 ' + (HEAD_Y - 46) + ' 138 ' + (HEAD_Y - 18) + ' Z" fill="#3d2a62"/>' +
        '<rect x="103" y="' + (HEAD_Y - 25) + '" width="35" height="6" fill="#e7a3b4"/>' +
        star(132, HEAD_Y - 22, 3.4, "#f0d78c");
    } else if (acc === "glasses") {
      accessory =
        '<circle cx="111" cy="' + (HEAD_Y + 0.5) + '" r="7.5" fill="rgba(240,215,140,0.12)" stroke="#e0c27a" stroke-width="1.5"/>' +
        '<circle cx="129" cy="' + (HEAD_Y + 0.5) + '" r="7.5" fill="rgba(240,215,140,0.12)" stroke="#e0c27a" stroke-width="1.5"/>' +
        '<path d="M118.5 ' + (HEAD_Y) + ' Q120 ' + (HEAD_Y - 2) + ' 121.5 ' + HEAD_Y + '" stroke="#e0c27a" stroke-width="1.4" fill="none"/>';
    }

    const auraLayer = aura.id === "none" ? "" :
      '<ellipse cx="' + CX + '" cy="220" rx="92" ry="190" fill="url(#' + u + 'au)"/>' +
      '<g class="aura-ring" style="transform-origin:' + CX + 'px 392px">' +
      '<ellipse cx="' + CX + '" cy="392" rx="70" ry="14" fill="none" stroke="' + aura.hex + '" stroke-width="1.6" opacity="0.8"/>' +
      '<ellipse cx="' + CX + '" cy="392" rx="52" ry="10" fill="none" stroke="' + aura.hex + '" stroke-width="1" opacity="0.5" stroke-dasharray="4 6"/>' +
      '</g>' +
      '<g class="sparkles" fill="' + aura.hex + '">' +
      star(48, 120, 5, aura.hex) + star(196, 170, 4, aura.hex) + star(40, 280, 3.5, aura.hex) + star(200, 310, 5, aura.hex) + star(186, 70, 3, "#fff") + star(56, 50, 3.5, "#fff") +
      '</g>';

    const h = Math.round(o.size * 420 / 240);
    return '<svg class="char-svg' + (o.animate ? " animated" : "") + '" viewBox="0 0 240 420" width="' + o.size + '" height="' + h + '" role="img" aria-label="' + o.label + '">' +
      '<defs>' +
      '<radialGradient id="' + u + 'au" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + (aura.hex === "transparent" ? "#000" : aura.hex) + '" stop-opacity="0.55"/><stop offset="0.6" stop-color="' + (aura.hex === "transparent" ? "#000" : aura.hex) + '" stop-opacity="0.18"/><stop offset="1" stop-color="' + (aura.hex === "transparent" ? "#000" : aura.hex) + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + c.hg + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + cl + '"/><stop offset="0.35" stop-color="' + hairHex + '"/><stop offset="1" stop-color="' + cd + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'og" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + shade(oc.main, 26) + '"/><stop offset="0.5" stop-color="' + oc.main + '"/><stop offset="1" stop-color="' + oc.dark + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c2cc"/><stop offset="1" stop-color="#e7a3b4"/></linearGradient>' +
      '<linearGradient id="' + u + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(skin, 10) + '"/><stop offset="1" stop-color="' + skin + '"/></linearGradient>' +
      '</defs>' +
      auraLayer +
      '<ellipse cx="' + CX + '" cy="394" rx="46" ry="7" fill="rgba(0,0,0,0.35)"/>' +
      '<g class="figure" transform="translate(' + CX + ' 394) scale(' + m.sx + ' ' + m.sy + ') translate(' + (-CX) + ' -394)">' +
      '<g class="breathe">' +
      hairBack(hair, c, cd, cl) +
      back +
      legs + boots +
      arms +
      torso +
      cloth +
      neck +
      face(skin, eye, u) +
      hairFront(hair, c, cd, cl) +
      accessory +
      '</g></g>' +
      '</svg>';
  }

  function star(cx, cy, r, fill) {
    let p = "";
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const rr = i % 2 ? r * 0.38 : r;
      p += (cx + Math.cos(a) * rr).toFixed(1) + "," + (cy + Math.sin(a) * rr).toFixed(1) + " ";
    }
    return '<polygon points="' + p.trim() + '" fill="' + fill + '"/>';
  }

  function pentacle(cx, cy, r) {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 4 * Math.PI / 5;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + "," + (cy + Math.sin(a) * r).toFixed(1));
    }
    return `<circle cx="${cx}" cy="${cy}" r="${r + 4}" fill="none" stroke="#e0c27a" stroke-width="2"/>
      <polygon points="${pts.join(" ")}" fill="none" stroke="#f0d78c" stroke-width="1.6"/>`;
  }

  function cardArt(card) {
    const id = card.id;
    if (id === "fool") {
      return `<circle cx="90" cy="78" r="16" fill="#f0d78c"/>
        <path d="M30 150 L70 118 L110 150 L150 112" fill="none" stroke="#8fbf8a" stroke-width="4"/>
        <circle cx="78" cy="108" r="8" fill="#f3d2bc"/>
        <path d="M78 116 L74 142 L86 142 Z" fill="#e7a3b4"/>
        <circle cx="96" cy="136" r="6" fill="#d9d4ce"/>
        <path d="M96 136 L108 128" stroke="#d9d4ce" stroke-width="2"/>`;
    }
    if (id === "hierophant") {
      return `<rect x="48" y="70" width="10" height="80" fill="#cfc3a4"/><rect x="122" y="70" width="10" height="80" fill="#cfc3a4"/>
        <circle cx="90" cy="92" r="14" fill="#f3d2bc"/>
        <path d="M70 150 L90 108 L110 150 Z" fill="#e0c27a"/>
        <path d="M78 128 H102" stroke="#3d2a62" stroke-width="3"/>
        <circle cx="78" cy="158" r="5" fill="#e7a3b4"/><circle cx="102" cy="158" r="5" fill="#e7a3b4"/>`;
    }
    if (id === "hermit") {
      return `<path d="M40 160 L90 78 L140 160 Z" fill="#3a4a62"/>
        <circle cx="90" cy="108" r="10" fill="#f3d2bc"/>
        <path d="M78 150 L90 118 L102 150 Z" fill="#8d8a86"/>
        <rect x="104" y="112" width="8" height="16" rx="2" fill="#e0c27a"/>
        <circle cx="108" cy="110" r="7" fill="#f6e7b0"/>`;
    }
    if (id === "devil") {
      return `<circle cx="90" cy="96" r="22" fill="#5a3048"/>
        <path d="M74 84 L68 68 L82 80" fill="#e0c27a"/><path d="M106 84 L112 68 L98 80" fill="#e0c27a"/>
        <circle cx="82" cy="96" r="3" fill="#f0d78c"/><circle cx="98" cy="96" r="3" fill="#f0d78c"/>
        <path d="M60 140 Q90 128 120 140" fill="none" stroke="#cfc3a4" stroke-width="3"/>
        <circle cx="62" cy="150" r="8" fill="#f3d2bc"/><circle cx="118" cy="150" r="8" fill="#c68658"/>`;
    }
    const n = Number(String(id).replace("p", "")) || 1;
    if (n >= 11) {
      const labels = { 11: "Page", 12: "Knight", 13: "Queen", 14: "King" };
      return `<circle cx="90" cy="100" r="16" fill="#f3d2bc"/>
        <path d="M68 150 L90 118 L112 150 Z" fill="#2f6b4f"/>
        ${pentacle(90, 78, 12)}
        <text x="90" y="176" text-anchor="middle" fill="#f6efe6" font-size="12" font-family="Georgia, serif">${labels[n]}</text>`;
    }
    let coins = "";
    const count = Math.min(n, 10);
    for (let i = 0; i < count; i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const cx = 50 + col * 20;
      const cy = 100 + row * 36;
      coins += pentacle(cx, cy, 7);
    }
    return coins;
  }

  function cardSVG(card, opts) {
    const o = Object.assign({ locked: false }, opts || {});
    if (o.locked) {
      return `<svg class="card-svg locked" viewBox="0 0 180 280" role="img" aria-label="Undiscovered card">
        <rect x="4" y="4" width="172" height="272" rx="14" fill="#1a2144" stroke="#5a4a78" stroke-width="3"/>
        <circle cx="90" cy="120" r="28" fill="none" stroke="#e7a3b4" stroke-width="2" opacity="0.7"/>
        <text x="90" y="128" text-anchor="middle" fill="#e7a3b4" font-size="28">?</text>
        <text x="90" y="200" text-anchor="middle" fill="#cfc6dc" font-size="11">${card.group || ""}</text>
      </svg>`;
    }
    const cid = "cc" + (++uid);
    return `<svg class="card-svg" viewBox="0 0 180 280" role="img" aria-label="${card.name}">
      <rect x="3" y="3" width="174" height="274" rx="14" fill="#f4e6c4" stroke="#e0c27a" stroke-width="4"/>
      <rect x="12" y="12" width="156" height="256" rx="10" fill="#141a38"/>
      <rect x="12" y="12" width="156" height="256" rx="10" fill="url(#${cid}bg)"/>
      <defs><radialGradient id="${cid}bg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#3a2458" stop-opacity="0.9"/><stop offset="1" stop-color="#0d1230" stop-opacity="0.2"/></radialGradient></defs>
      <path d="M18 30 V18 H30 M150 18 H162 V30 M162 250 V262 H150 M30 262 H18 V250" fill="none" stroke="#e0c27a" stroke-width="1.4" opacity="0.8"/>
      <text x="90" y="36" text-anchor="middle" fill="#e0c27a" font-size="13" font-family="Georgia, serif">${card.number || ""}</text>
      ${cardArt(card)}
      <text x="90" y="248" text-anchor="middle" fill="#f7f1e8" font-size="12" font-family="Georgia, serif">${card.name}</text>
      <clipPath id="${cid}"><rect x="3" y="3" width="174" height="274" rx="14"/></clipPath>
      <g clip-path="url(#${cid})"><rect class="shimmer" x="0" y="-20" width="46" height="320" fill="url(#${cid}g)"/></g>
      <defs><linearGradient id="${cid}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff6dc" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    </svg>`;
  }

  function birdSVG() {
    return `<svg class="bird" viewBox="0 0 180 80" aria-hidden="true">
      <path d="M28 48 C46 30, 70 28, 92 38 C78 24, 96 18, 118 28 C108 22, 104 30, 100 38 C124 34, 148 40, 168 28 C150 52, 124 60, 98 54 C84 66, 58 64, 40 52 Z" fill="#f7f4ef"/>
      <circle cx="112" cy="34" r="2.2" fill="#1a1440"/>
      <path d="M118 36 L132 34" stroke="#e7a3b4" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  global.NTT = global.NTT || {};
  global.NTT.art = { OPTIONS, SKINS, HAIR_COLORS, EYE_COLORS, AURAS, outfitColors, characterSVG, cardSVG, birdSVG };
})(window);
