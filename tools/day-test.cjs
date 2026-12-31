const http=require('http'),fs=require('fs'),assert=require('assert'),{chromium}=require('playwright'),root=__dirname+'/../',T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'};
http.createServer((q,r)=>{const u=q.url.split('?')[0].slice(1)||'index.html',f=root+u;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'font/woff2'});r.end(u=='app.js'?fs.readFileSync(f,'utf8').trim().replace(/^\{/,'').replace(/\}$/,''):fs.readFileSync(f))}).listen(8125);
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8125/');await p.waitForSelector('.hero');
const all=await p.evaluate(()=>{const c=new Set(PLAN.flatMap((_,i)=>P(i+1).all.map(x=>x.join('.'))));const m=PLAN.map((_,i)=>mins(P(i+1).all)).sort((a,b)=>a-b);return[c.size,m[0],m[182],m[364],m.filter(x=>x>15).length,m.reduce((a,b)=>a+b)/365,span(P(74).all),span(P(2).all),span(P(295).all)]});console.log(all);assert.equal(all[0],1189);
// an old finished day (title chapter only) keeps its tick and does not claim the rest
await p.evaluate(()=>{const d=new Date();S.plan.start=iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()-3));S.plan.done[1]='2026-12-28';save('plan');render()});
assert.deepEqual(await p.evaluate(()=>[...readSet()]),['0.1']);
await p.screenshot({path:require('os').tmpdir()+'/s1.png',fullPage:true});
await p.click('.hero a.btn');await p.waitForSelector('text=Genesis 3 ▾');await p.waitForSelector('.v');await p.locator('.foot').scrollIntoViewIfNeeded();await p.screenshot({path:require('os').tmpdir()+'/s2.png'});
for(const c of[4,5,6]){await p.click('.foot [data-a=chapter]');await p.waitForSelector(`text=Genesis ${c} ▾`)}
assert.equal(await p.evaluate(()=>scrollY),0);await p.click('#tabs >> text=Today');await p.waitForSelector('text=Continue with Genesis 6');
await p.click('.hero a.btn');await p.waitForSelector('text=Genesis 6 ▾');await p.click('text=Finish day 4');await p.waitForSelector('text=Day 4 finished');assert(await p.evaluate(()=>S.plan.done[4]));
await p.click('text=Day 4 is finished. Undo?');assert.deepEqual(await p.evaluate(()=>[!!S.plan.done[4],!!S.plan.extra['0.6'],!!S.plan.extra['0.5']]),[false,false,true]);
await p.click('#tabs >> text=Today');await p.click('.hero [data-a=tick]');await p.waitForSelector('.hero >> text=Finished');await p.click('.hero [data-a=tick]');assert.deepEqual(await p.evaluate(()=>[!!S.plan.done[4],!!S.plan.extra['0.6'],!!S.plan.extra['0.5']]),[false,false,true]);
for(const h of['day-74','day-295','day-2','plan','read-gen-3'])for(const w of[360,1280]){await p.setViewportSize({width:w,height:844});await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(150);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),h+w);if(h=='day-74')await p.screenshot({path:require('os').tmpdir()+`/w${w}.png`})}
console.log('ok',errs);await b.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
