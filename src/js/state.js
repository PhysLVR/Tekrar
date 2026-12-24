/* =========================================================
   State & Derived Selectors (streaks, rates, perfect days)
   ========================================================= */
(function (App) {
  'use strict';

  App.S = null;
  App.UI = {
    section: 'today',
    date: App.todayD(),
    weekOffset: 0,
    query: '',
    status: 'all',
    cat: 'all',
    sort: 'manual',
    bulk: false,
    sel: new Set(),
    activeView: null,
    drawerId: null,
    enter: true,
  };

  App.cache = {};
  App.lastFx = { id: null, t: 0 };
  App.lastToday = App.dkey(App.todayD());
  App.suppressClick = 0;
  App.openerStack = {};
  App.modalState = { kind: null, editId: null, form: null, pendingConfirm: null };

  App.byId = (id) => App.S.habits.find((h) => h.id === id);
  App.active = () => App.S.habits.filter((h) => !h.archived);
  App.isSched = (h, d) => h.days === 'daily' || h.days.includes(d.getDay());
  App.logVal = (h, k) => (App.S.logs[h.id] && App.S.logs[h.id][k]) || 0;
  App.doneAt = (h, k) =>
    h.type === 'count' ? App.logVal(h, k) >= h.target : App.logVal(h, k) >= 1;

  App.schedLabel = (h) =>
    h.days === 'daily'
      ? App.t('dr.daily')
      : App.CONST.DAY_ORDER
          .filter((d) => h.days.includes(d))
          .map((d) => App.fmt(new Date(2024, 0, 6 + ((d + 1) % 7)), { weekday: 'long' }))
          .join(App.t('list.sep'));

  App.streak = (h) => {
    const key = 's' + h.id;
    if (App.cache[key] != null) return App.cache[key];
    let s = 0;
    let d = App.todayD();
    const tk = App.dkey(d);
    for (let i = 0; i < 420; i++) {
      const k = App.dkey(d);
      if (k < h.createdAt) break;
      if (App.isSched(h, d)) {
        if (App.doneAt(h, k)) s++;
        else if (k !== tk) break;
      }
      d = App.addDays(d, -1);
    }
    return (App.cache[key] = s);
  };

  App.bestStreak = (h) => {
    const key = 'b' + h.id;
    if (App.cache[key] != null) return App.cache[key];
    let best = 0;
    let cur = 0;
    let d = App.fromKey(h.createdAt);
    const tk = App.dkey(App.todayD());
    let guard = 0;
    while (App.dkey(d) <= tk && guard++ < 800) {
      const k = App.dkey(d);
      if (App.isSched(h, d)) {
        if (App.doneAt(h, k)) {
          cur++;
          if (cur > best) best = cur;
        } else if (k !== tk) {
          cur = 0;
        }
      }
      d = App.addDays(d, 1);
    }
    return (App.cache[key] = Math.max(best, App.streak(h)));
  };

  App.rate30 = (h) => {
    const key = 'r' + h.id;
    if (App.cache[key] != null) return App.cache[key];
    let sch = 0;
    let dn = 0;
    for (let i = 0; i < 30; i++) {
      const d = App.addDays(App.todayD(), -i);
      const k = App.dkey(d);
      if (k < h.createdAt) break;
      if (App.isSched(h, d)) {
        sch++;
        if (App.doneAt(h, k)) dn++;
      }
    }
    return (App.cache[key] = sch ? Math.round((dn / sch) * 100) : 0);
  };

  App.totalDone = (h) => {
    let n = 0;
    const lg = App.S.logs[h.id] || {};
    for (const k in lg) {
      if (h.type === 'count' ? lg[k] >= h.target : lg[k] >= 1) n++;
    }
    return n;
  };

  App.dueOn = (d) => {
    const k = App.dkey(d);
    return App.active().filter((h) => h.createdAt <= k && App.isSched(h, d));
  };

  App.isPerfect = (d) => {
    const due = App.dueOn(d);
    return due.length > 0 && due.every((h) => App.doneAt(h, App.dkey(d)));
  };

  App.perfectStreak = () => {
    let s = 0;
    let d = App.todayD();
    if (!App.isPerfect(d)) d = App.addDays(d, -1);
    while (App.isPerfect(d) && s < 420) {
      s++;
      d = App.addDays(d, -1);
    }
    return s;
  };

  App.perfect90 = () => {
    let n = 0;
    for (let i = 0; i < 90; i++) {
      if (App.isPerfect(App.addDays(App.todayD(), -i))) n++;
    }
    return n;
  };

  App.dayRatio = (d) => {
    const due = App.dueOn(d);
    if (!due.length) return null;
    return due.filter((h) => App.doneAt(h, App.dkey(d))).length / due.length;
  };

  App.filteredBase = () => {
    let arr = App.S.habits.filter((h) =>
      App.UI.section === 'archive' ? h.archived : !h.archived
    );
    if (App.UI.cat !== 'all') arr = arr.filter((h) => h.cat === App.UI.cat);
    const q = App.UI.query.trim().toLowerCase();
    if (q) {
      arr = arr.filter((h) =>
        (h.name + ' ' + (h.note || '') + ' ' + App.unitLabel(h.unit) + ' ' + App.t('cat.' + h.cat))
          .toLowerCase()
          .includes(q)
      );
    }
    return arr;
  };

  App.filteredHabits = () => {
    const arr = App.filteredBase();
    const out =
      App.UI.section === 'today' && App.UI.status !== 'all'
        ? arr.filter((h) => {
            const k = App.dkey(App.UI.date);
            return App.UI.status === 'done'
              ? App.doneAt(h, k)
              : App.isSched(h, App.UI.date) && !App.doneAt(h, k);
          })
        : arr.slice();

    const cmp = {
      manual: (a, b) => a.order - b.order,
      name: (a, b) => a.name.localeCompare(b.name, App.L() === 'fa' ? 'fa' : 'en'),
      streak: (a, b) => App.streak(b) - App.streak(a),
      rate: (a, b) => App.rate30(b) - App.rate30(a),
      new: (a, b) => b.createdAt.localeCompare(a.createdAt),
    };
    return out.sort(cmp[App.UI.sort] || cmp.manual);
  };
})(window.Tekrar);
