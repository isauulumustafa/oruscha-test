'use strict';
const VERSION='13.8.7';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-ef376d3d15bd';
const HASHES={
  "app.js?v=13.8.7": "612f10454b1b70859b43f2c4dda66a9899c2fd70c5d2cbc021ca70699b85cc00",
  "drill-data.js?v=13.8.7": "2a31b38b70bdc82c40e9483b9609720c90c83af1821d9fbe6093b1b6b76dcf43",
  "audio.js?v=13.8.7": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "de-grammar.json?v=13.8.7": "0372ef9ae48b4bf8b45a0274981a755abbb83f6a0ce6987f9296144236c91b38",
  "de-phrases.json?v=13.8.7": "243b3d3e11a1d95b60b43b797cba3f00175d2d056c79c5fb16c605a336a6abf3",
  "de-words.json?v=13.8.7": "79ca9989a43f9e3d5aa123d7b89176ee987bcddfdd65e1f4f2af02347991cf6c",
  "dictionary.js?v=13.8.7": "bf86e4a1b93a5dc8ea2956b4cac6c59c423ea976901255f3e0585ceb9465ca4c",
  "en-grammar.json?v=13.8.7": "1e526e84b4847c97f112b22633f7c772c08254f89412c86f3af6c506e8908202",
  "en-phrases.json?v=13.8.7": "147ad4625f388c06e4fa79e460819d4ec678e0b5a26834f9583e465ffef658af",
  "en-words.json?v=13.8.7": "61d0cb90fb6b1ee8962ca4d86b024c592f7140ef8ab9cd76b2b7adac7813af35",
  "grammar.json?v=13.8.7": "bb2308777b8ccf1451fc823753587420173e8e6c6c30fcfacc181aa37824dc8d",
  "icon-192.png": "ce83b86ecd6a98a06090d5989f81a3ba03af48a7fdce1591fde55d5fedab38d1",
  "icon-512.png": "2521870c60dba1b115b9de2fd2fc3373d045481416b5faa201c37e83125be47f",
  "index.html": "31f460285a0a578d9600f04f8cde5051e9585119c330b87a040bcde4ccaea0a3",
  "languages.js?v=13.8.7": "ded7b93abc6f86b9279d5dbfb9774ed3b55aa2d0e64e95d46ae8bf79f83d2fcf",
  "learning.js?v=13.8.7": "8e43da16770a135147cd8b1c543d78aa6fa8d057bbfb912ac5c5d2dd97c66d9a",
  "manifest.webmanifest": "1ba19cc935793f0000097ffb5f45174119b696bbfbef4b63b88cb4c507bd26d9",
  "phrases.json?v=13.8.7": "d0b572451afebac4651f6797a844e8a96ce95fd3af8623fe2106016179b71454",
  "practice.js?v=13.8.7": "0be6aad5d3a811646e2960e75818d3452aad258a2461eee1f47c996298c839c3",
  "profile.js?v=13.8.7": "3589b985b9090f28508cef34f3b34e4212e0021df801656cd2d6da3c02c3a41c",
  "pwa.js?v=13.8.7": "e0d04fda31b76e85877ae1f4a97f3a723635c698f04fb3f56a6fb2da81892409",
  "release-data.js?v=13.8.7": "be8bd6ad4aaf0faa4d5d0e204c22968e1dbe7945415bd901d443e3086968ba6e",
  "storage.js?v=13.8.7": "7a8530b6c34271287f6332464439950a05d5e6ac2e0f09809874c278a60c7ed5",
  "style.css?v=13.8.7": "08e5c2b0069350982795d812c9e085684345c4e9acc6a4873fe33610d6e7cefa",
  "words.json?v=13.8.7": "b5732e3016e2eebc9245d175b45f93be17cd95d8f30dc582712af009c6826046",
  "reference-ru.json?v=13.8.7": "e39e8140ea311f626cd32c81ef7259b5ae86e06d276211e57e77ccea5946c414",
  "reference-license.txt": "aa951d31553997a5279035383d3df33eeb600ce788024b4e88ac4d7b34d8fd20",
  "course-init.js?v=13.8.7": "3f8d4299a13e9fc716e6915d2ea19c79c3e07fef7833e23ca18c6dde239a2fcb",
  "update.html": "82875295a90601293d18f84c71c393c4daa720951cef24584dd5ad04156c6375",
  "update.js?release=13.8.7": "88d0ea3d46fba6bf068bc333a53d973c262c99c861c60b8e3d295ce1bbc35c17",
  "stress-ru.json?v=13.8.7": "de1def0fb5bf8e65d16216707675cf2861db631a7e70a483703796352fdfe940",
  "reader.js?v=13.8.7": "7a623e98445bd2418ca00a871b924dc39321fb6f3e8a2b982ef0f58d745019b3",
  "reading-books.json?v=13.8.7": "19ada2715ce0441b33f82d70491dfd67452da71c9be906595c5d6426c328ff04"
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
