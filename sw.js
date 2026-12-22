// Keeps the page usable without internet: tries the network first, then the saved copy.
const C="little-coder-1";
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.json","icon.png"])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const mine=u.href.startsWith(self.registration.scope),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=="GET"||!(mine||font))return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:mine});
    if(font&&old)return old;
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r});
    if(!old)return net;
    net.catch(()=>{});
    return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),3000))]);
  })());
});
