/* Network first: online handhelds always get the newest files; offline ones use the saved copy. */
const C="console-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin) return;
  e.respondWith(fetch(r,{cache:"no-store"}).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}
    return res;
  }).catch(()=>caches.match(r)));
});
