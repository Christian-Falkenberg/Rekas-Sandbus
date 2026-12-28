// Offline-Modus: online immer die neue Version, ohne Netz die zuletzt geladene.
const C='rekas-sandbus-v2',BASE=['./','index.html','bilder.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rekas-sandbus-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
  const store=a=>{if(a.ok||a.type==='opaque'){const k=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return a};
  const old=()=>caches.match(r,{ignoreSearch:u.origin===location.origin});
  if(font){e.respondWith(old().then(a=>a||fetch(r).then(store)));return}
  const net=fetch(r,{cache:'no-cache'}).then(store);net.catch(()=>{});
  const slow=new Promise(f=>setTimeout(f,3000)).then(old).then(a=>a||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>old().then(a=>a||Response.error())));
});
