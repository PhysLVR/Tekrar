/* =========================================================
   Today View: Hero Progress Ring, Day Strip, Habit Cards
   (all SVG icons) & Insights Rail
   ========================================================= */
(function (App) {
  'use strict';

  const greet = () => {
    const h = App.todayD().getHours();
    if (h >= 5 && h < 12) return App.t('greet.morning');
    if (h >= 12 && h < 17) return App.t('greet.afternoon');
    if (h >= 17 && h < 21) return App.t('greet.evening');
    return App.t('greet.night');
  };

  App.renderHero = () => {
    const box = App.$('todayHero');
    if (App.UI.section === 'archive') {
      box.innerHTML = '';
      return;
    }

    const d = App.UI.date;
    const k = App.dkey(d);
    const isToday = k === App.dkey(App.todayD());
    const due = App.dueOn(d);
    const dn = due.filter((h) => App.doneAt(h, k)).length;
    const n = due.length;
    const p = n ? dn / n : 0;
    const off = (326.73 * (1 - p)).toFixed(1);
    const perfect = n > 0 && dn === n;
    const ps = App.perfectStreak();

    box.innerHTML = `
      <div class="hero panel">
        <div class="hero-txt">
          <div class="hero-greet">${isToday ? greet() : App.t('greet.past')} ${App.I('sparkles', 14)}</div>
          <h2 class="hero-date">${App.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          <div class="hero-meta">
            ${
              perfect
                ? `<span class="hchip accent">${App.I('sparkles', 13)} ${App.t('hero.allDone')}</span>`
                : n
                  ? `<span class="hchip accent">${App.I('target', 13)} ${App.t('hero.remaining', { n: App.nf(n - dn) })}</span>`
                  : `<span class="hchip">${App.t('hero.start')}</span>`
            }
            ${ps > 0 ? `<span class="hchip warm">${App.I('flame', 13)} ${App.t('hero.perfectStreak', { n: App.nf(ps) })}</span>` : ''}
          </div>
          ${
            perfect
              ? `<div class="perfect-banner">${App.LOGO_MARK(28)}<div><b>${App.t('hero.allDone')}</b><small>${App.t('hero.allDoneSub')}</small></div></div>`
              : ''
          }
        </div>
        <div class="hero-ring ${perfect ? 'pop' : ''}" role="img" aria-label="${App.t('hero.ring')} ${Math.round(p * 100)}%">
          <svg viewBox="0 0 120 120">
            <circle class="ring-bg" cx="60" cy="60" r="52"/>
            <circle class="ring-fg" cx="60" cy="60" r="52" stroke="url(#gRing)" style="--off:${off}" transform="rotate(-90 60 60)"/>
          </svg>
          <div class="ring-c">
            <b>${App.pct(Math.round(p * 100))}</b>
            <span>${App.t('hero.doneOf', { d: App.nf(dn), n: App.nf(n) })}</span>
          </div>
        </div>
      </div>`;
  };

  App.renderDayStrip = () => {
    const box = App.$('dayStrip');
    if (App.UI.section === 'archive') {
      box.innerHTML = '';
      return;
    }

    const tk = App.dkey(App.todayD());
    let html = '<div class="daystrip hscroll">';
    for (let i = 6; i >= 0; i--) {
      const d = App.addDays(App.UI.date, -i);
      const k = App.dkey(d);
      const r = App.dayRatio(d);
      const sel = k === App.dkey(App.UI.date);
      html +=
        `<button class="daychip ${sel ? 'sel' : ''} ${k === tk ? 'today' : ''}" data-action="day" data-k="${k}" title="${App.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}">` +
        `<span>${App.fmt(d, { weekday: 'narrow' })}</span>` +
        `<b>${App.fmt(d, { day: 'numeric' })}</b>` +
        `<i style="--p:${r == null ? 0 : Math.round(r * 100)}%"></i></button>`;
    }
    if (App.dkey(App.UI.date) !== tk) {
      html += `<button class="daychip jump" data-action="day-today">${App.I('undo', 14)} ${App.t('strip.today')}</button>`;
    }
    html += '</div>';
    box.innerHTML = html;
  };

  const habitCard = (h, i) => {
    const { UI, I, HI, nf, t, esc, catColor, unitLabel } = App;
    const k = App.dkey(UI.date);
    const done = App.doneAt(h, k);
    const sel = UI.bulk && UI.sel.has(h.id);
    const off = !App.isSched(h, UI.date);
    const st = App.streak(h);
    const flash = App.lastFx.id === h.id && Date.now() - App.lastFx.t < 700;
    const isTodayK = k === App.dkey(App.todayD());

    let control = '';
    if (h.archived) {
      control = `<button class="btn btn-sm rest-btn" data-action="restore" data-id="${h.id}" title="${t('card.restore')}">${I('undo', 15)}</button>`;
    } else if (h.type === 'count') {
      const v = Math.min(App.logVal(h, k), h.target);
      const offc = (125.66 * (1 - v / h.target)).toFixed(1);
      control = `
        <div class="stepper">
          <button class="st-btn" data-action="dec" data-id="${h.id}" ${v <= 0 ? 'disabled' : ''} aria-label="${t('a11y.dec')}">${I('minus', 14)}</button>
          <div class="st-ring ${done ? 'full' : ''}">
            <svg viewBox="0 0 46 46">
              <circle class="bgc" cx="23" cy="23" r="20"/>
              <circle class="fgc" cx="23" cy="23" r="20" style="--off:${offc}" transform="rotate(-90 23 23)"/>
            </svg>
            <b>${nf(v)}</b>
          </div>
          <button class="st-btn" data-action="inc" data-id="${h.id}" ${v >= h.target ? 'disabled' : ''} aria-label="${t('a11y.inc')}">${I('plus', 14)}</button>
        </div>`;
    } else {
      control = `<button class="check ${done ? 'on' : ''}" data-action="check" data-id="${h.id}" role="checkbox" aria-checked="${done}" aria-label="${t('a11y.check', { n: h.name })}">${I('check', 20)}</button>`;
    }

    const meta = [];
    if (st > 0) meta.push(`<span class="hm flame" title="${t('card.streak')}">${I('flame', 13)}${nf(st)}</span>`);
    meta.push(`<span class="hm cat"><span class="dot" style="background:${catColor(h.cat)}"></span>${t('cat.' + h.cat)}</span>`);
    if (h.type === 'count') meta.push(`<span class="hm">${nf(Math.min(App.logVal(h, k), h.target))}/${nf(h.target)} ${esc(unitLabel(h.unit))}</span>`);
    if (h.reminder && isTodayK && App.isSched(h, UI.date)) meta.push(`<span class="hm rem" title="${t('card.reminder')}">${I('clock', 12)}${nf(h.reminder)}</span>`);
    if (off && !h.archived) meta.push(`<span class="hm off">${t('card.off')}</span>`);
    if (h.archived) meta.push(`<span class="arch-badge">${t('dr.archived')}</span>`);

    return `
      <article class="hcard ${done && !h.archived ? 'done' : ''} ${sel ? 'sel' : ''} ${flash ? 'flash' : ''}" style="--hc:${h.color};--i:${Math.min(i, 12)}" data-id="${h.id}" role="listitem">
        <button class="grip" data-action="noop" data-drag="${h.id}" aria-label="${t('a11y.drag', { n: h.name })}" title="${t('a11y.drag', { n: h.name })}">${I('grip', 16)}</button>
        <button class="hmain" data-action="drawer-open" data-id="${h.id}" ${UI.bulk ? `aria-pressed="${sel}"` : ''}>
          <span class="htile">${HI(h.icon, 21)}</span>
          <span class="hinfo">
            <span class="hname">${esc(h.name)}</span>
            <span class="hmeta">${meta.join('')}</span>
          </span>
        </button>
        <span class="selbox">${I('check', 15)}</span>
        <button class="icon-btn hedit" data-action="edit-open" data-id="${h.id}" title="${t('card.edit')}">${I('edit', 16)}</button>
        ${control}
      </article>`;
  };

  App.renderList = () => {
    const { S, UI, I, LOGO_MARK, t } = App;
    const list = App.$('habitList');
    const arr = App.filteredHabits();
    const noDrag = UI.sort !== 'manual' || UI.bulk;
    list.className = 'hlist' + (UI.enter ? ' enter' : '') + (noDrag ? ' no-drag' : '') + (UI.bulk ? ' bulk' : '');

    if (!arr.length) {
      const anyInSection = S.habits.some((h) => (UI.section === 'archive' ? h.archived : !h.archived));
      const filtered = UI.query || UI.cat !== 'all' || (UI.section === 'today' && UI.status !== 'all');
      if (!anyInSection && !filtered) {
        list.innerHTML =
          UI.section === 'archive'
            ? `<div class="empty panel">${LOGO_MARK(48)}<h3>${t('empty.arch')}</h3><p>${t('empty.archSub')}</p></div>`
            : `<div class="empty panel">${LOGO_MARK(48)}<h3>${t('empty.title')}</h3><p>${t('empty.sub')}</p><button class="btn btn-primary" data-action="new-open">${I('plus', 16)} ${t('empty.cta')}</button></div>`;
      } else {
        list.innerHTML = `<div class="empty panel">${LOGO_MARK(44)}<h3>${t('empty.noMatch')}</h3><p>${t('empty.noMatchSub')}</p><button class="btn" data-action="search-clear-all">${I('x', 15)} ${t('empty.clear')}</button></div>`;
      }
    } else {
      list.innerHTML = arr.map((h, i) => habitCard(h, i)).join('');
    }
    UI.enter = false;
  };

  App.renderRail = () => {
    const rail = App.$('rail');
    if (App.UI.section !== 'today') {
      rail.innerHTML = '';
      return;
    }

    const { I, HI, nf, pct, t, esc, CONST, L } = App;
    const ws = App.startOfWeek(App.todayD());
    const tk = App.dkey(App.todayD());
    let weekDone = 0;
    let weekSch = 0;
    let bars = '';

    for (let i = 0; i < 7; i++) {
      const d = App.addDays(ws, i);
      const k = App.dkey(d);
      const r = App.dayRatio(d);
      const fut = k > tk;
      if (!fut && r != null) {
        const due = App.dueOn(d);
        weekSch += due.length;
        weekDone += due.filter((h) => App.doneAt(h, k)).length;
      }
      bars += `<div class="rw-col ${r ? '' : 'zero'} ${k === tk ? 'today' : ''}"><i style="--h:${fut ? 3 : Math.max(4, Math.round((r || 0) * 52))}px"></i><span>${App.fmt(d, { weekday: 'narrow' })}</span></div>`;
    }

    const wp = weekSch ? Math.round((weekDone / weekSch) * 100) : 0;
    const top = App.active()
      .map((h) => ({ h, s: App.streak(h) }))
      .sort((a, b) => b.s - a.s)[0];
    const rems = App.dueOn(App.todayD())
      .filter((h) => h.reminder)
      .sort((a, b) => a.reminder.localeCompare(b.reminder));
    const dayN = Math.floor((App.todayD() - new Date(App.todayD().getFullYear(), 0, 0)) / 864e5);
    const q = CONST.QUOTES[dayN % CONST.QUOTES.length][L()];

    rail.innerHTML = `
      <div class="panel">
        <div class="p-head">
          <h3>${t('week.rate')}</h3>
          <small style="margin-inline-start:auto;color:var(--accent-ink);font-weight:800">${pct(wp)}</small>
        </div>
        <div class="p-body"><div class="rail-week">${bars}</div></div>
      </div>
      <div class="panel">
        <div class="p-body">
          <div class="rail-big">
            <span class="fl">${I('flame', 20)}</span>
            <div><b>${nf(top ? top.s : 0)}</b><small>${t('stats.streak')}</small></div>
          </div>
          ${
            top && top.s > 0
              ? `<button class="rail-name" data-action="drawer-open" data-id="${top.h.id}"><span class="rail-icon" style="--hc:${top.h.color}">${HI(top.h.icon, 14)}</span>${esc(top.h.name)}</button>`
              : ''
          }
        </div>
      </div>
      <div class="panel">
        <div class="p-head"><h3>${t('dr.reminder')}</h3></div>
        <div class="p-body">
          ${
            rems.length
              ? rems
                  .map(
                    (h) =>
                      `<button class="rem-row" data-action="drawer-open" data-id="${h.id}">` +
                      `<span class="tm">${nf(h.reminder)}</span>` +
                      `<span class="nm"><span class="rail-icon" style="--hc:${h.color}">${HI(h.icon, 13)}</span>${esc(h.name)}</span>` +
                      `<span class="st ${App.doneAt(h, tk) ? 'ok' : ''}"></span>` +
                      `</button>`
                  )
                  .join('')
              : `<div class="rail-empty">${t('dr.none')}</div>`
          }
        </div>
      </div>
      <div class="panel rail-quote">
        <div class="p-body">
          <p>«${esc(q.t)}»</p>
          <small>— ${esc(q.a)}</small>
        </div>
      </div>`;
  };
})(window.Tekrar);
