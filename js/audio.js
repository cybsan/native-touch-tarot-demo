/* Tiny Web Audio cues. No audio files. */
(function (global) {
  let ctx = null;
  let muted = false;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain) {
    if (muted) return;
    const c = ac();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.value = gain || 0.04;
    o.connect(g);
    g.connect(c.destination);
    const now = c.currentTime;
    g.gain.setValueAtTime(gain || 0.04, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.start(now);
    o.stop(now + dur + 0.02);
  }

  global.NTT = global.NTT || {};
  global.NTT.audio = {
    setMuted(v) { muted = !!v; },
    isMuted() { return muted; },
    unlock() { ac(); },
    click() { tone(520, 0.06, "triangle", 0.03); },
    good() { tone(523, 0.09, "sine", 0.045); setTimeout(() => tone(659, 0.12, "sine", 0.04), 80); },
    gentle() { tone(330, 0.14, "sine", 0.035); },
    win() { tone(523, 0.1, "sine", 0.04); setTimeout(() => tone(659, 0.1, "sine", 0.04), 90); setTimeout(() => tone(784, 0.16, "sine", 0.045), 180); }
  };
})(window);
