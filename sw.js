const key='yunshop-static-v3'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./index.html','./app.webmanifest','./town.webp','./items.webp','./banner.webp','./goods0.webp','./goods1.webp','./goods2.webp','./goods3.webp'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!['./','./index.html','./app.webmanifest','./town.webp','./items.webp','./banner.webp','./goods0.webp','./goods1.webp','./goods2.webp','./goods3.webp'].some(path=>new URL(path,self.registration.scope).href===u.href))return
 e.respondWith((async()=>{const c=await caches.open(key);try{const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}catch{return await c.match(e.request)||Response.error()}})())
}