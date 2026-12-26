import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
const read=p=>readFileSync(p,'utf8');
const publisher='1006823992160276';
assert(read('dist/ads.txt').split(/\r?\n/).some(line=>line.trim()===`google.com, pub-${publisher}, DIRECT, f08c47fec0942fa0`),'Missing authorized ads.txt entry');
assert(/Sitemap:\s*https:\/\/techwemate\.com\/sitemap-index\.xml/i.test(read('dist/robots.txt')),'Missing sitemap declaration');
const cmpTest = process.env.PUBLIC_TWM_GOOGLE_CMP_TEST === 'true';
let verifiedPages=0;
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,e.name);
    if(e.isDirectory()) {walk(file);continue;}
    if(!file.endsWith('.html')) continue;
    const html=read(file);
    if(!html.includes('google-adsense-account')) continue;
    assert(html.includes('content="ca-pub-'+publisher+'"'),'AdSense meta mismatch: '+file);
    const relative = path.relative('dist',file).split(path.sep).join('/');
    const legal = /^(privacy-policy|terms|affiliate-disclosure|editorial-policy|about|contact)\/index\.html$/.test(relative) || /^(404\.html|404\/index\.html)$/.test(relative);
    const privacy = relative === 'privacy-policy/index.html';
    const cmpTags = [...html.matchAll(/<script\b[^>]*\bdata-twm-cmp-test(?:\s|=|>)/gi)].length;
    assert.equal(cmpTags,cmpTest && !legal ? 1 : 0,'CMP loader count: '+file);
    if(privacy || cmpTest) {
      assert(!html.includes('https://payhip.com/payhip.js'),'Unexpected Payhip script: '+file);
      assert(!html.includes('utt.impactcdn.com'),'Unexpected Impact tag: '+file);
      assert(!html.includes('www.googletagmanager.com/gtag/js'),'Unexpected Analytics tag: '+file);
    }
    for(const id of ['cookie-settings','cookie-banner','cookie-accept','cookie-reject']){
      assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,privacy || cmpTest ? 0 : 1,'Consent control count '+id+': '+file);
    }
    verifiedPages++;
  }
}
walk('dist');
assert(verifiedPages>=48,'Missing verification pages');
console.log('ADSENSE_READINESS_OK '+verifiedPages+' verified pages with expected consent controls; ads.txt matches');
