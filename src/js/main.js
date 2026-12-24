/* =========================================================
   Tekrar App Bootstrap
   ========================================================= */
(function (App) {
  'use strict';

  App.load();
  if (!['today', 'week', 'stats'].includes(App.S.prefs.lastTab)) {
    App.S.prefs.lastTab = 'today';
  }
  App.UI.section = App.S.prefs.lastTab;

  if (App.Wallpaper) App.Wallpaper.init();
  if (App.Settings) {
    App.Settings.bindEvents();
    App.Settings.applyThemePrefs();
  }

  App.bindEvents();
  App.buildChrome();
  App.refresh();

  if (App.Home) App.Home.init();
  if (App.Dropdown) App.Dropdown.init();

  const initEl = App.$('view-' + App.UI.section);
  if (initEl) initEl.classList.add('anim');

  requestAnimationFrame(() => {
    const sk = document.getElementById('bootSkeleton');
    if (sk) {
      sk.classList.add('done');
      setTimeout(() => sk.remove(), 340);
    }
  });
})(window.Tekrar);
