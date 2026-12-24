/* =========================================================
   State Mutations, Navigation, Refresh & Drag Reorder
   ========================================================= */
(function (App) {
  'use strict';

  App.snapData = () => ({ habits: App.clone(App.S.habits), logs: App.clone(App.S.logs) });

  App.restoreSnap = (s) => {
    App.S.habits = s.habits;
    App.S.logs = s.logs;
    App.refresh();
  };

  App.setLog = (h, k, v) => {
    if (!App.S.logs[h.id]) App.S.logs[h.id] = {};
    if (v <= 0) delete App.S.logs[h.id][k];
    else App.S.logs[h.id][k] = v;
  };

  const celebrateIfPerfect = (k, wasPerfect) => {
    if (k !== App.dkey(App.todayD()) || wasPerfect) return;
    if (App.isPerfect(App.todayD())) {
      const ring = document.querySelector('.hero-ring');
      const r = ring
        ? ring.getBoundingClientRect()
        : { left: innerWidth / 2, top: 120, width: 0, height: 0 };
      App.confetti(r.left + r.width / 2, r.top + r.height / 2);
      App.snd.perfect();
      App.toast(App.t('toast.perfect'), 'info');
    }
  };

  App.celebrateIfPerfect = celebrateIfPerfect;

  App.toggleCheck = (id, k, btn) => {
    const h = App.byId(id);
    if (!h || k > App.dkey(App.todayD())) return;
    const wasPerfect = App.isPerfect(App.todayD());
    const was = App.doneAt(h, k);
    if (h.type === 'count') App.setLog(h, k, was ? 0 : h.target);
    else App.setLog(h, k, was ? 0 : 1);

    if (!was) {
      App.lastFx = { id, t: Date.now() };
      if (btn) {
        const r = btn.getBoundingClientRect();
        App.burst(r.left + r.width / 2, r.top + r.height / 2, h.color);
      }
      App.snd.check();
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    } else {
      App.snd.uncheck();
    }

    App.refresh();
    celebrateIfPerfect(k, wasPerfect);
  };

  App.stepCount = (id, delta, btn) => {
    const h = App.byId(id);
    if (!h) return;
    const k = App.dkey(App.UI.date);
    if (k > App.dkey(App.todayD())) return;
    const wasPerfect = App.isPerfect(App.todayD());
    const was = App.doneAt(h, k);
    const v = App.clamp(App.logVal(h, k) + delta, 0, h.target);
    App.setLog(h, k, v);
    const now = App.doneAt(h, k);

    if (now && !was) {
      App.lastFx = { id, t: Date.now() };
      if (btn) {
        const r = btn.getBoundingClientRect();
        App.burst(r.left + r.width / 2, r.top + r.height / 2, h.color, 11);
      }
      App.snd.check();
    } else if (delta > 0) {
      if (App.S.prefs.sound) App.tone(440 + v * 30, 0, 0.09, 'sine', 0.05);
    } else {
      App.snd.uncheck();
    }

    App.refresh();
    celebrateIfPerfect(k, wasPerfect);
  };

  App.deleteHabits = (ids) => {
    const snap = App.snapData();
    const names = ids.map((i) => App.byId(i)).filter(Boolean).map((h) => h.name);
    App.S.habits = App.S.habits.filter((h) => !ids.includes(h.id));
    ids.forEach((i) => delete App.S.logs[i]);
    if (App.UI.drawerId && ids.includes(App.UI.drawerId)) App.closeDrawer();
    App.UI.sel.clear();
    App.refresh();

    const msg =
      ids.length === 1
        ? App.t('toast.deleted', { n: names[0] || '' })
        : App.t('toast.bulkDeleted', { n: App.nf(ids.length) });
    App.toast(
      msg,
      'danger',
      () => { App.restoreSnap(snap); App.toast(App.t('toast.undone'), 'ok'); },
      6500
    );
  };

  App.archiveHabits = (ids, flag) => {
    const snap = App.snapData();
    ids.forEach((i) => {
      const h = App.byId(i);
      if (h) h.archived = flag;
    });
    App.UI.sel.clear();
    App.refresh();

    const name = ids.length === 1 && App.byId(ids[0]) ? App.byId(ids[0]).name : '';
    const msg =
      ids.length === 1
        ? flag ? App.t('toast.archived', { n: name }) : App.t('toast.unarchived', { n: name })
        : flag ? App.t('toast.bulkArchived', { n: App.nf(ids.length) }) : App.t('toast.bulkRestored', { n: App.nf(ids.length) });

    App.toast(
      msg,
      'info',
      () => { App.restoreSnap(snap); App.toast(App.t('toast.undone'), 'ok'); },
      6500
    );
  };

  App.nav = (sec) => {
    App.UI.section = sec;
    App.UI.enter = true;
    App.UI.bulk = false;
    App.UI.sel.clear();
    App.S.prefs.lastTab = sec === 'archive' ? 'today' : sec;
    App.save();
    App.refresh();
    const appShell = document.getElementById('app-shell');
    const appTop = appShell ? appShell.offsetTop : 0;
    if (Math.abs(window.scrollY - appTop) > 40) {
      window.scrollTo({ top: appTop, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
    }
    const el = App.$('view-' + (sec === 'archive' ? 'today' : sec));
    el.classList.remove('anim');
    void el.offsetWidth;
    el.classList.add('anim');
  };

  App.refresh = () => {
    App.save();
    App.buildChrome();
    App.syncToolbar();

    const { section } = App.UI;
    App.$('view-today').hidden = !(section === 'today' || section === 'archive');
    App.$('view-week').hidden = section !== 'week';
    App.$('view-stats').hidden = section !== 'stats';

    if (section === 'today' || section === 'archive') {
      App.renderHero();
      App.renderDayStrip();
      App.renderList();
      App.renderRail();
    } else if (section === 'week') {
      App.renderWeek();
    } else {
      App.renderStats();
    }

    if (App.UI.drawerId) App.renderDrawer();
    if (App.$('sheetOv').classList.contains('open')) App.buildSheet();
    if (App.Home && typeof App.Home.render === 'function') App.Home.render();
  };

  /* ---- Pointer Drag Reorder ---- */
  let drag = null;

  const flip = (list, mutate) => {
    const cards = [...list.querySelectorAll('.hcard')];
    const first = new Map(cards.map((c) => [c, c.getBoundingClientRect().top]));
    mutate();
    cards.forEach((c) => {
      const d = first.get(c) - c.getBoundingClientRect().top;
      if (Math.abs(d) > 1) {
        c.style.transition = 'none';
        c.style.transform = `translateY(${d}px)`;
        requestAnimationFrame(() => {
          c.style.transition = 'transform .18s ease';
          c.style.transform = '';
          setTimeout(() => { c.style.transition = ''; }, 200);
        });
      }
    });
  };

  const onDragMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.active = true;
      document.documentElement.classList.add('dragging');
      const g = drag.card.cloneNode(true);
      g.classList.add('drag-ghost');
      g.classList.remove('flash');
      g.style.width = drag.rect.width + 'px';
      g.style.left = drag.rect.left + 'px';
      g.style.top = drag.rect.top + 'px';
      App.$('fx').appendChild(g);
      drag.ghost = g;
      drag.card.classList.add('drag-src');
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (err) {}
    }

    drag.ghost.style.transform = `translate(${dx}px,${dy}px) scale(1.015)`;
    if (e.clientY < 100) window.scrollBy(0, -10);
    else if (e.clientY > innerHeight - 130) window.scrollBy(0, 10);

    const under = document.elementFromPoint(e.clientX, e.clientY);
    const over = under && under.closest ? under.closest('.hcard') : null;
    if (over && over !== drag.card && drag.list.contains(over)) {
      const r = over.getBoundingClientRect();
      const before = e.clientY < r.top + r.height / 2;
      flip(drag.list, () => {
        drag.list.insertBefore(drag.card, before ? over : over.nextSibling);
      });
    }
  };

  const onDragEnd = () => {
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragEnd);
    window.removeEventListener('pointercancel', onDragEnd);
    if (!drag) return;
    const wasActive = drag.active;
    if (drag.ghost) drag.ghost.remove();
    drag.card.classList.remove('drag-src');
    document.documentElement.classList.remove('dragging');
    if (wasActive) {
      App.suppressClick = Date.now() + 350;
      const ids = [...drag.list.querySelectorAll('.hcard')].map((c) => c.dataset.id);
      const manual = [...App.S.habits].sort((a, b) => a.order - b.order);
      const vis = new Set(ids);
      let k = 0;
      const out = manual.map((h) => (vis.has(h.id) ? App.byId(ids[k++]) : h));
      out.forEach((h, i) => (h.order = i));
    }
    drag = null;
    if (wasActive) App.refresh();
  };

  App.onDragStart = (e) => {
    const handle = e.target.closest('[data-drag]');
    if (!handle) return;
    const { UI } = App;
    if (UI.sort !== 'manual' || UI.bulk || (UI.section !== 'today' && UI.section !== 'archive')) return;
    const card = handle.closest('.hcard');
    const list = App.$('habitList');
    if (!card || !list) return;
    e.preventDefault();
    try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    drag = {
      id: handle.dataset.drag,
      card,
      list,
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      ghost: null,
      rect: card.getBoundingClientRect(),
    };
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd);
    window.addEventListener('pointercancel', onDragEnd);
  };
})(window.Tekrar);
