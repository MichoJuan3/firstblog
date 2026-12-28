import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
const read=p=>readFileSync(p,'utf8');
const publisher='1006823992160276';
assert(read('dist/ads.txt').split(/\r?\n/).some(line=>line.trim()===`google.com, pub-${publisher}, DIRECT, f08c47fec0942fa0`),'Missing authorized ads.txt entry');
assert(/Sitemap:\s*https:\/\/techwemate\.com\/sitemap-index\.xml/i.test(read('dist/robots.txt')),'Missing sitemap declaration');
let verifiedPages=0;
let htmlPages=0;
function walk(dir){
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,e.name);
    if(e.isDirectory()) {walk(file);continue;}
    if(!file.endsWith('.html')) continue;
    const html=read(file);
    htmlPages++;
    assert(!/<script\b[^>]*\bsrc=["']https:\/\/payhip\.com\/payhip\.js/i.test(html), 'Unused global Payhip SDK: '+file);
    assert(!/n6wxm\.com\/vignette\.min\.js|nap5k\.com\/tag\.min\.js/i.test(html), 'Active Monetag loader: '+file);
    if(!html.includes('google-adsense-account')) continue;
    assert(html.includes('content="ca-pub-'+publisher+'"'),'AdSense meta mismatch: '+file);
    for(const id of ['cookie-settings','cookie-banner','cookie-accept','cookie-reject']){
      assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,'Consent control count '+id+': '+file);
    }
    verifiedPages++;
  }
}
walk('dist');
assert(verifiedPages>=48,'Missing verification pages');
assert(htmlPages>=48,'Unexpected total HTML count');
console.log('ADSENSE_STATIC_AUDIT '+htmlPages+' HTML files checked for suspended scripts');
console.log('ADSENSE_READINESS_OK '+verifiedPages+' verified pages with a single consent control each; ads.txt matches');
