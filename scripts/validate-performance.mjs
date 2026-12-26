import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (path) => readFileSync('dist/' + path + 'index.html', 'utf8');
const tags = (html, name) => [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => m[0]);
const attr = (tag, name) => tag.match(new RegExp('\\s' + name + '\\s*=\\s*(["\x27])(.*?)\\1', 'i'))?.[2];
const hasAttr = (tag, name) => new RegExp('\\s' + name + '(?:\\s*=|\\s|/?>)', 'i').test(tag);
const pages = [
  ['', 'home'],
  ['blog/', 'blog'],
  ['blog/setting-up-an-amazon-affiliate-website/', 'article'],
];
for (const [path, name] of pages) {
  const html = read(path);
  const images = tags(html, 'img');
  const first = images.find(tag => attr(tag, 'src')?.startsWith('/_astro/'));
  assert(first, 'Missing optimized image: ' + name);
  assert(attr(first, 'srcset')?.includes('w'), 'Missing responsive srcset: ' + name);
  assert(attr(first, 'sizes'), 'Missing sizes: ' + name);
  assert(Number(attr(first, 'width')) > 0 && Number(attr(first, 'height')) > 0, 'Missing image dimensions: ' + name);
  if (name === 'article') {
    assert.equal(attr(first, 'loading'), 'eager');
    assert.equal(attr(first, 'fetchpriority'), 'high');
  } else {
    assert.equal(attr(first, 'loading'), 'lazy');
  }
  const payhip = tags(html, 'script').find(tag => attr(tag, 'src') === 'https://payhip.com/payhip.js');
  assert(!payhip, 'Unused Payhip SDK loaded: ' + name);
  assert(tags(html, 'a').some(tag => attr(tag, 'href') === 'https://shop.contenprodigital.com'), 'Payhip storefront link missing: '+name);
  const ads = images.filter(tag => hasAttr(tag, 'data-ad-image'));
  assert(ads.length > 0, 'Missing dynamic ad slots: ' + name);
  assert(ads.every(tag => attr(tag, 'fetchpriority') === 'low' && attr(tag, 'loading') === 'lazy'), 'Ad image competes with main content: ' + name);
}
console.log('Performance markup checks passed: responsive images, LCP priority, direct Payhip storefront link without SDK, dynamic ads');
