const CACHE="academy-studio-fb272bcae60326", URLS=["./","index.html","manifest.json","icon.svg","touch.png","assets/BufferGeometryUtils-CuneP6O5.js","assets/Canvas-BSsO4ZLb.js","assets/Canvas-Cbf9p7jY.css","assets/Empire-BNMWnkCC.css","assets/Empire-C8N7KqUZ.js","assets/crew-Dhil_qr4.js","assets/index-BC6WsIDE.js","assets/index-D1esIAFM.css","assets/menu-9-GIFCUp.webp","assets/stage-BtRsOmW3.js","assets/studio-8eLf40DR.webp","assets/world-CSIWoam-.js","assets/zap-S9erDPUZ.js"];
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
