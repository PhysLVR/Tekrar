/* =========================================================
   Delegated DOM, Form, Keyboard & Visibility Event Listeners
   ========================================================= */
(function (App) {
  'use strict';

  App.bindEvents = () => {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      const a = el.dataset.action;
      const id = el.dataset.id;
      const v = el.dataset.v;
      const k = el.dataset.k;
      const { UI, S, t, nf } = App;

      if (a === 'drawer-open' && Date.now() < App.suppressClick) return;

      switch (a) {
        case 'noop': break;
        case 'nav': App.closeSheet(); App.nav(el.dataset.sec); break;
        case 'more-open': App.openSheet(); break;
        case 'sheet-close':
        case 'scrim-sheet': App.closeSheet(); break;
        case 'scrim-drawer':
        case 'drawer-close': App.closeDrawer(); break;
        case 'scrim-modal':
        case 'modal-close': App.closeModal(); break;
        case 'new-open': App.closeSheet(); App.openHabitForm(null); break;
        case 'edit-open': App.openHabitForm(id); break;
        case 'drawer-open':
          if (UI.bulk && (UI.section === 'today' || UI.section === 'archive')) {
            UI.sel.has(id) ? UI.sel.delete(id) : UI.sel.add(id);
            App.renderList();
            App.renderBulkBar();
          } else {
            App.openDrawer(id);
          }
          break;
        case 'check': App.toggleCheck(id, App.dkey(UI.date), el); break;
        case 'inc': App.stepCount(id, 1, el); break;
        case 'dec': App.stepCount(id, -1, el); break;
        case 'cell':
        case 'hist-toggle': App.toggleCheck(id, k, el); break;
        case 'day': UI.date = App.fromKey(k); App.refresh(); break;
        case 'day-today': UI.date = App.todayD(); App.refresh(); break;
        case 'week-prev': UI.weekOffset = Math.max(-52, UI.weekOffset - 1); App.refresh(); break;
        case 'week-next': UI.weekOffset = Math.min(0, UI.weekOffset + 1); App.refresh(); break;
        case 'week-now': UI.weekOffset = 0; App.refresh(); break;
        case 'heat-jump': UI.date = App.fromKey(k); App.nav('today'); break;
        case 'bulk-toggle': UI.bulk = !UI.bulk; UI.sel.clear(); App.syncToolbar(); App.renderList(); break;
        case 'bulk-exit': UI.bulk = false; UI.sel.clear(); App.syncToolbar(); App.renderList(); break;
        case 'bulk-all': {
          const vis = App.filteredHabits();
          const all = vis.length && vis.every((h) => UI.sel.has(h.id));
          vis.forEach((h) => (all ? UI.sel.delete(h.id) : UI.sel.add(h.id)));
          App.renderList();
          App.renderBulkBar();
          break;
        }
        case 'bulk-done': {
          if (!UI.sel.size) break;
          const snap = App.snapData();
          const kk = App.dkey(UI.date);
          const wasPerfect = App.isPerfect(App.todayD());
          let n = 0;
          UI.sel.forEach((i) => {
            const h = App.byId(i);
            if (h && !App.doneAt(h, kk)) {
              App.setLog(h, kk, h.type === 'count' ? h.target : 1);
              n++;
            }
          });
          UI.bulk = false;
          UI.sel.clear();
          App.refresh();
          App.celebrateIfPerfect(kk, wasPerfect);
          App.toast(
            t('toast.bulkDone', { n: nf(n) }),
            'ok',
            () => { App.restoreSnap(snap); App.toast(t('toast.undone'), 'ok'); },
            6500
          );
          break;
        }
        case 'bulk-archive':
          if (UI.sel.size) { const ids = [...UI.sel]; UI.bulk = false; App.archiveHabits(ids, true); }
          break;
        case 'bulk-restore':
          if (UI.sel.size) { const ids = [...UI.sel]; UI.bulk = false; App.archiveHabits(ids, false); }
          break;
        case 'bulk-delete':
          if (UI.sel.size) { const ids = [...UI.sel]; UI.bulk = false; App.deleteHabits(ids); }
          break;
        case 'restore': App.archiveHabits([id], false); break;
        case 'chip-status': UI.status = v; UI.activeView = null; App.syncToolbar(); App.renderList(); break;
        case 'chip-cat':
          UI.cat = v; UI.activeView = null; App.syncToolbar(); App.renderList();
          if (UI.section === 'week') App.renderWeek();
          break;
        case 'cat-jump': UI.cat = v; UI.activeView = null; App.nav('today'); break;
        case 'search-clear':
          UI.query = ''; App.syncToolbar(); App.renderList();
          if (UI.section === 'week') App.renderWeek();
          { const i = App.$('searchInput'); if (i) i.focus(); }
          break;
        case 'search-clear-all':
          UI.query = ''; UI.status = 'all'; UI.cat = 'all'; UI.activeView = null;
          App.syncToolbar(); App.renderList();
          break;
        case 'view-apply': {
          const vw = S.views.find((x) => x.id === id);
          if (!vw) break;
          UI.query = vw.query; UI.status = vw.status; UI.cat = vw.cat; UI.sort = vw.sort; UI.activeView = vw.id;
          App.closeSheet(); App.nav('today');
          App.toast(t('view.applied', { n: App.viewName(vw) }), 'info');
          break;
        }
        case 'view-del': {
          e.stopPropagation();
          const i = S.views.findIndex((x) => x.id === id);
          if (i < 0) break;
          const snap = App.clone(S.views);
          S.views.splice(i, 1);
          if (UI.activeView === id) UI.activeView = null;
          App.refresh();
          App.toast(t('view.deleted'), 'info', () => {
            S.views = snap;
            App.refresh();
            App.toast(t('toast.undone'), 'ok');
          });
          break;
        }
        case 'view-save-open': App.closeSheet(); App.openViewSave(); break;
        case 'icon-pick':
          App.modalState.form.icon = v;
          document.querySelectorAll('.ig-btn').forEach((b) => b.classList.toggle('sel', b.dataset.v === v));
          break;
        case 'color-pick':
          App.modalState.form.color = v;
          document.querySelectorAll('.cl-btn').forEach((b) => b.classList.toggle('sel', b.dataset.v === v));
          break;
        case 'type-pick':
          App.modalState.form.type = v;
          document.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('sel', b.dataset.v === v));
          App.$('rowTarget').hidden = v !== 'count';
          break;
        case 'sched-day': {
          const d = +v;
          const days = App.modalState.form.days;
          days.has(d) ? days.delete(d) : days.add(d);
          el.classList.toggle('sel');
          break;
        }
        case 'drawer-edit': App.openHabitForm(id); break;
        case 'drawer-dup': {
          const h = App.byId(id);
          if (!h) break;
          const maxO = S.habits.reduce((m, x) => Math.max(m, x.order), -1);
          const nh = {
            ...App.clone(h),
            id: App.uid(),
            name: h.name + t('copy.suffix'),
            createdAt: App.dkey(App.todayD()),
            order: maxO + 1,
            archived: false,
          };
          S.habits.push(nh);
          S.logs[nh.id] = {};
          App.refresh();
          App.toast(t('toast.dup'), 'ok');
          break;
        }
        case 'drawer-archive': {
          const h = App.byId(id);
          if (h) App.archiveHabits([id], !h.archived);
          break;
        }
        case 'drawer-delete': App.deleteHabits([id]); break;
        case 'theme': S.prefs.theme = S.prefs.theme === 'dark' ? 'light' : 'dark'; S.prefs.themeMode = S.prefs.theme; if (S.prefs.preset === 'cosmic') S.prefs.preset = 'academic'; App.refresh(); break;
        case 'sound': S.prefs.sound = !S.prefs.sound; App.refresh(); if (S.prefs.sound) App.snd.check(); break;
        case 'lang': S.prefs.lang = App.L() === 'fa' ? 'en' : 'fa'; App.closeModal(); App.refresh(); break;
        case 'export': App.closeSheet(); App.doExport(); break;
        case 'import-open': App.closeSheet(); App.$('fileInput').click(); break;
        case 'reset-open':
          App.closeSheet();
          App.openConfirm(t('confirm.resetTitle'), App.esc(t('confirm.resetBody')), () => {
            const prefs = App.clone(S.prefs);
            App.S = App.buildEmptyState();
            App.S.prefs = prefs;
            UI.date = App.todayD(); UI.weekOffset = 0; UI.query = ''; UI.status = 'all'; UI.cat = 'all';
            UI.sel.clear(); UI.bulk = false; UI.activeView = null;
            App.closeDrawer(); App.nav('today');
            App.toast(t('toast.reset'), 'ok');
          });
          break;
        case 'confirm-ok': {
          const fn = App.modalState.pendingConfirm;
          App.closeModal();
          if (fn) fn();
          break;
        }
        case 'confirm-cancel': App.closeModal(); break;
        case 'shortcuts-open': App.closeSheet(); App.openShortcuts(); break;
        case 'toast-undo': {
          const tid = +el.dataset.tid;
          const rec = App.TOASTS.find((r) => r.id === tid);
          if (rec && rec.fn) {
            const fn = rec.fn;
            App.dismissToast(tid);
            fn();
          }
          break;
        }
        case 'toast-close': App.dismissToast(+el.dataset.tid); break;
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target.dataset.action === 'search') {
        App.UI.query = e.target.value;
        App.UI.activeView = null;
        const cl = document.querySelector('#toolbar .s-clear');
        if (cl) cl.hidden = !App.UI.query;
        App.renderList();
        if (App.UI.section === 'week') App.renderWeek();
      }
    });

    document.addEventListener('change', (e) => {
      const a = e.target.dataset.action;
      if (a === 'sort') {
        App.UI.sort = e.target.value;
        App.UI.activeView = null;
        App.renderList();
        if (App.UI.section === 'week') App.renderWeek();
        App.syncToolbar();
      } else if (a === 'sched-all') {
        App.modalState.form.daily = e.target.checked;
        App.$('schedChips').classList.toggle('disabled', App.modalState.form.daily);
      } else if (a === 'import-file') {
        App.onImportFile(e.target);
      }
    });

    document.addEventListener('submit', (e) => {
      e.preventDefault();
      if (e.target.id === 'habitForm') {
        App.saveHabit();
      } else if (e.target.id === 'viewForm') {
        const name = App.$('vName').value.trim();
        if (!name) { App.$('vName').focus(); return; }
        App.S.views.push({
          id: App.uid(),
          name: name.slice(0, 24),
          cat: App.UI.cat,
          status: App.UI.status,
          sort: App.UI.sort,
          query: App.UI.query,
        });
        App.closeModal();
        App.refresh();
        App.toast(App.t('view.saved'), 'ok');
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (App.S && App.S.prefs.sound) App.ac();
      App.onDragStart(e);
    });

    document.addEventListener('keydown', (e) => {
      const modalOpen = App.$('modalOv').classList.contains('open');
      const sheetOpen = App.$('sheetOv').classList.contains('open');
      const drawerOpen = !!App.UI.drawerId;

      if (e.key === 'Escape') {
        if (modalOpen) App.closeModal();
        else if (sheetOpen) App.closeSheet();
        else if (drawerOpen) App.closeDrawer();
        else if (App.UI.bulk) { App.UI.bulk = false; App.UI.sel.clear(); App.syncToolbar(); App.renderList(); }
        return;
      }

      if (e.key === 'Tab' && (modalOpen || sheetOpen || drawerOpen)) {
        const panel = modalOpen ? App.$('modalPanel') : sheetOpen ? App.$('sheetBody') : App.$('drawerBody');
        const foc = [...panel.querySelectorAll('button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]
          .filter((x) => !x.disabled && x.offsetParent !== null);
        if (!foc.length) return;
        const first = foc[0];
        const last = foc[foc.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }

      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || modalOpen) return;

      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); App.openHabitForm(null); }
      else if (e.key === '/') {
        e.preventDefault();
        if (App.UI.section === 'stats') App.nav('today');
        const i = App.$('searchInput');
        if (i) { i.focus(); i.select(); }
      }
      else if (e.key === 't' || e.key === 'T') {
        App.S.prefs.theme = App.S.prefs.theme === 'dark' ? 'light' : 'dark';
        App.refresh();
      }
      else if (e.key === 'm' || e.key === 'M') {
        App.S.prefs.sound = !App.S.prefs.sound;
        App.refresh();
        if (App.S.prefs.sound) App.snd.check();
      }
      else if (e.key === '1') App.nav('today');
      else if (e.key === '2') App.nav('week');
      else if (e.key === '3') App.nav('stats');
      else if (e.key === '?') App.openShortcuts();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      const tk = App.dkey(App.todayD());
      if (tk !== App.lastToday) {
        if (App.dkey(App.UI.date) === App.lastToday) App.UI.date = App.todayD();
        App.lastToday = tk;
        App.refresh();
      }
    });
  };
})(window.Tekrar);
