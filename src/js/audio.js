/* =========================================================
   Subtle Web Audio feedback synthesizer
   ========================================================= */
(function (App) {
  'use strict';

  let AC = null;

  App.ac = () => {
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) {
      return null;
    }
  };

  App.tone = (f, t0, dur, type, vol) => {
    const c = App.ac();
    if (!c) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      const T = c.currentTime + t0;
      o.type = type;
      o.frequency.setValueAtTime(f, T);
      g.gain.setValueAtTime(0, T);
      g.gain.linearRampToValueAtTime(vol, T + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
      o.connect(g).connect(c.destination);
      o.start(T);
      o.stop(T + dur + 0.05);
    } catch (e) {}
  };

  App.snd = {
    check() {
      if (!App.S.prefs.sound) return;
      App.tone(523, 0, 0.14, 'triangle', 0.10);
      App.tone(784, 0.05, 0.18, 'triangle', 0.08);
    },
    uncheck() {
      if (!App.S.prefs.sound) return;
      App.tone(392, 0, 0.10, 'sine', 0.06);
      App.tone(262, 0.04, 0.14, 'sine', 0.05);
    },
    perfect() {
      if (!App.S.prefs.sound) return;
      [523, 659, 784, 1047].forEach((f, i) => App.tone(f, i * 0.08, 0.3, 'triangle', 0.09));
    },
  };
})(window.Tekrar);
