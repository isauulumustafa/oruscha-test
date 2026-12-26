'use strict';
const VERSION='13.7.7';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-fda495c77399';
const HASHES={
  "app.js?v=13.7.7": "4f41690efa1242081d603313c8b775d944423bfa8e871671482a76ca9931a911",
  "audio.js?v=13.7.7": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.7.7": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.7.7": "b67a042617dc40eae278dcc0f2779e1e0880588e0cb36073502a069b9151fbbc",
  "de-words.json?v=13.7.7": "8bc8548d0cf11c3c9a9ab52e296b97e8f718f2fb60fc90e075f077183eb1212e",
  "dictionary.js?v=13.7.7": "505561361b5fa2048249c7122dfb516228795b99029a424c1c376166e8e3e278",
  "en-grammar.json?v=13.7.7": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.7.7": "b4352ad30cd4233a7ac058725346fe1b23be9b2fd500d26bcfcb04659979b829",
  "en-words.json?v=13.7.7": "d3f0cd3f31e0cf900c34d991edd6aa93c09de541c78eed3b8c2552aa4001f4d3",
  "grammar.json?v=13.7.7": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "fda495c7739923da17269dc8d9361aa568babefad3ce8b2a94cc8b97d3ed25a1",
  "languages.js?v=13.7.7": "896e928fa0f1213f2d1b3c5312c56de7101ce3455639178efa1c450f24921f68",
  "learning.js?v=13.7.7": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.7.7": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.7.7": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.7.7": "97262cd3e50194241aa3b8c23f4fbb6a0a15041f4dd88b99d1676886e79b8611",
  "pwa.js?v=13.7.7": "4a0683275f9e529d5144a39b7073c7d5cef7f570945da5d498253ee518985e1e",
  "release-data.js?v=13.7.7": "d0a2f7b6b8e803f2ba01f7bad2b1c33ad88c660869a9267f3daaa5dbbd4a7c7a",
  "storage.js?v=13.7.7": "089308080fc5214bf164a637402305769e6b2ac76873fa1460461ce6fef046d9",
  "style.css?v=13.7.7": "4088393ed5fe036a4dbaaaba93346ad7105e98814a8e9c646b0837554ad07a0b",
  "words.json?v=13.7.7": "1fcc9799a9b1dbe1b56ca05b442a76dd3e38f41748d8d2f75c042042fdef754e",
  "reference-ru.json?v=13.7.7": "0813ba6b7ce616978c56d16553e4319ee5806d5f9f6ef080ff5ef9da0ae39750",
  "reference-license.txt": "49218a7ecf0cd289e37e5565dfcd36ca96c5951d3e045716659a0df8465fa5e1",
  "course-init.js?v=13.7.7": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "bb968cbc6d597d6fd5ed824d70da0470c1796e2b86df4527b071b8147b94b5ce",
  "update.js?release=13.7.7": "2e313e44a71aeca3caeff151fabab22a10c17a4fcd6ea6207f5c56baaed14508",
  "stress-ru.json?v=13.7.7": "cfc16a0b0465133f06148aa1554b8a71704bfed4cb1945fa4c1018fbf539a78d"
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
