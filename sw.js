const CACHE='jrecord-pwa-v6.1';
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){if(key.startsWith('jrecord-pwa-')&&key!==CACHE)await caches.delete(key);}
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 if(event.request.mode==='navigate'){
  event.respondWith((async()=>{
   const c=await caches.open(CACHE);
   try{const r=await fetch(event.request,{cache:'no-cache'});if(r.ok){await c.put('./index.html',r.clone());return r;}return (await c.match('./index.html'))||r;}
   catch{return (await c.match('./index.html'))||Response.error();}
  })());return;
 }
 event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(event.request))||fetch(event.request);})());
});
