// Guarda la app para abrirla sin internet. Los datos del tiempo y los ríos nunca pasan por acá.
const C='kururu-18',F=['./','inundacion.json','manifest.webmanifest','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kururu-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request.mode==='navigate'?'./':e.request,x))}return r}).catch(async()=>await caches.match(e.request.mode==='navigate'?'./':e.request)||Response.error()))});
