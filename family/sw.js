/* Keeps the app itself on the iPad so it opens without internet. Family data is not kept here. */
const C='family-app-v5',FILES=['./','index.html','style.css','figtree.woff2','model.js','icons.js','demo.js','sounds.js','app.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','../shared/family.js','../shared/supabase-2.45.4.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('family-app-')&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,cp)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
