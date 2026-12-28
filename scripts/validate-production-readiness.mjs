import assert from 'node:assert/strict';
const base = 'https://techwemate.com';
const paths = ['/', '/blog/', '/about/', '/contact/', '/privacy-policy/', '/terms/', '/affiliate-disclosure/', '/editorial-policy/', '/blog/best-hr-software-for-small-businesses/', '/blog/selling-without-inventory/', '/ai-prompt-mastery/', '/digital-products/', '/digital-products/entrepreneurs-time-system/', '/business-calculators/', '/publishing-quality-case-study/', '/author/jean-paul-michel/', '/best-affiliate-programs/', '/digital-finance/', '/fr/finance-digitale/'];
async function get(path) {
  const r = await fetch(base+path, {redirect:'follow',signal:AbortSignal.timeout(20000)});
  const body = await r.text();
  return {r,body};
}
async function auditPage(path) {
  const {r,body} = await get(path);
  assert.equal(r.status,200,path);
  assert.equal(new URL(r.url).origin,base,path);
  assert(body.includes('rel="canonical"'), 'Missing canonical: '+path);
  const canonical = body.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
  assert.equal(canonical,base+path,'Canonical mismatch: '+path);
  assert(!/n6wxm\.com\/vignette\.min\.js|nap5k\.com\/tag\.min\.js|<script\b[^>]*src=["']https:\/\/payhip\.com\/payhip\.js/i.test(body),'Unexpected script: '+path);
  console.log('LIVE_HTTP_200 '+path);
}
for (const path of paths) await auditPage(path);
const ads = await get('/ads.txt');
assert.equal(ads.r.status,200);
assert(ads.body.includes('google.com, pub-1006823992160276, DIRECT, f08c47fec0942fa0'),'ads.txt entry missing');
const robots = await get('/robots.txt');
assert.equal(robots.r.status,200);
assert(robots.body.includes('Sitemap: '+base+'/sitemap-index.xml'));
const sitemap = await get('/sitemap-index.xml');
assert.equal(sitemap.r.status,200);
const locations = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert(locations.length);
let all = [];
for (const url of locations) {
  assert.equal(new URL(url).origin,base);
  const {r,body} = await get(new URL(url).pathname);
  assert.equal(r.status,200);
  all.push(...[...body.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
}
assert.equal(new Set(all).size,all.length,'Duplicate sitemap URLs');
const articlePaths = all.map(url => new URL(url).pathname).filter(p => /^\/blog\/.+\/$/.test(p));
assert.equal(articlePaths.length,48,'Unexpected article count');
const extraPaths = all.map(url => {assert.equal(new URL(url).origin,base);return new URL(url).pathname;}).filter(p=>!paths.includes(p));
for(let i=0;i<extraPaths.length;i+=6) await Promise.all(extraPaths.slice(i,i+6).map(auditPage));
const oldSitemap=await fetch(base+'/sitemap.xml',{redirect:'manual',signal:AbortSignal.timeout(20000)});
assert.equal(oldSitemap.status,301,'Legacy sitemap must redirect');
assert.equal(new URL(oldSitemap.headers.get('location'),base).href,base+'/sitemap-index.xml');
console.log('LIVE_SITEMAP_ALIAS_OK');
assert(all.includes(base+'/editorial-policy/'));
assert(all.includes(base+'/business-calculators/'));
assert(all.includes(base+'/publishing-quality-case-study/'));
assert(all.includes(base+'/author/jean-paul-michel/'));
assert(!all.some(url=>new URL(url).pathname.replace(/\/$/,'')==='/thank-you'));
const thank = await get('/thank-you/');
assert.equal(thank.r.status,200);
assert(/noindex/i.test(thank.body));
const missing = await get('/verification-404-not-a-real-page/');
assert.equal(missing.r.status,404);
console.log('LIVE_READINESS_OK '+all.length+' canonical HTML pages; '+all.length+' sitemap URLs; ads.txt, robots.txt, noindex and HTTP 404 verified.');
