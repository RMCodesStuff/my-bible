{
const $=s=>document.querySelector(s),view=$('#view'),dlg=$('#dlg'),bar=$('#bar');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const IN_CLAUDE=!!window.claude?.use;   // hosted inside Claude: no outside requests, storage through db
const API='https://api.esv.org/v3/passage/';
const NAMES='Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation'.split(',');
const ALIAS={jn:42,jhn:42,mt:39,mk:40,mrk:40,lk:41,jas:58,jms:58,jd:64,jdg:6,phm:56,phlm:56,pm:56,php:49,rv:65,ps:18,pss:18,psalm:18,prv:19,sos:21,songofsongs:21,canticles:21,dt:4,gn:0,lv:2,nm:3,ezk:25,ezr:14,hb:57,'1sm':8,'2sm':9,'1kgs':10,'2kgs':11,'1jn':61,'2jn':62,'3jn':63,'1pt':59,'2pt':60,'1thes':51,'2thes':52,'1tm':53,'2tm':54,eccl:20,qoh:20,is:22,am:29,ob:30,zec:37,hg:36,mi:32,na:33};
const KINDS={story:'The big story',song:'Song',jesus:'Jesus and the early church',wisdom:'Wisdom and wonder',letter:'Letter',prophet:'Prophet'};
const ASK={
story:['What detail did you never notice before?','Where does God show up when nobody expects it?','Retell this chapter in three sentences, as if to a friend.','What would you have done differently in their place?','What is the turning point of this chapter?','Name one thing in this story that still happens today.','Which person here would you most like to have coffee with, and what would you ask?','If this were a film, which scene would be on the poster?'],
song:['Pick one line and read it aloud, slowly, three times.','What mood is this song in? Are you in the same one?','Rewrite one verse in your own words.','Which line would you send to someone having a hard week?','Turn one verse into a prayer for a person you know.','What picture does this song put in your head?'],
jesus:['What surprised the people who were there?','What do you notice about how people are treated here?','Which question in this chapter would be hard for you to answer?','If you were in the crowd, where would you be standing?','What is one thing you could copy this week?','What would you want to ask after this happened?'],
wisdom:['Find the line you would put on the fridge.','Where have you seen this proved true?','Which line do you want to argue with?','Who taught you something like this?','What is one small thing to try before tomorrow?','Write down the question this chapter leaves you with.'],
letter:['Circle one command and one promise. Which do you need more?','If this letter had your name on it, which line would sting?','Which sentence is worth memorizing? Highlight it.','What was going wrong that made this letter necessary?','Who could you encourage today with one line from this?','Sum up the argument in a single sentence.'],
prophet:['What makes God angry here? What makes him tender?','Find the most hopeful line in the chapter.','Which image would you paint?','What would this prophet say on your street?','What does this chapter ask people to turn back to?','Where do you see a hint of what comes later?']};
const TICK='<i><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></i>';
const SCENE={
story:'<rect width="800" height="500" fill="#c9692b"/><circle cx="610" cy="150" r="64" fill="#ffd9a0"/><path d="M0 330Q180 210 390 300T800 230V500H0z" fill="#a4501f"/><path d="M0 390Q240 290 470 370T800 320V500H0z" fill="#7d3613"/><path d="M560 500Q500 430 590 390T560 318Q640 380 610 410T700 500z" fill="#e8a565"/><path d="M430 322l34-52 34 52zM486 330l26-40 26 40z" fill="#fff1dc"/><path d="M464 270l34 52h-16zM512 290l26 40h-13z" fill="#d7b48a"/>',
song:'<rect width="800" height="500" fill="#232759"/><circle cx="640" cy="130" r="54" fill="#f3ecc8"/><circle cx="662" cy="116" r="50" fill="#232759"/><g fill="#fff">'+[[90,300],[190,240],[330,280],[450,60],[520,210],[720,250],[760,60],[400,190],[580,300],[260,330]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${2+i%3}"/>`).join('')+'</g><path d="M0 390Q200 320 420 380T800 340V500H0z" fill="#171a42"/><path d="M0 440Q300 380 800 430V500H0z" fill="#0f1130"/><g fill="#e9e4d4"><ellipse cx="560" cy="386" rx="24" ry="15"/><ellipse cx="618" cy="396" rx="20" ry="13"/><ellipse cx="506" cy="402" rx="18" ry="12"/></g><g fill="#0f1130"><circle cx="584" cy="380" r="8"/><circle cx="638" cy="391" r="7"/><circle cx="488" cy="398" r="7"/></g>',
jesus:'<rect width="800" height="500" fill="#2f8ba3"/><circle cx="600" cy="205" r="58" fill="#fbe3b0"/><path d="M0 260L130 190 260 245 400 175 560 250 690 200 800 245V300H0z" fill="#1c6d85"/><rect y="280" width="800" height="220" fill="#0f5c73"/><path d="M520 300h160M500 326h200M540 352h120" stroke="#fbe3b0" stroke-width="7" stroke-linecap="round"/><path d="M430 398h210q-22 48-62 48h-94q-38 0-54-48z" fill="#5b2f1c"/><path d="M430 398h210l-5 13H436z" fill="#8a4c2c"/><path d="M540 398V236" stroke="#3a1d10" stroke-width="7"/><path d="M548 246q88 60 72 138h-72z" fill="#fff8ea"/><path d="M532 270q-58 50-56 114h56z" fill="#dccfb5"/><path d="M0 450q200-26 400 0t400 0V500H0z" fill="#0a4557"/>',
wisdom:'<rect width="800" height="500" fill="#5a234e"/><circle cx="590" cy="235" r="210" fill="#6f3360"/><circle cx="590" cy="235" r="130" fill="#8d4674"/><circle cx="590" cy="235" r="66" fill="#c97a77"/><path d="M590 160q42 52 26 88-10 24-26 24t-26-24q-16-36 26-88z" fill="#ffd98f"/><path d="M590 206q18 26 10 46-4 12-10 12t-10-12q-8-20 10-46z" fill="#fff7dc"/><path d="M440 292q70 16 128-14h48q40 0 70 18 42 0 48 30 4 30-40 34-20 50-110 50-120 0-144-118z" fill="#d79a5b"/><path d="M462 350q30 60 122 60 90 0 110-50-120 34-232-10z" fill="#a96a35"/><rect y="408" width="800" height="92" fill="#3a1433"/>',
letter:'<rect width="800" height="500" fill="#a13b45"/><rect y="400" width="800" height="100" fill="#61202a"/><path d="M430 190l270-34 26 206-270 34z" fill="#6d2530"/><path d="M420 170l270-34 26 206-270 34z" fill="#fff4e2"/><g stroke="#c9b08f" stroke-width="6" stroke-linecap="round"><path d="M452 206l200-25M456 236l214-27M460 266l190-24M464 296l130-16"/></g><circle cx="650" cy="312" r="27" fill="#d8323c"/><circle cx="650" cy="312" r="16" fill="#a81f2b"/><path d="M742 96q-90 60-120 190l10 4q50-90 128-132 6-40-18-62z" fill="#f3d9c4"/><path d="M742 96q-70 80-120 194" stroke="#a87c62" stroke-width="4"/>',
prophet:'<rect width="800" height="500" fill="#5d6b75"/><path d="M0 110q120-60 240-10 90-60 200 0 130-70 230 0 70-30 130 0V0H0z" fill="#3f4a52"/><path d="M590 104l-54 104h40l-34 96 100-130h-44l42-70z" fill="#ffd45e"/><path d="M200 500L480 250l70 60 60-46 190 150v86z" fill="#2b343a"/><path d="M480 250l70 60-40 60-60-30-60 40z" fill="#8e9aa3"/><path d="M0 500V400q180-60 400 20t400 0v80z" fill="#1b2126"/>'};

/* ---------- storage: private rows in Claude, this browser elsewhere ---------- */
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('esvbible.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('esvbible.'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem('esvbible.'+k)}catch{}}};
let S={notes:{},saved:{},plan:{start:null,done:{},extra:{}},hl:{},prefs:{style:'inline',size:19}};
let cloud=null,where='device';
const fix=s=>{s.notes??={};s.saved??={};s.plan={start:null,done:{},extra:{},...s.plan};s.hl??={};s.prefs={style:'inline',size:19,...s.prefs};return s};
const chain={},ROWS={notes:'note-',saved:'saved-'}; // these are kept one document per item
function save(part,id){
  if(cloud){const pre=ROWS[part],p=pre?pre+id:part,val=pre?S[part][id]:{v:S[part]};
    chain[p]=(chain[p]||Promise.resolve()).then(()=>{const d=cloud.db.doc(cloud.base+'/'+p);return val?d.set(structuredClone(pre?{note:val}:val)):d.delete()}).catch(e=>{console.error(e);toast('That did not save. Check your connection and try again.')});
  }else{if(!LS.set('data',S))toast('This browser is not letting the app save.');track();push()}
}

/* ---------- account sync (website only) ----------
   This device always keeps its own full copy. Everything saved is also split into small cells, each with the
   time it last changed: n/<id> note, s/<id> memory verse, d/<day>, x/<chapter>, h/<verse>, p/start, f/<setting>.
   Devices swap cells and the newer one wins, so edits made offline on two devices both survive. A deleted cell
   stays as null so it is not brought back by another device. */
const DEF={style:'inline',size:19};
const CELL=/^(n\/\w+|s\/\w+|d\/\d+|x\/\d+\.\d+|h\/\d+\.\d+\.\d+|p\/start|f\/(style|size|ver))$/;
let T={},dirty={},fb=null,me=null,live=false,stopWatch=null,sync={state:'out',at:0};
function cells(){const o={};for(const id in S.notes)o['n/'+id]=S.notes[id];for(const id in S.saved)o['s/'+id]=S.saved[id];for(const n in S.plan.done)o['d/'+n]=S.plan.done[n];for(const k in S.plan.extra)o['x/'+k]=1;
  for(const k in S.hl)for(const v of S.hl[k])o['h/'+k+'.'+v]=1;if(S.plan.start)o['p/start']=S.plan.start;for(const k of['style','size','ver'])if(S.prefs[k]!=null&&S.prefs[k]!==DEF[k])o['f/'+k]=S.prefs[k];
  for(const k in o)o[k]=JSON.stringify(o[k]);return o}
const keepSync=()=>{LS.set('cells',T);LS.set('dirty',dirty)};
// Notices what changed since the last look and stamps it.
function track(first){const now=cells(),t=Date.now();for(const k in now)if(T[k]?.j!==now[k]){T[k]={j:now[k],t:first?(k[0]=='n'||k[0]=='s'?JSON.parse(now[k]).at||1:1):Math.max(t,(T[k]?.t||0)+1)};dirty[k]=1}
  for(const k in T)if(T[k].j!=null&&!(k in now)){T[k]={j:null,t:Math.max(t,T[k].t+1)};dirty[k]=1}keepSync()}
function put(k,j){const v=j==null?null:JSON.parse(j),i=k.indexOf('/'),id=k.slice(i+1);
  if(k[0]=='n'||k[0]=='s'){const box=k[0]=='n'?S.notes:S.saved;if(!v)delete box[id];else if(typeof v.text=='string'&&v.id===id&&(v.b==null||BOOKS[v.b]?.[1][v.c-1]))box[id]=v;else return false}
  else if(k[0]=='d')v?S.plan.done[id]=String(v):delete S.plan.done[id];else if(k[0]=='x')v?S.plan.extra[id]=1:delete S.plan.extra[id];
  else if(k[0]=='h'){const[b,c,n]=id.split('.').map(Number),q=b+'.'+c,h=new Set(S.hl[q]);v?h.add(n):h.delete(n);if(h.size)S.hl[q]=[...h].sort((a,z)=>a-z);else delete S.hl[q]}
  else if(k=='p/start')S.plan.start=/^\d{4}-\d\d-\d\d$/.test(v)?v:null;else S.prefs[id]=v??DEF[id]}
// Cells travel as {t: time, j: JSON or null}. Notes and verses get a document each, the rest share one per kind.
const docOf=k=>'ns'.includes(k[0])?k.replace('/','-'):k[0]+'-all';
function unpack(docs){const o={};for(const d in docs)for(const[k,c]of Object.entries(docs[d].c||{}))if(CELL.test(k)&&typeof c?.t=='number'&&(c.j===null||typeof c.j=='string'))o[k]={t:c.t,j:c.j};return o}
function merge(remote){let changed=false;for(const k in remote){const a=T[k],z=remote[k];if(a&&a.j===z.j&&a.t===z.t){delete dirty[k];continue}
    if(!a||z.t>=a.t){if(a?.j!==z.j){let ok=false;try{ok=put(k,z.j)!==false}catch{}if(!ok)continue;changed=true}T[k]=z;delete dirty[k]}else dirty[k]=1}
  for(const k in T)if(!(k in remote))dirty[k]=1;
  if(changed){settle();LS.set('data',S);track()}else keepSync();return changed}
let pushing=false;
async function push(){if(!me||!live||pushing)return sayAccount();const ks=Object.keys(dirty);if(!ks.length){sync={state:'ok',at:Date.now()};return sayAccount()}
  pushing=true;const docs={},sent={};for(const k of ks){(docs[docOf(k)]??={c:{}}).c[k]=T[k];sent[k]=T[k].t}sync.state='busy';sayAccount();let ok=true;
  try{await fb.write(me.uid,docs);for(const k in sent)if(T[k].t===sent[k])delete dirty[k];keepSync()}catch(e){ok=false;console.error(e);sync.state='error'}
  pushing=false;if(ok)push();else sayAccount()}
function follow(){stopWatch?.();live=false;let first=true;stopWatch=fb.watch(me.uid,(docs,isLive)=>{live=isLive;if(!isLive)return sayAccount();
    const changed=merge(unpack(docs));if(changed&&!dlg.open)render(true);else if(changed)stale=true;push();if(first){first=false;if(justIn){justIn=false;toast('Signed in. Your notes and progress are saved to your account.')}}},
    e=>{console.error(e);live=false;sync.state='error';sayAccount()})}
let stale=false,justIn=false,loadingFb=null;
const canSync=()=>!IN_CLAUDE&&typeof FIREBASE!='undefined'&&!!FIREBASE;
const loadFb=()=>loadingFb??=import('./fb.js').then(m=>{fb=m.connect(FIREBASE);fb.onUser(u=>{stopWatch?.();stopWatch=null;live=false;me=u;LS.set('signedIn',!!u);
    if(!u){sync={state:'out',at:0};sayAccount();return}
    const last=LS.get('uid');if(last&&last!=u.uid&&Object.keys(T).length)return openDlg(`<div class="stackv"><h2>Use this account here?</h2><p>This device holds notes from a different Google account. Continuing adds them to ${esc(u.email)}.</p><div class="row"><button class="main" data-a="useaccount">Add them</button><button data-a="signout">Sign out</button></div></div>`);
    LS.set('uid',u.uid);sync.state='busy';sayAccount();follow()});return fb}).catch(e=>{loadingFb=null;throw e});
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
function accountHtml(){if(!canSync())return'';const n=Object.keys(dirty).length;
  if(me)return`<h3>Your account</h3><p>${esc(me.email)}</p><p class="quiet small">${sync.state=='error'?'Your account could not be reached just now. Everything is still saved on this device and will be sent later.':!live?(n?`Waiting for a signal to save ${n} ${n==1?'change':'changes'}. Everything is safe on this device.`:'Waiting for a signal. Everything is safe on this device.'):n||sync.state=='busy'?'Saving…':'Everything is saved to your account. Last checked '+ago(sync.at)+'.'}</p><div class="row"><button data-a="signout">Sign out</button></div>`;
  return`<h3>Keep your notes safe</h3><p class="quiet small">Sign in to save your notes, highlights, memory verses and reading progress to your own private account. They come back on any phone or computer where you sign in.</p><div class="row"><button class="main" data-a="signin">Sign in with Google</button></div>`}
function sayAccount(){const e=$('#acct');if(e)e.innerHTML=accountHtml()}
const signMsg=e=>/popup-closed|cancelled-popup/.test(e.code)?'':/popup-blocked/.test(e.code)?'Your browser blocked the Google window. Allow pop-ups for this site and try again.':/network/.test(e.code)||!navigator.onLine||e instanceof TypeError?'Signing in needs a signal. Try again when you are connected.':/unauthorized-domain/.test(e.code)?'This site is not on the approved list for sign-in yet.':'Google sign-in did not finish. Try again.';
addEventListener('storage',e=>{if(e.key=='esvbible.data'&&!cloud){S=fix(LS.get('data',{}));T=LS.get('cells',{});dirty=LS.get('dirty',{});if(!dlg.open)render(true)}});
// Anything written while the account could not be reached is moved over on the next good load.
function adopt(){const l=LS.get('data');if(!l)return;for(const k in ROWS)for(const[id,n]of Object.entries(l[k]||{}))if(!S[k][id]){S[k][id]=n;save(k,id)}
  S.plan.start??=l.plan?.start??null;Object.assign(S.plan.done,{...l.plan?.done,...S.plan.done});Object.assign(S.plan.extra,l.plan?.extra);save('plan');
  for(const[k,v]of Object.entries(l.hl||{}))S.hl[k]=[...new Set([...(S.hl[k]||[]),...v])].sort((a,b)=>a-b);save('hl');LS.del('data')}
async function boot(){
  if(IN_CLAUDE){
    try{
      const got=await Promise.race([Promise.all([claude.use('db'),claude.use('user')]),new Promise(r=>setTimeout(()=>r([]),12000))]);
      const [db,user]=got,uid=db&&user&&await user.id();
      if(uid){
        const base='data/users/'+uid;
        await new Promise((ok,no)=>{let first=true;const t=setTimeout(()=>no(Error('slow')),10000);
          db.collection(base).onSnapshot(q=>{
            if(first&&q.metadata?.fromCache)return;
            const n={notes:{},saved:{}};q.docs.forEach(d=>{const x=d.data(),k=Object.keys(ROWS).find(k=>d.id.startsWith(ROWS[k]));if(k)n[k][d.id.slice(ROWS[k].length)]=x.note;else n[d.id]=structuredClone(x.v)});
            S=fix(structuredClone(n));if(first){first=false;clearTimeout(t);cloud={db,base};where='account';adopt();ok()}else if(!dlg.open)render(true);
          },e=>{clearTimeout(t);no(e)})});
        return;
      }
    }catch(e){console.error(e)}
    where='offline';
  }
  S=fix(LS.get('data',{}));
  if(!IN_CLAUDE){const had=LS.get('cells');T=had||{};dirty=LS.get('dirty',{});track(!had);if(canSync()&&LS.get('signedIn'))loadFb().catch(()=>{sync.state='error'})}
}

/* ---------- references ---------- */
const chapters=b=>BOOKS[b][1].length,label=(b,c)=>chapters(b)==1?NAMES[b]:(b==18?'Psalm':NAMES[b])+' '+c;
function ranges(vs){const o=[];[...vs].sort((a,b)=>a-b).forEach(v=>{const l=o.at(-1);if(l&&v==l[1]+1)l[1]=v;else o.push([v,v])});return o.map(([a,b])=>a==b?a:a+'-'+b).join(', ')}
const refOf=(b,c,vs)=>vs?.length?(b==18?'Psalm':NAMES[b])+' '+(chapters(b)==1?'':c+':')+ranges(vs):label(b,c);
function findBook(s){s=s.toLowerCase().replace(/^(first|1st|i)\s+/,'1').replace(/^(second|2nd|ii)\s+/,'2').replace(/^(third|3rd|iii)\s+/,'3').replace(/[^a-z0-9]/g,'');
  if(!s)return -1;if(s in ALIAS)return ALIAS[s];const n=NAMES.map(x=>x.toLowerCase().replace(/ /g,''));const e=n.indexOf(s);if(e>=0)return e;return s.length<2?-1:n.findIndex(x=>x.startsWith(s))}
function parseRef(q){const m=q.trim().replace(/[–—]/g,'-').match(/^((?:[123]|i{1,3}|first|second|third|1st|2nd|3rd)?\s*[a-z][a-z .]*?)\.?\s*(\d+)?(?:\s*[:.]\s*([\d,\s-]+))?$/i);if(!m)return null;
  const b=findBook(m[1]);if(b<0)return null;let c=+(m[2]||1),v=m[3];if(chapters(b)==1&&m[2]&&!v){v=m[2]+(q.match(/\d\s*(-\s*\d+)\s*$/)?.[1]||'');c=1}
  if(c<1||c>chapters(b))return null;const max=BOOKS[b][1][c-1],vs=new Set();
  for(const p of (v||'').split(',')){const r=p.match(/(\d+)(?:\s*-\s*(\d+))?/);if(r)for(let i=Math.max(1,+r[1]);i<=Math.min(max,+(r[2]||r[1]));i++)vs.add(i)}
  return{b,c,vs:[...vs]}}
const hashOf=(b,c)=>'#read-'+BOOKS[b][0].toLowerCase()+'-'+c;
const esvLink=(b,c,vs)=>'https://www.esv.org/'+encodeURIComponent(refOf(b,c,vs).replace(/ /g,'+')).replace(/%2B/g,'+').replace(/%3A/g,':').replace(/%2C/g,',')+'/';

/* ---------- Berean Standard Bible: public domain, complete, and shipped with the app ---------- */
const VERS={esv:{tag:'ESV',src:'Scripture is from the ESV® Bible. <a href="https://www.esv.org" target="_blank" rel="noopener">www.esv.org</a>'},bsb:{tag:'BSB',src:'Scripture is from the Berean Standard Bible, which is in the public domain. <a href="https://berean.bible" target="_blank" rel="noopener">berean.bible</a>'}};
const bsb={};
const bsbBook=b=>bsb[b]??=fetch('bsb/'+b+'.json').then(r=>{if(!r.ok)throw Error('The Berean text did not load.');return r.json()}).catch(e=>{delete bsb[b];throw e});
const bsbChapter=async(b,c)=>(await bsbBook(b))[c-1];
const useEsv=()=>!IN_CLAUDE&&!!key()&&S.prefs.ver!='bsb';
const unreachable=e=>e instanceof TypeError||e.name=='TimeoutError'||e.name=='AbortError';
// Keeps all 66 books on the device so reading and search work with no signal.
const TEXT_CACHE='bsbtext-1';let saved=-1;
const offText=()=>saved<0?'This browser cannot keep the Bible offline.':saved<66?`Saving the Berean Bible for offline reading: ${saved} of 66 books.`:'The whole Berean Bible is saved on this device and works with no signal.';
async function saveOffline(){if(IN_CLAUDE||!window.caches||!navigator.serviceWorker)return;
  try{const c=await caches.open(TEXT_CACHE),have=new Set((await c.keys()).map(k=>new URL(k.url).pathname.split('/').pop())),todo=BOOKS.map((_,i)=>i+'.json').filter(f=>!have.has(f));saved=66-todo.length;
    const say=()=>{const e=$('#off');if(e)e.textContent=offText()};say();
    await Promise.all(Array.from({length:4},async()=>{for(let f;f=todo.shift();){try{await c.add('bsb/'+f);saved++;say()}catch{}}}));
    if(saved==66)navigator.storage?.persist?.()}catch(e){console.error(e)}}
addEventListener('online',()=>{saveOffline();if(route=='read'&&shown?.ver=='bsb'&&useEsv()&&!pick.size){shown.lines=null;paint()}});
// Every verse as {b,c,v,t}, built on the first offline search.
let index;const allVerses=()=>index??=Promise.all(BOOKS.map((_,b)=>bsbBook(b))).then(bs=>bs.flatMap((chs,b)=>chs.flatMap((raw,i)=>{const m={};for(const l of parseText(raw))for(const p of l.parts)if(p.v&&p.t)m[p.v]=(m[p.v]?m[p.v]+' ':'')+p.t.trim();return Object.entries(m).map(([v,t])=>({b,c:i+1,v:+v,t}))}))).catch(e=>{index=null;throw e});
const plain=t=>t.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
async function bsbSearch(q){const f=plain(q),w=f.split(' ').filter(Boolean);if(!w.length)return[];const a=[],z=[];for(const x of await allVerses()){const t=' '+plain(x.t)+' ';if(t.includes(' '+f+' '))a.push(x);else if(w.every(y=>t.includes(' '+y)))z.push(x)}return[...a,...z]}

/* ---------- ESV text ---------- */
// Crossway allows at most 500 stored verses, or half of any one book. Oldest chapters are dropped first.
const SAVE_MAX=100;let cache=LS.get('text',[]);
function remember(b,c,raw){
  cache=cache.filter(x=>!(x.b==b&&x.c==c));cache.push({b,c,raw});const n=x=>BOOKS[x.b][1][x.c-1],sum=a=>a.reduce((t,x)=>t+n(x),0),half=BOOKS[b][1].reduce((a,x)=>a+x,0)/2;
  while(cache.length>1&&sum(cache)>500-SAVE_MAX)cache.shift();
  for(let own;(own=cache.filter(x=>x.b==b)).length>1&&sum(own)>half;)cache.splice(cache.indexOf(own[0]),1);
  LS.set('text',cache)}
const key=()=>LS.get('key','');
async function api(path,params){
  const r=await fetch(API+path+'/?'+new URLSearchParams(params),{headers:{Authorization:'Token '+key()},signal:AbortSignal.timeout(7000)});
  if(r.status==401||r.status==403)throw Error('Crossway did not accept that key. Check it in Settings.');
  if(r.status==429)throw Error('Crossway is asking for a short pause. Try again in a minute.');
  if(!r.ok)throw Error('The ESV service answered with an error ('+r.status+'). Try again shortly.');return r.json()}
async function chapterText(b,c){const hit=cache.find(x=>x.b==b&&x.c==c);if(hit)return hit.raw;
  const j=await api('text',{q:label(b,c),'include-passage-references':false,'include-headings':false,'include-footnotes':false,'include-short-copyright':false,'indent-paragraphs':2,'indent-poetry-lines':4,'indent-declares':4,'indent-psalm-doxology':4,'line-length':0});
  const raw=j.passages?.[0];if(!raw)throw Error('No text came back for '+label(b,c)+'.');remember(b,c,raw);return raw}
// Splits the plain-text passage into lines of {verse, text}, keeping poetry indents.
function parseText(raw){const lines=[];let v=0,gap=false;
  for(const l of raw.replace(/\r/g,'').split('\n')){if(!l.trim()){gap=true;continue}
    if(l.startsWith('# ')){lines.push({head:true,gap:true,parts:[{v:0,t:l.slice(2)}]});gap=false;continue}
    const ind=l.match(/^ */)[0].length,parts=[];let at=0;const re=/\[(?:\d+:)?(\d+)\]\s*/g;let m;const s=l.trim();
    while(m=re.exec(s)){const t=s.slice(at,m.index);if(t.trim())parts.push({v,t});v=+m[1];parts.push({v,t:'',n:true});at=re.lastIndex}
    if(s.slice(at).trim())parts.push({v,t:s.slice(at)});
    const out=[];for(const p of parts){const q=out.at(-1);if(q&&q.v==p.v&&q.n&&!q.t)q.t=p.t;else out.push({...p})}
    lines.push({poem:ind>=4,lvl:ind>=8?1:0,gap,parts:out});gap=false}
  return lines}
let shown=null; // {b,c,lines} currently on screen
function verseText(vs,nums,sep=' '){let o='',last=0;for(const l of shown?.lines||[]){let first=true;for(const p of l.parts)if(vs.includes(p.v)){
    if(o)o+=last&&p.v>last+1?' … ':first?sep:o.endsWith(' ')?'':' ';if(nums&&p.n)o+=p.v+' ';o+=p.t.trim();last=p.v;first=false}}
  return o.replace(/ +/g,' ').trim()}
// Quotes inside quotes: drop marks whose partner is outside the selection, then nest the rest.
function nest(t){const st=[],drop=new Set();[...t].forEach((c,i)=>{if(c=='“')st.push(i);else if(c=='”'){if(st.length)st.pop();else drop.add(i)}});st.forEach(i=>drop.add(i));
  return[...t].map((c,i)=>drop.has(i)?'':c=='“'?'‘':c=='”'?'’':c).join('')}
// Tidies text pasted from a Bible site: verse numbers, a trailing "ESV", and straight quotes.
function tidy(t,vs){t=t.replace(/\s+/g,' ').replace(/\[\d+\]\s*/g,'').replace(/\s*\(?ESV\)?\s*$/,'').trim();
  if(vs.length&&new RegExp('^'+vs[0]+'(?!\\d)').test(t)){let at=0;for(const v of vs){const m=t.slice(at).match(new RegExp('(^|[^\\d])'+v+'\\s?(?=[“‘"\'A-Za-z])'));if(m){const i=at+m.index+m[1].length;t=t.slice(0,i)+t.slice(i+m[0].length-m[1].length);at=i}}}
  return t.replace(/(^|[\s(‘])"/g,'$1“').replace(/"/g,'”').replace(/(\w)'(\w)/g,'$1’$2').replace(/ +/g,' ').trim()}
const STYLES={inline:'“Verse” (John 3:16, @)',first:'John 3:16 (@), then the verse',numbers:'With verse numbers',lines:'Keep poetry lines'};
function quote(b,c,vs,text,ver=shown?.ver||'esv'){const tag=VERS[ver].tag,ref=refOf(b,c,vs),st=S.prefs.style,has=!text;
  const body=text||verseText(vs,st=='numbers',st=='lines'?'\n':' ');
  if(st=='first')return ref+` (${tag})\n`+body;if(st=='numbers'||(st=='lines'&&has))return body+'\n'+ref+` (${tag})`;return'“'+nest(body)+'” ('+ref+`, ${tag})`}
async function copy(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch{openDlg(`<form><h2>Copy this</h2><textarea id="cp" rows="8">${esc(t)}</textarea><button type="button" data-a="close" class="main">Done</button></form>`);$('#cp').select()}}

function pasteForm(saving){const{b,c}=shown,vs=sel(),ref=refOf(b,c,vs);openDlg(`<form id="qform"><h2>${ref}</h2><p class="quiet">Copy the verse from <a target="_blank" rel="noopener" href="${esvLink(b,c,vs)}">ESV.org</a> and paste it here. Verse numbers are taken out and the reference is added for you.</p><textarea id="qt" rows="6" aria-label="Verse text"></textarea><div class="row"><button class="${saving?'':'main'}" value="copy" ${saving?'type="submit"':''}>Copy finished quote</button><button class="${saving?'main':''}" value="save">Memorize it</button><button type="button" data-a="close">Cancel</button></div>${saving?`<p class="quiet">No signal, or happy with another wording?</p><div class="row"><button type="button" data-a="usebsb">Learn it in the Berean Bible</button></div>`:''}</form>`)}

/* ---------- saved verses and practice ---------- */
function keepVerse(b,c,vs,text,ver){if(!text)return toast('The Berean Bible leaves that verse out of its main text. Pick another.');const held=verses().filter(x=>x.ver!='bsb').reduce((a,x)=>a+x.vs.length,0);if(ver=='esv'&&held+vs.length>SAVE_MAX)return toast(`You can save up to ${SAVE_MAX} ESV verses, to stay inside Crossway's limits. Remove one first.`);
  const old=Object.values(S.saved).find(x=>x.b===b&&x.c===c&&x.vs+''==vs+''&&(x.ver||'esv')==ver);const id=old?.id||newId();S.saved[id]={...old,id,b,c,vs,text,ver,at:Date.now()};save('saved',id);pick.clear();render(true);toast('Added to Memory',null,()=>begin([id]))}
// Review gaps in days. A verse moves one step along each time it is recalled on or after its due day.
const GAPS=[1,2,4,7,14,30,60],STEP=['New','Started','Growing','Growing','Steady','Strong','Known','Known by heart'];
const isDue=n=>!n.due||n.due<=iso(new Date()),verses=()=>Object.values(S.saved),dueList=()=>verses().filter(isDue).sort((a,b)=>(a.due||'').localeCompare(b.due||'')||a.at-b.at);
const later=k=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+k)};
const PACKS={'Good first verses':['John 3:16','Psalm 23:1','Proverbs 3:5-6','Romans 8:28','Joshua 1:9','Philippians 4:13','Genesis 1:1','Psalm 119:105'],
'When you are worried':['Philippians 4:6-7','1 Peter 5:7','Isaiah 41:10','Matthew 6:33-34','Psalm 56:3','Psalm 46:1','2 Timothy 1:7','John 14:27'],
'When you are worn out':['Matthew 11:28-30','Isaiah 40:31','2 Corinthians 12:9','Galatians 6:9','Lamentations 3:22-23','Psalm 73:26'],
'Grace and forgiveness':['Ephesians 2:8-9','1 John 1:9','Romans 5:8','Romans 8:1','Psalm 103:12','2 Corinthians 5:17','Titus 3:5'],
'Loving other people':['John 13:34-35','1 Corinthians 13:4-7','Ephesians 4:32','Colossians 3:13','1 John 4:19','Matthew 22:37-39','Romans 12:10'],
'Living it out':['Micah 6:8','James 1:22','Colossians 3:23','Romans 12:2','Galatians 5:22-23','Matthew 5:16','Hebrews 12:1-2'],
'Who God is':['John 1:1','John 14:6','Exodus 34:6','Psalm 145:18','Hebrews 13:8','Colossians 1:16-17','Isaiah 9:6','Zephaniah 3:17']};
const letter=w=>w.normalize('NFD').match(/[a-z0-9]/i)?.[0].toLowerCase()||'';
const MODES={hide:'Hide words',order:'Put in order',letters:'First letters'};
let game=null;
function phrases(t){const w=t.split(/\s+/);if(w.length<6)return w;const max=Math.max(4,Math.ceil(w.length/9)),o=[];let c=[];w.forEach((x,i)=>{c.push(x);if(c.length>=max||(c.length>2&&/[,.;:!?—”’]$/.test(x)&&w.length-i>2)){o.push(c.join(' '));c=[]}});if(c.length)o.push(c.join(' '));return o}
const mix=a=>{const o=[...a];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o.length>1&&o.every((x,i)=>x==a[i])?[...o.slice(1),o[0]]:o};
function begin(queue,all){if(!queue.length)return;game={queue,at:0,total:queue.length,passed:0,session:all};load()}
function load(mode){const n=S.saved[game.queue[game.at]];if(!n)return finishSession();const box=n.box||0;
  Object.assign(game,{id:n.id,mode:mode||(box<1?'hide':box<2?'order':'letters'),lvl:0,peek:new Set(),words:n.text.split(/\s+/),i:0,miss:new Set(),parts:phrases(n.text),done:[],slips:0});game.bank=mix(game.parts);skip();practice()}
const skip=()=>{while(game.i<game.words.length&&!letter(game.words[game.i]))game.i++};
const over=()=>game.mode=='hide'?game.lvl==3:game.mode=='order'?game.done.length==game.parts.length:game.i>=game.words.length;
function practice(){const n=S.saved[game.id],w=game.words,end=over();let body,tip;
  if(game.mode=='hide'){const share=[0,.35,.7,1][game.lvl],order=w.map((_,i)=>i).sort((a,b)=>(a*7919+13)%101-(b*7919+13)%101||a-b),hide=new Set(order.slice(0,Math.round(w.length*share)));
    tip=['Read it aloud once or twice, then hide some words.','Say it aloud. Tap a gap if you need the word.','Most of it is up to you now.','Say the whole verse, then tap the gaps to check yourself.'][game.lvl];
    body=`<p class="recite">${w.map((x,i)=>hide.has(i)&&!game.peek.has(i)?`<button data-a="peek" data-i="${i}" aria-label="Show hidden word" style="width:${Math.max(2,x.length)*.56}em"></button>`:esc(x)).join(' ')}</p><div class="row">${end?'':'<button class="main" data-a="harder">Hide more words</button>'}${game.lvl?'<button data-a="easier">Show more words</button>':''}</div>`}
  else if(game.mode=='order'){tip=end?'':'Tap the phrases in the order they belong.';
    body=`<p class="recite">${esc(game.done.join(' '))||'<span class="quiet">The verse builds here.</span>'}</p>${end?'':`<div class="bank">${game.bank.map((x,i)=>x==null?'':`<button data-a="place" data-i="${i}">${esc(x)}</button>`).join('')}</div>`}`}
  else{tip=end?'':'Type the first letter of each word. The words appear as you go.';
    body=`<p class="recite" id="lw"></p>${end?'':'<div class="row"><input id="li" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="First letter of the next word" placeholder="Type here" style="flex:1"><button data-a="hint">Show the word</button></div>'}`}
  const score=game.mode=='letters'?`${w.length-game.miss.size} of ${w.length} words without help.`:game.mode=='order'?(game.slips?`Finished with ${game.slips} wrong ${game.slips==1?'tap':'taps'}.`:'Every phrase in the right place.'):'';
  dlg.className='top';
  openDlg(`<div class="stackv" style="gap:18px"><div class="rh" style="margin:0"><h2>${refOf(n.b,n.c,n.vs)}</h2><button data-a="close">Close</button></div>${game.total>1?`<p class="quiet small">Verse ${game.at+1} of ${game.total}</p>`:''}
  <div class="seg" style="margin:0">${Object.entries(MODES).map(([k,t])=>`<button data-a="mode" data-m="${k}" aria-pressed="${k==game.mode}">${t}</button>`).join('')}</div>${tip?`<p class="quiet">${tip}</p>`:''}${body}
  ${end?`<div class="notice">${score?`<p>${score}</p>`:''}<b>How did that go?</b><div class="row"><button class="main" data-a="knew">I know it</button><button data-a="notyet">Not yet</button><button data-a="again">Try again</button></div></div>`:''}</div>`);
  if(game.mode=='letters'){drawWords();$('#li')?.focus()}}
function drawWords(){const w=game.words;$('#lw').innerHTML=w.map((x,i)=>i<game.i?`<span class="${game.miss.has(i)?'slip':''}">${esc(x)}</span>`:`<span class="blank ${i==game.i?'next':''}" style="width:${Math.max(2,x.length)*.5}em"></span>`).join(' ')}
function typed(c){const w=letter(game.words[game.i]||'');if(!w)return;c=c.normalize('NFD')[0].toLowerCase();if(!/[a-z0-9]/.test(c))return;
  if(c==w)game.i++;else{game.miss.add(game.i);const e=$('#lw .next');e?.classList.add('no');return}
  skip();over()?practice():drawWords()}
function grade(ok){const n=S.saved[game.id];if(!n)return finishSession();const due=isDue(n),box=n.box||0;
  if(ok){n.n=(n.n||0)+1;if(due){n.box=Math.min(GAPS.length,box+1);n.due=iso(later(GAPS[n.box-1]))}game.passed++}else{n.box=Math.max(0,box-1);n.due=iso(later(1))}
  n.last=Date.now();save('saved',n.id);game.at++;game.at<game.total?load():finishSession(n)}
function finishSession(n){const g=game;game=null;if(dlg.open)dlg.close();render(true);if(!g)return;toast(g.total>1?`${g.passed} of ${g.total} verses known today`:n?`${refOf(n.b,n.c,n.vs)} comes back ${n.due==iso(later(1))?'tomorrow':nice(fromIso(n.due))}`:'')}
const verseCard=n=>{const box=n.box||0;return`<article class="note"><div class="row"><b><a href="${hashOf(n.b,n.c)}">${refOf(n.b,n.c,n.vs)}</a> <span class="quiet small">${VERS[n.ver||'esv'].tag}</span></b><span class="quiet small">${isDue(n)?'Ready now':'Next review '+nice(fromIso(n.due),{month:'short',day:'numeric'})}</span></div><p class="ask">${esc(n.text)}</p><div class="steps" role="img" aria-label="${STEP[box]}, step ${box} of ${GAPS.length}">${GAPS.map((_,i)=>`<i class="${i<box?'on':''}"></i>`).join('')}<span>${STEP[box]}</span></div><div class="row" style="justify-content:flex-start"><button class="${isDue(n)?'main':''}" data-a="practice" data-id="${n.id}">Practice</button><button class="link" data-a="copysaved" data-id="${n.id}">Copy quote</button><button class="link warn" data-a="unsave" data-id="${n.id}">Remove</button></div></article>`};
function memory(){const l=verses().sort((a,b)=>isDue(b)-isDue(a)||(a.due||'').localeCompare(b.due||'')||b.at-a.at),due=dueList(),have=new Set(l.map(n=>refOf(n.b,n.c,n.vs)));
  view.innerHTML=`<div class="wrap stackv" style="gap:26px"><div class="rh" style="margin:0"><h1>Memory verses</h1></div>
  ${!l.length?'<p>Pick a verse below, or select any verse while reading and tap Memorize. You start by hiding a few words, and the app brings each verse back after 1 day, then 2, 4, 7 and on up to 60 as it sticks.</p>':due.length?`<div class="notice"><b>${due.length} ${due.length==1?'verse is':'verses are'} ready to practice</b><div class="row"><button class="main" data-a="session">Start practice</button></div></div>`:`<div class="notice"><b>You are caught up</b><p>Next review: ${nice(fromIso(l.map(n=>n.due).sort()[0]),{weekday:'long',month:'long',day:'numeric'})}. You can still practice any verse early.</p></div>`}
  ${l.length?`<div>${l.map(verseCard).join('')}</div>`:''}
  <section class="stackv"><h2>Verses worth learning</h2>${Object.entries(PACKS).map(([t,v])=>`<div class="stackv" style="gap:8px"><h3>${t}</h3><div class="chips">${v.map(x=>`<button data-a="pick" data-q="${x}" class="${have.has(x)?'read':''}">${x}</button>`).join('')}</div></div>`).join('')}</section>
  ${['esv','bsb'].filter(v=>l.some(n=>(n.ver||'esv')==v)).map(v=>`<p class="quiet small">${VERS[v].src}</p>`).join('')}</div>`}

/* ---------- plan ---------- */
const WEEKLY=['Read one chapter outside.','Read a chapter aloud to someone, or to an empty room.','Copy one verse out by hand and leave it where you will see it.','Text a line from this week to a friend.','Read in a chair you never sit in.','Learn one verse well enough to say it from memory.','Tell someone one of this week\'s stories over a meal.','Sketch a scene from this week. Stick figures count.','Read before you look at anything else on your phone.','Write a five-line prayer built from words you read this week.','Read one chapter twice, on two different days.','Ask somebody what their favorite passage is, then read it.','Look back through your notes and finish an unfinished thought.'];
const readSet=()=>{const r=new Set(Object.keys(S.plan.extra));for(const n in S.plan.done){const p=PLAN[n-1];if(p)r.add(p[1]+'.'+p[2])}return r};
const bookDone=(r,b)=>BOOKS[b][1].filter((_,i)=>r.has(b+'.'+(i+1))).length;
const GROUP=b=>b<17?'story':b<22?'wisdom':b<39?'prophet':b<44?'jesus':'letter';
// What to say when something is finished: a whole book and round numbers get a mention.
const booksDone=(r=readSet())=>Object.keys(BOOKS).filter(i=>bookDone(r,i)==chapters(i));
function cheer(had,plain,day=true){const n=doneCount(),now=booksDone(),b=now.find(i=>!had.includes(i));if(b)return`You have finished ${b==18?'Psalms':NAMES[b]}. ${now.length} of 66 books on the shelf.`;
  return day&&{7:'Seven days in. That is a whole week.',30:'Thirty days finished.',50:'Fifty days finished.',100:'One hundred days finished.',183:'You are past halfway.',300:'Three hundred days finished.',365:'All 365 days. You did it.'}[n]||plain}
const shelf=(a,z,r)=>`<div class="shelf">${BOOKS.slice(a,z).map(([ab,ch],i)=>{const b=a+i,p=Math.round(bookDone(r,b)/ch.length*100);return`<button data-a="spine" data-b="${b}" class="${GROUP(b)} ${p==100?'full':''}" style="height:${Math.round(92+Math.sqrt(ch.length)*6)}px;--p:${p}%" aria-label="${NAMES[b]}, ${bookDone(r,b)} of ${ch.length} chapters read"><span>${NAMES[b]}</span></button>`}).join('')}</div>`;
const midnight=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fromIso=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},diff=(a,b)=>Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5);
const dayNo=()=>S.plan.start?diff(fromIso(S.plan.start),new Date())+1:0; // 1 on the first day
const dateOf=n=>{const d=fromIso(S.plan.start);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n-1)};
const nice=(d,o={weekday:'short',month:'short',day:'numeric'})=>d.toLocaleDateString(undefined,o);
// A day is its title chapter plus the chapters around it, read in Bible order.
const P=n=>{const[k,b,c,t,x]=PLAN[n-1];return{n,k,b,c,t,all:[[b,c],...x].sort((p,q)=>p[0]-q[0]||p[1]-q[1])}};
const DAYOF={};PLAN.forEach((p,i)=>{for(const[b,c]of[[p[1],p[2]],...p[4]])DAYOF[b+'.'+c]=i+1});
const span=a=>[...new Set(a.map(x=>x[0]))].map(b=>chapters(b)==1?NAMES[b]:(b==18&&a.filter(x=>x[0]==b).length==1?'Psalm':NAMES[b])+' '+ranges(a.filter(x=>x[0]==b).map(x=>x[1]))).join(', ');
const todo=(d,r=readSet(),after)=>{const l=d.all.filter(([b,c])=>!r.has(b+'.'+c)),i=after?d.all.findIndex(x=>x[0]==after[0]&&x[1]==after[1]):-1;return l.find(x=>d.all.indexOf(x)>i)||l[0]};
const mins=a=>Math.max(1,Math.round(a.reduce((s,[b,c])=>s+BOOKS[b][1][c-1],0)*25/220));
const doneCount=()=>Object.keys(S.plan.done).length;
// Each chapter read is kept in plan.extra as book.chapter; a day is finished when all of its chapters are.
const before={};
function toggleDay(n,to=!S.plan.done[n]){const ks=P(n).all.map(x=>x.join('.'));if(to){before[n]=ks.filter(k=>S.plan.extra[k]);for(const k of ks)S.plan.extra[k]=1;S.plan.done[n]=iso(new Date())}
  else{delete S.plan.done[n];for(const k of ks)if(!before[n]?.includes(k))delete S.plan.extra[k];delete before[n]}save('plan')}
function toggleChapter(k){const n=DAYOF[k],r=readSet(),ks=P(n).all.map(x=>x.join('.')),to=!r.has(k);
  if(to)S.plan.extra[k]=1;else{for(const x of ks)if(r.has(x))S.plan.extra[x]=1;delete S.plan.extra[k];delete S.plan.done[n]}delete before[n];
  if(ks.every(x=>S.plan.extra[x]))S.plan.done[n]??=iso(new Date());save('plan');return to}
// Two devices can each hold half of a day; together they finish it.
function settle(){for(let n=1;n<=PLAN.length;n++)if(!S.plan.done[n]&&P(n).all.every(x=>S.plan.extra[x.join('.')]))S.plan.done[n]=iso(new Date())}
function startPlan(d){S.plan.start=iso(d);save('plan');render();toast('Your year starts '+nice(d))}
function slide(){let n=1;while(n<=365&&S.plan.done[n])n++;const t=new Date();S.plan.start=iso(new Date(t.getFullYear(),t.getMonth(),t.getDate()-n+1));save('plan');render();toast('Plan moved. Day '+n+' is today.')}
const dayRow=n=>{const d=P(n);return`<li class="${d.k} ${n==dayNo()?'now':''}"><button class="tick" data-a="tick" data-n="${n}" aria-pressed="${!!S.plan.done[n]}" aria-label="Day ${n} finished">${TICK}</button><a href="#day-${n}"><b>${esc(d.t)}</b><span>${span(d.all)} · ${KINDS[d.k]}</span></a><span class="num">${S.plan.start?nice(dateOf(n),{month:'short',day:'numeric'}):'Day '+n}</span></li>`};
const chapRow=([b,c],r)=>{const k=b+'.'+c;return`<li><button class="tick" data-a="chapter" data-r="${k}" aria-pressed="${r.has(k)}" aria-label="${label(b,c)} read">${TICK}</button><a href="${hashOf(b,c)}"><b>${label(b,c)}</b></a><span class="num">${mins([[b,c]])} min</span></li>`};

/* ---------- screens ---------- */
let pick=new Set(),route='today',only=null;
function today(n){
  const cur=dayNo(),asked=n;n=n||Math.min(365,Math.max(1,cur||1));const d=P(n),done=S.plan.done[n],rs=readSet(),got=d.all.filter(x=>rs.has(x.join('.'))).length,go=!done&&todo(d,rs)||d.all[0],wk=Math.floor((n-1)/7)*7+1;
  let behind=0;if(cur>1)for(let i=1;i<Math.min(cur,366);i++)if(!S.plan.done[i])behind++;
  const y=new Date().getFullYear(),jan=new Date(y+1,0,1),near=diff(new Date(),jan)<=45;
  const lead=!S.plan.start?'':cur<1?`<div class="notice"><p>Your year starts ${nice(fromIso(S.plan.start),{weekday:'long',month:'long',day:'numeric'})}. Here is a look at day ${n}.</p></div>`:behind&&!asked?`<div class="notice"><p>${behind} earlier ${behind==1?'day is':'days are'} still open. You can leave ${behind==1?'it':'them'}, or move the plan so you pick up where you stopped.</p><div class="row"><button data-a="slide">Move my plan to today</button></div></div>`:'';
  const mem=dueList(),olds=Object.values(S.notes).filter(x=>Date.now()-x.at>7*864e5).sort((a,b)=>a.at-b.at),old=olds.length&&olds[diff(new Date(2026,0,1),new Date())%olds.length];
  view.innerHTML=`<section class="hero ${d.k}"><svg viewBox="0 0 800 500" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${SCENE[d.k]}</svg><div class="in">
  <p>${S.plan.start?nice(dateOf(n),{weekday:'long',month:'long',day:'numeric'})+'<br>':''}Day ${n} of 365 · ${KINDS[d.k]}</p><h1>${esc(d.t)}</h1><p>${span(d.all)}, about ${mins(d.all)} min</p>
  <div class="row"><a class="btn" href="${hashOf(...go)}">${got&&!done?'Continue with':'Read'} ${label(...go)}</a>${S.plan.start?`<button class="alt" data-a="tick" data-n="${n}" aria-pressed="${!!done}">${done?'Finished. Undo?':'Mark finished'}</button>`:`<button class="alt" data-a="begin">Start today</button>${near?'<button class="alt" data-a="jan">Start January 1</button>':''}`}</div></div></section>
  <div class="wrap wide cols"><div class="stackv" style="align-content:start;gap:30px">${lead}
  ${d.all.length>1?`<section class="stackv"><h2>${asked&&n!=cur?'Reading for day '+n:"Today's reading"}</h2><ul class="days ${d.k}">${d.all.map(x=>chapRow(x,rs)).join('')}</ul></section>`:''}
  ${canSync()&&!me&&!LS.get('signedIn')&&!LS.get('hidesign')&&Object.keys(T).length>1?`<div class="notice"><b>Your notes are only on this device</b><p>Sign in with Google to keep them safe and see them on your other devices.</p><div class="row"><button class="main" data-a="settings">Sign in</button><button data-a="hidesign">Not now</button></div></div>`:''}
  <section class="stackv"><h2>Something to think about</h2><p class="ask">${esc(ASK[d.k][Math.floor((n-1)/7)%ASK[d.k].length])}</p><div class="row"><button class="main" data-a="reflect" data-n="${n}">Write about it</button></div></section>
  ${mem.length?`<section class="stackv"><h2>Say it from memory</h2><p>${mem.slice(0,3).map(n=>refOf(n.b,n.c,n.vs)).join(', ')}${mem.length>3?` and ${mem.length-3} more`:''} ${mem.length==1?'is':'are'} ready to practice.</p><div class="row"><button data-a="session">Start practice</button></div></section>`:verses().length?'':`<section class="stackv"><h2>Learn a verse by heart</h2><p>A few minutes a day is enough, and the app remembers when to bring each verse back.</p><div class="row"><a class="btn" href="#memory">Choose a verse</a></div></section>`}</div>
  <section class="stackv" style="align-content:start"><h2>This week, in any order</h2><ul class="days">${Array.from({length:Math.min(7,366-wk)},(_,i)=>dayRow(wk+i)).join('')}</ul><div class="notice"><b>This week's challenge</b><p>${esc(WEEKLY[Math.floor((n-1)/7)%WEEKLY.length])}</p></div>${old?`<h2 style="margin-top:16px">From your notes</h2>${noteCard(old)}`:''}</section></div>`;
}
const lastRead=()=>LS.get('last',[42,1]);
const hlSet=(b,c)=>new Set(S.hl[b+'.'+c]||[]),notedSet=(b,c)=>new Set(Object.values(S.notes).filter(n=>n.b===b&&n.c===c).flatMap(n=>n.vs||[]));
function read(b,c,keep){
  LS.set('last',[b,c]);const prev=c>1?[b,c-1]:b?[b-1,chapters(b-1)]:null,next=c<chapters(b)?[b,c+1]:b<65?[b+1,1]:null;
  const k=b+'.'+c,n=DAYOF[k],d=P(n),rs=readSet(),isRead=rs.has(k),next1=S.plan.done[n]?null:todo(d,new Set([...rs,k]),[b,c]),at=d.all.findIndex(x=>x[0]==b&&x[1]==c)+1,main=Math.abs(n-dayNo())<8?'main':'',here=Object.values(S.notes).filter(x=>x.b===b&&x.c===c);
  const same=shown&&shown.b==b&&shown.c==c;if(!same)shown={b,c,lines:null};
  view.innerHTML=`<div class="wrap"><div class="rh">${prev?`<a class="btn" href="${hashOf(...prev)}" aria-label="Previous chapter, ${label(...prev)}">‹</a>`:'<span></span>'}<h1><button data-a="books" aria-label="Choose a chapter. Now at ${label(b,c)}">${label(b,c)} ▾</button></h1>${next?`<a class="btn" href="${hashOf(...next)}" aria-label="Next chapter, ${label(...next)}">›</a>`:'<span></span>'}</div>
  <div id="text"></div>
  <div class="foot stackv">${S.plan.start?`${d.all.length>1?`<p class="quiet">Day ${n}, chapter ${at} of ${d.all.length}</p>`:''}<div class="row">${isRead?`${next1?`<a class="btn ${main}" href="${hashOf(...next1)}">Next: ${label(...next1)}</a>`:''}<button data-a="chapter" data-r="${k}">${S.plan.done[n]?`Day ${n} is finished. Undo?`:'Marked as read. Undo?'}</button>`:`<button class="${main}" data-a="chapter" data-r="${k}" data-go="1">${next1?`Mark as read, then ${label(...next1)}`:`Finish day ${n}`}</button>`}</div>`:''}
  ${here.length?`<h2>Your notes here</h2><div>${here.sort((a,z)=>(a.vs?.[0]||0)-(z.vs?.[0]||0)).map(noteCard).join('')}</div>`:''}
  <p class="quiet small" id="src"></p></div></div>`;
  paint();
}
async function paint(){const box=$('#text'),{b,c}=shown;if(!box)return;const mine=shown,link=`<a target="_blank" rel="noopener" href="${esvLink(b,c)}">Read this chapter in the ESV</a>`;
  if(!mine.lines){box.innerHTML='<p class="quiet">Loading…</p>';let raw,ver='esv',why='';
    if(useEsv())try{raw=await chapterText(b,c)}catch(e){why=!navigator.onLine?'You are offline, so this is the Berean Bible. The ESV returns when you have a signal.':unreachable(e)?'The ESV did not answer, so this is the Berean Bible. If this keeps happening, check your ESV key in Settings.':e.message+' Until then, this is the Berean Bible.'}
    if(!raw)try{raw=await bsbChapter(b,c);ver='bsb'}catch{}
    if(shown!==mine||!$('#text'))return;
    if(!raw){mine.lines=null;$('#text').innerHTML=`<div class="stackv"><div class="notice"><p>This chapter has not been saved on this device yet and there is no signal. You can still mark verses and write notes.</p><div class="row"><button data-a="retry">Try again</button></div></div><div class="grid" role="group" aria-label="Verses">${Array.from({length:BOOKS[b][1][c-1]},(_,i)=>`<button data-v="${i+1}">${i+1}</button>`).join('')}</div></div>`;return marks()}
    mine.lines=parseText(raw);mine.ver=ver;mine.why=why}
  $('#src').innerHTML=VERS[mine.ver].src;
  const top=mine.why?`<div class="notice" style="margin-bottom:22px"><p>${esc(mine.why)}</p></div>`:IN_CLAUDE?`<p class="quiet small ver">Berean Standard Bible · ${link}</p>`:key()?`<div class="seg ver" role="group" aria-label="Bible version"><button data-a="ver" data-w="esv" aria-pressed="${mine.ver=='esv'}">ESV</button><button data-a="ver" data-w="bsb" aria-pressed="${mine.ver=='bsb'}">Berean</button></div>`:`<div class="notice" style="margin-bottom:22px"><p>This is the Berean Bible. Add your free ESV key to read the ESV here whenever you have a signal.</p><div class="row"><button data-a="settings">Add my ESV key</button></div></div>`;
  const seen=new Set();$('#text').innerHTML=top+'<div class="text">'+shown.lines.map(l=>{if(l.head)return`<h2 class="sub">${esc(l.parts[0].t)}</h2>`;const tag=l.poem?'div':'p',h=l.parts.map(p=>{if(!p.v)return esc(p.t);const f=!seen.has(p.v);seen.add(p.v);return`<span class="v" data-v="${p.v}" ${f?'role="button" tabindex="0"':''}>${p.n?`<sup>${p.v}</sup>`:''}${esc(p.t)}</span>`}).join('');
    return`<${tag} class="${l.parts.every(p=>!p.v)?'pre ':''}${l.poem?'pl ':''}${l.gap?'gap':''}" ${l.poem?`style="--l:${l.lvl}"`:''}>${h}</${tag}>`}).join('')+'</div>';marks(true)}
function marks(scroll){if(!shown)return;const h=hlSet(shown.b,shown.c),n=notedSet(shown.b,shown.c);document.querySelectorAll('#text [data-v]').forEach(e=>{const v=+e.dataset.v,s=pick.has(v);e.classList.toggle('sel',s);e.classList.toggle('hl',h.has(v));e.classList.toggle('nt',n.has(v));if(e.matches('button,[role]'))e.setAttribute('aria-pressed',s)});
  if(scroll&&pick.size)document.querySelector('#text [data-v="'+Math.min(...pick)+'"]')?.scrollIntoView({block:'center'});drawBar()}
function drawBar(){bar.hidden=!pick.size||route!='read';if(bar.hidden)return;const vs=[...pick],h=hlSet(shown.b,shown.c),all=vs.every(v=>h.has(v));
  bar.innerHTML=`<div class="row"><strong>${refOf(shown.b,shown.c,vs)}<button data-a="clear" aria-label="Clear selection">Clear</button></strong><button class="main" data-a="copy">${shown.lines?'Copy':'Quote'}</button><button data-a="note">Note</button><button data-a="save">Memorize</button><button data-a="hl">${all?'Unmark':'Highlight'}</button>${shown.lines&&navigator.share&&!IN_CLAUDE?'<button data-a="share">Share</button>':''}${shown.ver=='bsb'&&(IN_CLAUDE||!key())?'<button data-a="esvquote">Quote ESV</button>':''}<select id="qs" aria-label="Quote style">${Object.entries(STYLES).map(([k,t])=>`<option value="${k}" ${k==S.prefs.style?'selected':''}>${t.replace('@',VERS[shown.ver||'esv'].tag)}</option>`).join('')}</select></div>`}
const noteCard=n=>`<article class="note"><div class="row"><b>${n.b!=null?`<a href="${hashOf(n.b,n.c)}" data-a="jump" data-id="${n.id}">${refOf(n.b,n.c,n.vs)}</a>`:'Note'}</b><span class="quiet small">${nice(new Date(n.at),{month:'short',day:'numeric',year:'numeric'})}</span></div><p>${esc(n.text)}</p><div class="row" style="justify-content:flex-start"><button class="link" data-a="edit" data-id="${n.id}">Edit</button><button class="link" data-a="copynote" data-id="${n.id}">Copy</button><button class="link warn" data-a="del" data-id="${n.id}">Delete</button></div></article>`;
let find='';
function notes(){view.innerHTML=`<div class="wrap"><div class="rh"><h1>Notes</h1><button class="main" data-a="new">New note</button></div><input id="nf" type="search" aria-label="Search notes" placeholder="Search your notes" value="${esc(find)}"><div id="nl"></div></div>`;noteList()}
function noteList(){const q=find.toLowerCase(),all=Object.values(S.notes),l=all.filter(n=>!q||(n.text+' '+(n.b!=null?refOf(n.b,n.c,n.vs):'')).toLowerCase().includes(q)).sort((a,b)=>b.at-a.at);
  const H=Object.entries(S.hl).filter(([,v])=>v.length);
  const tags={};all.forEach(n=>new Set(n.text.toLowerCase().match(/#[\p{L}\d_]+/gu)||[]).forEach(t=>tags[t]=(tags[t]||0)+1));
  $('#nl').innerHTML=(Object.keys(tags).length?`<div class="chips" style="padding-top:12px">${Object.entries(tags).sort((a,b)=>b[1]-a[1]).map(([t,k])=>`<button data-a="tag" data-g="${esc(t)}" aria-pressed="${q==t}">${esc(t)} ${k}</button>`).join('')}</div>`:'')+(l.map(noteCard).join('')||`<p class="quiet" style="padding:28px 0">${all.length?'No notes match that.':'Nothing here yet. Select a verse and tap Note, or start with New note.'}</p>`)+(H.length&&!q?`<section class="stackv" style="padding-top:28px"><h2>Highlights</h2><div class="chips">${H.map(([k,v])=>{const[b,c]=k.split('.').map(Number);return`<a class="btn" href="${hashOf(b,c)}">${refOf(b,c,v)}</a>`}).join('')}</div></section>`:'')}
function plan(){const rs=readSet(),n=doneCount(),cur=dayNo(),ks=only?[only]:null,list=PLAN.map((_,i)=>i+1).filter(i=>!ks||PLAN[i-1][0]==only),from=only?0:Math.max(0,Math.floor((Math.max(1,Math.min(365,cur||1))-1)/7)*7),chunk=only?list:list.slice(from,from+28);
  view.innerHTML=`<div class="wrap wide stackv" style="gap:24px"><div class="rh" style="margin:0"><h1>${n?n+' of 365 days finished':'Your year'}</h1></div>
  <div class="yr" aria-label="All 365 days">${PLAN.map((p,i)=>`<a href="#day-${i+1}" class="${p[0]} ${S.plan.done[i+1]?'d':''} ${i+1==cur?'n':''}" aria-label="Day ${i+1}, ${esc(p[3])}" title="Day ${i+1}: ${esc(p[3])}"></a>`).join('')}</div>
  <div class="key">${Object.entries(KINDS).map(([k,t])=>`<span class="${k}">${t}</span>`).join('')}</div>
  <p class="quiet">Every day is a different kind of reading from the day before. The chapters add up to the whole Bible by day 365.</p>
  <section class="stackv"><h2>Your bookshelf</h2><p class="quiet">${rs.size?`${rs.size} of 1,189 chapters read. Each book fills up as you go.`:'Each book fills with color as you read it. Tap one to open it.'}</p>${shelf(0,39,rs)}${shelf(39,66,rs)}</section>
  <h2>The readings</h2><label>Show<select id="pk"><option value="">The next four weeks</option>${Object.entries(KINDS).map(([k,t])=>`<option value="${k}" ${k==only?'selected':''}>All of: ${t}</option>`).join('')}</select></label>
  <ul class="days">${chunk.map(dayRow).join('')}</ul></div>`}

/* ---------- dialogs ---------- */
function openDlg(h){if(!h.includes('data-a="mode"'))dlg.className='';dlg.innerHTML=h;if(!dlg.open)dlg.showModal()}
let draft=null;
function editNote(n){draft={...n};LS.set('draft',draft);openDlg(`<form id="nform"><h2>${n.b!=null?refOf(n.b,n.c,n.vs):'New note'}</h2>${n.ask?`<p class="quiet">${esc(n.ask)}</p>`:''}<textarea id="nt" rows="9" aria-label="Your note" placeholder="Write what you noticed. Add a tag like #prayer to find it later.">${esc(n.text||'')}</textarea>${n.b!=null&&n.vs?.length&&shown?.lines&&shown.b==n.b&&shown.c==n.c?'<div class="row"><button type="button" data-a="insert">Add the verse text</button></div>':''}<div class="row"><button class="main" type="submit">Save note</button><button type="button" data-a="cancel">Cancel</button></div></form>`);const t=$('#nt');t.focus();t.setSelectionRange(t.value.length,t.value.length)}
function endDraft(){draft=null;LS.del('draft');if(dlg.open)dlg.close()}
function books(b){const rs=readSet();openDlg(b==null?`<h2>Choose a book</h2><div class="sect"><h3>Old Testament</h3><div class="books">${NAMES.slice(0,39).map((n,i)=>`<button data-a="book" data-b="${i}">${n}</button>`).join('')}</div></div><div class="sect"><h3>New Testament</h3><div class="books">${NAMES.slice(39).map((n,i)=>`<button data-a="book" data-b="${i+39}">${n}</button>`).join('')}</div></div>`:`<div class="rh"><h2>${NAMES[b]}</h2><button data-a="books">All books</button></div><div class="grid">${BOOKS[b][1].map((_,i)=>`<button data-a="chap" data-b="${b}" data-c="${i+1}" class="${rs.has(b+'.'+(i+1))?'sel':''}" aria-label="Chapter ${i+1}${rs.has(b+'.'+(i+1))?', read':''}">${i+1}</button>`).join('')}</div>`);dlg.scrollTop=0}
function settings(){if(canSync()&&navigator.onLine)loadFb().catch(()=>{});openDlg(`<div class="rh" style="margin:0"><h2>Settings</h2><button data-a="close">Done</button></div>
  ${canSync()?`<div class="sect" id="acct">${accountHtml()}</div>`:''}
  ${IN_CLAUDE?'':`<form class="sect" id="kform"><label>ESV key<input id="key-esv" type="password" autocomplete="off" value="${esc(key())}" placeholder="Paste your key"></label><p class="quiet small">Free for personal use from <a href="https://api.esv.org/account/create-application/" target="_blank" rel="noopener">api.esv.org</a>. It stays in this browser and is never part of a backup or your account.</p><div class="row"><button class="main">Save key</button></div></form>`}
  <div class="sect"><label>Reading text size<input id="sz" type="range" min="16" max="28" value="${+S.prefs.size||19}" style="padding:0"></label><label>Plan start date<input id="sd" type="date" value="${esc(S.plan.start||'')}"></label></div>
  <div class="sect"><h3>Offline Bible</h3><p class="quiet small" id="off">${IN_CLAUDE?'The Berean Bible is built into this app. Opening it with no signal at all needs the website version.':offText()}</p></div>
  <div class="sect"><h3>Backup</h3><p class="quiet small">${where=='account'?'Your notes are saved privately to your Claude account and follow you between devices.':where=='offline'?'Your account storage could not be reached, so changes are only being saved on this device.':canSync()?'A backup is a copy of everything as text, for your own files.':'Your notes are saved in this browser on this device. Copy a backup now and then.'}</p><div class="row"><button data-a="backup">Copy backup</button><button data-a="restore">Restore backup</button></div></div>
  <div class="sect small quiet"><p>Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. ESV Text Edition: 2025. Used by permission. All rights reserved. <a href="https://www.esv.org" target="_blank" rel="noopener">www.esv.org</a></p><p>${VERS.bsb.src} Text release 5.24 from BSB Publishing.</p><p>The reading plan, day titles and questions were written for this app.</p></div>`)}
let tt;function toast(m,undo,go){clearTimeout(tt);const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();t.textContent=''};t.append(b)}if(go){const b=document.createElement('button');b.textContent='Practice now';b.onclick=()=>{t.textContent='';go()};t.append(b)}tt=setTimeout(()=>t.textContent='',undo||go?8000:3200)}
async function search(q){route='search';drawBar();setTabs();const run=search.n=(search.n||0)+1;view.innerHTML='<p class="wrap quiet">Searching…</p>';let list,total,ver='esv',note='';
  if(useEsv()&&navigator.onLine)try{const j=await api('search',{q,'page-size':30});list=(j.results||[]).map(x=>({ref:x.reference,t:x.content}));total=+j.total_results||0}catch(e){note=unreachable(e)?'The ESV did not answer, so these are from the Berean Bible.':e.message}
  if(!list)try{ver='bsb';const all=await bsbSearch(q);total=all.length;list=all.slice(0,60).map(x=>({ref:refOf(x.b,x.c,[x.v]),t:x.t}))}catch{list=null}
  if(route!='search'||run!=search.n)return;
  if(!list){view.innerHTML='<p class="wrap">Search needs the Berean text, and it is not saved on this device yet. Connect once and try again.</p>';return}
  view.innerHTML=`<div class="wrap"><h2>${total.toLocaleString()} ${total==1?'result':'results'} for “${esc(q)}”</h2><p class="quiet">${note?esc(note):ver=='bsb'?'Searched in the Berean Bible.':''}${IN_CLAUDE||!key()?` <a target="_blank" rel="noopener" href="https://www.esv.org/search/?q=${encodeURIComponent(q)}">Search the ESV</a>`:''}</p>${total?'':'<p style="padding-top:16px">No verse has all of those words. For a passage, try something like Romans 8 or John 3:16-18.</p>'}${list.map(x=>`<article class="note"><b><a href="#read" data-a="goto" data-q="${esc(x.ref)}">${esc(x.ref)}</a></b><p>${esc(x.t)}</p></article>`).join('')}${total>list.length?`<p class="quiet" style="padding-top:16px">Showing the first ${list.length}. Add a word to narrow it down.</p>`:''}<p class="foot quiet small">${VERS[ver].src}</p></div>`}

/* ---------- routing and events ---------- */
const setTabs=()=>document.querySelectorAll('#tabs a').forEach(a=>a.dataset.t==route?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
let at='';
function render(keep){const h=location.hash.slice(1)||'today',m=h.match(/^read-(\w+)-(\d+)$/),d=h.match(/^day-(\d+)$/),moved=h!=at;at=h;
  document.documentElement.style.setProperty('--size',(+S.prefs.size||19)+'px');const y=scrollY,ae=document.activeElement?.id;
  if(m||h=='read'){route='read';let b=m?BOOKS.findIndex(x=>x[0].toLowerCase()==m[1]):-1,c=m?+m[2]:1;if(b<0||c<1||c>chapters(b))[b,c]=lastRead();if(moved&&!goKeep)pick.clear();goKeep=false;read(b,c)}
  else if(h=='notes'){route='notes';notes()}else if(h=='memory'){route='memory';memory()}else if(h=='plan'){route='plan';plan()}
  else{route='today';const n=d&&+d[1]>=1&&+d[1]<=365?+d[1]:0;today(n)}
  setTabs();drawBar();const dn=dueList().length;$('#due').textContent=dn||'';if(moved&&!keep){scrollTo(0,0)}else scrollTo(0,y);if(keep&&ae=='nf')$('#nf')?.focus()}
let goKeep=false;
function goTo(r){pick=new Set(r.vs);goKeep=true;const h=hashOf(r.b,r.c);if(location.hash==h){goKeep=false;render()}else location.hash=h}
addEventListener('hashchange',()=>{if(dlg.open&&!draft)dlg.close();render()});
$('#go').onsubmit=e=>{e.preventDefault();const q=$('#ref').value.trim();if(!q)return;const r=parseRef(q);$('#ref').blur();r?goTo(r):search(q)};
$('#gear').onclick=settings;
function toggleVerse(v,shift){if(shift&&pick.size){const a=[...pick].at(-1);for(let i=Math.min(a,v);i<=Math.max(a,v);i++)pick.add(i)}else pick.has(v)?pick.delete(v):pick.add(v);marks()}
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches?.('.v[role]')){e.preventDefault();toggleVerse(+e.target.dataset.v,e.shiftKey)}});
const sel=()=>[...pick].sort((a,b)=>a-b);
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const act={
  async signin(){try{const f=await loadFb();justIn=true;await f.signIn();if(dlg.open)dlg.close()}catch(e){justIn=false;const m=signMsg(e);if(m)toast(m)}},
  async signout(){const n=Object.keys(dirty).length;await fb.signOut();if(dlg.open)dlg.close();render(true);toast(n?'Signed out. Some changes had not reached your account and are still on this device.':'Signed out. Your notes are still on this device too.')},
  useaccount(){LS.set('uid',me.uid);dlg.close();justIn=true;follow()},hidesign(){LS.set('hidesign',1);render(true)},
  tick(e){const n=+e.dataset.n,to=!S.plan.done[n],had=booksDone();if(!S.plan.start)S.plan.start=iso(new Date());toggleDay(n,to);render(true);toast(to?cheer(had,`Day ${n} finished. That makes ${doneCount()}.`):`Day ${n} is open again`)},
  chapter(e){const k=e.dataset.r,n=DAYOF[k],had=booksDone(),was=S.plan.done[n];if(!S.plan.start)S.plan.start=iso(new Date());const to=toggleChapter(k),fin=S.plan.done[n]&&!was,go=e.dataset.go&&to&&!S.plan.done[n]&&todo(P(n),readSet(),k.split('.').map(Number));
    if(go)location.hash=hashOf(...go);else render(true);const m=to&&cheer(had,fin?`Day ${n} finished. That makes ${doneCount()}.`:'',fin);if(m)toast(m)},
  begin(){startPlan(new Date())},jan(){startPlan(new Date(new Date().getFullYear()+1,0,1))},slide,
  reflect(e){const d=P(+e.dataset.n);editNote({b:d.b,c:d.c,vs:[],text:'',ask:ASK[d.k][Math.floor((d.n-1)/7)%ASK[d.k].length]})},
  new(){editNote({text:''})},books(){books()},book(e){const b=+e.dataset.b;chapters(b)==1?act.chap({dataset:{b,c:1}}):books(b)},chap(e){dlg.close();location.hash=hashOf(+e.dataset.b,+e.dataset.c)},
  settings,retry(){paint()},clear(){pick.clear();marks()},close(){dlg.close()},cancel:endDraft,
  copy(){const{b,c}=shown,vs=sel();if(shown.lines)return copy(quote(b,c,vs),'Copied '+refOf(b,c,vs));pasteForm()},
  save(){const vs=sel();shown.lines?keepVerse(shown.b,shown.c,vs,verseText(vs,false),shown.ver):pasteForm(true)},
  tag(e){find=find==e.dataset.g?'':e.dataset.g;$('#nf').value=find;noteList()},
  unsave(e){const n=S.saved[e.dataset.id];delete S.saved[n.id];save('saved',n.id);render(true);toast('Verse removed',()=>{S.saved[n.id]=n;save('saved',n.id);render(true)})},
  copysaved(e){const n=S.saved[e.dataset.id];copy(quote(n.b,n.c,n.vs,n.text,n.ver||'esv'),'Copied '+refOf(n.b,n.c,n.vs))},
  practice(e){begin([e.dataset.id])},session(){begin(dueList().map(n=>n.id))},mode(e){load(e.dataset.m)},again(){load(game.mode)},
  harder(){game.lvl=Math.min(3,game.lvl+1);game.peek.clear();practice()},easier(){game.lvl=Math.max(0,game.lvl-1);game.peek.clear();practice()},peek(e){game.peek.add(+e.dataset.i);practice()},
  place(e){const i=+e.dataset.i;if(game.bank[i]==game.parts[game.done.length]){game.done.push(game.bank[i]);game.bank[i]=null;practice()}else{game.slips++;e.classList.add('no')}},
  hint(){game.miss.add(game.i);game.i++;skip();if(over())practice();else{drawWords();$('#li').focus()}},
  knew(){grade(true)},notyet(){grade(false)},
  async pick(e){const q=parseRef(e.dataset.q),ref=refOf(q.b,q.c,q.vs),old=verses().find(n=>refOf(n.b,n.c,n.vs)==ref);if(old)return begin([old.id]);
    pick=new Set(q.vs);shown={b:q.b,c:q.c,lines:null};if(S.prefs.ver=='bsb')return act.usebsb();if(!useEsv())return pasteForm(true);
    toast('Getting '+ref);try{shown={b:q.b,c:q.c,ver:'esv',lines:parseText(await chapterText(q.b,q.c))};keepVerse(q.b,q.c,q.vs,verseText(q.vs,false),'esv')}catch(x){toast(unreachable(x)?'The ESV cannot be reached right now.':x.message);pasteForm(true)}},
  async usebsb(){const{b,c}=shown,vs=sel();try{shown={b,c,ver:'bsb',lines:parseText(await bsbChapter(b,c))};if(dlg.open)dlg.close();keepVerse(b,c,vs,verseText(vs,false),'bsb')}catch{toast('The Berean text did not load. Try again when you have a signal.')}},
  esvquote(){pasteForm()},ver(e){S.prefs.ver=e.dataset.w;save('prefs');shown.lines=null;pick.clear();paint();drawBar()},
  spine(e){books(+e.dataset.b)},
  share(){navigator.share({text:quote(shown.b,shown.c,sel())}).catch(()=>{})},
  note(){editNote({b:shown.b,c:shown.c,vs:sel(),text:''})},
  hl(){const k=shown.b+'.'+shown.c,h=hlSet(shown.b,shown.c),vs=sel(),all=vs.every(v=>h.has(v));vs.forEach(v=>all?h.delete(v):h.add(v));if(h.size)S.hl[k]=[...h].sort((a,b)=>a-b);else delete S.hl[k];save('hl');pick.clear();marks()},
  insert(){const t=$('#nt'),q=quote(draft.b,draft.c,draft.vs);t.value=t.value.trim()?t.value.trimEnd()+'\n\n'+q+'\n':q+'\n\n';t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()},
  edit(e){editNote(S.notes[e.dataset.id])},copynote(e){const n=S.notes[e.dataset.id];copy((n.b!=null?refOf(n.b,n.c,n.vs)+'\n':'')+n.text,'Note copied')},
  del(e){const n=S.notes[e.dataset.id];delete S.notes[n.id];save('notes',n.id);render(true);toast('Note deleted',()=>{S.notes[n.id]=n;save('notes',n.id);render(true)})},
  jump(e,ev){const n=S.notes[e.dataset.id];ev.preventDefault();goTo({b:n.b,c:n.c,vs:n.vs||[]})},goto(e,ev){ev.preventDefault();const r=parseRef(e.dataset.q);if(r)goTo(r)},
  backup(){dlg.close();copy(JSON.stringify({app:'esvbible',v:1,notes:S.notes,saved:S.saved,plan:S.plan,hl:S.hl,prefs:S.prefs}),'Backup copied. Paste it somewhere safe.')},
  restore(){openDlg('<form id="rform"><h2>Restore a backup</h2><p class="quiet">Notes in the backup are added to what you have. Your plan and highlights are combined.</p><textarea id="rt" rows="6" aria-label="Backup text" placeholder="Paste your backup"></textarea><div class="row"><button class="main">Restore</button><button type="button" data-a="close">Cancel</button></div></form>')}};
