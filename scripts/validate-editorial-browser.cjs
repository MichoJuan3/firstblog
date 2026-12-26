const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const base = 'http://127.0.0.1:4321';
const api = 'https://techwemate-dynamic-ads.gravitidone.workers.dev';
const fixture = 'https://affiliate-test.invalid';
const root = path.resolve('dist');
const cases = ['/blog/make-money-creating-content/', '/blog/best-platforms-sell-digital-products/', '/blog/setting-up-an-amazon-affiliate-website/', '/blog/free-vs-paid-learning/', '/blog/stay-consistent-slow-results/', '/blog/systeme-io-affiliate-program-guide-2026/', '/blog/why-instant-response-is-the-new-standard-in-online-sales/'];
const trust = ['/editorial-policy/', '/affiliate-disclosure/', '/privacy-policy/', '/terms/', '/about/', '/contact/', '/author/jean-paul-michel/'];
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
  // Serve the built site under simulated origins; no real third-party network traffic.
  const production='https://techwemate.com';
  const cases=[
    ...['/','/blog/','/best-affiliate-programs/','/ai-prompt-mastery/','/blog/setting-up-an-amazon-affiliate-website/'].map(pathname=>({origin:production,pathname})),
    {origin:'https://www.techwemate.com',pathname:'/'},
    {origin:base,pathname:'/'},
    {origin:'http://localhost:4321',pathname:'/'},
    {origin:'https://blog.techwemate.com',pathname:'/'},
    {origin:'https://preview.firstblog-5gp.pages.dev',pathname:'/'},
    {origin:'https://techwemate.com.example.invalid',pathname:'/'},
    {origin:base,pathname:'/ai-prompt-mastery/'}
  ];
  for(const {origin,pathname} of cases){
    const live=origin===production||origin==='https://www.techwemate.com';
    const expectedImpact=pathname!=='/ai-prompt-mastery/';
    const ctx=await browser.newContext({serviceWorkers:'block'});
    await ctx.route('**/*',async route=>{
      const u=new URL(route.request().url());
      if(u.origin!==origin) return route.abort();
      if(origin===base) return route.continue();
      const response=await route.fetch({url:base+u.pathname+u.search});
      return route.fulfill({response});
    });
    const page=await ctx.newPage();
    const tags=()=>page.evaluate(()=>({
      ga:[...document.scripts].filter(s=>s.src.includes('googletagmanager.com/gtag/js')).length,
      gtm:[...document.scripts].filter(s=>s.src.includes('googletagmanager.com/gtm.js')).length,
      impact:[...document.scripts].some(s=>s.src.includes('utt.impactcdn.com')),
      adsense:[...document.scripts].some(s=>s.src.includes('pagead2.googlesyndication.com'))
    }));
    const none={ga:0,gtm:0,impact:false,adsense:false};
    const configIds=()=>page.evaluate(()=>(window.dataLayer||[]).filter(e=>e[0]==='config').map(e=>e[1]));
    const events=()=>page.evaluate(()=>(window.dataLayer||[]).filter(e=>e[0]==='event'&&e[1]==='affiliate_click').map(e=>e[2]));
    async function clicks(){
      await page.evaluate(()=>{
        const fixtures=document.createElement('div');
        fixtures.style.cssText='position:fixed;top:80px;left:10px;z-index:10001;background:white;padding:8px';
        document.body.appendChild(fixtures);
        for(const [id,href,rel,dynamic] of [
          ['sponsored','https://affiliate-test.invalid/click?tag=private-example','sponsored nofollow',false],
          ['dynamic','https://affiliate-test.invalid/banner?secret=fixture','sponsored',true],
          ['organic','https://example.invalid/','noopener',false],
          ['internal',location.origin+'/blog/','sponsored',false]
        ]){
          const parent=document.createElement('div');
          if(dynamic) parent.setAttribute('data-twm-ads','');
          const a=document.createElement('a');
          a.id='analytics-'+id; a.href=href; a.rel=rel; a.textContent='Test link '+id;
          a.addEventListener('click',e=>e.preventDefault());
          a.addEventListener('auxclick',e=>e.preventDefault());
          parent.appendChild(a); fixtures.appendChild(parent);
        }
      });
      await page.locator('#analytics-sponsored').click();
      await page.locator('#analytics-dynamic').click({button:'middle'});
      await page.locator('#analytics-organic').click();
      await page.locator('#analytics-internal').click();
      await page.locator('#analytics-sponsored').evaluate(a=>a.click()); // programmatic: ignored
    }
    try{
      await page.goto(origin+pathname);
      assert(await page.locator('#cookie-banner').isVisible(),'Missing initial choice: '+pathname);
      assert.deepEqual(await tags(),none);
      assert.deepEqual(await configIds(),[]);
      await clicks();
      assert.deepEqual(await events(),[],'No tracking before consent');
      await Promise.all([page.waitForEvent('load'),page.locator('#cookie-accept').click()]);
      assert.equal(await page.evaluate(()=>localStorage.getItem('techwemate-consent')),'accepted');
      assert.deepEqual(await tags(),{ga:live?1:0,gtm:0,impact:expectedImpact,adsense:false},origin+pathname);
      assert.deepEqual(await configIds(),live?['G-E4XG19JJN5']:[], 'Single GA4 destination on consented production only');
      await clicks();
      assert.deepEqual(await events(),live?[
        {send_to:'G-E4XG19JJN5',affiliate_domain:'affiliate-test.invalid',affiliate_placement:'content'},
        {send_to:'G-E4XG19JJN5',affiliate_domain:'affiliate-test.invalid',affiliate_placement:'dynamic_ad'}
      ]:[], 'Affiliate events must be consented, production-only, minimal and single per action');
      await page.locator('#cookie-settings').click();
      assert(await page.locator('#cookie-banner').isVisible(),'Cannot reopen consent preferences');
      await Promise.all([page.waitForEvent('load'),page.locator('#cookie-reject').click()]);
      assert.deepEqual(await tags(),none);
      await clicks();
      assert.deepEqual(await events(),[],'No tracking after rejection');
      console.log('ANALYTICS_CONSENT_OK '+origin+pathname);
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
            editorialHeight:document.querySelector('.article-layout .prose')?.getBoundingClientRect().height??0,
            promotionHeight:[...document.querySelectorAll('[data-twm-ads]')].reduce((sum,e)=>sum+e.getBoundingClientRect().height,0),
            consent:localStorage.getItem('techwemate-consent')
          }));
          assert(!data.overflow,'Horizontal overflow');
          assert.equal(data.consent,'rejected');
          if(isArticle){
            assert(data.cover&&data.disclosure,'Missing article disclosures or cover');
            assert.equal(data.ads.length,2);
            // Internal layout heuristic, not a Google policy compliance score.
            assert(data.editorialHeight>data.promotionHeight,'Dynamic ad height exceeds editorial column');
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
