'use strict';
const VERSION='13.7.9';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-94c65b8ee4a7';
const HASHES={
  "app.js?v=13.7.9": "b053a83957f10ec6fc43189f79b3192dccab906aa7239a9c38f599b56c1f5240",
  "audio.js?v=13.7.9": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.7.9": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.7.9": "b67a042617dc40eae278dcc0f2779e1e0880588e0cb36073502a069b9151fbbc",
  "de-words.json?v=13.7.9": "8bc8548d0cf11c3c9a9ab52e296b97e8f718f2fb60fc90e075f077183eb1212e",
  "dictionary.js?v=13.7.9": "505561361b5fa2048249c7122dfb516228795b99029a424c1c376166e8e3e278",
  "en-grammar.json?v=13.7.9": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.7.9": "b4352ad30cd4233a7ac058725346fe1b23be9b2fd500d26bcfcb04659979b829",
  "en-words.json?v=13.7.9": "d3f0cd3f31e0cf900c34d991edd6aa93c09de541c78eed3b8c2552aa4001f4d3",
  "grammar.json?v=13.7.9": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "94c65b8ee4a743f4dbc10e31f5de7a48de78a73d0a1daea178ccb28da5be7b88",
  "languages.js?v=13.7.9": "91ead2efd787456191ac1465ea32bad302b33ae7f149fe4c73fcf58d4ed940dd",
  "learning.js?v=13.7.9": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.7.9": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.7.9": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.7.9": "97262cd3e50194241aa3b8c23f4fbb6a0a15041f4dd88b99d1676886e79b8611",
  "pwa.js?v=13.7.9": "2d1b87fb7e7ed2ae37822a258cf3048d21ad3008ed477fe524fc7de2d156e616",
  "release-data.js?v=13.7.9": "03e4111f690f46e1461116e07510a1dceca6f2a0232ba78f460678ca596a4693",
  "storage.js?v=13.7.9": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.7.9": "c260b97c8ff4c335fa25c079c6c8cc29416e4b754476295052c208c5bb35dba3",
  "words.json?v=13.7.9": "1fcc9799a9b1dbe1b56ca05b442a76dd3e38f41748d8d2f75c042042fdef754e",
  "reference-ru.json?v=13.7.9": "feb958cd51c05d2d9a5b7de06d186e604438ac7d9f0aa83dfcc6bea2a63f1baa",
  "reference-license.txt": "ac30048b04bd48b95a5dfc55223220e1a93fe492f92c46f8b134303cce84acc7",
  "course-init.js?v=13.7.9": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "4168d300db3ca5e4939ad9e6923e2fdf5ee92a9eda0a7a89fc3c8e26f2250a49",
  "update.js?release=13.7.9": "0db77b665f4450656d913a2d2cbff2cda8050e046983adf7494df6faa2ecb026",
  "stress-ru.json?v=13.7.9": "46aae32a75b69e51bed71e03053e5636d98def15887f9ba80dcd650b4467b61e"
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
