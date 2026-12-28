import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const canonical='https://techwemate.com/author/jean-paul-michel/';
const profile=read('dist/author/jean-paul-michel/index.html');
assert(profile.includes(canonical));
assert(profile.includes('"@type":"ProfilePage"'));
assert(profile.includes('"@type":"Person"'));
assert(profile.includes('/publishing-quality-case-study/'));
assert(existsSync('dist/images/jean-paul-michel.jpg'));
assert(!/<[a-z][^>]*\sdata-twm-ads(?:\s|=|>)/i.test(profile));
let personal=0,organization=0;
for(const item of readdirSync('dist/blog',{withFileTypes:true})){
 if(!item.isDirectory()) continue;
 const file='dist/blog/'+item.name+'/index.html';
 if(!existsSync(file))continue;
 const html=read(file);
 const schema=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>{try{return JSON.parse(m[1])}catch{return null}}).find(x=>x?.['@type']==='BlogPosting');
 assert(schema,'Missing BlogPosting '+file);
 if(schema.author?.name==='Jean Paul Michel'){assert.equal(schema.author.url,canonical);assert(html.includes('href="/author/jean-paul-michel/"'));personal++}
 else if(schema.author?.name==='TechWeMate'){assert.equal(schema.author['@type'],'Organization');assert.equal(schema.author.url,'https://techwemate.com/about/');organization++}
 else throw Error('Unexpected author '+file);
}
assert.equal(personal,46);assert.equal(organization,2);
const programs=read('dist/best-affiliate-programs/index.html');
for(const href of ['https://1.envato.market/c/7615596/431866/4662','https://eprolo.com/app/affiliate/3539489','https://try.printify.com/vye1nsw7k1w4','https://www.upwork.com/','https://www.deel.com/'])assert(programs.includes(href),'Lost original link '+href);
assert.equal((programs.match(/Official program documentation/g)||[]).length,5);
console.log('EDITORIAL_TRUST_OK '+personal+' personal, '+organization+' publisher bylines; profile, program sources and original links verified');
