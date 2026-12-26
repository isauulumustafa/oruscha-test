'use strict';
(() => {
 const service=navigator.serviceWorker;
 const panel=document.getElementById('deviceActions'),status=document.getElementById('pwaStatus'),install=document.getElementById('pwaInstall'),update=document.getElementById('pwaUpdate'),result=document.getElementById('updateResult'),recovery=document.getElementById('pwaRecovery'),profile=document.getElementById('profileBtn');
 let prompt=null,reg=null,sequence=0,controlled=!!service?.controller,needsReload=false,updateFailed=false;
 const showPanel=()=>{panel.hidden=[status,install,update,result,recovery].every(e=>e.hidden);profile.setAttribute('aria-label',needsReload?'Ранг жана прогресс, жаңы нуска даяр':'Ранг жана прогресс');profile.classList.toggle('update-ready',needsReload)};
 function setNotice(el,text){el.textContent=text;el.hidden=!text;showPanel()}
 const recoveryURL=new URL('./update.html',location.href),lang=new URL(location.href).searchParams.get('lang');if(lang)recoveryURL.searchParams.set('lang',lang);recovery.href=recoveryURL.href;
 function reloadReady(){needsReload=true;update.hidden=false;status.hidden=true;recovery.hidden=true;setNotice(result,'Жаңы нуска даяр. Кайра ачканда сакталган прогресс калат.')}
 function fail(text){if(needsReload)return;updateFailed=true;recovery.hidden=false;setNotice(result,text)}
 async function verify(){
   const current=++sequence,worker=service?.controller;
   if(!worker)return;
   const channel=new MessageChannel();
   const ok=await new Promise(resolve=>{
     const timeout=setTimeout(()=>resolve(false),25000);
     channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data?.ok&&e.data?.version==='13.7.14')};
     try{worker.postMessage({type:'verify'},[channel.port2])}catch{clearTimeout(timeout);resolve(false)}
   });
   channel.port1.close();if(current!==sequence||needsReload)return;
   if(ok){status.hidden=true;if(!updateFailed)recovery.hidden=true;showPanel()}
   else{recovery.hidden=false;setNotice(status,'Офлайн файлдар толук эмес. Интернетке кошулуп, калыбына келтир.')}
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false;showPanel()});
 install.onclick=async()=>{if(prompt){const p=prompt;prompt=null;install.hidden=true;showPanel();await p.prompt()}};
 window.addEventListener('appinstalled',()=>{install.hidden=true;prompt=null;showPanel()});
 update.onclick=()=>{if(needsReload)location.reload()};
 if(!service||!isSecureContext){setNotice(status,'Офлайн колдонуу бул браузерде жеткиликсиз.');return}
 function observe(worker){
   if(!worker)return;
   const report=()=>{
     if(worker.state==='redundant'&&!needsReload)fail('Жаңы файлдар толук жүктөлгөн жок. Кайра аракет кыл.');
     if(worker.state==='activated'&&controlled&&worker!==service.controller)reloadReady();
   };
   worker.addEventListener('statechange',report);report();
 }
 async function check(){if(!reg||!navigator.onLine||needsReload)return;try{await reg.update();updateFailed=false;if(!needsReload)setNotice(result,'');if(reg.installing||reg.waiting)observe(reg.installing||reg.waiting);await verify()}catch{fail('Жаңыртуу текшерилген жок. Интернетти текшерип, кайра аракет кыл.')}}
 service.addEventListener('controllerchange',()=>{if(controlled)reloadReady();controlled=true;verify()});
 window.addEventListener('online',()=>{verify();check()});
 window.addEventListener('offline',verify);
 service.register('./sw.js',{updateViaCache:'none'}).then(async r=>{
   reg=r;r.addEventListener('updatefound',()=>observe(r.installing));observe(r.installing);await service.ready;await verify();await check();
   setInterval(check,300000);
 }).catch(()=>fail('Офлайн файлдар даярдалган жок. Интернетке кошулуп, калыбына келтир.'));
})();
