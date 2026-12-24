import { defineConfig } from 'vite';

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

async function fetchTextWithTimeout(url, timeoutMs = 4500, extraHeaders = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
        ...extraHeaders,
      },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJsonWithTimeout(url, timeoutMs = 4000, extraHeaders = {}) {
  const text = await fetchTextWithTimeout(url, timeoutMs, {
    Accept: 'application/json, text/plain, */*',
    ...extraHeaders,
  });
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function searchDuckDuckGoHtml(q, lang) {
  const kl = lang === 'fa' ? 'ir-fa' : 'wt-wt';
  const html = await fetchTextWithTimeout(
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}&kl=${kl}`,
    5200,
    { Accept: 'text/html' }
  );
  if (!html) return [];
  const results = [];
  const blocks = html.match(/<div class="result results_links[\s\S]*?<\/div>\s*<\/div>/gi) || [];
  for (const block of blocks) {
    if (results.length >= 12) break;
    const titleMatch = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!titleMatch) continue;
    const url = unwrapDdgUrl(titleMatch[1]);
    if (!url || !/^https?:\/\//i.test(url)) continue;
    const title = decodeHtml(titleMatch[2]);
    const snipMatch =
      block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/i) ||
      block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/div>/i);
    const snippet = snipMatch ? decodeHtml(snipMatch[1]) : '';
    if (!isSafe(`${title} ${snippet}`)) continue;
    results.push({ title, url, snippet, domain: getDomain(url), source: 'Web' });
  }
  return results;
}

async function searchWikipedia(q, lang) {
  const host = lang === 'fa' ? 'fa' : 'en';
  const data = await fetchJsonWithTimeout(
    `https://${host}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=5&utf8=&format=json`,
    4000
  );
  const rawList = (data && data.query && data.query.search) || [];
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
    const sum = await fetchJsonWithTimeout(
      `https://${host}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(list[0].title)}`,
      3500
    );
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
  return { list, card };
}

function sendJson(res, code, payload) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function tekrarSearchProxy() {
  const handler = async (req, res, next) => {
    const rawUrl = req.url || '';
    if (!rawUrl.startsWith('/api/bertina-suggest') && !rawUrl.startsWith('/api/search')) {
      return next();
    }

    const url = new URL(rawUrl, 'http://localhost');
    const q = (url.searchParams.get('q') || '').trim();

    if (rawUrl.startsWith('/api/bertina-suggest')) {
      if (!q) return sendJson(res, 200, { suggestions: [] });
      const data = await fetchJsonWithTimeout(
        `https://search.bertina.ir/api/suggest?q=${encodeURIComponent(q)}`,
        3800,
        { Referer: 'https://search.bertina.ir/' }
      );
      if (!data) return sendJson(res, 200, { unreachable: true, suggestions: [] });
      return sendJson(res, 200, data);
    }

    if (!q) return sendJson(res, 200, { query: '', results: [], wiki: null, wikiList: [] });
    const hasFa = /[\u0600-\u06FF]/.test(q);
    const lang = url.searchParams.get('lang') || (hasFa ? 'fa' : 'en');
    const [ddgRes, wikiRes] = await Promise.all([
      searchDuckDuckGoHtml(q, lang),
      searchWikipedia(q, lang),
    ]);
    return sendJson(res, 200, {
      query: q,
      lang,
      total: ddgRes.length,
      sources: [
        ...(ddgRes.length ? ['Web'] : []),
        ...(wikiRes.list.length ? ['Wikipedia'] : []),
      ],
      results: ddgRes,
      wiki: wikiRes.card,
      wikiList: wikiRes.list,
    });
  };

  return {
    name: 'tekrar-search-proxy',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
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
