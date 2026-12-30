// Turns the publisher's USFM release into bsb/<book>.json, one plain-text string per chapter.
// Usage: node build-bsb.cjs <usfm folder> <output folder>
// Layout matches the ESV API's plain text: "[n]" before each verse, indents for poetry, "# " for headings.
const fs=require('fs'),path=require('path');const [src,out]=process.argv.slice(2);
const V=JSON.parse(fs.readFileSync(__dirname+'/verses.json'));
const ids='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const clean=s=>s.replace(/\\f .*?\\f\*/g,'').replace(/\\x .*?\\x\*/g,'').replace(/\\ref (.*?)\|.*?\\ref\*/g,'$1').replace(/\\\+?(add|wj|nd|qs|it|sc|tl)\*?/g,m=>m.endsWith('*')?'':'\u0001').replace(/\u0001 ?/g,'').replace(/\s+/g,' ').replace(/ ([,.;:?!])(?!\.)/g,'$1').trim();
fs.mkdirSync(out,{recursive:true});let total=0,left=new Set(),odd=[];
ids.forEach((id,b)=>{const ch=[];let L=null,seen=false,verses=0;const stat=[];
  const put=(ind,t)=>{if(t)L.push(' '.repeat(ind)+t)},gap=()=>{if(L.length&&L.at(-1)!=='')L.push('')};
  for(const row of fs.readFileSync(path.join(src,id+'.usfm'),'utf8').split(/\r?\n/)){
    const m=row.match(/^\\([a-z]+\d*)\s*(.*)$/);if(!m){if(row.trim())odd.push(id+': '+row.slice(0,60));continue}
    const[,k,rest]=m;
    if(k=='c'){L=[];ch.push(L);seen=false;stat.push([]);continue}if(!L)continue;
    let t=clean(rest);for(const x of t.matchAll(/\\v (\d+\S*)/g)){if(!/^\d+$/.test(x[1]))odd.push(id+' verse '+x[1]);stat.at(-1).push(+x[1]);verses++}
    let title='';if(k=='d'&&!seen){const n=t.match(/^\\v 1\s*/);title=n?t.slice(n[0].length):t;gap();put(0,title);gap();if(n){L.pend=true}continue}
    if(/\\v \d/.test(t))seen=true;
    t=t.replace(/\\v (\d+) ?/g,'[$1] ');
    if(L.pend&&t&&!/^(b|r|s\d|ms|mr|qa)$/.test(k)){if(!t.startsWith('[1]'))t='[1] '+t;L.pend=false;seen=true}
    if(k=='qa'&&/^# [\u0590-\u05ff]+$/.test(L.at(-2)||'')){L[L.length-2]+=' '+t[0]+t.slice(1).toLowerCase()}
    else if(k=='s1'||k=='s2'||k=='ms'||k=='qa'){gap();put(0,'# '+t);gap()}
    else if(k=='r'||k=='mr'||k=='lf'&&!t){}
    else if(k=='b')gap();
    else if(k=='p'||k=='m'||k=='pmo'||k=='lf'){gap();put(2,t);gap()}
    else if(k=='q1'||k=='li1'||k=='pc'||k=='d')put(4,t);
    else if(k=='q2'||k=='li2'||k=='qr')put(8,t);
    else odd.push(id+' marker '+k)}
  if(ch.length!=V[b][1].length)throw id+' chapters '+ch.length;
  stat.forEach((s,i)=>{const w=V[b][1][i],miss=[];for(let v=1;v<=w;v++)if(!s.includes(v))miss.push(v);const extra=s.filter(v=>v>w);if(miss.length||extra.length||new Set(s).size!=s.length)odd.push(`${id} ${i+1}: missing ${miss} extra ${extra}`)});
  const txt=ch.map(l=>l.join('\n').trim().replace(/^(?=\[)/,'  ')+'\n');txt.join('').replace(/\\[a-z+]+\d*/g,x=>left.add(x));total+=verses;
  fs.writeFileSync(path.join(out,b+'.json'),'[\n'+txt.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n')});
console.log('verses',total,'leftover markers',[...left],'\n'+odd.join('\n'));
