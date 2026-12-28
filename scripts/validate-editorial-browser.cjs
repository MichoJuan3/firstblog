const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const base = 'http://127.0.0.1:4321';
const api = 'https://techwemate-dynamic-ads.gravitidone.workers.dev';
const fixture = 'https://affiliate-test.invalid';
const root = path.resolve('dist');
const cases = ['/blog/make-money-creating-content/', '/blog/best-platforms-sell-digital-products/', '/blog/setting-up-an-amazon-affiliate-website/'];
const trust = ['/editorial-policy/', '/affiliate-disclosure/', '/privacy-policy/', '/terms/', '/about/', '/contact/'];
const banner = (source, width, height) => ({id:source+'-'+width+'-'+height, advertiserId:source, advertiser:'TEST Partner', source, title:'TEST '+source, image:fixture+'/image', url:fixture+'/click/'+source, width,height,mobileReady:true,impressionUrl:fixture+'/impression'});
const banners = source => [banner(source,300,250),banner(source,320,100),banner(source,728,90)];
const replies = {ads:{products:[{id:'test-ali',title:'TEST AliExpress',image:fixture+'/image',price:'10',originalPrice:'12',discount:'16%',url:fixture+'/click/aliexpress',currency:'USD'}]},rakuten:{banners:banners('rakuten')},impact:{banners:banners('impact')},cj:{banners:banners('cj')}};
function auditCoverFiles() {
  let count=0;
  function walk(dir) {
    for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
      const file=path.join(dir,entry.name);
      if(entry.isDirectory()) {walk(file);continue;}
      if(entry.name!=='index.html'||dir===path.join(root,'blog')) continue;
      const html=fs.readFileSync(file,'utf8');
      const hero=html.match(/<div[^>]*class="[^"]*\bhero-image\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i)?.[1];
      const img=hero?.match(/<img\b[^>]*>/i)?.[0];
      assert(img,'Missing cover image: '+file);
      const alt=img.match(/\balt="([^"]*)"/i)?.[1];
      const src=img.match(/\bsrc="([^"]+)"/i)?.[1];
      assert(alt?.trim(),'Missing cover alt: '+file);
      assert(src,'Missing cover src: '+file);
      const url=new URL(src,base+'/'+path.relative(root,dir)+'/');
      assert.equal(url.origin,base,'Non-local cover: '+src);
      assert(fs.existsSync(path.join(root,decodeURIComponent(url.pathname))),'Missing cover file: '+src);
      count++;
    }
  }
  walk(path.join(root,'blog'));
  assert(count>=48,'Unexpected article count: '+count);
  console.log('COVER_FILES_OK '+count+' articles (file existence and nonempty alt, not copyright clearance)');
}
async function auditConsent(browser){
  // No real third-party requests: all external resources are aborted, including Google and affiliates.
  for(const pathname of ['/','/blog/','/best-affiliate-programs/']){
    const ctx=await browser.newContext({serviceWorkers:'block'});
    await ctx.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
    const page=await ctx.newPage();
    const tags=()=>page.evaluate(()=>({google:[...document.scripts].some(s=>s.src.includes('googletagmanager.com')),impact:[...document.scripts].some(s=>s.src.includes('utt.impactcdn.com')),adsense:[...document.scripts].some(s=>s.src.includes('pagead2.googlesyndication.com'))}));
    try{
      await page.goto(base+pathname);
      assert(await page.locator('#cookie-banner').isVisible(),'Missing initial choice: '+pathname);
      assert.deepEqual(await tags(),{google:false,impact:false,adsense:false});
      await page.locator('#cookie-accept').click();
      await page.waitForFunction(()=>localStorage.getItem('techwemate-consent')==='accepted'&&document.getElementById('cookie-banner').hidden && [...document.scripts].some(s=>s.src.includes('googletagmanager.com'))&&[...document.scripts].some(s=>s.src.includes('utt.impactcdn.com')));
      assert.deepEqual(await tags(),{google:true,impact:true,adsense:false},'AdSense must remain paused');
      await page.locator('#cookie-settings').click();
      assert(await page.locator('#cookie-banner').isVisible(),'Cannot reopen consent preferences');
      await page.locator('#cookie-reject').click();
      await page.waitForFunction(()=>localStorage.getItem('techwemate-consent')==='rejected'&&document.getElementById('cookie-banner').hidden && ![...document.scripts].some(s=>s.src.includes('googletagmanager.com')||s.src.includes('utt.impactcdn.com')));
      assert.deepEqual(await tags(),{google:false,impact:false,adsense:false});
      console.log('CONSENT_READINESS_OK '+pathname);
    }finally{await ctx.close();}
  }
}
(async()=>{
  auditCoverFiles();
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
  const failures=[];
  try {
    await auditConsent(browser);
    for(const [device,viewport] of Object.entries({mobile:{width:390,height:844},desktop:{width:1365,height:768}})){
      const ctx=await browser.newContext({viewport,isMobile:device==='mobile',hasTouch:device==='mobile',serviceWorkers:'block'});
      await ctx.route('**/*',async route=>{
        const u=new URL(route.request().url());
        if(u.origin===base) return route.continue();
        if(u.origin===api&&u.pathname.startsWith('/api/')){
          const payload=replies[u.pathname.split('/').pop()];
          if(payload) return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(payload)});
        }
        if(u.origin===fixture&&u.pathname==='/image') return route.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="250"><rect width="300" height="250" fill="#ddd"/></svg>'});
        return route.abort();
      });
      await ctx.addInitScript(()=>localStorage.setItem('techwemate-consent','rejected'));
      for(const pathname of [...cases,...trust]){
        const page=await ctx.newPage();
        try{
          const response=await page.goto(base+pathname,{waitUntil:'domcontentloaded'});
          assert.equal(response.status(),200);
          const isArticle=cases.includes(pathname);
          if(isArticle) await page.waitForFunction(()=>[...document.querySelectorAll('[data-twm-ads]')].length===2&&[...document.querySelectorAll('[data-twm-ads]')].every(e=>!e.hidden&&e.dataset.initialized),{timeout:20000});
          const data=await page.evaluate(()=>({
            overflow:document.documentElement.scrollWidth>innerWidth+1,
            cover:document.querySelector('.hero-image img')?.alt,
            ads:[...document.querySelectorAll('[data-twm-ads]')].map(e=>({label:e.getAttribute('aria-label'),hidden:e.hidden,links:[...e.querySelectorAll('a[href]')].map(a=>a.rel)})),
            disclosure:!!document.querySelector('.affiliate-disclosure'),
            consent:localStorage.getItem('techwemate-consent')
          }));
          assert(!data.overflow,'Horizontal overflow');
          assert.equal(data.consent,'rejected');
          if(isArticle){
            assert(data.cover&&data.disclosure,'Missing article disclosures or cover');
            assert.equal(data.ads.length,2);
            for(const ad of data.ads){assert(!ad.hidden&&ad.label&&ad.links.length>0);assert(ad.links.every(rel=>rel.split(/\s+/).includes('sponsored')));}
            if(pathname==='/blog/make-money-creating-content/'){
              assert.equal(await page.locator('a[href*="uplcm.com/4/12081824"]').count(),0,'Suspended Smartlink rendered as active');
              assert(await page.getByText('TechWeMate has temporarily suspended its example Smartlink', {exact:false}).count()>0,'Missing suspension notice');
              console.log('SMARTLINK_DISABLED_OK '+device);
            }
            const cover=page.locator('.hero-image img');
            await cover.evaluate(img=>img.decode());
          }else assert.equal(data.ads.length,0,'Trust page has ads');
          console.log('EDITORIAL_RENDER_OK '+JSON.stringify({device,pathname,slots:data.ads.length,overflow:data.overflow}));
        }catch(e){failures.push(device+' '+pathname+': '+e.message);console.error(failures.at(-1));}
        finally{await page.close();}
      }
      await ctx.close();
    }
  }finally{await browser.close();}
  assert.equal(failures.length,0,failures.join('\n'));
})().catch(e=>{console.error(e);process.exitCode=1;});
