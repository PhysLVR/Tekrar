/* =========================================================
   Utility helpers: DOM, escaping, dates, PRNG & math
   ========================================================= */
(function (App) {
  'use strict';

  App.$ = (id) => document.getElementById(id);

  App.esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

  App.clone = (o) => JSON.parse(JSON.stringify(o));

  App.uid = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  App.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  App.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  App.dkey = (d) =>
    d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');

  App.fromKey = (k) => {
    const [a, b, c] = k.split('-').map(Number);
    return new Date(a, b - 1, c);
  };

  App.addDays = (d, n) => {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  };

  App.startOfWeek = (d) => App.addDays(d, -((d.getDay() + 1) % 7));

  App.todayD = () => new Date();

  App.mulberry32 = (a) => () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})(window.Tekrar);
