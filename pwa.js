(function(){try{
const status=document.getElementById('pwaStatus'),install=document.getElementById('pwaInstall'),update=document.getElementById('pwaUpdate');let prompt=null,ready=false,reg=null,hadController=!!navigator.serviceWorker?.controller;
function show(){status.textContent=ready?(navigator.onLine?'✓ Интернетсиз колдонууга даяр':'✓ Интернетсиз режим'):'Интернетсиз режим азырынча даяр эмес'}
async function verify(){try{const scope=new URL('./',location.href).href;const c=await caches.open('oruscha-offline:'+scope+':v12.6.3-1');const files=['index.html','words.json?v=12.6.3','phrases.json?v=12.6.3','grammar.json?v=12.6.3','app.js?v=12.6.3','pwa.js?v=12.6.3','style.css?v=12.6.3','manifest.webmanifest','icon-192.png','icon-512.png'];ready=!!navigator.serviceWorker.controller&&(await Promise.all(files.map(f=>c.match(new URL(f,scope).href)))).every(Boolean)}catch(_){ready=false}show()}
window.addEventListener('online',()=>{verify();reg?.update().catch(()=>{})});window.addEventListener('offline',show);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});install.onclick=async()=>{if(prompt){const p=prompt;prompt=null;install.hidden=true;await p.prompt()}};window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
if(!('serviceWorker'in navigator)||!isSecureContext){show();return}
navigator.serviceWorker.addEventListener('controllerchange',()=>{verify();if(hadController){update.hidden=false;update.textContent='Жаңы версия · ачуу';update.onclick=()=>location.reload()}hadController=true});
update.onclick=()=>location.reload();navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async r=>{reg=r;await navigator.serviceWorker.ready;await verify();r.addEventListener('updatefound',()=>{const worker=r.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&hadController){update.hidden=false;update.textContent='Жаңы версия · ачуу'}})});r.update().catch(()=>{})}).catch(e=>{console.warn(e);show()});
setInterval(()=>{if(navigator.onLine)reg?.update().catch(()=>{})},300000);show();
}catch(e){console.warn('PWA',e)}})();
