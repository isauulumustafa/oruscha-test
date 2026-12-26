'use strict';
(() => {
 const service=navigator.serviceWorker, status=document.getElementById('pwaStatus');
 const install=document.getElementById('pwaInstall'), update=document.getElementById('pwaUpdate');
 let prompt=null,reg=null,ready=false,sequence=0,controlled=!!service?.controller,needsReload=false,checking=false;
 function show(){status.textContent=ready?(navigator.onLine?'✓ Интернетсиз колдонууга даяр':'✓ Интернетсиз режим'):'Интернетсиз режим азырынча даяр эмес'}
 async function verify(){
   const current=++sequence,worker=service?.controller;
   if(!worker){ready=false;show();return}
   const channel=new MessageChannel();
   const ok=await new Promise(resolve=>{
     const timeout=setTimeout(()=>resolve(false),25000);
     channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data?.ok&&e.data?.version==='13.7.1')};
     try{worker.postMessage({type:'verify'},[channel.port2])}catch{clearTimeout(timeout);resolve(false)}
   });
   channel.port1.close();if(current===sequence){ready=!!ok;show()}
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
 install.onclick=async()=>{if(prompt){const p=prompt;prompt=null;install.hidden=true;await p.prompt()}};
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
 show();if(!service||!isSecureContext)return;
 update.hidden=false;update.textContent="Жаңыртууну текшерүү";
 const result=document.getElementById("updateResult");
 function reloadReady(){
   needsReload=true;update.hidden=false;update.textContent='Жаңы нусканы ачуу';
   result.textContent='Жаңыртуу даяр. Кайра ачканда сакталган прогресс калат.';
 }
 function observe(worker){
   if(!worker)return;
   const report=()=>{
     if(worker.state==='redundant'&&!needsReload)result.textContent='Жаңы файлдар толук жүктөлгөн жок. Кайра аракет кыл.';
     if(worker.state==='activated'&&controlled&&worker!==service.controller)reloadReady();
   };
   worker.addEventListener('statechange',report);report();
 }
 update.onclick=async()=>{
   if(needsReload){location.reload();return}
   if(checking)return;
   if(!navigator.onLine){result.textContent='Интернет жок. Жаңыртууну тармакка кошулганда текшер.';return}
   if(!reg){result.textContent='Жаңыртуу кызматы даяр эмес. Баракты кайра ач.';return}
   checking=true;update.disabled=true;result.textContent='Текшерилүүдө…';
   try{
     await reg.update();
     if(needsReload)return;
     if(reg.installing||reg.waiting){result.textContent='Жаңы файлдар жүктөлүүдө…';observe(reg.installing||reg.waiting)}
     else{
       await verify();
       if(!needsReload)result.textContent=ready?'Акыркы нуска орнотулган · v13.7.1':'Офлайн файлдар толук эмес. Интернетти текшерип, кайра аракет кыл.';
     }
   }catch{if(!needsReload)result.textContent='Жаңыртуу текшерилген жок. Интернетти текшерип, кайра аракет кыл.'}
   finally{checking=false;update.disabled=false}
 };
 service.addEventListener('controllerchange',()=>{if(controlled)reloadReady();controlled=true;verify()});
 window.addEventListener('online',()=>{if(!needsReload)result.textContent='';verify();reg?.update().catch(()=>{})});
 window.addEventListener('offline',verify);
 service.register('./sw.js',{updateViaCache:'none'}).then(async r=>{
   reg=r;r.addEventListener('updatefound',()=>observe(r.installing));observe(r.installing);await service.ready;await verify();if(navigator.onLine)r.update().catch(()=>{});
   setInterval(()=>{if(navigator.onLine)r.update().catch(()=>{})},300000);
 }).catch(()=>{ready=false;show()});
})();
