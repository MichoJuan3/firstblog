import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync('dist/internal-cmp-check/index.html','utf8');
assert(/<meta name="robots" content="noindex,nofollow,noarchive"/.test(html));
for(const filename of readdirSync('dist').filter(n=>/^sitemap-\d+\.xml$/.test(n)))assert(!readFileSync('dist/'+filename,'utf8').includes('/internal-cmp-check'));
assert(!readFileSync('dist/rss.xml','utf8').includes('/internal-cmp-check'));
assert(!html.includes('googletagmanager.com') && !html.includes('utt.impactcdn.com') && !html.includes('payhip.com/payhip.js'));
assert(!/<ins\b[^>]*adsbygoogle/.test(html));
const source = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(x=>x.includes('data-twm-cmp-probe'));
assert(source);
for (const [hostname,search,expected] of [
  ['techwemate.com','',false],
  ['techwemate.com','?fc=alwaysshow',false],
  ['techwemate.com','?fc=alwaysshow&fctype=ab',false],
  ['preview.pages.dev','?fc=alwaysshow&fctype=gdpr',false],
  ['techwemate.com','?fc=alwaysshow&fctype=gdpr',true],
  ['techwemate.com','?fc=alwaysshow&fctype=ccpa',true]
]) {
  const window = {location:{hostname,search}};
  const tags = [];
  const document = {createElement:()=>({setAttribute(){}}),head:{appendChild(tag){
    assert.equal(window.adsbygoogle.pauseAdRequests,1);
    assert.equal(window.dataLayer[0][0],'consent');
    assert.equal(window.dataLayer[0][2].ad_storage,'denied');
    tags.push(tag);
  }}};
  vm.runInNewContext(source,{window,document,URLSearchParams});
  assert.equal(tags.length,expected?1:0);
  if(expected){assert.equal(tags[0].src,'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1006823992160276');assert.equal(window.adsbygoogle.pauseAdRequests,1);}
}
console.log('CMP_LIVE_PROBE_OK: noindex, sitemap excluded, host/query guarded, no ad units, pause before loader');
