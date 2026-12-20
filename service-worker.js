const CACHE_NAME='orynqia-shell-v1';
const SHELL=['/','/index.html','/offline.html','/auth.html','/dashboard.html','/cbt.html','/question-bank.html','/practice-history.html','/textbooks.html','/manifest.webmanifest','/favicon.svg','/orynqia-logo.svg','/pwa-icon-192.svg','/pwa-icon-512.svg'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.allSettled(SHELL.map(url=>cache.add(url)));await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('orynqia-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin){
  if(url.hostname==='cdn.jsdelivr.net'){
   event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);const hit=await cache.match(req);try{const fresh=await fetch(req);if(fresh.ok)cache.put(req,fresh.clone());return fresh;}catch(e){if(hit)return hit;throw e;}})());
  }
  return;
 }
 if(req.mode==='navigate'){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);try{const fresh=await fetch(req);if(fresh.ok)cache.put(req,fresh.clone());return fresh;}catch(e){return (await cache.match(req))||(await cache.match(url.pathname))||(await cache.match('/offline.html'));}})());
  return;
 }
 if(['style','script','image','font'].includes(req.destination)||url.pathname.endsWith('.webmanifest')){
  event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);const hit=await cache.match(req);if(hit)return hit;const fresh=await fetch(req);if(fresh.ok)cache.put(req,fresh.clone());return fresh;})());
 }
});