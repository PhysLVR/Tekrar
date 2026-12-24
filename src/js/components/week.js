/* =========================================================
   Weekly Matrix View
   ========================================================= */
(function (App) {
  'use strict';

  App.renderWeek = () => {
    const { S, UI, I, HI, nf, pct, fmt, t, esc, L } = App;
    const wrap = App.$('weekWrap');
    const ws = App.startOfWeek(App.addDays(App.todayD(), UI.weekOffset * 7));
    const we = App.addDays(ws, 6);
    const tk = App.dkey(App.todayD());
    const arr = App.filteredHabits();
    const days = [...Array(7)].map((_, i) => App.addDays(ws, i));

    let wDone = 0;
    let wSch = 0;
    let best = null;
    let perf = 0;

    days.forEach((d) => {
      const k = App.dkey(d);
      if (k > tk) return;
      const due = App.dueOn(d);
      if (!due.length) return;
      const dn = due.filter((h) => App.doneAt(h, k)).length;
      wDone += dn;
      wSch += due.length;
      const r = dn / due.length;
      if (r === 1) perf++;
      if (!best || r > best.r) best = { d, r };
    });

    const wp = wSch ? Math.round((wDone / wSch) * 100) : 0;

    let head = `<div class="wrow wh"><div class="wname">${t('week.col')}</div>`;
    days.forEach((d) => {
      const k = App.dkey(d);
      head += `<div class="${k === tk ? 'wtoday' : ''}"><span>${fmt(d, { weekday: 'narrow' })}</span><b>${fmt(d, { day: 'numeric' })}</b></div>`;
    });
    head += `<div>${t('week.goal')}</div></div>`;

    let rows = '';
    if (!arr.length) {
      rows = `<div class="nodata">${S.habits.some((h) => !h.archived) ? t('empty.noMatchSub') : t('stats.noData')}</div>`;
    } else {
      arr.forEach((h) => {
        let dn = 0;
        let sc = 0;
        let cells = '';
        days.forEach((d) => {
          const k = App.dkey(d);
          const fut = k > tk;
          const sch = App.isSched(h, d) && h.createdAt <= k;
          const done = App.doneAt(h, k);
          if (sch && k <= tk) {
            sc++;
            if (done) dn++;
          }
          const cls = done ? 'on' : fut ? 'future' : sch ? '' : 'off';
          const title =
            `${h.name} · ${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}` +
            (h.type === 'count' ? ` · ${nf(Math.min(App.logVal(h, k), h.target))}/${nf(h.target)}` : '');
          cells +=
            `<div class="wcell">` +
            `<button class="wc ${cls} ${k === tk ? 'today' : ''}" style="--hc:${h.color}" data-action="cell" data-id="${h.id}" data-k="${k}" ${fut ? 'disabled' : ''} title="${esc(title)}" aria-label="${esc(title)}">` +
            `${done ? I('check', 14) : sch ? '' : I('minus', 10)}` +
            `</button></div>`;
        });
        rows +=
          `<div class="wrow">` +
          `<button class="wname" style="--hc:${h.color}" data-action="drawer-open" data-id="${h.id}">` +
          `<span class="mini-tile">${HI(h.icon, 16)}</span>` +
          `<span class="wn"><b>${esc(h.name)}</b><small>${I('flame', 11)}${nf(App.streak(h))}</small></span></button>` +
          cells +
          `<div class="wsum"><b>${nf(dn)}/${nf(sc)}</b><div class="pbar"><i style="--w:${sc ? Math.round((dn / sc) * 100) : 0}%;background:${h.color}"></i></div></div>` +
          `</div>`;
      });

      let foot = `<div class="wrow wfoot"><div class="wname">${t('week.sum')}</div>`;
      days.forEach((d) => {
        const k = App.dkey(d);
        if (k > tk) {
          foot += '<div>—</div>';
          return;
        }
        const due = App.dueOn(d);
        const dn = due.filter((h) => App.doneAt(h, k)).length;
        foot += `<div>${nf(dn)}/${nf(due.length)}</div>`;
      });
      foot += `<div><b>${pct(wp)}</b></div></div>`;
      rows += foot;
    }

    wrap.innerHTML = `
      <div class="panel">
        <div class="week-head">
          <h3>${t('week.range', { a: fmt(ws, { day: 'numeric', month: 'short' }), b: fmt(we, { day: 'numeric', month: 'short' }) })}</h3>
          <div class="week-nav">
            ${UI.weekOffset !== 0 ? `<button class="btn btn-sm" data-action="week-now">${t('week.now')}</button>` : ''}
            <button class="icon-btn" data-action="week-prev" title="${t('week.prev')}" ${UI.weekOffset <= -52 ? 'disabled' : ''}>${I(L() === 'fa' ? 'chevR' : 'chevL', 17)}</button>
            <button class="icon-btn" data-action="week-next" title="${t('week.next')}" ${UI.weekOffset >= 0 ? 'disabled' : ''}>${I(L() === 'fa' ? 'chevL' : 'chevR', 17)}</button>
          </div>
        </div>
        <div class="week-sum">
          <span class="hchip accent">${I('target', 13)} ${t('week.rate')}: ${pct(wp)}</span>
          ${best ? `<span class="hchip">${I('sparkles', 13)} ${t('week.best')}: ${fmt(best.d, { weekday: 'long' })}</span>` : ''}
          <span class="hchip warm">${I('flame', 13)} ${t('week.perfect')}: ${nf(perf)}</span>
        </div>
        <div class="wscroll hscroll"><div class="wtable">${head}${rows}</div></div>
      </div>`;
  };
})(window.Tekrar);
