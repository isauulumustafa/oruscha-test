'use strict';
const VERSION='13.4.1';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-230f1059afa3';
const HASHES={
  "app.js?v=13.4.1": "3ad1fd2964a45fed342d07f8067befe6aea974e45dd3859e64c32275923ebf87",
  "audio.js?v=13.4.1": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.4.1": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.4.1": "fd70959b9592672f4e5c24d809ec5c456b50becefb9a3a88fb4c37404948e7ea",
  "de-words.json?v=13.4.1": "03a85e06bbbabdbdd0bf8b2e6d453ef7156aa95e213ebc4ac636852d6814eeac",
  "dictionary.js?v=13.4.1": "d62d4fc95f339cd10854a3f12903f375af04f939360b89a6764085fc12ff2b40",
  "en-grammar.json?v=13.4.1": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.4.1": "0b341cf47bbdc37be9bf090beec8a8e28673bcc6eee12e1ebb3677a55edd7021",
  "en-words.json?v=13.4.1": "5dd2edccbaed6e62e16857c8a44476c51a9fc7c5364d8c0ee098b546fa05b115",
  "grammar.json?v=13.4.1": "443d3b9e7616b6b2a33956cf27b0821f0fd6df9a7934fc5d91261b4c965b34d0",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "230f1059afa365502939d59a7ea4255706b6accbcd3bacfac3f09943052b7c22",
  "languages.js?v=13.4.1": "e807dd6722cc3923007dabc3bff2a1ea54c54e471ca395f4d983e12648027036",
  "learning.js?v=13.4.1": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.4.1": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.4.1": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.4.1": "d3c0ed774047a9c3391662559c0c7cf7f0466ed2f8d36f55ab8755694633fe13",
  "pwa.js?v=13.4.1": "c2c8a2882299eda5aa411c5225c7031f4019e2157132828a281edb282a3c74fc",
  "release-data.js?v=13.4.1": "f51e11b5d1092e12242e8fb71e357587693975a02b4b15b4e37291826a6b1004",
  "storage.js?v=13.4.1": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.4.1": "f454e533608d2d9c785642d90015923510be11d8c27fe9449f8fc69bd593fd95",
  "words.json?v=13.4.1": "0f2186043838a0e01dfc3bb7396b63dafa62792316731fb994615a13904d9d9b",
  "reference-ru.json?v=13.4.1": "ab2b3ea6579a5d9d5a0b52ed37f62a06e448b16447f62961b7e977f9d0d599ad",
  "reference-license.txt": "fd21f9dd6afd64474ffc2f0942e885dc6be77499b700d1aa1b041a6a79c69fd9"
};
const assets=new Map(Object.entries(HASHES).map(([name,hash])=>[new URL(name,ROOT).href,hash]));
const home=new URL('index.html',ROOT).href;
async function valid(response,expected){
  if(!response?.ok)return false;
  const bytes=await response.clone().arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')===expected;
}
async function network(url){
  const response=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
  if(!await valid(response,assets.get(url)))throw Error('Invalid release resource');
  return response;
}
async function load(url){
  const cache=await caches.open(CACHE);
  const cached=await cache.match(url);
  if(await valid(cached,assets.get(url)))return cached;
  const fresh=await network(url);
  await cache.put(url,fresh.clone());return fresh;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // Validate the complete deployment before promotion. An incomplete install cannot claim clients.
  const urls=[...assets.keys()],responses=await Promise.all(urls.map(network));
  const cache=await caches.open(CACHE);
  await Promise.all(urls.map((u,i)=>cache.put(u,responses[i])));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
  if(e.data?.type==='verify'&&e.ports[0])e.waitUntil((async()=>{
    const all=await Promise.allSettled([...assets.keys()].map(load));
    e.ports[0].postMessage({ok:all.every(r=>r.status==='fulfilled'),version:VERSION});
  })());
});
function unavailable(){return new Response('Версия недоступна. Подключитесь к сети и обновите страницу.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
async function older(url,version){
  // Only use the exact cache and URL belonging to the requesting version.
  if(!/^\d+\.\d+\.\d+$/.test(version))return unavailable();
  for(const key of await caches.keys())if(key.startsWith(PREFIX+'v'+version+'-')){
    const response=await (await caches.open(key)).match(url);
    if(response)return response;
  }
  return unavailable();
}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||!r.url.startsWith(ROOT))return;
  if(r.mode==='navigate'&&[new URL(ROOT).pathname,new URL(home).pathname].includes(u.pathname)){
    e.respondWith(load(home).catch(unavailable));return;
  }
  if(assets.has(u.href))e.respondWith(load(u.href).catch(unavailable));
  else if(u.searchParams.has('v'))e.respondWith(older(u.href,u.searchParams.get('v')).catch(unavailable));
});
