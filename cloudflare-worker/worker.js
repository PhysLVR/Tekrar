/**
 * Tekrar Hybrid Analytical Search & Suggest Cloudflare Worker
 * Parallel providers: LangSearch, Tavily, Serper.dev, Exa AI, Brave, DuckDuckGo (fallback), Wikipedia
 * Ranking: Reciprocal Rank Fusion (RRF) with cross-engine source overlap tracking
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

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

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=120',
    },
  });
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

async function fetchWithTimeout(url, opts = {}, ms = 5000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function searchBertinaSuggest(q) {
  try {
    const res = await fetchWithTimeout(
      `https://search.bertina.ir/api/suggest?q=${encodeURIComponent(q)}`,
      { headers: { Accept: 'application/json', Referer: 'https://search.bertina.ir/' } },
      3800
    );
    if (!res.ok) return { unreachable: true, suggestions: [] };
    return await res.json();
  } catch {
    return { unreachable: true, suggestions: [] };
  }
}

async function searchLangSearch(q, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout('https://api.langsearch.com/v1/web-search', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, count: 10, contents: { highlights: true } }),
    }, 5500);
    if (!res.ok) return [];
    const data = await res.json();
    const list = (data.data && data.data.webPages && data.data.webPages.value) || [];
    return list.map((r) => ({
      title: decodeHtml(r.name || r.title || ''),
      url: r.url,
      snippet: decodeHtml((Array.isArray(r.highlights) && r.highlights[0]) || r.snippet || r.summary || r.text || '').slice(0, 320),
      domain: getDomain(r.url),
      source: 'LangSearch',
    })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch { return []; }
}

async function searchTavily(q, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey, query: q, search_depth: 'basic', max_results: 10 }),
    }, 5500);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((r) => ({
      title: decodeHtml(r.title || ''),
      url: r.url,
      snippet: decodeHtml(r.content || '').slice(0, 320),
      domain: getDomain(r.url),
      source: 'Tavily',
    })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch { return []; }
}

async function searchSerper(q, lang, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'X-API-KEY': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ q, hl: lang === 'fa' ? 'fa' : 'en', num: 10 }),
    }, 5000);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.organic || []).map((r) => ({
      title: decodeHtml(r.title || ''),
      url: r.link,
      snippet: decodeHtml(r.snippet || '').slice(0, 320),
      domain: getDomain(r.link),
      source: 'Serper',
    })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch { return []; }
}

async function searchExa(q, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout('https://api.exa.ai/search', {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: q, type: 'lite', numResults: 10, contents: { text: { maxCharacters: 280 } } }),
    }, 5500);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.results || []).map((r) => ({
      title: decodeHtml(r.title || ''),
      url: r.url,
      snippet: decodeHtml(r.text || r.summary || '').slice(0, 320),
      domain: getDomain(r.url),
      source: 'Exa',
    })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch { return []; }
}

async function searchBrave(q, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout(
      `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=10&safesearch=moderate`,
      { headers: { Accept: 'application/json', 'X-Subscription-Token': apiKey } },
      5000
    );
    if (!res.ok) return [];
    const data = await res.json();
    return ((data.web && data.web.results) || []).map((r) => ({
      title: decodeHtml(r.title || ''),
      url: r.url,
      snippet: decodeHtml(r.description || '').slice(0, 320),
      domain: getDomain(r.url),
      source: 'Brave',
    })).filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch { return []; }
}

async function searchDuckDuckGoHtml(q, lang) {
  try {
    const kl = lang === 'fa' ? 'ir-fa' : 'wt-wt';
    const res = await fetchWithTimeout(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=${kl}`,
      { headers: { 'User-Agent': 'Mozilla/5.0 Chrome/126.0.0.0 Safari/537.36', Accept: 'text/html' } },
      4800
    );
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const blocks = html.match(/<div class="result results_links[\s\S]*?<\/div>\s*<\/div>/gi) || [];
    for (const block of blocks) {
      if (results.length >= 10) break;
      const tm = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!tm) continue;
      const url = unwrapDdgUrl(tm[1]);
      if (!url || !/^https?:\/\//i.test(url)) continue;
      const title = decodeHtml(tm[2]);
      const sm = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i) || block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
      const snippet = sm ? decodeHtml(sm[1]) : '';
      if (!isSafe(`${title} ${snippet}`)) continue;
      results.push({ title, url, snippet, domain: getDomain(url), source: 'DuckDuckGo' });
    }
    return results;
  } catch { return []; }
}

async function searchWikipedia(q, lang) {
  const host = lang === 'fa' ? 'fa' : 'en';
  try {
    const res = await fetchWithTimeout(
      `https://${host}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&utf8=&format=json`,
      { headers: { Accept: 'application/json', 'User-Agent': 'TekrarSearchWorker/2.0' } },
      4000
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
          { headers: { Accept: 'application/json', 'User-Agent': 'TekrarSearchWorker/2.0' } },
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
        map.set(key, {
          ...item,
          score,
          sources: [item.source],
        });
      }
    });
  }
  return Array.from(map.values())
    .sort((a, b) => b.score - a.score)
    .map((r) => ({ ...r, score: Number((r.score * 100).toFixed(2)), hits: r.sources.length }));
}

export default {
  async fetch(request, env = {}) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

    const url = new URL(request.url);
    const path = url.pathname;
    const q = (url.searchParams.get('q') || '').trim();

    if (path === '/api/health' || path === '/') {
      return json({
        ok: true,
        service: 'tekrar-hybrid-search-worker',
        providers: {
          langsearch: Boolean(env.LANGSEARCH_API_KEY),
          tavily: Boolean(env.TAVILY_API_KEY),
          serper: Boolean(env.SERPER_API_KEY),
          exa: Boolean(env.EXA_API_KEY),
          brave: Boolean(env.BRAVE_API_KEY),
          wikipedia: true,
        },
      });
    }

    if (path === '/api/bertina-suggest') {
      if (!q) return json({ suggestions: [] });
      return json(await searchBertinaSuggest(q));
    }

    if (path === '/api/search') {
      if (!q) return json({ query: '', results: [], wiki: null, wikiList: [] });
      const hasFa = /[\u0600-\u06FF]/.test(q);
      const lang = url.searchParams.get('lang') || (hasFa ? 'fa' : 'en');

      const [langRes, tavilyRes, serperRes, exaRes, braveRes, ddgRes, wikiRes] = await Promise.all([
        searchLangSearch(q, env.LANGSEARCH_API_KEY),
        searchTavily(q, env.TAVILY_API_KEY),
        searchSerper(q, lang, env.SERPER_API_KEY),
        searchExa(q, env.EXA_API_KEY),
        searchBrave(q, env.BRAVE_API_KEY),
        searchDuckDuckGoHtml(q, lang),
        searchWikipedia(q, lang),
      ]);

      const merged = fuseRRF([langRes, tavilyRes, serperRes, exaRes, braveRes, ddgRes]);
      const activeSources = [
        ...(langRes.length ? ['LangSearch'] : []),
        ...(tavilyRes.length ? ['Tavily'] : []),
        ...(serperRes.length ? ['Serper'] : []),
        ...(exaRes.length ? ['Exa'] : []),
        ...(braveRes.length ? ['Brave'] : []),
        ...(ddgRes.length ? ['DuckDuckGo'] : []),
        ...(wikiRes.list.length ? ['Wikipedia'] : []),
      ];

      return json({
        query: q,
        lang,
        total: merged.length,
        sources: activeSources,
        results: merged,
        wiki: wikiRes.card,
        wikiList: wikiRes.list,
      });
    }

    return json({ error: 'Not found' }, 404);
  },
};
