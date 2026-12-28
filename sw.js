'use strict';

const APP_VERSION='1.0.9';
const CACHE_NAME=`hlebny-uchet-app-${APP_VERSION}-v2`;
const appUrl=file=>new URL(file,self.registration.scope);

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(async cache=>{
    await Promise.allSettled([appUrl('index.html'),appUrl('version.json')].map(async url=>{
      const response=await fetch(url.href,{cache:'no-store'});
      if(response.ok)await cache.put(url.href,response);
    }));
    await self.skipWaiting();
  }));
});
self.addEventListener('activate',event=>{
  event.waitUntil(Promise.all([
    caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('hlebny-uchet-app-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url),index=appUrl('index.html'),version=appUrl('version.json'),scope=appUrl('');
  if(request.method!=='GET')return;
  if(url.origin!==self.location.origin)return;
  const navigation=request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===index.pathname);
  if(!navigation&&url.pathname!==version.pathname)return;
  const key=navigation?index:version;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try{
      const response=await fetch(request,{cache:'no-store'});
      if(response.ok)await cache.put(key.href,response.clone());
      else if(response.status>=500){const cached=await cache.match(key.href);if(cached)return cached}
      return response;
    }catch(error){
      const cached=await cache.match(key.href);
      if(cached)return cached;
      throw error;
    }
  })());
});
