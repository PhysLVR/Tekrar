/* =========================================================
   Tekrar Dedicated Full-Page Hybrid Search Engine UI
   Combines: Local Tekrar Habits + Web (Cloudflare Worker /
   Vite Proxy) + Wikipedia Knowledge Card + Direct Files
   ========================================================= */
(function (App) {
  'use strict';

  const isFa = () => App.L() === 'fa';
  const lbl = (fa, en) => (isFa() ? fa : en);

  let pageEl = null;
  let curQuery = '';
  let curTab = 'all';
  let curData = null;
  let isLoading = false;
  let activeCtrl = null;

  function apiBase() {
    const raw = (App.S && App.S.prefs && App.S.prefs.searchApiUrl) || '';
    return String(raw).trim().replace(/\/+$/, '');
  }

  function buildApiUrl(path) {
    const base = apiBase();
    return base ? base + path : path;
  }

  function ensureEl() {
    if (pageEl) return pageEl;
    pageEl = document.createElement('section');
    pageEl.id = 'search-page';
    pageEl.className = 'sp-page';
    pageEl.setAttribute('aria-label', lbl('جستجوی ترکیبی تکرار', 'Tekrar Hybrid Search'));
    document.body.appendChild(pageEl);

    pageEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-sp-close]')) {
        close();
        return;
      }
      if (e.target.closest('[data-sp-go-app]')) {
        close();
        if (App.Home && App.Home.scrollToSection) App.Home.scrollToSection('app');
        return;
      }
      if (e.target.closest('#spClear')) {
        const inp = pageEl.querySelector('#spInput');
        if (inp) {
          inp.value = '';
          inp.focus();
          e.target.closest('#spClear').classList.remove('show');
        }
        return;
      }
      const tabBtn = e.target.closest('[data-sp-tab]');
      if (tabBtn) {
        curTab = tabBtn.dataset.spTab;
        renderBody();
        return;
      }
    });

    pageEl.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'spInput') {
        const clr = pageEl.querySelector('#spClear');
        if (clr) clr.classList.toggle('show', !!e.target.value);
      }
    });

    pageEl.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'spForm') {
        e.preventDefault();
        const inp = pageEl.querySelector('#spInput');
        const q = (inp ? inp.value : '').trim();
        if (!q) return;
        open(q, curTab);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('in-search')) {
        close();
      }
    });

    return pageEl;
  }

  function matchLocalHabits(q) {
    const ql = String(q || '').toLowerCase();
    const list = App.active ? App.active() : [];
    return list
      .filter((h) => (h.name || '').toLowerCase().includes(ql) || (h.note || '').toLowerCase().includes(ql))
      .map((h) => ({
        title: h.name,
        url: '#app-shell',
        snippet: h.note || lbl('عادت فعال در ردیاب تکرار', 'Active habit in Tekrar tracker'),
        domain: lbl('تکرار (محلی)', 'Tekrar (Local)'),
        source: lbl('عادت', 'Habit'),
        local: true,
      }));
  }

  function buildDirectFileLinks(q) {
    const groups = [
      { label: lbl('همه فایل‌ها (Index of)', 'All Files (Index of)'), q: `intitle:"index of" ${q}` },
      { label: lbl('ویدئو و فیلم', 'Video & Movies'), q: `intitle:"index of" (mkv|mp4|avi) ${q}` },
      { label: lbl('کتاب و PDF', 'Books & PDF'), q: `filetype:pdf ${q}` },
      { label: lbl('صوت و پادکست', 'Audio & Podcasts'), q: `intitle:"index of" (mp3|flac|m4a) ${q}` },
      { label: lbl('نرم‌افزار و آرشیو', 'Software & Archives'), q: `intitle:"index of" (zip|rar|exe|apk|dmg) ${q}` },
    ];
    return groups.map((g) => ({
      title: g.label,
      url: `https://www.google.com/search?q=${encodeURIComponent(g.q)}`,
      snippet: g.q,
      domain: 'google.com',
      source: lbl('دانلود مستقیم', 'Direct File'),
      external: true,
    }));
  }

  function renderHeader() {
    const el = ensureEl();
    const counts = {
      all: (curData ? curData.web.length + curData.wikiList.length + curData.habits.length : 0),
      web: curData ? curData.web.length : 0,
      wiki: curData ? curData.wikiList.length : 0,
      files: 5,
      habits: curData ? curData.habits.length : 0,
    };

    const tabs = [
      { id: 'all', label: lbl('همه', 'All'), n: counts.all },
      { id: 'web', label: lbl('وب', 'Web'), n: counts.web },
      { id: 'wiki', label: lbl('دانشنامه', 'Wikipedia'), n: counts.wiki },
      { id: 'files', label: lbl('دانلود مستقیم', 'Direct Files'), n: counts.files },
      { id: 'habits', label: lbl('عادت‌های من', 'My Habits'), n: counts.habits },
    ];

    el.innerHTML = `
      <header class="sp-header">
        <div class="sp-header-top">
          <button type="button" class="sp-brand" data-sp-close="1" title="${lbl('بازگشت به صفحه اصلی', 'Back to Home')}">
            <img src="./assets/favicon.svg" alt="Tekrar">
            <span class="sp-brand-text">${lbl('تکرار', 'Tekrar')}</span>
          </button>
          <form class="sp-form" id="spForm">
            <span class="sp-form-ico">${App.ICO.search}</span>
            <input type="search" class="sp-input" id="spInput" value="${App.esc(curQuery)}" placeholder="${lbl('جستجو در موتور ترکیبی تکرار...', 'Search Tekrar Hybrid...')}" autocomplete="off">
            <button type="button" class="sp-clear ${curQuery ? 'show' : ''}" id="spClear" aria-label="${lbl('پاک کردن', 'Clear')}">${App.ICO.x}</button>
            <button type="submit" class="sp-submit">${lbl('جستجو', 'Search')}</button>
          </form>
          <div class="sp-actions">
            <button type="button" class="sp-back-btn" data-sp-close="1">${lbl('بازگشت', 'Back')}</button>
          </div>
        </div>
        <nav class="sp-tabs" role="tablist">
          ${tabs.map((t) => `
            <button type="button" class="sp-tab ${curTab === t.id ? 'on' : ''}" data-sp-tab="${t.id}" role="tab">
              <span>${t.label}</span>
              ${t.n > 0 ? `<span class="sp-tab-badge">${t.n}</span>` : ''}
            </button>
          `).join('')}
        </nav>
      </header>
      <div class="sp-body-wrap" id="spBodyWrap"></div>
    `;
  }

  function renderResultCard(r) {
    const attrs = r.local
      ? 'href="#app-shell" data-sp-go-app="1"'
      : `href="${App.esc(r.url)}" target="_blank" rel="noopener noreferrer"`;
    return `
      <article class="sp-result">
        <div class="sp-result-top">
          <span class="sp-result-domain">${App.esc(r.domain || '')}</span>
          ${(Array.isArray(r.sources) && r.sources.length > 1)
            ? `<span class="sp-result-src">${lbl(`تأیید در ${r.sources.length} موتور`, `${r.sources.length} engines`)}: ${App.esc(r.sources.join(' + '))}</span>`
            : `<span class="sp-result-src">${App.esc((Array.isArray(r.sources) && r.sources[0]) || r.source || 'Web')}</span>`
          }
        </div>
        <a class="sp-result-title" ${attrs}>${App.esc(r.title)}</a>
        ${r.snippet ? `<div class="sp-result-snip">${App.esc(r.snippet)}</div>` : ''}
      </article>`;
  }

  function renderExtBar(q) {
    const enc = encodeURIComponent(q);
    return `
      <div class="sp-ext-bar">
        <span class="sp-ext-label">${lbl('جستجو در موتورهای دیگر:', 'Also search on:')}</span>
        <a class="sp-ext-chip" href="https://www.google.com/search?q=${enc}" target="_blank" rel="noopener noreferrer">Google ↗</a>
        <a class="sp-ext-chip" href="https://www.bing.com/search?q=${enc}" target="_blank" rel="noopener noreferrer">Bing ↗</a>
        <a class="sp-ext-chip" href="https://duckduckgo.com/?q=${enc}" target="_blank" rel="noopener noreferrer">DuckDuckGo ↗</a>
        <a class="sp-ext-chip" href="https://www.startpage.com/do/search?q=${enc}" target="_blank" rel="noopener noreferrer">Startpage ↗</a>
      </div>`;
  }

  function renderBody() {
    const wrap = pageEl && pageEl.querySelector('#spBodyWrap');
    if (!wrap) return;

    // Update active tab highlight
    pageEl.querySelectorAll('[data-sp-tab]').forEach((b) => {
      b.classList.toggle('on', b.dataset.spTab === curTab);
    });

    if (isLoading) {
      wrap.innerHTML = `
        <div class="sp-body no-side">
          <div class="sp-list">
            ${[1, 2, 3, 4].map(() => `
              <div class="sp-skel-card">
                <div class="sp-skel-line sm"></div>
                <div class="sp-skel-line lg"></div>
                <div class="sp-skel-line full"></div>
              </div>`).join('')}
          </div>
        </div>`;
      return;
    }

    const d = curData || { web: [], wikiList: [], wiki: null, habits: [], sources: [], workerOffline: false };
    let items = [];
    if (curTab === 'all') items = [...d.habits, ...d.web, ...d.wikiList];
    else if (curTab === 'web') items = d.web;
    else if (curTab === 'wiki') items = d.wikiList;
    else if (curTab === 'files') items = buildDirectFileLinks(curQuery);
    else if (curTab === 'habits') items = d.habits;

    const showSide = !!(d.wiki && (curTab === 'all' || curTab === 'wiki'));

    wrap.innerHTML = `
      <div class="sp-body ${showSide ? '' : 'no-side'}">
        <main class="sp-main">
          <div class="sp-meta">
            <span>${lbl(`${items.length} نتیجه برای «${App.esc(curQuery)}»`, `${items.length} results for "${App.esc(curQuery)}"`)}</span>
            ${(d.sources || []).map((s) => `<span class="sp-src-pill">${App.esc(s)}</span>`).join('')}
            ${d.workerOffline ? `<span class="sp-src-pill">${lbl('حالت بدون Worker (ویکی‌پدیا + محلی)', 'Direct fallback mode (Wikipedia + Local)')}</span>` : ''}
          </div>
          ${items.length
            ? `<div class="sp-list">${items.map(renderResultCard).join('')}</div>`
            : `<div class="sp-empty">
                <h3>${lbl('نتیجه‌ای پیدا نشد', 'No matching results')}</h3>
                <p>${lbl('می‌توانید عبارت را تغییر دهید یا از موتورهای زیر استفاده کنید.', 'Try another query or jump to an external engine below.')}</p>
              </div>`
          }
          ${renderExtBar(curQuery)}
        </main>
        ${showSide ? `
          <aside class="sp-side">
            <div class="sp-wiki-card">
              ${d.wiki.thumb ? `<img class="sp-wiki-thumb" src="${App.esc(d.wiki.thumb)}" alt="${App.esc(d.wiki.title)}">` : ''}
              <div class="sp-wiki-content">
                <div class="sp-wiki-badge">${lbl('دانشنامه ویکی‌پدیا', 'Wikipedia Summary')}</div>
                <h2 class="sp-wiki-title">${App.esc(d.wiki.title)}</h2>
                <p class="sp-wiki-extract">${App.esc(d.wiki.extract)}</p>
                <a class="sp-wiki-link" href="${App.esc(d.wiki.url)}" target="_blank" rel="noopener noreferrer">${lbl('مطالعه کامل در ویکی‌پدیا', 'Read full article')} ↗</a>
              </div>
            </div>
          </aside>` : ''}
      </div>`;
  }

  async function fetchWikiFallback(q) {
    const hasFa = /[\u0600-\u06FF]/.test(q);
    const host = hasFa ? 'fa' : 'en';
    try {
      const res = await fetch(
        `https://${host}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=6&utf8=&format=json&origin=*`
      );
      if (!res.ok) return { wikiList: [], wiki: null };
      const data = await res.json();
      const raw = (data.query && data.query.search) || [];
      const wikiList = raw.map((item) => ({
        title: item.title,
        url: `https://${host}.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
        snippet: String(item.snippet || '').replace(/<[^>]*>/g, ''),
        domain: `${host}.wikipedia.org`,
        source: 'Wikipedia',
      }));
      let wiki = null;
      if (wikiList.length) {
        try {
          const sr = await fetch(`https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiList[0].title)}`);
          if (sr.ok) {
            const sum = await sr.json();
            if (sum && sum.extract) {
              wiki = {
                title: sum.title,
                extract: sum.extract,
                url: (sum.content_urls && sum.content_urls.desktop && sum.content_urls.desktop.page) || wikiList[0].url,
                thumb: (sum.thumbnail && sum.thumbnail.source) || null,
              };
            }
          }
        } catch {}
      }
      return { wikiList, wiki };
    } catch {
      return { wikiList: [], wiki: null };
    }
  }

  async function open(q, tab = 'all') {
    const query = String(q || '').trim();
    if (!query) return;

    curQuery = query;
    curTab = tab || 'all';
    isLoading = true;
    const el = ensureEl();
    renderHeader();
    renderBody();
    document.body.classList.add('in-search');
    requestAnimationFrame(() => el.classList.add('open'));
    try {
      history.replaceState(null, '', `#/search?q=${encodeURIComponent(query)}`);
    } catch {}

    if (activeCtrl) {
      try { activeCtrl.abort(); } catch {}
    }
    activeCtrl = new AbortController();

    const habits = matchLocalHabits(query);
    const hasFa = /[\u0600-\u06FF]/.test(query);
    const lang = hasFa ? 'fa' : 'en';

    try {
      const apiUrl = buildApiUrl(`/api/search?q=${encodeURIComponent(query)}&lang=${lang}`);
      const res = await fetch(apiUrl, { signal: activeCtrl.signal });
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      curData = {
        web: Array.isArray(data.results) ? data.results : [],
        wikiList: Array.isArray(data.wikiList) ? data.wikiList : [],
        wiki: data.wiki || null,
        habits,
        sources: Array.isArray(data.sources) ? data.sources : [],
        workerOffline: false,
      };
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      const wf = await fetchWikiFallback(query);
      curData = {
        web: [],
        wikiList: wf.wikiList,
        wiki: wf.wiki,
        habits,
        sources: wf.wikiList.length ? ['Wikipedia'] : [],
        workerOffline: true,
      };
    }

    isLoading = false;
    renderHeader();
    renderBody();
  }

  function close() {
    if (!pageEl) return;
    pageEl.classList.remove('open');
    document.body.classList.remove('in-search');
    if (activeCtrl) {
      try { activeCtrl.abort(); } catch {}
      activeCtrl = null;
    }
    if (location.hash.startsWith('#/search')) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
  }

  function initFromHash() {
    if (location.hash && location.hash.startsWith('#/search')) {
      const m = location.hash.match(/[?&]q=([^&]+)/);
      if (m && m[1]) {
        try {
          open(decodeURIComponent(m[1]));
        } catch {}
      }
    }
  }

  App.SearchPage = {
    open,
    close,
    apiBase,
    buildApiUrl,
    initFromHash,
  };
})(window.Tekrar = window.Tekrar || {});
