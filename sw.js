'use strict';
const VERSION='13.7.0';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-330b634df8d9';
const HASHES={
  "app.js?v=13.7.0-r1": "96671e6e49bdb0443e07a308d1728cf72e011bd6d2b3ea8f432e5463883eda42",
  "audio.js?v=13.7.0": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.7.0": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.7.0": "fd70959b9592672f4e5c24d809ec5c456b50becefb9a3a88fb4c37404948e7ea",
  "de-words.json?v=13.7.0": "c0da8c28c06b1f439f65b347ba0a20cfe9c09a601922811c0730410e3f47443b",
  "dictionary.js?v=13.7.0": "d62d4fc95f339cd10854a3f12903f375af04f939360b89a6764085fc12ff2b40",
  "en-grammar.json?v=13.7.0": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.7.0": "0b341cf47bbdc37be9bf090beec8a8e28673bcc6eee12e1ebb3677a55edd7021",
  "en-words.json?v=13.7.0": "52aa5f3d186ee9ba1adde0be97a1f8bfcc693e677b1a7ce88ed8a6584215dbe7",
  "grammar.json?v=13.7.0": "443d3b9e7616b6b2a33956cf27b0821f0fd6df9a7934fc5d91261b4c965b34d0",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "330b634df8d97d25192ae4304264e4314adb96c090f2e6a37b2487e63e58ea32",
  "languages.js?v=13.7.0": "27e4c7c04c8f2f64bbbb0fb12bbb9ffe26e4c215587d52da6f6abdab113f3d42",
  "learning.js?v=13.7.0": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.7.0": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.7.0": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.7.0": "d3c0ed774047a9c3391662559c0c7cf7f0466ed2f8d36f55ab8755694633fe13",
  "pwa.js?v=13.7.0": "021dd130bbab5721dde7358b8beb39a15d75060dc756809cd75c1a3617bfdb76",
  "release-data.js?v=13.7.0-r1": "44f235aa7e5e74c7b7d8b72f52f7f98542ff0de4189409851d02669844ce9e49",
  "storage.js?v=13.7.0": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.7.0": "4d6649755d021d50f46fe268a99ef6bf36bea9f59634e9409ae84f159a2a52c8",
  "words.json?v=13.7.0": "56e726ee223d9edfcf3050b792009f7f150fa99bddf91d74b1ad93207d85e4b1",
  "reference-ru.json?v=13.7.0-r1": "a063147e59a8263da59a37914ffdc6f8932f20c121ae86021a069d4bfcba434b",
  "reference-license.txt": "a7a3f10c3e8964cbe4cdf22ee8f25f9be2c3422b6a8f1e1202fb25336a691616",
  "course-init.js?v=13.7.0": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb"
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
  const release=version.match(/^(\d+\.\d+\.\d+)(?:-r\d+)?$/);
  if(!release)return unavailable();
  for(const key of await caches.keys())if(key.startsWith(PREFIX+'v'+release[1]+'-')){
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
