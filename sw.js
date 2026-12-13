const CACHE="academy-studio-42b27d65cd27b4", URLS=["./","index.html","manifest.json","icon.svg","touch.png","assets/Canvas-B8cZtRaR.js","assets/Canvas-Cbf9p7jY.css","assets/crew-CcZF6XTe.js","assets/index-BiX0U5iz.js","assets/index-D1esIAFM.css","assets/menu-9-GIFCUp.webp","assets/stage-D7OuDzCa.js","assets/studio-8eLf40DR.webp","assets/world-1YcASbH6.js"];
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
