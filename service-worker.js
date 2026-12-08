const CACHE='mi-dinero-v37';
const ASSETS=['./','index.html','styles.css','styles.css?v=37','app.js','app.js?v=37','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS);await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('mi-dinero-')&&key!==CACHE).map(key=>caches.delete(key)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin) return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const fresh=await fetch(event.request,{cache:'no-store'});
      if(fresh&&fresh.ok) cache.put(event.request,fresh.clone());
      return fresh;
    }catch(error){
      const cached=await cache.match(event.request)||await cache.match(url.pathname.split('/').pop()||'index.html')||await cache.match('index.html');
      if(cached) return cached;
      throw error;
    }
  })());
});
