(function (global) {
  const KEY = "native-touch-tarot-save-v1";

  function blankLook() {
    return {
      body: "soft",
      skin: "1",
      hair: "waves",
      hairColor: "1",
      outfit: "cloak",
      accessory: "scarf",
      eyes: "0",
      aura: "pink",
      sign: "taurus"
    };
  }

  function fresh() {
    return {
      version: 1,
      hasSave: false,
      introDone: false,
      look: blankLook(),
      xp: 0,
      completed: [],
      firstTry: {},
      journal: [],
      muted: false,
      calm: false,
      earthDone: false
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fresh();
      const data = JSON.parse(raw);
      const base = fresh();
      return Object.assign(base, data, { look: Object.assign(blankLook(), data.look || {}) });
    } catch (err) {
      return fresh();
    }
  }

  function save(state) {
    const copy = Object.assign({}, state, { hasSave: true });
    localStorage.setItem(KEY, JSON.stringify(copy));
    return copy;
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  global.NTT = global.NTT || {};
  global.NTT.save = { KEY, load, save, clear, fresh, blankLook };
})(window);
