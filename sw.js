'use strict';
const VERSION='13.2.0';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-998b2b8729b0';
const HASHES={
  "app.js?v=13.2.0": "8806d346bfe4710c35626b1c8db45cde407557ad522983f70bd927c0ffe44cec",
  "audio.js?v=13.2.0": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.2.0": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.2.0": "fd70959b9592672f4e5c24d809ec5c456b50becefb9a3a88fb4c37404948e7ea",
  "de-words.json?v=13.2.0": "1d55ef36714e6204e0cce7059d2ee97ab86e59d62299737e9391a6d9cd533dd6",
  "dictionary.js?v=13.2.0": "d62d4fc95f339cd10854a3f12903f375af04f939360b89a6764085fc12ff2b40",
  "en-grammar.json?v=13.2.0": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.2.0": "0b341cf47bbdc37be9bf090beec8a8e28673bcc6eee12e1ebb3677a55edd7021",
  "en-words.json?v=13.2.0": "89b760c7b5ec83d3d2f1976292f1fc077957bb03e78c497b508af19687d1964d",
  "grammar.json?v=13.2.0": "443d3b9e7616b6b2a33956cf27b0821f0fd6df9a7934fc5d91261b4c965b34d0",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "998b2b8729b023396f5d6027219e6078ee9a22e283d8c446c2cbc656c4c91071",
  "languages.js?v=13.2.0": "15d3816c96a7f71e107bb400d50e316b715681e3d8b73cc7833bfdc4e11e6aaf",
  "learning.js?v=13.2.0": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.2.0": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.2.0": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.2.0": "d3c0ed774047a9c3391662559c0c7cf7f0466ed2f8d36f55ab8755694633fe13",
  "pwa.js?v=13.2.0": "7e348bea062c9292da550905a066850bb93f5c0af486d3986a895ecb63d88977",
  "release-data.js?v=13.2.0": "7f14adf850521a2669bbc1dabf846508c6df41459bb84f61f0eb9fe4f390e53a",
  "storage.js?v=13.2.0": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.2.0": "e68f5597a817ec74b3db3d6df26e2af486415259a5419cebc3296b0cfed44b6b",
  "words.json?v=13.2.0": "0f2186043838a0e01dfc3bb7396b63dafa62792316731fb994615a13904d9d9b",
  "reference-ru.json?v=13.2.0": "24fb91b0feb81c29af287a40cb02f099fc43d23b96f4eea75225a64b49e27bba",
  "reference-license.txt": "c486b44efc595a53f5263d13c3bf5e443b79ce10f27963d313361b15283ba87c"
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
