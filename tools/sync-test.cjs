// Two devices, one made-up account, local emulators. FBTEST = path to the emulator build made from tools/firebase/test-entry.js.
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=__dirname+'/../',T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',png:'image/png'};
http.createServer((q,r)=>{let u=q.url.split('?')[0].slice(1)||'index.html';if(u=='firebase-config.js'){r.writeHead(200,{'content-type':T.js});return r.end("const FIREBASE={apiKey:'demo',projectId:'demo-bible',authDomain:'x'};")}
 const f=u=='fb.js'?(process.env.FBTEST||'/tmp/fbtools/fb-test.js'):root+u;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(u=='app.js'?fs.readFileSync(f,'utf8').trim().replace(/^\{/,'').replace(/\}$/,''):fs.readFileSync(f))}).listen(8124);
const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)process.exitCode=1};
(async()=>{await fetch('http://127.0.0.1:8088/emulator/v1/projects/demo-bible/databases/(default)/documents',{method:'DELETE'});const b=await chromium.launch(),errs=[];
const dev=async(who='one')=>{const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.addInitScript(w=>{localStorage.who??=w},who);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:8124/');await p.waitForSelector('#tabs');p.c=c;return p};
const note=(p,id,text)=>p.evaluate(([id,text])=>{S.notes[id]={id,b:42,c:3,v:[16],text,at:Date.now()};save('notes',id)},[id,text]);
const signin=async p=>{await p.evaluate(()=>settings());await p.click('[data-a=signin]');await p.waitForFunction(()=>me&&live&&!pushing&&!Object.keys(dirty).length,null,{timeout:15000})};
const until=(p,f,a)=>p.waitForFunction(f,a,{timeout:15000}).then(()=>true,()=>false);
const A=await dev(),B=await dev();
await note(A,'aa1','from phone');await A.evaluate(()=>{S.plan.start='2026-12-20';S.plan.done[1]='2026-12-20';save('plan');S.hl['42.3']=[16];save('hl')});
await note(B,'bb1','from mac');await B.evaluate(()=>{S.plan.done[2]='2026-12-21';save('plan');S.hl['42.3']=[17];save('hl')});
await signin(A);await signin(B);
const both=()=>S.notes.aa1&&S.notes.bb1&&S.plan.done[1]&&S.plan.done[2]&&S.plan.start=='2026-12-20'&&S.hl['42.3']?.join()=='16,17';
ok('first sign-in keeps both devices, on A',await until(A,both));ok('and on B',await until(B,both));
await note(A,'aa1','edited');ok('edit travels live',await until(B,()=>S.notes.aa1.text=='edited'));
await B.evaluate(()=>{delete S.notes.bb1;save('notes','bb1')});ok('delete travels',await until(A,()=>!S.notes.bb1));
await A.c.setOffline(true);await B.c.setOffline(true);
await note(A,'aa2','offline A');await A.evaluate(()=>{S.plan.done[3]='2026-12-22';save('plan')});
await note(B,'bb2','offline B');await B.evaluate(()=>{S.plan.done[4]='2026-12-23';delete S.plan.done[1];save('plan')});
await A.waitForTimeout(500);await A.c.setOffline(false);await B.c.setOffline(false);
const off=()=>S.notes.aa2&&S.notes.bb2&&S.plan.done[3]&&S.plan.done[4]&&!S.plan.done[1];
ok('offline edits on both survive, A',await until(A,off));ok('B',await until(B,off));
await A.evaluate(()=>toggleChapter('0.7'));await B.evaluate(()=>{for(const k of['0.8','0.9','0.10'])toggleChapter(k)});ok('half a day on each device finishes it, A',await until(A,()=>S.plan.done[8]&&S.plan.extra['0.7']&&S.plan.extra['0.10']));ok('B',await until(B,()=>S.plan.done[8]&&S.plan.extra['0.7']));
// edit while unreachable, close, reopen
await A.c.route(/9099|8088/,r=>r.abort());await A.reload();await A.waitForSelector('#tabs');await note(A,'aa3','while unreachable');
ok('works while Firebase is unreachable',await A.evaluate(()=>!!S.notes.aa2&&!!LS.get('data').notes.aa3));await A.c.unroute(/9099|8088/);await A.reload();ok('sent after reopening',await until(B,()=>S.notes.aa3));
await A.evaluate(()=>LS.set('key','SECRETKEY'));const C=await dev();await signin(C);ok('new phone gets everything',await until(C,()=>S.notes.aa1?.text=='edited'&&S.notes.aa2&&S.notes.bb2&&S.notes.aa3&&!S.notes.bb1));
ok('ESV key not sent',!(await C.evaluate(()=>JSON.stringify(localStorage))).includes('SECRETKEY'));
await A.evaluate(()=>settings());await A.waitForTimeout(300);await A.screenshot({path:require('os').tmpdir()+'/in.png'});await A.click('[data-a=signout]');await until(A,()=>!me);ok('sign out keeps notes here',await A.evaluate(()=>!!S.notes.aa1));
// different account on the same device
await A.evaluate(()=>{localStorage.who='two';settings()});await A.click('[data-a=signin]');ok('asks before mixing accounts',await until(A,()=>/different Google account/.test(document.querySelector('dialog').textContent)));
const D=await dev('three');await signin(D);ok('other account sees nothing',await D.evaluate(()=>!Object.keys(S.notes).length));
await D.evaluate(()=>dlg.close());await note(D,'dd1','x');
const E=await dev();await note(E,'ee1','x');await E.evaluate(()=>{render()});await E.waitForTimeout(400);await E.screenshot({path:require('os').tmpdir()+'/out1.png'});await E.evaluate(()=>settings());await E.waitForTimeout(300);await E.screenshot({path:require('os').tmpdir()+'/out2.png'});
// rules
const H='http://127.0.0.1:8088/v1/projects/demo-bible/databases/(default)/documents/users/',uid=await B.evaluate(()=>me.uid);
const tok=async s=>{const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=x',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({requestUri:'http://localhost',returnSecureToken:true,postBody:'providerId=google.com&id_token='+encodeURIComponent(JSON.stringify({sub:s,email:s+'@example.com',email_verified:true}))})});return(await r.json()).idToken};
const get=async t=>(await fetch(H+uid+'/items',{headers:t?{authorization:'Bearer '+t}:{}})).status;
const put=async t=>(await fetch(H+uid+'/items/zz',{method:'PATCH',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:'{"fields":{}}'})).status;
const one=await tok('one'),two=await tok('two');ok('rules: owner reads',await get(one)==200);ok('rules: stranger refused',await get(two)==403&&await put(two)==403);ok('rules: signed out refused',await get()==403&&await put()==403);
console.log('page errors',errs);await b.close();process.exit()})().catch(e=>{console.error(e);process.exit(1)});
