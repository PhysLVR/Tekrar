/* =========================================================
   Modals: Habit Form (24 SVG Icons), Confirm Dialog,
   Save View Form & Keyboard Shortcuts
   ========================================================= */
(function (App) {
  'use strict';

  App.updateLock = () => {
    const locked =
      !!App.UI.drawerId ||
      App.$('sheetOv').classList.contains('open') ||
      App.$('modalOv').classList.contains('open');
    document.documentElement.classList.toggle('lock', locked);
  };

  let modalCloseTimer = null;

  App.openModal = (html, kind, extraClass) => {
    if (modalCloseTimer) {
      clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    App.openerStack.modal = document.activeElement;
    App.modalState.kind = kind;
    const panel = App.$('modalPanel');
    panel.className = extraClass ? `panel-ov ${extraClass}` : 'panel-ov';
    if (html != null) panel.innerHTML = html;
    App.$('modalOv').classList.add('open');
    App.updateLock();
  };

  App.closeModal = () => {
    const ov = App.$('modalOv');
    const panel = App.$('modalPanel');
    ov.classList.remove('open');
    App.modalState.kind = null;
    App.modalState.editId = null;
    App.modalState.pendingConfirm = null;
    App.updateLock();
    if (modalCloseTimer) clearTimeout(modalCloseTimer);
    // Keep panel class & content intact until exit transition completes (no flash)
    modalCloseTimer = setTimeout(() => {
      if (!ov.classList.contains('open') && panel) {
        panel.className = 'panel-ov';
        panel.innerHTML = '';
      }
      modalCloseTimer = null;
    }, 260);
    const o = App.openerStack.modal;
    if (o && o.isConnected) o.focus();
  };

  App.openHabitForm = (id) => {
    const { I, HI, CONST, t, esc, fmt, unitLabel } = App;
    App.modalState.editId = id || null;
    const h = id ? App.byId(id) : null;

    App.modalState.form = {
      icon: h ? App.resolveIconKey(h.icon) : 'sparkle',
      color: h ? h.color : CONST.PAL[0],
      type: h ? h.type : 'bool',
      daily: !h || h.days === 'daily',
      days: new Set(h && h.days !== 'daily' ? h.days : [6, 0, 1, 2, 3, 4]),
    };
    const M = App.modalState.form;

    const unitValue = h
      ? esc(['glass', 'min', 'page', 'km'].includes(h.unit) ? unitLabel(h.unit) : h.unit)
      : '';

    const html = `
      <div class="ov-head">
        <h3>${h ? t('form.edit') : t('form.new')}</h3>
        <button class="icon-btn" data-action="modal-close" aria-label="${t('a11y.close')}">${I('x', 18)}</button>
      </div>
      <form id="habitForm" class="modal-form">
        <div class="ov-body">
          <div class="hab-2col">
            <div class="hab-col">
              <div class="f-field">
                <label for="fName">${t('form.name')}</label>
                <input class="f-in" id="fName" maxlength="60" value="${h ? esc(h.name) : ''}" placeholder="${t('form.namePh')}" autocomplete="off">
              </div>
              <div class="f-field">
                <label>${t('form.type')}</label>
                <div class="seg">
                  <button type="button" class="${M.type === 'bool' ? 'sel' : ''}" data-action="type-pick" data-v="bool">${I('check', 15)} ${t('form.bool')}</button>
                  <button type="button" class="${M.type === 'count' ? 'sel' : ''}" data-action="type-pick" data-v="count">${I('target', 15)} ${t('form.count')}</button>
                </div>
              </div>
              <div class="f-row two" id="rowTarget" ${M.type === 'count' ? '' : 'hidden'}>
                <div class="f-field">
                  <label for="fTarget">${t('form.target')}</label>
                  <input class="f-in" id="fTarget" type="number" min="1" max="99" value="${h && h.type === 'count' ? h.target : 8}">
                </div>
                <div class="f-field">
                  <label for="fUnit">${t('form.unit')}</label>
                  <input class="f-in" id="fUnit" maxlength="12" value="${unitValue}" placeholder="${t('form.unitPh')}">
                </div>
              </div>
              <div class="f-row two">
                <div class="f-field">
                  <label for="fCat">${t('form.cat')}</label>
                  <select class="f-in" id="fCat">
                    ${CONST.CATS.map((c) => `<option value="${c.k}" ${h && h.cat === c.k ? 'selected' : ''}>${t('cat.' + c.k)}</option>`).join('')}
                  </select>
                </div>
                <div class="f-field">
                  <label for="fTime">${t('form.reminder')}</label>
                  <input class="f-in" id="fTime" type="time" value="${h ? esc(h.reminder) : ''}">
                </div>
              </div>
              <div class="f-field">
                <label for="fNote">${t('form.note')}</label>
                <textarea class="f-in" id="fNote" maxlength="300" placeholder="${t('form.notePh')}">${h ? esc(h.note) : ''}</textarea>
              </div>
            </div>

            <div class="hab-col">
              <div class="f-field">
                <label>${t('form.schedule')}</label>
                <label class="switch-row">
                  <span class="switch"><input type="checkbox" id="schedAll" data-action="sched-all" ${M.daily ? 'checked' : ''}><i></i></span>
                  ${t('form.everyday')}
                </label>
                <div class="sched-chips ${M.daily ? 'disabled' : ''}" id="schedChips">
                  ${CONST.DAY_ORDER.map((d) => {
                    const ref = new Date(2024, 0, 6 + ((d + 1) % 7));
                    return `<button type="button" class="sc-btn ${M.days.has(d) ? 'sel' : ''}" data-action="sched-day" data-v="${d}" title="${fmt(ref, { weekday: 'long' })}">${fmt(ref, { weekday: 'narrow' })}</button>`;
                  }).join('')}
                </div>
              </div>
              <div class="f-field">
                <label>${t('form.color')}</label>
                <div class="color-row">
                  ${CONST.PAL.map(
                    (c) =>
                      `<button type="button" class="cl-btn ${M.color === c ? 'sel' : ''}" style="--cc:${c}" data-action="color-pick" data-v="${c}" aria-label="${c}">${I('check', 15)}</button>`
                  ).join('')}
                </div>
              </div>
              <div class="f-field">
                <label>${t('form.icon')}</label>
                <div class="icon-grid">
                  ${CONST.HABIT_ICON_KEYS.map(
                    (key) =>
                      `<button type="button" class="ig-btn ${M.icon === key ? 'sel' : ''}" data-action="icon-pick" data-v="${key}" aria-label="${key}">${HI(key, 19)}</button>`
                  ).join('')}
                </div>
              </div>
            </div>
          </div>
          <div class="f-err" id="formErr"></div>
        </div>
        <div class="ov-foot">
          <button type="button" class="btn" data-action="modal-close">${t('form.cancel')}</button>
          <button type="submit" class="btn btn-primary">${I('check', 16)} ${t('form.save')}</button>
        </div>
      </form>`;

    App.openModal(html, 'habit', 'hab-modal-panel');
    setTimeout(() => {
      const f = App.$('fName');
      if (f) f.focus();
    }, 80);
  };

  const formError = (msg) => {
    const e = App.$('formErr');
    if (e) {
      e.textContent = msg;
      e.classList.add('show');
    }
  };

  App.saveHabit = () => {
    const M = App.modalState.form;
    const name = App.$('fName').value.trim();
    if (!name) return formError(App.t('form.errName'));

    let days = M.daily ? 'daily' : [...M.days].sort((a, b) => a - b);
    if (!M.daily && days.length === 0) return formError(App.t('form.errDays'));
    if (!M.daily && days.length === 7) days = 'daily';

    let target = 1;
    let unit = '';
    if (M.type === 'count') {
      target = parseInt(App.$('fTarget').value, 10);
      if (!(target >= 1 && target <= 99)) return formError(App.t('form.errTarget'));
      unit = App.$('fUnit').value.trim().slice(0, 12);
    }

    const fields = {
      name,
      icon: M.icon,
      color: M.color,
      type: M.type,
      target,
      unit,
      cat: App.$('fCat').value,
      days,
      reminder: App.$('fTime').value || '',
      note: App.$('fNote').value.trim().slice(0, 300),
    };

    if (App.modalState.editId) {
      Object.assign(App.byId(App.modalState.editId), fields);
      App.toast(App.t('toast.updated'), 'ok');
    } else {
      const maxO = App.S.habits.reduce((m, h) => Math.max(m, h.order), -1);
      const id = App.uid();
      App.S.habits.push({
        id,
        ...fields,
        createdAt: App.dkey(App.todayD()),
        order: maxO + 1,
        archived: false,
      });
      App.S.logs[id] = {};
      if (App.UI.section === 'archive') App.UI.section = 'today';
      App.toast(App.t('toast.created'), 'ok');
    }

    App.closeModal();
    App.refresh();
  };

  App.openConfirm = (title, body, onOk, danger = true) => {
    App.modalState.pendingConfirm = onOk;
    App.openModal(
      `<div class="ov-head"><h3>${App.esc(title)}</h3><button class="icon-btn" data-action="modal-close" aria-label="${App.t('a11y.close')}">${App.I('x', 18)}</button></div>` +
      `<div class="ov-body"><p class="confirm-body">${body}</p></div>` +
      `<div class="ov-foot">` +
      `<button class="btn" data-action="confirm-cancel">${App.t('confirm.cancel')}</button>` +
      `<button class="btn ${danger ? 'btn-solid-danger' : 'btn-primary'}" data-action="confirm-ok">${App.t('confirm.ok')}</button>` +
      `</div>`,
      'confirm'
    );
    setTimeout(() => {
      const b = App.$('modalPanel').querySelector('[data-action="confirm-ok"]');
      if (b) b.focus();
    }, 80);
  };

  App.openViewSave = () => {
    App.openModal(
      `<div class="ov-head"><h3>${App.t('view.title')}</h3><button class="icon-btn" data-action="modal-close" aria-label="${App.t('a11y.close')}">${App.I('x', 18)}</button></div>` +
      `<form id="viewForm"><div class="ov-body"><div class="f-field"><input class="f-in" id="vName" maxlength="24" placeholder="${App.t('view.namePh')}" autocomplete="off"></div></div>` +
      `<div class="ov-foot"><button type="button" class="btn" data-action="modal-close">${App.t('form.cancel')}</button><button type="submit" class="btn btn-primary">${App.I('star', 15)} ${App.t('form.save')}</button></div></form>`,
      'view'
    );
    setTimeout(() => {
      const f = App.$('vName');
      if (f) f.focus();
    }, 80);
  };

  App.openShortcuts = () => {
    const rows = [
      ['N', App.t('short.new')],
      ['/', App.t('short.search')],
      ['T', App.t('short.theme')],
      ['M', App.t('short.sound')],
      ['1 · 2 · 3', App.t('short.tabs')],
      ['?', App.t('short.help')],
      ['Esc', App.t('short.close')],
    ];
    App.openModal(
      `<div class="ov-head"><h3>${App.t('short.title')}</h3><button class="icon-btn" data-action="modal-close" aria-label="${App.t('a11y.close')}">${App.I('x', 18)}</button></div>` +
      `<div class="ov-body"><div class="kbd-table">${rows.map((r) => `<div class="kbd-row"><span>${r[1]}</span><kbd>${r[0]}</kbd></div>`).join('')}</div></div>`,
      'shortcuts'
    );
  };
})(window.Tekrar);
