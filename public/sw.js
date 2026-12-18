const C="turni-v8";
const F=["./","index.html","style.css","app.js","manifest.webmanifest","icon-v3-180.png","icon-v3-192.png","icon-v3-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Risponde subito dalla cache e intanto aggiorna in background: la versione nuova compare alla riapertura successiva.
self.addEventListener("fetch",e=>{
 const r=e.request;
 const u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/api/"))return;
 e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{
  const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>m);
  return m||f})))});
