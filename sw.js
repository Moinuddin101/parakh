// Hamesha pehle internet se naya version; internet na ho to aakhri saved page.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode!='navigate')return;
 e.respondWith((async()=>{const c=await caches.open('parakh');try{const r=await fetch(e.request.url,{cache:'no-cache'});if(r.ok)await c.put('page',r.clone());return r}catch(x){return(await c.match('page'))||Response.error()}})())});
