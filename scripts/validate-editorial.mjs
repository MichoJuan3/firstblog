import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { qualifyAffiliateHtml, isAffiliateLink } from '../src/lib/qualify-affiliate-links.mjs';

const paid = ['https://www.amazon.com/?tag=example-20','https://try.printify.com/example','https://tubemagic.com/ds#aff=example','https://beacons.ai/signup?c=example'];
const organic = ['https://affiliate-program.amazon.com/','https://printify.com/holiday-hub/','https://example.org/?tag=example','/blog/hello/'];
for (const url of paid) assert(isAffiliateLink(url), url);
for (const url of organic) assert(!isAffiliateLink(url), url);
const fixture = paid.concat(organic).map(href => '<a href="' + href + '" rel="noopener"><img src="test.webp"></a>').join('');
const qualified = qualifyAffiliateHtml(fixture);
for (const href of paid) assert(qualified.includes('href="' + href + '" rel="noopener sponsored nofollow"'), href);
for (const href of organic) assert(qualified.includes('href="' + href + '" rel="noopener"'), href);
assert.equal(qualifyAffiliateHtml(qualified), qualified, 'Qualification must be idempotent');
assert(qualifyAffiliateHtml('<a href="https://www.amazon.com/?tag=example-20&amp;x=1">Amazon</a>').includes('href="https://www.amazon.com/?tag=example-20&amp;x=1" rel="sponsored nofollow"'));

const read = (p) => readFileSync(p, 'utf8');
// Match actual slot markup rather than the shared analytics selector in script text.
const hasAdSlot = html => /<[a-z][\w:-]*\b[^>]*\sdata-twm-ads(?:\s|=|>)/i.test(html);
assert(existsSync('dist/editorial-policy/index.html'), 'Missing editorial policy');
const footer = read('dist/editorial-policy/index.html');
assert(!hasAdSlot(footer), 'Editorial policy has dynamic ads');
for (const p of ['about','contact','affiliate-disclosure','privacy-policy','terms']) {
  const html = read('dist/'+p+'/index.html');
  assert(!hasAdSlot(html), 'Trust page has dynamic ads: '+p);
}
for (const p of ['digital-finance','fr/finance-digitale']) {
  const html = read('dist/'+p+'/index.html');
  assert(html.includes('https://wise.com/invite/dic/jeanpaulm16'), 'Missing Wise referral: '+p);
  assert(html.includes('comparison-checklist'), 'Missing finance comparison: '+p);
}
// Temporary suspension: the original URL must remain recoverable in source,
// but no generated article may expose an active Smartlink anchor.
const suspendedSmartlink = 'https://uplcm.com/4/12081824';
const smartlinkSource = read('src/content/blog/2026-10-20-6 Ways to Make Money Creating Content Online.md');
assert(smartlinkSource.includes(suspendedSmartlink), 'Original Smartlink URL not preserved');
let articles = 0, links = 0;
const outgoing = new Map();
function walk(dir) {
  for (const e of readdirSync(dir,{withFileTypes:true})) {
    const file = path.join(dir,e.name);
    if (e.isDirectory()) walk(file);
    else if (e.name === 'index.html' && dir !== path.join('dist','blog')) {
      const html = read(file);
      assert(/class="byline"/.test(html), 'Missing byline: '+file);
      assert(html.includes('/editorial-policy/'), 'Missing editorial policy link: '+file);
      assert.equal([...html.matchAll(/<[a-z][\w:-]*\b[^>]*\sdata-twm-ads(?:\s|=|>)/gi)].length,2,'Unexpected dynamic placement count: '+file);
      const slug=path.relative(path.join('dist','blog'),dir).replaceAll(path.sep,'/');
      outgoing.set(slug,new Set([...html.matchAll(/<a\b[^>]*\bhref="\/blog\/([^"/]+)\/"[^>]*>/gi)].map(m=>m[1])));
      articles++;
      for (const m of html.matchAll(/<a\b[^>]*>/gi)) {
        const tag = m[0];
        const href = tag.match(/\bhref="([^"]*)"/i)?.[1]?.replaceAll('&amp;','&');
        assert(!href || !/^https?:\/\/(?:www\.)?uplcm\.com\/4\/12081824(?:[/?#]|$)/i.test(href), 'Suspended Smartlink active: '+file);
        if (!isAffiliateLink(href)) continue;
        links++;
        assert(/\brel="[^"]*\bsponsored\b[^"]*"/i.test(tag), 'Unqualified paid link: '+href+' in '+file);
      }
    }
  }
}
walk(path.join('dist','blog'));
assert.equal(articles,48,'Unexpected number of articles');
assert(links>0,'No paid links inspected');
for(const target of ["build-email-list-that-makes-money","high-converting-product-pages","dropshipping-mistakes-to-avoid","free-vs-paid-learning","stay-consistent-slow-results","scaling-income-without-burnout","time-management-low-resources","systeme-io-affiliate-program-guide-2026"]) {
  assert([...outgoing].some(([source,targets])=>source!==target&&targets.has(target)),'No inbound article link: '+target);
}
console.log('ARTICLE_AD_SLOTS_OK 48 articles, exactly two dynamic placements per article; 8 previously unlinked guides checked.');
console.log('Smartlink suspension validated: source URL retained, no active article anchor.');
console.log('Editorial output validated:', articles, 'articles and', links, 'qualified affiliate anchors.');
