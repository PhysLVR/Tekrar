/**
 * Tekrar Hybrid Search & Suggest Cloudflare Worker
 * Endpoints:
 *   GET /api/bertina-suggest?q=...
 *   GET /api/search?q=...&lang=fa|en&page=1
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
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function unwrapDdgUrl(href) {
  try {
    const raw = href.startsWith('//') ? 'https:' + href : href;
    const u = new URL(raw);
    const uddg = u.searchParams.get('uddg');
    if (uddg) return decodeURIComponent(uddg);
    return raw;
  } catch {
    return href;
  }
}

function getDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

async function fetchWithTimeout(url, opts = {}, ms = 4800) {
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
    const data = await res.json();
    return data;
  } catch {
    return { unreachable: true, suggestions: [] };
  }
}

async function searchBrave(q, lang, apiKey) {
  if (!apiKey) return [];
  try {
    const res = await fetchWithTimeout(
      `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=10&safesearch=moderate`,
      {
        headers: {
          Accept: 'application/json',
          'X-Subscription-Token': apiKey,
        },
      },
      4500
    );
    if (!res.ok) return [];
    const data = await res.json();
    const items = (data.web && data.web.results) || [];
    return items
      .map((r) => ({
        title: decodeHtml(r.title),
        url: r.url,
        snippet: decodeHtml(r.description || ''),
        domain: getDomain(r.url),
        source: 'Brave',
      }))
      .filter((r) => r.title && r.url && isSafe(`${r.title} ${r.snippet}`));
  } catch {
    return [];
  }
}

async function searchDuckDuckGoHtml(q, lang) {
  try {
    const kl = lang === 'fa' ? 'ir-fa' : 'wt-wt';
    const res = await fetchWithTimeout(
      `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=${kl}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html',
        },
      },
      5200
    );
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const blockRe = /<div class="result results_links[\s\S]*?<\/div>\s*<\/div>/gi;
    const blocks = html.match(blockRe) || [];

    for (const block of blocks) {
      if (results.length >= 12) break;
      const titleMatch = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!titleMatch) continue;
      const url = unwrapDdgUrl(titleMatch[1]);
      if (!url || !/^https?:\/\//i.test(url)) continue;
      const title = decodeHtml(titleMatch[2]);
      const snipMatch = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i)
        || block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
      const snippet = snipMatch ? decodeHtml(snipMatch[1]) : '';
      if (!isSafe(`${title} ${snippet}`)) continue;
      results.push({
        title,
        url,
        snippet,
        domain: getDomain(url),
        source: 'Web',
      });
    }
    return results;
  } catch {
    return [];
  }
}

async function searchWikipedia(q, lang) {
  const host = lang === 'fa' ? 'fa' : 'en';
  try {
    const res = await fetchWithTimeout(
      `https://${host}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&utf8=&format=json`,
      { headers: { Accept: 'application/json', 'User-Agent': 'TekrarSearchWorker/1.0' } },
      4000
    );
    if (!res.ok) return { list: [], card: null };
    const data = await res.json();
    const rawList = (data.query && data.query.search) || [];
    const list = rawList
      .map((item) => ({
        title: item.title,
        url: `https://${host}.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
        snippet: decodeHtml(item.snippet || ''),
        domain: `${host}.wikipedia.org`,
        source: 'Wikipedia',
      }))
      .filter((r) => isSafe(`${r.title} ${r.snippet}`));

    let card = null;
    if (list.length) {
      try {
        const sumRes = await fetchWithTimeout(
          `https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(list[0].title)}`,
          { headers: { Accept: 'application/json', 'User-Agent': 'TekrarSearchWorker/1.0' } },
          3500
        );
        if (sumRes.ok) {
          const sum = await sumRes.json();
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
  } catch {
    return { list: [], card: null };
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;
    const q = (url.searchParams.get('q') || '').trim();

    if (path === '/api/health' || path === '/') {
      return json({ ok: true, service: 'tekrar-hybrid-search-worker' });
    }

    if (path === '/api/bertina-suggest') {
      if (!q) return json({ suggestions: [] });
      const data = await searchBertinaSuggest(q);
      return json(data);
    }

    if (path === '/api/search') {
      if (!q) return json({ query: '', results: [], wiki: null, wikiList: [] });
      const hasFa = /[\u0600-\u06FF]/.test(q);
      const lang = url.searchParams.get('lang') || (hasFa ? 'fa' : 'en');

      const [braveRes, ddgRes, wikiRes] = await Promise.all([
        searchBrave(q, lang, env && env.BRAVE_API_KEY),
        searchDuckDuckGoHtml(q, lang),
        searchWikipedia(q, lang),
      ]);

      const merged = [];
      const seen = new Set();
      for (const item of [...braveRes, ...ddgRes]) {
        if (!item.url || seen.has(item.url)) continue;
        seen.add(item.url);
        merged.push(item);
      }

      return json({
        query: q,
        lang,
        total: merged.length,
        sources: [
          ...(braveRes.length ? ['Brave'] : []),
          ...(ddgRes.length ? ['Web'] : []),
          ...(wikiRes.list.length ? ['Wikipedia'] : []),
        ],
        results: merged,
        wiki: wikiRes.card,
        wikiList: wikiRes.list,
      });
    }

    return json({ error: 'Not found' }, 404);
  },
};
