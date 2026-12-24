/* =========================================================
   Habit Detail Drawer (fixed history duplicate value bug)
   ========================================================= */
(function (App) {
  'use strict';

  App.openDrawer = (id) => {
    App.UI.drawerId = id;
    App.openerStack.drawer = document.activeElement;
    App.renderDrawer();
    App.$('drawerOv').classList.add('open');
    App.updateLock();
    setTimeout(() => {
      const b = App.$('drawerBody').querySelector('[data-action="drawer-close"]');
      if (b) b.focus();
    }, 80);
  };

  App.closeDrawer = () => {
    App.UI.drawerId = null;
    App.$('drawerOv').classList.remove('open');
    App.updateLock();
    const o = App.openerStack.drawer;
    if (o && o.isConnected) o.focus();
  };

  App.renderDrawer = () => {
    if (!App.UI.drawerId) return;
    const h = App.byId(App.UI.drawerId);
    if (!h) {
      App.closeDrawer();
      return;
    }

    const { I, HI, nf, pct, fmt, t, esc, catColor, unitLabel } = App;
    const st = App.streak(h);
    const bs = App.bestStreak(h);
    const r = App.rate30(h);
    const tot = App.totalDone(h);

    let hist = '';
    for (let i = 0; i < 10; i++) {
      const d = App.addDays(App.todayD(), -i);
      const k = App.dkey(d);
      if (k < h.createdAt) break;
      const done = App.doneAt(h, k);
      const sch = App.isSched(h, d);
      const val =
        h.type === 'count'
          ? `${nf(Math.min(App.logVal(h, k), h.target))}/${nf(h.target)} ${esc(unitLabel(h.unit))}`
          : '';
      // Fixed bug: previously printed `val` twice on scheduled days
      const statusText = [!sch ? t('card.off') : '', val].filter(Boolean).join(' · ');

      hist +=
        `<div class="hist-row" style="--hc:${h.color}">` +
        `<span class="hd">${fmt(d, { weekday: 'long', day: 'numeric', month: 'short' })}</span>` +
        `<span class="hv">${statusText}</span>` +
        `<button class="hist-btn ${done ? 'on' : ''}" data-action="hist-toggle" data-id="${h.id}" data-k="${k}" aria-pressed="${done}" title="${esc(fmt(d, { day: 'numeric', month: 'long' }))}">${I('check', 13)}</button>` +
        `</div>`;
    }

    const metaRows = [
      `<div>${I('calendar', 15)} ${t('dr.created')}: <b>${fmt(App.fromKey(h.createdAt), { day: 'numeric', month: 'long', year: 'numeric' })}</b></div>`,
      `<div>${I('refresh', 15)} ${t('dr.schedule')}: <b>${esc(App.schedLabel(h))}</b></div>`,
      `<div>${I('target', 15)} ${t('form.type')}: <b>${h.type === 'count' ? t('dr.type.count') + ' · ' + nf(h.target) + ' ' + esc(unitLabel(h.unit)) : t('dr.type.bool')}</b></div>`,
    ];
    if (h.reminder) {
      metaRows.push(`<div>${I('clock', 15)} ${t('dr.reminder')}: <b>${nf(h.reminder)}</b></div>`);
    }

    App.$('drawerBody').innerHTML = `
      <div class="dr-head-row">
        <h3>${t('dr.details')}</h3>
        <button class="icon-btn" data-action="drawer-close" aria-label="${t('a11y.close')}">${I('x', 18)}</button>
      </div>
      <div class="dr-hero" style="--hc:${h.color}">
        <span class="dr-tile">${HI(h.icon, 28)}</span>
        <div style="min-width:0">
          <h2>${esc(h.name)}</h2>
          <div class="hmeta">
            <span class="hm cat"><span class="dot" style="background:${catColor(h.cat)}"></span>${t('cat.' + h.cat)}</span>
            ${h.archived ? `<span class="arch-badge">${t('dr.archived')}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="dr-actions">
        <button class="dr-act" data-action="drawer-edit" data-id="${h.id}">${I('edit', 17)}${t('dr.edit')}</button>
        <button class="dr-act" data-action="drawer-dup" data-id="${h.id}">${I('copy', 17)}${t('dr.dup')}</button>
        <button class="dr-act" data-action="drawer-archive" data-id="${h.id}">${I(h.archived ? 'undo' : 'archive', 17)}${h.archived ? t('dr.unarchive') : t('dr.archive')}</button>
        <button class="dr-act danger" data-action="drawer-delete" data-id="${h.id}">${I('trash', 17)}${t('dr.delete')}</button>
      </div>
      <div class="dr-stats">
        <div class="dstat"><b>${nf(st)}</b><span>${t('dr.streak')}</span></div>
        <div class="dstat"><b>${nf(bs)}</b><span>${t('dr.best')}</span></div>
        <div class="dstat"><b>${pct(r)}</b><span>${t('dr.rate')}</span></div>
        <div class="dstat"><b>${nf(tot)}</b><span>${t('dr.total')}</span></div>
      </div>
      <div class="dr-sec">
        <h4>${I('chart', 14)} ${t('dr.heat')}</h4>
        <div class="dr-heat" style="--hc:${h.color}">${App.heatGrid(12, h)}</div>
      </div>
      <div class="dr-sec">
        <h4>${I('calendar', 14)} ${t('dr.history')}</h4>
        <div class="hist">${hist || `<div class="rail-empty">${t('dr.none')}</div>`}</div>
      </div>
      <div class="dr-sec">
        <h4>${I('book', 14)} ${t('dr.note')}</h4>
        <div class="dr-note">${h.note ? esc(h.note) : t('dr.noNote')}</div>
      </div>
      <div class="dr-sec">
        <h4>${I('sliders', 14)} ${t('dr.meta')}</h4>
        <div class="dr-meta">${metaRows.join('')}</div>
      </div>`;
  };
})(window.Tekrar);
