/* Layered 2D character art and restyled card faces. */
(function (global) {
  const SKINS = ["#f3d2bc", "#e0b089", "#c68658", "#a86b45", "#7a4a32", "#4a2c22"];
  const HAIR_COLORS = ["#1b1410", "#4a2c1a", "#8a4b28", "#c6a15a", "#d9d4ce", "#6a3d6e"];

  const OPTIONS = {
    body: [
      { id: "soft", label: "Soft" },
      { id: "tall", label: "Tall" },
      { id: "sturdy", label: "Sturdy" }
    ],
    skin: SKINS.map((hex, i) => ({ id: String(i), label: "Tone " + (i + 1), hex })),
    hair: [
      { id: "short", label: "Short" },
      { id: "waves", label: "Waves" },
      { id: "bun", label: "Bun" },
      { id: "braids", label: "Braids" },
      { id: "curls", label: "Curls" },
      { id: "pixie", label: "Pixie" }
    ],
    hairColor: HAIR_COLORS.map((hex, i) => ({ id: String(i), label: "Color " + (i + 1), hex })),
    outfit: [
      { id: "cloak", label: "Traveler cloak", unlock: 1 },
      { id: "tunic", label: "Meadow tunic", unlock: 1 },
      { id: "dress", label: "Grove dress", unlock: 1 },
      { id: "vest", label: "Star vest", unlock: 2 },
      { id: "robe", label: "Peak robe", unlock: 3 }
    ],
    accessory: [
      { id: "none", label: "None", unlock: 1 },
      { id: "scarf", label: "Pink scarf", unlock: 1 },
      { id: "pendant", label: "Pentacle", unlock: 1 },
      { id: "hat", label: "Soft hat", unlock: 2 },
      { id: "glasses", label: "Round glasses", unlock: 3 }
    ]
  };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function bodyMetrics(body) {
    if (body === "tall") return { headY: 78, headR: 34, shoulder: 46, torsoH: 78, hip: 40, leg: 78, shoe: 8 };
    if (body === "sturdy") return { headY: 86, headR: 36, shoulder: 58, torsoH: 70, hip: 50, leg: 64, shoe: 10 };
    return { headY: 84, headR: 35, shoulder: 50, torsoH: 72, hip: 44, leg: 68, shoe: 9 };
  }

  function hairBack(style, color, m) {
    const y = m.headY;
    const r = m.headR;
    if (style === "waves") {
      return `<path d="M${110 - r - 8} ${y + 4} C${110 - r - 16} ${y + 46}, ${96} ${y + 78}, ${92} ${y + 96} Q110 ${y + 108} ${128} ${y + 96} C${124} ${y + 78}, ${110 + r + 16} ${y + 46}, ${110 + r + 8} ${y + 4} Z" fill="${color}"/>`;
    }
    if (style === "braids") {
      return `<path d="M${110 - r + 4} ${y + 8} C${78} ${y + 40}, ${76} ${y + 78}, ${84} ${y + 112}" stroke="${color}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M${110 + r - 4} ${y + 8} C${142} ${y + 40}, ${144} ${y + 78}, ${136} ${y + 112}" stroke="${color}" stroke-width="11" fill="none" stroke-linecap="round"/>
        <circle cx="84" cy="${y + 116}" r="6" fill="${color}"/><circle cx="136" cy="${y + 116}" r="6" fill="${color}"/>`;
    }
    if (style === "bun") {
      return `<circle cx="110" cy="${y - r - 2}" r="15" fill="${color}"/>
        <ellipse cx="110" cy="${y - 2}" rx="${r + 3}" ry="${r - 2}" fill="${color}"/>`;
    }
    if (style === "curls") {
      return `<circle cx="${110 - r + 2}" cy="${y + 6}" r="15" fill="${color}"/><circle cx="${110 + r - 2}" cy="${y + 6}" r="15" fill="${color}"/>
        <circle cx="110" cy="${y - r + 4}" r="18" fill="${color}"/>
        <circle cx="${110 - r + 8}" cy="${y - 10}" r="12" fill="${color}"/><circle cx="${110 + r - 8}" cy="${y - 10}" r="12" fill="${color}"/>`;
    }
    return `<ellipse cx="110" cy="${y - 4}" rx="${r + 2}" ry="${r - 4}" fill="${color}"/>`;
  }

  function hairFront(style, color, m) {
    const y = m.headY;
    const r = m.headR;
    if (style === "pixie") {
      return `<path d="M${110 - r + 1} ${y + 2} Q${96} ${y - r - 6} 110 ${y - r + 2} Q${128} ${y - r - 8} ${110 + r - 1} ${y + 4} Q110 ${y - 8} ${110 - r + 1} ${y + 2} Z" fill="${color}"/>`;
    }
    if (style === "short") {
      return `<path d="M${110 - r} ${y + 1} Q110 ${y - r - 8} ${110 + r} ${y + 1} Q124 ${y - 10} 110 ${y - 6} Q96 ${y - 10} ${110 - r} ${y + 1} Z" fill="${color}"/>`;
    }
    if (style === "bun") {
      return `<path d="M${110 - r + 2} ${y - 2} Q110 ${y - r - 4} ${110 + r - 2} ${y - 2} Q110 ${y - 14} ${110 - r + 2} ${y - 2} Z" fill="${color}"/>`;
    }
    if (style === "waves" || style === "braids") {
      return `<path d="M${110 - r} ${y + 2} Q98 ${y - r - 2} 110 ${y - r + 4} Q126 ${y - r - 6} ${110 + r} ${y + 4} Q110 ${y - 10} ${110 - r} ${y + 2} Z" fill="${color}"/>`;
    }
    return `<path d="M${110 - r} ${y + 4} Q110 ${y - r - 8} ${110 + r} ${y + 4} Q110 ${y - 6} ${110 - r} ${y + 4} Z" fill="${color}"/>`;
  }

  function outfitShape(outfit, m, skin) {
    const top = m.headY + m.headR - 4;
    const dark = {
      cloak: "#3d2a62",
      tunic: "#2f6b4f",
      dress: "#7a3d62",
      vest: "#243056",
      robe: "#4a3428"
    }[outfit] || "#3d2a62";
    const accent = {
      cloak: "#e7a3b4",
      tunic: "#e0c27a",
      dress: "#f0d78c",
      vest: "#e7a3b4",
      robe: "#e0c27a"
    }[outfit] || "#e7a3b4";
    const left = 110 - m.shoulder;
    const right = 110 + m.shoulder;
    if (outfit === "dress") {
      return `<path d="M${left + 10} ${top + 10} Q110 ${top - 2} ${right - 10} ${top + 10} L${right - 6} ${top + 46} L${right + 16} ${top + m.torsoH + 34} Q110 ${top + m.torsoH + 48} ${left - 16} ${top + m.torsoH + 34} L${left + 6} ${top + 46} Z" fill="${dark}"/>
        <path d="M${left + 8} ${top + 16} Q${left - 2} ${top + 28} ${left + 6} ${top + 40}" fill="none" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>
        <path d="M${right - 8} ${top + 16} Q${right + 2} ${top + 28} ${right - 6} ${top + 40}" fill="none" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>
        <path d="M98 ${top + 12} Q110 ${top + 26} 122 ${top + 12}" fill="none" stroke="${accent}" stroke-width="3"/>`;
    }
    if (outfit === "cloak") {
      return `<path d="M${left - 4} ${top + 6} Q110 ${top - 8} ${right + 4} ${top + 6} L${right + 10} ${top + m.torsoH + 36} Q110 ${top + m.torsoH + 48} ${left - 10} ${top + m.torsoH + 36} Z" fill="${dark}"/>
        <path d="M110 ${top + 4} L110 ${top + m.torsoH + 30}" stroke="${accent}" stroke-width="3"/>
        <circle cx="110" cy="${top + 16}" r="5" fill="${accent}"/>`;
    }
    if (outfit === "robe") {
      return `<path d="M${left} ${top + 4} Q110 ${top - 6} ${right} ${top + 4} L${right + 4} ${top + m.torsoH + 40} L${left - 4} ${top + m.torsoH + 40} Z" fill="${dark}"/>
        <rect x="102" y="${top + 8}" width="16" height="${m.torsoH + 24}" fill="${accent}" opacity="0.85"/>`;
    }
    if (outfit === "vest") {
      return `<path d="M${left + 6} ${top + 10} Q110 ${top} ${right - 6} ${top + 10} L${right - 4} ${top + m.torsoH} L${left + 4} ${top + m.torsoH} Z" fill="#efe6d6"/>
        <path d="M${left + 10} ${top + 12} L104 ${top + m.torsoH - 4} L104 ${top + 16} Z" fill="${dark}"/>
        <path d="M${right - 10} ${top + 12} L116 ${top + m.torsoH - 4} L116 ${top + 16} Z" fill="${dark}"/>
        <circle cx="110" cy="${top + 36}" r="4" fill="${accent}"/>`;
    }
    return `<path d="M${left + 4} ${top + 8} Q110 ${top - 4} ${right - 4} ${top + 8} L${right - 2} ${top + m.torsoH + 8} L${left + 2} ${top + m.torsoH + 8} Z" fill="${dark}"/>
      <path d="M${left + 8} ${top + 22} H${right - 8}" stroke="${accent}" stroke-width="4"/>`;
  }

  function accessoryShape(accessory, m) {
    const y = m.headY;
    if (accessory === "scarf") {
      return `<path d="M86 ${y + m.headR - 2} Q110 ${y + m.headR + 16} 134 ${y + m.headR - 2}" fill="none" stroke="#e7a3b4" stroke-width="8" stroke-linecap="round"/>
        <path d="M124 ${y + m.headR + 8} L132 ${y + m.headR + 36}" stroke="#e7a3b4" stroke-width="7" stroke-linecap="round"/>`;
    }
    if (accessory === "pendant") {
      return `<path d="M98 ${y + m.headR + 2} Q110 ${y + m.headR + 18} 122 ${y + m.headR + 2}" fill="none" stroke="#e0c27a" stroke-width="2"/>
        <circle cx="110" cy="${y + m.headR + 24}" r="8" fill="none" stroke="#e0c27a" stroke-width="2"/>
        <polygon points="110,${y + m.headR + 18} 114,${y + m.headR + 26} 106,${y + m.headR + 26}" fill="#e0c27a"/>`;
    }
    if (accessory === "hat") {
      return `<ellipse cx="110" cy="${y - m.headR + 10}" rx="${m.headR + 10}" ry="8" fill="#2a2148"/>
        <path d="M${110 - m.headR + 6} ${y - m.headR + 10} Q110 ${y - m.headR - 22} ${110 + m.headR - 6} ${y - m.headR + 10}" fill="#3d2a62"/>
        <rect x="${110 - m.headR + 8}" y="${y - m.headR + 4}" width="${(m.headR - 8) * 2}" height="6" fill="#e7a3b4"/>`;
    }
    if (accessory === "glasses") {
      return `<circle cx="98" cy="${y + 2}" r="9" fill="none" stroke="#e0c27a" stroke-width="2"/>
        <circle cx="122" cy="${y + 2}" r="9" fill="none" stroke="#e0c27a" stroke-width="2"/>
        <path d="M107 ${y + 2} H113" stroke="#e0c27a" stroke-width="2"/>`;
    }
    return "";
  }

  function characterSVG(look, opts) {
    const o = Object.assign({ size: 220, label: "Traveler" }, opts || {});
    const skin = SKINS[Number(look.skin) || 0] || SKINS[0];
    const hair = HAIR_COLORS[Number(look.hairColor) || 0] || HAIR_COLORS[0];
    const m = bodyMetrics(look.body || "soft");
    const top = m.headY + m.headR - 4;
    const legTop = top + m.torsoH + (look.outfit === "dress" || look.outfit === "cloak" || look.outfit === "robe" ? 18 : 4);
    const pants = look.outfit === "dress" ? shade(skin, -18) : "#2c3558";
    return `<svg class="char-svg" viewBox="0 0 220 320" width="${o.size}" height="${Math.round(o.size * 320 / 220)}" role="img" aria-label="${o.label}">
      <ellipse cx="110" cy="304" rx="48" ry="8" fill="rgba(0,0,0,0.28)"/>
      ${hairBack(look.hair || "short", hair, m)}
      <rect x="${110 - m.hip / 2 - 4}" y="${legTop}" width="15" height="${m.leg}" rx="7" fill="${pants}"/>
      <rect x="${110 + m.hip / 2 - 11}" y="${legTop}" width="15" height="${m.leg}" rx="7" fill="${pants}"/>
      <ellipse cx="${110 - m.hip / 2 + 3}" cy="${legTop + m.leg + 2}" rx="12" ry="${m.shoe}" fill="#241c38"/>
      <ellipse cx="${110 + m.hip / 2 - 3}" cy="${legTop + m.leg + 2}" rx="12" ry="${m.shoe}" fill="#241c38"/>
      <path d="M${110 - m.shoulder + 2} ${top + 18} Q${110 - m.shoulder - 10} ${top + 40} ${110 - m.shoulder - 2} ${top + 62}" fill="none" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>
      <path d="M${110 + m.shoulder - 2} ${top + 18} Q${110 + m.shoulder + 10} ${top + 40} ${110 + m.shoulder + 2} ${top + 62}" fill="none" stroke="${skin}" stroke-width="12" stroke-linecap="round"/>
      ${outfitShape(look.outfit || "cloak", m, skin)}
      <rect x="102" y="${m.headY + m.headR - 12}" width="16" height="18" rx="7" fill="${skin}"/>
      <ellipse cx="110" cy="${m.headY}" rx="${m.headR - 1}" ry="${m.headR + 1}" fill="${skin}"/>
      <ellipse cx="98" cy="${m.headY + 2}" rx="3.1" ry="3.6" fill="#2a2030"/>
      <ellipse cx="122" cy="${m.headY + 2}" rx="3.1" ry="3.6" fill="#2a2030"/>
      <path d="M93 ${m.headY - 6} Q98 ${m.headY - 9} 103 ${m.headY - 6}" fill="none" stroke="${shade(skin, -50)}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M117 ${m.headY - 6} Q122 ${m.headY - 9} 127 ${m.headY - 6}" fill="none" stroke="${shade(skin, -50)}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M102 ${m.headY + 14} Q110 ${m.headY + 21} 118 ${m.headY + 14}" fill="none" stroke="#a15b62" stroke-width="2" stroke-linecap="round"/>
      <circle cx="90" cy="${m.headY + 10}" r="4.2" fill="#e7a3b4" opacity="0.4"/>
      <circle cx="130" cy="${m.headY + 10}" r="4.2" fill="#e7a3b4" opacity="0.4"/>
      ${hairFront(look.hair || "short", hair, m)}
      ${accessoryShape(look.accessory || "none", m)}
    </svg>`;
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
    return `<svg class="card-svg" viewBox="0 0 180 280" role="img" aria-label="${card.name}">
      <rect x="3" y="3" width="174" height="274" rx="14" fill="#f4e6c4" stroke="#e0c27a" stroke-width="4"/>
      <rect x="12" y="12" width="156" height="256" rx="10" fill="#141a38"/>
      <text x="90" y="36" text-anchor="middle" fill="#e0c27a" font-size="13" font-family="Georgia, serif">${card.number || ""}</text>
      ${cardArt(card)}
      <text x="90" y="248" text-anchor="middle" fill="#f7f1e8" font-size="12" font-family="Georgia, serif">${card.name}</text>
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
  global.NTT.art = { OPTIONS, SKINS, HAIR_COLORS, characterSVG, cardSVG, birdSVG };
})(window);
