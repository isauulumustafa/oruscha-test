'use strict';
const VERSION='13.7.1';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-0fe566a7c91a';
const HASHES={
  "app.js?v=13.7.1": "ac7b5251de6eb85bd18351249dcf5a81e767bcdd081043eccf9e600f0aa9f481",
  "audio.js?v=13.7.1": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.7.1": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.7.1": "b67a042617dc40eae278dcc0f2779e1e0880588e0cb36073502a069b9151fbbc",
  "de-words.json?v=13.7.1": "4ef93cc83799715fa2ddac34d1c390e3a1bd0426c468d27896fbc234c7713345",
  "dictionary.js?v=13.7.1": "d4001a8751d4db017b968989a13d5afb24fb79e072b52a1c045cb84da5633e65",
  "en-grammar.json?v=13.7.1": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.7.1": "b4352ad30cd4233a7ac058725346fe1b23be9b2fd500d26bcfcb04659979b829",
  "en-words.json?v=13.7.1": "3c539ca8f0dc8244a94f3ea2eb04a3ca6ff3197bd14aa9b34b805f6dee410b54",
  "grammar.json?v=13.7.1": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "0fe566a7c91a41716ac7b24937291f522d0094d62188ae447114241bc3dfb931",
  "languages.js?v=13.7.1": "3e019addf2350e4014eb5f7285541c22de8b4a3d988698b806887f88377d3a30",
  "learning.js?v=13.7.1": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.7.1": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.7.1": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.7.1": "97262cd3e50194241aa3b8c23f4fbb6a0a15041f4dd88b99d1676886e79b8611",
  "pwa.js?v=13.7.1": "913ac42d7e1b7a1643e005a01d733481189eafc517938c9fd520bb05d2291bac",
  "release-data.js?v=13.7.1": "804386cab15faa62ef2d760a84c099d18d5bd4c94371c82994dde3d158721522",
  "storage.js?v=13.7.1": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.7.1": "3da0f7ee6649305209ac6c1d2f8ce85213bc91869e3f5aefaae7d57fa3cf631d",
  "words.json?v=13.7.1": "56e726ee223d9edfcf3050b792009f7f150fa99bddf91d74b1ad93207d85e4b1",
  "reference-ru.json?v=13.7.1": "e7c2ed797e1499c5980dbe96cd9c0636852016ae4126b5f2b3abf70f8e37f979",
  "reference-license.txt": "a43358d1b8a9a98de751c0a7cb54915200ef8b3478d19a251b6098be5b7868d7",
  "course-init.js?v=13.7.1": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "ab3d089e73069a9a21e0d9d91acadec98f37e8823a47ec049404859bf45a5fc0",
  "update.js?release=13.7.1": "54045774c164a4aaa1177b8bb14ca5cc923154c0dc26bfca22f2bd8e06011bb7"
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
// Prune only this installation's asset caches, never learner storage.
async function prune(){
 if(!self.clients.matchAll||!caches.delete)return;
 const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 if(pages.some(p=>p.url.startsWith(ROOT)))return;
 const earlier=(await caches.keys()).filter(k=>k.startsWith(PREFIX+'v')&&k!==CACHE);
 for(const key of earlier.slice(0,-1))await caches.delete(key);
}
self.addEventListener('activate',e=>e.waitUntil((async()=>{await prune().catch(()=>{});await self.clients.claim()})()));
self.addEventListener('message',e=>{
  if(e.data?.type==='verify'&&e.ports[0])e.waitUntil((async()=>{
    const all=await Promise.allSettled([...assets.keys()].map(load));
    e.ports[0].postMessage({ok:all.every(r=>r.status==='fulfilled'),version:VERSION});
  })());
});
function unavailable(){return new Response('Нуска жеткиликсиз. Интернетке кошулуп, баракты жаңыртыңыз.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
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
  if(u.pathname===new URL('update.html',ROOT).pathname||u.pathname===new URL('update.js',ROOT).pathname){
    const asset=new URL(u.pathname.endsWith('.js')?'update.js?release='+VERSION:'update.html',ROOT).href;
    e.respondWith(fetch(r).then(res=>res.ok?res:load(asset)).catch(()=>load(asset)).catch(unavailable));return;
  }
  if(assets.has(u.href))e.respondWith(load(u.href).catch(unavailable));
  else if(u.searchParams.has('v'))e.respondWith(older(u.href,u.searchParams.get('v')).catch(unavailable));
});
