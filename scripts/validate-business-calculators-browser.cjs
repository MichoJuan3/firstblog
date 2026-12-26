const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base='http://127.0.0.1:4321';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 const dir=process.env.CALCULATOR_SCREENSHOTS||'calculator-screenshots';fs.mkdirSync(dir,{recursive:true});
 try{
 for(const [device,viewport] of Object.entries({mobile:{width:390,height:844},desktop:{width:1365,height:768}})){
 const context=await browser.newContext({viewport,isMobile:device==='mobile',hasTouch:device==='mobile',serviceWorkers:'block'});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 await context.addInitScript(()=>localStorage.setItem('techwemate-consent','rejected'));
 const page=await context.newPage();
 try{
 assert.equal((await page.goto(base+'/business-calculators/')).status(),200);
 const check=(id,key,value)=>page.waitForFunction(({id,key,value})=>document.querySelector('#'+id+' output[data-result="'+key+'"]')?.textContent===value,{id,key,value},{timeout:10000});
 await check('affiliate','net','$30.00');await check('ecommerce','net','$120.00');await check('digital','breakEven','5');
 await page.locator('#affiliate-visits').fill('2000');await check('affiliate','net','$130.00');
 await page.locator('#affiliate-conversion').fill('101');await check('affiliate','net','—');
 await page.locator('#affiliate button[type=reset]').click();await check('affiliate','net','$30.00');
 await page.locator('#ecommerce-price').fill('0');await check('ecommerce','breakEven','Not reachable');
 await page.locator('#ecommerce button[type=reset]').click();await check('ecommerce','net','$120.00');
 await page.locator('#digital-orders').fill('0');await check('digital','net','-$60.00');
 await page.locator('#digital button[type=reset]').click();await check('digital','net','$84.00');
 assert.equal(await page.locator('[data-twm-ads]').count(),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Calculator overflow '+device);
 await page.screenshot({path:path.join(dir,'calculators-'+device+'.png'),fullPage:true,animations:'disabled'});
 assert.equal((await page.goto(base+'/publishing-quality-case-study/')).status(),200);
 assert.equal(await page.locator('[data-twm-ads]').count(),0);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Case study overflow '+device);
 await page.screenshot({path:path.join(dir,'case-study-'+device+'.png'),fullPage:true,animations:'disabled'});
 console.log('CALCULATORS_BROWSER_OK '+device+' calculation, validation, reset, no horizontal overflow, screenshots');
 }finally{await context.close();}
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
