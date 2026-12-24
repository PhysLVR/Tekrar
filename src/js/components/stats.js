/* =========================================================
   Stats View: KPIs, 14-day Bars, Category Donut,
   Proportional Responsive CSS-Grid Heatmap & Leaderboard
   ========================================================= */
(function (App) {
  'use strict';

  const heatCell = (d, earliest, tk, habit, idx) => {
    const k = App.dkey(d);
    if (k > tk) return `<span class="hc-cell hid" style="--i:${idx}"></span>`;
    const title = App.fmt(d, { weekday: 'long', day: 'numeric', month: 'long' });

    if (habit) {
      if (k < habit.createdAt) {
        return `<span class="hc-cell none" style="--i:${idx}" title="${App.esc(title)}"></span>`;
      }
      const done = App.doneAt(habit, k);
      const sch = App.isSched(habit, d); // Fixed bug: previously used undefined `h`
      return (
        `<button class="hc-cell ${done ? 'on' : 'miss'} ${k === tk ? 'today' : ''}" ` +
        `style="--i:${idx}" data-action="hist-toggle" data-id="${habit.id}" data-k="${k}" ` +
        `title="${App.esc(title)}${sch ? '' : ' · ' + App.t('card.off')}" aria-label="${App.esc(title)}"></button>`
      );
    }

    if (k < earliest) {
      return `<span class="hc-cell none" style="--i:${idx}" title="${App.esc(title)}"></span>`;
    }
    const due = App.dueOn(d);
    if (!due.length) {
      return `<span class="hc-cell none" style="--i:${idx}" title="${App.esc(title)}"></span>`;
    }
    const dn = due.filter((h) => App.doneAt(h, k)).length;
    const r = dn / due.length;
    const lvl = r === 0 ? 0 : r <= 0.34 ? 1 : r <= 0.67 ? 2 : r < 1 ? 3 : 4;

    return (
      `<button class="hc-cell ${lvl ? 'l' + lvl : ''} ${k === tk ? 'today' : ''}" ` +
      `style="--i:${idx}" data-action="heat-jump" data-k="${k}" ` +
      `title="${App.esc(title)} · ${App.t('stats.ofDay', { d: App.nf(dn), n: App.nf(due.length) })}" ` +
      `aria-label="${App.esc(title)}"></button>`
    );
  };

  /* Responsive Grid Heatmap: fills 100% of container width proportionally */
  App.heatGrid = (weeks, habit) => {
    const tk = App.dkey(App.todayD());
    const ws = App.startOfWeek(App.addDays(App.todayD(), -(weeks - 1) * 7));
    const act = App.active();
    const earliest = act.length
      ? act.reduce((m, h) => (h.createdAt < m ? h.createdAt : m), act[0].createdAt)
      : tk;

    let months = '';
    let cols = '';
    let prevM = null;
    let idx = 0;

    for (let w = 0; w < weeks; w++) {
      const wStart = App.addDays(ws, w * 7);
      const m = App.fmt(wStart, { month: 'short' });
      months += `<span>${m !== prevM ? App.esc(m) : ''}</span>`;
      prevM = m;

      cols += '<div class="heat-col">';
      for (let i = 0; i < 7; i++) {
        const d = App.addDays(wStart, i);
        cols += heatCell(d, habit ? habit.createdAt : earliest, tk, habit, Math.min(idx++, 120));
      }
      cols += '</div>';
    }

    let weekdaysHtml = '';
    if (!habit) {
      weekdaysHtml = '<div class="heat-weekdays" aria-hidden="true">';
      for (let i = 0; i < 7; i++) {
        const d = App.addDays(ws, i);
        weekdaysHtml += `<span>${i % 2 === 0 ? App.fmt(d, { weekday: 'narrow' }) : ''}</span>`;
      }
      weekdaysHtml += '</div>';
    }

    return `
      <div class="heat-frame" style="--weeks:${weeks}">
        <div class="heat-months">${months}</div>
        <div class="heat-body">
          ${weekdaysHtml}
          <div class="heat">${cols}</div>
        </div>
      </div>`;
  };

  App.renderStats = () => {
    const { I, HI, nf, pct, fmt, t, esc, CONST } = App;
    const wrap = App.$('statsWrap');
    const act = App.active();
    const tk = App.dkey(App.todayD());

    let totalChecks = 0;
    act.forEach((h) => (totalChecks += App.totalDone(h)));
    const top = act
      .map((h) => ({ h, s: App.streak(h) }))
      .sort((a, b) => b.s - a.s)[0];

    const kpi = (icn, c, val, label, subHtml) =>
      `<div class="panel kpi" style="--kc:${c}">` +
      `<span class="ki">${I(icn, 18)}</span>` +
      `<b data-count="${val}">${nf(val)}</b>` +
      `<span>${label}</span>` +
      `<small>${subHtml}</small></div>`;

    let html = `<div class="stats-grid"><div class="kpis">
      ${kpi('target', '#3BA8A0', act.length, t('stats.active'), esc(t('stats.activeSub')))}
      ${kpi('check', '#5B82C4', totalChecks, t('stats.checks'), esc(t('stats.checksSub')))}
      ${kpi('flame', '#C89B4B', top ? top.s : 0, t('stats.streak'), top && top.s > 0 ? `${HI(top.h.icon, 13)} ${esc(top.h.name)}` : esc(t('stats.streakSub')))}
      ${kpi('sparkles', '#8B7BB8', App.perfect90(), t('stats.perfect'), esc(t('stats.perfectSub')))}
    </div>`;

    if (!act.length) {
      html += `<div class="panel"><div class="nodata">${t('stats.noData')}</div></div></div>`;
      wrap.innerHTML = html;
      App.countUps(wrap);
      return;
    }

    // 14-day bars (neutral slate-to-cyan scale)
    let bars = '';
    for (let i = 13; i >= 0; i--) {
      const d = App.addDays(App.todayD(), -i);
      const k = App.dkey(d);
      const r = App.dayRatio(d);
      const v = r == null ? 0 : Math.round(r * 100);
      const c =
        v >= 100
          ? 'var(--heat-4)'
          : v >= 75
            ? 'var(--heat-3)'
            : v >= 50
              ? 'var(--heat-2)'
              : v > 0
                ? 'var(--heat-1)'
                : 'var(--heat-0)';
      bars +=
        `<button class="bar ${k === tk ? 'today' : ''}" data-action="heat-jump" data-k="${k}" title="${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })} · ${pct(v)}">` +
        `<b>${nf(v)}</b><i style="--h:${Math.max(4, v)}%;--bc:${c}"></i><span>${fmt(d, { day: 'numeric' })}</span></button>`;
    }

    // Category donut (last 30 days)
    const catVals = CONST.CATS.map((c) => {
      let n = 0;
      act
        .filter((h) => h.cat === c.k)
        .forEach((h) => {
          for (let i = 0; i < 30; i++) {
            const k = App.dkey(App.addDays(App.todayD(), -i));
            if (k >= h.createdAt && App.doneAt(h, k)) n++;
          }
        });
      return { ...c, n };
    }).filter((c) => c.n > 0);

    const total = catVals.reduce((s, c) => s + c.n, 0);
    const C = 339.29;
    let acc = 0;
    let segs = '';
    let legend = '';

    catVals.forEach((c) => {
      const len = (c.n / total) * C;
      segs += `<circle cx="75" cy="75" r="54" fill="none" stroke="${c.c}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}"/>`;
      acc += len;
      legend +=
        `<button class="dl-row" data-action="cat-jump" data-v="${c.k}">` +
        `<span class="dot" style="background:${c.c}"></span>` +
        `<span class="nm">${t('cat.' + c.k)}</span>` +
        `<b>${nf(c.n)}</b><small>${pct(Math.round((c.n / total) * 100))}</small></button>`;
    });

    const donut = total
      ? `<div class="donut-wrap">
          <div class="donut">
            <svg viewBox="0 0 150 150"><g transform="rotate(-90 75 75)">${segs}</g></svg>
            <div class="dc"><b>${nf(total)}</b><span>${t('stats.checks30')}</span></div>
          </div>
          <div class="dlegend">${legend}</div>
        </div>`
      : `<div class="nodata">${t('stats.noData')}</div>`;

    // Leaderboard
    const lead = act
      .map((h) => ({ h, r: App.rate30(h), s: App.streak(h) }))
      .sort((a, b) => b.r - a.r || b.s - a.s)
      .slice(0, 8)
      .map(
        (x, i) =>
          `<button class="lead-row" style="--hc:${x.h.color}" data-action="drawer-open" data-id="${x.h.id}">` +
          `<span class="rk">${nf(i + 1)}</span>` +
          `<span class="mini-tile">${HI(x.h.icon, 16)}</span>` +
          `<span class="li"><b>${esc(x.h.name)}</b><span class="pbar"><i style="--w:${x.r}%"></i></span></span>` +
          `<span class="pc">${pct(x.r)}</span>` +
          `<span class="fl">${I('flame', 13)}${nf(x.s)}</span></button>`
      )
      .join('');

    html += `
      <div class="stats-row r2">
        <div class="panel">
          <div class="p-head"><h3>${t('stats.daily')}</h3><small>${t('stats.dailySub')}</small></div>
          <div class="p-body"><div class="hscroll"><div class="bars">${bars}</div></div></div>
        </div>
        <div class="panel">
          <div class="p-head"><h3>${t('stats.cats')}</h3><small>${t('stats.catsSub')}</small></div>
          <div class="p-body">${donut}</div>
        </div>
      </div>
      <div class="stats-row r3">
        <div class="panel">
          <div class="p-head"><h3>${t('stats.heat')}</h3><small>${t('stats.heatSub')}</small></div>
          <div class="p-body">
            <div class="heat-scroll hscroll">${App.heatGrid(20, null)}</div>
            <div class="heat-legend">
              <span>${t('stats.less')}</span>
              <i style="background:var(--heat-0)"></i>
              <i style="background:var(--heat-1)"></i>
              <i style="background:var(--heat-2)"></i>
              <i style="background:var(--heat-3)"></i>
              <i style="background:var(--heat-4)"></i>
              <span>${t('stats.more')}</span>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="p-head"><h3>${t('stats.lead')}</h3><small>${t('stats.leadSub')}</small></div>
          <div class="p-body"><div class="lead">${lead}</div></div>
        </div>
      </div></div>`;

    wrap.innerHTML = html;
    App.countUps(wrap);
  };
})(window.Tekrar);
