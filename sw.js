// Keeps the app and the public-domain Berean text available offline. ESV requests are never stored here.
const C='esvbible-5',TEXT='bsbtext-1',FILES=['./','index.html','app.css','app.js','plan.js','firebase-config.js','fb.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('esvbible-')&&x!=C||x.startsWith('bsbtext-')&&x!=TEXT).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  if(u.pathname.includes('/bsb/')){e.respondWith(caches.open(TEXT).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
