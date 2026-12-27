'use strict';

const APP_VERSION='1.0.6';

self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.mode!=='navigate'&&new URL(request.url).pathname!==new URL('version.json',self.registration.scope).pathname)return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  if(request.mode==='navigate'){
    const index=new URL('index.html',self.registration.scope);
    if(url.pathname!==new URL(self.registration.scope).pathname&&url.pathname!==index.pathname)return;
  }
  event.respondWith(fetch(request,{cache:'no-store'}));
});
