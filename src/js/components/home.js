/* =========================================================
   Minimal Alternative Homepage + Account + News + Widgets
   Connected live to Tekrar habit data + Scroll-Snap to App
   ========================================================= */
(function (App) {
  'use strict';

  const ACCOUNT_KEY = 'tekrar.account.v1';
  const HOME_KEY = 'tekrar.home.v1';

  const ENGINES = [
    { id: 'google', label: 'Google', url: 'https://www.google.com/search?q=' },
    { id: 'bing', label: 'Bing', url: 'https://www.bing.com/search?q=' },
    { id: 'duckduckgo', label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
    { id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
    { id: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/results?search_query=' },
    { id: 'wikipedia', label: 'Wikipedia', url: 'https://fa.wikipedia.org/wiki/Special:Search?search=' },
  ];
  const BERTINA_SUGGEST_PROXY = '/api/bertina-suggest?q=';

  // Upgraded Open Directory / Direct Download Search (Persian-optimized relaxed defaults)
  const FILE_TYPES = [
    { id: 'all', fa: 'همه', en: 'All', exts: '', fp: 'all' },
    { id: 'video', fa: 'فیلم و سریال', en: 'Video', exts: 'mkv|mp4|avi|mov|webm|mpg|flv', fp: 'video' },
    { id: 'book', fa: 'کتاب و PDF', en: 'Books', exts: 'pdf|epub|mobi|djvu|azw3|cbz|cbr|doc|docx', fp: 'ebook' },
    { id: 'audio', fa: 'موسیقی', en: 'Audio', exts: 'mp3|flac|wav|m4a|ogg|aac|ac3', fp: 'audio' },
    { id: 'soft', fa: 'نرم‌افزار و بازی', en: 'Apps/Games', exts: 'exe|iso|dmg|apk|zip|rar|7z|tar|gz', fp: 'archive' },
    { id: 'image', fa: 'تصویر', en: 'Images', exts: 'jpg|jpeg|png|webp|gif|psd|svg|tiff', fp: 'picture' },
  ];

  const FILE_ENGINES = [
    { id: 'google', label: 'Google' },
    { id: 'startpage', label: 'Startpage' },
    { id: 'bing', label: 'Bing' },
    { id: 'duckduckgo', label: 'DuckDuckGo' },
    { id: 'filepursuit', label: 'FilePursuit' },
  ];

  let directMode = false;
  let directType = 'all';
  let directRelaxed = true; // Persian-friendly relaxed filter ON by default

  const WIDGET_DEFS = [
    { id: 'tasks', fa: 'تسک‌های امروز', en: "Today's Habits", icon: 'check' },
    { id: 'progress', fa: 'پیشرفت امروز', en: "Today's Progress", icon: 'chart' },
    { id: 'streaks', fa: 'استریک‌های برتر', en: 'Top Streaks', icon: 'flame' },
    { id: 'reminders', fa: 'یادآورهای امروز', en: 'Reminders', icon: 'bell' },
    { id: 'quote', fa: 'الهام روز', en: 'Daily Quote', icon: 'sparkle' },
    { id: 'shortcuts', fa: 'میان‌برهای سریع', en: 'Quick Shortcuts', icon: 'compass' },
  ];

  const NEWS_ITEMS = [
    {
      id: 'n1',
      dateFa: 'به‌روزرسانی ۲.۵',
      dateEn: 'Update 2.5',
      titleFa: 'صفحه اصلی مینیمال و سیستم ویجت‌ها اضافه شد',
      titleEn: 'Minimal Homepage & Widgets added',
      bodyFa: 'حالا می‌توانید از تکرار به عنوان صفحه اصلی مرورگر خود استفاده کنید؛ شامل جستجوگر مرکزی با موتورهای برتر، حساب کاربری، اخبار و ویجت‌های متصل به عادت‌ها.',
      bodyEn: 'Use Tekrar as your browser homepage with a multi-engine center search bar, local account, news feed, and live habit widgets.',
    },
    {
      id: 'n2',
      dateFa: 'طراحی و تم‌ها',
      dateEn: 'Themes & Visuals',
      titleFa: 'سه تم لکتور + والپیپرهای زنده پرامپتام',
      titleEn: 'Lector 3 Themes + Promptam Live Wallpapers',
      bodyFa: 'تم‌های مینیمال (پیش‌فرض)، کنتراست بالا و کهکشانی به همراه والپیپر زنده حوض کوی، ذرات، صورت فلکی، جریان، مدار و کهکشان در تنظیمات قرار گرفتند.',
      bodyEn: 'Minimal (default), Hi-Contrast, and Cosmic themes plus Koi Pond, Particles, Constellation, Flow, Circuit, and Galaxy live wallpapers are ready in Settings.',
    },
    {
      id: 'n3',
      dateFa: 'معماری',
      dateEn: 'Architecture',
      titleFa: 'اجرا با Vite و npm run dev',
      titleEn: 'Vite Migration Complete',
      bodyFa: 'پروژه برای توسعه و نگهداری آسان‌تر به Vite منتقل شد. برای اجرا کافی است npm install و سپس npm run dev را بزنید.',
      bodyEn: 'The project now runs on Vite. Run npm install followed by npm run dev to start the local server.',
    },
  ];

  const PRESET_AVATARS = [
    { id: 'av1', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="11.5" r="4.5"/><path d="M7.5 25c1.8-5.5 15.2-5.5 17 0"/></svg>' },
    { id: 'av2', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 5.5l2.8 6.4 6.7.6-5.1 4.5 1.5 6.6L16 20l-5.9 3.6 1.5-6.6-5.1-4.5 6.7-.6z"/></svg>' },
    { id: 'av3', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6l8.5 5v10L16 26l-8.5-5V11z"/><circle cx="16" cy="16" r="3"/></svg>' },
    { id: 'av4', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 6.5c4.5 5.2 7 9.2 7 13a7 7 0 0 1-14 0c0-3.8 2.5-7.8 7-13z"/></svg>' },
    { id: 'av5', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="8"/><path d="M16 11v5l3.5 2"/></svg>' },
    { id: 'av6', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 19.5A7.5 7.5 0 0 1 12.5 10.5a7 7 0 1 0 9 9z"/></svg>' },
    { id: 'av7', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 22c0-7 5-13 14-13 0 9-6 13-14 13z"/><path d="M9 22l7-7"/></svg>' },
    { id: 'av8', svg: '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="4"/><path d="M16 6v3M16 23v3M6 16h3M23 16h3M9 9l2.2 2.2M20.8 20.8L23 23M23 9l-2.2 2.2M11.2 20.8L9 23"/></svg>' },
  ];

  function renderAvatarInner(acc) {
    const a = acc || account;
    if (a.avatarDataUrl) return `<img src="${a.avatarDataUrl}" alt="">`;
    if (a.avatarPreset) {
      const p = PRESET_AVATARS.find((x) => x.id === a.avatarPreset);
      if (p) return p.svg;
    }
    const clean = String(a.name || '').trim();
    return App.esc(clean ? clean.charAt(0).toUpperCase() : (App.L() === 'fa' ? 'ک' : 'U'));
  }

  const AVATAR_COLORS = ['#4c6491', '#3BA8A0', '#8B7BB8', '#C48363', '#6B9E78', '#C46C7B'];

  const isFa = () => App.L() === 'fa';
  const lbl = (fa, en) => (isFa() ? fa : en);

  function loadAccount() {
    try {
      const raw = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch {}
    return { signedIn: true, name: 'کاربر', handle: '@user', color: '#4c6491' };
  }

  function saveAccount(acc) {
    try { localStorage.setItem(ACCOUNT_KEY, JSON.stringify(acc)); } catch {}
  }

  function loadHomeState() {
    try {
      const raw = JSON.parse(localStorage.getItem(HOME_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          engine: (raw.engine && raw.engine !== 'searxng') ? raw.engine : 'google',
          widgets: Array.isArray(raw.widgets) ? raw.widgets : ['tasks', 'progress', 'streaks'],
          readNews: Array.isArray(raw.readNews) ? raw.readNews : [],
          shortcuts: Array.isArray(raw.shortcuts) ? raw.shortcuts : [
            { title: 'GitHub', url: 'https://github.com' },
            { title: 'YouTube', url: 'https://youtube.com' },
          ],
        };
      }
    } catch {}
    return {
      engine: 'google',
      widgets: ['tasks', 'progress', 'streaks'],
      readNews: NEWS_ITEMS.map((n) => n.id),
      shortcuts: [
        { title: 'GitHub', url: 'https://github.com' },
        { title: 'YouTube', url: 'https://youtube.com' },
      ],
    };
  }

  function saveHomeState() {
    try { localStorage.setItem(HOME_KEY, JSON.stringify(state)); } catch {}
  }

  let account = loadAccount();
  let state = loadHomeState();
  let islandWallMode = 'live';
  let clockTimer = null;
  let dragWidgetId = null;

  const LIVE_WALLS = [
    { id: 'none', fa: 'خاموش', en: 'Off' },
    { id: 'koi-pond', fa: 'کوی', en: 'Koi' },
    { id: 'particles', fa: 'ذرات', en: 'Dots' },
    { id: 'constellation', fa: 'فلکی', en: 'Stars' },
    { id: 'flow', fa: 'جریان', en: 'Flow' },
    { id: 'circuit', fa: 'مدار', en: 'Circuit' },
    { id: 'galaxy', fa: 'کهکشان', en: 'Galaxy' },
  ];

  const STATIC_WALLS = [
    { id: 'none', fa: 'خاموش', en: 'Off' },
    { id: 'sig-vivid', fa: 'ویوید', en: 'Vivid' },
    { id: 'sig-iran', fa: 'ایران', en: 'Iran' },
    { id: 'sig-petal', fa: 'گلبرگ', en: 'Petal' },
    { id: 'sig-woven', fa: 'منشور', en: 'Prism' },
    { id: 'dots', fa: 'نقطه‌ای', en: 'Dots' },
    { id: 'blueprint', fa: 'بلوپرینت', en: 'Grid' },
    { id: 'leaves', fa: 'برگ‌ها', en: 'Leaves' },
  ];

  function buildAnalogSvg(now) {
    const s = now.getSeconds();
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    const showSec = !!(App.S && App.S.prefs && App.S.prefs.homeShowSec);
    return `
      <svg class="home-analog" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border-strong)" stroke-width="2"/>
        ${[0,30,60,90,120,150,180,210,240,270,300,330].map((a) =>
          `<line x1="50" y1="10" x2="50" y2="${a % 90 === 0 ? 17 : 13.5}" stroke="var(--text-tertiary)" stroke-width="${a % 90 === 0 ? 2 : 1.2}" transform="rotate(${a} 50 50)"/>`
        ).join('')}
        <line x1="50" y1="50" x2="50" y2="27" stroke="var(--text-primary)" stroke-width="3.2" stroke-linecap="round" transform="rotate(${h * 30} 50 50)"/>
        <line x1="50" y1="50" x2="50" y2="18" stroke="var(--text-primary)" stroke-width="2" stroke-linecap="round" transform="rotate(${m * 6} 50 50)"/>
        ${showSec ? `<line x1="50" y1="56" x2="50" y2="16" stroke="var(--accent)" stroke-width="1.3" stroke-linecap="round" transform="rotate(${s * 6} 50 50)"/>` : ''}
        <circle cx="50" cy="50" r="3" fill="var(--accent)"/>
      </svg>`;
  }

  function buildMiniCalendarHtml(now) {
    const locale = isFa() ? 'fa-IR' : 'en-US';
    const faDate = now.toLocaleDateString('fa-IR', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' });
    const enDate = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const y = now.getFullYear();
    const m = now.getMonth();
    const first = new Date(y, m, 1);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const startPad = first.getDay();
    const wdLabels = isFa() ? ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const cells = [];
    for (let i = 0; i < startPad; i++) cells.push('<span class="home-cal-day"></span>');
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(y, m, d);
      const count = App.dueOn ? App.dueOn(dt).length : 0;
      const lv = count === 0 ? '' : count <= 1 ? 'lv-1' : count <= 3 ? 'lv-2' : count <= 5 ? 'lv-3' : 'lv-4';
      const tip = count ? `${App.nf(count)} ${lbl('تسک برنامه‌ریزی‌شده', 'scheduled')}` : lbl('بدون تسک', 'None');
      cells.push(`<span class="home-cal-day ${lv} ${d === now.getDate() ? 'today' : ''}" title="${tip}">${App.nf(d)}</span>`);
    }
    return `
      <div class="home-cal-head">
        <span>${now.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</span>
        <span style="font-size:10px;color:var(--text-tertiary)">${isFa() ? enDate : faDate}</span>
      </div>
      <div class="home-cal-grid">
        ${wdLabels.map((w) => `<span class="home-cal-wd">${w}</span>`).join('')}
        ${cells.join('')}
      </div>
    `;
  }

  function unreadCount() {
    return NEWS_ITEMS.filter((n) => !state.readNews.includes(n.id)).length;
  }

  function initials(name) {
    const clean = String(name || '').trim();
    return clean ? clean.charAt(0).toUpperCase() : 'T';
  }

  function updateClock() {
    const el = document.getElementById('homeClock');
    const dateEl = document.getElementById('homeDateSub');
    const calEl = document.getElementById('homeCalPop');
    const p = (App.S && App.S.prefs) || {};
    const style = p.homeClockStyle || 'digital';
    const hour12 = p.homeClock24 === false;
    const showSec = !!p.homeShowSec;
    const now = new Date();
    if (el) {
      if (style === 'analog') {
        el.innerHTML = buildAnalogSvg(now);
      } else if (style !== 'hidden') {
        el.textContent = now.toLocaleTimeString(isFa() ? 'fa-IR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          ...(showSec ? { second: '2-digit' } : {}),
          hour12,
        });
      }
    }
    if (dateEl && p.homeShowDate !== false) {
      dateEl.textContent = now.toLocaleDateString(isFa() ? 'fa-IR' : 'en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    }
    if (calEl && !calEl.dataset.dayKey) {
      calEl.innerHTML = buildMiniCalendarHtml(now);
      calEl.dataset.dayKey = String(now.getDate());
    }
  }

  function greetingText() {
    const hr = new Date().getHours();
    const who = account.signedIn && account.name ? `، ${account.name}` : '';
    const whoEn = account.signedIn && account.name ? `, ${account.name}` : '';
    if (hr < 12) return lbl(`صبح بخیر${who}`, `Good morning${whoEn}`);
    if (hr < 18) return lbl(`روز بخیر${who}`, `Good afternoon${whoEn}`);
    return lbl(`شب بخیر${who}`, `Good evening${whoEn}`);
  }

  function renderWidgetCard(id) {
    const def = WIDGET_DEFS.find((w) => w.id === id);
    if (!def) return '';
    const td = App.todayD();
    const tk = App.dkey(td);
    const due = App.dueOn ? App.dueOn(td) : [];
    const done = due.filter((h) => App.doneAt(h, tk));

    let body = '';
    if (id === 'tasks') {
      if (!due.length) {
        body = `<div class="hw-empty">${lbl('امروز عادتی ثبت نشده.', 'No habits scheduled today.')}</div>`;
      } else {
        body = `<div class="hw-task-list">${due.slice(0, 7).map((h) => {
          const isDone = App.doneAt(h, tk);
          const meta = h.type === 'count' ? `${App.nf(App.logVal(h, tk))}/${App.nf(h.target)}` : (h.reminder || '');
          return `
            <button type="button" class="hw-task-item ${isDone ? 'done' : ''}" data-hw-toggle="${h.id}">
              <span class="hw-task-check">${isDone ? App.ICO.check : ''}</span>
              <span class="hw-task-name">${App.esc(h.name)}</span>
              ${meta ? `<span class="hw-task-meta">${meta}</span>` : ''}
            </button>`;
        }).join('')}</div>`;
      }
    } else if (id === 'progress') {
      const pct = due.length ? Math.round((done.length / due.length) * 100) : 0;
      const r = 27;
      const c = 2 * Math.PI * r;
      const off = c - (pct / 100) * c;
      const pStreak = App.perfectStreak ? App.perfectStreak() : 0;
      body = `
        <div class="hw-prog-wrap">
          <svg class="hw-prog-ring" viewBox="0 0 68 68" aria-hidden="true">
            <circle cx="34" cy="34" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="6"/>
            <circle cx="34" cy="34" r="${r}" fill="none" stroke="var(--accent)" stroke-width="6"
              stroke-linecap="round" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"
              transform="rotate(-90 34 34)"/>
          </svg>
          <div class="hw-prog-stats">
            <div class="hw-prog-pct">${App.nf(pct)}%</div>
            <div class="hw-prog-sub">${App.nf(done.length)} / ${App.nf(due.length)} ${lbl('تکمیل‌شده', 'completed')}</div>
            <div class="hw-prog-sub">${lbl('استریک کامل:', 'Perfect streak:')} ${App.nf(pStreak)} ${lbl('روز', 'd')}</div>
          </div>
        </div>`;
    } else if (id === 'streaks') {
      const top = (App.active ? App.active() : [])
        .map((h) => ({ h, s: App.streak(h) }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 4);
      body = top.length
        ? `<div class="hw-kv-list">${top.map(({ h, s }) => `
            <div class="hw-kv">
              <span>${App.esc(h.name)}</span>
              <span class="hw-kv-val">${App.ICO.flame || ''} ${App.nf(s)} ${lbl('روز', 'd')}</span>
            </div>`).join('')}</div>`
        : `<div class="hw-empty">${lbl('هنوز استریکی ثبت نشده.', 'No active streaks yet.')}</div>`;
    } else if (id === 'reminders') {
      const rems = due.filter((h) => h.reminder).sort((a, b) => a.reminder.localeCompare(b.reminder));
      body = rems.length
        ? `<div class="hw-kv-list">${rems.map((h) => `
            <div class="hw-kv">
              <span>${App.esc(h.name)}</span>
              <span class="hw-kv-val">${h.reminder}</span>
            </div>`).join('')}</div>`
        : `<div class="hw-empty">${lbl('یادآوری برای امروز تنظیم نشده.', 'No reminders set for today.')}</div>`;
    } else if (id === 'quote') {
      const qs = App.CONST.QUOTES;
      const idx = new Date().getDate() % qs.length;
      const q = qs[idx][isFa() ? 'fa' : 'en'];
      body = `<p class="hw-quote-text">«${App.esc(q.t)}»</p><div class="hw-quote-author">— ${App.esc(q.a)}</div>`;
    } else if (id === 'shortcuts') {
      body = `
        <div class="hw-links">
          ${state.shortcuts.map((s, i) => `
            <span class="hw-link-chip">
              <a href="${App.esc(s.url)}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:none">${App.esc(s.title)}</a>
              <button type="button" class="hw-link-del" data-hw-del-link="${i}" aria-label="Remove">${App.ICO.x}</button>
            </span>`).join('')}
        </div>
        <form class="hw-link-add" id="hwLinkForm">
          <input type="text" name="title" placeholder="${lbl('عنوان', 'Title')}" required>
          <input type="url" name="url" placeholder="https://..." required>
          <button type="submit">${lbl('افزودن', 'Add')}</button>
        </form>`;
    }

    return `
      <div class="hw-card" data-hw-id="${id}" draggable="true">
        <div class="hw-head">
          <span class="hw-title">${App.ICO[def.icon] || App.ICO.sparkle}<span>${lbl(def.fa, def.en)}</span></span>
          <button type="button" class="hw-rm" data-hw-rm="${id}" title="${lbl('حذف ویجت', 'Remove widget')}" aria-label="${lbl('حذف ویجت', 'Remove widget')}">${App.ICO.x}</button>
        </div>
        ${body}
      </div>`;
  }


  let islandEnterTimer = null;
  let islandPopTimer = null;
  let islandLeaveTimer = null;
  let engMenuOpen = false;
  let engAutoCloseTimer = null;
  let engWheelLock = 0;

  function renderEnginePillHtml() {
    const idx = Math.max(0, ENGINES.findIndex((e) => e.id === state.engine));
    const cur = ENGINES[idx] || ENGINES[0];
    const others = ENGINES.filter((e) => e.id !== cur.id);
    const half = Math.ceil(others.length / 2);
    const sideA = others.slice(0, half);
    const sideB = others.slice(half);
    return `
      <div class="home-eng-wrap ${engMenuOpen ? 'open' : ''}" id="homeEngWrap" aria-label="${lbl('موتور جستجو', 'Search engine')}">
        <div class="home-eng-side is-start">
          ${sideA.map((e) => `<button type="button" class="home-eng-opt" data-home-engine="${e.id}">${e.label}</button>`).join('')}
        </div>
        <button type="button" class="home-eng-pill" id="homeEngPill" aria-expanded="${engMenuOpen ? 'true' : 'false'}" title="${lbl('کلیک یا اسکرول برای تغییر موتور جستجو', 'Click or scroll to switch search engine')}">
          <span class="home-eng-chev" aria-hidden="true">‹</span>
          <span class="home-eng-label" id="homeEngLabel">${cur.label}</span>
          <span class="home-eng-chev" aria-hidden="true">›</span>
        </button>
        <div class="home-eng-side is-end">
          ${sideB.map((e) => `<button type="button" class="home-eng-opt" data-home-engine="${e.id}">${e.label}</button>`).join('')}
        </div>
      </div>`;
  }

  function scheduleEngAutoClose(delayMs = 3400) {
    clearTimeout(engAutoCloseTimer);
    if (!engMenuOpen) return;
    engAutoCloseTimer = setTimeout(() => {
      engMenuOpen = false;
      const w = document.getElementById('homeEngWrap');
      if (w) w.classList.remove('open');
      const p = document.getElementById('homeEngPill');
      if (p) p.setAttribute('aria-expanded', 'false');
    }, delayMs);
  }

  function syncEngineUI(dir = 0) {
    const idx = Math.max(0, ENGINES.findIndex((e) => e.id === state.engine));
    const cur = ENGINES[idx] || ENGINES[0];
    const inp = document.getElementById('homeSearchInput');
    if (inp) inp.placeholder = lbl(`جستجو در ${cur.label}...`, `Search ${cur.label}...`);

    const wrap = document.getElementById('homeEngWrap');
    if (!wrap) return;
    const oldLbl = document.getElementById('homeEngLabel');
    if (dir && oldLbl) {
      oldLbl.textContent = cur.label;
      oldLbl.classList.remove('is-slide-next', 'is-slide-prev');
      void oldLbl.offsetWidth;
      oldLbl.classList.add(dir > 0 ? 'is-slide-next' : 'is-slide-prev');
    } else if (oldLbl) {
      oldLbl.textContent = cur.label;
    }

    const others = ENGINES.filter((e) => e.id !== cur.id);
    const half = Math.ceil(others.length / 2);
    const sideA = others.slice(0, half);
    const sideB = others.slice(half);
    const aEl = wrap.querySelector('.home-eng-side.is-start');
    const bEl = wrap.querySelector('.home-eng-side.is-end');
    if (aEl) aEl.innerHTML = sideA.map((e) => `<button type="button" class="home-eng-opt" data-home-engine="${e.id}">${e.label}</button>`).join('');
    if (bEl) bEl.innerHTML = sideB.map((e) => `<button type="button" class="home-eng-opt" data-home-engine="${e.id}">${e.label}</button>`).join('');
    wrap.classList.toggle('open', engMenuOpen);
    const pBtn = document.getElementById('homeEngPill');
    if (pBtn) pBtn.setAttribute('aria-expanded', engMenuOpen ? 'true' : 'false');
  }

  function cycleEngine(delta) {
    const idx = Math.max(0, ENGINES.findIndex((e) => e.id === state.engine));
    const nextIdx = (idx + delta + ENGINES.length) % ENGINES.length;
    state.engine = ENGINES[nextIdx].id;
    saveHomeState();
    syncEngineUI(delta > 0 ? 1 : -1);
    if (engMenuOpen) scheduleEngAutoClose();
  }

  function syncIslandInPlace() {
    const isl = document.getElementById('homeIsland');
    if (!isl) return;
    const curPreset = (App.S && App.S.prefs && App.S.prefs.preset) || 'academic';
    const curWall = (App.S && App.S.prefs && App.S.prefs.wallpaper) || 'none';
    isl.querySelectorAll('[data-island-preset]').forEach((b) => {
      b.classList.toggle('on', b.dataset.islandPreset === curPreset);
    });
    isl.querySelectorAll('[data-island-wmode]').forEach((b) => {
      b.classList.toggle('on', b.dataset.islandWmode === islandWallMode);
    });
    const listEl = isl.querySelector('.home-island-previews.is-walls');
    if (listEl) {
      const items = islandWallMode === 'live' ? LIVE_WALLS : STATIC_WALLS;
      listEl.innerHTML = items.map((w) => `
        <button type="button" class="home-island-card ${curWall === w.id ? 'on' : ''}" data-island-wall="${w.id}" title="${lbl(w.fa, w.en)}">
          <span class="home-island-thumb"><span class="wall-prev is-${w.id}"></span></span>
          <span class="home-island-name">${lbl(w.fa, w.en)}</span>
        </button>`).join('');
    }
    if (App.Settings && App.Settings.syncThumbs) {
      App.Settings.syncThumbs(isl);
    }
  }

  function wireIslandHover() {
    const el = document.getElementById('homeIsland');
    if (!el) return;
    el.addEventListener('pointerenter', () => {
      clearTimeout(islandLeaveTimer);
      if (el.classList.contains('open')) return;
      clearTimeout(islandPopTimer);
      clearTimeout(islandEnterTimer);
      // Stage 1: minimal pop after short hover intent
      islandPopTimer = setTimeout(() => {
        el.classList.add('pop');
      }, 150);
      // Stage 2: expand into 2-row preview drawer
      islandEnterTimer = setTimeout(() => {
        el.classList.remove('pop');
        el.classList.add('open');
      }, 270);
    });
    el.addEventListener('pointerleave', () => {
      clearTimeout(islandPopTimer);
      clearTimeout(islandEnterTimer);
      el.classList.remove('pop');
      clearTimeout(islandLeaveTimer);
      islandLeaveTimer = setTimeout(() => {
        el.classList.remove('open');
      }, 300);
    });

    // Liquid-detached Profile pill menu (delayed hover-intent + click)
    const pel = document.getElementById('homeProfWrap');
    if (pel) {
      let pOpen = null, pLeave = null;
      pel.addEventListener('pointerenter', () => {
        clearTimeout(pLeave);
        if (pel.classList.contains('open')) return;
        pOpen = setTimeout(() => pel.classList.add('open'), 180);
      });
      pel.addEventListener('pointerleave', () => {
        clearTimeout(pOpen);
        pLeave = setTimeout(() => pel.classList.remove('open'), 280);
      });
    }

    // Clock Date/Time Island
    const cel = document.getElementById('homeClockIsland');
    if (cel) {
      let cLeave = null;
      cel.addEventListener('click', (e) => {
        e.stopPropagation();
        cel.classList.toggle('open');
      });
      cel.addEventListener('pointerleave', () => {
        cLeave = setTimeout(() => cel.classList.remove('open'), 280);
      });
      cel.addEventListener('pointerenter', () => clearTimeout(cLeave));
    }

    // Engine selector wheel-scroll + auto-close hover handling
    const engWrap = document.getElementById('homeEngWrap');
    if (engWrap) {
      engWrap.addEventListener('wheel', (e) => {
        e.preventDefault();
        const now = Date.now();
        if (now - engWheelLock < 110) return;
        engWheelLock = now;
        const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) > 0 ? 1 : -1;
        cycleEngine(delta);
      }, { passive: false });
      engWrap.addEventListener('pointerenter', () => {
        clearTimeout(engAutoCloseTimer);
      });
      engWrap.addEventListener('pointerleave', () => {
        if (engMenuOpen) scheduleEngAutoClose(2400);
      });
    }
  }

  function render() {
    const root = document.getElementById('home-screen');
    if (!root) return;

    const unread = unreadCount();
    const curEngine = ENGINES.find((e) => e.id === state.engine) || ENGINES[0];

    root.innerHTML = `
      <header class="home-header">
        <div class="home-island-slot">
          <div class="home-island" id="homeIsland" aria-label="${lbl('سوییچ سریع تم و والپیپر', 'Quick theme & wallpaper switcher')}">
            <div class="home-island-head">
              <button type="button" class="home-brand" data-home-scroll="app" aria-label="Tekrar">
                ${typeof App.LOGO_WORD === 'function' ? App.LOGO_WORD(22) : (App.LOGO_WORD || 'Tekrar')}
              </button>
              <span class="home-island-hint">${lbl('تغییر سریع ظاهر', 'Quick Style')}</span>
            </div>
            <div class="home-island-drawer">
              <div class="home-island-drawer-inner">
                <div class="home-island-row">
                  <span class="home-island-label">${lbl('تم‌ها', 'Themes')}</span>
                  <div class="home-island-previews">
                    ${((App.Settings && App.Settings.THEMES) || []).map((t) => {
                      const on = ((App.S && App.S.prefs && App.S.prefs.preset) || 'academic') === t.id;
                      return `<button type="button" class="home-island-theme-pill ${on ? 'on' : ''}" data-island-preset="${t.id}">${lbl(t.fa, t.en)}</button>`;
                    }).join('')}
                  </div>
                </div>
                <div class="home-island-row">
                  <div class="home-island-row-head">
                    <span class="home-island-label">${lbl('والپیپرها', 'Wallpapers')}</span>
                    <div class="home-island-mini-seg" data-seg-id="island-wmode" role="tablist">
                      <button type="button" class="${islandWallMode === 'live' ? 'on' : ''}" data-island-wmode="live">${lbl('زنده', 'Live')}</button>
                      <button type="button" class="${islandWallMode === 'static' ? 'on' : ''}" data-island-wmode="static">${lbl('ثابت', 'Static')}</button>
                    </div>
                  </div>
                  <div class="home-island-previews is-walls">
                    ${(islandWallMode === 'live' ? LIVE_WALLS : STATIC_WALLS).map((w) => {
                      const on = ((App.S && App.S.prefs && App.S.prefs.wallpaper) || 'none') === w.id;
                      return `
                        <button type="button" class="home-island-card ${on ? 'on' : ''}" data-island-wall="${w.id}" title="${lbl(w.fa, w.en)}">
                          <span class="home-island-thumb"><span class="wall-prev is-${w.id}"></span></span>
                          <span class="home-island-name">${lbl(w.fa, w.en)}</span>
                        </button>`;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="home-actions">
          <button type="button" class="home-icon-btn" data-home-open="news" title="${lbl('اخبار و تازه‌ها', 'News & Updates')}" aria-label="${lbl('اخبار', 'News')}">
            ${App.ICO.bell}
            ${unread > 0 ? '<span class="home-badge-dot"></span>' : ''}
          </button>
          <button type="button" class="home-icon-btn" data-home-open="widgets" title="${lbl('مدیریت ویجت‌ها', 'Manage Widgets')}" aria-label="${lbl('ویجت‌ها', 'Widgets')}">
            ${App.ICO.grid || App.ICO.plus}
          </button>
          <button type="button" class="home-icon-btn" data-home-theme="1" title="${lbl('تغییر تم روشن/تاریک', 'Toggle light/dark')}" aria-label="${lbl('تغییر تم', 'Toggle theme')}">
            ${document.documentElement.getAttribute('data-theme') === 'light' ? App.ICO.moon : App.ICO.sun}
          </button>
          <div class="home-prof-wrap" id="homeProfWrap">
            <button type="button" class="home-prof-circle" data-prof-toggle="1" aria-label="${lbl('پروفایل', 'Profile')}" title="${lbl('پروفایل', 'Profile')}">
              <span class="home-prof-circle-in">${renderAvatarInner(account)}</span>
            </button>
            <div class="home-prof-drop" role="menu">
              <div style="display:flex;align-items:center;gap:10px;padding-bottom:9px;border-bottom:1px solid var(--border-subtle);margin-bottom:8px">
                <span class="home-avatar-chip">${renderAvatarInner(account)}</span>
                <div style="min-width:0;flex:1">
                  <div style="font-weight:700;font-size:var(--fs-xs);color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${App.esc(account.name || lbl('پروفایل', 'Profile'))}</div>
                  <div style="font-size:10px;color:var(--text-tertiary);direction:ltr;text-align:start">${App.esc(account.handle || '@tekrar')}</div>
                </div>
              </div>
              <div class="home-prof-stats" style="margin-bottom:8px">
                <div class="home-prof-stat">
                  <b>${(() => { const td = App.todayD(); const tk = App.dkey(td); const due = App.dueOn ? App.dueOn(td) : []; const done = due.filter((h) => App.doneAt(h, tk)); return `${App.nf(done.length)}/${App.nf(due.length)}`; })()}</b>
                  <span>${lbl('امروز', 'Today')}</span>
                </div>
                <div class="home-prof-stat">
                  <b>${App.nf(App.perfectStreak ? App.perfectStreak() : 0)} ${lbl('روز', 'd')}</b>
                  <span>${lbl('استریک کامل', 'Streak')}</span>
                </div>
              </div>
              <div class="home-prof-actions">
                <button type="button" class="home-prof-item" data-home-open="account">
                  <span class="home-prof-item-l">${App.ICO.user}<span>${lbl('پروفایل کاربری', 'Edit Profile')}</span></span>
                </button>
                <button type="button" class="home-prof-item" data-home-theme="1">
                  <span class="home-prof-item-l">${document.documentElement.getAttribute('data-theme') === 'light' ? App.ICO.moon : App.ICO.sun}<span>${lbl('حالت روشن/تاریک', 'Light / Dark')}</span></span>
                </button>
                <button type="button" class="home-prof-item" data-home-lang-toggle="1">
                  <span class="home-prof-item-l">${App.ICO.globe}<span>${lbl('تغییر زبان (EN)', 'Language (FA)')}</span></span>
                </button>
                <button type="button" class="home-prof-item" data-home-open="settings">
                  <span class="home-prof-item-l">${App.ICO.sliders}<span>${lbl('تنظیمات', 'Settings')}</span></span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      ${(() => {
        const wLayout = (App.S && App.S.prefs && App.S.prefs.homeWidgetLayout) || 'sides';
        root.setAttribute('data-wlayout', wLayout);

        const prefs = (App.S && App.S.prefs) || {};
        const clkStyle = prefs.homeClockStyle || 'digital';
        const showDate = prefs.homeShowDate !== false;
        const showGreet = prefs.homeShowGreeting !== false;
        const showEngines = prefs.homeShowEngines !== false;

        const heroAndSearch = `
          <div class="home-hero">
            ${clkStyle !== 'hidden' ? `
              <div class="home-clock-island" id="homeClockIsland" title="${lbl('مشاهده تقویم', 'View calendar')}">
                <div class="home-clock ${clkStyle === 'bold' ? 'is-bold' : ''}" id="homeClock">--:--</div>
                ${showDate ? `<div class="home-date-sub" id="homeDateSub"></div>` : ''}
                <div class="home-cal-pop" id="homeCalPop"></div>
              </div>` : ''}
            ${showGreet ? `<div class="home-greeting">${App.esc(greetingText())}</div>` : ''}
          </div>
          <div class="home-search-wrap">
            <form class="home-search-form" id="homeSearchForm">
              <span class="home-search-icon">${App.ICO.search}</span>
              <input type="search" class="home-search-input" id="homeSearchInput"
                placeholder="${lbl(`جستجو در ${curEngine.label}...`, `Search ${curEngine.label}...`)}" autocomplete="off">
              <button type="button" class="home-search-clear" id="homeSearchClear" title="${lbl('پاک کردن', 'Clear')}" aria-label="${lbl('پاک کردن', 'Clear')}">${App.ICO.x}</button>
              <button type="button" class="home-file-toggle ${directMode ? 'on' : ''}" id="homeFileToggle" title="${lbl('جستجوی دانلود مستقیم و فایل', 'Direct download file search')}" aria-label="${lbl('حالت دانلود مستقیم', 'Direct download mode')}">${App.ICO.download || '↓'}</button>
              <button type="submit" class="home-search-submit">${lbl('جستجو', 'Search')}</button>
            </form>
            ${directMode ? renderDirectFileBar() : ''}
            <div class="home-suggest" id="homeSuggest" role="listbox" hidden></div>
            ${showEngines ? renderEnginePillHtml() : ''}
            <div class="home-sres" id="homeSearchResults" hidden></div>
          </div>`;

        const manageBar = `
          <div class="home-widget-bar">
            <button type="button" class="home-ghost-btn" data-home-open="widgets">
              ${App.ICO.plus} ${lbl('افزودن یا مدیریت ویجت‌ها', 'Add or manage widgets')}
            </button>
          </div>`;

        if (wLayout === 'sides' && state.widgets.length) {
          const leftW = state.widgets.filter((_, i) => i % 2 === 0);
          const rightW = state.widgets.filter((_, i) => i % 2 === 1);
          return `
            <div class="home-stage">
              <div class="home-side-col">${leftW.map(renderWidgetCard).join('')}</div>
              <div class="home-center">${heroAndSearch}${manageBar}</div>
              <div class="home-side-col">${rightW.map(renderWidgetCard).join('')}</div>
            </div>`;
        }

        if (wLayout === 'scroll') {
          return `
            <div class="home-center">
              ${heroAndSearch}
              ${state.widgets.length ? `<div class="home-hstrip hscroll" aria-label="${lbl('ویجت‌ها', 'Widgets')}">${state.widgets.map(renderWidgetCard).join('')}</div>` : ''}
              ${manageBar}
            </div>`;
        }

        return `
          <div class="home-center">
            ${heroAndSearch}
            ${state.widgets.length ? `<div class="home-widgets">${state.widgets.map(renderWidgetCard).join('')}</div>` : ''}
            ${manageBar}
          </div>`;
      })()}

      <div class="home-scroll-cue">
        <button type="button" class="home-scroll-btn" data-home-scroll="app">
          <span>${lbl('اپلیکیشن تکرار', 'Tekrar App')}</span>
          ${App.ICO.chevDown || '↓'}
        </button>
      </div>
    `;

    updateClock();
    wireIslandHover();
    if (App.Settings && App.Settings.syncThumbs) {
      App.Settings.syncThumbs(root);
    }
  }

  function openNewsModal() {
    const panel = document.getElementById('modalPanel');
    if (!panel) return;
    App.openModal('', 'news', 'stg-panel');
    panel.innerHTML = `
      <div class="stg-head">
        <div class="stg-head-title">${App.ICO.bell}<span>${lbl('اخبار و تازه‌های تکرار', 'Tekrar News & Updates')}</span></div>
        <div style="display:flex;gap:6px;align-items:center">
          <button type="button" class="btn btn-ghost" data-home-mark-news="1">${lbl('خواندم همه را', 'Mark all read')}</button>
          <button type="button" class="icon-btn" data-action="scrim-modal" aria-label="${lbl('بستن', 'Close')}">${App.ICO.x}</button>
        </div>
      </div>
      <div class="stg-body">
        <div class="hp-list">
          ${NEWS_ITEMS.map((n) => {
            const read = state.readNews.includes(n.id);
            return `
              <div class="hp-news-item ${read ? 'read' : 'unread'}" data-home-read-news="${n.id}">
                <div class="hp-news-meta">
                  <span>${lbl(n.dateFa, n.dateEn)}</span>
                  <span>${read ? lbl('خوانده‌شده', 'Read') : lbl('جدید', 'New')}</span>
                </div>
                <div class="hp-news-title">${lbl(n.titleFa, n.titleEn)}</div>
                <div class="hp-news-body">${lbl(n.bodyFa, n.bodyEn)}</div>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function openWidgetsModal() {
    const panel = document.getElementById('modalPanel');
    if (!panel) return;
    App.openModal('', 'widgets', 'stg-panel widget-modal-panel');
    panel.innerHTML = `
      <div class="stg-head">
        <div class="stg-head-title">${App.ICO.plus}<span>${lbl('مدیریت ویجت‌های صفحه اصلی', 'Manage Homepage Widgets')}</span></div>
        <button type="button" class="icon-btn" data-action="scrim-modal" aria-label="${lbl('بستن', 'Close')}">${App.ICO.x}</button>
      </div>
      <div class="stg-body">
        <div class="hp-wpreview-grid">
          ${WIDGET_DEFS.map((w) => {
            const on = state.widgets.includes(w.id);
            return `
              <div class="hp-wpreview-item">
                ${renderWidgetCard(w.id)}
                <button type="button" class="hp-wcircle-btn ${on ? 'on' : ''}" data-home-wtoggle="${w.id}" aria-label="${on ? lbl('حذف', 'Remove') : lbl('افزودن', 'Add')}" title="${on ? lbl('حذف', 'Remove') : lbl('افزودن', 'Add')}">
                  ${App.ICO.plus}
                </button>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function openAccountModal() {
    const panel = document.getElementById('modalPanel');
    if (!panel) return;
    App.openModal('', 'account', 'stg-panel');
    panel.innerHTML = `
      <div class="stg-head">
        <div class="stg-head-title">${App.ICO.user || App.ICO.sparkle}<span>${lbl('پروفایل کاربری', 'User Profile')}</span></div>
        <button type="button" class="icon-btn" data-action="scrim-modal" aria-label="${lbl('بستن', 'Close')}">${App.ICO.x}</button>
      </div>
      <div class="stg-body">
        <div class="hp-account-card">
          <div class="hp-account-avatar" style="background:${account.color || '#4c6491'}">${App.esc(initials(account.name))}</div>
          <div>
            <div style="font-weight:700;font-size:var(--fs-base)">${App.esc(account.name || lbl('کاربر مهمان', 'Guest'))}</div>
            <div style="font-size:var(--fs-xs);color:var(--text-tertiary)">${App.esc(account.handle || '@guest')} · ${lbl('ذخیره محلی در مرورگر', 'Stored locally')}</div>
          </div>
        </div>
        <form id="homeAccountForm" style="display:flex;flex-direction:column;gap:12px">
          <div class="hp-form-field">
            <label>${lbl('نام نمایشی', 'Display Name')}</label>
            <input type="text" name="name" value="${App.esc(account.name || '')}" required maxlength="32">
          </div>
          <div class="hp-form-field">
            <label>${lbl('شناسه / ایمیل', 'Handle / Email')}</label>
            <input type="text" name="handle" value="${App.esc(account.handle || '')}" maxlength="48">
          </div>
          <div class="hp-form-field">
            <label>${lbl('رنگ آواتار', 'Avatar Color')}</label>
            <div class="hp-color-dots">
              ${AVATAR_COLORS.map((c) => `
                <button type="button" class="hp-color-dot ${account.color === c ? 'on' : ''}" style="background:${c}" data-home-acolor="${c}"></button>
              `).join('')}
            </div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:4px">
            ${account.signedIn ? `<button type="button" class="btn btn-ghost" data-home-signout="1">${lbl('بازنشانی پروفایل', 'Reset Profile')}</button>` : ''}
            <button type="submit" class="btn btn-primary">${lbl('ذخیره پروفایل', 'Save Profile')}</button>
          </div>
        </form>
      </div>
    `;
  }

  // ---- Smooth Scroll-Snap Controller between Homepage & App ----

  function captureWidgetRects() {
    const map = new Map();
    document.querySelectorAll('#home-screen .hw-card[data-hw-id]').forEach((el) => {
      map.set(el.dataset.hwId, el.getBoundingClientRect());
    });
    return map;
  }

  function animateWidgetFlip(prevRects, enteringId) {
    requestAnimationFrame(() => {
      document.querySelectorAll('#home-screen .hw-card[data-hw-id]').forEach((el) => {
        const id = el.dataset.hwId;
        if (enteringId && id === enteringId) {
          el.classList.add('is-entering');
          el.addEventListener('animationend', () => el.classList.remove('is-entering'), { once: true });
          return;
        }
        const prev = prevRects && prevRects.get(id);
        if (!prev) return;
        const next = el.getBoundingClientRect();
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        el.getBoundingClientRect(); // force reflow
        el.style.transition = 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = '';
        setTimeout(() => { el.style.transition = ''; }, 360);
      });
    });
  }

  function initScrollSnap() {
    const appShell = document.getElementById('app-shell');
    const homeScreen = document.getElementById('home-screen');
    if (!appShell || !homeScreen) return;

    const mobileMQ = typeof matchMedia === 'function' ? matchMedia('(max-width: 768px)') : null;
    const syncMobileStandalone = () => {
      if (mobileMQ && mobileMQ.matches) {
        document.body.classList.add('in-app');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return true;
      }
      return false;
    };
    syncMobileStandalone();
    if (mobileMQ && mobileMQ.addEventListener) {
      mobileMQ.addEventListener('change', () => {
        if (!syncMobileStandalone()) {
          const h = homeScreen.offsetHeight || window.innerHeight;
          document.body.classList.toggle('in-app', window.scrollY > h * 0.45);
        }
      });
    }

    // Toggle body.in-app cleanly using IntersectionObserver (desktop only)
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (mobileMQ && mobileMQ.matches) {
            document.body.classList.add('in-app');
            return;
          }
          const entry = entries[0];
          document.body.classList.toggle('in-app', !entry.isIntersecting || entry.intersectionRatio < 0.45);
        },
        { threshold: [0, 0.45, 1] }
      );
      io.observe(homeScreen);
    }

    // Smooth directional scroll-assist between Homepage and App (never stuck halfway)
    let snapTimer = null;
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const dir = y > lastY ? 1 : -1;
        lastY = y;
        clearTimeout(snapTimer);
        snapTimer = setTimeout(() => {
          if (mobileMQ && mobileMQ.matches) return;
          if (document.documentElement.classList.contains('lock')) return;
          const h = homeScreen.offsetHeight || window.innerHeight;
          if (y > 28 && y < h - 28) {
            // Assist in the direction the user was already scrolling
            const goApp = dir > 0 ? y > h * 0.16 : y > h * 0.78;
            window.scrollTo({ top: goApp ? h : 0, behavior: 'smooth' });
          }
        }, 120);
      });
    }, { passive: true });
  }

  function scrollToSection(which) {
    const el = which === 'app' ? document.getElementById('app-shell') : document.getElementById('home-screen');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      const iwm = e.target.closest('[data-island-wmode]');
      if (iwm) {
        islandWallMode = iwm.dataset.islandWmode;
        syncIslandInPlace();
        return;
      }

      if (e.target.closest('[data-prof-toggle]')) {
        const pel = document.getElementById('homeProfWrap');
        if (pel) pel.classList.toggle('open');
        return;
      }

      if (e.target.closest('[data-home-lang-toggle]')) {
        App.S.prefs.lang = App.L() === 'fa' ? 'en' : 'fa';
        App.applyPrefs();
        App.save();
        App.buildChrome();
        App.refresh();
        render();
        return;
      }

      const ipBtn = e.target.closest('[data-island-preset]');
      if (ipBtn) {
        const nextPreset = ipBtn.dataset.islandPreset;
        App.S.prefs.preset = nextPreset;
        if (nextPreset === 'cosmic') App.S.prefs.theme = 'dark';
        App.save();
        if (App.Settings) App.Settings.applyThemePrefs();
        if (App.buildChrome) App.buildChrome();
        syncIslandInPlace();
        return;
      }

      const iwBtn = e.target.closest('[data-island-wall]');
      if (iwBtn) {
        App.S.prefs.wallpaper = iwBtn.dataset.islandWall;
        App.save();
        if (App.Wallpaper) App.Wallpaper.apply(true);
        syncIslandInPlace();
        return;
      }

      const scrollBtn = e.target.closest('[data-home-scroll]');
      if (scrollBtn) {
        scrollToSection(scrollBtn.dataset.homeScroll);
        return;
      }

      const openBtn = e.target.closest('[data-home-open]');
      if (openBtn) {
        const w = openBtn.dataset.homeOpen;
        if (w === 'settings' && App.Settings) App.Settings.open('appearance');
        else if (w === 'news') openNewsModal();
        else if (w === 'widgets') openWidgetsModal();
        else if (w === 'account' && App.Settings) App.Settings.open('profile');
        return;
      }

      if (e.target.closest('[data-home-theme]')) {
        const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = cur === 'light' ? 'dark' : 'light';
        if (App.S.prefs.preset === 'cosmic') App.S.prefs.preset = 'academic';
        App.S.prefs.themeMode = next;
        App.S.prefs.theme = next;
        App.save();
        if (App.Settings) App.Settings.applyThemePrefs();
        render();
        return;
      }

      if (e.target.closest('#homeEngPill')) {
        hideSuggest(true);
        engMenuOpen = !engMenuOpen;
        syncEngineUI(0);
        if (engMenuOpen) scheduleEngAutoClose(3500);
        else clearTimeout(engAutoCloseTimer);
        return;
      }

      const engBtn = e.target.closest('[data-home-engine]');
      if (engBtn) {
        state.engine = engBtn.dataset.homeEngine;
        saveHomeState();
        engMenuOpen = false;
        clearTimeout(engAutoCloseTimer);
        syncEngineUI(1);
        const inp = document.getElementById('homeSearchInput');
        if (inp) inp.focus();
        return;
      }

      if (engMenuOpen && !e.target.closest('#homeEngWrap')) {
        engMenuOpen = false;
        clearTimeout(engAutoCloseTimer);
        syncEngineUI(0);
      }

      const rmW = e.target.closest('[data-hw-rm]');
      if (rmW) {
        const targetId = rmW.dataset.hwRm;
        const cardEl = rmW.closest('.hw-card');
        const finishRemove = () => {
          const prev = captureWidgetRects();
          state.widgets = state.widgets.filter((id) => id !== targetId);
          saveHomeState();
          render();
          animateWidgetFlip(prev);
        };
        if (cardEl) {
          cardEl.classList.add('is-leaving');
          setTimeout(finishRemove, 220);
        } else {
          finishRemove();
        }
        return;
      }

      const togW = e.target.closest('[data-home-wtoggle]');
      if (togW) {
        const id = togW.dataset.homeWtoggle;
        const nowOn = !state.widgets.includes(id);
        const prev = captureWidgetRects();
        if (nowOn) state.widgets.push(id);
        else state.widgets = state.widgets.filter((x) => x !== id);
        saveHomeState();
        togW.classList.toggle('on', nowOn);
        togW.title = nowOn ? lbl('حذف', 'Remove') : lbl('افزودن', 'Add');
        render();
        animateWidgetFlip(prev, nowOn ? id : null);
        return;
      }

      const togHabit = e.target.closest('[data-hw-toggle]');
      if (togHabit) {
        const id = togHabit.dataset.hwToggle;
        if (typeof App.toggleCheck === 'function') {
          App.toggleCheck(id, App.dkey(App.todayD()), togHabit);
        }
        return;
      }

      const delLink = e.target.closest('[data-hw-del-link]');
      if (delLink) {
        const i = Number(delLink.dataset.hwDelLink);
        state.shortcuts.splice(i, 1);
        saveHomeState();
        render();
        return;
      }

      if (e.target.closest('[data-home-mark-news]')) {
        state.readNews = NEWS_ITEMS.map((n) => n.id);
        saveHomeState();
        render();
        openNewsModal();
        return;
      }

      const newsCard = e.target.closest('[data-home-read-news]');
      if (newsCard) {
        const id = newsCard.dataset.homeReadNews;
        if (!state.readNews.includes(id)) {
          state.readNews.push(id);
          saveHomeState();
          render();
          openNewsModal();
        }
        return;
      }

      const acDot = e.target.closest('[data-home-acolor]');
      if (acDot) {
        account.color = acDot.dataset.homeAcolor;
        saveAccount(account);
        openAccountModal();
        render();
        return;
      }

      if (e.target.closest('[data-home-signout]')) {
        account.signedIn = false;
        saveAccount(account);
        App.closeModal();
        render();
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'homeSearchForm') {
        e.preventDefault();
        const inp = document.getElementById('homeSearchInput');
        const q = (inp && inp.value || '').trim();
        if (!q) return;
        hideSuggest(true);
        const eng = ENGINES.find((x) => x.id === state.engine) || ENGINES[0];
        openSearchForEngine(q, eng);
        return;
      }

      if (e.target && e.target.id === 'hwLinkForm') {
        e.preventDefault();
        const fd = new FormData(e.target);
        const title = String(fd.get('title') || '').trim().slice(0, 24);
        const url = String(fd.get('url') || '').trim();
        if (title && url) {
          state.shortcuts.push({ title, url });
          saveHomeState();
          render();
        }
        return;
      }

      if (e.target && e.target.id === 'homeAccountForm') {
        e.preventDefault();
        const fd = new FormData(e.target);
        account.name = String(fd.get('name') || '').trim().slice(0, 32) || 'User';
        account.handle = String(fd.get('handle') || '').trim().slice(0, 48);
        account.signedIn = true;
        saveAccount(account);
        App.closeModal();
        render();
        App.toast(lbl('حساب کاربری ذخیره شد', 'Account saved'), 'ok');
      }
    });
  }


  function maybeShowCookieBar() {
    if (!App.Settings || !App.Settings.loadCookiePrefs) return;
    const prefs = App.Settings.loadCookiePrefs();
    if (prefs.decided || document.getElementById('tkCookieBar')) return;
    const bar = document.createElement('div');
    bar.className = 'tk-cookie-bar';
    bar.id = 'tkCookieBar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', lbl('تنظیمات کوکی', 'Cookie preferences'));
    bar.innerHTML = `
      <div class="tk-cookie-head">${App.ICO.cookie || App.ICO.shield}<span>${lbl('حریم خصوصی و کوکی‌ها', 'Privacy & Local Storage')}</span></div>
      <div class="tk-cookie-text">${lbl(
        'تکرار تمام عادت‌ها، تم و تنظیمات شما را فقط به صورت محلی در مرورگر ذخیره می‌کند و هیچ داده‌ای ارسال نمی‌شود.',
        'Tekrar keeps all your habits, theme, and settings stored locally in your browser. Nothing leaves your device.'
      )}</div>
      <div class="tk-cookie-actions">
        <button type="button" class="btn btn-ghost" id="tkCookieCustom">${lbl('تنظیمات', 'Customize')}</button>
        <button type="button" class="btn btn-primary" id="tkCookieAccept">${lbl('تأیید', 'Accept')}</button>
      </div>
    `;
    document.body.appendChild(bar);
    bar.querySelector('#tkCookieCustom').addEventListener('click', () => {
      if (App.Settings) App.Settings.open('cookies');
    });
    bar.querySelector('#tkCookieAccept').addEventListener('click', () => {
      prefs.decided = true;
      App.Settings.saveCookiePrefs(prefs);
      bar.remove();
    });
  }


    // Manual Drag-and-Drop Reordering for Homepage Widgets
    document.addEventListener('dragstart', (e) => {
      const card = e.target.closest('.hw-card[data-hw-id]');
      if (!card || card.closest('#modalOv')) return;
      dragWidgetId = card.dataset.hwId;
      card.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', dragWidgetId);
      }
    });

    document.addEventListener('dragover', (e) => {
      if (!dragWidgetId) return;
      const card = e.target.closest('.hw-card[data-hw-id]');
      if (!card || card.closest('#modalOv') || card.dataset.hwId === dragWidgetId) return;
      e.preventDefault();
      document.querySelectorAll('.hw-card.drag-over').forEach((c) => c.classList.remove('drag-over'));
      card.classList.add('drag-over');
    });

    document.addEventListener('drop', (e) => {
      if (!dragWidgetId) return;
      const card = e.target.closest('.hw-card[data-hw-id]');
      if (!card || card.closest('#modalOv')) return;
      e.preventDefault();
      const targetId = card.dataset.hwId;
      if (targetId && targetId !== dragWidgetId) {
        const fromIdx = state.widgets.indexOf(dragWidgetId);
        const toIdx = state.widgets.indexOf(targetId);
        if (fromIdx !== -1 && toIdx !== -1) {
          const prev = captureWidgetRects();
          const [moved] = state.widgets.splice(fromIdx, 1);
          state.widgets.splice(toIdx, 0, moved);
          saveHomeState();
          render();
          animateWidgetFlip(prev);
        }
      }
    });

    document.addEventListener('dragend', () => {
      dragWidgetId = null;
      document.querySelectorAll('.hw-card.dragging, .hw-card.drag-over').forEach((c) => {
        c.classList.remove('dragging', 'drag-over');
      });
    });


  let suggestTimer = null;
  let suggestCtrl = null;
  let suggestItems = [];
  let suggestIdx = -1;
  let lastSuggestQuery = '';


  // Bilingual +18 / explicit content guard for Wikipedia previews & suggestions
  const NSFW_TERMS = [
    'واژن', 'آلت تناسلی', 'پستان', 'پورن', 'پورنوگرافی', 'سکس', 'جنسی', 'هم‌خوابگی',
    'مقاربت', 'خودارضایی', 'ارگاسم', 'آمیزش', 'شهوت', 'کاندوم', 'فحشا', 'تن‌فروشی',
    'برهنه', 'لخت', 'اسکورت', 'سینه زنانه', 'بیضه', 'منی', 'پروستات', 'کلیتوریس',
    'بکارت', 'پرده بکارت', 'قاعدگی', 'عادت ماهانه', 'زنا', 'لواط', 'همجنس‌گرایی',
    'porn', 'pornography', 'nsfw', 'xxx', 'sex', 'sexual', 'vagina', 'penis',
    'breast', 'erotic', 'nudity', 'nude', 'orgasm', 'masturbation', 'intercourse',
    'prostitution', 'hentai', 'fetish', 'genital', 'clitoris', 'testicle', 'semen',
    'condom', 'adult film', 'onlyfans'
  ];

  function isSafeSearchItem(title, snippet = '') {
    const hay = `${title || ''} ${snippet || ''}`.toLowerCase();
    if (!hay.trim()) return true;
    for (const term of NSFW_TERMS) {
      if (hay.includes(term)) return false;
    }
    return true;
  }

  function renderDirectFileBar() {
    return `
      <div class="home-file-bar" id="homeFileBar">
        <div class="home-file-types">
          ${FILE_TYPES.map((ft) => `<button type="button" class="home-file-chip ${directType === ft.id ? 'on' : ''}" data-file-type="${ft.id}">${lbl(ft.fa, ft.en)}</button>`).join('')}
        </div>
        <div class="home-file-meta">
          <button type="button" class="home-file-mode ${directRelaxed ? 'on' : ''}" id="homeFileStrict" title="${lbl('فیلتر آسان برای سایت‌های فارسی بهینه‌تر است', 'Relaxed filter works better for Persian sites')}">
            ${directRelaxed ? lbl('فیلتر: آسان (فارسی)', 'Filter: Relaxed') : lbl('فیلتر: سخت‌گیر (دایرکتوری)', 'Filter: Strict')}
          </button>
        </div>
      </div>`;
  }

  function buildDirectSearchUrl(q, engId) {
    const ft = FILE_TYPES.find((x) => x.id === directType) || FILE_TYPES[0];
    const hasFa = /[\u0600-\u06FF]/.test(q);
    if (engId === 'filepursuit') {
      return `https://filepursuit.com/search/${encodeURIComponent(q).replace(/%20/g, '+')}/type/${ft.fp || 'all'}`;
    }
    let dork = q.trim();
    if (ft.exts) {
      dork += directRelaxed ? ` (${ft.exts})` : ` +(${ft.exts})`;
    }
    if (directRelaxed) {
      // Relaxed: keeps Persian download portals (Soft98, Downloadha, WP/PHP/HTML) intact!
      dork += hasFa
        ? ' ("لینک مستقیم" OR "دانلود مستقیم" OR inurl:dl OR inurl:download OR intitle:"index of")'
        : ' (intitle:"index of" OR inurl:dl OR inurl:download)';
    } else {
      // Classic strict open-directory dork
      dork += ' -inurl:(jsp|pl|php|html|aspx|htm|cf|shtml) intitle:index.of -inurl:(listen77|mp3raid|mp3toss|mp3drug|index_of|index-of|wallywashis|downloadmana)';
    }
    const baseMap = {
      google: 'https://www.google.com/search?q=',
      startpage: 'https://www.startpage.com/do/dsearch?query=',
      bing: 'https://www.bing.com/search?q=',
      duckduckgo: 'https://duckduckgo.com/?q=',
    };
    return (baseMap[engId] || baseMap.google) + encodeURIComponent(dork);
  }

  function openSearchForEngine(q, eng) {
    hideSuggest(true);
    if (directMode) {
      window.open(buildDirectSearchUrl(q, eng.id), '_blank', 'noopener,noreferrer');
      return;
    }
    const inApp = !App.S || !App.S.prefs || App.S.prefs.homeInAppSearch !== false;
    if (inApp && App.SearchPage && App.SearchPage.open) {
      App.SearchPage.open(q, eng.id === 'wikipedia' ? 'wiki' : 'all');
      return;
    }
    // Only Wikipedia previews directly in-app; all other engines open in a new tab
    const wikiInApp = !App.S || !App.S.prefs || App.S.prefs.homeInAppSearch !== false;
    if (eng.id === 'wikipedia' && wikiInApp) {
      runInAppSearch(q, eng);
    } else {
      window.open(engineSearchUrl(eng, q), '_blank', 'noopener,noreferrer');
    }
  }

  function fetchWithTimeout(url, timeoutMs = 3800, externalSignal = null) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const onAbort = () => ctrl.abort();
    if (externalSignal) {
      if (externalSignal.aborted) ctrl.abort();
      else externalSignal.addEventListener('abort', onAbort, { once: true });
    }
    return fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json, text/plain, */*' } })
      .finally(() => {
        clearTimeout(timer);
        if (externalSignal) externalSignal.removeEventListener('abort', onAbort);
      });
  }

  function parseSuggestPayload(data) {
    // OpenSearch format: [query, ["item1", "item2", ...]]
    if (Array.isArray(data)) {
      if (data.length >= 2 && Array.isArray(data[1])) {
        return data[1].map((x) => String(typeof x === 'string' ? x : (x && (x.phrase || x.title || x.value || x.q)) || '').trim()).filter(Boolean);
      }
      return data.map((x) => String(typeof x === 'string' ? x : (x && (x.phrase || x.title || x.value || x.q)) || '').trim()).filter(Boolean);
    }
    if (data && typeof data === 'object') {
      const arr = data.suggestions || data.results || data.items || [];
      if (Array.isArray(arr)) {
        return arr.map((x) => String(typeof x === 'string' ? x : (x && (x.phrase || x.title || x.value || x.q)) || '').trim()).filter(Boolean);
      }
    }
    return [];
  }

  function smoothShowBox(box) {
    if (!box) return;
    if (box._hideTimer) { clearTimeout(box._hideTimer); box._hideTimer = null; }
    box.hidden = false;
    box.classList.remove('is-closing');
    requestAnimationFrame(() => box.classList.add('is-open'));
  }

  function smoothHideBox(box, clearHtml = false) {
    if (!box || box.hidden) return;
    box.classList.remove('is-open');
    box.classList.add('is-closing');
    if (box._hideTimer) clearTimeout(box._hideTimer);
    box._hideTimer = setTimeout(() => {
      box.hidden = true;
      box.classList.remove('is-closing');
      if (clearHtml) box.innerHTML = '';
      box._hideTimer = null;
    }, 190);
  }

  function hideSuggest(cancelPending = false) {
    if (cancelPending) {
      clearTimeout(suggestTimer);
      if (suggestCtrl) {
        try { suggestCtrl.abort(); } catch {}
        suggestCtrl = null;
      }
    }
    smoothHideBox(document.getElementById('homeSuggest'), false);
    suggestIdx = -1;
  }

  function renderSuggest(items) {
    const box = document.getElementById('homeSuggest');
    if (!box) return;
    suggestItems = items;
    suggestIdx = -1;
    if (!items.length) {
      smoothHideBox(box, true);
      return;
    }
    smoothShowBox(box);
    box.innerHTML = items.map((it, i) => `
      <button type="button" class="home-suggest-item" role="option" data-suggest-idx="${i}">
        <span class="home-suggest-ico">${it.local ? App.ICO.check : App.ICO.search}</span>
        <span class="home-suggest-text">${App.esc(it.text)}</span>
        <span class="home-suggest-src">${App.esc(it.src)}</span>
      </button>`).join('');
  }

  function setSuggestActive(idx) {
    const box = document.getElementById('homeSuggest');
    if (!box || box.hidden || !suggestItems.length) return;
    const total = suggestItems.length;
    suggestIdx = ((idx % total) + total) % total;
    box.querySelectorAll('.home-suggest-item').forEach((el, i) => {
      el.classList.toggle('active', i === suggestIdx);
    });
    const inp = document.getElementById('homeSearchInput');
    if (inp && suggestItems[suggestIdx]) inp.value = suggestItems[suggestIdx].text;
  }

  function applySuggestion(item) {
    const inp = document.getElementById('homeSearchInput');
    if (inp) inp.value = item.text;
    hideSuggest();
    if (item.local) {
      scrollToSection('app');
      return;
    }
    const eng = ENGINES.find((x) => x.id === state.engine) || ENGINES[0];
    openSearchForEngine(item.text, eng);
  }

  async function fetchSuggestions(q) {
    if (App.S && App.S.prefs && App.S.prefs.homeSuggest === false) {
      hideSuggest();
      return;
    }
    if (suggestCtrl) suggestCtrl.abort();
    suggestCtrl = new AbortController();
    const signal = suggestCtrl.signal;
    lastSuggestQuery = q;

    const merged = [];
    const seen = new Set();
    const pushItem = (text, src, local = false) => {
      const clean = String(text || '').trim();
      if (!clean) return;
      if (!local && !isSafeSearchItem(clean)) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      merged.push({ text: clean, src, local });
    };

    // 1. Instant local Tekrar habit matches
    const ql = q.toLowerCase();
    (App.active ? App.active() : []).forEach((h) => {
      if ((h.name || '').toLowerCase().includes(ql)) {
        pushItem(h.name, lbl('تکرار', 'Tekrar'), true);
      }
    });
    const sresNow = document.getElementById('homeSearchResults');
    if (merged.length && (!sresNow || sresNow.hidden)) renderSuggest(merged.slice(0, 7));

    // 2. Bertina Persian autocomplete via Vite same-origin proxy (zero CORS errors)
    let gotRemote = false;
    try {
      const res = await fetchWithTimeout(`${BERTINA_SUGGEST_PROXY}${encodeURIComponent(q)}`, 3600, signal);
      const ctype = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && ctype.includes('json')) {
        const data = await res.json();
        const list = parseSuggestPayload(data);
        if (list.length) {
          gotRemote = true;
          list.slice(0, 6).forEach((s) => pushItem(s, lbl('برتینا', 'Bertina')));
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError' && signal.aborted) return;
    }

    // 3. Fallback: Wikipedia OpenSearch JSON API (CORS-enabled with origin=*)
    if (!gotRemote && !signal.aborted) {
      try {
        const hasFa = /[\u0600-\u06FF]/.test(q);
        const langHost = hasFa ? 'fa' : 'en';
        const res = await fetchWithTimeout(
          `https://${langHost}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=6&namespace=0&format=json&origin=*`,
          3000,
          signal
        );
        if (res.ok) {
          const data = await res.json();
          const list = parseSuggestPayload(data);
          list.slice(0, 6).forEach((s) => pushItem(s, lbl('ویکی‌پدیا', 'Wikipedia')));
        }
      } catch (err) {
        if (err && err.name === 'AbortError' && signal.aborted) return;
      }
    }

    const sres = document.getElementById('homeSearchResults');
    if (signal.aborted || lastSuggestQuery !== q || (sres && !sres.hidden)) return;
    const inp = document.getElementById('homeSearchInput');
    if (!inp || document.activeElement !== inp) return;
    renderSuggest(merged.slice(0, 7));
  }

  function wireSuggestEvents() {
    document.addEventListener('input', (e) => {
      if (!e.target || e.target.id !== 'homeSearchInput') return;
      const q = e.target.value.trim();
      clearTimeout(suggestTimer);
      if (q.length < 2) {
        if (suggestCtrl) suggestCtrl.abort();
        hideSuggest();
        return;
      }
      suggestTimer = setTimeout(() => fetchSuggestions(q), 220);
    });

    document.addEventListener('keydown', (e) => {
      if (!e.target || e.target.id !== 'homeSearchInput') return;
      const box = document.getElementById('homeSuggest');
      if (!box || box.hidden) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSuggestActive(suggestIdx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSuggestActive(suggestIdx - 1);
      } else if (e.key === 'Escape') {
        hideSuggest();
      } else if (e.key === 'Enter' && suggestIdx >= 0 && suggestItems[suggestIdx]) {
        e.preventDefault();
        applySuggestion(suggestItems[suggestIdx]);
      }
    });

    // Use pointerdown so suggestion selection never loses a race with input blur
    document.addEventListener('pointerdown', (e) => {
      const sBtn = e.target.closest('[data-suggest-idx]');
      if (sBtn) {
        e.preventDefault();
        const idx = Number(sBtn.dataset.suggestIdx);
        if (suggestItems[idx]) applySuggestion(suggestItems[idx]);
      }
    });

    document.addEventListener('focusin', (e) => {
      if (!e.target || e.target.id !== 'homeSearchInput') return;
      const q = e.target.value.trim();
      const sres = document.getElementById('homeSearchResults');
      if (q.length >= 2 && (!sres || sres.hidden) && suggestItems.length && lastSuggestQuery === q) {
        renderSuggest(suggestItems);
      }
    });

    document.addEventListener('focusout', (e) => {
      if (!e.target || e.target.id !== 'homeSearchInput') return;
      setTimeout(() => {
        const wrap = document.querySelector('.home-search-wrap');
        if (!wrap || !wrap.contains(document.activeElement)) {
          hideSuggest(false);
        }
      }, 180);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('#homeFileToggle')) {
        const opening = !directMode;
        hideSuggest(true);
        smoothHideBox(document.getElementById('homeSearchResults'), false);
        if (!opening) {
          const oldBar = document.getElementById('homeFileBar');
          directMode = false;
          if (oldBar) {
            oldBar.classList.add('is-closing');
            setTimeout(() => {
              render();
              const inp = document.getElementById('homeSearchInput');
              if (inp) inp.focus();
            }, 180);
            return;
          }
        }
        directMode = opening;
        render();
        if (opening) {
          const bar = document.getElementById('homeFileBar');
          if (bar) {
            bar.classList.add('is-entering');
            setTimeout(() => bar.classList.remove('is-entering'), 260);
          }
        }
        const inp = document.getElementById('homeSearchInput');
        if (inp) inp.focus();
        return;
      }
      const ftBtn = e.target.closest('[data-file-type]');
      if (ftBtn) {
        directType = ftBtn.dataset.fileType;
        hideSuggest(true);
        const bar = document.getElementById('homeFileBar');
        if (bar) {
          bar.querySelectorAll('[data-file-type]').forEach((b) => {
            b.classList.toggle('on', b.dataset.fileType === directType);
          });
        }
        const inp = document.getElementById('homeSearchInput');
        if (inp) inp.focus();
        return;
      }
      if (e.target.closest('#homeFileStrict')) {
        directRelaxed = !directRelaxed;
        const btn = document.getElementById('homeFileStrict');
        if (btn) {
          btn.classList.toggle('on', directRelaxed);
          btn.textContent = directRelaxed ? lbl('فیلتر: آسان (فارسی)', 'Filter: Relaxed') : lbl('فیلتر: سخت‌گیر (دایرکتوری)', 'Filter: Strict');
        }
        return;
      }
      if (!e.target.closest('.home-search-wrap')) hideSuggest(false);
    });
  }
  function engineSearchUrl(eng, q) {
    return eng.url + encodeURIComponent(q);
  }

  function renderSearch404(q, eng) {
    const url = engineSearchUrl(eng, q);
    return `
      <div class="home-sres-404">
        <svg class="home-404-svg" viewBox="0 0 118 76" aria-hidden="true">
          <g class="home-404-orbit">
            <ellipse cx="59" cy="38" rx="44" ry="18" fill="none" stroke="var(--border-strong)" stroke-dasharray="4 5"/>
            <circle cx="15" cy="38" r="3" fill="var(--accent)"/>
          </g>
          <g class="home-404-glass">
            <circle cx="54" cy="34" r="16" fill="var(--surface-raised)" stroke="var(--accent)" stroke-width="2.5"/>
            <line x1="66" y1="46" x2="77" y2="57" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
            <text x="54" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text-primary)" class="home-404-pulse">404</text>
          </g>
        </svg>
        <div class="home-404-title">${lbl('نتیجه‌ای پیدا نشد', 'No results found')}</div>
        <div class="home-404-sub">${lbl(`برای «${App.esc(q)}» موردی در منابع داخلی پیدا نشد.`, `Nothing matched "${App.esc(q)}" in the in-app index.`)}</div>
        <a class="home-sres-ext" href="${url}" target="_blank" rel="noopener noreferrer">${lbl(`جستجو در ${eng.label}`, `Search on ${eng.label}`)} ↗</a>
      </div>`;
  }

  async function runInAppSearch(q, eng) {
    hideSuggest(true);
    const box = document.getElementById('homeSearchResults');
    if (!box) return;
    smoothShowBox(box);
    const extUrl = engineSearchUrl(eng, q);
    box.innerHTML = `
      <div class="home-sres-head">
        <span>${lbl(`در حال جستجو برای «${App.esc(q)}»...`, `Searching for "${App.esc(q)}"...`)}</span>
        <div class="home-sres-actions">
          <a class="home-sres-ext" href="${extUrl}" target="_blank" rel="noopener noreferrer">${eng.label} ↗</a>
          <button type="button" class="icon-btn" style="width:24px;height:24px" id="homeSresClose" aria-label="Close">${App.ICO.x}</button>
        </div>
      </div>
      <div class="home-sres-loading">
        <div class="tk-sk-box home-sres-skel"></div>
        <div class="tk-sk-box home-sres-skel"></div>
      </div>`;
    box.querySelector('#homeSresClose')?.addEventListener('click', () => { smoothHideBox(box, false); });

    const results = [];
    // 1. Local Tekrar habits
    const ql = q.toLowerCase();
    (App.active ? App.active() : []).forEach((h) => {
      if ((h.name || '').toLowerCase().includes(ql) || (h.note || '').toLowerCase().includes(ql)) {
        results.push({
          title: h.name,
          snip: h.note || lbl('عادت فعال در تکرار', 'Active habit in Tekrar'),
          url: '#app-shell',
          local: true,
          src: lbl('تکرار', 'Tekrar'),
        });
      }
    });

    const hasFa = /[\u0600-\u06FF]/.test(q);
    let usedSourceNote = eng.label;
    // 2. Wikipedia live CORS-friendly JSON API (fallback / enrichment)
    if (results.length < 4) {
      try {
        const langHost = hasFa ? 'fa' : 'en';
        const res = await fetchWithTimeout(
          `https://${langHost}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&utf8=&format=json&origin=*`,
          3500
        );
        if (res.ok) {
          const data = await res.json();
          const hits = (data.query && data.query.search) || [];
          hits.forEach((h) => {
            const cleanSnip = String(h.snippet || '').replace(/<[^>]+>/g, '');
            if (!isSafeSearchItem(h.title, cleanSnip)) return;
            results.push({
              title: h.title,
              snip: cleanSnip,
              url: `https://${langHost}.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
              src: 'Wikipedia',
            });
          });
        }
      } catch {}
    }

    // 4. DuckDuckGo Instant Answer JSON fallback (no key required)
    if (results.length < 3) {
      try {
        const res = await fetchWithTimeout(
          `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`,
          3200
        );
        if (res.ok) {
          const data = await res.json();
          if (data && data.AbstractText && data.AbstractURL && isSafeSearchItem(data.Heading || q, data.AbstractText)) {
            results.push({
              title: data.Heading || q,
              snip: data.AbstractText,
              url: data.AbstractURL,
              src: 'DuckDuckGo',
            });
          }
          const rel = Array.isArray(data && data.RelatedTopics) ? data.RelatedTopics : [];
          rel.slice(0, 3).forEach((t) => {
            if (t && t.Text && t.FirstURL && isSafeSearchItem(t.Text)) {
              results.push({
                title: t.Text.split(' - ')[0].slice(0, 72),
                snip: t.Text,
                url: t.FirstURL,
                src: 'DuckDuckGo',
              });
            }
          });
        }
      } catch {}
    }

    if (!box.isConnected || box.hidden) return;
    box.innerHTML = `
      <div class="home-sres-head">
        <span>${App.nf(results.length)} ${lbl('نتیجه', 'results')} · ${App.esc(usedSourceNote)}</span>
        <div class="home-sres-actions">
          <a class="home-sres-ext" href="${extUrl}" target="_blank" rel="noopener noreferrer">${lbl(`تب جدید`, `New Tab`)} ↗</a>
          <button type="button" class="icon-btn" style="width:24px;height:24px" id="homeSresClose" aria-label="Close">${App.ICO.x}</button>
        </div>
      </div>
      ${results.length
        ? `<div class="home-sres-list">${results.map((r) => `
            <a class="home-sres-item" href="${App.esc(r.url)}" ${r.local ? 'data-home-scroll="app"' : 'target="_blank" rel="noopener noreferrer"'}>
              <div class="home-sres-item-top">
                <span class="home-sres-title">${App.esc(r.title)}</span>
                <span class="home-sres-src">${App.esc(r.src)}</span>
              </div>
              ${r.snip ? `<div class="home-sres-snip">${App.esc(r.snip)}</div>` : ''}
            </a>`).join('')}</div>`
        : renderSearch404(q, eng)}`;
    box.querySelector('#homeSresClose')?.addEventListener('click', () => { box.hidden = true; });
  }


    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'homeSearchInput') {
        const clr = document.getElementById('homeSearchClear');
        if (clr) clr.classList.toggle('show', !!e.target.value);
      }
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('#homeSearchClear')) {
        const inp = document.getElementById('homeSearchInput');
        const clr = document.getElementById('homeSearchClear');
        if (inp) { inp.value = ''; inp.focus(); }
        if (clr) clr.classList.remove('show');
        hideSuggest(true);
      }
    });

  function init() {
    bindEvents();
    wireSuggestEvents();
    initScrollSnap();
    render();
    if (!clockTimer) clockTimer = setInterval(updateClock, 1000);
    maybeShowCookieBar();
    if (App.SearchPage && App.SearchPage.initFromHash) App.SearchPage.initFromHash();
  }

  App.Home = {
    init,
    render,
    scrollToSection,
    openNewsModal,
    openWidgetsModal,
    openAccountModal,
    getAccount: () => ({ ...account }),
    setAccount: (next) => { account = { ...account, ...next }; saveAccount(account); render(); },
    AVATAR_COLORS,
    PRESET_AVATARS,
    renderAvatarInner,
  };
})(window.Tekrar = window.Tekrar || {});
