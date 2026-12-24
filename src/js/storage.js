/* =========================================================
   Storage, Seed Data (SVG icons), Import/Export & Migration
   ========================================================= */
(function (App) {
  'use strict';

  let saveTimer = null;
  let storageWarned = false;

  App.buildEmptyState = () => ({
    habits: [],
    logs: {},
    views: [],
    prefs: {
      preset: 'academic',
      themeMode: 'dark',
      theme: 'dark',
      wallpaper: 'none',
      wallOpacity: 0.45,
      wallBlur: 0,
      fs: 'medium',
      density: 'comfortable',
      motion: 'full',
      sound: true,
      lang: 'fa',
      lastTab: 'today',
    },
  });

  // Backwards-compatible alias (returns clean empty state — no fake demo data)
  App.buildSeed = App.buildEmptyState;

  const normalizeHabits = (habits) => {
    habits.forEach((h) => {
      h.icon = App.resolveIconKey(h.icon);
    });
  };

  App.load = () => {
    try {
      const raw =
        localStorage.getItem(App.CONST.STORAGE_KEY) ||
        localStorage.getItem(App.CONST.LEGACY_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && Array.isArray(p.habits) && p.logs) {
          normalizeHabits(p.habits);
          App.S = p;
          App.S.views = p.views || [];
          App.S.prefs = { preset: 'academic', themeMode: 'dark', theme: 'dark', wallpaper: 'none', wallOpacity: 0.45, wallBlur: 0, fs: 'medium', density: 'comfortable', motion: 'full', sound: true, lang: 'fa', lastTab: 'today', ...(p.prefs || {}) };
          App.save();
          return;
        }
      }
    } catch (e) {}
    App.S = App.buildEmptyState();
    App.save();
  };

  App.save = () => {
    App.cache = {};
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(App.CONST.STORAGE_KEY, JSON.stringify(App.S));
      } catch (e) {
        if (!storageWarned) {
          storageWarned = true;
          App.toast(App.t('toast.storage'), 'warn');
        }
      }
    }, 120);
  };

  App.doExport = () => {
    const data = {
      app: 'tekrar',
      version: 2,
      exportedAt: new Date().toISOString(),
      habits: App.S.habits,
      logs: App.S.logs,
      views: App.S.views,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tekrar-backup-' + App.dkey(App.todayD()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    App.toast(App.t('toast.exported'), 'ok');
  };

  App.sanitizeImport = (raw) => {
    if (!raw || !Array.isArray(raw.habits) || typeof raw.logs !== 'object') return null;
    const seen = new Set();
    let entryCount = 0;

    const habits = raw.habits.slice(0, 200).map((r, i) => {
      const id = typeof r.id === 'string' && r.id && !seen.has(r.id) ? r.id : App.uid();
      seen.add(id);
      const days =
        r.days === 'daily'
          ? 'daily'
          : Array.isArray(r.days)
            ? [...new Set(r.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))]
            : 'daily';
      const type = r.type === 'count' ? 'count' : 'bool';
      const fallback = App.t('card.defaultName');

      return {
        id,
        name: String(r.name || fallback).trim().slice(0, 60) || fallback,
        icon: App.resolveIconKey(r.icon),
        color: App.CONST.PAL.includes(r.color) ? r.color : App.CONST.PAL[0],
        cat: App.CONST.CATS.some((c) => c.k === r.cat) ? r.cat : 'life',
        type,
        target: type === 'count' ? App.clamp(parseInt(r.target, 10) || 1, 1, 99) : 1,
        unit: String(r.unit || '').slice(0, 12),
        days: Array.isArray(days) && days.length ? days : 'daily',
        reminder: /^\d{2}:\d{2}$/.test(r.reminder || '') ? r.reminder : '',
        note: String(r.note || '').slice(0, 300),
        archived: !!r.archived,
        createdAt: /^\d{4}-\d{2}-\d{2}$/.test(r.createdAt || '')
          ? r.createdAt
          : App.dkey(App.addDays(App.todayD(), -30)),
        order: Number.isFinite(r.order) ? r.order : i,
      };
    });

    const logs = {};
    habits.forEach((h) => {
      logs[h.id] = {};
      const src = raw.logs[h.id];
      if (src && typeof src === 'object') {
        for (const k in src) {
          if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
            const v = App.clamp(parseInt(src[k], 10) || 0, 0, 999);
            if (v > 0) {
              logs[h.id][k] = h.type === 'bool' ? 1 : v;
              entryCount++;
            }
          }
        }
      }
    });

    const views = Array.isArray(raw.views)
      ? raw.views
          .slice(0, 20)
          .filter((v) => v && typeof v.name === 'string')
          .map((v) => ({
            id: App.uid(),
            name: v.name.slice(0, 24),
            cat: App.CONST.CATS.some((c) => c.k === v.cat) ? v.cat : 'all',
            status: ['all', 'pending', 'done'].includes(v.status) ? v.status : 'all',
            sort: ['manual', 'name', 'streak', 'rate', 'new'].includes(v.sort) ? v.sort : 'manual',
            query: String(v.query || '').slice(0, 40),
          }))
      : [];

    return { habits, logs, views, entryCount };
  };

  App.onImportFile = (input) => {
    const f = input.files && input.files[0];
    input.value = '';
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed = null;
      try { parsed = App.sanitizeImport(JSON.parse(reader.result)); } catch (e) {}
      if (!parsed || !parsed.habits.length) {
        App.toast(App.t('toast.importErr'), 'danger');
        return;
      }
      App.openConfirm(
        App.t('confirm.importTitle'),
        App.esc(App.t('confirm.importBody', {
          f: f.name, h: App.nf(parsed.habits.length), l: App.nf(parsed.entryCount),
        })),
        () => {
          App.S.habits = parsed.habits;
          App.S.logs = parsed.logs;
          App.S.views = parsed.views;
          App.UI.date = App.todayD();
          App.UI.weekOffset = 0;
          App.UI.query = '';
          App.UI.status = 'all';
          App.UI.cat = 'all';
          App.UI.sel.clear();
          App.UI.bulk = false;
          App.nav('today');
          App.toast(
            App.t('toast.imported', { h: App.nf(parsed.habits.length), l: App.nf(parsed.entryCount) }),
            'ok'
          );
        }
      );
    };
    reader.onerror = () => App.toast(App.t('toast.importErr'), 'danger');
    reader.readAsText(f);
  };
})(window.Tekrar);
