const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),assert=require('assert');
// Public-domain KJV sample laid out like the API's plain-text format. No ESV text is used in tests.
const J3=`  [15] That whosoever believeth in him should not perish, but have eternal life.\n\n  [16] “For God so loved the world, that he gave his only begotten Son. [17] For God sent not his Son into the world to condemn the world; ‘but that’ the world might be saved.” [18] He said, “Yes.”\n\n`;
const P23=`A Psalm of David.\n\n    [1] The LORD is my shepherd;\n        I shall not want.\n    [2] He maketh me to lie down\n        in green pastures.\n\n    [3] He restoreth my soul.\n\n`;
(async()=>{
const srv=http.createServer((q,r)=>{const f=__dirname+'/../'+(q.url.split('?')[0].slice(1)||'index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{html:'text/html',css:'text/css',js:'text/javascript',png:'image/png'}[f.split('.').pop()]||'application/json'});r.end(fs.readFileSync(f))}).listen(8123);
const br=await chromium.launch({executablePath:process.env.CHROME||undefined});
const errs=[];
async function mk(o,init){const c=await br.newContext({permissions:['clipboard-read','clipboard-write'],serviceWorkers:'block',...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://fonts.g*/**',r=>r.abort());await p.route('https://api.esv.org/**',r=>{const u=new URL(r.request().url()),q=u.searchParams.get('q');calls.push(q);if(r.request().headers().authorization!='Token good')return r.fulfill({status:401,json:{}});r.fulfill({json:u.pathname.includes('search')?{total_results:1,results:[{reference:'John 3:16',content:'<b>x</b>'}]}:{passages:[q.startsWith('Psalm')?P23:J3]}})});
 if(init)await p.addInitScript(init);await p.goto('http://localhost:8123/');await p.waitForSelector('.hero');return p}
const calls=[];const clip=p=>p.evaluate(()=>navigator.clipboard.readText());
let p=await mk({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await p.screenshot({path:'s1.png'});
await p.click('text=Start today');await p.click('.hero [data-a=tick]');assert(await p.locator('.hero >> text=Finished').count());
await p.click('#gear');await p.fill('#key-esv','bad');await p.click('text=Save key');
await p.fill('#ref','jn 3:16-17');await p.press('#ref','Enter');await p.waitForSelector('text=did not accept');
await p.click('#gear');await p.fill('#key-esv','good');await p.click('text=Save key');await p.waitForSelector('.text .sel');
await p.click('[data-a=copy]');await p.waitForTimeout(100);let t=await clip(p);console.log(t);assert(t.startsWith('“‘For God')&&t.endsWith('’” (John 3:16-17, ESV)'));
await p.screenshot({path:'s2.png'});
await p.selectOption('#qs','numbers');await p.click('[data-a=copy]');await p.waitForTimeout(100);console.log(await clip(p));
await p.selectOption('#qs','inline');await p.click('.v[data-v="17"]');await p.click('[data-a=copy]');await p.waitForTimeout(100);t=await clip(p);console.log(t);assert.equal(t,'“For God so loved the world, that he gave his only begotten Son.” (John 3:16, ESV)');
await p.click('[data-a=hl]');await p.click('.v[data-v="16"]');await p.click('[data-a=note]');await p.click('[data-a=insert]');await p.type('#nt','<img src=x onerror=alert(1)> my thought');await p.click('text=Save note');
await p.click('#tabs >> text=Notes');await p.screenshot({path:'s3.png'});assert.equal(await p.locator('.note').count(),1);assert.equal(await p.locator('.note img').count(),0);
await p.click('[data-a=del]');await p.click('#toast button');assert.equal(await p.locator('.note').count(),1);
await p.reload();await p.waitForSelector('.note');
await p.fill('#ref','psalm 23');await p.press('#ref','Enter');await p.waitForSelector('.pl');await p.screenshot({path:'s4.png'});
await p.fill('#ref','grace alone');await p.press('#ref','Enter');await p.waitForSelector('text=1 result for');assert.equal(await p.locator('.note p b').count(),0);
await p.click('#tabs >> text=Memory');await p.click('[data-q="John 3:16"]');await p.waitForSelector('text=Added to Memory');assert(await p.locator('.ask',{hasText:'For God so loved'}).count());
await p.click('#tabs >> text=Plan');await p.waitForSelector('.yr');await p.screenshot({path:'s5.png'});
for(const w of [360,390,720,1280])for(const h of['today','read','notes','plan','day-3']){await p.setViewportSize({width:w,height:800});await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(80);const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert(o<=0,`overflow ${w} ${h} ${o}`)}
// references and cache limit
const refs=await p.evaluate(()=>0);
await p.click('#gear');await p.click('text=Copy backup');await p.waitForTimeout(150);const bk=await clip(p);assert(!bk.includes('good'));
for(const c of [1,2,4,5,6,7,8,9,10,11,12]){await p.fill('#ref','john '+c);await p.press('#ref','Enter');await p.waitForSelector('.text')&&await p.waitForTimeout(40)}
const held=await p.evaluate(()=>JSON.parse(localStorage['esvbible.text']).reduce((a,x)=>a+BOOKS[x.b][1][x.c-1],0));console.log('cached verses',held);assert(held<=500);
// Claude mode with a fake private store
// The clock starts on 20 December so the January 1 start is on offer whatever day the test runs.
const fake=()=>{const D=Date,off=new D(2026,11,20,9)-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};const m=JSON.parse(sessionStorage.m||'{}');let cb;const fire=()=>{sessionStorage.m=JSON.stringify(m);cb&&cb({metadata:{fromCache:false},docs:Object.entries(m).map(([k,v])=>({id:k.split('/').pop(),exists:true,data:()=>Object.freeze(structuredClone(v))}))})};
 const db={collection:()=>({onSnapshot(f){cb=f;setTimeout(fire,20)}}),doc:k=>({set:async v=>{m[k]=v;fire()},delete:async()=>{delete m[k];fire()}})};window.claude={use:async n=>n=='db'?db:n=='user'?{id:async()=>'u1'}:null}};
p=await mk({viewport:{width:390,height:844},colorScheme:'dark'},fake);
await p.click('text=Start January 1');await p.waitForSelector('text=Your year starts');
await p.fill('#ref','1 cor 13:4-7');await p.press('#ref','Enter');await p.waitForSelector('.text .sel');await p.screenshot({path:'s6.png'});
await p.click('[data-a=copy]');await p.waitForTimeout(100);assert((await clip(p)).startsWith('“Love is patient'));assert((await clip(p)).endsWith('(1 Corinthians 13:4-7, BSB)'));await p.click('[data-a=esvquote]');await p.fill('#qt','4 Charity suffereth long, 5"and" is kind; 6Rejoiceth not 7 Beareth all 40 things (ESV)');await p.click('text=Copy finished');await p.waitForTimeout(100);assert.equal(await clip(p),'“Charity suffereth long, ‘and’ is kind; Rejoiceth not Beareth all 40 things” (1 Corinthians 13:4-7, ESV)');
await p.click('[data-a=note]');await p.click('text=Cancel');await p.click('[data-a=esvquote]');await p.fill('#qt','Charity suffereth long, and is kind; charity envieth not');await p.click('text=Memorize it');await p.click('#toast button');await p.click('text=Hide more');await p.screenshot({path:'n1.png'});const h0=await p.locator('.recite button').count();await p.locator('.recite button').first().click();assert.equal(await p.locator('.recite button').count(),h0-1);
await p.click('.seg >> text=Put in order');await p.screenshot({path:'n2.png'});
const parts=await p.$$eval('.bank button',b=>b.map(x=>x.textContent)),full='Charity suffereth long, and is kind; charity envieth not';parts.sort((a,b)=>full.indexOf(a)-full.indexOf(b));assert.equal(parts.join(' '),full);
await p.locator('.bank button',{hasText:parts.at(-1)}).click();for(const x of parts)await p.locator('.bank button').getByText(x,{exact:true}).click();await p.waitForSelector('text=1 wrong tap');
await p.click('.seg >> text=First letters');await p.locator('#li').pressSequentially('cSlaxi');await p.click('[data-a=hint]');await p.screenshot({path:'n6.png'});await p.locator('#li').pressSequentially('cen');await p.waitForSelector('text=7 of 9 words');
await p.click('text=I know it');await p.waitForSelector('text=comes back tomorrow');await p.click('#tabs >> text=Memory');await p.waitForSelector('text=You are caught up');await p.screenshot({path:'n3.png'});
await p.click('[data-a=practice]');await p.click('.seg >> text=First letters');await p.locator('#li').pressSequentially('cslaikcen');await p.click('text=I know it');let sv=await p.evaluate(()=>Object.entries(JSON.parse(sessionStorage.m)).find(([k])=>k.includes('saved-'))[1].note);assert.equal(sv.box,1);assert.equal(sv.n,2);
await p.click('[data-q="John 3:16"]');await p.waitForSelector('#qt');await p.click('text=Cancel');for(const w of[360,1280]){await p.setViewportSize({width:w,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await p.setViewportSize({width:390,height:844});
// ten days later it is due again and moves to step 2
await p.evaluate(()=>{const m=JSON.parse(sessionStorage.m);for(const k in m)if(k.includes('saved-'))m[k].note.due='2020-01-01';sessionStorage.m=JSON.stringify(m)});await p.reload();await p.waitForSelector('text=1 verse is ready');assert.equal(await p.innerText('#due'),'1');
await p.click('#tabs >> text=Today');await p.waitForSelector('text=Say it from memory');await p.locator('text=Say it from memory').scrollIntoViewIfNeeded();await p.screenshot({path:'n5.png'});await p.click('[data-a=session]');for(const x of parts)await p.locator('.bank button').getByText(x,{exact:true}).click();await p.click('text=I know it');sv=await p.evaluate(()=>Object.entries(JSON.parse(sessionStorage.m)).find(([k])=>k.includes('saved-'))[1].note);assert.equal(sv.box,2);
await p.click('#tabs >> text=Notes');await p.click('text=New note');await p.fill('#nt','tagged #prayer');await p.click('text=Save note');await p.click('[data-a=tag]');assert.equal(await p.locator('.note').count(),1);
await p.click('#tabs >> text=Plan');await p.waitForSelector('.shelf');await p.evaluate(()=>{location.hash='read-ruth-1'});for(const c of[1,2,3,4]){await p.evaluate(c=>location.hash='read-ruth-'+c,c);await p.waitForSelector('text=Ruth '+c+' ▾');await p.click('.foot [data-a=chapter]')}await p.waitForSelector('text=You have finished Ruth');
await p.click('#tabs >> text=Plan');await p.waitForSelector('.shelf .full');await p.locator('.shelf').first().scrollIntoViewIfNeeded();await p.screenshot({path:'n4.png'});for(const w of[360,1280]){await p.setViewportSize({width:w,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await p.setViewportSize({width:390,height:844});
await p.fill('#ref','1 cor 13:4');await p.press('#ref','Enter');await p.click('#bar [data-a=note]');await p.fill('#nt','cloud note');await p.click('text=Save note');await p.waitForTimeout(100);
await p.reload();await p.waitForSelector('text=cloud note');
for(const i of[1,3,5,6,7]){await p.evaluate(i=>location.hash='day-'+i,i);await p.waitForTimeout(60);await p.screenshot({path:`m${i}.png`})}await p.setViewportSize({width:1280,height:800});for(let i=1;i<8;i++){await p.evaluate(i=>location.hash='day-'+i,i);await p.waitForTimeout(60);if([1,2,3,5,6,7].includes(i))await p.screenshot({path:`d${i}.png`})}
await p.click('#tabs >> text=Notes');await p.waitForSelector('#nf');await p.fill('#ref','zzz qq');await p.press('#ref','Enter');await p.waitForSelector('text=No verse has');await p.click('#tabs >> text=Notes');await p.waitForSelector('#nf');await p.fill('#ref','lamp to my feet');await p.press('#ref','Enter');await p.waitForSelector('text=Psalm 119:105');await p.screenshot({path:'o1.png'});await p.click('text=Psalm 119:105');await p.waitForSelector('.text .sel');
await p.click('#tabs >> text=Memory');await p.click('[data-q="Romans 8:28"]');await p.click('[data-a=usebsb]');await p.waitForSelector('text=Added to Memory');assert.equal(await p.locator('.note:has-text("Romans 8:28") >> text=BSB').count(),1);
await p.fill('#ref','jude 3');await p.press('#ref','Enter');await p.waitForSelector('#bar strong');console.log(await p.innerText('#bar strong'));
// Website with no signal: real service worker, everything saved, then the network and the server go away
{const c=await br.newContext({viewport:{width:390,height:844},permissions:['clipboard-read','clipboard-write']});const q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await c.route(/googleapis|gstatic|api\.esv/,r=>r.abort());
await q.goto('http://localhost:8123/');await q.waitForSelector('.hero');await q.waitForFunction(async()=>(await (await caches.open('bsbtext-1')).keys()).length==66,null,{timeout:30000});await q.click('#gear');await q.waitForSelector('text=whole Berean Bible is saved');await q.screenshot({path:'o2.png'});await q.click('text=Done');
await q.evaluate(()=>localStorage['esvbible.key']='"good"');await q.waitForTimeout(500);await c.setOffline(true);srv.closeAllConnections();srv.close();await q.reload();await q.waitForSelector('.hero');
for(const [r,x] of[['rev 22','The grace of the Lord'],['gen 1','In the beginning God created']]){await q.fill('#ref',r);await q.press('#ref','Enter');await q.waitForSelector('.text >> text='+x)}
await q.waitForSelector('text=You are offline');await q.screenshot({path:'o3.png'});await q.click('.v[data-v="1"]');await q.click('[data-a=copy]');await q.waitForTimeout(100);console.log(await clip(q));
await q.click('#bar [data-a=save]');await q.waitForSelector('text=Added to Memory');const t0=Date.now();await q.fill('#ref','living water');await q.press('#ref','Enter');await q.waitForSelector('text=results for');console.log('offline search ms',Date.now()-t0,await q.innerText('.wrap h2'));}
console.log('page errors',errs);assert.equal(errs.length,0);await br.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
