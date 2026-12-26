'use strict';
const Course = (() => {
 const catalog={
  ru:['Орусча','ru-RU','книга'],
  en:['Англисче','en-US','book'],
  de:['Немисче','de-DE','Buch']
 };
 const key='til-course:'+new URL('./',location.href).pathname;
 let lang='ru';
 try{lang=localStorage.getItem(key)||'ru'}catch{}
 const requested=new URL(location.href).searchParams.get('lang');
 if(Object.hasOwn(catalog,requested))lang=requested;
 if(!Object.hasOwn(catalog,lang))lang='ru';
 const [title,voice,sample]=catalog[lang];
 const bar=document.querySelector('.courses');
 for(const code of Object.keys(catalog)){
  const b=document.createElement('button');
  b.type='button'; b.dataset.course=code;
  b.setAttribute('aria-pressed',String(lang===code));
  const mark=document.createElement('span');mark.textContent=code.toUpperCase();
  b.append(mark,catalog[code][0]);
  b.onclick=()=>{
   if(code===lang)return;
   const u=new URL(location.href);
   try{localStorage.setItem(key,code)}catch{}
   u.searchParams.set('lang',code);
   if(code!=='ru'&&u.hash==='#reading')u.hash='courseGrammar';
   if(code!=='ru'&&u.hash==='#extended')u.hash='dict';
   window.speechSynthesis?.cancel();
   location.replace(u.href);
  };
  bar.append(b);
 }
 document.documentElement.dataset.course=lang;
 document.querySelector('.brand-flag').textContent=lang.toUpperCase();
 document.title=title+' үйрөнөм · v13.7.17';
 const change=s=>s.replaceAll('Орусча',title).replaceAll('орусча',title.toLowerCase()).replaceAll('книга',sample);
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let el;while(el=walk.nextNode())if(!el.parentElement.closest('script,style,.courses')&&/орусча/i.test(el.nodeValue))el.nodeValue=change(el.nodeValue);
 for(const el of document.querySelectorAll('[placeholder],[aria-label]'))for(const name of ['placeholder','aria-label'])if(el.hasAttribute(name))el.setAttribute(name,change(el.getAttribute(name)));
 const number=n=>{
  const de=lang==='de';
  const u=(de?'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn':'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen').split(' ');
  const t=(de?'_ _ zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig':'_ _ twenty thirty forty fifty sixty seventy eighty ninety').split(' ');
  if(n<20)return u[n];
  if(n<100){let a=t[Math.floor(n/10)],b=n%10;return !b?a:de?(b===1?'ein':u[b])+'und'+a:a+'-'+u[b]}
  const k=n<1000?100:1000, h=Math.floor(n/k),r=n%k;
  return (de&&h===1?'ein':u[h])+(de?(k===100?'hundert':'tausend'):(k===100?' hundred':' thousand'))+(r?(de?'':' ')+number(r):'');
 };
 return {lang,voice,title,number,prefix:lang==='ru'?'':lang+'-'};
})();
