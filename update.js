'use strict';
(async()=>{
 const msg=document.getElementById('msg'),retry=document.getElementById('retry'),home=document.getElementById('home');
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
  if(!sw)return location.replace(url.href);
  const reg=await sw.register('./sw.js',{updateViaCache:'none'});
  await reg.update().catch(()=>{});
  msg.textContent='Оффлайн файлдар текшерилүүдө. Баракты ачык карма.';
  let last=null,nextUpdate=Date.now()+5000;
  for(let i=0;i<60;i++){
   if(navigator.onLine&&Date.now()>=nextUpdate){nextUpdate=Date.now()+5000;reg.update().catch(()=>{});}
   const w=sw.controller;
   if(w&&(w!==last||i%15===0)&&w.state==='activated'){
    last=w;
    const r=await verify(w);
    if(r?.ok&&/^\d+\.\d+\.\d+$/.test(r.version)){
     const [a,b,c]=r.version.split('.').map(Number);
     if(a>13||a===13&&(b>7||b===7&&c>=13)){
      msg.textContent='v'+r.version+' даяр. Курс ачылууда…';
      location.replace(url.href);return;
     }
    }
   }
   await delay(1000);
  }
  throw Error();
 }
 try{await Promise.race([update(),delay(85000).then(()=>{throw Error()})])}
 catch{msg.textContent='Жаңыртуу аяктаган жок. Интернетти текшерип, кайра аракет кыл.';retry.hidden=false;home.hidden=false}
})();
