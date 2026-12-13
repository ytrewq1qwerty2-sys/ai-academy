const CACHE="academy-studio-30762d418661ed", URLS=["./","index.html","manifest.json","icon.svg","touch.png","assets/BufferGeometryUtils-CQ26NC1b.js","assets/Canvas-COFzQKzR.js","assets/Canvas-Cbf9p7jY.css","assets/Empire-BhDm_4Jk.css","assets/Empire-CZ0gk5e4.js","assets/crew-FSVVwQWE.js","assets/index-D1esIAFM.css","assets/index-Dpb3y1Jf.js","assets/menu-9-GIFCUp.webp","assets/stage-CmObmZQI.js","assets/studio-8eLf40DR.webp","assets/world-BUv6k_sS.js","assets/zap-SQZJ-G93.js"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(URLS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key!==CACHE&&key.startsWith('academy-studio-'))await caches.delete(key)
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE)
   return await cache.match(req,{ignoreSearch:true})||fetch(req)
 })())
})
