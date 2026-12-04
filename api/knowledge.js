import * as cheerio from 'cheerio';
import dns from 'node:dns/promises';

const MAX_PAGES = 12;
const MAX_RESPONSE_BYTES = 2_000_000;
const OWNER_PASSWORD = process.env.ZEE_OWNER_PASSWORD;

function respond(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

function isPrivateAddress(address) {
  const normalized = address.toLowerCase();
  return (
    normalized === '::1'
    || normalized.startsWith('fc')
    || normalized.startsWith('fd')
    || normalized.startsWith('fe8')
    || normalized.startsWith('fe9')
    || normalized.startsWith('fea')
    || normalized.startsWith('feb')
    || normalized.startsWith('127.')
    || normalized.startsWith('10.')
    || normalized.startsWith('192.168.')
    || normalized.startsWith('169.254.')
    || /^172\.(1[6-9]|2\d|3[01])\./.test(normalized)
    || normalized.startsWith('0.')
  );
}

async function validateUrl(rawUrl) {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error('Enter a valid absolute URL.');
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are allowed.');
  }
  if (url.username || url.password) {
    throw new Error('URLs containing embedded credentials are not allowed.');
  }

  const hostname = url.hostname.toLowerCase();
  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    throw new Error('Local and private network addresses are not allowed.');
  }

  let addresses;
  try {
    addresses = await dns.lookup(hostname, { all: true });
  } catch {
    throw new Error('The submitted hostname could not be resolved.');
  }
  if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error('The submitted URL resolves to a private network address.');
  }
  return url;
}

async function fetchPublicPage(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': 'ZeeAI-Knowledge-Ingestion/1.0' },
    });
    if (response.url) {
      await validateUrl(response.url);
    }
    if (!response.ok) {
      throw new Error(`Page returned HTTP ${response.status}.`);
    }
    const contentType = response.headers.get('content-type') || '';
    if (
      !contentType.includes('text/html')
      && !contentType.includes('application/xhtml')
      && !contentType.includes('application/xml')
      && !contentType.includes('text/xml')
    ) {
      throw new Error('Only public HTML pages can be extracted in this implementation.');
    }
    const text = await response.text();
    if (Buffer.byteLength(text) > MAX_RESPONSE_BYTES) {
      throw new Error('The page exceeds the 2 MB extraction limit.');
    }
    return { html: text, finalUrl: response.url || url.toString() };
  } finally {
    clearTimeout(timeout);
  }
}

function cleanText(value) {
  return String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function hashText(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function extractPage(html, finalUrl) {
  const $ = cheerio.load(html);
  $('script, style, noscript, nav, header, footer, aside, form, [aria-hidden="true"]').remove();

  const title = cleanText($('h1').first().text() || $('title').text());
  const description = cleanText(
    $('meta[name="description"]').attr('content')
    || $('meta[property="og:description"]').attr('content')
  );
  const language = $('html').attr('lang') || $('meta[http-equiv="content-language"]').attr('content') || 'unknown';
  const body = cleanText(
    $('main').text()
    || $('article').text()
    || $('[role="main"]').text()
    || $('body').text()
  );
  const paragraphs = [];
  $('main p, article p, [role="main"] p').each((_, element) => {
    const paragraph = cleanText($(element).text());
    if (paragraph && !paragraphs.includes(paragraph)) paragraphs.push(paragraph);
  });

  const links = [];
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href');
    if (!href) return;
    try {
      const absolute = new URL(href, finalUrl);
      if (['http:', 'https:'].includes(absolute.protocol)) {
        links.push({ label: cleanText($(element).text()) || absolute.hostname, href: absolute.toString() });
      }
    } catch {
      // Ignore malformed links.
    }
  });

  return {
    title,
    description,
    body: cleanText(paragraphs.join('\n\n') || body).slice(0, 20_000),
    language,
    canonicalUrl: $('link[rel="canonical"]').attr('href')
      ? new URL($('link[rel="canonical"]').attr('href'), finalUrl).toString()
      : finalUrl,
    links: links.filter((link, index, array) => (
      link.href !== finalUrl && array.findIndex((item) => item.href === link.href) === index
    )).slice(0, 100),
  };
}

