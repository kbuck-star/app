/* Keeps the app itself on the phone so it opens without internet. */
const C='me-app-v1',FILES=['./','index.html','style.css','journey.js','land.js','app.js','legs/01.json','manifest.json','icon-180.png','icon-192.png','icon-512.png','../family/model.js','../family/figtree.woff2','../shared/family.js','../shared/supabase-2.45.4.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('me-app-')&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
