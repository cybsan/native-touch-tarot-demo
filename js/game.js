(function () {
  const D = window.NTT.data;
  const A = window.NTT.art;
  const S = window.NTT.save;
  const AudioFX = window.NTT.audio;

  let state = S.load();
  let introIndex = 0;
  let currentMission = null;
  let missionPhase = "teach";
  let readingStep = 0;
  let missed = false;
  let hintUsed = false;
  let journalFilter = "all";
  let mapApi = null;

  const $ = (id) => document.getElementById(id);

  function levelInfo(xp) {
    let cur = D.LEVELS[0];
    for (const row of D.LEVELS) if (xp >= row.xp) cur = row;
    const next = D.LEVELS.find((r) => r.xp > cur.xp) || null;
    return { cur, next };
  }

  function signById(id) {
    return D.SIGNS.find((s) => s.id === id) || D.SIGNS[1];
  }

  function show(name) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    $("screen-" + name).classList.add("active");
    $("zone-sheet").classList.remove("open");
    if (name === "map") {
      if (!mapApi) {
        mapApi = window.NTT.map.createMap($("map"), {
          completed: () => state.completed,
          onZone: openZone
        });
      }
      mapApi.start(state.look);
      refreshHud();
      if (state.earthDone || D.MISSIONS.every((m) => state.completed.includes(m.id))) {
        // stay on map; ending is offered from the last mission
      }
    } else if (mapApi) {
      mapApi.stop();
    }
    window.scrollTo(0, 0);
  }

  function toast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function persist() {
    state = S.save(state);
  }

  function setMuted(muted) {
    state.muted = muted;
    AudioFX.setMuted(muted);
    document.querySelectorAll("[id^='mute-']").forEach((btn) => {
      btn.setAttribute("aria-pressed", muted ? "true" : "false");
      btn.textContent = muted ? "Off" : "♪";
      btn.classList.toggle("is-muted", muted);
      btn.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
    });
    if (state.hasSave) persist();
  }

  function refreshHud() {
    const info = levelInfo(state.xp);
    const nextXp = info.next ? info.next.xp : info.cur.xp;
    const prevXp = info.cur.xp;
    const span = Math.max(1, nextXp - prevXp);
    const pct = info.next ? Math.min(100, ((state.xp - prevXp) / span) * 100) : 100;
    $("xp-fill").style.width = pct + "%";
    const cardWord = state.journal.length === 1 ? "card" : "cards";
    $("hud-meta").textContent = "Level " + info.cur.level + " · " + info.cur.title + " · " + state.xp + " XP · " + state.journal.length + " " + cardWord;
  }

  function unlockCards(ids) {
    ids.forEach((id) => {
      if (!state.journal.includes(id)) state.journal.push(id);
    });
  }

  function award(mission, firstTry) {
    let xp = mission.xp;
    const sign = signById(state.look.sign);
    if (firstTry) xp += 15;
    if (sign.bonus === "fire" && firstTry) xp += 5;
    if (sign.bonus === "water" && !firstTry) xp += 5;
    if (sign.bonus === "earth") xp = Math.round(xp * 1.1);
    const before = levelInfo(state.xp).cur.level;
    state.xp += xp;
    const after = levelInfo(state.xp).cur.level;
    if (!state.completed.includes(mission.id)) state.completed.push(mission.id);
    state.firstTry[mission.id] = firstTry;
    unlockCards(mission.cards || []);
    persist();
    if (after > before) toast("Level " + after + " · new looks may be open");
    else toast("+" + xp + " XP");
    return xp;
  }

  /* ---------- title stars ---------- */
  function paintStars() {
    const c = $("stars");
    const ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.floor(window.innerWidth * dpr);
    c.height = Math.floor(window.innerHeight * dpr);
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = "rgba(255,255,255," + (0.25 + (i % 5) * 0.1) + ")";
      ctx.fillRect((i * 137) % c.width, (i * 89) % c.height, dpr, dpr);
    }
  }

  /* ---------- creator ---------- */
  function renderCreator() {
    const level = levelInfo(state.xp).cur.level;
    const look = state.look;
    $("creator-preview").innerHTML = '<div class="preview-stage"><div class="mandala" aria-hidden="true"></div>' + A.characterSVG(look, { size: 230, label: "Your Fool" }) + '</div>';
    const sign = signById(look.sign);
    $("creator-sign-label").textContent = sign.glyph + " " + sign.name;

    const root = $("creator-controls");
    const group = (title, html) => `<div class="choice-group"><h3>${title}</h3>${html}</div>`;
    const chips = (key, list) => `<div class="chips">${list.map((item) => {
      const locked = item.unlock && item.unlock > level;
      return `<button type="button" class="chip ${look[key] === item.id ? "on" : ""}" data-key="${key}" data-val="${item.id}" ${locked ? "disabled" : ""}>${item.label}${locked ? " · Lv " + item.unlock : ""}</button>`;
    }).join("")}</div>`;
    const swatches = (key, list) => `<div class="chips">${list.map((item) =>
      `<button type="button" class="swatch ${look[key] === item.id ? "on" : ""}" data-key="${key}" data-val="${item.id}" style="background:${item.hex}" aria-label="${item.label}"></button>`
    ).join("")}</div>`;

    root.innerHTML =
      group("Body", chips("body", A.OPTIONS.body)) +
      group("Skin tone", swatches("skin", A.OPTIONS.skin)) +
      group("Hair", chips("hair", A.OPTIONS.hair)) +
      group("Hair color", swatches("hairColor", A.OPTIONS.hairColor)) +
      group("Eye color", swatches("eyes", A.OPTIONS.eyes)) +
      group("Outfit", chips("outfit", A.OPTIONS.outfit)) +
      group("Accessory", chips("accessory", A.OPTIONS.accessory)) +
      group("Aura", `<div class="chips">${A.OPTIONS.aura.map((item) =>
        `<button type="button" class="chip aura-chip ${look.aura === item.id ? "on" : ""}" data-key="aura" data-val="${item.id}"><span class="aura-dot" style="background:${item.hex};color:${item.hex}"></span>${item.label}</button>`
      ).join("")}</div>`) +
      group("Zodiac sign", `<div class="sign-grid">${D.SIGNS.map((s) =>
        `<button type="button" class="sign-btn ${look.sign === s.id ? "on" : ""}" data-key="sign" data-val="${s.id}"><span class="g">${s.glyph}</span><span>${s.name}</span></button>`
      ).join("")}</div><p class="bonus-line">${D.BONUS_TEXT[sign.bonus]}</p>`);

    root.querySelectorAll("[data-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AudioFX.click();
        state.look[btn.dataset.key] = btn.dataset.val;
        renderCreator();
      });
    });
  }

  /* ---------- intro ---------- */
  function renderIntro() {
    const beat = D.INTRO[introIndex];
    $("intro-speaker").textContent = beat.speaker;
    $("intro-text").textContent = beat.text;
    $("intro-card").innerHTML = introIndex === 1 ? A.cardSVG(D.CARDS.fool) : "";
    $("btn-intro-next").textContent = introIndex === D.INTRO.length - 1 ? "Enter the Earth region" : "Continue";
  }

  /* ---------- zones ---------- */
  function zoneOpen(zone) {
    return zone.unlockAfter.every((id) => state.completed.includes(id));
  }

  function openZone(zone) {
    if (!zoneOpen(zone)) {
      toast(zone.name + " opens after the earlier lessons.");
      return;
    }
    AudioFX.click();
    $("zone-title").textContent = zone.name;
    $("zone-blurb").textContent = zone.blurb;
    const list = D.MISSIONS.filter((m) => m.zone === zone.id);
    $("zone-missions").innerHTML = list.map((m) => {
      const done = state.completed.includes(m.id);
      return `<button type="button" class="mission-item ${done ? "done" : ""}" data-mission="${m.id}">${m.title}<small>${done ? "Learned · play again anytime" : "A short lesson"}</small></button>`;
    }).join("");
    $("zone-sheet").classList.add("open");
    $("zone-missions").querySelectorAll("[data-mission]").forEach((btn) => {
      btn.addEventListener("click", () => startMission(btn.dataset.mission));
    });
  }

  /* ---------- missions ---------- */
  function startMission(id) {
    currentMission = D.MISSIONS.find((m) => m.id === id);
    missionPhase = "teach";
    readingStep = 0;
    missed = false;
    hintUsed = false;
    $("zone-sheet").classList.remove("open");
    $("mission-heading").textContent = currentMission.title;
    renderMission();
    show("mission");
  }

  function cardBlock(ids) {
    if (!ids || !ids.length) return "";
    return `<div class="card-row">${ids.map((id) => A.cardSVG(D.CARDS[id])).join("")}</div>`;
  }

  function renderMission() {
    const m = currentMission;
    const body = $("mission-body");
    if (missionPhase === "teach") {
      body.innerHTML = `<div class="guide"><img src="assets/bridget.jpg" alt="Bridget"><div><p class="who">Bridget</p>${m.teach.map((t) => `<p>${t}</p>`).join("")}</div></div>
        ${cardBlock(m.reading ? m.reading.cards.map((c) => c.cardId) : (m.cards || []).slice(0, 3))}
        <div class="stack"><button class="btn" id="mission-ready" type="button">I'm ready</button></div>`;
      $("mission-ready").onclick = () => {
        AudioFX.click();
        missionPhase = m.reading ? "reading" : "ask";
        renderMission();
      };
      return;
    }

    if (missionPhase === "ask") {
      const sign = signById(state.look.sign);
      const hintBtn = sign.bonus === "air" && !hintUsed
        ? `<button class="btn secondary" id="mission-hint" type="button">Use a hint</button>` : "";
      body.innerHTML = `<p>${m.prompt}</p>
        ${cardBlock((m.cards || []).filter((id) => D.CARDS[id]).slice(0, 1))}
        <div class="choices">${m.choices.map((c) => `<button type="button" class="choice" data-choice="${c.replace(/"/g, "&quot;")}">${c}</button>`).join("")}</div>
        <div id="mission-feedback"></div>
        <div class="stack">${hintBtn}</div>`;
      body.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.onclick = () => answerChoice(btn, btn.getAttribute("data-choice"), m.answer, m.why);
      });
      const hint = $("mission-hint");
      if (hint) hint.onclick = () => {
        hintUsed = true;
        toast(m.hint);
        hint.remove();
      };
      return;
    }

    if (missionPhase === "reading") {
      const step = m.reading.cards[readingStep];
      const card = D.CARDS[step.cardId];
      body.innerHTML = `<p class="who">${step.position}</p>
        <div class="card-row">${A.cardSVG(card)}</div>
        <p>${step.question}</p>
        <div class="choices">${step.choices.map((c) => `<button type="button" class="choice" data-choice="${c.replace(/"/g, "&quot;")}">${c}</button>`).join("")}</div>
        <div id="mission-feedback"></div>`;
      body.querySelectorAll("[data-choice]").forEach((btn) => {
        btn.addEventListener("click", () => answerReading(btn, btn.dataset.choice, step));
      });
    }
  }

  function answerChoice(btn, choice, answer, why) {
    const body = $("mission-body");
    body.querySelectorAll(".choice").forEach((b) => { b.disabled = true; });
    if (choice === answer) {
      btn.classList.add("correct");
      AudioFX.good();
      const first = !missed && !state.completed.includes(currentMission.id);
      const gained = state.completed.includes(currentMission.id) ? 0 : award(currentMission, first);
      $("mission-feedback").innerHTML = `<div class="feedback good">Yes. ${why}${gained ? " +" + gained + " XP." : " You already earned this lesson's XP."}</div>
        <div class="stack"><button class="btn" id="mission-done" type="button">Back to the map</button></div>`;
    } else {
      missed = true;
      btn.classList.add("wrong");
      AudioFX.gentle();
      body.querySelectorAll(".choice").forEach((b) => {
        if (b.dataset.choice === answer) b.classList.add("correct");
        b.disabled = false;
      });
      btn.disabled = true;
      $("mission-feedback").innerHTML = `<div class="feedback gentle">Not quite, and that is all right. ${why} Try the glowing answer when you are ready. Wrong answers never cost XP.</div>`;
      body.querySelectorAll(".choice").forEach((b) => {
        b.onclick = () => answerChoice(b, b.getAttribute("data-choice"), answer, why);
      });
      return;
    }
    $("mission-done").onclick = finishMission;
  }

  function answerReading(btn, choice, step) {
    const body = $("mission-body");
    if (choice === step.answer) {
      btn.classList.add("correct");
      AudioFX.good();
      body.querySelectorAll(".choice").forEach((b) => { b.disabled = true; });
      const last = readingStep === currentMission.reading.cards.length - 1;
      $("mission-feedback").innerHTML = `<div class="feedback good">Yes. ${step.answer}.</div>
        <div class="stack"><button class="btn" id="reading-next" type="button">${last ? "Hear the reading" : "Next card"}</button></div>`;
      $("reading-next").onclick = () => {
        if (!last) {
          readingStep += 1;
          renderMission();
        } else {
          missionPhase = "close";
          const first = !missed && !state.completed.includes(currentMission.id);
          const gained = state.completed.includes(currentMission.id) ? 0 : award(currentMission, first);
          body.innerHTML = `<div class="guide"><img src="assets/bridget.jpg" alt="Bridget"><div><p class="who">Bridget</p><p>${currentMission.reading.close}</p></div></div>
            <div class="feedback good">${gained ? "+" + gained + " XP. " : ""}The Earth lessons are complete.</div>
            <div class="stack"><button class="btn" id="mission-done" type="button">See what comes next</button></div>`;
          $("mission-done").onclick = () => {
            state.earthDone = true;
            persist();
            AudioFX.win();
            show("ending");
          };
        }
      };
    } else {
      missed = true;
      btn.classList.add("wrong");
      btn.disabled = true;
      AudioFX.gentle();
      $("mission-feedback").innerHTML = `<div class="feedback gentle">Not quite. ${step.answer}. Try again. Wrong answers never cost XP.</div>`;
    }
  }

  function finishMission() {
    const allDone = D.MISSIONS.every((m) => state.completed.includes(m.id));
    if (allDone) {
      state.earthDone = true;
      persist();
      show("ending");
    } else {
      show("map");
    }
  }

  /* ---------- journal ---------- */
  function renderJournal() {
    const deck = D.fullDeck();
    $("journal-count").textContent = state.journal.length + " of 78 cards learned";
    const filters = ["all", "learned", "Major Arcana", "Pentacles", "Wands", "Cups", "Swords"];
    $("journal-filters").innerHTML = filters.map((f) =>
      `<button type="button" class="chip ${journalFilter === f ? "on" : ""}" data-filter="${f}">${f === "all" ? "All" : f === "learned" ? "Learned" : f}</button>`
    ).join("");
    $("journal-filters").querySelectorAll("[data-filter]").forEach((btn) => {
      btn.onclick = () => { journalFilter = btn.dataset.filter; renderJournal(); };
    });
    const shown = deck.filter((card) => {
      const learned = state.journal.includes(card.id);
      if (journalFilter === "learned") return learned;
      if (journalFilter === "all") return true;
      return card.group === journalFilter;
    });
    $("journal-grid").innerHTML = shown.map((card) => {
      const learned = state.journal.includes(card.id) && D.CARDS[card.id];
      const face = learned ? D.CARDS[card.id] : card;
      return `<button type="button" class="journal-card" data-card="${card.id}">${A.cardSVG(face, { locked: !learned })}</button>`;
    }).join("");
    $("journal-detail").hidden = true;
    $("journal-grid").querySelectorAll("[data-card]").forEach((btn) => {
      btn.onclick = () => openCard(btn.dataset.card);
    });
  }

  function openCard(id) {
    const detail = $("journal-detail");
    const learned = state.journal.includes(id) && D.CARDS[id];
    if (!learned) {
      detail.hidden = false;
      detail.innerHTML = `<p>This card is still waiting in the deck. Walk the Earth lessons to learn it. Later lands will open more of the 78.</p>`;
      return;
    }
    const card = D.CARDS[id];
    detail.hidden = false;
    detail.innerHTML = `${A.cardSVG(card)}<h3>${card.name}</h3><p>${card.meaning}</p><p class="note">Upright meaning · for entertainment and learning</p>`;
    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- calm motion ---------- */
  function syncCalmButtons() {
    document.querySelectorAll(".calm-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", state.calm ? "true" : "false");
      btn.textContent = state.calm ? "Calm motion: on" : "Calm motion: off";
    });
  }

  function addCalmButtons() {
    document.querySelectorAll(".brand-row, .hud").forEach((row) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "calm-btn";
      btn.title = "Turn background motion down";
      btn.addEventListener("click", () => {
        AudioFX.click();
        state.calm = !state.calm;
        if (window.NTT.fx) window.NTT.fx.setCalm(state.calm);
        syncCalmButtons();
        if (state.hasSave) persist();
      });
      const mute = row.querySelector("[id^='mute-']");
      if (mute) row.insertBefore(btn, mute); else row.appendChild(btn);
    });
  }

  /* ---------- boot ---------- */
  function bindMute(id) {
    $(id).addEventListener("click", () => {
      AudioFX.unlock();
      setMuted(!state.muted);
    });
  }

  function boot() {
    addCalmButtons();
    $("title-bird").innerHTML = A.birdSVG();
    paintStars();
    window.addEventListener("resize", () => {
      paintStars();
      if (mapApi) mapApi.resize();
    });

    AudioFX.setMuted(state.muted);
    setMuted(state.muted);
    if (window.NTT.fx) window.NTT.fx.setCalm(!!state.calm);
    syncCalmButtons();

    $("btn-continue").hidden = !state.hasSave;
    $("btn-play").textContent = state.hasSave ? "Begin again" : "Begin the journey";

    $("btn-play").onclick = () => {
      AudioFX.unlock(); AudioFX.click();
      if (state.hasSave && !confirm("Start a new journey? This clears the save on this device.")) return;
      state = S.fresh();
      persist();
      renderCreator();
      show("creator");
    };
    $("btn-continue").onclick = () => {
      AudioFX.unlock(); AudioFX.click();
      if (!state.introDone) {
        if (!state.look) state.look = S.blankLook();
        renderCreator();
        show("creator");
      } else {
        show("map");
      }
    };
    $("creator-back").onclick = () => show("title");
    const finishCreator = () => {
      AudioFX.click();
      persist();
      if (!state.journal.includes("fool")) state.journal.push("fool");
      persist();
      if (state.introDone) show("map");
      else { introIndex = 0; renderIntro(); show("intro"); }
    };
    $("btn-creator-done").onclick = finishCreator;
    $("btn-creator-done-top").onclick = finishCreator;
    $("btn-intro-next").onclick = () => {
      AudioFX.click();
      if (introIndex < D.INTRO.length - 1) {
        introIndex += 1;
        renderIntro();
      } else {
        state.introDone = true;
        persist();
        show("map");
      }
    };
    $("btn-journal").onclick = () => { renderJournal(); show("journal"); };
    $("journal-back").onclick = () => show("map");
    $("mission-back").onclick = () => show("map");
    $("zone-close").onclick = () => $("zone-sheet").classList.remove("open");
    $("btn-end-map").onclick = () => show("map");
    $("btn-end-journal").onclick = () => { renderJournal(); show("journal"); };
    $("btn-save-note").onclick = () => toast("Saved in this browser. Come back anytime.");

    ["mute-title", "mute-creator", "mute-intro", "mute-map", "mute-mission", "mute-journal", "mute-end"].forEach(bindMute);

    show("title");
  }

  boot();
})();
