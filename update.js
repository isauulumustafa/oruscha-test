'use strict';
(async()=>{
 const msg=document.getElementById('msg'),retry=document.getElementById('retry'),home=document.getElementById('home');
 const REQUIRED_RELEASE='13.8.11';
 const requestedRelease=new URL(document.currentScript?.src||'',location.href).searchParams.get('release');
 function versionAtLeast(actual,required){
  if(!/^\d+\.\d+\.\d+$/.test(actual||'')||!/^\d+\.\d+\.\d+$/.test(required||''))return false;
  const a=actual.split('.').map(Number),b=required.split('.').map(Number);
  if(!a.every(Number.isSafeInteger)||!b.every(Number.isSafeInteger))return false;
  for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
  return true;
 }
 const url=new URL('./',location.href),lang=new URL(location.href).searchParams.get('lang');
 if(['ru','en','de'].includes(lang))url.searchParams.set('lang',lang);
 url.searchParams.set('refresh',Date.now());home.href=url.href;
 retry.onclick=()=>location.reload();
 const sw=navigator.serviceWorker;
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function verify(worker){
  const c=new MessageChannel();
  try{return await new Promise(resolve=>{
   const timer=setTimeout(()=>resolve(null),15000);
   c.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
   worker.postMessage({type:'verify'},[c.port2]);
  })}finally{c.port1.close()}
 }
 async function update(){
  if(requestedRelease!==REQUIRED_RELEASE||!sw)throw Error('Unverified release request');
  const reg=await sw.register('./sw.js',{updateViaCache:'none'});
  await reg.update().catch(()=>{});
  msg.textContent='Оффлайн файлдар текшерилүүдө. Баракты ачык карма.';
  let last=null,nextUpdate=Date.now()+5000;
  for(let i=0;i<60;i++){
   // Do not keep the old controller busy verifying assets while a validated
   // replacement is waiting. A second skipWaiting request is idempotent.
   const waiting=reg.waiting;
   if(waiting&&waiting.state==='installed'){
    try{waiting.postMessage({type:'activate-now'})}catch{}
    await delay(1000);continue;
   }
   if(reg.installing){await delay(1000);continue;}
   if(navigator.onLine&&Date.now()>=nextUpdate){nextUpdate=Date.now()+5000;reg.update().catch(()=>{});}
   const w=sw.controller;
   if(w&&(w!==last||i%15===0)&&w.state==='activated'){
    last=w;
    const r=await verify(w);
    if(r?.ok===true&&versionAtLeast(r.version,REQUIRED_RELEASE)){
      msg.textContent='v'+r.version+' даяр. Курс ачылууда…';
      location.replace(url.href);return;
    }
   }
   await delay(1000);
  }
  throw Error();
 }
 try{await Promise.race([update(),delay(85000).then(()=>{throw Error()})])}
 catch{msg.textContent='Жаңыртуу аяктаган жок. Интернетти текшерип, кайра аракет кыл.';retry.hidden=false;home.hidden=false}
})();
