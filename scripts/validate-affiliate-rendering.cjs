const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const production = 'https://techwemate.com';
const preview = 'https://fix-performance-audit.firstblog-5gp.pages.dev';
const api = 'https://techwemate-dynamic-ads.gravitidone.workers.dev';
const fixture = 'https://affiliate-test.invalid';
const mobile = process.env.DEVICE === 'mobile';
const device = mobile ? 'mobile' : 'desktop';
const products = [
  { id: 'test-ali', title: 'TEST AliExpress', image: fixture + '/image/ali', price: '10', originalPrice: '12', discount: '16%', url: fixture + '/click/aliexpress', currency: 'USD' },
];
const banner = (source, placement, width, height) => ({
  id: 'test-' + source + '-' + placement, advertiserId: 'test-' + source,
  advertiser: 'TEST Partner', title: 'TEST ' + source, source,
  image: fixture + '/image/' + source + '-' + placement, url: fixture + '/click/' + source,
  width, height, mobileReady: true, impressionUrl: fixture + '/impression/' + source,
});
const banners = source => [
  banner(source, 'sidebar', 300, 250),
  banner(source, 'mobile-footer', 320, 100),
  banner(source, 'desktop-footer', 728, 90),
];
const replies = { ads: {products}, rakuten: {banners: banners('rakuten')}, impact: {banners: banners('impact')}, cj: {banners: banners('cj')} };

async function contextFor(browser, base) {
  const ctx = await browser.newContext({
    viewport: mobile ? {width: 390, height: 844} : {width: 1365, height: 768},
    deviceScaleFactor: mobile ? 2 : 1,
    isMobile: mobile, hasTouch: mobile, reducedMotion: 'no-preference',
    serviceWorkers: 'block',
  });
  const seen = new Set();
  await ctx.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.origin === api && u.pathname.startsWith('/api/')) {
      const name = u.pathname.split('/').pop();
      assert(replies[name], 'Unexpected Worker API route: ' + name);
      seen.add(name);
      await new Promise(r => setTimeout(r, 150));
      return route.fulfill({status: 200, contentType: 'application/json',
        headers: {'access-control-allow-origin': base}, body: JSON.stringify(replies[name])});
    }
    if (u.origin === fixture && u.pathname.startsWith('/image/')) {
      return route.fulfill({status: 200, contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="250"><rect width="300" height="250" fill="#ddd"/><text x="10" y="30">TEST CREATIVE</text></svg>'});
    }
    // Block real third-party tracking, advertising, and checkout requests in the test.
    if (u.origin !== base) return route.abort();
    return route.continue();
  });
  await ctx.addInitScript(() => {
    // Prevent optional analytics and ad tracking, but exercise the dynamic placements.
    localStorage.setItem('techwemate-consent', 'rejected');
    window.__perf = {lcp: 0, cls: 0};
    let current = 0, start = 0, last = 0;
    try {
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.__perf.lcp = e.startTime;
      }).observe({type: 'largest-contentful-paint', buffered: true});
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) {
          if (e.hadRecentInput) continue;
          if (e.startTime - last > 1000 || e.startTime - start > 5000) { current = 0; start = e.startTime; }
          current += e.value; last = e.startTime;
          window.__perf.cls = Math.max(window.__perf.cls, current);
        }
      }).observe({type: 'layout-shift', buffered: true});
    } catch {}
  });
  return { ctx, seen };
}

async function sample(browser, base, path) {
  const {ctx, seen} = await contextFor(browser, base);
  try {
    const page = await ctx.newPage();
    if (mobile) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000});
      await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    }
    const response = await page.goto(base + path, {waitUntil: 'domcontentloaded', timeout: 45000});
    assert.equal(response.status(), 200);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-twm-ads]')].length > 0 &&
      [...document.querySelectorAll('[data-twm-ads]')].every(el => el.dataset.initialized && !el.hidden), {timeout: 25000});
    await page.waitForTimeout(2000);
    assert.deepEqual([...seen].sort(), Object.keys(replies).sort());
    const result = await page.evaluate(() => ({
      ...window.__perf, fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      slots: [...document.querySelectorAll('[data-twm-ads]')].length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1
    }));
    assert(result.lcp > 0 && result.fcp > 0, 'Missing browser paint timing');
    assert(!result.overflow, 'Horizontal overflow on ' + base + path);
    return result;
  } finally { await ctx.close(); }
}
const median = values => [...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];

async function rotate(browser) {
  const {ctx, seen} = await contextFor(browser, preview);
  try {
    const page = await ctx.newPage();
    await page.clock.install();
    await page.goto(preview + '/blog/setting-up-an-amazon-affiliate-website/', {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => [...document.querySelectorAll('[data-twm-ads]')].length === 2 &&
      [...document.querySelectorAll('[data-twm-ads]')].every(el => el.dataset.initialized && !el.hidden), {timeout:25000});
    assert.deepEqual([...seen].sort(), Object.keys(replies).sort());
    for (const placement of ['sidebar','footer']) {
      const slot = page.locator('[data-twm-ads].twm-ads--' + placement);
      await slot.scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
      // Accelerate only the test clock: real configured intervals remain unchanged.
      const sources = new Set();
      const record = async () => {
        const links = await slot.locator('[data-ad-link]').evaluateAll(els => els.map(e=>e.href));
        assert(links.length >= 1 && links.every(x=>x === links[0]), 'Ad links differ');
        const u = new URL(links[0]);
        if (u.hostname === 'www.amazon.com' || u.hostname === 'amazon.com') { assert(u.searchParams.has('tag')); sources.add('amazon'); }
        else { assert.equal(u.origin, fixture); sources.add(u.pathname.split('/').pop()); }
      };
      await record();
      for (let i = 0; i < 20 && sources.size < 5; i++) {
        await page.clock.fastForward(16000);
        await record();
      }
      assert.deepEqual([...sources].sort(), ['aliexpress','amazon','cj','impact','rakuten']);
      const pause = slot.locator('[data-ad-pause]');
      await pause.click();
      const before = await slot.locator('[data-ad-link]').first().getAttribute('href');
      await page.mouse.move(0, 0);
      await pause.evaluate(e=>e.blur());
      await page.clock.fastForward(32000);
      assert.equal(await slot.locator('[data-ad-link]').first().getAttribute('href'), before);
      await pause.click();
      await pause.evaluate(e=>e.blur());
      await page.mouse.move(0, 0);
      console.log('AD_ROTATION_OK ' + JSON.stringify({device, placement, sources:[...sources].sort()}));
    }
  } finally { await ctx.close(); }
}

(async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true, args:['--no-sandbox']});
  try {
    for (const path of ['/', '/blog/setting-up-an-amazon-affiliate-website/']) {
      const results = {production:[], preview:[]};
      for (let i=0;i<3;i++) {
        for (const [label, base] of (i%2 ? [['preview',preview],['production',production]] : [['production',production],['preview',preview]])) {
          const sampleResult = await sample(browser, base, path);
          results[label].push(sampleResult);
          console.log('AD_SAMPLE ' + JSON.stringify({device,label,path,...sampleResult}));
        }
      }
      for (const [label, values] of Object.entries(results)) {
        console.log('AD_MEDIAN ' + JSON.stringify({device,label,path,lcp:median(values.map(x=>x.lcp)),cls:median(values.map(x=>x.cls)),fcp:median(values.map(x=>x.fcp))}));
      }
    }
    await rotate(browser);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
