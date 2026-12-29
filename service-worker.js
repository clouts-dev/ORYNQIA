/* ORYNQIA offline application shell.
 * Bump the cache version whenever the shell or offline behavior changes.
 * Network-first navigation and assets keep deployed fixes from getting stuck
 * behind an old cache; cached copies remain available when the device is offline.
 */
const CACHE_NAME='orynqia-shell-v28';
const SHELL=[
 '/',
 '/index.html',
 '/offline.html',

 '/learn.html',
 '/tutor-dashboard.html',
 '/live-room.html',
 '/pricing.html',
 '/courier-dashboard.html',
 '/services/shop.html',
 '/opportunities.html',
 '/delivery-tracking.html',
 '/circles.html',
 '/games.html',
 '/live-classes.html',
 '/opportunities.html',
 '/rewards.html',
 '/cbt.html',
 '/question-bank.html',
 '/practice-history.html',
 '/student-tools.html',
 '/textbooks.html',
 '/manifest.webmanifest',
 '/assets/orynqia-brand-system.css',
 '/favicon.svg',
 '/orynqia-logo.svg',
 '/pwa-icon-192.svg',
 '/pwa-icon-512.svg'
];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await Promise.allSettled(SHELL.map(async path=>{
   try{
    const response=await fetch(path,{cache:'reload'});
    if(response.ok)await cache.put(path,response);
   }catch(error){/* Keep installation available on unreliable connections. */}
  }));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('orynqia-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

async function networkFirst(request,cacheKey){
 const cache=await caches.open(CACHE_NAME);
 try{
  const response=await fetch(request);
  if(response&&response.ok)await cache.put(cacheKey||request,response.clone());
  return response;
 }catch(error){
  const cached=await cache.match(cacheKey||request);
  if(cached)return cached;
  throw error;
 }
}

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);

 // Never cache authenticated Supabase/API responses or cross-origin user data.
 if(url.origin!==self.location.origin){
  if(url.hostname==='cdn.jsdelivr.net'){
   event.respondWith(networkFirst(request));
  }
  return;
 }

 // Never cache authenticated, transactional, or query-specific navigations.
 // These pages may render account, payment, profile, or membership information.
 if(request.mode==='navigate'){
  const privatePaths=['/auth.html','/account.html','/dashboard.html','/ecosystem-dashboard.html','/payment-history.html','/payment-receipt.html','/payment-success.html','/payment-return.html','/wallet-return.html','/admin.html','/practice-history.html','/tutor-dashboard.html','/vendor-dashboard.html','/courier-dashboard.html','/atlas-dashboard.html','/ajoora-dashboard.html'];
  const privatePath=privatePaths.includes(url.pathname)||url.pathname.startsWith('/services/pay');
  if(privatePath||url.search){
   event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>fetch('/offline.html',{cache:'no-store'}).catch(()=>Response.error())));
   return;
  }
  event.respondWith((async()=>{
   try{return await networkFirst(request,url.pathname);}
   catch(error){
    const cache=await caches.open(CACHE_NAME);
    return (await cache.match(request))||
      (await cache.match(url.pathname))||
      (await cache.match('/offline.html'))||
      Response.error();
   }
  })());
  return;
 }

 if(['style','script','image','font'].includes(request.destination)||url.pathname.endsWith('.webmanifest')){
  event.respondWith(networkFirst(request));
 }
});
