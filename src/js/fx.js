/* =========================================================
   Visual micro-effects: burst sparks, confetti & count-up
   ========================================================= */
(function (App) {
  'use strict';

  App.burst = (x, y, color, n = 9) => {
    if (App.reduced) return;
    const fx = App.$('fx');
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      const a = Math.random() * Math.PI * 2;
      const r = 30 + Math.random() * 40;
      s.style.cssText =
        `left:${x}px;top:${y}px;background:${color};` +
        `--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`;
      fx.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  };

  App.confetti = (x, y) => {
    if (App.reduced) return;
    const fx = App.$('fx');
    const colors = ['#2563EB', '#0EA5E9', '#22D3EE', '#3BA8A0', '#6B9E78', '#8B7BB8'];
    for (let i = 0; i < 36; i++) {
      const s = document.createElement('i');
      s.className = 'conf';
      const dx = (Math.random() - 0.5) * 320;
      const dy = 110 + Math.random() * 240;
      s.style.cssText =
        `left:${x}px;top:${y}px;background:${colors[i % colors.length]};` +
        `--dx:${dx}px;--dy:${dy}px;--rot:${(Math.random() - 0.5) * 640}deg;` +
        `--dur:${(0.85 + Math.random() * 0.55).toFixed(2)}s`;
      fx.appendChild(s);
      s.addEventListener('animationend', () => s.remove());
    }
  };

  App.countUps = (root) => {
    root.querySelectorAll('[data-count]').forEach((el) => {
      const target = +el.dataset.count;
      if (App.reduced || target === 0) {
        el.textContent = App.nf(target);
        return;
      }
      const t0 = performance.now();
      const dur = 680;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = App.nf(Math.round(target * e));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };
})(window.Tekrar);
