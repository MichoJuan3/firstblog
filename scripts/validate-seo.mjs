import { readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const base = 'https://techwemate.com';
const urls = readdirSync('dist').filter(n => /^sitemap-\d+\.xml$/.test(n)).flatMap(n => [...readFileSync('dist/'+n,'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
assert(urls.length, 'Sitemap empty');
const normalize = p => decodeURI(p).replace(/\/+$/, '') || '/';
const paths = new Set(urls.map(u => normalize(new URL(u).pathname)));
for (const u of urls) {
  const parsed = new URL(u);
  assert.equal(parsed.origin, base);
  assert(!/^\/(?:404(?:\.html)?|thank-you)\/?$/.test(parsed.pathname), 'Non-indexable page in sitemap: '+parsed.pathname);
}
for (const line of readFileSync('public/_redirects','utf8').split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [from,to,status] = line.trim().split(/\s+/);
  assert.equal(status,'301');
  assert(!paths.has(normalize(from)), 'Redirect source in sitemap: '+from);
  if (from === '/sitemap.xml') {
    assert.equal(to, '/sitemap-index.xml');
    assert(existsSync('dist/sitemap-index.xml'), 'Missing sitemap index');
  } else assert(paths.has(normalize(to)), 'Redirect destination missing from sitemap: '+to);
}
const rss = readFileSync('dist/rss.xml','utf8');
for (const item of rss.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
  const link = item[1].match(/<link>(.*?)<\/link>/)?.[1];
  assert(link && paths.has(normalize(new URL(link).pathname)), 'RSS URL missing from sitemap: '+link);
}
assert(existsSync('dist/404.html'), 'Missing custom 404');
assert(/noindex/.test(readFileSync('dist/404.html','utf8')), '404 missing noindex');

// Only explicitly verified language equivalents may announce hreflang.
const financeAlternates = {
  en: base + '/digital-finance/',
  fr: base + '/fr/finance-digitale/',
};
const languageByPath = new Map(Object.entries(financeAlternates).map(([lang, url]) =>
  [normalize(new URL(url).pathname), lang]
));
const attr = (tag, name) => tag.match(new RegExp('\\s' + name + '\\s*=\\s*(["\x27])(.*?)\\1', 'i'))?.[2];
const links = html => [...html.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]);
for (const path of languageByPath.keys()) {
  assert(paths.has(path), 'Translation missing from sitemap: ' + path);
}
for (const path of paths) {
  const candidates = path === '/' ? ['dist/index.html'] : ['dist' + path + '/index.html', 'dist' + path + '.html'];
  const file = candidates.find(existsSync);
  assert(file, 'Missing HTML for sitemap path: ' + path);
  const html = readFileSync(file, 'utf8');
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  const canon = links(head).filter(tag => attr(tag, 'rel') === 'canonical').map(tag => attr(tag, 'href'));
  assert.deepEqual(canon, [base + (path === '/' ? '/' : path + '/')], 'Noncanonical sitemap page: ' + path);
  assert(!/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*\bnoindex\b/i.test(head), 'Noindex sitemap page: '+path);
  const alternates = links(head).filter(tag => attr(tag, 'hreflang') !== undefined);
  const lang = languageByPath.get(path);
  assert.equal(links(html).filter(tag => attr(tag, 'hreflang') !== undefined).length, alternates.length, 'hreflang outside head: ' + path);
  if (!lang) {
    assert.equal(alternates.length, 0, 'Unexpected hreflang on unpaired page: ' + path);
    continue;
  }
  assert.equal(attr(html.match(/<html\b[^>]*>/i)?.[0] || '', 'lang'), lang, 'Incorrect HTML language: ' + path);
  const canonical = links(head).filter(tag => attr(tag, 'rel') === 'canonical');
  assert.deepEqual(canonical.map(tag => attr(tag, 'href')), [financeAlternates[lang]], 'Incorrect canonical: ' + path);
  assert.equal(alternates.length, 2, 'Incorrect alternate count: ' + path);
  for (const [code, url] of Object.entries(financeAlternates)) {
    assert.deepEqual(alternates.filter(tag => attr(tag, 'hreflang') === code).map(tag =>
      [attr(tag, 'rel'), attr(tag, 'href')]), [['alternate', url]], 'Missing or incorrect hreflang ' + code + ': ' + path);
  }
}
console.log('Hreflang checks passed: 2 reciprocal language pages');

console.log('SEO checks passed: '+urls.length+' sitemap URLs');
