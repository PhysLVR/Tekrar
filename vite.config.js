import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const DEV_VARS_PATH = path.resolve(process.cwd(), 'cloudflare-worker', '.dev.vars');
const KEY_NAMES = [
  'LANGSEARCH_API_KEY',
  'TAVILY_API_KEY',
  'SERPER_API_KEY',
  'EXA_API_KEY',
  'BRAVE_API_KEY',
];

function readDevVars() {
  const out = {};
  for (const k of KEY_NAMES) out[k] = '';
  try {
    if (!fs.existsSync(DEV_VARS_PATH)) return out;
    const raw = fs.readFileSync(DEV_VARS_PATH, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (KEY_NAMES.includes(k)) out[k] = v;
    }
  } catch {}
  return out;
}

function writeDevVars(nextKeys) {
  const dir = path.dirname(DEV_VARS_PATH);
  fs.mkdirSync(dir, { recursive: true });
  const lines = ['# Tekrar Hybrid Search API keys (auto-managed by DEV Search Lab — git-ignored)'];
  for (const k of KEY_NAMES) {
    const val = String(nextKeys[k] || '').trim();
    if (val) lines.push(`${k}=${val}`);
  }
  fs.writeFileSync(DEV_VARS_PATH, lines.join('\n') + '\n', 'utf8');
}

function maskKeys(env) {
  const status = {};
  for (const k of KEY_NAMES) {
    const v = String(env[k] || '').trim();
    status[k] = {
      configured: Boolean(v),
      last4: v.length >= 4 ? v.slice(-4) : '',
      length: v.length,
    };
  }
  return status;
}

const NSFW_TERMS = [
  'واژن', 'آلت تناسلی', 'پستان', 'پورن', 'پورنوگرافی', 'سکس', 'جنسی', 'هم‌خوابگی',
  'مقاربت', 'خودارضایی', 'ارگاسم', 'آمیزش', 'شهوت', 'کاندوم', 'فحشا', 'تن‌فروشی',
  'برهنه', 'لخت', 'اسکورت', 'سینه زنانه', 'بیضه', 'منی', 'پروستات', 'کلیتوریس',
  'porn', 'pornography', 'nsfw', 'xxx', 'sex', 'sexual', 'vagina', 'penis',
  'breast', 'erotic', 'nudity', 'nude', 'orgasm', 'masturbation', 'intercourse',
  'prostitution', 'hentai', 'fetish', 'genital', 'clitoris', 'onlyfans',
];

function isSafe(text) {
  const s = String(text || '').toLowerCase();
  return !NSFW_TERMS.some((term) => s.includes(term));
}

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function normUrl(url) {
  try {
    const u = new URL(url);
    u.hash = '';
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach((p) => u.searchParams.delete(p));
    return (u.hostname.replace(/^www\./, '').toLowerCase() + u.pathname.replace(/\/+$/, '') + (u.search || ''));
  } catch {
    return String(url || '').trim().toLowerCase();
  }
}

function getDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

function unwrapDdgUrl(href) {
  try {
    const raw = href.startsWith('//') ? 'https:' + href : href;
    const u = new URL(raw);
    const uddg = u.searchParams.get('uddg');
    return uddg ? decodeURIComponent(uddg) : raw;
  } catch {
    return href;
  }
}

async function fetchWithTimeout(url, opts = {}, timeoutMs = 5000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function runLangSearch(q, key) {
  if (!key) return { items: [], error: 'Missing key' };
  const res = await fetchWithTimeout('https://api.langsearch.com/v1/web-search', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, count: 10, contents: { highlights: true } }),
  }, 6000);
  if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
  const data = await res.json();
  const list = (data.data && data.data.webPages && data.data.webPages.value) || [];
  const items = list.map((r) => ({
    title: decodeHtml(r.name || r.title || ''),
    url: r.url,
    snippet: decodeHtml((Array.isArray(r.highlights) && r.highlights[0]) || r.snippet || r.summary || r.text || '').slice(0, 320),
    domain: getDomain(r.url),
    source: 'LangSearch',
  })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  return { items, error: null };
}

