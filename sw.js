const CACHE='hades-v0.4.5';
const FILES=['./','./index.html','./app.js','./app.js?v=0.4.5','./scene.js','./manifest.json','./icon.svg','./updates.js','./local-worker.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('message',e=>{if(e.data?.type==='HADES_ACTIVATE')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hades-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.includes('/api/'))return;
const local=u.origin===self.location.origin&&u.pathname.startsWith(new URL(self.registration.scope).pathname);const cdn=u.origin==='https://esm.sh';if(!local&&!cdn)return;
e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(e.request,{ignoreSearch:local&&e.request.mode==='navigate'});if(cached)return cached;try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}catch(err){if(local&&e.request.mode==='navigate'){const page=await c.match('./index.html');if(page)return page}throw err}})());
});