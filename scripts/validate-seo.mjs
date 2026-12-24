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
  assert(!/^\/404(?:\.html|\/)?$/.test(parsed.pathname), '404 in sitemap');
}
for (const line of readFileSync('public/_redirects','utf8').split(/\r?\n/)) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [from,to,status] = line.trim().split(/\s+/);
  assert.equal(status,'301');
  assert(!paths.has(normalize(from)), 'Redirect source in sitemap: '+from);
  assert(paths.has(normalize(to)), 'Redirect destination missing from sitemap: '+to);
}
const rss = readFileSync('dist/rss.xml','utf8');
for (const item of rss.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
  const link = item[1].match(/<link>(.*?)<\/link>/)?.[1];
  assert(link && paths.has(normalize(new URL(link).pathname)), 'RSS URL missing from sitemap: '+link);
}
assert(existsSync('dist/404.html'), 'Missing custom 404');
assert(/noindex/.test(readFileSync('dist/404.html','utf8')), '404 missing noindex');
console.log('SEO checks passed: '+urls.length+' sitemap URLs');
