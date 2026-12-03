'use strict';
const VERSION='12.7.0';
const ROOT=self.registration.scope, PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v'+VERSION+'-d8f521082120';
const HASHES={
  "app.js?v=12.7.0": "a53bdcb3b7530704d81258f8623829d4c5ba2220b7fff92e3b2d99c02d775f1b",
  "audio.js?v=12.7.0": "a13d5fcaecf2b058349331c8e721ec97b8e96b007e6621ec9306c6fe241e8153",
  "dictionary.js?v=12.7.0": "6479263c39192ce987a2884f7d5b5c3d538e502392cfa7ed0a6a2424ab028063",
  "grammar.json?v=12.7.0": "2e377c5e6d9a9945b34bdad9f1e6650d028dc852cc17515350800b5da6acd939",
  "icon-192.png": "25ac2f5a65ab6db9becfe28b766cc8f400217fbfeb5e789dbaee8fb3c8537af1",
  "icon-512.png": "0664f32c3b420723ba3ac13c8b11c65371e8bd85a960217b21bd183bbf034b48",
  "index.html": "d31f9fcb0ffd40f9279f2b87db52f1603aad821acf7206f13ca70b0ae11bde10",
  "learning.js?v=12.7.0": "732f113726b9722e5a5c36359ea21634dc54648b9d19ee824493ec680573bab4",
  "manifest.webmanifest": "f2592b75d655d7b1b2c8f620ddddca14dbea7ea07aaa11aa16537ff80018f70e",
  "phrases.json?v=12.7.0": "786a2ea4fe1bb867d57ca80cb5b517087bef348b2738f58988c4a460e314e482",
  "practice.js?v=12.7.0": "471f596b1c1b45b1bae03dbd6d7027d610bfa29d6c84be2296bd0a22b9877bc3",
  "profile.js?v=12.7.0": "16555b60c02285ccd49367afda57882b04e0bcc63ba8462a94c2b6f17c70cd1e",
  "pwa.js?v=12.7.0": "66406a8c3eca309cd6664bbbcac04f36f9d1b63a53eb27312db3e9b8a8be2916",
  "release-data.js?v=12.7.0": "20a6452449c76d1c2cc44b1ab579e799284b6f3d18f2bc1730ec2627538f2156",
  "storage.js?v=12.7.0": "1e9f8c4f040382bb102dda27056bfe33fb2a39befc9d20fc301ac33e4144adbb",
  "style.css?v=12.7.0": "91eb44a28baece20b5da203181ea453d303347a8bfcba73c2c47995206981a1a",
  "words.json?v=12.7.0": "6f562d6992224cf489b9a3f119bd995a321535a9c7d92f50590ccbd16758a3b4"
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
