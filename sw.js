const ROOT=self.registration.scope;
const PREFIX='oruscha-offline:'+ROOT+':';
const CACHE=PREFIX+'v12.5-1';
const HOME=new URL('index.html',ROOT).href;
const ASSETS=['index.html','words.json?v=12.5','phrases.json?v=12.5','app.js?v=12.5','pwa.js?v=12.5','style.css?v=12.5','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();/* keep earlier caches for open tabs; scoped cleanup on later releases */})()));
async function navigation(req){const c=await caches.open(CACHE);const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3000);try{const r=await fetch(new Request(req,{cache:'no-cache',signal:controller.signal}));if(r.ok)return r}catch(_){}finally{clearTimeout(timer)}return await c.match(HOME)||Response.error()}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(ROOT))return;const u=new URL(r.url);if(r.mode==='navigate'&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL(HOME).pathname)){e.respondWith(navigation(r));return}if(ASSETS.includes(u.href))e.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r)})());else if(u.searchParams.has('v'))e.respondWith((async()=>{try{return await fetch(r)}catch(_){for(const k of (await caches.keys()).filter(x=>x.startsWith(PREFIX))){const c=await caches.open(k),hit=await c.match(r);if(hit)return hit}return Response.error()}})())});
