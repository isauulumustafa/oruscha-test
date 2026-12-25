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
     channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data?.ok&&e.data?.version==='13.6.1')};
     try{worker.postMessage({type:'verify'},[channel.port2])}catch{clearTimeout(timeout);resolve(false)}
   });
   channel.port1.close();if(current===sequence){ready=!!ok;show()}
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
 install.onclick=async()=>{if(prompt){const p=prompt;prompt=null;install.hidden=true;await p.prompt()}};
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null});
 show();if(!service||!isSecureContext)return;
 update.hidden=false;update.textContent="Жаңыртууну текшерүү";
 update.onclick=async()=>{if(needsReload){location.reload();return}if(!reg||checking||!navigator.onLine)return;checking=true;update.textContent="Текшерилүүдө…";try{await reg.update()}catch{}finally{checking=false;if(!needsReload)update.textContent="Жаңыртууну текшерүү"}};
 service.addEventListener('controllerchange',()=>{if(controlled){needsReload=true;update.hidden=false;update.textContent='Жаңы версия · кайра ачуу'}controlled=true;verify()});
 window.addEventListener('online',()=>{verify();reg?.update().catch(()=>{})});
 window.addEventListener('offline',verify);
 service.register('./sw.js',{updateViaCache:'none'}).then(async r=>{
   reg=r;await service.ready;await verify();if(navigator.onLine)r.update().catch(()=>{});
   setInterval(()=>{if(navigator.onLine)r.update().catch(()=>{})},300000);
 }).catch(()=>{ready=false;show()});
})();
