// No key at all: walk every screen and dialog and look for any ESV prompt.
const http=require('http'),fs=require('fs'),assert=require('assert'),{chromium}=require('playwright'),root=__dirname+'/../',T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'};
http.createServer((q,r)=>{const u=q.url.split('?')[0].slice(1)||'index.html',f=root+u;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'font/woff2'});r.end(fs.readFileSync(f))}).listen(8126);
(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(/esv\.org/.test(r.url()))errs.push('asked '+r.url())});
const clean=async n=>{const t=await p.evaluate(()=>document.body.innerText);assert(!/ESV|\bkey\b/i.test(t),n+': '+(t.match(/.{40}(ESV|key).{40}/is)||[t.slice(0,200)])[0])};
await p.goto('http://localhost:8126/');await p.waitForSelector('.hero');await clean('today');
for(const h of['day-3','plan','notes','memory','read-gen-1']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(250);await clean(h)}
await p.click('.v[data-v="1"]');await clean('bar');await p.screenshot({path:require('os').tmpdir()+'/k1.png'});await p.click('#bar [data-a=copy]');await p.waitForTimeout(150);await clean('copy');console.log(await p.evaluate(()=>navigator.clipboard.readText()));
await p.click('#bar [data-a=save]');await p.waitForSelector('text=Added to Memory');await clean('save');
await p.click('#tabs >> text=Memory');for(const q of['John 3:16','Romans 8:28','Philippians 4:6-7']){await p.click(`[data-q="${q}"]`);await p.waitForFunction(n=>document.querySelectorAll('.note').length==n,{'John 3:16':2,'Romans 8:28':3}[q]||4);await clean(q)}
await p.screenshot({path:require('os').tmpdir()+'/k2.png'});await p.click('#toast button');await p.waitForSelector('.recite');await clean('practice');await p.evaluate(()=>document.querySelector('dialog').close());
for(const q of['living water','zzz qq']){await p.fill('#ref',q);await p.press('#ref','Enter');await p.waitForSelector('text=results for');await clean(q)}
// tap Memorize before the chapter has loaded
await p.route('**/bsb/7.json',async r=>{await new Promise(s=>setTimeout(s,600));r.continue()});await p.fill('#ref','ruth 1:16');await p.press('#ref','Enter');await p.click('#bar [data-a=copy]');await p.waitForSelector('text=Copied Ruth 1:16');console.log((await p.evaluate(()=>navigator.clipboard.readText())).slice(-22));
await p.click('#gear');const s=await p.innerText('dialog');console.log('settings mentions:',s.split('\n').filter(l=>/ESV|key/i.test(l)));
console.log('ok',errs);assert(!errs.length);await b.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
