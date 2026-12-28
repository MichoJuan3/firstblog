/** @param {number[]} values */
function validate(values){if(!values.every(n=>Number.isFinite(n)&&n>=0&&n<=1e9))throw new RangeError('Enter valid nonnegative values.');}
/** @param {number} n */
const cents=n=>Math.round(n*100);
/** @param {{visits:number,conversion:number,commission:number,costs:number}} a */
export function affiliateEstimate(a){validate(Object.values(a));if(a.conversion>100||!Number.isInteger(a.visits))throw new RangeError('Invalid visits or conversion.');const orders=a.visits*a.conversion/100;const gross=orders*a.commission;return {orders,gross,net:gross-a.costs};}
/** @param {{price:number,product:number,shipping:number,fee:number,ads:number,returns:number,orders:number,fixed:number}} a */
export function orderEconomics(a){validate(Object.values(a));if(a.fee>100||!Number.isInteger(a.orders))throw new RangeError('Invalid fee or order count.');const variable=cents(a.product+a.shipping+a.price*a.fee/100+a.ads+a.returns);const contribution=cents(a.price)-variable;return {variable:variable/100,contribution:contribution/100,net:(contribution*a.orders-cents(a.fixed))/100,breakEven:contribution>0?Math.ceil(cents(a.fixed)/contribution):null};}
/** @param {{price:number,fee:number,support:number,refunds:number,fixed:number,orders:number}} a */
export function digitalEconomics(a){validate(Object.values(a));if(a.fee>100||!Number.isInteger(a.orders))throw new RangeError('Invalid fee or order count.');const contribution=cents(a.price)-cents(a.price*a.fee/100+a.support+a.refunds);return {contribution:contribution/100,net:(contribution*a.orders-cents(a.fixed))/100,breakEven:contribution>0?Math.ceil(cents(a.fixed)/contribution):null};}
