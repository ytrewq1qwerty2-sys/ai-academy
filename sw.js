const CACHE="academy-studio-a10b4cca5fe385", URLS=["./","index.html","manifest.json","icon.svg","touch.png","assets/Canvas-2odqqGmm.js","assets/Canvas-VTg3uQ0-.css","assets/index-CgH2osL_.css","assets/index-vDWTuu0t.js","assets/menu-9-GIFCUp.webp","assets/studio-8eLf40DR.webp"];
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
