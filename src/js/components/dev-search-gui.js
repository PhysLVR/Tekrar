/* =========================================================
   DEV Search Lab GUI (Loaded ONLY in Vite dev mode)
   Visually manages cloudflare-worker/.dev.vars API keys,
   tests each provider live, runs RRF hybrid search preview,
   and copies Wrangler secret deploy commands.
   ========================================================= */
(function (App) {
  'use strict';

  const PROVIDERS = [
    { id: 'langsearch', envKey: 'LANGSEARCH_API_KEY', name: 'LangSearch', url: 'https://langsearch.com/', quotaFa: 'سهمیه رایگان روزانه', quotaEn: 'Daily free tokens' },
    { id: 'tavily', envKey: 'TAVILY_API_KEY', name: 'Tavily', url: 'https://www.tavily.com/pricing', quotaFa: '۱,۰۰۰ اعتبار ماهانه (بدون کارت)', quotaEn: '1,000 credits/mo (no card)' },
    { id: 'serper', envKey: 'SERPER_API_KEY', name: 'Serper.dev (Google)', url: 'https://serper.dev/', quotaFa: '۲,۵۰۰ جستجوی رایگان (بدون کارت)', quotaEn: '2,500 free queries (no card)' },
    { id: 'exa', envKey: 'EXA_API_KEY', name: 'Exa AI', url: 'https://exa.ai/pricing', quotaFa: '$10 اعتبار ماهانه', quotaEn: '$10/mo free credits' },
    { id: 'brave', envKey: 'BRAVE_API_KEY', name: 'Brave Search', url: 'https://api-dashboard.search.brave.com/documentation/pricing', quotaFa: '$5 اعتبار ماهانه (نیازمند کارت)', quotaEn: '$5/mo credit (card req.)' },
  ];

  const isFa = () => (App.L ? App.L() === 'fa' : true);
  const lbl = (fa, en) => (isFa() ? fa : en);

  let fab = null;
  let ov = null;
  let keyStatus = {};
  let testStates = {};

  function toast(msg, kind = 'ok') {
    if (App.toast) App.toast(msg, kind);
  }

  async function fetchKeyStatus() {
    try {
      const r = await fetch('/__dev/search-keys');
      if (!r.ok) return;
      const d = await r.json();
      keyStatus = d.keys || {};
    } catch {}
  }

  async function saveKeys() {
    const payload = {};
    PROVIDERS.forEach((p) => {
      const inp = ov.querySelector(`#devKey_${p.id}`);
      if (!inp) return;
      const v = inp.value.trim();
      if (v) payload[p.envKey] = v;
    });
    const r = await fetch('/__dev/search-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      const d = await r.json();
      keyStatus = d.keys || {};
      renderPanel();
      toast(lbl('کلیدها در cloudflare-worker/.dev.vars ذخیره و اعمال شدند', 'Saved to cloudflare-worker/.dev.vars'), 'ok');
    } else {
      toast(lbl('خطا در ذخیره کلیدها', 'Failed to save keys'), 'warn');
    }
  }

  async function clearKey(envKey) {
    const r = await fetch('/__dev/search-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [envKey]: '__CLEAR__' }),
    });
    if (r.ok) {
      const d = await r.json();
      keyStatus = d.keys || {};
      renderPanel();
      toast(lbl('کلید حذف شد', 'Key cleared'), 'info');
    }
  }

  async function testProvider(p) {
    const qInp = ov.querySelector('#devTestQuery');
    const q = (qInp ? qInp.value : '').trim() || 'artificial intelligence';
    const kInp = ov.querySelector(`#devKey_${p.id}`);
    const overrideKey = kInp ? kInp.value.trim() : '';
    testStates[p.id] = { loading: true };
    renderPanel();
    try {
      const r = await fetch('/__dev/test-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: p.id, query: q, overrideKey: overrideKey || undefined }),
      });
      testStates[p.id] = await r.json();
    } catch (e) {
      testStates[p.id] = { ok: false, error: e.message || 'Network error' };
    }
    renderPanel();
  }

  async function runHybridTest() {
    const qInp = ov.querySelector('#devTestQuery');
    const out = ov.querySelector('#devRrfOut');
    const q = (qInp ? qInp.value : '').trim();
    if (!q || !out) return;
    out.innerHTML = `<div class="dev-lab-res">${lbl('در حال اجرای جستجوی موازی RRF...', 'Running parallel RRF search...')}</div>`;
    try {
      const lang = /[\u0600-\u06FF]/.test(q) ? 'fa' : 'en';
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}&lang=${lang}`);
      const d = await r.json();
      const items = (d.results || []).slice(0, 8);
      if (!items.length) {
        out.innerHTML = `<div class="dev-lab-res">${lbl('نتیجه وب پیدا نشد. حداقل یک کلید API وارد و تست کنید.', 'No web results. Add & test at least one API key.')}</div>`;
        return;
      }
      out.innerHTML = `
        <div class="dev-lab-res">${lbl(`منابع فعال: ${(d.sources || []).join('، ')}`, `Active sources: ${(d.sources || []).join(', ')}`)}</div>
        ${items.map((it) => `
          <div class="dev-lab-rrf-item">
            <a href="${App.esc(it.url)}" target="_blank" rel="noopener noreferrer">${App.esc(it.title)}</a>
            <div class="dev-lab-rrf-meta">
              <span>${App.esc(it.domain)}</span>
              <span>•</span>
              <span>RRF: ${it.score}</span>
              <span>•</span>
              <span>${(it.sources || []).join(' + ')}</span>
            </div>
          </div>`).join('')}`;
    } catch (e) {
      out.innerHTML = `<div class="dev-lab-res">${App.esc(e.message)}</div>`;
    }
  }

  function renderPanel() {
    if (!ov) return;
    const prevQ = (ov.querySelector('#devTestQuery') && ov.querySelector('#devTestQuery').value) || 'هوش مصنوعی';
    const prevVals = {};
    PROVIDERS.forEach((p) => {
      const el = ov.querySelector(`#devKey_${p.id}`);
      if (el) prevVals[p.id] = el.value;
    });

    const configuredCmds = PROVIDERS
      .filter((p) => keyStatus[p.envKey] && keyStatus[p.envKey].configured)
      .map((p) => `npx wrangler secret put ${p.envKey}`);

    ov.innerHTML = `
      <div class="dev-lab-panel" role="dialog" aria-label="DEV Search Lab">
        <div class="dev-lab-head">
          <div class="dev-lab-title">
            <span>${lbl('آزمایشگاه جستجوی ترکیبی', 'Hybrid Search Lab')}</span>
            <span class="dev-lab-tag">DEV ONLY</span>
          </div>
          <button type="button" class="dev-lab-btn" data-dev-close="1">${lbl('بستن', 'Close')}</button>
        </div>

        <div class="dev-lab-note">
          ${lbl(
            'کلیدهایی که اینجا وارد می‌کنید فقط به‌صورت محلی در فایل git-ignored با نام cloudflare-worker/.dev.vars ذخیره می‌شوند و هرگز وارد بیلد نهایی یا GitHub نمی‌شوند.',
            'Keys saved here go strictly to local git-ignored cloudflare-worker/.dev.vars and are never bundled into production builds.'
          )}
        </div>

        <div class="dev-lab-row">
          <input type="text" class="dev-lab-in" id="devTestQuery" value="${App.esc(prevQ)}" placeholder="${lbl('عبارت تست...', 'Test query...')}">
          <button type="button" class="dev-lab-btn primary" data-dev-rrf="1">${lbl('اجرای تست ترکیبی RRF', 'Run Hybrid RRF Test')}</button>
        </div>
        <div class="dev-lab-rrf-out" id="devRrfOut"></div>

        <div class="dev-lab-section-title">${lbl('پیکربندی و تست تک‌به‌تک سرویس‌های API', 'API Providers & Live Test')}</div>
        <div class="dev-lab-grid">
          ${PROVIDERS.map((p) => {
            const st = keyStatus[p.envKey] || {};
            const ts = testStates[p.id];
            let badgeHtml = `<span class="dev-lab-status">${lbl('خالی', 'Not set')}</span>`;
            if (ts && ts.loading) badgeHtml = `<span class="dev-lab-status">${lbl('در حال تست...', 'Testing...')}</span>`;
            else if (ts && ts.ok) badgeHtml = `<span class="dev-lab-status ok">OK · ${ts.count} · ${ts.latencyMs}ms</span>`;
            else if (ts && !ts.ok) badgeHtml = `<span class="dev-lab-status err">${App.esc(ts.error || 'Error')}</span>`;
            else if (st.configured) badgeHtml = `<span class="dev-lab-status ok">${lbl(`ذخیره‌شده (...${st.last4})`, `Saved (...${st.last4})`)}</span>`;
            return `
              <div class="dev-lab-card">
                <div class="dev-lab-card-top">
                  <div class="dev-lab-name">
                    <span>${p.name}</span>
                    <a class="dev-lab-link" href="${p.url}" target="_blank" rel="noopener noreferrer">${lbl('دریافت کلید', 'Get key')} ↗</a>
                    <span class="dev-lab-res">(${lbl(p.quotaFa, p.quotaEn)})</span>
                  </div>
                  ${badgeHtml}
                </div>
                <div class="dev-lab-row">
                  <input type="password" class="dev-lab-in" id="devKey_${p.id}" value="${App.esc(prevVals[p.id] || '')}" placeholder="${st.configured ? `••••••••${st.last4}` : p.envKey}" autocomplete="off">
                  <button type="button" class="dev-lab-btn" data-dev-test="${p.id}">${lbl('تست', 'Test')}</button>
                  ${st.configured ? `<button type="button" class="dev-lab-btn" data-dev-clear="${p.envKey}">${lbl('حذف', 'Clear')}</button>` : ''}
                </div>
                ${ts && ts.ok && ts.sampleTitle ? `<div class="dev-lab-res">${lbl('نمونه:', 'Sample:')} ${App.esc(ts.sampleTitle)}</div>` : ''}
              </div>`;
          }).join('')}
        </div>

        <div class="dev-lab-section-title">${lbl('دستورات آماده برای انتقال به Cloudflare Worker', 'Cloudflare Worker Deploy Commands')}</div>
        <div class="dev-lab-cmd-box">
          <code>${App.esc(['cd cloudflare-worker', ...configuredCmds, 'npx wrangler deploy'].join(' && '))}</code>
          <button type="button" class="dev-lab-btn" data-dev-copy="1">${lbl('کپی', 'Copy')}</button>
        </div>

        <div class="dev-lab-foot">
          <span class="dev-lab-res">${lbl('پس از ذخیره، صفحه جستجوی ترکیبی بلافاصله از کلیدهای جدید استفاده می‌کند.', 'Saved keys activate immediately on /api/search without restart.')}</span>
          <button type="button" class="dev-lab-btn primary" data-dev-save="1">${lbl('ذخیره کلیدها در .dev.vars', 'Save Keys to .dev.vars')}</button>
        </div>
      </div>`;
  }

  async function open() {
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'dev-lab-ov';
      document.body.appendChild(ov);
      ov.addEventListener('click', (e) => {
        if (e.target === ov || e.target.closest('[data-dev-close]')) {
          ov.classList.remove('open');
          return;
        }
        if (e.target.closest('[data-dev-save]')) { saveKeys(); return; }
        if (e.target.closest('[data-dev-rrf]')) { runHybridTest(); return; }
        const testBtn = e.target.closest('[data-dev-test]');
        if (testBtn) {
          const p = PROVIDERS.find((x) => x.id === testBtn.dataset.devTest);
          if (p) testProvider(p);
          return;
        }
        const clrBtn = e.target.closest('[data-dev-clear]');
        if (clrBtn) { clearKey(clrBtn.dataset.devClear); return; }
        if (e.target.closest('[data-dev-copy]')) {
          const code = ov.querySelector('.dev-lab-cmd-box code');
          if (code && navigator.clipboard) {
            navigator.clipboard.writeText(code.textContent);
            toast(lbl('دستور کپی شد', 'Copied'), 'ok');
          }
        }
      });
    }
    await fetchKeyStatus();
    renderPanel();
    ov.classList.add('open');
  }

  function init() {
    if (fab) return;
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'dev-lab-fab';
    fab.innerHTML = `<span class="dev-lab-dot"></span><span>DEV · Search Lab</span>`;
    fab.addEventListener('click', open);
    document.body.appendChild(fab);
  }

  App.DevSearchLab = { init, open };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(window.Tekrar = window.Tekrar || {});