async function extractSitemap(startUrl) {
  const origin = new URL(startUrl);
  const candidates = [new URL('/sitemap.xml', origin).toString()];
  const urls = [];
  for (const sitemapUrl of candidates) {
    try {
      await validateUrl(sitemapUrl);
      const { html } = await fetchPublicPage(sitemapUrl);
      const $ = cheerio.load(html, { xmlMode: true });
      $('urlset url loc').each((_, element) => urls.push($(element).text().trim()));
      $('sitemapindex sitemap loc').each((_, element) => urls.push($(element).text().trim()));
    } catch {
      // Sitemap discovery is optional.
    }
  }
  return [...new Set(urls)].slice(0, MAX_PAGES);
}

function authorized(req) {
  if (!OWNER_PASSWORD) return false;
  const authorization = req.headers?.authorization || '';
  return authorization === `Bearer ${OWNER_PASSWORD}`;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST');
    return respond(res, 204, {});
  }
  if (req.method !== 'POST') return respond(res, 405, { error: 'Method not allowed.' });
  if (!authorized(req)) return respond(res, 401, { error: 'Owner authorization required.' });

  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!rawUrl) return respond(res, 400, { error: 'Provide a public website URL.' });

  let startUrl;
  try {
    startUrl = await validateUrl(rawUrl);
  } catch (error) {
    return respond(res, 400, { error: error.message });
  }

  const sameOrigin = startUrl.origin;
  const queue = [startUrl.toString()];
  const sitemapUrls = await extractSitemap(startUrl);
  sitemapUrls.forEach((url) => {
    try {
      if (new URL(url).origin === sameOrigin) queue.push(url);
    } catch {
      // Ignore malformed sitemap entries.
    }
  });

  const visited = new Set();
  const pages = [];
  const failures = [];
  let maxPages = Number(req.body?.maxPages);
  if (!Number.isInteger(maxPages) || maxPages < 1) maxPages = 5;
  maxPages = Math.min(maxPages, MAX_PAGES);

  while (queue.length && pages.length < maxPages) {
    const rawPageUrl = queue.shift();
    if (!rawPageUrl || visited.has(rawPageUrl) || pages.length + failures.length >= maxPages * 2) continue;
    visited.add(rawPageUrl);

    try {
      const pageUrl = await validateUrl(rawPageUrl);
      if (pageUrl.origin !== sameOrigin) {
        failures.push({ url: rawPageUrl, reason: 'External domain blocked until explicitly approved.' });
        continue;
      }
      const fetched = await fetchPublicPage(pageUrl);
      const extracted = extractPage(fetched.html, fetched.finalUrl);
      const contentHash = hashText(extracted.body);
      pages.push({
        source: {
          url: extracted.canonicalUrl,
          domain: new URL(extracted.canonicalUrl).hostname,
          platform: 'website',
          sourceType: 'public_webpage',
          extractedAt: new Date().toISOString(),
        },
        content: {
          title: extracted.title,
          description: extracted.description,
          body: extracted.body,
          contentUrl: extracted.canonicalUrl,
          category: 'general_webpage',
          tags: [],
        },
        metadata: {
          language: extracted.language,
          contentHash,
          verificationStatus: 'unverified',
          approvalStatus: 'pending',
        },
        discoveredLinks: extracted.links,
      });

      extracted.links.forEach((link) => {
        try {
          const linkUrl = new URL(link.href);
          if (linkUrl.origin === sameOrigin && !visited.has(linkUrl.toString()) && queue.length < 30) {
            queue.push(linkUrl.toString());
          }
        } catch {
          // Ignore malformed discovered links.
        }
      });
    } catch (error) {
      failures.push({ url: rawPageUrl, reason: error instanceof Error ? error.message : 'Extraction failed.' });
    }
  }

  return respond(res, 200, {
    sourceUrl: startUrl.toString(),
    visited: visited.size,
    pages,
    discoveredLinks: pages.flatMap((page) => page.discoveredLinks || []).filter((link, index, array) => (
      array.findIndex((item) => item.href === link.href) === index
    )),
    failures,
  });
}
