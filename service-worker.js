/* 教材やアプリを更新したら、VERSION の数字を1つ上げてください */
const VERSION='v10';
const PREFIX='bobo-traveling-';
const CACHE=PREFIX+VERSION;
const CORE=['./','./index.html','./curriculum.json','./phrasebook.json','./speaking.json','./manifest.webmanifest'];
const EXTRA=['./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
  await Promise.all(EXTRA.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(req,{ignoreSearch:true});
    if(hit)return hit;
    try{
      const res=await fetch(req);
      if(res.ok&&res.status===200)e.waitUntil(c.put(req,res.clone()));
      return res;
    }catch(err){
      if(req.mode==='navigate')return (await c.match('./index.html'))||Response.error();
      return Response.error();
    }
  })());
});
