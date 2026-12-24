/* =========================================================
   Compact 2-Column Lector-Inspired Settings Modal
   Tabs: Appearance (4 Lector themes + accents + mode + display),
         Homepage (visual widget layout controller),
         Wallpapers (Lector + Promptam live + custom IDB),
         Cookies & Privacy,
         Data & Sound,
         About (pinned at bottom of sidebar)
   ========================================================= */
(function (App) {
  'use strict';

  const THEMES = [
    {
      id: 'academic',
      fa: 'پیش‌فرض',
      en: 'Default',
      badgeFa: 'پیش‌فرض',
      badgeEn: 'Default',
      preview: `<svg viewBox="0 0 200 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="106" fill="#05070f"/>
        <rect x="8" y="8" width="44" height="90" rx="8" fill="#0a1020" stroke="rgba(255,255,255,.08)"/>
        <rect x="16" y="18" width="28" height="4" rx="2" fill="#6d8bff"/>
        <rect x="16" y="30" width="24" height="3" rx="1.5" fill="#98a4c3" opacity=".5"/>
        <rect x="16" y="39" width="20" height="3" rx="1.5" fill="#98a4c3" opacity=".35"/>
        <rect x="60" y="8" width="132" height="16" rx="6" fill="#0c1322" stroke="rgba(255,255,255,.08)"/>
        <rect x="68" y="14" width="46" height="4" rx="2" fill="#e9eefb" opacity=".8"/>
        <rect x="60" y="32" width="62" height="30" rx="8" fill="#0c1322" stroke="rgba(255,255,255,.08)"/>
        <rect x="130" y="32" width="62" height="30" rx="8" fill="#0c1322" stroke="rgba(255,255,255,.08)"/>
        <rect x="60" y="69" width="132" height="29" rx="8" fill="#0c1322" stroke="rgba(109,139,255,.35)"/>
        <rect x="70" y="79" width="76" height="4" rx="2" fill="#6d8bff"/>
        <rect x="70" y="88" width="104" height="3" rx="1.5" fill="#98a4c3" opacity=".45"/>
      </svg>`,
    },
    {
      id: 'minimal',
      fa: 'مینیمال',
      en: 'Minimal',
      badgeFa: 'ساده',
      badgeEn: 'Clean',
      preview: `<svg viewBox="0 0 200 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="106" fill="#13161e"/>
        <rect x="8" y="8" width="42" height="90" rx="2" fill="#171b25" stroke="rgba(226,232,240,.12)"/>
        <rect x="16" y="18" width="26" height="3" fill="#7b93c9"/>
        <rect x="16" y="29" width="22" height="2.5" fill="#7d8699" opacity=".6"/>
        <rect x="16" y="38" width="18" height="2.5" fill="#7d8699" opacity=".4"/>
        <rect x="58" y="8" width="134" height="3" fill="#7b93c9"/>
        <rect x="58" y="18" width="134" height="14" rx="2" fill="#1a1e29" stroke="rgba(226,232,240,.12)"/>
        <rect x="58" y="39" width="134" height="26" rx="2" fill="#1a1e29" stroke="rgba(226,232,240,.12)"/>
        <rect x="66" y="48" width="54" height="3.5" fill="#eef1f7"/>
        <rect x="66" y="56" width="96" height="2.5" fill="#7d8699" opacity=".6"/>
        <rect x="58" y="72" width="134" height="26" rx="2" fill="#1a1e29" stroke="rgba(226,232,240,.12)"/>
        <rect x="66" y="82" width="70" height="3" fill="#a9bcf0"/>
      </svg>`,
    },
    {
      id: 'hicontrast',
      fa: 'کنتراست بالا',
      en: 'Hi-Contrast',
      badgeFa: 'دسترس‌پذیر',
      badgeEn: 'A11y',
      preview: `<svg viewBox="0 0 200 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="106" fill="#000"/>
        <rect x="8" y="8" width="44" height="90" fill="#000" stroke="#fff" stroke-width="2"/>
        <rect x="16" y="18" width="28" height="5" fill="#ffea00"/>
        <rect x="16" y="31" width="22" height="3.5" fill="#fff"/>
        <rect x="60" y="8" width="132" height="20" fill="#000" stroke="#fff" stroke-width="2"/>
        <rect x="68" y="16" width="60" height="4" fill="#fff"/>
        <rect x="60" y="36" width="62" height="28" fill="#ffea00"/>
        <rect x="68" y="48" width="38" height="4" fill="#000"/>
        <rect x="130" y="36" width="62" height="28" fill="#000" stroke="#fff" stroke-width="2"/>
        <rect x="60" y="72" width="132" height="26" fill="#000" stroke="#fff" stroke-width="2"/>
        <rect x="68" y="83" width="90" height="4" fill="#fff"/>
      </svg>`,
    },
    {
      id: 'cosmic',
      fa: 'کهکشانی',
      en: 'Cosmic',
      badgeFa: 'تاریک',
      badgeEn: 'Dark',
      preview: `<svg viewBox="0 0 200 106" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="200" height="106" fill="#07061a"/>
        <circle cx="158" cy="22" r="34" fill="#7c3aed" opacity=".42"/>
        <circle cx="38" cy="88" r="38" fill="#0ea5e9" opacity=".28"/>
        <circle cx="28" cy="18" r="1.2" fill="#fff"/><circle cx="94" cy="34" r="1" fill="#fff"/><circle cx="176" cy="82" r="1.2" fill="#fff"/>
        <rect x="8" y="8" width="42" height="90" rx="8" fill="rgba(255,255,255,.06)" stroke="rgba(167,139,250,.35)"/>
        <rect x="58" y="8" width="134" height="20" rx="8" fill="rgba(255,255,255,.07)" stroke="rgba(167,139,250,.48)"/>
        <rect x="58" y="36" width="134" height="62" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(167,139,250,.32)"/>
        <rect x="68" y="48" width="68" height="4" rx="2" fill="#c4b5fd"/>
        <rect x="68" y="59" width="108" height="3" rx="1.5" fill="#94a3b8" opacity=".6"/>
        <rect x="68" y="72" width="52" height="16" rx="5" fill="rgba(167,139,250,.22)"/>
      </svg>`,
    },
  ];

  const ACCENTS = [
    { id: 'indigo', fa: 'نیلی', en: 'Indigo', color: '#6d8bff' },
    { id: 'violet', fa: 'بنفش', en: 'Violet', color: '#b06cff' },
    { id: 'amber', fa: 'کهربا', en: 'Amber', color: '#f5a524' },
    { id: 'emerald', fa: 'زمرد', en: 'Emerald', color: '#22c98d' },
    { id: 'rose', fa: 'سرخابی', en: 'Rose', color: '#ff5f8d' },
    { id: 'cyan', fa: 'فیروزه', en: 'Cyan', color: '#22c8e8' },
    { id: 'lime', fa: 'لیمویی', en: 'Lime', color: '#a8d82c' },
    { id: 'lightred', fa: 'سرخ روشن', en: 'Light Red', color: '#ff8a8a' },
    { id: 'lightgreen', fa: 'سبز روشن', en: 'Light Green', color: '#86efac' },
  ];

  const ACCENT_SETS = {
    academic: ['indigo', 'violet', 'amber', 'emerald', 'rose', 'cyan', 'lime'],
    hicontrast: ['cyan', 'violet', 'lightred', 'lightgreen'],
    minimal: [],
    cosmic: [],
  };

  const WIDGET_LAYOUTS = [
    {
      id: 'sides',
      fa: 'طرفین سرچ',
      en: 'Sides',
      descFa: 'ویجت‌ها در چپ و راست نوار جستجو',
      descEn: 'Flanking left & right of search',
      preview: `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="10" y="16" width="32" height="30" rx="4" fill="currentColor" opacity=".2"/>
        <rect x="10" y="52" width="32" height="30" rx="4" fill="currentColor" opacity=".14"/>
        <rect x="52" y="34" width="56" height="10" rx="5" fill="var(--accent)" opacity=".85"/>
        <rect x="62" y="50" width="36" height="5" rx="2.5" fill="currentColor" opacity=".22"/>
        <rect x="118" y="16" width="32" height="30" rx="4" fill="currentColor" opacity=".2"/>
        <rect x="118" y="52" width="32" height="30" rx="4" fill="currentColor" opacity=".14"/>
      </svg>`,
    },
    {
      id: 'below',
      fa: 'زیر سرچ',
      en: 'Below',
      descFa: 'شبکه منظم مستقیماً زیر نوار جستجو',
      descEn: 'Compact grid right under search',
      preview: `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="38" y="16" width="84" height="11" rx="5.5" fill="var(--accent)" opacity=".85"/>
        <rect x="54" y="32" width="52" height="5" rx="2.5" fill="currentColor" opacity=".22"/>
        <rect x="16" y="48" width="40" height="38" rx="4" fill="currentColor" opacity=".2"/>
        <rect x="60" y="48" width="40" height="38" rx="4" fill="currentColor" opacity=".16"/>
        <rect x="104" y="48" width="40" height="38" rx="4" fill="currentColor" opacity=".2"/>
      </svg>`,
    },
    {
      id: 'scroll',
      fa: 'اسکرول افقی زیر سرچ',
      en: 'H-Scroll',
      descFa: 'نوار ویجت با اسکرول افقی نرم زیر جستجو',
      descEn: 'Horizontal scrolling strip below search',
      preview: `<svg viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="34" y="18" width="92" height="12" rx="6" fill="var(--accent)" opacity=".85"/>
        <rect x="54" y="34" width="52" height="4" rx="2" fill="currentColor" opacity=".22"/>
        <rect x="6" y="48" width="44" height="36" rx="4" fill="currentColor" opacity=".22"/>
        <rect x="58" y="48" width="44" height="36" rx="4" fill="currentColor" opacity=".22"/>
        <rect x="110" y="48" width="44" height="36" rx="4" fill="currentColor" opacity=".14"/>
        <path d="M148 66l4 0M150 63l3 3-3 3" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
    },
  ];

  const COOKIE_KEY = 'tekrar.cookies.v1';

  let activeTab = 'appearance';
  let appearSub = 'theme';
  let wallSub = 'live';
  let homeSub = 'layout';
  let customWalls = [];

  const isFa = () => App.L() === 'fa';
  const lbl = (fa, en) => (isFa() ? fa : en);

  function loadCookiePrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(COOKIE_KEY) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch {}
    return { decided: false, essential: true, preferences: true, analytics: false };
  }

  function saveCookiePrefs(c) {
    try { localStorage.setItem(COOKIE_KEY, JSON.stringify(c)); } catch {}
  }

  function resolveEffectiveTheme(mode, preset) {
    if (preset === 'cosmic') return 'dark';
    if (mode === 'light' || mode === 'dark') return mode;
    return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }

  function applyThemePrefs() {
    const p = (App.S && App.S.prefs) || {};
    const validPresets = ['academic', 'minimal', 'hicontrast', 'cosmic'];
    const preset = validPresets.includes(p.preset) ? p.preset : 'academic';
    const mode = ['system', 'dark', 'light'].includes(p.themeMode)
      ? p.themeMode
      : (p.theme === 'light' || p.theme === 'dark' ? p.theme : 'dark');
    const eff = resolveEffectiveTheme(mode, preset);

    const html = document.documentElement;
    html.setAttribute('data-preset', preset);
    html.setAttribute('data-theme', eff);
    html.setAttribute('data-fs', p.fs || 'medium');
    html.setAttribute('data-density', p.density || 'comfortable');
    html.setAttribute('data-motion', p.motion || 'full');

    const allowedAccents = ACCENT_SETS[preset] || [];
    if (allowedAccents.length) {
      const acc = allowedAccents.includes(p.accent) ? p.accent : allowedAccents[0];
      html.setAttribute('data-accent', acc);
    } else {
      html.removeAttribute('data-accent');
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const bgMap = {
        cosmic: '#07061a',
        hicontrast: eff === 'light' ? '#ffffff' : '#000000',
        academic: eff === 'light' ? '#f4f6fb' : '#05070f',
        minimal: eff === 'light' ? '#f3f5f8' : '#13161e',
      };
      meta.setAttribute('content', bgMap[preset] || '#13161e');
    }

    if (App.Wallpaper) {
      App.Wallpaper.apply(false);
      App.Wallpaper.updatePalette();
    }
  }

  function setPref(key, val) {
    if (!App.S || !App.S.prefs) return;
    App.S.prefs[key] = val;
    if (key === 'themeMode') {
      App.S.prefs.theme = resolveEffectiveTheme(val, App.S.prefs.preset || 'academic');
    }
    if (key === 'preset' && val === 'cosmic') {
      App.S.prefs.theme = 'dark';
    }
    App.save();
    applyThemePrefs();
    renderPanel();
    if (App.buildChrome) App.buildChrome();
    if (App.Home && App.Home.render) App.Home.render();
  }

  function seg(key, current, opts) {
    return `<div class="stg-seg" data-seg-id="${key}">${opts.map((o) =>
      `<button type="button" class="${current === o.val ? 'on' : ''}" data-stg-set="${key}" data-stg-val="${o.val}">${o.label}</button>`
    ).join('')}</div>`;
  }

  function renderAppearance() {
    const p = App.S.prefs;
    const preset = p.preset || 'academic';
    const mode = p.themeMode || p.theme || 'dark';
    const allowedIds = ACCENT_SETS[preset] || [];
    const curAccent = allowedIds.includes(p.accent) ? p.accent : allowedIds[0];

    const subBar = `
      <div class="stg-subtabs" role="tablist">
        <button type="button" class="stg-subtab ${appearSub === 'theme' ? 'on' : ''}" data-stg-sub="appear" data-val="theme">${lbl('پوسته و رنگ', 'Theme & Accent')}</button>
        <button type="button" class="stg-subtab ${appearSub === 'display' ? 'on' : ''}" data-stg-sub="appear" data-val="display">${lbl('نمایش و زبان', 'Display & Language')}</button>
      </div>`;

    if (appearSub === 'display') {
      return `
        <div class="set-pane-title">${lbl('ظاهر و تم‌ها', 'Appearance & Themes')}</div>
        ${subBar}
        <div class="stg-row">
          <div class="stg-row-info"><div class="stg-row-title">${lbl('اندازهٔ متن', 'Font Size')}</div></div>
          ${seg('fs', p.fs || 'medium', [
            { val: 'small', label: lbl('کوچک', 'Small') },
            { val: 'medium', label: lbl('متوسط', 'Medium') },
            { val: 'large', label: lbl('بزرگ', 'Large') },
          ])}
        </div>
        <div class="stg-row">
          <div class="stg-row-info"><div class="stg-row-title">${lbl('تراکم چیدمان', 'Layout Density')}</div></div>
          ${seg('density', p.density || 'comfortable', [
            { val: 'comfortable', label: lbl('راحت', 'Comfort') },
            { val: 'compact', label: lbl('فشرده', 'Compact') },
          ])}
        </div>
        <div class="stg-row">
          <div class="stg-row-info"><div class="stg-row-title">${lbl('حرکت و انیمیشن', 'Motion')}</div></div>
          ${seg('motion', p.motion || 'full', [
            { val: 'full', label: lbl('کامل', 'Full') },
            { val: 'reduced', label: lbl('کم', 'Reduced') },
          ])}
        </div>
        <div class="stg-row">
          <div class="stg-row-info"><div class="stg-row-title">${lbl('زبان برنامه', 'Language')}</div></div>
          <div class="stg-seg">
            <button type="button" class="${isFa() ? 'on' : ''}" data-stg-lang="fa">فارسی</button>
            <button type="button" class="${!isFa() ? 'on' : ''}" data-stg-lang="en">English</button>
          </div>
        </div>`;
    }

    return `
      <div class="set-pane-title">${lbl('ظاهر و تم‌ها', 'Appearance & Themes')}</div>
      ${subBar}
      <div class="stg-group">
        <div class="stg-group-label">
          <span>${lbl('سبک پوسته (۴ تم لکتور)', 'Theme Preset (4 Lector Themes)')}</span>
          <span class="stg-group-hint">${lbl('پیش‌فرض فعال است', 'Default is active')}</span>
        </div>
        <div class="stg-themes">
          ${THEMES.map((t) => `
            <button type="button" class="stg-theme-card ${preset === t.id ? 'on' : ''}" data-stg-set="preset" data-stg-val="${t.id}">
              <div class="stg-theme-prev">${t.preview}</div>
              <div class="stg-theme-name" style="justify-content:center;white-space:nowrap">
                <span>${lbl(t.fa, t.en)}</span>
              </div>
            </button>
          `).join('')}
        </div>
      </div>

      ${allowedIds.length ? `
      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('رنگ تأکیدی', 'Accent Color')}</div>
          <div class="stg-row-sub">${lbl('مخصوص این پوسته', 'Available on this theme')}</div>
        </div>
        <div class="stg-accents">
          ${allowedIds.map((aid) => {
            const a = ACCENTS.find((x) => x.id === aid);
            return a ? `<button type="button" class="stg-accent-dot ${curAccent === a.id ? 'on' : ''}" style="background:${a.color}" title="${lbl(a.fa, a.en)}" aria-label="${lbl(a.fa, a.en)}" data-stg-set="accent" data-stg-val="${a.id}"></button>` : '';
          }).join('')}
        </div>
      </div>` : ''}

      ${preset !== 'cosmic' ? `
      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('حالت رنگی', 'Color Mode')}</div>
          <div class="stg-row-sub">${lbl('تاریک، روشن یا هماهنگ با سیستم', 'Dark, light, or match system')}</div>
        </div>
        ${seg('themeMode', mode, [
          { val: 'system', label: lbl('سیستم', 'System') },
          { val: 'dark', label: lbl('تاریک', 'Dark') },
          { val: 'light', label: lbl('روشن', 'Light') },
        ])}
      </div>` : `
      <div class="stg-note">${lbl('تم کهکشانی همیشه تاریک است.', 'Cosmic theme is always dark.')}</div>`}


    `;
  }

  function renderHomePrefs() {
    const p = App.S.prefs;
    const layout = p.homeWidgetLayout || 'sides';
    const subTabs = `
      <div class="stg-subtabs" role="tablist">
        <button type="button" class="stg-subtab ${homeSub === 'layout' ? 'on' : ''}" data-stg-sub="home" data-val="layout">${lbl('چیدمان و ویجت‌ها', 'Layout & Widgets')}</button>
        <button type="button" class="stg-subtab ${homeSub === 'clock' ? 'on' : ''}" data-stg-sub="home" data-val="clock">${lbl('ساعت و تاریخ', 'Clock & Date')}</button>
        <button type="button" class="stg-subtab ${homeSub === 'search' ? 'on' : ''}" data-stg-sub="home" data-val="search">${lbl('جستجو و نمایش', 'Search & Display')}</button>
      </div>
    `;

    if (homeSub === 'clock') {
      return `
        <div class="set-pane-title">${lbl('ساعت و تاریخ صفحه اصلی', 'Homepage Clock & Date')}</div>
        ${subTabs}

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('مدل ساعت صفحه اصلی', 'Clock Style')}</div>
          </div>
          ${seg('homeClockStyle', p.homeClockStyle || 'digital', [
            { val: 'digital', label: lbl('دیجیتال', 'Digital') },
            { val: 'analog', label: lbl('آنالوگ', 'Analog') },
            { val: 'bold', label: lbl('بزرگ', 'Bold') },
            { val: 'hidden', label: lbl('مخفی', 'Off') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('قالب ساعت', 'Clock Format')}</div>
          </div>
          ${seg('homeClock24', p.homeClock24 === false ? '12' : '24', [
            { val: '24', label: lbl('۲۴ ساعته', '24h') },
            { val: '12', label: lbl('۱۲ ساعته', '12h') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('نمایش ثانیه', 'Show Seconds')}</div>
          </div>
          ${seg('homeShowSec', p.homeShowSec ? 'on' : 'off', [
            { val: 'on', label: lbl('روشن', 'On') },
            { val: 'off', label: lbl('خاموش', 'Off') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('نمایش تاریخ زیر ساعت', 'Show Date')}</div>
          </div>
          ${seg('homeShowDate', p.homeShowDate === false ? 'off' : 'on', [
            { val: 'on', label: lbl('روشن', 'On') },
            { val: 'off', label: lbl('خاموش', 'Off') },
          ])}
        </div>
      `;
    }

    if (homeSub === 'search') {
      return `
        <div class="set-pane-title">${lbl('جستجو و نمایش صفحه اصلی', 'Homepage Search & Display')}</div>
        ${subTabs}

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('پیام خوش‌آمدگویی', 'Greeting Text')}</div>
          </div>
          ${seg('homeShowGreeting', p.homeShowGreeting === false ? 'off' : 'on', [
            { val: 'on', label: lbl('روشن', 'On') },
            { val: 'off', label: lbl('خاموش', 'Off') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('موتورهای جستجو', 'Search Engine Pills')}</div>
          </div>
          ${seg('homeShowEngines', p.homeShowEngines === false ? 'off' : 'on', [
            { val: 'on', label: lbl('روشن', 'On') },
            { val: 'off', label: lbl('خاموش', 'Off') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('موتور جستجوی ترکیبی داخل تکرار', 'Tekrar Hybrid Search Page')}</div>
            <div class="stg-row-sub">${lbl('نمایش نتایج وب + ویکی‌پدیا + عادت‌ها در صفحه اختصاصی جستجو', 'Opens results in a dedicated Google-style page inside Tekrar')}</div>
          </div>
          ${seg('homeInAppSearch', p.homeInAppSearch === false ? 'off' : 'on', [
            { val: 'on', label: lbl('داخل اپ', 'In-App') },
            { val: 'off', label: lbl('تب جدید', 'New Tab') },
          ])}
        </div>

        <div class="stg-row">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('پیشنهادهای تایپ (برتینا)', 'Search Suggestions (Bertina)')}</div>
            <div class="stg-row-sub">${lbl('پیشنهاد فارسی خودکار با فال‌بک ویکی‌پدیا و عادت‌ها', 'Auto-complete via Bertina with Wikipedia & local fallback')}</div>
          </div>
          ${seg('homeSuggest', p.homeSuggest === false ? 'off' : 'on', [
            { val: 'on', label: lbl('روشن', 'On') },
            { val: 'off', label: lbl('خاموش', 'Off') },
          ])}
        </div>

        <div class="stg-row" style="flex-direction:column;align-items:stretch;gap:6px">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('آدرس Cloudflare Worker API', 'Cloudflare Worker API URL')}</div>
            <div class="stg-row-sub">${lbl('در GitHub Pages آدرس ورکر خود را وارد کنید؛ در localhost خالی بگذارید.', 'Paste your deployed Worker URL for GitHub Pages; leave empty on localhost.')}</div>
          </div>
          <input type="url" class="f-in" id="stgSearchApiUrl" placeholder="https://tekrar-search-worker.yourname.workers.dev" value="${App.esc(p.searchApiUrl || '')}" style="direction:ltr;font-size:var(--fs-xs)">
        </div>
      `;
    }

    return `
      <div class="set-pane-title">${lbl('صفحه اصلی و چیدمان ویجت‌ها', 'Homepage & Widget Layout')}</div>
      ${subTabs}

      <div class="stg-group">
        <div class="stg-group-label">
          <span>${lbl('چیدمان ویجت‌ها نسبت به جستجو', 'Widget Placement')}</span>
          <span class="stg-group-hint">${lbl('در نمایشگرهای کوچک خودکار ستونی می‌شود', 'Auto-stacks on narrow screens')}</span>
        </div>
        <div class="stg-layout-grid">
          ${WIDGET_LAYOUTS.map((l) => `
            <button type="button" class="stg-layout-card ${layout === l.id ? 'on' : ''}" data-stg-set="homeWidgetLayout" data-stg-val="${l.id}">
              <div class="stg-layout-prev">${l.preview}</div>
              <div class="stg-layout-title">${lbl(l.fa, l.en)}</div>
              <div class="stg-layout-desc">${lbl(l.descFa, l.descEn)}</div>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('مدیریت ویجت‌های فعال', 'Active Widgets')}</div>
          <div class="stg-row-sub">${lbl('افزودن، حذف یا جابه‌جایی دستی ویجت‌ها با درگ', 'Add, remove, or drag widgets to reorder')}</div>
        </div>
        <button type="button" class="btn btn-ghost" data-stg-open-widgets="1">${App.ICO.grid || App.ICO.plus} ${lbl('انتخاب ویجت‌ها', 'Manage')}</button>
      </div>
    `;
  }

  function renderWallpapers() {
    const p = App.S.prefs;
    const preset = p.preset || 'academic';
    const cur = p.wallpaper || 'none';
    const opacity = p.wallOpacity != null ? Number(p.wallOpacity) : 0.45;
    const blur = p.wallBlur != null ? Number(p.wallBlur) : 0;
    const all = (App.Wallpaper && App.Wallpaper.BUILTIN) || [];

    const liveItems = all.filter((w) => w.kind === 'live');
    const staticItems = all.filter((w) => w.kind === 'none' || w.kind === 'signature' || w.kind === 'pattern');

    const card = (w) => `
      <button type="button" class="stg-wall-card ${cur === w.id ? 'on' : ''}" data-stg-wall="${w.id}">
        <div class="wall-prev is-${w.id}"></div>
        ${w.kind === 'live' ? `<span class="stg-wall-tag">${lbl('زنده', 'LIVE')}</span>` : ''}
        <span class="stg-wall-label">${lbl(w.fa, w.en)}</span>
      </button>`;

    const customCard = (c) => `
      <div class="stg-wall-card ${cur === c.id ? 'on' : ''}" data-stg-wall="${c.id}" role="button" tabindex="0">
        <div class="wall-prev"><img src="${c.dataUrl}" alt=""></div>
        <button type="button" class="stg-wall-del" data-stg-del-wall="${c.id}" aria-label="${lbl('حذف', 'Delete')}">${App.ICO.x}</button>
        <span class="stg-wall-label">${App.esc(c.title)}</span>
      </div>`;

    return `
      <div class="set-pane-title">${lbl('والپیپرها و بافت‌ها', 'Wallpapers & Textures')}</div>
      ${preset === 'hicontrast' ? `<div class="stg-note">${lbl('در تم کنتراست بالا والپیپرها خاموش می‌شوند.', 'Wallpapers are disabled in Hi-Contrast theme.')}</div>` : ''}

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('شفافیت والپیپر', 'Wallpaper Opacity')}</div>
        </div>
        <div class="stg-slider-row">
          <input type="range" min="0.1" max="1" step="0.05" value="${opacity}" data-stg-range="wallOpacity">
          <span class="stg-slider-val" id="stgOpacityVal">${Math.round(opacity * 100)}%</span>
        </div>
      </div>

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('تاری پس‌زمینه (Blur)', 'Background Blur')}</div>
        </div>
        <div class="stg-slider-row">
          <input type="range" min="0" max="14" step="1" value="${blur}" data-stg-range="wallBlur">
          <span class="stg-slider-val" id="stgBlurVal">${blur}px</span>
        </div>
      </div>

      <div class="stg-subtabs" role="tablist">
        <button type="button" class="stg-subtab ${wallSub === 'live' ? 'on' : ''}" data-stg-sub="wall" data-val="live">${lbl('زنده', 'Live')}</button>
        <button type="button" class="stg-subtab ${wallSub === 'static' ? 'on' : ''}" data-stg-sub="wall" data-val="static">${lbl('بافت و الگو', 'Patterns')}</button>
        <button type="button" class="stg-subtab ${wallSub === 'custom' ? 'on' : ''}" data-stg-sub="wall" data-val="custom">${lbl('شخصی', 'Custom')}</button>
      </div>

      ${wallSub === 'live' ? `<div class="stg-wall-grid">${liveItems.map(card).join('')}</div>` : ''}
      ${wallSub === 'static' ? `<div class="stg-wall-grid">${staticItems.map(card).join('')}</div>` : ''}
      ${wallSub === 'custom' ? `
        <div class="stg-wall-upload">
          <label class="btn btn-ghost" style="cursor:pointer">
            ${App.ICO.plus} ${lbl('افزودن تصویر', 'Upload Image')}
            <input type="file" accept="image/*" id="stgWallFile" hidden>
          </label>
          ${customWalls.length ? `<button type="button" class="btn btn-ghost" data-stg-clear-walls="1">${lbl('پاک‌سازی همه', 'Clear All')}</button>` : ''}
        </div>
        ${customWalls.length
          ? `<div class="stg-wall-grid">${customWalls.map(customCard).join('')}</div>`
          : `<div class="stg-note">${lbl('هنوز تصویر شخصی اضافه نکرده‌اید.', 'No custom wallpapers uploaded yet.')}</div>`}
      ` : ''}
    `;
  }

  function renderCookies() {
    const c = loadCookiePrefs();
    return `
      <div class="set-pane-title">${lbl('کوکی‌ها و حریم خصوصی', 'Cookies & Privacy')}</div>
      <div class="stg-note">${lbl('تکرار یک برنامه محلی‌محور (Offline-First) است و تمام عادت‌ها و تنظیمات فقط در مرورگر شما ذخیره می‌شوند.', 'Tekrar is local-first. All habits and settings stay stored strictly inside your browser.')}</div>

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('ذخیره‌سازی ضروری', 'Essential Storage')}</div>
          <div class="stg-row-sub">${lbl('برای ذخیره عادت‌ها، لاگ‌های روزانه و عملکرد برنامه ضروری است.', 'Required to save your habits, daily logs, and core state.')}</div>
        </div>
        <span class="stg-theme-badge">${lbl('همیشه فعال', 'Always On')}</span>
      </div>

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('ترجیحات رابط و والپیپر', 'UI & Wallpaper Preferences')}</div>
          <div class="stg-row-sub">${lbl('ذخیره تم انتخاب‌شده، زبان، چیدمان ویجت‌ها و تصاویر IndexedDB.', 'Remembers theme, language, widget layout, and custom wallpapers.')}</div>
        </div>
        <div class="stg-seg">
          <button type="button" class="${c.preferences ? 'on' : ''}" data-stg-cookie="preferences" data-val="1">${lbl('فعال', 'On')}</button>
          <button type="button" class="${!c.preferences ? 'on' : ''}" data-stg-cookie="preferences" data-val="0">${lbl('خاموش', 'Off')}</button>
        </div>
      </div>

      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('آمار ناشناس استفاده', 'Anonymous Telemetry')}</div>
          <div class="stg-row-sub">${lbl('به صورت پیش‌فرض خاموش است و هیچ داده‌ای به سرور ارسال نمی‌شود.', 'Off by default; no data is sent to any external server.')}</div>
        </div>
        <div class="stg-seg">
          <button type="button" class="${c.analytics ? 'on' : ''}" data-stg-cookie="analytics" data-val="1">${lbl('فعال', 'On')}</button>
          <button type="button" class="${!c.analytics ? 'on' : ''}" data-stg-cookie="analytics" data-val="0">${lbl('خاموش', 'Off')}</button>
        </div>
      </div>

      <div class="stg-data-grid">
        <button type="button" class="btn btn-primary" data-stg-cookie-save="1">${lbl('ذخیره ترجیحات کوکی', 'Save Cookie Preferences')}</button>
      </div>
    `;
  }

  function renderData() {
    const p = App.S.prefs;
    const gd = App.DriveSync ? App.DriveSync.loadConfig() : { clientId: '', lastSync: '' };
    const gdConnected = App.DriveSync ? App.DriveSync.isConnected() : false;
    const lastSyncLabel = gd.lastSync
      ? new Date(gd.lastSync).toLocaleString(isFa() ? 'fa-IR' : 'en-US', { dateStyle: 'short', timeStyle: 'short' })
      : lbl('هنوز همگام‌سازی نشده', 'Never synced');
    return `
      <div class="set-pane-title">${lbl('داده و همگام‌سازی', 'Data & Sync')}</div>
      <div class="stg-row">
        <div class="stg-row-info">
          <div class="stg-row-title">${lbl('بازخورد صوتی', 'Sound Effects')}</div>
          <div class="stg-row-sub">${lbl('پخش صدای ملایم هنگام انجام عادت‌ها', 'Subtle audio cue when completing habits')}</div>
        </div>
        ${seg('sound', p.sound ? 'on' : 'off', [
          { val: 'on', label: lbl('روشن', 'On') },
          { val: 'off', label: lbl('خاموش', 'Off') },
        ])}
      </div>

      <div class="stg-group">
        <div class="stg-group-label">
          <span>${lbl('همگام‌سازی Google Drive (موبایل و دسکتاپ)', 'Google Drive Sync (Mobile & Desktop)')}</span>
          <span class="stg-group-hint">${gdConnected ? lbl('متصل', 'Connected') : lbl('آفلاین', 'Disconnected')}</span>
        </div>
        <div class="stg-row" style="flex-direction:column;align-items:stretch;gap:8px">
          <div class="stg-row-info">
            <div class="stg-row-title">${lbl('Google OAuth Client ID', 'Google OAuth Client ID')}</div>
            <div class="stg-row-sub">${lbl('برای ذخیره امن در پوشه اختصاصی appDataFolder و همگام‌سازی با نسخه موبایل', 'Stores tekrar-sync.json privately in Drive appDataFolder for mobile sync')}</div>
          </div>
          <input type="text" class="f-in" id="stgGdriveClientId" placeholder="1234567890-xxxx.apps.googleusercontent.com" value="${App.esc(gd.clientId || '')}" style="direction:ltr;font-size:var(--fs-xs)">
          <div class="stg-row-sub" id="stgGdriveStatus">${lbl('آخرین همگام‌سازی:', 'Last sync:')} ${App.esc(lastSyncLabel)}</div>
          <div class="stg-data-grid">
            ${gdConnected
              ? `<button type="button" class="btn btn-ghost" data-stg-gd="disconnect">${lbl('قطع اتصال', 'Disconnect')}</button>`
              : `<button type="button" class="btn btn-primary" data-stg-gd="connect">${lbl('اتصال به گوگل', 'Connect Google')}</button>`
            }
            <button type="button" class="btn btn-ghost" data-stg-gd="push">${App.ICO.upload} ${lbl('آپلود به درایو', 'Push to Drive')}</button>
            <button type="button" class="btn btn-ghost" data-stg-gd="pull">${App.ICO.download} ${lbl('دریافت از درایو', 'Pull from Drive')}</button>
          </div>
          <div class="stg-row-sub" style="line-height:1.6">
            ${lbl(
              'راهنمای کوتاه: ۱) در Google Cloud Console یک پروژه بسازید و Drive API را فعال کنید. ۲) یک OAuth 2.0 Web Client ID با آدرس فعلی اپ (Origin) بسازید. ۳) آن را بالا وارد و متصل کنید.',
              'Quick setup: 1) Enable Google Drive API in Google Cloud Console. 2) Create an OAuth 2.0 Web Client ID with this app origin. 3) Paste it above and connect.'
            )}
          </div>
        </div>
      </div>

      <div class="stg-group">
        <div class="stg-group-label"><span>${lbl('پشتیبان‌گیری و داده', 'Backup & Data')}</span></div>
        <div class="stg-data-grid">
          <button type="button" class="btn btn-ghost" data-stg-export="1">${App.ICO.download} ${lbl('خروجی JSON', 'Export JSON')}</button>
          <button type="button" class="btn btn-ghost" data-stg-import="1">${App.ICO.upload} ${lbl('ورود JSON', 'Import JSON')}</button>
          <button type="button" class="btn btn-ghost" data-stg-reset="1">${lbl('پاک‌سازی همهٔ داده‌ها', 'Clear All Data')}</button>
        </div>
      </div>
    `;
  }

  function renderAbout() {
    return `
      <div class="set-pane-title">${lbl('درباره', 'About')}</div>
      <div class="about-hero">
        <div class="about-icon">
          <img src="./assets/favicon.svg" alt="Tekrar">
        </div>
        <div class="about-hero-meta">
          <div class="about-hero-title">
            <strong>${lbl('تکرار (Tekrar)', 'Tekrar')}</strong>
            <span class="about-ver">${lbl('نسخه 2.5.0', 'Version 2.5.0')}</span>
          </div>
          <div class="about-hero-desc">${lbl(
            'ردیاب عادت‌های روزانه و صفحه اصلی مینیمال و دوزبانه با ذخیره‌سازی محلی، چهار تم لکتور و والپیپرهای زنده.',
            'A lightweight, offline-first bilingual habit tracker and minimal homepage with four Lector themes and live wallpapers.'
          )}</div>
        </div>
      </div>
      <div class="about-card">
        <div class="about-card-head">
          <span class="about-card-label">${lbl('درباره سازنده', 'About the creator')}</span>
          <div class="about-name-row">
            <strong>Hadi Abdollahi</strong>
            <span class="about-handle">@PhysLVR</span>
          </div>
        </div>
        <p class="about-bio">${lbl(
          'دانشجو و مدرس فیزیک؛ سازنده ابزارهای ساده و آفلاین‌محور برای کلاس و مطالعه. تکرار هم یکی از پروژه‌های کوچک و در حال توسعه در همین مسیر است — گزارش باگ‌ها و پیشنهادهایتان را می‌توانید از طریق لینک‌های زیر بفرستید.',
          'Physics student and teacher, building simple offline-friendly tools for class and study. Tekrar is a small ongoing project along those lines—bug reports and suggestions are welcome via the links below.'
        )}</p>
        <div class="about-links">
          <a class="about-link" href="https://physlvr.github.io/PhysLVR-Landing/" target="_blank" rel="noopener noreferrer">
            ${App.ICO.globe}<span>${lbl('وب‌سایت', 'Website')}</span>
          </a>
          <a class="about-link" href="https://github.com/PhysLVR" target="_blank" rel="noopener noreferrer">
            ${App.ICO.code}<span>GitHub</span>
          </a>
          <a class="about-link" href="mailto:PhysLVR@gmail.com">
            ${App.ICO.info}<span>${lbl('ایمیل', 'Email')}</span>
          </a>
        </div>
      </div>
      <div class="about-foot-row">
        <span>${lbl('تمام عادت‌ها و تنظیمات فقط به صورت محلی در مرورگر شما ذخیره می‌شوند.', 'All habits and settings stay stored locally in your browser.')}</span>
        <span class="about-thanks">${lbl('با سپاس', 'With thanks')}</span>
      </div>
    `;
  }


  function renderProfile() {
    const acc = (App.Home && App.Home.getAccount)
      ? App.Home.getAccount()
      : { name: lbl('کاربر', 'User'), handle: '@user', bio: '', weeklyGoal: 80, color: '#4c6491', signedIn: true };
    const colors = (App.Home && App.Home.AVATAR_COLORS) || ['#4c6491', '#3BA8A0', '#8B7BB8', '#C48363', '#6B9E78', '#C46C7B'];
    const presets = (App.Home && App.Home.PRESET_AVATARS) || [];
    const avHtml = (App.Home && App.Home.renderAvatarInner) ? App.Home.renderAvatarInner(acc) : (String(acc.name || 'ح').charAt(0));

    const activeHabits = App.active ? App.active() : [];
    const td = App.todayD ? App.todayD() : new Date();
    const tk = App.dkey ? App.dkey(td) : '';
    const dueToday = App.dueOn ? App.dueOn(td) : [];
    const doneToday = dueToday.filter((h) => App.doneAt && App.doneAt(h, tk));
    const curStreak = App.perfectStreak ? App.perfectStreak() : 0;
    const goal = Number(acc.weeklyGoal) > 0 ? Math.min(100, Number(acc.weeklyGoal)) : 80;

    return `
      <div class="set-pane-title">${lbl('پروفایل', 'Profile')}</div>

      <div class="prof-c-top">
        <div class="prof-c-avatar">${avHtml}</div>
        <div class="prof-c-id">
          <div class="prof-c-name">${App.esc(acc.name || lbl('پروفایل', 'Profile'))}</div>
          <div class="prof-c-handle">${App.esc(acc.handle || '@tekrar')}</div>
        </div>
        <label class="btn btn-ghost" style="cursor:pointer">
          ${App.ICO.upload} ${lbl('عکس', 'Photo')}
          <input type="file" accept="image/*" id="stgAvatarFile" hidden>
        </label>
        ${(acc.avatarDataUrl || acc.avatarPreset) ? `<button type="button" class="btn btn-ghost" data-stg-av-reset="1">${lbl('حرف اول', 'Initial')}</button>` : ''}
      </div>

      <div class="prof-c-stats">
        <span class="prof-c-pill"><b>${App.nf(activeHabits.length)}</b> ${lbl('عادت', 'habits')}</span>
        <span class="prof-c-pill"><b>${App.nf(doneToday.length)}/${App.nf(dueToday.length)}</b> ${lbl('امروز', 'today')}</span>
        <span class="prof-c-pill"><b>${App.nf(curStreak)}</b> ${lbl('استریک', 'streak')}</span>
      </div>

      <div class="prof-form-card" style="padding:10px 12px;gap:9px">
        <div class="prof-field">
          <label>${lbl('آواتار آماده یا رنگ زمینه', 'Preset Avatar or Color')}</label>
          <div class="prof-c-avatars">
            ${presets.map((p) => `<button type="button" class="prof-av-btn ${acc.avatarPreset === p.id && !acc.avatarDataUrl ? 'on' : ''}" data-stg-avpreset="${p.id}" aria-label="${p.id}">${p.svg}</button>`).join('')}
          </div>
          <div class="prof-swatches" style="padding-top:4px">
            ${colors.map((c) => `<button type="button" class="prof-swatch ${acc.color === c && !acc.avatarPreset && !acc.avatarDataUrl ? 'on' : ''}" style="background:${c};width:20px;height:20px" data-stg-pcolor="${c}" aria-label="${c}"></button>`).join('')}
          </div>
        </div>
      </div>

      <form id="stgProfileForm" class="prof-form-card" style="padding:10px 12px;gap:9px">
        <div class="prof-form-grid">
          <div class="prof-field">
            <label for="pfName">${lbl('نام نمایشی', 'Display Name')}</label>
            <input id="pfName" type="text" name="name" value="${App.esc(acc.name || '')}" required maxlength="32">
          </div>
          <div class="prof-field">
            <label for="pfHandle">${lbl('شناسه / ایمیل', 'Handle / Email')}</label>
            <input id="pfHandle" type="text" name="handle" value="${App.esc(acc.handle || '')}" maxlength="48" placeholder="@name">
          </div>
          <div class="prof-field">
            <label for="pfBio">${lbl('شعار کوتاه', 'Short Bio')}</label>
            <input id="pfBio" type="text" name="bio" value="${App.esc(acc.bio || '')}" maxlength="90">
          </div>
          <div class="prof-field">
            <label for="pfGoal">${lbl('هدف تعهد (%)', 'Goal (%)')}</label>
            <input id="pfGoal" type="number" name="weeklyGoal" min="10" max="100" step="5" value="${goal}">
          </div>
        </div>
        <div class="prof-foot">
          <button type="button" class="btn btn-ghost" data-stg-export="1">${App.ICO.download} ${lbl('خروجی JSON', 'Export')}</button>
          <button type="submit" class="btn btn-primary">${App.ICO.check} ${lbl('ذخیره', 'Save')}</button>
        </div>
      </form>
    `;
  }

  function renderActivePane() {
    switch (activeTab) {
      case 'profile': return renderProfile();
      case 'home': return renderHomePrefs();
      case 'wallpapers': return renderWallpapers();
      case 'cookies': return renderCookies();
      case 'data': return renderData();
      case 'about': return renderAbout();
      default: return renderAppearance();
    }
  }


  const thumbMemo = new Map();

  function syncThumbs(root) {
    const scope = root || document.getElementById('modalPanel');
    if (!scope) return;
    scope.querySelectorAll('.stg-seg, .stg-subtabs, .home-island-mini-seg').forEach((grp, idx) => {
      const active = grp.querySelector('button.on');
      if (!active) return;
      const key = grp.dataset.segId || `${activeTab}-${idx}-${grp.className}`;
      const x = active.offsetLeft;
      const w = active.offsetWidth;
      if (!w) return;

      let thumb = grp.querySelector('.seg-thumb');
      if (!thumb) {
        thumb = document.createElement('span');
        thumb.className = 'seg-thumb';
        grp.insertBefore(thumb, grp.firstChild);
      }

      const prev = thumbMemo.get(key);
      if (prev && (prev.x !== x || prev.w !== w)) {
        // Jump silently to previous position, then morph smoothly to new position!
        thumb.style.transition = 'none';
        thumb.style.width = prev.w + 'px';
        thumb.style.transform = `translateX(${prev.x}px) scaleX(1.06)`;
        void thumb.offsetWidth;
        thumb.style.transition = '';
        thumb.classList.add('morph');
        requestAnimationFrame(() => {
          thumb.style.width = w + 'px';
          thumb.style.transform = `translateX(${x}px) scaleX(1)`;
        });
      } else {
        thumb.style.transition = 'none';
        thumb.style.width = w + 'px';
        thumb.style.transform = `translateX(${x}px) scaleX(1)`;
        void thumb.offsetWidth;
        thumb.style.transition = '';
      }
      thumbMemo.set(key, { x, w });
    });
  }

  function renderPanel(animatePane = false, rebuildChrome = false) {
    const panel = document.getElementById('modalPanel');
    if (!panel || App.modalState.kind !== 'settings') return;

    const existingMain = panel.querySelector('#settingsMain');
    if (existingMain && !rebuildChrome) {
      panel.querySelectorAll('.stg-tab[data-stg-tab]').forEach((b) => {
        b.classList.toggle('on', b.dataset.stgTab === activeTab);
      });
      existingMain.innerHTML = renderActivePane();
      if (animatePane) {
        existingMain.classList.remove('pane-anim');
        void existingMain.offsetWidth;
        existingMain.classList.add('pane-anim');
      } else {
        existingMain.classList.remove('pane-anim');
      }
      syncThumbs(existingMain);
      return;
    }

    panel.className = 'panel-ov stg-panel';
    panel.innerHTML = `
      <div class="stg-head">
        <div class="stg-head-title">${App.ICO.sliders}<span>${lbl('تنظیمات', 'Settings')}</span></div>
        <button type="button" class="icon-btn" data-action="scrim-modal" aria-label="${lbl('بستن', 'Close')}">${App.ICO.x}</button>
      </div>
      <div class="stg-shell">
        <nav class="stg-nav" role="tablist" aria-label="${lbl('بخش‌های تنظیمات', 'Settings sections')}">
          <button type="button" class="stg-tab ${activeTab === 'profile' ? 'on' : ''}" data-stg-tab="profile">${App.ICO.user}<span>${lbl('پروفایل', 'Profile')}</span></button>
          <button type="button" class="stg-tab ${activeTab === 'appearance' ? 'on' : ''}" data-stg-tab="appearance">${App.ICO.palette}<span>${lbl('ظاهر و تم‌ها', 'Appearance')}</span></button>
          <button type="button" class="stg-tab ${activeTab === 'home' ? 'on' : ''}" data-stg-tab="home">${App.ICO.layout || App.ICO.home}<span>${lbl('صفحه اصلی', 'Homepage')}</span></button>
          <button type="button" class="stg-tab ${activeTab === 'wallpapers' ? 'on' : ''}" data-stg-tab="wallpapers">${App.ICO.sparkle}<span>${lbl('والپیپرها', 'Wallpapers')}</span></button>
          <button type="button" class="stg-tab ${activeTab === 'cookies' ? 'on' : ''}" data-stg-tab="cookies">${App.ICO.cookie || App.ICO.shield}<span>${lbl('کوکی و حریم', 'Cookies')}</span></button>
          <button type="button" class="stg-tab ${activeTab === 'data' ? 'on' : ''}" data-stg-tab="data">${App.ICO.gear}<span>${lbl('داده و صدا', 'Data')}</span></button>
          <div class="stg-nav-spacer"></div>
          <div class="stg-nav-sep"></div>
          <button type="button" class="stg-tab ${activeTab === 'about' ? 'on' : ''}" data-stg-tab="about">${App.ICO.info}<span>${lbl('درباره', 'About')}</span></button>
        </nav>
        <div class="stg-body pane-anim" id="settingsMain">
          ${renderActivePane()}
        </div>
      </div>
    `;
    syncThumbs(panel);
  }

  async function open(tab) {
    if (tab) activeTab = tab;
    if (App.Wallpaper) customWalls = await App.Wallpaper.listCustom();
    App.openModal('', 'settings', 'stg-panel');
    renderPanel();
  }

  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(() => syncThumbs()); }
  window.addEventListener('resize', () => syncThumbs(), { passive: true });

  function bindEvents() {
    if (typeof matchMedia === 'function') {
      const mq = matchMedia('(prefers-color-scheme: light)');
      const onScheme = () => {
        if (App.S && App.S.prefs && App.S.prefs.themeMode === 'system') {
          applyThemePrefs();
          if (App.Home && App.Home.render) App.Home.render();
          if (App.buildChrome) App.buildChrome();
        }
      };
      if (mq.addEventListener) mq.addEventListener('change', onScheme);
    }

    document.addEventListener('click', async (e) => {
      const tabBtn = e.target.closest('[data-stg-tab]');
      if (tabBtn) {
        activeTab = tabBtn.dataset.stgTab;
        if (activeTab === 'wallpapers' && App.Wallpaper) {
          customWalls = await App.Wallpaper.listCustom();
        }
        renderPanel(true);
        return;
      }

      const subBtn = e.target.closest('[data-stg-sub]');
      if (subBtn) {
        if (subBtn.dataset.stgSub === 'appear') appearSub = subBtn.dataset.val;
        else if (subBtn.dataset.stgSub === 'wall') wallSub = subBtn.dataset.val;
        else if (subBtn.dataset.stgSub === 'home') homeSub = subBtn.dataset.val;
        renderPanel();
        return;
      }

      const setBtn = e.target.closest('[data-stg-set]');
      if (setBtn) {
        const k = setBtn.dataset.stgSet;
        let v = setBtn.dataset.stgVal;
        if (k === 'sound' || k === 'homeShowSec' || k === 'homeShowDate' || k === 'homeShowGreeting' || k === 'homeShowEngines' || k === 'homeInAppSearch' || k === 'homeSuggest') v = v === 'on';
        else if (k === 'homeClock24') v = v === '24';
        setPref(k, v);
        return;
      }

      const langBtn = e.target.closest('[data-stg-lang]');
      if (langBtn) {
        const next = langBtn.dataset.stgLang;
        if (App.S.prefs.lang !== next) {
          App.S.prefs.lang = next;
          App.applyPrefs();
          App.save();
          App.buildChrome();
          App.refresh();
          if (App.Home && App.Home.render) App.Home.render();
          renderPanel(false, true);
        }
        return;
      }

      const avp = e.target.closest('[data-stg-avpreset]');
      if (avp && App.Home && App.Home.setAccount) {
        App.Home.setAccount({ avatarPreset: avp.dataset.stgAvpreset, avatarDataUrl: '' });
        renderPanel(false);
        return;
      }

      if (e.target.closest('[data-stg-av-reset]') && App.Home && App.Home.setAccount) {
        App.Home.setAccount({ avatarPreset: '', avatarDataUrl: '' });
        renderPanel(false);
        return;
      }

      const pc = e.target.closest('[data-stg-pcolor]');
      if (pc && App.Home && App.Home.setAccount) {
        App.Home.setAccount({ color: pc.dataset.stgPcolor, avatarPreset: '', avatarDataUrl: '' });
        renderPanel(false);
        return;
      }

      if (e.target.closest('[data-stg-open-widgets]')) {
        if (App.Home && App.Home.openWidgetsModal) App.Home.openWidgetsModal();
        return;
      }

      const cookieToggle = e.target.closest('[data-stg-cookie]');
      if (cookieToggle) {
        const c = loadCookiePrefs();
        c[cookieToggle.dataset.stgCookie] = cookieToggle.dataset.val === '1';
        saveCookiePrefs(c);
        renderPanel();
        return;
      }

      if (e.target.closest('[data-stg-cookie-save]')) {
        const c = loadCookiePrefs();
        c.decided = true;
        saveCookiePrefs(c);
        const bar = document.getElementById('tkCookieBar');
        if (bar) bar.remove();
        App.toast(lbl('ترجیحات کوکی ذخیره شد', 'Cookie preferences saved'), 'ok');
        return;
      }

      const delWall = e.target.closest('[data-stg-del-wall]');
      if (delWall) {
        e.stopPropagation();
        const id = delWall.dataset.stgDelWall;
        await App.Wallpaper.deleteCustom(id);
        customWalls = await App.Wallpaper.listCustom();
        if (App.S.prefs.wallpaper === id) {
          App.S.prefs.wallpaper = 'none';
          App.save();
          App.Wallpaper.apply(true);
        }
        renderPanel();
        return;
      }

      const wallBtn = e.target.closest('[data-stg-wall]');
      if (wallBtn) {
        const id = wallBtn.dataset.stgWall;
        App.S.prefs.wallpaper = id;
        App.save();
        App.Wallpaper.apply(true);
        renderPanel();
        return;
      }

      if (e.target.closest('[data-stg-clear-walls]')) {
        await App.Wallpaper.clearCustom();
        customWalls = [];
        if ((App.S.prefs.wallpaper || '').startsWith('custom:')) {
          App.S.prefs.wallpaper = 'none';
          App.save();
          App.Wallpaper.apply(true);
        }
        renderPanel();
        return;
      }

      if (e.target.closest('[data-stg-export]')) { App.doExport(); return; }
      if (e.target.closest('[data-stg-import]')) { document.getElementById('fileInput').click(); return; }
      const gdBtn = e.target.closest('[data-stg-gd]');
      if (gdBtn && App.DriveSync) {
        const act = gdBtn.dataset.stgGd;
        const inp = document.getElementById('stgGdriveClientId');
        if (inp) App.DriveSync.saveConfig({ clientId: inp.value.trim() });
        if (act === 'disconnect') {
          App.DriveSync.disconnect();
          App.toast(lbl('اتصال گوگل درایو قطع شد', 'Google Drive disconnected'), 'info');
          renderPanel();
          return;
        }
        gdBtn.disabled = true;
        try {
          if (act === 'connect') {
            await App.DriveSync.connect();
            App.toast(lbl('اتصال به گوگل درایو برقرار شد', 'Connected to Google Drive'), 'ok');
            renderPanel();
          } else if (act === 'push') {
            const res = await App.DriveSync.push();
            App.toast(lbl(`${res.habits} عادت در گوگل درایو ذخیره شد`, `Pushed ${res.habits} habits to Drive`), 'ok');
            renderPanel();
          } else if (act === 'pull') {
            const res = await App.DriveSync.pull();
            App.openConfirm(
              lbl('جایگزینی با دادهٔ گوگل درایو؟', 'Replace local data from Drive?'),
              lbl(
                `نسخهٔ درایو شامل ${res.cleaned.habits.length} عادت است. داده‌های فعلی این دستگاه جایگزین می‌شوند.`,
                `Drive backup contains ${res.cleaned.habits.length} habits. Local data will be replaced.`
              ),
              () => {
                App.DriveSync.applyPulledData(res);
                renderPanel();
                App.toast(lbl('همگام‌سازی از گوگل درایو انجام شد', 'Synced from Google Drive'), 'ok');
              }
            );
          }
        } catch (err) {
          App.toast((err && err.message) || lbl('خطا در ارتباط با گوگل درایو', 'Google Drive sync error'), 'warn');
        } finally {
          gdBtn.disabled = false;
        }
        return;
      }

      if (e.target.closest('[data-stg-reset]')) {
        App.openConfirm(
          lbl('پاک‌سازی همهٔ داده‌ها', 'Clear All Data'),
          lbl('همهٔ عادت‌ها، نماها و تاریخچهٔ فعلی پاک می‌شوند. این کار قابل بازگشت نیست.', 'All current habits, views, and history will be permanently erased. This cannot be undone.'),
          () => {
            const prefs = App.clone(App.S.prefs);
            App.S = App.buildEmptyState();
            App.S.prefs = prefs;
            App.save();
            applyThemePrefs();
            App.refresh();
            if (App.Home && App.Home.render) App.Home.render();
            App.toast(lbl('همهٔ داده‌ها پاک شدند', 'All data cleared'), 'ok');
          }
        );
      }
    });

    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'stgSearchApiUrl') {
        App.S.prefs.searchApiUrl = e.target.value.trim();
        App.save();
        return;
      }
      if (e.target && e.target.id === 'stgGdriveClientId' && App.DriveSync) {
        App.DriveSync.saveConfig({ clientId: e.target.value.trim() });
        return;
      }
      const r = e.target.closest('[data-stg-range]');
      if (!r) return;
      const k = r.dataset.stgRange;
      const v = Number(r.value);
      App.S.prefs[k] = v;
      if (k === 'wallOpacity') {
        const out = document.getElementById('stgOpacityVal');
        if (out) out.textContent = Math.round(v * 100) + '%';
        document.documentElement.style.setProperty('--wall-opacity', String(v));
      } else if (k === 'wallBlur') {
        const out = document.getElementById('stgBlurVal');
        if (out) out.textContent = v + 'px';
        document.documentElement.style.setProperty('--wall-blur', v + 'px');
      }
      App.save();
    });

    document.addEventListener('change', async (e) => {
      if (e.target && e.target.id === 'stgWallFile') {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file || !App.Wallpaper) return;
        const saved = await App.Wallpaper.saveCustom(file);
        if (saved) {
          customWalls = await App.Wallpaper.listCustom();
          App.S.prefs.wallpaper = saved.id;
          App.save();
          App.Wallpaper.apply(true);
          renderPanel();
          App.toast(lbl('تصویر ذخیره و اعمال شد', 'Wallpaper saved & applied'), 'ok');
        }
      }
    });
  }


    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'stgProfileForm' && App.Home && App.Home.setAccount) {
        e.preventDefault();
        const fd = new FormData(e.target);
        App.Home.setAccount({
          name: String(fd.get('name') || '').trim().slice(0, 32) || 'User',
          handle: String(fd.get('handle') || '').trim().slice(0, 48),
          bio: String(fd.get('bio') || '').trim().slice(0, 90),
          weeklyGoal: Math.min(100, Math.max(10, Number(fd.get('weeklyGoal')) || 80)),
          signedIn: true,
        });
        renderPanel(false);
        App.toast(lbl('پروفایل ذخیره شد', 'Profile saved'), 'ok');
      }
    });


    document.addEventListener('change', (e) => {
if (e.target && e.target.id === 'stgAvatarFile' && App.Home && App.Home.setAccount) {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => openAvatarCropModal(img);
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      }
    });

  function openAvatarCropModal(img) {
    document.getElementById('avatarCropOv')?.remove();
    const ov = document.createElement('div');
    ov.id = 'avatarCropOv';
    ov.className = 'crop-ov';
    ov.innerHTML = `
      <div class="crop-card" role="dialog" aria-modal="true" aria-label="${lbl('برش تصویر پروفایل', 'Crop Profile Photo')}">
        <div class="crop-head">
          <span>${lbl('برش و تنظیم تصویر پروفایل', 'Crop & Position Photo')}</span>
          <button type="button" class="icon-btn" style="width:28px;height:28px" id="cropCancelX" aria-label="Close">${App.ICO.x}</button>
        </div>
        <div class="crop-stage" id="cropStage">
          <canvas id="cropCanvas" width="240" height="240"></canvas>
          <div class="crop-frame" aria-hidden="true"></div>
        </div>
        <div class="crop-controls">
          <span class="crop-zoom-lbl">${lbl('بزرگ‌نمایی', 'Zoom')}</span>
          <input type="range" id="cropZoom" min="1" max="3" step="0.02" value="1">
          <span class="crop-zoom-val" id="cropZoomVal">1.0×</span>
        </div>
        <div class="crop-foot">
          <button type="button" class="btn btn-ghost" id="cropCancel">${lbl('انصراف', 'Cancel')}</button>
          <button type="button" class="btn btn-primary" id="cropSave">${App.ICO.check} ${lbl('ذخیره تصویر', 'Save Photo')}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const canvas = ov.querySelector('#cropCanvas');
    const ctx = canvas.getContext('2d');
    const zoomIn = ov.querySelector('#cropZoom');
    const zoomVal = ov.querySelector('#cropZoomVal');
    const S = 240;

    // Base scale so image always covers the square canvas cleanly
    const baseScale = Math.max(S / img.width, S / img.height);
    let zoom = 1;
    let ox = 0;
    let oy = 0;

    function clampOffsets() {
      const w = img.width * baseScale * zoom;
      const h = img.height * baseScale * zoom;
      const maxX = Math.max(0, (w - S) / 2);
      const maxY = Math.max(0, (h - S) / 2);
      ox = Math.max(-maxX, Math.min(maxX, ox));
      oy = Math.max(-maxY, Math.min(maxY, oy));
    }

    function draw(targetCtx, size) {
      clampOffsets();
      const k = size / S;
      const w = img.width * baseScale * zoom * k;
      const h = img.height * baseScale * zoom * k;
      targetCtx.clearRect(0, 0, size, size);
      targetCtx.drawImage(img, (size - w) / 2 + ox * k, (size - h) / 2 + oy * k, w, h);
    }

    draw(ctx, S);

    let dragging = false;
    let lx = 0;
    let ly = 0;
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      ox += e.clientX - lx;
      oy += e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      draw(ctx, S);
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(1, Math.min(3, zoom + (e.deltaY < 0 ? 0.1 : -0.1)));
      zoomIn.value = String(zoom.toFixed(2));
      zoomVal.textContent = `${zoom.toFixed(1)}×`;
      draw(ctx, S);
    }, { passive: false });

    zoomIn.addEventListener('input', () => {
      zoom = Number(zoomIn.value) || 1;
      zoomVal.textContent = `${zoom.toFixed(1)}×`;
      draw(ctx, S);
    });

    const close = () => ov.remove();
    ov.querySelector('#cropCancel').addEventListener('click', close);
    ov.querySelector('#cropCancelX').addEventListener('click', close);
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });

    ov.querySelector('#cropSave').addEventListener('click', () => {
      const out = document.createElement('canvas');
      out.width = 256;
      out.height = 256;
      draw(out.getContext('2d'), 256);
      App.Home.setAccount({ avatarDataUrl: out.toDataURL('image/jpeg', 0.86), avatarPreset: '' });
      renderPanel(false);
      App.toast(lbl('تصویر پروفایل ذخیره شد', 'Profile photo saved'), 'ok');
      close();
    });
  }

  App.Settings = {
    open,
    applyThemePrefs,
    bindEvents,
    syncThumbs,
    loadCookiePrefs,
    saveCookiePrefs,
    THEMES,
    WIDGET_LAYOUTS,
  };
})(window.Tekrar = window.Tekrar || {});
