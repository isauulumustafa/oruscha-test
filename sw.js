'use strict';
const VERSION='13.8.3';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-5b8c3188bc16';
const HASHES={
  "app.js?v=13.8.3": "ad0e6ad6696b1de1e9f48ab527a35edffdb3582e375cd606194f6e8d5007c112",
  "drill-data.js?v=13.8.3": "2a31b38b70bdc82c40e9483b9609720c90c83af1821d9fbe6093b1b6b76dcf43",
  "audio.js?v=13.8.3": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.8.3": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.8.3": "243b3d3e11a1d95b60b43b797cba3f00175d2d056c79c5fb16c605a336a6abf3",
  "de-words.json?v=13.8.3": "96724c3217be31f72164e87bc378ea02b1c58bedae802dd554e3f2b8d97f3897",
  "dictionary.js?v=13.8.3": "bf86e4a1b93a5dc8ea2956b4cac6c59c423ea976901255f3e0585ceb9465ca4c",
  "en-grammar.json?v=13.8.3": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.8.3": "147ad4625f388c06e4fa79e460819d4ec678e0b5a26834f9583e465ffef658af",
  "en-words.json?v=13.8.3": "e581a51bbf53cbdfccc327ed4d1a725d9077ff68745ad42a344934a7fb4d81aa",
  "grammar.json?v=13.8.3": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "9f23481886d0daedd9ec1eae5e18238ec4d24146b388ce56be5700a65c013922",
  "languages.js?v=13.8.3": "c54a2e35e8debad74181d4da6d8ad5e2b5b1628b1e9ee37d24ed28ab88cea476",
  "learning.js?v=13.8.3": "35b845d77dda1976d24ec8eb40d4acd1932fb66aed82ab03ee0d1947257e8bef",
  "manifest.webmanifest": "0c8c3196d500196b339b4bacbdcc88a74003e3eba2254b6a199aa64bdc65ae72",
  "phrases.json?v=13.8.3": "d0b572451afebac4651f6797a844e8a96ce95fd3af8623fe2106016179b71454",
  "practice.js?v=13.8.3": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=13.8.3": "3589b985b9090f28508cef34f3b34e4212e0021df801656cd2d6da3c02c3a41c",
  "pwa.js?v=13.8.3": "16ec615c508b18c2dd479d363c6faf9ccd3ce3125a209ef4709da7131eb46d20",
  "release-data.js?v=13.8.3": "3bfedaddada9f157d5a7277b364fe6f5d7c796b542c7f715c71866eb8a93a262",
  "storage.js?v=13.8.3": "7a8530b6c34271287f6332464439950a05d5e6ac2e0f09809874c278a60c7ed5",
  "style.css?v=13.8.3": "054038225bf460ce804c904d7dc68f07eadd7fb125e0f2e49b69b43ea4323b9e",
  "words.json?v=13.8.3": "09717300d46f4b92f5672012c08abd98e895839fef061d5d31114f9a4be5fc79",
  "reference-ru.json?v=13.8.3": "e39e8140ea311f626cd32c81ef7259b5ae86e06d276211e57e77ccea5946c414",
  "reference-license.txt": "aa951d31553997a5279035383d3df33eeb600ce788024b4e88ac4d7b34d8fd20",
  "course-init.js?v=13.8.3": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "8ed429126772ff002587a43bda7fffe2671e10b98b27d295a5a0c398954d0859",
  "update.js?release=13.8.3": "5cff25ecc4eaf6f12880ea2c54d154fb5bffadba110bc3d2b535d956d1afc83d",
  "stress-ru.json?v=13.8.3": "de1def0fb5bf8e65d16216707675cf2861db631a7e70a483703796352fdfe940",
  "reader.js?v=13.8.3": "822f4eda4e174e0432854e03b68510a0f9039f0654ea9429d9baab2958f8f1f1",
  "reading-books.json?v=13.8.3": "19ada2715ce0441b33f82d70491dfd67452da71c9be906595c5d6426c328ff04"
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
  // Installation validates every release asset before a worker can be waiting.
  // A waiting worker may need a second activation request after rapid navigation.
  if(e.data?.type==='activate-now'){e.waitUntil(self.skipWaiting());return}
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
