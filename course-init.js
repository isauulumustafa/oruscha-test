'use strict';
(() => {
 const u=new URL(location.href),allowed=['ru','en','de'],key='til-course:'+new URL('./',location.href).pathname;
 let lang='ru';try{lang=localStorage.getItem(key)||'ru'}catch{}
 const requested=u.searchParams.get('lang');if(allowed.includes(requested))lang=requested;
 document.documentElement.dataset.course=allowed.includes(lang)?lang:'ru';
})();
