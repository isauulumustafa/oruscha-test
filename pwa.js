
/* PWA offline status and installation */
(function initPWA(){
 try {
 const status=document.getElementById("pwaStatus"), btn=document.getElementById("pwaInstall");
 if(!status||!btn)return;
 let ready=false, promptEvent=null;
 function update(){status.textContent=ready?(navigator.onLine?"✓ Интернетсиз колдонууга даяр":"✓ Интернетсиз режим"):"Интернетсиз режим азырынча даяр эмес";}
 window.addEventListener("online",update);window.addEventListener("offline",update);
 window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;btn.hidden=false;});
 btn.onclick=async()=>{if(!promptEvent)return;const e=promptEvent;promptEvent=null;btn.hidden=true;try{await e.prompt();}catch(err){console.warn(err);}};
 window.addEventListener("appinstalled",()=>{btn.hidden=true;promptEvent=null;});
 if(!("serviceWorker" in navigator)||!window.isSecureContext){update();return;}
 navigator.serviceWorker.addEventListener("controllerchange",()=>{ready=!!navigator.serviceWorker.controller;update();});
 navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(()=>navigator.serviceWorker.ready).then(()=>{ready=!!navigator.serviceWorker.controller;update();}).catch(err=>{console.warn("PWA",err);update();});
 update();
 } catch(err){console.warn("PWA initialization",err);}
})();

