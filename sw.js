'use strict';
const VERSION='13.7.16';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-cbe688b84ef3';
const HASHES={
  "app.js?v=13.7.16": "eb185fe53998e9d4540d1c643502f52554a4f59d91c105c167899bbf6a2557a7",
  "audio.js?v=13.7.16": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.7.16": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.7.16": "b67a042617dc40eae278dcc0f2779e1e0880588e0cb36073502a069b9151fbbc",
  "de-words.json?v=13.7.16": "42f7207a97c90da101d09be5f6a790a8ee948022d3ad737cc266b1ff0d098f9c",
  "dictionary.js?v=13.7.16": "d20f819e9451707945ed6694a4fc22b82b65fc646ecf3a74eea2bea753d6890e",
  "en-grammar.json?v=13.7.16": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.7.16": "b4352ad30cd4233a7ac058725346fe1b23be9b2fd500d26bcfcb04659979b829",
  "en-words.json?v=13.7.16": "3f234e011b1eadb6495ed4f494dfb903b836aa9fcb1d9a75f1b0331f763cd570",
  "grammar.json?v=13.7.16": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "cbe688b84ef3a881c62fac2363a8b42bbb396fdd81b4c6f16b55ba6d4a582f9a",
  "languages.js?v=13.7.16": "2c6a4d33fab7b37ce432684fe3b2a95fb04cfab98a3367cd6b0cee70296e05b7",
  "learning.js?v=13.7.16": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.7.16": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=13.7.16": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.7.16": "97262cd3e50194241aa3b8c23f4fbb6a0a15041f4dd88b99d1676886e79b8611",
  "pwa.js?v=13.7.16": "49b8ee1050548746a0701ea3f46957c4eb51c7484053e162a058cb53845983a8",
  "release-data.js?v=13.7.16": "cebfa7d68cb4e677664a0b2b0957d278b08b768349f293c5032f7dd3c8a0456e",
  "storage.js?v=13.7.16": "7a8530b6c34271287f6332464439950a05d5e6ac2e0f09809874c278a60c7ed5",
  "style.css?v=13.7.16": "5371b63e7b6f465447b64a0a100040ff6de5056adb022fee35c90eb793a52bd9",
  "words.json?v=13.7.16": "1fcc9799a9b1dbe1b56ca05b442a76dd3e38f41748d8d2f75c042042fdef754e",
  "reference-ru.json?v=13.7.16": "e39e8140ea311f626cd32c81ef7259b5ae86e06d276211e57e77ccea5946c414",
  "reference-license.txt": "57f8fc40d8d07c5cfba73d4bd5aa7ec29138dc81103dcf262eea0c24511f1a04",
  "course-init.js?v=13.7.16": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "4676c4e3ba483e28784f51172ea4ff093ae919268c53cb8ca64fd135a196f339",
  "update.js?release=13.7.16": "fa8aef44c6bac1f645df944378e04ba71b4fa362a7e25963a644d981fc50a52a",
  "stress-ru.json?v=13.7.16": "46aae32a75b69e51bed71e03053e5636d98def15887f9ba80dcd650b4467b61e",
  "reader.js?v=13.7.16": "1f61c53a62d778c7810ec026ac050db4131f6614c2c460f20152c3c9257b41b1",
  "reading-books.json?v=13.7.16": "19ada2715ce0441b33f82d70491dfd67452da71c9be906595c5d6426c328ff04"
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