async function runTavily(q, key) {
  if (!key) return { items: [], error: 'Missing key' };
  const res = await fetchWithTimeout('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: key, query: q, search_depth: 'basic', max_results: 10 }),
  }, 6000);
  if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
  const data = await res.json();
  const items = (data.results || []).map((r) => ({
    title: decodeHtml(r.title || ''),
    url: r.url,
    snippet: decodeHtml(r.content || '').slice(0, 320),
    domain: getDomain(r.url),
    source: 'Tavily',
  })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  return { items, error: null };
}

async function runSerper(q, lang, key) {
  if (!key) return { items: [], error: 'Missing key' };
  const res = await fetchWithTimeout('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'X-API-KEY': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ q, hl: lang === 'fa' ? 'fa' : 'en', num: 10 }),
  }, 5500);
  if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
  const data = await res.json();
  const items = (data.organic || []).map((r) => ({
    title: decodeHtml(r.title || ''),
    url: r.link,
    snippet: decodeHtml(r.snippet || '').slice(0, 320),
    domain: getDomain(r.link),
    source: 'Serper',
  })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  return { items, error: null };
}

async function runExa(q, key) {
  if (!key) return { items: [], error: 'Missing key' };
  const res = await fetchWithTimeout('https://api.exa.ai/search', {
    method: 'POST',
    headers: { 'x-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q, type: 'lite', numResults: 10, contents: { text: { maxCharacters: 280 } } }),
  }, 6000);
  if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
  const data = await res.json();
  const items = (data.results || []).map((r) => ({
    title: decodeHtml(r.title || ''),
    url: r.url,
    snippet: decodeHtml(r.text || r.summary || '').slice(0, 320),
    domain: getDomain(r.url),
    source: 'Exa',
  })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  return { items, error: null };
}

async function runBrave(q, key) {
  if (!key) return { items: [], error: 'Missing key' };
  const res = await fetchWithTimeout(
    `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=10&safesearch=moderate`,
    { headers: { Accept: 'application/json', 'X-Subscription-Token': key } },
    5500
  );
  if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
  const data = await res.json();
  const items = ((data.web && data.web.results) || []).map((r) => ({
    title: decodeHtml(r.title || ''),
    url: r.url,
    snippet: decodeHtml(r.description || '').slice(0, 320),
    domain: getDomain(r.url),
    source: 'Brave',
  })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  return { items, error: null };
}

async function runDuckDuckGo(q, lang) {
  try {
    const kl = lang === 'fa' ? 'ir-fa' : 'wt-wt';
    const res = await fetchWithTimeout(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=${kl}`,
      { headers: { 'User-Agent': 'Mozilla/5.0 Chrome/126.0.0.0 Safari/537.36', Accept: 'text/html' } },
      5000
    );
    if (!res.ok) return { items: [], error: `HTTP ${res.status}` };
    const html = await res.text();
    const items = [];
    const blocks = html.match(/<div class="result results_links[\s\S]*?<\/div>\s*<\/div>/gi) || [];
    for (const block of blocks) {
      if (items.length >= 10) break;
      const tm = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!tm) continue;
      const url = unwrapDdgUrl(tm[1]);
      if (!url || !/^https?:\/\//i.test(url)) continue;
      const title = decodeHtml(tm[2]);
      const sm = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i) || block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
      const snippet = sm ? decodeHtml(sm[1]) : '';
      if (!isSafe(`${title} ${snippet}`)) continue;
      items.push({ title, url, snippet, domain: getDomain(url), source: 'DuckDuckGo' });
    }
    return { items, error: null };
  } catch (e) {
    return { items: [], error: e.message || 'Timeout' };
  }
}

async function runWikipedia(q, lang) {
  const host = lang === 'fa' ? 'fa' : 'en';
  try {
    const res = await fetchWithTimeout(
      `https://${host}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&utf8=&format=json`,
      { headers: { Accept: 'application/json', 'User-Agent': 'TekrarDevProxy/2.0' } },
      4500
    );
    if (!res.ok) return { list: [], card: null };
    const data = await res.json();
    const list = ((data.query && data.query.search) || []).map((item) => ({
      title: item.title,
      url: `https://${host}.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
      snippet: decodeHtml(item.snippet || ''),
      domain: `${host}.wikipedia.org`,
      source: 'Wikipedia',
    })).filter((r) => isSafe(`${r.title} ${r.snippet}`));

    let card = null;
    if (list.length) {
      try {
        const sr = await fetchWithTimeout(
          `https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(list[0].title)}`,
          { headers: { Accept: 'application/json', 'User-Agent': 'TekrarDevProxy/2.0' } },
          3500
        );
        if (sr.ok) {
          const sum = await sr.json();
          if (sum && sum.extract && isSafe(`${sum.title} ${sum.extract}`)) {
            card = {
              title: sum.title,
              extract: sum.extract,
              url: (sum.content_urls && sum.content_urls.desktop && sum.content_urls.desktop.page) || list[0].url,
              thumb: (sum.thumbnail && sum.thumbnail.source) || null,
              lang: host,
            };
          }
        }
      } catch {}
    }
    return { list, card };
  } catch { return { list: [], card: null }; }
}

function fuseRRF(lists) {
  const K = 60;
  const map = new Map();
  for (const list of lists) {
    list.forEach((item, idx) => {
      if (!item || !item.url) return;
      const key = normUrl(item.url);
      const score = 1 / (K + idx + 1);
      const existing = map.get(key);
      if (existing) {
        existing.score += score;
        if (!existing.sources.includes(item.source)) existing.sources.push(item.source);
        if (item.snippet && item.snippet.length > (existing.snippet || '').length) existing.snippet = item.snippet;
      } else {
        map.set(key, { ...item, score, sources: [item.source] });
      }
    });
  }
  return Array.from(map.values())
    .sort((a, b) => b.score - a.score)
    .map((r) => ({ ...r, score: Number((r.score * 100).toFixed(2)), hits: r.sources.length }));
}

function sendJson(res, code, payload) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); } catch { resolve({}); }
    });
  });
}

function tekrarSearchProxy() {
  const apiHandler = async (req, res, next) => {
    const rawUrl = req.url || '';
    if (!rawUrl.startsWith('/api/bertina-suggest') && !rawUrl.startsWith('/api/search') && !rawUrl.startsWith('/api/health')) {
      return next();
    }
    const url = new URL(rawUrl, 'http://localhost');
    const q = (url.searchParams.get('q') || '').trim();
    const env = readDevVars();

    if (rawUrl.startsWith('/api/health')) {
      return sendJson(res, 200, { ok: true, mode: 'vite-dev', providers: maskKeys(env) });
    }

    if (rawUrl.startsWith('/api/bertina-suggest')) {
      if (!q) return sendJson(res, 200, { suggestions: [] });
      try {
        const r = await fetchWithTimeout(
          `https://search.bertina.ir/api/suggest?q=${encodeURIComponent(q)}`,
          { headers: { Accept: 'application/json', Referer: 'https://search.bertina.ir/' } },
          3800
        );
        if (!r.ok) return sendJson(res, 200, { unreachable: true, suggestions: [] });
        return sendJson(res, 200, await r.json());
      } catch {
        return sendJson(res, 200, { unreachable: true, suggestions: [] });
      }
    }

    if (!q) return sendJson(res, 200, { query: '', results: [], wiki: null, wikiList: [] });
    const hasFa = /[\u0600-\u06FF]/.test(q);
    const lang = url.searchParams.get('lang') || (hasFa ? 'fa' : 'en');

    const safe = (p) => p.catch((e) => ({ items: [], error: e.message || 'Failed' }));
    const [langR, tavR, serpR, exaR, braveR, ddgR, wikiRes] = await Promise.all([
      env.LANGSEARCH_API_KEY ? safe(runLangSearch(q, env.LANGSEARCH_API_KEY)) : Promise.resolve({ items: [] }),
      env.TAVILY_API_KEY ? safe(runTavily(q, env.TAVILY_API_KEY)) : Promise.resolve({ items: [] }),
      env.SERPER_API_KEY ? safe(runSerper(q, lang, env.SERPER_API_KEY)) : Promise.resolve({ items: [] }),
      env.EXA_API_KEY ? safe(runExa(q, env.EXA_API_KEY)) : Promise.resolve({ items: [] }),
      env.BRAVE_API_KEY ? safe(runBrave(q, env.BRAVE_API_KEY)) : Promise.resolve({ items: [] }),
      safe(runDuckDuckGo(q, lang)),
      runWikipedia(q, lang),
    ]);

    const merged = fuseRRF([langR.items, tavR.items, serpR.items, exaR.items, braveR.items, ddgR.items]);
    const sources = [
      ...(langR.items.length ? ['LangSearch'] : []),
      ...(tavR.items.length ? ['Tavily'] : []),
      ...(serpR.items.length ? ['Serper'] : []),
      ...(exaR.items.length ? ['Exa'] : []),
      ...(braveR.items.length ? ['Brave'] : []),
      ...(ddgR.items.length ? ['DuckDuckGo'] : []),
      ...(wikiRes.list.length ? ['Wikipedia'] : []),
    ];

    return sendJson(res, 200, {
      query: q,
      lang,
      total: merged.length,
      sources,
      results: merged,
      wiki: wikiRes.card,
      wikiList: wikiRes.list,
    });
  };

  // Strictly DEV-only GUI endpoints (never registered in preview or production build)
  const devLabHandler = async (req, res, next) => {
    const rawUrl = (req.url || '').split('?')[0];
    if (rawUrl === '/__dev/search-keys') {
      if (req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          fileExists: fs.existsSync(DEV_VARS_PATH),
          filePath: 'cloudflare-worker/.dev.vars',
          keys: maskKeys(readDevVars()),
        });
      }
      if (req.method === 'POST') {
        const body = await readBody(req);
        const cur = readDevVars();
        for (const k of KEY_NAMES) {
          if (body && Object.prototype.hasOwnProperty.call(body, k)) {
            const val = body[k];
            if (val === '__CLEAR__') cur[k] = '';
            else if (typeof val === 'string' && val.trim()) cur[k] = val.trim();
          }
        }
        writeDevVars(cur);
        return sendJson(res, 200, {
          ok: true,
          fileExists: true,
          filePath: 'cloudflare-worker/.dev.vars',
          keys: maskKeys(cur),
        });
      }
    }

    if (rawUrl === '/__dev/test-provider' && req.method === 'POST') {
      const body = await readBody(req);
      const provider = String(body.provider || '').toLowerCase();
      const q = String(body.query || 'artificial intelligence').trim();
      const lang = /[\u0600-\u06FF]/.test(q) ? 'fa' : 'en';
      const env = readDevVars();
      const t0 = Date.now();
      try {
        let out = { items: [], error: null };
        if (provider === 'langsearch') out = await runLangSearch(q, body.overrideKey || env.LANGSEARCH_API_KEY);
        else if (provider === 'tavily') out = await runTavily(q, body.overrideKey || env.TAVILY_API_KEY);
        else if (provider === 'serper') out = await runSerper(q, lang, body.overrideKey || env.SERPER_API_KEY);
        else if (provider === 'exa') out = await runExa(q, body.overrideKey || env.EXA_API_KEY);
        else if (provider === 'brave') out = await runBrave(q, body.overrideKey || env.BRAVE_API_KEY);
        else if (provider === 'wikipedia') {
          const w = await runWikipedia(q, lang);
          out = { items: w.list, error: w.list.length ? null : 'No results' };
        } else {
          return sendJson(res, 400, { ok: false, error: 'Unknown provider' });
        }
        return sendJson(res, 200, {
          ok: !out.error && out.items.length > 0,
          provider,
          count: out.items.length,
          latencyMs: Date.now() - t0,
          sampleTitle: (out.items[0] && out.items[0].title) || '',
          error: out.error || (out.items.length ? null : '0 results returned'),
        });
      } catch (e) {
        return sendJson(res, 200, {
          ok: false,
          provider,
          count: 0,
          latencyMs: Date.now() - t0,
          error: e.message || 'Network error',
        });
      }
    }

    return next();
  };

  return {
    name: 'tekrar-search-proxy',
    configureServer(server) {
      server.middlewares.use(devLabHandler);
      server.middlewares.use(apiHandler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiHandler);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/tekrar/',
  plugins: [tekrarSearchProxy()],
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
});
