const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = 'http://127.0.0.1:4321';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
  const ctx=await browser.newContext({serviceWorkers:'block'});
  // No real ads, consent calls or affiliate traffic in CI.
  await ctx.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  for(const [pathname,eligible] of [['/',true],['/blog/',true],['/blog/setting-up-an-amazon-affiliate-website/',true],['/best-affiliate-programs/',true],['/privacy-policy/',false],['/terms/',false],['/contact/',false]]){
    const page=await ctx.newPage();
    try {
      const response=await page.goto(base+pathname);
      assert.equal(response.status(),200);
      const actual=await page.evaluate(()=>({
        cmp:document.querySelectorAll('script[data-twm-cmp-test]').length,
        legacy:document.querySelectorAll('#cookie-banner,#cookie-settings').length,
        googleTracking:[...document.scripts].some(s=>s.src.includes('googletagmanager.com')),
        impact:[...document.scripts].some(s=>s.src.includes('utt.impactcdn.com')),
        payhip:[...document.scripts].some(s=>s.src.includes('payhip.com/payhip.js')),
        units:document.querySelectorAll('ins.adsbygoogle').length,
        defaultDenied:(window.dataLayer||[]).some(x=>x[0]==='consent'&&x[1]==='default'&&['analytics_storage','ad_storage','ad_user_data','ad_personalization'].every(k=>x[2]?.[k]==='denied')),
        publisher:document.querySelector('meta[name="google-adsense-account"]')?.content,
        sponsored:[...document.querySelectorAll('a[rel~="sponsored"][href]')].length
      }));
      assert.equal(actual.cmp,eligible?1:0);
      assert.equal(actual.legacy,0);
      assert.equal(actual.googleTracking,false);
      assert.equal(actual.impact,false);
      assert.equal(actual.payhip,false);
      assert.equal(actual.units,0);
      assert.equal(actual.defaultDenied,eligible);
      assert.equal(actual.publisher,'ca-pub-1006823992160276');
      if(pathname.includes('setting-up-an-amazon'))assert(actual.sponsored>0,'Lost sponsored links');
      console.log('CMP_FIXTURE_OK '+pathname);
    }finally{await page.close();}
  }
  await ctx.close();
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
