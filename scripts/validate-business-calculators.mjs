import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {affiliateEstimate,orderEconomics,digitalEconomics} from '../src/lib/business-calculators.mjs';
const a={visits:1000,conversion:2,commission:5,costs:70};
assert.deepEqual(affiliateEstimate(a),{orders:20,gross:100,net:30});
assert.equal(affiliateEstimate({...a,visits:0}).net,-70);
assert.throws(()=>affiliateEstimate({...a,conversion:101}));
assert.throws(()=>affiliateEstimate({...a,visits:1.5}));
const b={price:50,product:20,shipping:6,fee:4,ads:8,returns:3,orders:20,fixed:100};
assert.deepEqual(orderEconomics(b),{variable:39,contribution:11,net:120,breakEven:10});
assert.equal(orderEconomics({...b,price:0}).breakEven,null);
assert.equal(orderEconomics({...b,orders:0}).net,-100);
assert.throws(()=>orderEconomics({...b,shipping:-1}));
const d={price:15,fee:10,support:1,refunds:0.5,fixed:60,orders:12};
assert.deepEqual(digitalEconomics(d),{contribution:12,net:84,breakEven:5});
assert.deepEqual(digitalEconomics({...d,price:0}),{contribution:-1.5,net:-78,breakEven:null});
assert.equal(digitalEconomics({price:.3,fee:0,support:.1,refunds:0,fixed:.6,orders:3}).breakEven,3);
assert.throws(()=>digitalEconomics({...d,fee:Infinity}));
for(const path of ['business-calculators','publishing-quality-case-study']){
 const html=readFileSync('dist/'+path+'/index.html','utf8');
 assert(html.includes('https://techwemate.com/'+path+'/'));
 assert(!/data-twm-ads(?:\s|=|>)/i.test(html),'Unexpected ad slot '+path);
}
console.log('BUSINESS_CALCULATORS_OK 12 calculation assertions and two page checks');
