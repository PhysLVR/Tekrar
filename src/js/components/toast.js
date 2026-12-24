/* =========================================================
   Toast Notification Stack with Undo Support
   ========================================================= */
(function (App) {
  'use strict';

  App.TOASTS = [];
  let toastSeq = 0;

  App.toast = (msg, type = 'ok', undoFn = null, dur = 5000) => {
    const box = App.$('toasts');
    while (box.children.length >= 3) box.firstChild.remove();

    const id = ++toastSeq;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.dataset.tid = id;
    el.style.setProperty('--dur', dur + 'ms');

    const icn = { ok: 'check', info: 'sparkles', warn: 'flame', danger: 'trash' }[type] || 'check';
    el.innerHTML =
      `<span class="ti">${App.I(icn, 18)}</span>` +
      `<span class="tm">${App.esc(msg)}</span>` +
      (undoFn
        ? `<button class="tu" data-action="toast-undo" data-tid="${id}">${App.t('toast.undo')}</button>`
        : '') +
      `<button class="tx" data-action="toast-close" data-tid="${id}" aria-label="${App.t('a11y.close')}">${App.I('x', 15)}</button>` +
      `<i class="tp"></i>`;

    box.appendChild(el);
    App.TOASTS.push({ id, fn: undoFn, timer: setTimeout(() => App.dismissToast(id), dur) });
    App.$('live').textContent = msg;
  };

  App.dismissToast = (id) => {
    const i = App.TOASTS.findIndex((r) => r.id === id);
    if (i < 0) return;
    clearTimeout(App.TOASTS[i].timer);
    App.TOASTS.splice(i, 1);
    const el = document.querySelector(`.toast[data-tid="${id}"]`);
    if (el) {
      el.classList.add('out');
      setTimeout(() => el.remove(), 220);
    }
  };
})(window.Tekrar);