document.addEventListener('click',e=>{const same=e.target.closest('a[href^="#"]:not([data-a])');if(same&&same.getAttribute('href')==location.hash){e.preventDefault();at='';render();return}
  const a=e.target.closest('[data-a]');if(a)return act[a.dataset.a]?.(a,e);const v=e.target.closest('#text [data-v]');if(v&&!String(getSelection()).trim())toggleVerse(+v.dataset.v,e.shiftKey);if(e.target==dlg&&!draft)dlg.close()});
document.addEventListener('input',e=>{const i=e.target.id;if(i=='nf'){find=e.target.value;noteList()}if(i=='nt'&&draft){draft.text=e.target.value;LS.set('draft',draft)}if(i=='li'){const v=e.target.value;e.target.value='';for(const c of v)if(game)typed(c)}if(i=='sz')document.documentElement.style.setProperty('--size',e.target.value+'px')});
document.addEventListener('change',e=>{const{id,value}=e.target;if(id=='qs'){S.prefs.style=value;save('prefs')}if(id=='sz'){S.prefs.size=+value;save('prefs')}if(id=='sd'&&value){S.plan.start=value;save('plan');render(true)}if(id=='pk'){only=value||null;plan()}});
document.addEventListener('submit',e=>{const f=e.target.id;if(f=='go')return;e.preventDefault();
  if(f=='nform'){const t=$('#nt').value.trim();if(!t){$('#nt').focus();return}const{ask,...n}=draft;n.text=t;n.id??=newId();n.at??=Date.now();S.notes[n.id]=n;save('notes',n.id);endDraft();pick.clear();render(true);toast('Note saved')}
  if(f=='kform'){const k=$('#key-esv').value.trim();k?LS.set('key',k):LS.del('key');dlg.close();shown=null;render(true);toast(k?'Key saved on this device':'Key removed')}
  if(f=='qform'){const vs=sel(),t=tidy($('#qt').value,vs);if(!t)return;dlg.close();if(e.submitter?.value=='save')keepVerse(shown.b,shown.c,vs,t,'esv');else copy(quote(shown.b,shown.c,vs,t,'esv'),'Copied '+refOf(shown.b,shown.c,vs))}
  if(f=='rform'){let j;try{j=JSON.parse($('#rt').value);if(j.app!='esvbible')throw 0}catch{return toast('That does not look like a backup from this app.')}
    for(const[id,n]of Object.entries(j.notes||{}))if(/^\w+$/.test(id)&&typeof n?.text=='string'){const ok=n.b==null||(BOOKS[n.b]&&BOOKS[n.b][1][n.c-1]);if(ok){S.notes[id]={id,text:n.text,at:+n.at||Date.now(),...(n.b!=null?{b:+n.b,c:+n.c,vs:(n.vs||[]).map(Number)}:{})};save('notes',id)}}
    for(const[id,n]of Object.entries(j.saved||{}))if(/^\w+$/.test(id)&&typeof n?.text=='string'&&BOOKS[n.b]?.[1][n.c-1]&&Array.isArray(n.vs)&&n.vs.length){S.saved[id]={id,b:+n.b,c:+n.c,vs:n.vs.map(Number),text:n.text,ver:n.ver=='bsb'?'bsb':'esv',at:+n.at||Date.now(),n:+n.n||0,last:+n.last||0,box:Math.max(0,Math.min(7,+n.box||0)),...(/^\d{4}-\d\d-\d\d$/.test(n.due)?{due:n.due}:{})};save('saved',id)}
    const b=j.plan||{};if(/^\d{4}-\d\d-\d\d$/.test(b.start))S.plan.start??=b.start;for(const k of['done','extra'])for(const x in b[k]||{})if(/^[\d.]+$/.test(x))S.plan[k][x]??=k=='done'?String(b[k][x]):1;save('plan');
    for(const[k,v]of Object.entries(j.hl||{})){const[x,y]=k.split('.').map(Number);if(BOOKS[x]?.[1][y-1])S.hl[k]=[...new Set([...(S.hl[k]||[]),...v.map(Number)])].sort((p,q)=>p-q)}save('hl');dlg.close();render();toast('Backup restored')}});
dlg.addEventListener('close',()=>{if(stale){stale=false;render(true)}});
dlg.addEventListener('cancel',e=>{if(draft){e.preventDefault();if(!$('#nt').value.trim())endDraft()}});
let shownDay=iso(new Date());addEventListener('visibilitychange',()=>{if(!document.hidden&&iso(new Date())!=shownDay){shownDay=iso(new Date());if(!dlg.open)render(true)}});
if(!IN_CLAUDE&&/^https?:/.test(location.protocol)){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
boot().then(()=>{render();setTimeout(saveOffline,1500);const d=LS.get('draft');if(d&&(d.text||'').trim())editNote(d);if(where=='offline')toast('Your saved notes could not be loaded. Reload to try again.')});
}
