const CACHE="academy-studio-2d92b33f2a47e0", URLS=["./","index.html","manifest.json","icon.svg","touch.png","assets/BufferGeometryUtils-6jIv_wcz.js","assets/Canvas-Cbf9p7jY.css","assets/Canvas-Chhsckof.js","assets/Empire-BP9n5xqr.js","assets/Empire-DwS-Gkqz.css","assets/crew-CAq-M0Br.js","assets/index-Cxu5WngW.js","assets/index-D1esIAFM.css","assets/menu-9-GIFCUp.webp","assets/stage-3xpAYUMj.js","assets/studio-8eLf40DR.webp","assets/world-BPYs33dG.js","assets/zap-ve9EodV4.js"];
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
