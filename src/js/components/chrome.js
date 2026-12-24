/* =========================================================
   App Chrome: Prefs sync, Sidebar, Topbar, Bottom Nav,
   FAB, Toolbar & Bulk Action Bar
   ========================================================= */
(function (App) {
  'use strict';

  App.applyPrefs = () => {
    const h = document.documentElement;
    h.lang = App.L();
    h.dir = App.L() === 'fa' ? 'rtl' : 'ltr';
    document.title = App.t('app.name') + ' · ' + App.t('app.tag');

    if (App.Settings && typeof App.Settings.applyThemePrefs === 'function') {
      App.Settings.applyThemePrefs();
    } else {
      h.dataset.theme = App.S.prefs.theme || 'dark';
    }
  };

  App.buildChrome = () => {
    App.applyPrefs();
    const { S, UI, I, nf, t, esc, LOGO_WORD, LOGO_MARK, viewName } = App;
    const due = App.dueOn(App.todayD());
    const dn = due.filter((h) => App.doneAt(h, App.dkey(App.todayD()))).length;
    const archN = S.habits.filter((h) => h.archived).length;
    const pctDone = due.length ? Math.round((dn / due.length) * 100) : 0;

    const navBtn = (sec, icn, label, bdg) =>
      `<button class="sd-item ${UI.section === sec ? 'on' : ''}" data-action="nav" data-sec="${sec}" title="${esc(label)}">` +
      `${I(icn, 18)}<span>${esc(label)}</span>` +
      (bdg != null ? `<span class="bdg">${bdg}</span>` : '') +
      `</button>`;

    App.$('sidebar').innerHTML = `
      <div class="sd-brand">
        <div class="sd-brand-full">${LOGO_WORD(28)}</div>
        <div class="sd-brand-mark">${LOGO_MARK(30)}</div>
        <small class="sd-brand-tag">${t('app.tag')}</small>
      </div>
      <div class="sd-sec">
        <div class="sd-nav">
          ${navBtn('today', 'zap', t('nav.today'), nf(dn) + '/' + nf(due.length))}
          ${navBtn('week', 'calendar', t('nav.week'))}
          ${navBtn('stats', 'chart', t('nav.stats'))}
          ${navBtn('archive', 'archive', t('nav.archive'), nf(archN))}
        </div>
      </div>
      <div class="sd-mini">
        <div class="lbl"><span>${t('hero.ring')}</span><b>${nf(dn)}/${nf(due.length)}</b></div>
        <div class="pbar"><i style="--w:${pctDone}%"></i></div>
        <div class="sd-flame">${I('flame', 15)}<b>${nf(App.perfectStreak())}</b><span>${t('week.perfect')}</span></div>
      </div>
      <div class="sd-sec">
        <div class="sd-title">${t('tb.views')}</div>
        <div class="sd-views">
          ${S.views
            .map(
              (v) =>
                `<button class="sd-view ${UI.activeView === v.id ? 'on' : ''}" data-action="view-apply" data-id="${v.id}">` +
                `${I('star', 14)}<span>${esc(viewName(v))}</span>` +
                `<span class="vx" data-action="view-del" data-id="${v.id}" role="button" aria-label="${t('view.del')}">${I('x', 13)}</span>` +
                `</button>`
            )
            .join('')}
          <button class="sd-view" data-action="view-save-open">${I('plus', 14)}<span>${t('tb.saveView')}</span></button>
        </div>
      </div>
      <div class="sd-sec">
        <div class="sd-title">${t('sheet.data')}</div>
        <div class="sd-nav">
          <button class="sd-item" data-action="export" title="${t('sheet.export')}">${I('download', 17)}<span>${t('sheet.export')}</span></button>
          <button class="sd-item" data-action="import-open" title="${t('sheet.import')}">${I('upload', 17)}<span>${t('sheet.import')}</span></button>
          <button class="sd-item" data-action="reset-open" title="${t('sheet.reset')}">${I('refresh', 17)}<span>${t('sheet.reset')}</span></button>
        </div>
      </div>
      <div class="sd-foot">
        ${LOGO_MARK(18)}
        <span>${t('app.name')} · ${t('app.version')}</span>
        <button class="icon-btn" style="margin-inline-start:auto;width:30px;height:30px" data-action="shortcuts-open" title="${t('sheet.shortcuts')}">${I('keyboard', 15)}</button>
      </div>`;

    const title = {
      today: t('nav.today'),
      week: t('nav.week'),
      stats: t('nav.stats'),
      archive: t('nav.archive'),
    }[UI.section];

    App.$('topbarIn').innerHTML = `
      <div class="brand">${LOGO_WORD(24)}<small class="brand-sub">${t('app.tag')}</small></div>
      <h1 class="page-title">${esc(title)}</h1>
      <span class="tb-date" title="${t('top.date')}">${I('calendar', 14)} ${App.fmt(UI.date, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <div class="tb-sp"></div>
      <button class="icon-btn" data-action="sound" aria-pressed="${S.prefs.sound}" title="${S.prefs.sound ? t('top.soundOn') : t('top.soundOff')}">${I(S.prefs.sound ? 'vol' : 'volX', 18)}</button>
      <button class="icon-btn" data-home-scroll="home" title="${App.L()==='fa'?'صفحه اصلی':'Homepage'}">${I('home', 18)}</button>
      <button class="icon-btn" data-home-open="settings" title="${App.L()==='fa'?'تنظیمات و والپیپرها':'Settings & Wallpapers'}">${I('sliders', 18)}</button>
      <button class="icon-btn" data-action="theme" title="${S.prefs.theme === 'dark' ? t('top.themeLight') : t('top.themeDark')}">${I(S.prefs.theme === 'dark' ? 'sun' : 'moon', 18)}</button>
      <button class="icon-btn lang-btn" data-action="lang" title="${t('sheet.lang')}">${t('top.lang')}</button>
      <button class="btn btn-primary tb-new" data-action="new-open">${I('plus', 16)} ${t('top.new')}</button>`;

    const bn = (sec, icn, label) =>
      `<button class="bn-item ${UI.section === sec || (sec === 'today' && UI.section === 'archive') ? 'on' : ''}" data-action="nav" data-sec="${sec}">` +
      `${I(icn, 21)}<span>${esc(label)}</span></button>`;

    App.$('bottomnav').innerHTML =
      bn('today', 'zap', t('nav.today')) +
      bn('week', 'calendar', t('nav.week')) +
      bn('stats', 'chart', t('nav.stats')) +
      `<button class="bn-item" data-action="more-open">${I('more', 21)}<span>${t('nav.more')}</span></button>`;

    App.$('fab').innerHTML = I('plus', 24);
    App.buildToolbar();
  };

  App.buildToolbar = () => {
    const { I, t } = App;
    App.$('toolbar').innerHTML = `
      <div class="tb-row">
        <label class="search">
          ${I('search', 16)}
          <input id="searchInput" data-action="search" type="search" placeholder="${t('tb.search')}" autocomplete="off">
          <button class="s-clear" data-action="search-clear" hidden aria-label="${t('empty.clear')}">${I('x', 14)}</button>
        </label>
        <div class="sortwrap" title="${t('tb.sort')}">
          ${I('sort', 15)}
          <select id="sortSel" data-action="sort" aria-label="${t('tb.sort')}">
            ${['manual', 'name', 'streak', 'rate', 'new']
              .map((k) => `<option value="${k}">${t('tb.sort.' + k)}</option>`)
              .join('')}
          </select>
        </div>
        <button class="icon-btn tb-bulk" id="bulkBtn" data-action="bulk-toggle" aria-pressed="false" title="${t('tb.bulk')}">${I('checkSq', 18)}</button>
      </div>
      <div class="tb-row tb-chips hscroll" id="chipRow"></div>`;
  };

  App.syncToolbar = () => {
    const { S, UI, I, nf, t, esc, viewName, CONST } = App;
    const tb = App.$('toolbar');
    tb.hidden = UI.section === 'stats';
    if (tb.hidden) return;

    const inp = App.$('searchInput');
    if (inp && document.activeElement !== inp) inp.value = UI.query;
    const cl = tb.querySelector('.s-clear');
    if (cl) cl.hidden = !UI.query;
    const sel = App.$('sortSel');
    if (sel) sel.value = UI.sort;
    const bb = App.$('bulkBtn');
    bb.style.display = UI.section === 'today' || UI.section === 'archive' ? '' : 'none';
    bb.setAttribute('aria-pressed', UI.bulk);

    const base = App.filteredBase();
    const k = App.dkey(UI.date);
    const counts = {
      all: base.length,
      done: base.filter((h) => App.doneAt(h, k)).length,
      pending: base.filter((h) => App.isSched(h, UI.date) && !App.doneAt(h, k)).length,
    };

    let html = '';
    if (UI.section === 'today') {
      html +=
        ['all', 'pending', 'done']
          .map(
            (s) =>
              `<button class="chip ${UI.status === s ? 'on' : ''}" data-action="chip-status" data-v="${s}">${t('tb.' + s)} <span class="n">${nf(counts[s])}</span></button>`
          )
          .join('') + '<span class="chip-sep"></span>';
    }

    html += `<button class="chip ${UI.cat === 'all' ? 'on' : ''}" data-action="chip-cat" data-v="all">${t('tb.all')}</button>`;
    html += CONST.CATS.map(
      (c) =>
        `<button class="chip ${UI.cat === c.k ? 'on' : ''}" data-action="chip-cat" data-v="${c.k}"><span class="dot" style="background:${c.c}"></span>${t('cat.' + c.k)}</button>`
    ).join('');

    html += '<span class="chip-sep"></span>';
    html += S.views
      .map(
        (v) =>
          `<button class="chip chip-view ${UI.activeView === v.id ? 'on' : ''}" data-action="view-apply" data-id="${v.id}">${I('star', 12)} ${esc(viewName(v))}<span class="vx" data-action="view-del" data-id="${v.id}" role="button" aria-label="${t('view.del')}">${I('x', 11)}</span></button>`
      )
      .join('');
    html += `<button class="chip chip-save" data-action="view-save-open">${I('plus', 12)} ${t('tb.saveView')}</button>`;

    App.$('chipRow').innerHTML = html;
    App.renderBulkBar();
  };

  App.renderBulkBar = () => {
    const { UI, I, nf, t } = App;
    const bar = App.$('bulkBar');
    if (!UI.bulk || (UI.section !== 'today' && UI.section !== 'archive')) {
      bar.className = '';
      bar.innerHTML = '';
      return;
    }
    const vis = App.filteredHabits();
    const allSel = vis.length > 0 && vis.every((h) => UI.sel.has(h.id));
    bar.className = 'show';
    bar.innerHTML = `
      <button class="btn btn-sm btn-ghost" data-action="bulk-all">${I(allSel ? 'checkSq' : 'square', 15)} ${t('bulk.all')}</button>
      <span class="cnt">${t('bulk.selected', { n: nf(UI.sel.size) })}</span>
      ${UI.section === 'today' ? `<button class="btn btn-sm" data-action="bulk-done" ${UI.sel.size ? '' : 'disabled'}>${I('check', 14)} ${t('bulk.done')}</button>` : ''}
      ${
        UI.section === 'today'
          ? `<button class="btn btn-sm" data-action="bulk-archive" ${UI.sel.size ? '' : 'disabled'}>${I('archive', 14)} ${t('bulk.archive')}</button>`
          : `<button class="btn btn-sm" data-action="bulk-restore" ${UI.sel.size ? '' : 'disabled'}>${I('undo', 14)} ${t('bulk.restore')}</button>`
      }
      <button class="btn btn-sm btn-danger" data-action="bulk-delete" ${UI.sel.size ? '' : 'disabled'}>${I('trash', 14)} ${t('bulk.delete')}</button>
      <button class="btn btn-sm btn-ghost" data-action="bulk-exit">${I('x', 14)} ${t('bulk.exit')}</button>`;
  };
})(window.Tekrar);
