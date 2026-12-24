/* =========================================================
   Mobile "More" Bottom Sheet
   ========================================================= */
(function (App) {
  'use strict';

  App.openSheet = () => {
    App.openerStack.sheet = document.activeElement;
    App.buildSheet();
    App.$('sheetOv').classList.add('open');
    App.updateLock();
    setTimeout(() => {
      const b = App.$('sheetBody').querySelector('button');
      if (b) b.focus();
    }, 80);
  };

  App.closeSheet = () => {
    App.$('sheetOv').classList.remove('open');
    App.updateLock();
    const o = App.openerStack.sheet;
    if (o && o.isConnected) o.focus();
  };

  App.buildSheet = () => {
    const { S, UI, I, LOGO_MARK, nf, t, esc, viewName, L } = App;
    const archN = S.habits.filter((h) => h.archived).length;
    const row = (action, icn, label, sub, val, extra = '', dataAttr = '') =>
      `<button class="sh-row ${extra}" data-action="${action}" ${dataAttr}>` +
      `${I(icn, 18)}<span class="lb">${label}${sub ? `<small>${sub}</small>` : ''}</span>` +
      (val ? `<span class="val">${val}</span>` : '') +
      `</button>`;

    App.$('sheetBody').innerHTML = `
      <div class="sh-head">
        ${LOGO_MARK(24)}
        <h3>${t('nav.more')}</h3>
        <button class="icon-btn" data-action="sheet-close" aria-label="${t('a11y.close')}">${I('x', 18)}</button>
      </div>
      <div class="sh-group">
        <h4>${t('sheet.nav')}</h4>
        ${row('nav', 'archive', t('nav.archive'), '', nf(archN), '', 'data-sec="archive"')}
      </div>
      <div class="sh-group">
        <h4>${t('sheet.views')}</h4>
        <div class="sh-views">
          ${S.views
            .map(
              (v) =>
                `<button class="chip chip-view ${UI.activeView === v.id ? 'on' : ''}" data-action="view-apply" data-id="${v.id}">${I('star', 12)} ${esc(viewName(v))}<span class="vx" data-action="view-del" data-id="${v.id}" role="button" aria-label="${t('view.del')}">${I('x', 11)}</span></button>`
            )
            .join('')}
          <button class="chip chip-save" data-action="view-save-open">${I('plus', 12)} ${t('tb.saveView')}</button>
        </div>
      </div>
      <div class="sh-group">
        <h4>${t('sheet.prefs')}</h4>
        ${row('theme', S.prefs.theme === 'dark' ? 'sun' : 'moon', t('sheet.theme'), '', S.prefs.theme === 'dark' ? t('sheet.dark') : t('sheet.light'))}
        ${row('sound', S.prefs.sound ? 'vol' : 'volX', t('sheet.sound'), '', S.prefs.sound ? t('sheet.on') : t('sheet.off'))}
        ${row('lang', 'globe', t('sheet.lang'), '', L() === 'fa' ? 'فارسی' : 'English')}
        ${row('shortcuts-open', 'keyboard', t('sheet.shortcuts'), '', '')}
      </div>
      <div class="sh-group">
        <h4>${t('sheet.data')}</h4>
        ${row('export', 'download', t('sheet.export'), t('sheet.exportSub'), '')}
        ${row('import-open', 'upload', t('sheet.import'), t('sheet.importSub'), '')}
        ${row('reset-open', 'refresh', t('sheet.reset'), t('sheet.resetSub'), '', 'danger')}
      </div>
      <div class="sh-about">${LOGO_MARK(16)} ${t('sheet.about')} · ${t('app.version')}</div>`;
  };
})(window.Tekrar);
