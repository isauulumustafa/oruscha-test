(async function(){
try {
async function load(name){
 name=Course.prefix+name;
 if(typeof EmbeddedData!=='undefined')return EmbeddedData[name];
 const response=await fetch('./'+name+'.json?v=13.8.11');
 if(!response.ok)throw Error(name+' '+response.status);
 const bytes=await response.arrayBuffer();
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
 if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==ReleaseData[name])throw Error('Invalid release data: '+name);
 return JSON.parse(new TextDecoder().decode(bytes));
}
const [ST,PDATA,GDATA,REFDATA,accentData]=await Promise.all([load('words'),load('phrases'),load('grammar'),Course.lang==='ru'?load('reference-ru'):Promise.resolve([]),Course.lang==='ru'?load('stress-ru'):Promise.resolve({forms:{}})]);
if(!Array.isArray(ST)||!ST.length||new Set(ST.map(w=>w.id)).size!==ST.length||!Array.isArray(PDATA))throw Error('Invalid vocabulary');
const builtinById=new Map(ST.map(w=>[w.id,w]));
const grammarById=new Map(GDATA.map(g=>[g.wordId,g]));
if(!Array.isArray(GDATA)||grammarById.size!==GDATA.length||GDATA.some(g=>!builtinById.has(g.wordId)||typeof g.sentence!=="string"||g.sentence.split("___").length!==2||typeof g.ky!=="string"||typeof g.explanation!=="string"||!Array.isArray(g.options)||g.options.length!==4||new Set(g.options).size!==4||!g.options.includes(g.answer)))throw Error("Invalid grammar data");
const SKILL_MODES=[[0,Course.title+" → кыргызча"],[1,"Кыргызча → "+Course.title.toLowerCase()],[2,"Өз алдынча жазуу"],[3,"Угуп түшүнүү"],[7,"Грамматика"]];
const {exact,idFor:stableId,shuffle:shuf,searchKey:nz}=Vocabulary;
const courseHeadwords=new Set(ST.map(w=>nz(w.ru)));
const refKeys=new Set();
if(!Array.isArray(REFDATA)||REFDATA.some(w=>{const k=nz(w.ru);if(!w||typeof w.ru!=="string"||!Array.isArray(w.ky)||!w.ky.length||w.ky.length>3||w.ky.some(v=>typeof v!=="string"||!v.trim())||!["exact","list"].includes(w.kind)||refKeys.has(k))return true;refKeys.add(k);return false}))throw Error("Invalid reference dictionary");
function refStress(w){
 if(w.learning?.stress)return w.learning.stress;
 const form=accentData.forms[w.ru];
 return Array.isArray(form)?form.join(' / '):form||w.ru;
}
// Promoted course cards take precedence; source reference entries stay intact and validated.
const referenceIndex=REFDATA.filter(w=>!courseHeadwords.has(nz(w.ru))).map(w=>({...w,display:refStress(w),reference:true,rkey:nz(w.ru),kkey:nz(w.ky.join(" ")+" "+(w.learning?.ky||""))}));
const refNames=new Set(referenceIndex.map(w=>w.rkey));
const CATMAP={"Күнүмдүк": "Үй жана күнүмдүк жашоо", "Кыска сөздөр": "Үй жана күнүмдүк жашоо", "Жалпы сөздөр": "Үй жана күнүмдүк жашоо", "Үй": "Үй жана күнүмдүк жашоо", "Үй жана буюмдар": "Үй жана күнүмдүк жашоо", "Ашкана": "Үй жана күнүмдүк жашоо", "Этиштер": "Үй жана күнүмдүк жашоо", "Сын атоочтор": "Үй жана күнүмдүк жашоо", "Түстөр": "Үй жана күнүмдүк жашоо", "Көлөм жана салыштыруу": "Үй жана күнүмдүк жашоо", "Кыймыл жана аракет": "Үй жана күнүмдүк жашоо", "Сапат жана абал": "Үй жана күнүмдүк жашоо", "Эмоциялар": "Эмоциялар жана сезимдер", "Адамдар": "Адамдар жана мамилелер", "Үй-бүлө": "Адамдар жана мамилелер", "Сүйлөшүү жана мамиле": "Адамдар жана мамилелер", "Өзгөрүү жана мамиле": "Адамдар жана мамилелер", "Коом жана маалымат": "Адамдар жана мамилелер", "Тамак-аш": "Тамак-аш жана соода", "Дүкөн": "Тамак-аш жана соода", "Соода": "Тамак-аш жана соода", "Кийим": "Кийим жана буюмдар", "Ден соолук": "Ден соолук жана дене", "Дене мүчөсү": "Ден соолук жана дене", "Билим": "Билим жана университет", "Университет": "Билим жана университет", "Тилдер": "Билим жана университет", "Техника": "Техника жана инженерия", "Инженерия": "Техника жана инженерия", "IT жана санарип": "Техника жана инженерия", "Жумуш": "Жумуш жана бизнес", "Кесиптер": "Жумуш жана бизнес", "Иш жана пландоо": "Жумуш жана бизнес", "Транспорт": "Транспорт жана саякат", "Транспорт жана шаар": "Транспорт жана саякат", "Шаар": "Транспорт жана саякат", "Өлкө жана география": "Транспорт жана саякат", "Эс алуу жана саякат": "Транспорт жана саякат", "Жаратылыш": "Жаратылыш жана аба ырайы", "Жаныбарлар": "Жаратылыш жана аба ырайы", "Убакыт": "Убакыт жана сандар", "Сандар": "Убакыт жана сандар"};
const CATLIST=[...new Set(Object.values(CATMAP)),"Жалпы аракеттер","Сапат жана абал","Байланыш жана жалпы сөздөр"];
const catNorm=c=>CATLIST.includes(c)?c:(CATMAP[c]||CATLIST[0]);
const matchCat=(w,c)=>!c||w.cat===c||false;
const GL={"м":"он · эркек род","ж":"она · ургаачы род","с":"оно · орто род","мн":"они · көптүк","общ":"он/она · жалпы род"};
const sf=Vocabulary.display;
const emoOf=w=>w.emo||"";
const $=i=>document.getElementById(i);
const path=new URL('./',location.href).pathname+(Course.prefix?'#'+Course.lang:'');
const writer=await ProfileStorage.ownWriter(navigator.locks,'oruscha-profile:'+path);
let browserStorage;
try { browserStorage=window.localStorage } catch {}
const store=ProfileStorage.open(browserStorage,path,writer);
const cleanState=profileCleaner(ST,grammarById,SKILL_MODES,catNorm,CATLIST);
let S, broken=store.recovery;
try{S=cleanState(store.data)}catch{broken=true;store.markDamaged();S=cleanState({cards:{}})}
let committed=JSON.stringify(S),storageBlocked=store.blocked||broken||store.legacyChanged();
let index=Vocabulary.create(ST,S.custom);
const W=()=>index.rows;
let membership;
function refreshMembership(){membership={manual:new Set(S.manual),retry:new Set(S.retry),stars:new Set(S.stars)}}
refreshMembership();
function reindex(){index=Vocabulary.create(ST,S.custom)}
const locDay=Learning.day;
const today=()=>locDay(0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function applyTheme(){
 const mode=S.th==="dark"?"dark":"light";
 S.th=mode;
 document.documentElement.setAttribute("data-theme",mode);
 $("thBtn").textContent=mode==="dark"?"☀️":"🌙";
 $("thBtn").title=mode==="dark"?"Жарык режимге өтүү":"Караңгы режимге өтүү";
 $("thBtn").setAttribute("aria-label",$("thBtn").title);
}
$("thBtn").onclick=()=>{S.th=S.th==="dark"?"light":"dark";if(save())applyTheme()};

function logHist(inc=1){
 const t=today();
 S.hist[t]=(S.hist[t]||0)+inc;
}
function logErr(id){
 S.err[id]=(S.err[id]||0)+1;
}
function storageError(message){
  $("storageWarning").hidden=false;$("startClean").hidden=!broken||store.blocked;
  $("ackLegacy").hidden=!store.legacyChanged()||store.blocked;
  if(!message&&store.legacyChanged())message='Эски версияда жаңы прогресс бар. Эски терезени жабыңыз. Эки көчүрмөнү сактап, андан кийин керектүүсүн тандаңыз.';
  $("storageText").textContent=message || (broken?'Профиль окулган жок. Түп нуска сакталды. JSON көчүрүп, файлдан же резервден калыбына келтириңиз.':store.blocked?'Бул терезе окуу режиминде. Башка терезени жаап, кайра ачыңыз.':'Өзгөртүү сакталган жок. Бош орунду текшерип, кайра аракет кылыңыз.');
}
function save(options={}){
  try {
    if(broken&&!options.replace)throw Error();
    const mastered=stats();unlockAchievements(mastered);
    S.course=Course.lang;const next=JSON.stringify(S);
    store.commit(next,options);
    committed=next;broken=false;storageBlocked=false;$("storageWarning").hidden=true;
  } catch(e) {
    S=JSON.parse(committed);reindex();stats();
    storageBlocked=store.blocked||broken||store.legacyChanged();
    storageError(store.conflict?e.message:null);
    return false;
  }
  if(!$("profile").classList.contains("hid"))renderAnalytics();
  return true;
}
window.addEventListener('storage',e=>{
  if(store.legacyChanged()){storageBlocked=true;storageError()}
  else if((e.key===store.key||e.key===null)&&store.blocked)storageError();
});
$("emergencyExport").onclick=()=>$("expBtn").click();
$("storageReload").onclick=()=>location.reload();
function bump(){const t=today();if(S.sk.last!==t){const y=locDay(-1);S.sk.n=S.sk.last===y?S.sk.n+1:1;S.sk.last=t}}
function scoredId(id){const w=index.byId.get(id);return !!w&&!w.unscored}
function stats(){
 refreshMembership();const {manual,retry}=membership;
 const n=Date.now(),t=today(),y=locDay(-1);
 if(S.studyPosition&&S.studyPosition.date!==t)delete S.studyPosition; if(S.nt.d!==t){S.nt={d:t,n:0};S.dailyCorrect=[]}else if(S.dailyCorrect.length)S.nt.n=S.dailyCorrect.filter(id=>(S.notebook[t]||[]).includes(id)).length;
 $("a1").textContent=Course.lang==="ru"?W().length:W().length;
 $("a1Label").textContent="Окуу карточкасы";
 let mastered=0,due=0;
 for(const [id,card] of Object.entries(S.cards)){
   if(manual.has(id)||!scoredId(id))continue;
   if(card.b>=3&&!retry.has(id))mastered++;
   if(card.d<=n&&!(S.retryAt[id]>n))due++;
 }
 $("a2").textContent=mastered;$("a3").textContent=due;
 $("a4").textContent=(S.sk.last===t||S.sk.last===y)?S.sk.n:0;$("rankMini").textContent=rankFor(S.xp)[0];return mastered;
}
const say=text=>AudioPrompt.play(text);
let audioEpoch=0,heard=false,numberEpoch=0,numberHeard=false,grammarOrder=[];
async function playQuestion(){
 const token=++audioEpoch;heard=false;
 const buttons=$('an').querySelectorAll('.ans');buttons.forEach(b=>b.disabled=true);
 const ok=await say(pw.article?sf(pw):pw.ru);
 if(token!==audioEpoch||done||questionMode()!==3)return;
 heard=ok;buttons.forEach(b=>b.disabled=!ok);
 $('fb').textContent=ok?'':'Үн ойногон жок. «Угуу» баскычын кайра басыңыз же тесттин түрүн өзгөртүңүз.';
}
async function playNumber(){
 const token=++numberEpoch;numberHeard=false;$('nck').disabled=true;
 const ok=await say(ruNum(nCur));
 if(token!==numberEpoch||nDone)return;
 numberHeard=ok;$('nck').disabled=!ok;
 $('nfb').textContent=ok?'':'Үн ойногон жок. Кайра угуп көрүңүз.';
}
function isStar(id){return membership.stars.has(id)}
function toggleStar(id){
 if(id==null)return;
 const idx=S.stars.indexOf(id);
 if(idx>=0)S.stars.splice(idx,1);else S.stars.push(id);
 if(!save())return;rd();renderReview();
}
function relatedMeanings(w){
 const rows=index.otherMeanings(w);
 if(!rows.length)return "";
 return '<details class="related"><summary>Башка маанилери · '+rows.length+'</summary>'+rows.map(v=>{const ex=getEx(v);return '<div><strong lang="'+Course.lang+'">'+esc(sf(v))+'</strong> · '+esc(v.pos||'')+'<p>'+esc(v.ky)+'</p>'+(ex?'<span lang="'+Course.lang+'">'+esc(ex.ru)+'</span><p>'+esc(ex.ky)+'</p>':'')+'</div>'}).join("")+'</details>';
}
function getEx(w){return index.exampleFor(w)}
const visibleGloss=w=>w.unscored&&w.reviewNote?w.reviewNote:w.ky;
function grade(id,ok,written=false){
  const old=S.cards[id];
  S.cards[id]=Learning.grade(old,ok,written,Date.now());
  if(!ok)logErr(id);
  bump();logHist(1);return !old;
}
function stateMatch(w,filter){
 const {manual,retry}=membership,id=w.id,card=S.cards[id];
 if(w.unscored && ['known','unknown','new','due','retry','manual'].includes(filter))return false;
 switch(filter){
   case 'all':case '':return true;
   case 'manual':return manual.has(id);
   case 'retry':return retry.has(id);
   case 'new':return !card&&!manual.has(id);
   case 'variants':return index.otherMeanings(w).length>0;
   case 'examples':return !!getEx(w);
   case 'context':return !!w.unscored;
   case 'updated':return w.qualityBatch==='13.7.15';
   case 'known':return !!card&&card.b>=3&&!manual.has(id)&&!retry.has(id);
   case 'unknown':return !!card&&(card.b<3||retry.has(id))&&!manual.has(id);
   case 'due':return !!card&&card.d<=Date.now()&&!manual.has(id)&&!(S.retryAt[id]>Date.now());
   default:return false;
 }
}
const POS=["Аныктагыч","Сан-өлчөм сөз","Зат атооч","Этиш","Сын атооч","Тактооч","Сан атооч","Ат атооч","Жандооч","Байламта","Бөлүкчө","Сырдык сөз","Сөз айкашы","Башка"];
function posMatch(w,p){return !p||(p==="?"?!w.pos:w.pos===p)}
function fillPos(){for(const id of ["dailyPos","pracPos","reviewPos","dpos"]){const el=$(id),v=el.value;el.innerHTML='<option value="">Баары</option>'+POS.map(x=>'<option>'+x+'</option>').join('')+'<option value="?">Такталбаган</option>';el.value=v}}
const PAGE_SIZE=10;
function pager(id,total,page,onPage){const el=$(id),pages=Math.max(1,Math.ceil(total/PAGE_SIZE));el.replaceChildren();if(!total)return;
 const add=(label,target,disabled=false,current=false)=>{const b=document.createElement('button');b.type='button';b.className='page-btn'+(current?' current':'');b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.setAttribute('aria-label',label==='‹'?'Мурунку бет':label==='›'?'Кийинки бет':(target+1)+'-бет');b.onclick=()=>onPage(target);el.append(b)};
 const meta=document.createElement('span');meta.className='page-meta';meta.textContent=(page*PAGE_SIZE+1)+'–'+Math.min(total,(page+1)*PAGE_SIZE)+' / '+total;el.append(meta);add('‹',page-1,page===0);
 const nums=[...new Set([0,Math.max(0,page-1),page,Math.min(pages-1,page+1),pages-1])].sort((a,b)=>a-b);let prev=-1;for(const n of nums){if(n-prev>1){const dot=document.createElement('span');dot.textContent='…';el.append(dot)}add(String(n+1),n,false,n===page);prev=n}add('›',page+1,page===pages-1);
}
function compactRows(rows,offset=0){return rows.map((w,i)=>'<div class="word-row"><span class="m sm">'+(offset+i+1)+'</span><button class="word-detail-link" data-detail="'+esc(w.id)+'" lang="'+Course.lang+'">'+esc(sf(w))+'</button><span>'+esc(visibleGloss(w))+(w.unscored?'<small class="quality-flag">'+(w.reviewContext?'Оңдолду · упайсыз кайра кара':w.provisional?'Талаштуу · тестке кирбейт':'Такталууда · тестке кирбейт')+'</small>':'')+'</span><button class="btn n sm" data-s="'+esc(w.article?sf(w):w.ru)+'" aria-label="Угуу">🔊</button><button class="btn n sm '+(isStar(w.id)?'star-on':'')+'" data-st="'+esc(w.id)+'" aria-label="Кыйын сөз">'+(isStar(w.id)?'★':'☆')+'</button></div>').join('')}
function bindWordRows(el){el.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>showWord(b.dataset.detail));el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s));el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>toggleStar(b.dataset.st))}
const reviewTypes=[['due','◷','Бүгүн кайталоо керек'],['err','×','Ката кеткен сөздөр'],['star','☆','Кыйын сөздөр'],['known','✓','Үйрөнгөн сөздөр']];
if(ST.some(w=>w.unscored))reviewTypes.push(['context','↻','Упайсыз карточкалар']);let reviewType='',reviewPage=0;
function reviewPool(type){return W().filter(w=>type==='star'?isStar(w.id):stateMatch(w,type==='err'?'retry':type)).sort((a,b)=>type==='due'?(S.cards[a.id].d-S.cards[b.id].d):type==='err'?(S.err[b.id]-S.err[a.id]):0)}
function renderReview(){const box=$('reviewGroups');box.innerHTML=reviewTypes.map(([key,ic,label])=>'<button class="review-tile'+(reviewType===key?' selected':'')+'" data-review="'+key+'"><span class="review-icon">'+ic+'</span><span>'+label+'</span><b>'+reviewPool(key).length+'</b><span>›</span></button>').join('');box.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{reviewType=b.dataset.review;reviewPage=0;renderReview();$('reviewTitle').focus()});$('reviewDetail').classList.toggle('hid',!reviewType);if(!reviewType)return;
 const a=reviewPool(reviewType).filter(w=>matchCat(w,$('reviewCat').value)&&posMatch(w,$('reviewPos').value));reviewPage=Math.min(reviewPage,Math.max(0,Math.ceil(a.length/10)-1));const rows=a.slice(reviewPage*10,reviewPage*10+10);$('reviewTitle').textContent=reviewTypes.find(x=>x[0]===reviewType)[2];$('reviewList').innerHTML=compactRows(rows,reviewPage*10)||'<p class="m">Бул тизмеде сөз жок.</p>';bindWordRows($('reviewList'));pager('reviewPager',a.length,reviewPage,n=>{reviewPage=n;renderReview()});const available=rows.filter(w=>!w.unscored);
 const button=$('reviewQuiz');button.disabled=!available.length;button.hidden=reviewType==='context';
 button.textContent=rows.length&&!available.length?'Упайлуу сөз жок':'Бул бет боюнча тест';
 const note=$('reviewNotice');note.hidden=rows.length===available.length;
 note.textContent=note.hidden?'':'Упайсыз сөздү басып, мисалын оку. Анын эски упайы сакталат. Бул беттен тестке кирген сөздөрдүн саны — '+available.length+'.';
 button.onclick=()=>launchQuiz(available);
}
$('reviewBack').onclick=()=>{const from=reviewType;reviewType='';renderReview();$('reviewGroups').querySelector('[data-review="'+from+'"]')?.focus()};$('reviewCat').onchange=$('reviewPos').onchange=()=>{reviewPage=0;renderReview()};
function build(){stats();renderReview()}
let launchingCustom=false;function launchQuiz(rows){rows=testPool(rows,6);if(!rows.length||storageBlocked)return;if(S.session&&!confirm("Учурдагы тесттин ордуна жаңы тест баштайсыңбы?"))return;S.session=null;$('mode').value='6';launchingCustom=true;document.querySelector('[data-p="prac"]').click();launchingCustom=false;startP(rows)}
/* practice */
let skipped=0,skippedIds=[];
let activeMode=6;let PQ=[],pi=0,sc=0,done=false,pw=null,missed=[],quizXP=0,modes=[],lastAnswer=null,optionIds=[];
const questionMode=()=>activeMode===6?(modes[pi]??0):activeMode;
const canWrite=w=>index.canWrite(w);
function testPool(rows,mode){
 if(mode===7)return rows;
 const pool=rows.filter(w=>!w.unscored && (mode===2?canWrite(w):(mode===0||mode===3)?!index.ambiguous(w):true));
 // Preserve a due or retry ID over a redundant, unseen card.
 const priority=w=>membership.retry.has(w.id)?2:stateMatch(w,'due')?1:0;
 return index.distinct(index.duplicates.size?pool.sort((a,b)=>priority(b)-priority(a)):pool);
}
function blitzPool(){return testPool(W(),$("bKind").value==="write"?2:1)}

function smartMode(w){if(index.ambiguous(w))return canWrite(w)&&(S.skills[w.id]&2)?2:1;const bits=S.skills[w.id]||0;if(!(bits&1))return 0;if(!(bits&2))return 1;if(!(bits&4)&&canWrite(w))return 2;if(!(bits&8))return ("speechSynthesis" in window)?3:1;return canWrite(w)?2:1;}
function snapshot(){S.session=PQ.length&&pi<PQ.length?{ids:PQ.map(w=>w.id),mode:activeMode,pi,sc,skipped,skippedIds,xp:quizXP,missed:missed.map(w=>w.id),modes,answer:lastAnswer,options:optionIds,grammarOrder}:null;}
function resumeP(){const a=S.session;if(!a)return false;const by=index.byId;
 // Keep the score and answered items. Exclude unresolved future cards from older sessions.
 const incompatible=(id,i)=>{
   const w=by.get(id);if(!w||w.unscored)return true;
   return a.mode!==6&&((a.mode===0||a.mode===3)&&index.ambiguous(w)||a.mode===2&&!canWrite(w));
 };
 if(a.mode!==7 && a.ids.some(incompatible)){
   const keep=a.ids.map((id,i)=>i<a.pi||(i===a.pi&&a.answer!==null)||!incompatible(id,i));
   a.ids=a.ids.filter((_,i)=>keep[i]);a.modes=a.modes.filter((_,i)=>keep[i]);
   if(!keep[a.pi])a.options=[];
   if(a.pi>=a.ids.length){S.session=null;return false}
 }
 if(a.mode===6)a.modes=a.modes.map((m,i)=>{const w=by.get(a.ids[i]);return i>=a.pi&&!(i===a.pi&&a.answer!==null)&&w&&((m===0||m===3)&&index.ambiguous(w)||m===2&&!canWrite(w))?1:m});
 if(!a.ids.every(id=>by.has(id))){S.session=null;return false}activeMode=a.mode;$("mode").value=String(a.mode);syncQuizFilters();$("numBox").classList.add("hid");$("blitzBox").classList.add("hid");$("quizBox").classList.remove("hid");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;PQ=a.ids.map(id=>by.get(id));pi=a.pi;sc=a.sc;skipped=a.skipped||0;skippedIds=a.skippedIds||[];quizXP=a.xp;missed=a.missed.map(id=>by.get(id)).filter(Boolean);modes=a.modes;lastAnswer=a.answer;optionIds=a.options;grammarOrder=a.grammarOrder||[];q(true);return true;}
function buildDeck(base,size,smart){return Practice.deck(base,size,smart,S,today(),Date.now())}
function filteredPool(){
 const topic=$('ptopic').value,pos=$('pracPos').value,stars=$('starOnlyPrac').checked?new Set(S.stars):null;
 const base=topic?(index.categories.get(topic)||[]):W();
 return pos||stars?base.filter(w=>posMatch(w,pos)&&(!stars||stars.has(w.id))):base;
}
function grammarDeck(base,size,onlyRetry=false){
 const records=S.grammarStats;
 const pool=base.filter(w=>grammarById.has(w.id)&&!(records[w.id]?.next>Date.now())&&(!onlyRetry||records[w.id]?.needs));
 return shuf(pool).sort((a,b)=>{const x=records[a.id],y=records[b.id];return Number(!!y?.needs)-Number(!!x?.needs)||(x?.last||0)-(y?.last||0)}).slice(0,size);
}
function syncQuizFilters(){const m=+$('mode').value;$('stdOpts').classList.toggle('hid',m===4||m===5);$('dueLabel').textContent=m===7?'Ката кеткен сүйлөмдөр гана':'Кайталоо керек болгон сөздөр гана';}
function startP(customList=null){
 if(storageBlocked){storageError();return}
 audioEpoch++;numberEpoch++;stopBlitz();
 const m=activeMode=+$("mode").value;$("quizOptions").hidden=true;$("quizSettings").setAttribute("aria-expanded","false");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;
 const isNum=m===4,isBlitz=m===5;S.session=null;
 $("numBox").classList.toggle("hid",!isNum);
 $("blitzBox").classList.toggle("hid",!isBlitz);
 $("quizBox").classList.toggle("hid",isNum||isBlitz);
 syncQuizFilters();
 if(isNum){if(!save())return;nOk=nAll=0;nScore();nNext();return}
 if(isBlitz){if(!save())return;prepBlitz();return}

 $("missWrap").classList.add("hid");$("rsmiss").classList.add("hid");
 const n=Date.now(),pool=filteredPool();quizXP=0;$("quizOptions").hidden=true;$("quizSettings").setAttribute("aria-expanded","false");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;
 const size=+$('quizSize').value||10,base=testPool(pool,m);if(m===2)$("quizMeta").textContent+=" · Бир маанилүү тапшырмалар";
 if(m===7)PQ=grammarDeck(Array.isArray(customList)?customList:pool,size,$("dueOnly").checked);
 else if(Array.isArray(customList))PQ=shuf(testPool(customList,m));
 else if($("dueOnly").checked)PQ=base.filter(x=>stateMatch(x,'due')).sort((a,b)=>S.cards[a.id].d-S.cards[b.id].d).slice(0,size);
 else PQ=buildDeck(base,size,m===6);
 modes=PQ.map(w=>m===6?smartMode(w):m);pi=0;sc=0;skipped=0;skippedIds=[];missed=[];lastAnswer=null;optionIds=[];q();snapshot();if(!save())restoreQuiz();
}

function renderWriteInput(inputId, btnId, onCheck, targetWord){
 const hint=targetWord.requireCorrectForm?sf(targetWord):targetWord.ru;
 const chars=[...new Set([...(targetWord.caseSensitive?hint:exact(hint))].filter(ch=>/\p{L}/u.test(ch)))];
 const hintChips=shuf(chars).slice(0,6);
 return '<input id="'+inputId+'" lang="'+Course.lang+'" aria-label="' + Course.title + ' жооп" enterkeyhint="done" autocomplete="off" autocapitalize="off" placeholder="' + Course.title + ' жаз…">'
  +(hintChips.length?'<div class="hint-row"><span class="m sm" style="align-self:center">Тамга жардам:</span>'+hintChips.map(c=>'<button type="button" class="hchip" data-ch="'+esc(c)+'">'+esc(c)+'</button>').join("")+'</div>':"")
  +'<button class="btn" id="'+btnId+'" style="margin-top:8px;width:100%">Текшерүү</button>';
}
function bindChips(container, inputEl){
 container.querySelectorAll("[data-ch]").forEach(btn=>{
  btn.onclick=()=>{if(inputEl.disabled)return;
    const start=inputEl.selectionStart??inputEl.value.length,end=inputEl.selectionEnd??start;
    inputEl.setRangeText(btn.dataset.ch,start,end,"end");inputEl.dispatchEvent(new Event("input",{bubbles:true}));inputEl.focus()};
 });
}

function choices(word){return index.choices(word)}
function q(resume=false){audioEpoch++;heard=false;if(!resume){lastAnswer=null;optionIds=[];grammarOrder=[]}
 $("grammarHint").hidden=true;$("grammarHint").textContent="";$("qw").classList.remove("sentence-question");$("quizProgress").value=PQ.length?Math.min(100,pi/PQ.length*100):0;$("qsp").hidden=false;done=false;$("missWrap").classList.add("hid");$("fb").textContent="";$("nq").classList.remove("hid");$("rs").classList.add("hid");$("rsmiss").classList.add("hid");
 if(!PQ.length){$("qemo").classList.add("hid");$("qsp").classList.add("hid");$("qw").textContent=activeMode===7?"Бул шартка ылайык сүйлөм жок":"Бул шартка ылайык сөз жок";$("an").innerHTML="";$("qp").textContent="0 / 0";$("qs").textContent="Упай: 0";$("nq").classList.add("hid");$("rs").classList.remove("hid");return;}
 if(pi>=PQ.length){
  $("qemo").classList.add("hid");
  $("qw").textContent=(PQ.length>skipped?Math.round(sc/(PQ.length-skipped)*100)+"%":"Бааланган жооп жок");$("qsp").hidden=true;$("an").innerHTML="";$("fb").textContent=sc+" туура · "+(PQ.length-skipped-sc)+" ката · "+skipped+" өткөрүлдү · +"+quizXP+" XP";done=true;pw=null;$("qp").textContent=PQ.length+" / "+PQ.length;
  $("qp").style.setProperty("--p","100%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
  $("nq").classList.add("hid");$("rs").classList.remove("hid");
  if(missed.length){
   $("rsmiss").classList.add("hid");
   $("missWrap").classList.remove("hid");
   $("missWrap").textContent="Ката кеткен "+missed.length+(activeMode===7?" сүйлөм кийинки грамматика тесттерине кошулат.":" сөз кийинки ылайыктуу тесттерге кошулат.");
  }
  return;
 }
 pw=PQ[pi];const m=questionMode();
 const em=emoOf(pw);
 $("qemo").textContent=em;$("qemo").classList.add("hid");
 $("qp").textContent=(pi+1)+" / "+PQ.length;$("qs").textContent="Туура: "+sc;
 $("qp").style.setProperty("--p",(pi/PQ.length*100)+"%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
 if(m===7){const g=grammarById.get(pw.id);$("qw").textContent=g.sentence;$("qw").classList.add("sentence-question");$("grammarHint").hidden=false;$("grammarHint").textContent=g.ky;$("qsp").classList.add("hid");optionIds=[];grammarOrder=Practice.grammarOrder(g.options,grammarOrder);$("an").innerHTML=grammarOrder.map(v=>'<button class="ans" data-grammar="'+esc(v)+'" lang="'+Course.lang+'">'+esc(v)+'</button>').join("");$("an").querySelectorAll("button").forEach(b=>b.onclick=()=>fin(b.dataset.grammar));if(resume&&lastAnswer!==null)paintAnswer(lastAnswer===g.answer,lastAnswer);return}
 if(m===3){$("qw").textContent="🎧 Ук жана танда";$("qsp").classList.remove("hid")}
 else{$("qw").textContent=m===0?sf(pw):pw.ky+(pw.pos?" · "+pw.pos:"");$("qsp").classList.toggle("hid",m!==0)}
 if(m===2){
  $("an").innerHTML=renderWriteInput("ti","tc",()=>fin($("ti").value),pw);
  const ti=$("ti");
  bindChips($("an"),ti);
  $("tc").onclick=()=>fin(ti.value);
  ti.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!e.repeat)fin(ti.value)};
  if(!matchMedia("(pointer: coarse)").matches)ti.focus();if(resume&&lastAnswer!==null){ti.value=lastAnswer;const marked=!missed.some(w=>w.id===pw.id);
    paintAnswer(marked,lastAnswer);
    if(marked!==writeOK(lastAnswer,pw))$("fb").textContent="Мурунку упай сакталды. Азыркы туура жооп: "+sf(pw)}return
 }
 const by=index.byId;const o=resume&&index.validOptions(optionIds,pw)?optionIds.map(id=>by.get(id)).filter(Boolean):shuf(choices(pw));optionIds=o.map(w=>w.id);
 const showRu=m===1;
 $("an").innerHTML=o.map(c=>'<button class="ans" data-i="'+esc(c.id)+'">'+esc(showRu?sf(c):c.ky)+'</button>').join("");
 $("an").querySelectorAll("button").forEach(b=>b.onclick=()=>fin(b.dataset.i,b));if(resume&&lastAnswer!==null)paintAnswer(lastAnswer===pw.id,lastAnswer);else if(m===3)playQuestion()
}
function writeOK(v,w){return index.answersMatch(v,w)}
function recordMode(m,ok){const t=S.modeStats[m];if(t){t.total++;if(ok)t.correct++}}
function finishGrammar(v){const g=grammarById.get(pw.id);if(!g||!g.options.includes(v))return;const id=pw.id,ok=v===g.answer,prevRank=rankFor(S.xp)[0];lastAnswer=v;const rec=S.grammarStats[id]||{total:0,correct:0,needs:0,last:0};rec.total++;rec.last=Date.now();S.answers++;recordMode(7,ok);if(ok){sc++;S.correct++;rec.correct++;const step=Learning.correction(rec.needs,rec.next||0,true,Date.now());rec.needs=step.stage;rec.next=step.deadline;if(!((S.earned[id]||0)&32)){S.earned[id]=(S.earned[id]||0)|32;S.xp+=5;quizXP+=5}}else{rec.needs=2;rec.next=0;if(!missed.some(w=>w.id===id))missed.push(pw)}S.grammarStats[id]=rec;bump();logHist(1);snapshot();if(!save()){restoreQuiz(v);return}if(rankFor(S.xp)[0]!==prevRank)announceRank(rankFor(S.xp)[0]);paintAnswer(ok,v)}
function restoreQuiz(input){
  if(!resumeP()){PQ=[];pi=0;pw=null;q()}
  if(typeof input==='string'&&questionMode()===2&&$('ti'))$('ti').value=input;
  storageError();
}
function fin(v,b,confirmError=false){
 if(done||!pw||storageBlocked||pw.unscored)return;const m=questionMode();if(m===3&&!heard)return;if(m===7){finishGrammar(v);return}if(m===2&&!String(v).trim())return;if(m!==2&&!optionIds.includes(String(v)))return;const ok=m===2?writeOK(v,pw):v===pw.id;
 if(m===2&&!ok&&!confirmError){
   const current=pw.id;
   $('ti').oninput=()=>{if(!done&&pw?.id===current)$('fb').textContent='';};
   $('fb').textContent='Жооп дал келген жок. Кайра жаз же катаны белгилеп, туура жоопту көр. Упай өзгөргөн жок. ';
   const button=document.createElement('button');button.className='btn n sm';button.textContent='Ката катары белгилөө';
   const skip=document.createElement('button');skip.className='btn n sm';skip.textContent='Упайсыз өткөрүү';
   skip.onclick=()=>{if(done||pw?.id!==current)return;skippedIds.push(current);skipped++;pi++;q();snapshot();if(!save())restoreQuiz(v)};
   button.onclick=()=>{if(pw?.id===current&&$('ti').value===v)fin(v,null,true)};$('fb').append(skip,button);return;
 }
 lastAnswer=String(v);if(ok)sc++;else if(!missed.some(x=>x.id===pw.id))missed.push(pw);
 const id=pw.id,wasRetry=S.retry.includes(id),prevRank=rankFor(S.xp)[0],old=S.cards[id],due=!old||old.d<=Date.now(),oldBox=old?.b||0;S.answers++;recordMode(m,ok);
 if(ok){S.correct++;S.skills[id]=(S.skills[id]||0)|(1<<m);if(wasRetry){
   const next=Learning.correction(S.retryHits[id]?1:2,S.retryAt[id]||0,true,Date.now());
   if(next.stage){S.retryHits[id]=1;S.retryAt[id]=next.deadline}
   else{S.retry=S.retry.filter(x=>x!==id);delete S.retryHits[id];delete S.retryAt[id]}
  }if(S.nt.d!==today()){S.nt={d:today(),n:0};S.dailyCorrect=[]}if((S.notebook[today()]||[]).includes(id)&&!S.dailyCorrect.includes(id)){S.dailyCorrect.push(id);S.nt.n=S.dailyCorrect.length}}
 else{S.retry=S.retry.filter(x=>x!==id);S.retry.push(id);delete S.retryHits[id];delete S.retryAt[id];S.manual=S.manual.filter(x=>x!==id);S.skills[id]=(S.skills[id]||0)&~(1<<m)}
 grade(id,ok,m===2);if(ok){let flags=S.earned[id]||0,gain=0;const reward=(bit,n)=>{if(!(flags&bit)){flags|=bit;gain+=n}};if(!S.manual.includes(id)){reward(1,5);if(m===2)reward(2,10);if(wasRetry&&!S.retry.includes(id))reward(4,10);if(due&&oldBox>=1)reward(8,5);if(S.cards[id]?.b>=3&&!S.retry.includes(id))reward(16,20)}if(flags)S.earned[id]=flags;S.xp+=gain;quizXP+=gain}
 snapshot();if(!save()){restoreQuiz(v);return}if(rankFor(S.xp)[0]!==prevRank)announceRank(rankFor(S.xp)[0]);paintAnswer(ok,lastAnswer);if(m!==3)say(pw.article?sf(pw):pw.ru)
}
function paintAnswer(ok,v){done=true;const m=questionMode();$("quizProgress").value=(pi+1)/PQ.length*100;$("qs").textContent="Туура: "+sc;$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");$("qp").style.setProperty("--p",((pi+1)/PQ.length*100)+"%");if(m===7){const g=grammarById.get(pw.id);$("an").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.grammar===g.answer)x.classList.add("c");else if(!ok&&x.dataset.grammar===v)x.classList.add("x")});$("fb").textContent=(ok?"Туура! ":"Туура жооп: "+g.answer+". ")+g.explanation;$("qw").textContent=g.sentence.replace("___",g.answer);$("qsp").classList.remove("hid");return}if(m===2){$("ti").disabled=true;$("tc").disabled=true;$("fb").textContent=ok?"Туура!":"Туура жооп: "+sf(pw)}else{$("an").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.i===pw.id)x.classList.add("c");else if(!ok&&x.dataset.i===v)x.classList.add("x")});$("fb").textContent=ok?"Туура!":"Туура жооп: "+(m===1?sf(pw):pw.ky)}
 const example=getEx(pw);
 if(example){
   const line=document.createElement('span');line.className='worked-example';
   const source=document.createElement('strong');source.lang=Course.lang;source.textContent=example.ru;
   const gloss=document.createElement('span');gloss.textContent=example.ky;
   line.append(source,gloss);$('fb').append(line);
 }
}
$("nq").onclick=()=>{if(!done||storageBlocked){$("fb").textContent=storageBlocked?"Прогресс сакталбай жатат. Профилди текшер.":"Адегенде жооп бер.";return}pi++;q();snapshot();if(!save())restoreQuiz()};
$("rs").onclick=()=>startP();$("rsmiss").onclick=()=>startP([...missed]);
$("mode").onchange=syncQuizFilters;$("quizSettings").onclick=()=>{const el=$("quizOptions");el.hidden=!el.hidden;$("quizSettings").setAttribute("aria-expanded",String(!el.hidden))};$("applyQuiz").onclick=()=>{if(S.session&&!confirm("Учурдагы тестти алмаштырасыңбы?"))return;S.quizSize=+$("quizSize").value;startP()};$("exitQuiz").onclick=()=>document.querySelector('[data-p="daily"]').click();
$("qsp").onclick=()=>{if(pw){if(questionMode()===7){const g=grammarById.get(pw.id);if(done&&g)say(g.sentence.replace("___",g.answer))}else if(questionMode()===3&&!done)playQuestion();else say(pw.article?sf(pw):pw.ru)}};

/* 60s blitz mode (isolated from SRS & daily goal) */
let bDeadline=0,bNext=null,bTimer=null,bSec=60,bScore=0,bDeck=[],bCur=null,bActive=false,bLocked=false;
function stopBlitz(){clearTimeout(bNext);bNext=null;if(bTimer!==null){clearInterval(bTimer);bTimer=null}bActive=false}
function curBest(){return +($("bKind").value==="write"?S.blitz.write:S.blitz.mc)||0}
function prepBlitz(){
 stopBlitz();bSec=60;bScore=0;bLocked=false;bCur=null;
 $("bTime").textContent="⏱ 60 сек";$("bScore").textContent="Туура: 0";$("bBest").textContent="Рекорд: "+curBest();
 $("bEmo").classList.add("hid");$("bw").textContent="Баштоону бас";$("bsp").classList.add("hid");
 $("bArea").innerHTML="";$("bfb").textContent="";
}
function startBlitz(){
 if(storageBlocked){storageError();return}
 stopBlitz();bDeadline=performance.now()+60000;bSec=60;$("bTime").textContent="⏱ 60 сек";bScore=0;bActive=true;bLocked=false;
 bDeck=shuf(blitzPool());
 $("bScore").textContent="Туура: 0";$("bBest").textContent="Рекорд: "+curBest();$("bfb").textContent="";
 nextBlitzWord();
 bTimer=setInterval(()=>{
  bSec=Math.max(0,Math.ceil((bDeadline-performance.now())/1000));
  $("bTime").textContent="⏱ "+bSec+" сек";
  if(bSec<=0){finishBlitz()}
 },1000);
}
function finishBlitz(){
 if(!bActive)return;stopBlitz();bSec=0;$("bTime").textContent="⏱ 0 сек";
 const kind=$("bKind").value;
 if(bScore>curBest()){
  if(kind==="write")S.blitz.write=bScore;else S.blitz.mc=bScore;
  if(!save()){$("bArea").innerHTML="";$("bfb").textContent="Рекорд сакталган жок.";return}
  $("bfb").textContent="🏆 Жаңы рекорд: "+bScore+"! (Негизги прогресс өзгөргөн жок)";
 }else{
  $("bfb").textContent="Убакыт бүттү! Жыйынтык: "+bScore+" сөз. Рекорд: "+curBest();
 }
 $("bBest").textContent="Рекорд: "+curBest();
 $("bArea").innerHTML="";$("bsp").classList.add("hid");
}
function nextBlitzWord(){
 if(!bActive)return;
 if(performance.now()>=bDeadline){finishBlitz();return}
 if(!bDeck.length)bDeck=shuf(blitzPool());if(!bDeck.length){stopBlitz();return}
 bCur=bDeck.pop();bLocked=false;
 const em=emoOf(bCur);
 $("bEmo").textContent=em;$("bEmo").classList.add("hid");
 $("bw").textContent=bCur.ky+(bCur.pos?" · "+bCur.pos:"");
 $("bsp").classList.remove("hid");
 const kind=$("bKind").value;
 if(kind==="write"){
  $("bArea").innerHTML=renderWriteInput("bti","btc",()=>{},bCur);
  const bti=$("bti");bindChips($("bArea"),bti);
  const checkW=()=>{
   if(!bActive||bLocked||!bti.value.trim())return;if(performance.now()>=bDeadline){finishBlitz();return}bLocked=true;
   const ok=writeOK(bti.value,bCur);
   if(ok){bScore++;$("bScore").textContent="Туура: "+bScore;$("bfb").textContent="✓ Туура: "+sf(bCur)}
   else{$("bfb").textContent="✕ Туурасы: "+sf(bCur)}
   bNext=setTimeout(nextBlitzWord,380);
  };
  $("btc").onclick=checkW;bti.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!e.repeat)checkW()};bti.focus();
 }else{
  const all=W();
  const o=choices(bCur);
  $("bArea").innerHTML=o.map(c=>'<button class="ans" data-bi="'+esc(c.id)+'">'+esc(sf(c))+'</button>').join("");
  $("bArea").querySelectorAll("button").forEach(btn=>{
   btn.onclick=()=>{
    if(!bActive||bLocked)return;if(performance.now()>=bDeadline){finishBlitz();return}bLocked=true;
    const ok=btn.dataset.bi===bCur.id;
    btn.classList.add(ok?"c":"x");
    if(ok){bScore++;$("bScore").textContent="Туура: "+bScore;$("bfb").textContent="✓ Туура"}
    else{$("bfb").textContent="✕ Туурасы: "+sf(bCur)}
    bNext=setTimeout(nextBlitzWord,350);
   };
  });
 }
}
$("bStart").onclick=startBlitz;
$("bKind").onchange=prepBlitz;
$("bsp").onclick=()=>bCur&&say(bCur.article?sf(bCur):bCur.ru);

/* weekly stats & difficult words */
function renderSkills(){
 const rows=SKILL_MODES.map(([m,label])=>{const t=S.modeStats[m],pct=t.total?Math.round(100*t.correct/t.total):null;return {m,label,...t,pct}});
 $("skillStats").innerHTML=rows.map(t=>'<div class="skill-row"><div class="skill-label"><span>'+esc(t.label)+'</span><b>'+(t.pct===null?'—':t.pct+'%')+'</b></div>'+(t.pct===null?'<div class="m sm">Маалымат жок</div>':'<progress max="100" value="'+t.pct+'" aria-label="'+esc(t.label)+'"></progress><div class="m sm">'+t.correct+' / '+t.total+' туура'+(t.total<5?' · маалымат аз':'')+'</div>')+'</div>').join('');
 const ready=rows.filter(t=>t.total>=5).sort((a,b)=>a.pct-b.pct),weak=ready[0];
 $("skillAdvice").textContent=!weak?'Сунуш үчүн бир режимде кеминде 5 жооп бер.':weak.pct<80?'Көбүрөөк машыгуу сунушталат: '+weak.label+'.':'Текшерилген көндүмдөр жакшы. Азыраак машыккан режимдерди да колдон.';
 const recs=Object.entries(S.grammarStats),pending=recs.filter(([,v])=>v.needs).length;
 const top=recs.filter(([,v])=>v.total>v.correct).sort((a,b)=>(b[1].total-b[1].correct)-(a[1].total-a[1].correct)).slice(0,5);$("grammarErrors").hidden=!top.length;$("grammarErrorList").innerHTML=top.map(([id,v])=>'<p class="sm">'+esc(grammarById.get(id).sentence)+' · '+(v.total-v.correct)+' ката'+(v.needs?' · кайталоо керек':'')+'</p>').join("");
 $("grammarSummary").textContent='Грамматика: '+recs.length+' / '+GDATA.length+' тапшырма сыналды · '+pending+' кайталоо керек.';
}
function renderAnalytics(){
 renderProfile();renderSkills();const days=[];
 for(let i=6;i>=0;i--){const d=locDay(-i);days.push({d,lbl:d.slice(5),v:S.hist[d]||0})}
 const mx=Math.max(1,...days.map(x=>x.v));
 $("wkChart").innerHTML=days.map(x=>{
  const pct=Math.round(x.v/mx*100);
  return '<div class="wk-col"><span class="wk-v">'+x.v+'</span><div class="wk-bar" style="height:'+pct+'%"></div><span class="wk-d">'+x.lbl+'</span></div>';
 }).join("");

 const byId=index.byId;
 const topErr=Object.entries(S.err).filter(([id])=>scoredId(id)).sort((a,b)=>b[1]-a[1]).slice(0,6)
  .map(([id,cnt])=>({w:byId.get(id),cnt})).filter(x=>x.w);
 if(!topErr.length){
  $("errBox").innerHTML="<span class='m sm'>Азырынча ката статистикасы бош. Машыгуу учурунда ката кеткен сөздөр ушул жерде көрүнөт.</span>";
 }else{
  $("errBox").innerHTML="<b>Көп ката кеткен сөздөр:</b><div style='margin-top:6px'>"+topErr.map(x=>"<div class='sm'>• <b>"+esc(sf(x.w))+"</b> ("+esc(visibleGloss(x.w))+") — <span class='m'>"+esc(x.w.cat)+", "+x.cnt+" ката</span></div>").join("")+"</div>";
 }
}

/* phrases */
function initPhrases(){
 $("phraseTotal").textContent=PDATA.reduce((sum,g)=>sum+g.items.length,0)+" фраза · угуп, үн чыгарып кайтала";
 $("pcat").innerHTML='<option value="">Бардык темалар</option>'+PDATA.map((g,i)=>'<option value="'+i+'">'+esc(g.cat)+'</option>').join("");
 renderPhrases();
}
let phrasePage=0;
function renderPhrases(){
 const q=nz($("pse").value),ci=$("pcat").value;
 const groups=ci===""?PDATA:[PDATA[+ci]].filter(Boolean);
 const rows=[];
 groups.forEach(g=>g.items.forEach(it=>{if(!q||nz(it.ru).includes(q)||nz(it.ky).includes(q))rows.push({...it,cat:g.cat})}));
 phrasePage=Math.min(phrasePage,Math.max(0,Math.ceil(rows.length/10)-1));
 $("plist").innerHTML=rows.slice(phrasePage*10,phrasePage*10+10).map(it=>'<div class="phr"><div><b lang="'+Course.lang+'">'+esc(it.ru)+'</b><span>'+esc(it.ky)+'</span>'+(ci===""?'<div class="m sm" style="margin-top:2px">'+esc(it.cat)+'</div>':"")+'</div><button class="btn n sm" data-ps="'+esc(it.ru)+'">🔊 Угуу</button></div>').join("")||'<p class="m">Фраза табылган жок.</p>';
 $("plist").querySelectorAll("[data-ps]").forEach(b=>b.onclick=()=>say(b.dataset.ps));pager("phrasePager",rows.length,phrasePage,n=>{phrasePage=n;renderPhrases()});
}
// Situation practice: read five phrases aloud, then choose their meaning. No XP is awarded.
$("phraseTrain").onclick=()=>{
 const ci=$("pcat").value,group=ci===""?PDATA[Math.floor(Math.random()*PDATA.length)]:PDATA[+ci],rows=shuf(group.items.slice()).slice(0,5);
 const all=PDATA.flatMap(g=>g.items),d=document.createElement('dialog');d.className='word-dialog';d.setAttribute('aria-label',group.cat);
 const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
 const target=t=>{const n=el('h2',t);n.lang=Course.lang;return n},close=()=>{const b=el('button','Жабуу','btn n sm');b.onclick=()=>d.close();return b};let at=0,right=0;
 function learn(){const it=rows[at],listen=el('button','🔊 Угуу','btn n sm'),next=el('button',at+1<rows.length?'Кийинки фраза':'Текшерүүгө өтүү','btn');listen.onclick=()=>say(it.ru);next.onclick=()=>{if(++at<rows.length)learn();else{at=0;test()}};d.replaceChildren(el('p',group.cat+' · '+(at+1)+' / '+rows.length,'m sm'),target(it.ru),el('p',it.ky),listen,next,close())}
 function test(){
  if(at>=rows.length){const again=el('button','Кайра машыгуу','btn');again.onclick=()=>{at=0;right=0;learn()};d.replaceChildren(el('h2',right+' / '+rows.length+' туура'),again,close());return}
  const it=rows[at],used=new Set([it.ky]),opts=[it],box=[];for(const x of shuf([...group.items,...all])){if(opts.length===4)break;if(!used.has(x.ky)){used.add(x.ky);opts.push(x)}}
  const next=el('button','Улантуу','btn');next.hidden=true;next.onclick=()=>{at++;test()};
  for(const x of shuf(opts)){const b=el('button',x.ky,'ans');b.type='button';b.onclick=()=>{if(x===it){right++;b.classList.add('c')}else{b.classList.add('x');box.find(v=>v.x===it).b.classList.add('c')}box.forEach(v=>v.b.disabled=true);next.hidden=false;next.focus()};box.push({x,b})}
  d.replaceChildren(el('p','Мааниси кайсы? '+(at+1)+' / '+rows.length,'m sm'),target(it.ru),...box.map(v=>v.b),next,close());
 }
 d.onclose=()=>{window.speechSynthesis?.cancel();d.remove()};document.body.append(d);learn();d.showModal();
};
$("pcat").onchange=$("pse").oninput=()=>{phrasePage=0;renderPhrases()};

/* dict */
function cats(){return CATLIST}
function fillT(){categoryOptions("ptopic")}
function categoryOptions(id,all=true){const el=$(id),v=el.value;el.innerHTML=(all?'<option value="">Бардык темалар</option>':'')+cats().map(c=>'<option value="'+esc(c)+'">'+esc(c)+' ('+(index.categories.get(c)?.length||0)+')</option>').join("");if(cats().includes(v))el.value=v}
function fillC(){fillT();for(const id of ["dc","reviewCat","dailyCat"])categoryOptions(id);categoryOptions("nc",false)}
let dictPage=0,dictTimer,releaseOnly=false;
document.querySelectorAll('#dstar option[value="updated"]').forEach(el=>{el.hidden=Course.lang==='ru'});
$("dictRepeats").onchange=()=>{dictPage=0;rd()};
$("deArticleNote").hidden=Course.lang!=="de";
const newReleaseRows=ST.filter(w=>["13.8.0","13.8.5"].includes(w.wordBatch));const newReleaseIds=new Set(newReleaseRows.map(w=>w.id));
function rd(){
 const t=nz($("se").value),c=$("dc").value,stOnly=$("dstar").value,pos=$("dpos").value;
 const tier=Course.lang==="ru"?$("dictTier").value:"learn";
 const learning=tier==="ref"?[]:W().filter(w=>(!releaseOnly||newReleaseIds.has(w.id))&&matchCat(w,c)&&(stOnly==="1"?isStar(w.id):stateMatch(w,stOnly))&&(!pos||(pos==="?"?!w.pos:w.pos===pos))&&index.matches(w,t));
 const customKeys=new Set(S.custom.map(w=>nz(w.ru)));
 const existingReference=referenceIndex.filter(w=>!customKeys.has(w.rkey));
 const ref=tier==="learn"||c||stOnly||pos?[]:existingReference.filter(w=>w.learning).filter(w=>w.rkey.includes(t)||w.kkey.includes(t));
 const visible=(stOnly&&!["variants","examples","updated"].includes(stOnly))||releaseOnly||$("dictRepeats").checked?learning:index.distinct(learning);
 const a=[...visible,...ref];
 $("repeatRow").hidden=!index.duplicates.size;
 $("repeatNote").textContent=learning.length>visible.length?" · "+(learning.length-visible.length)+" кайталанма жашырылды":"";
 if(t)a.sort((a,b)=>{
   const rank=w=>{const s=index.search.get(w.id);return (s?[s.ru,s.full,s.ky,...s.aliases]:[w.rkey,w.kkey]).includes(t)?0:1};
   return rank(a)-rank(b);
 });
 $('dictRelease').setAttribute('aria-pressed',String(releaseOnly));$('dictReleaseStatus').textContent=releaseOnly?'Акыркы топтом · '+a.length+' жазуу':'';
 if(Course.lang==="ru")$("dictCorpusCount").textContent=W().length+" негизги сөз · "+existingReference.filter(w=>w.learning).length+" кошумча сөз"+((c||stOnly||pos)&&tier!=="learn"?" · чыпкалар окуу сөздөрүнө гана тиешелүү":"");
 const cIds=new Set(S.custom.map(x=>x.id));
 dictPage=Math.min(dictPage,Math.max(0,Math.ceil(a.length/10)-1));
 $('dictSummary').textContent=(c||'Бардык темалар')+' · '+a.length+' жазуу';
 $('dictActive').textContent=[a.length+' жазуу',c,pos&&pos!=='?'?pos:'',stOnly?$('dstar').selectedOptions[0].textContent:''].filter(Boolean).join(' · ');
 $('wl').innerHTML=a.slice(dictPage*10,dictPage*10+10).map((w,i)=>w.reference?'<article class="reference-row"><span class="m sm">'+(dictPage*10+i+1)+'</span><div><button type="button" class="word-detail-link" data-ext-word="'+esc(w.ru)+'" lang="ru">'+esc(w.display)+'</button><span class="reference-note">'+(w.learning?"Окууга ылайыкталган · редакциялык сунуш":"Маалымдама · Юдахин · текшерүү керек")+'</span></div><span lang="ky">'+esc(w.learning?.ky||w.ky.join("; "))+'</span></article>':compactRows([w],dictPage*10+i)+(cIds.has(w.id)?'<button class="btn r sm" data-del="'+esc(w.id)+'">Жеке сөздү өчүрүү</button>':'')).join('')||'<p class="m">Табылган жок.</p>';
 pager('dictPager',a.length,dictPage,n=>{dictPage=n;rd()});bindWordRows($('wl'));
 $("wl").querySelectorAll("[data-ext-word]").forEach(b=>b.onclick=()=>openExtended(b.dataset.extWord));
 $("wl").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
  const id=b.dataset.del;
  if(!confirm("Бул жеке сөздү өчүрөсүңбү?"))return;S.custom=S.custom.filter(x=>x.id!==id);if(builtinById.has(id)){if(!save())return;reindex();fillC();build();renderDaily();rd();return}
  if(S.session?.ids.includes(id)) {
    const q=S.session,at=q.ids.indexOf(id);
    if(q.skippedIds?.includes(id)){q.skippedIds=q.skippedIds.filter(v=>v!==id);q.skipped--}
    else if((at<q.pi||(at===q.pi&&q.answer!==null))&&!q.missed.includes(id))q.sc=Math.max(0,q.sc-1);
    q.ids.splice(at,1);q.modes.splice(at,1);q.missed=q.missed.filter(x=>x!==id);
    if(at<q.pi)q.pi--;
    else if(at===q.pi){q.answer=null;q.options=[]}
    if(!q.ids.length||q.pi>=q.ids.length)S.session=null;
  }
  delete S.skills[id];delete S.earned[id];S.dailyCorrect=S.dailyCorrect.filter(x=>x!==id);S.nt.n=S.dailyCorrect.length;delete S.retryAt[id];delete S.retryHits[id];
  delete S.cards[id];delete S.err[id];delete S.xpDays[id];S.manual=S.manual.filter(x=>x!==id);S.retry=S.retry.filter(x=>x!==id);S.stars=S.stars.filter(x=>x!==id);for(const d of Object.keys(S.notebook))S.notebook[d]=S.notebook[d].filter(x=>x!==id);
  if(!save())return;reindex();fillC();build();renderDaily();rd()
 });
}
$("dictRelease").onclick=()=>{if(Course.lang==="ru"){showLatestWords();return}releaseOnly=!releaseOnly;for(const id of ["se","dc","dstar","dpos"])$(id).value="";dictPage=0;rd()};
$("dictTier").onchange=()=>{if($("dictTier").value==="ref")for(const id of ["dc","dstar","dpos"])$(id).value="";dictPage=0;rd()};
$("dictClear").onclick=()=>{releaseOnly=false;$("dictTier").value="all";$("dictRepeats").checked=false;for(const id of ["se","dc","dstar","dpos"])$(id).value="";dictPage=0;rd()};$("se").oninput=()=>{clearTimeout(dictTimer);dictTimer=setTimeout(()=>{dictPage=0;rd()},180)};$("dc").onchange=$("dstar").onchange=$("dpos").onchange=()=>{if($("dictTier").value==="ref"&&["dc","dstar","dpos"].some(id=>$(id).value))$("dictTier").value="learn";dictPage=0;rd()};

$("ad").onclick=()=>{
 $("am").textContent="";
 const r=$("nr").value.trim(),k=$("nk").value.trim(),em=$("ne").value.trim();
 if(!r||!k){$("am").textContent="Эки талааны толтур.";return}
 if(r.length>200||k.length>500||em.length>40){$("am").textContent="Сөз же котормо өтө узун.";return}
 if(index.byRu.has(exact(r))){$("am").textContent="Бул сөз бар.";return}
 const nw={id:Vocabulary.availableId(r,index.byId),ru:r,ky:k,cat:$("nc").value,emo:em};
 S.custom.push(nw);if(!save())return;reindex();fillC();$("nr").value=$("nk").value=$("ne").value="";
 build();renderDaily();$("am").textContent="Сакталды! Сөздүктөн таба аласың.";
};


/* Daily notebook: stable IDs; only today is editable. */
let dailySelected="",dailyHidden=false,dailyPage=0,lastToday=today();
let studyRows=[],studyAt=0,studyShown=false;
const INTERMEDIATE_IDS={"ru":["w-43d-435-443-436-435-43b-438","w-440-430-437-432-435","w-447-435-440-435-441-447-443-440","w-43d-435-43f-440-435-43c-435-43d-43d-43e","w-432-437-430-438-43c-43d-43e","w-432-441-43b-443-445","w-43f-43e-43e-434-438-43d-43e-447-43a-435","w-437-430-431-43b-430-433-43e-432-440-435-43c-435-43d-43d-43e","w-43e-442-447-430-441-442-438","w-43d-430-435-434-438-43d-435","w-43d-435-434-43e-440-430-437-443-43c-435-43d-438-435","w-437-430-43c-435-447-430-43d-438-435","w-43f-440-438-447-451-43c","w-431-43b-430-433-43e-434-430-440-44f","w-434-43e-43f-443-441-442-438-43c","w-43d-430-43c-451-43a","w-438-43d-442-43e-43d-430-446-438-44f","w-43f-435-440-435-43f-438-441-43a-430","w-43e-43f-43e-432-435-449-435-43d-438-435","w-438-441-43a-440-435-43d-43d-435","w-43d-430-441-442-43e-439-447-438-432-43e","w-442-449-430-442-435-43b-44c-43d-43e","w-443-431-435-434-438-442-435-43b-44c-43d-43e","w-434-43e-441-43b-43e-432-43d-43e","w-438-437-43d-430-447-430-43b-44c-43d-43e","w-43e-43a-43e-43d-447-430-442-435-43b-44c-43d-43e","w-441-432-43e-435-432-440-435-43c-435-43d-43d-43e","w-43d-435-43e-434-43d-43e-43a-440-430-442-43d-43e","w-434-438-441-442-430-43d-446-438-43e-43d-43d-43e","w-432-43a-440-430-442-446-435","w-43d-430-441-447-451-442","w-432-441-43b-435-434-441-442-432-438-435","w-432-43f-440-43e-447-435-43c","w-437-430-43e-434-43d-43e","w-440-430-437-43d-43e-433-43b-430-441-438-435","w-432-437-430-438-43c-43e-43e-442-43d-43e-448-435-43d-438-44f","w-435-434-438-43d-43e-43c-44b-448-43b-435-43d-43d-438-43a","w-43f-440-435-434-441-442-430-432-438-442-435-43b-44c","w-442-440-435-432-43e-433-430","w-440-435-448-438-43c-43e-441-442-44c","w-441-43e-43f-435-440-435-436-438-432-430-43d-438-435","w-43e-441-43c-435-43b-435-442-44c","w-43f-43e-434-431-430-434-440-438-432-430-442-44c","w-443-442-435-448-430-442-44c","w-43e-433-43e-440-447-435-43d-438-435","w-43f-43e-441-435-449-430-435-43c-43e-441-442-44c","w-437-430-447-438-441-43b-435-43d-438-435","w-43e-442-447-438-441-43b-435-43d-438-435","w-43a-432-430-43b-438-444-438-43a-430-446-438-44f","w-43c-430-433-438-441-442-440-430-442-443-440-430","w-431-430-43a-430-43b-430-432-440-438-430-442","w-43f-443-431-43b-438-43a-430-446-438-44f","w-443-441-432-43e-435-43d-438-435","w-43a-430-444-435-434-440-430-43b-44c-43d-44b-439","w-434-43e-446-435-43d-442","w-43a-440-438-442-435-440-438-439","w-43e-446-435-43d-438-432-430-43d-438-435","w-441-43f-440-430-432-43e-447-43d-438-43a","w-43f-43e-434-440-430-437-434-435-43b","w-437-430-43a-43b-44e-447-435-43d-438-435","w-432-44b-447-438-442-43a-430","w-43f-435-440-435-444-440-430-437-438-440-43e-432-430-442-44c","w-430-440-433-443-43c-435-43d-442-438-440-43e-432-430-442-44c","w-441-430-43c-43e-43f-440-43e-432-435-440-43a-430","w-443-434-43e-441-442-43e-432-435-440-435-43d-438-435","w-440-430-441-43f-43e-440-44f-436-435-43d-438-435","w-43a-43e-43c-43f-435-442-435-43d-446-438-44f","w-437-430-43a-43e-43d-43e-43c-435-440-43d-43e-441-442-44c","w-440-430-431-43e-442-43e-434-430-442-435-43b-44c","w-441-43e-442-440-443-434-43d-438-447-435-441-442-432-43e","w-43f-43e-441-442-430-432-449-438-43a","w-43f-43e-441-440-435-434-43d-438-43a","w-432-430-43a-430-43d-441-438-44f","w-441-442-430-436-438-440-43e-432-43a-430","w-43e-43a-43b-430-434","w-430-432-430-43d-441","w-432-44b-440-443-447-43a-430","w-441-435-431-435-441-442-43e-438-43c-43e-441-442-44c","w-443-431-44b-442-43e-43a","w-441-43c-435-442-430","w-43f-440-435-434-43e-43f-43b-430-442-430","w-432-43e-437-43d-430-433-440-430-436-434-435-43d-438-435","w-43e-43a-443-43f-430-435-43c-43e-441-442-44c","w-43e-431-43e-440-43e-442","w-441-43f-440-43e-441","w-441-431-44b-442","w-440-43e-437-43d-438-446-430","w-430-441-441-43e-440-442-438-43c-435-43d-442","w-440-430-441-441-440-43e-447-43a-430","w-437-430-43b-43e-433","w-437-430-43a-443-43f-43a-430","w-441-434-435-43b-43a-430","w-441-43e-433-43b-430-448-435-43d-438-435","w-43f-435-440-435-433-43e-432-43e-440-44b","w-437-430-43a-430-437-447-438-43a","w-43f-43e-434-440-44f-434-447-438-43a","w-43f-43e-441-442-430-432-43a-430","w-43e-442-433-440-443-437-43a-430","w-43a-43e-43c-438-441-441-438-44f","w-43e-442-447-451-442-43d-43e-441-442-44c","w-434-435-444-438-446-438-442","w-431-435-437-43d-430-43b-438-447-43d-44b-439","w-43f-435-440-435-447-438-441-43b-438-442-44c","w-43f-440-43e-441-440-43e-447-438-442-44c","w-43f-43e-433-430-441-438-442-44c","w-43f-43e-43f-443-442-447-438-43a","w-441-43e-43e-442-435-447-435-441-442-432-435-43d-43d-438-43a","w-442-430-43c-43e-436-43d-44f","w-ru-v136-007","w-ru-v136-010","w-ru-v136-016","w-ru-v136-013","w-ru-v136-022","w-ru-v136-040","w-438-441-43f-440-430-432-43d-44b-439","w-43d-435-438-441-43f-440-430-432-43d-44b-439","w-438-437-43d-43e-448-435-43d-43d-44b-439","w-43f-440-438-431-43b-438-437-438-442-435-43b-44c-43d-44b-439","w-43f-440-435-43e-431-440-430-437-43e-432-430-442-435-43b-44c","w-440-430-437-44a-451-43c","w-432-438-431-440-430-446-438-44f","w-430-43c-43f-43b-438-442-443-434-430","w-43f-435-440-435-433-440-435-432","w-43f-43e-43b-44f-440-43d-43e-441-442-44c","w-443-442-435-447-43a-430","w-437-430-437-435-43c-43b-435-43d-438-435","w-43f-440-43e-448-438-432-43a-430","w-438-43d-442-435-440-444-435-439-441","w-43f-440-43e-442-43e-43a-43e-43b","w-437-430-434-435-440-436-43a-430","w-43a-430-43b-438-431-440-43e-432-43a-430","w-43f-43e-433-440-435-448-43d-43e-441-442-44c","w-43e-442-43a-43b-43e-43d-435-43d-438-435","w-440-430-437-43c-435-442-438-442-44c"],"en":["w-en-2003","w-en-2006","w-en-2066","w-en-2068","w-en-2080","w-en-2083","w-en-2087","w-en-2094","w-en-2099","w-en-2101","w-en-2202","w-en-2204","w-en-2206","w-en-2207","w-en-2208","w-en-2209","w-en-2210","w-en-2211","w-en-2213","w-en-2215","w-en-2216","w-en-2217","w-en-2219","w-en-2220","w-en-2221","w-en-2222","w-en-2223","w-en-2224","w-en-2225","w-en-2226","w-en-2231","w-en-2312","w-en-2313","w-en-2315","w-en-2317","w-en-2319","w-en-2335","w-en-2336","w-en-2337","w-en-2349","w-en-2350","w-en-2355","w-en-2357","w-en-2413","w-en-2424","w-en-2430","w-en-2432","w-en-2433","w-en-2438","w-en-2442","w-en-2443","w-en-2445","w-en-2447","w-en-2495","w-en-2496","w-en-2502","w-en-2503","w-en-2504","w-en-2506","w-en-2508","w-en-2509","w-en-2510","w-en-2511","w-en-2512","w-en-2516","w-en-2519","w-en-2520","w-en-2528","w-en-2530","w-en-2533","w-en-2534","w-en-2550","w-en-2568","w-en-2570","w-en-2577","w-en-2579","w-en-2583","w-en-2600","w-en-2601","w-en-2603","w-en-2819","w-en-2864","w-en-2865","w-en-2868","w-en-2869","w-en-2870","w-en-2873","w-en-2875","w-en-2880","w-en-2882","w-en-2885","w-en-2886","w-en-2888","w-en-2897","w-en-2900","w-en-2904","w-en-2905","w-en-2907","w-en-2912","w-en-2913","w-en-v136-006","w-en-v136-009","w-en-v136-016","w-en-v136-019","w-en-v136-022","w-en-v136-027","w-en-v136-030","w-en-v136-031","w-en-v136-038","w-en-v136-040","w-en-v136-046","w-en-v136-049","w-en-v136-054","w-en-v136-056","w-en-v136-058","w-en-v136-061","w-en-v136-063","w-en-v136-069","w-en-v136-072","w-en-v136-084"],"de":["w-de-2003","w-de-2006","w-de-2066","w-de-2068","w-de-2080","w-de-2083","w-de-2087","w-de-2094","w-de-2099","w-de-2101","w-de-2202","w-de-2204","w-de-2206","w-de-2207","w-de-2208","w-de-2209","w-de-2210","w-de-2211","w-de-2213","w-de-2215","w-de-2216","w-de-2217","w-de-2219","w-de-2220","w-de-2221","w-de-2222","w-de-2223","w-de-2224","w-de-2225","w-de-2226","w-de-2231","w-de-2312","w-de-2313","w-de-2315","w-de-2317","w-de-2319","w-de-2335","w-de-2336","w-de-2337","w-de-2349","w-de-2350","w-de-2355","w-de-2357","w-de-2413","w-de-2424","w-de-2430","w-de-2432","w-de-2433","w-de-2438","w-de-2442","w-de-2443","w-de-2445","w-de-2447","w-de-2495","w-de-2496","w-de-2502","w-de-2503","w-de-2504","w-de-2506","w-de-2508","w-de-2509","w-de-2510","w-de-2511","w-de-2512","w-de-2516","w-de-2519","w-de-2520","w-de-2528","w-de-2530","w-de-2533","w-de-2534","w-de-2550","w-de-2568","w-de-2570","w-de-2577","w-de-2579","w-de-2583","w-de-2600","w-de-2601","w-de-2603","w-de-2819","w-de-2865","w-de-2868","w-de-2869","w-de-2870","w-de-2873","w-de-2875","w-de-2880","w-de-2882","w-de-2885","w-de-2886","w-de-2888","w-de-2897","w-de-2900","w-de-2904","w-de-2905","w-de-2907","w-de-2912","w-de-2913","w-de-v136-006","w-de-v136-009","w-de-v136-016","w-de-v136-019","w-de-v136-022","w-de-v136-027","w-de-v136-030","w-de-v136-031","w-de-v136-038","w-de-v136-040","w-de-v136-046","w-de-v136-049","w-de-v136-054","w-de-v136-056","w-de-v136-058","w-de-v136-061","w-de-v136-063","w-de-v136-069","w-de-v136-072","w-de-v136-084"]};
const intermediateIds=new Set(INTERMEDIATE_IDS[Course.lang]||[]);
const matchesDailyLevel=w=>S.dailyLv==="B1"?intermediateIds.has(w.id):!S.dailyLv||w.lvl===S.dailyLv;
function dailyEligible(w){return !!w&&!w.unscored&&!membership.manual.has(w.id)&&!stateMatch(w,"known")&&matchCat(w,S.dailyCat)&&posMatch(w,S.dailyPos)&&matchesDailyLevel(w)&& (S.dailyLv!=="B1"||!!getEx(w));}
function dailyStatus(){
 const t=today(),ids=(S.notebook[t]||[]),raw=ids.map(id=>index.byId.get(id)).filter(Boolean),correct=new Set(S.nt.d===t?S.dailyCorrect:[]),kept=raw.filter(w=>correct.has(w.id)),usable=raw.filter(w=>!w.unscored),goal=Math.max(S.dailySize,kept.length),mismatch=raw.filter(w=>!correct.has(w.id)&&!dailyEligible(w));
 return {t,ids,raw,correct,kept,usable,goal,mismatch,done:kept.length,remaining:usable.filter(w=>!correct.has(w.id)),exists:Object.hasOwn(S.notebook,t)};
}
function rebuildToday({force=false,ask=true}={}){
 const st=dailyStatus();if(storageBlocked||S.session||!st.exists)return false;
 const kept=st.kept.map(w=>w.id),want=Math.max(0,st.goal-kept.length),old=st.ids.slice(),compatible=st.raw.filter(w=>!st.correct.has(w.id)&&dailyEligible(w)).map(w=>w.id);
 const preferred=force?[]:compatible.slice(0,want),excluded=[...kept,...preferred],fresh=dailyPool(force?old:excluded).map(w=>w.id);
 const key=id=>index.search.get(id)?.ru,chosen=[],seen=new Set(kept.map(key));
 for(const id of [...preferred,...fresh,...(force?compatible:[])]){if(chosen.length>=want)break;const k=key(id);if(!k||seen.has(k))continue;seen.add(k);chosen.push(id)}
 const priorLevel=st.kept.some(w=>!matchesDailyLevel(w)),next=priorLevel?[...chosen,...kept]:[...kept,...chosen],short=next.length<st.goal,changed=old.length!==next.length||old.some((id,i)=>id!==next[i]);
 if(!changed){syncStart();return true}
 const text="Бүгүнкү бүтө элек сөздөр тандалган шартка ылайык жаңыланат. "+kept.length+" туура жооп жана мурдагы прогресс сакталат."+(short?" Бул шартта "+next.length+" / "+st.goal+" сөз гана жеткиликтүү.":" "+next.length+" сөз даяр болот.");
 if(ask&&!confirm(text)){syncStart();$("levelFeedback").textContent="Эски тизме сакталды. Тизмени жаңыртып, тандалган деңгээлде башта.";return false}
 S.notebook[st.t]=next;
 if(!save()){S.notebook[st.t]=old;renderDaily();return false}
 dailySelected=st.t;dailyPage=0;dailyHidden=false;undoDaily=null;renderDaily();
 $("levelFeedback").textContent=short?"Ушул шартта "+next.length+" / "+st.goal+" сөз гана бар. Башка деңгээл же чыпканы өзүң танда.":next.length+" сөз даяр. "+kept.length+" туура жооп сакталды."+(priorLevel?" Мурунку деңгээлдеги бүткөн сөздөр тизменин аягында.":"");
 return true
}
// Three daily steps: review, new words, grammar. Each one opens its own section.
function drawPlan(){
 const st=dailyStatus(),due=reviewPool('due').length,go=p=>[...document.querySelectorAll('.tab[data-p="'+p+'"]')].pop().click();
 const steps=[['Кайталоо',due?due+' сөз':'бүттү',!due,()=>go('learn')],['Жаңы сөздөр',st.done+' / '+st.goal,st.done>=st.goal,()=>$("startToday").click()],['Грамматика',S.grammarDay===today()?'бүттү':'5 суроо',S.grammarDay===today(),()=>go('courseGrammar')]];
 $("dayPlan").replaceChildren(...steps.map(([name,note,ok,run],i)=>{const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('span'),t=document.createElement('b'),m=document.createElement('small');n.textContent=ok?'✓':String(i+1);t.textContent=name;m.textContent=note;b.type='button';b.append(n,t,m);b.onclick=run;li.append(b);return li}));
}
let grammarTaps=0;
$("courseGrammar").addEventListener('click',e=>{if(!e.target.closest('.lesson-check,#drillChoices button,#drillCheck')||storageBlocked||S.grammarDay===today())return;if(++grammarTaps>=5){S.grammarDay=today();save()}});
function syncStart(){
 const st=dailyStatus(),{goal,done,remaining,usable,mismatch,exists}=st,priorLevel=st.kept.filter(w=>!matchesDailyLevel(w)).length,short=exists&&usable.length<goal,needs=exists&&(mismatch.length>0||st.ids.length>goal||short),amount=Math.min(5,remaining.length||usable.length||5);
 $("studyDone").textContent=done;$("studyGoal").textContent=" / "+goal;$("studyProgress").max=Math.max(1,goal);$("studyProgress").value=done;
 $("restartToday").hidden=!S.session;$("restartToday").disabled=!!storageBlocked;
 $("studyHeadline").textContent=S.session?"Практиканы улант":done>=goal?"Бүгүнкү план аткарылды":needs&&mismatch.length?"Тизмени жаңырт":!remaining.length&&short?"Жеткиликтүү сөздөр бүттү":done?"Кийинки "+amount+" сөз":"Бүгүн "+goal+" сөз";
 $("studyIntro").textContent=S.session?"Башталган тест жана упай сакталды.":needs&&mismatch.length?"Тандалган деңгээлге туура келбеген "+mismatch.length+" сөз бар.":short?"Даяр болгон сөздөр: "+usable.length+" / "+goal+".":goal+" сөздү 5тен окуп, ар топтон тест тапшыр.";
 const b=$("startToday");b.disabled=!!storageBlocked;b.firstChild.nodeValue=S.session?"Практиканы улантуу ":needs&&mismatch.length?"Тизмени жаңыртуу ":done>=goal?"Дагы кайталоо ":"Сабакты баштоо ";
 $("studyCaption").textContent=S.session?"Сакталган тест бар · максат "+goal+" сөз.":goal+" сөз · 5тен · "+Math.ceil(goal/5)+" топ"+(short?" · "+usable.length+" сөз даяр":"")+(S.dailyLv==="B1"?" · B1+ редакциялык":"");
 $("dailyLevelQuick").value=S.dailyLv;$("dailySizeQuick").value=String(S.dailySize);$("levelApplyNow").hidden=!exists||!!S.session||!needs;
 $("levelFeedback").textContent=S.session&&needs?"Деңгээл/сан сакталды. Учурдагы тестти улант же жаңы тестти башта.":needs&&mismatch.length?"Тандалган деңгээлге "+mismatch.length+" бүтө элек сөз туура келбейт; жаңыртуу керек.":short?"Ушул шартта "+usable.length+" / "+goal+" сөз даяр. Жөндөөлөрдү өзгөртө аласың.":priorLevel?priorLevel+" мурда туура жооп берилген башка деңгээлдеги сөз сакталып калды. Жаңы сөздөр тандалган деңгээлден.":"";
 drawPlan();
}
function studyKey(){return JSON.stringify([today(),S.dailyCat,S.dailyPos,S.dailyLv,S.dailySize,S.goal,S.notebook[today()],studyRows.map(w=>w.id)])}
function rememberStudy(){
 if(!studyRows.length||storageBlocked)return;
 S.studyPosition={date:today(),group:studyKey(),id:studyRows[studyAt].id,shown:studyShown};save();
}
function stopStudy(){studyRows=[];studyAt=0;studyShown=false;$("dailyStudy").hidden=true;$("studyHome").hidden=false;}
function drawStudy(){
 const w=studyRows[studyAt];if(!w){stopStudy();return}studyShown=false;
 $("studyStep").textContent="СӨЗ "+(studyAt+1)+" / "+studyRows.length+" · БҮГҮН "+dailyStatus().goal;
 $("studyWord").textContent=sf(w);$("studyWord").lang=Course.lang;$("studyMeaning").textContent=visibleGloss(w);
 const ex=getEx(w);$("studyExample").textContent=ex?.ru||"";$("studyExample").lang=Course.lang;$("studyTranslation").textContent=ex?.ky||"";
 for(const id of ["studyMeaning","studyExample","studyTranslation","studyNext","studyTest"])$(id).hidden=true;
 $("studyReveal").hidden=false;
}
$("startToday").onclick=()=>{
 if(storageBlocked){storageError();return}
 if(S.session){document.querySelector('[data-p="prac"]').click();return}
 if(dailySelected!==today())$("dailyToday").click();
 if(!Object.hasOwn(S.notebook,today()))$("dailyCreate").click();
 const st=dailyStatus();if(st.exists&&(st.mismatch.length>0||st.ids.length>st.goal)&&!rebuildToday())return;
 const rows=dailyWords().filter(w=>!w.unscored),correct=new Set(S.nt.d===today()?S.dailyCorrect:[]),remaining=rows.filter(w=>!correct.has(w.id));
 studyRows=(remaining.length?remaining:rows).slice(0,5);
 if(!studyRows.length){$("studyCaption").textContent="Бул шартка ылайык сөз жок. Тизме жөндөөлөрүн өзгөрт."; $("notebookShell").open=true;return}
 const saved=S.studyPosition;
 const resume=saved?.date===today()&&saved.group===studyKey();
 studyAt=resume?Math.max(0,studyRows.findIndex(w=>w.id===saved.id)):0;
 $("studyHome").hidden=true;$("dailyStudy").hidden=false;drawStudy();
 if(resume&&saved.shown===true&&studyRows[studyAt].id===saved.id)$("studyReveal").click();
 else{rememberStudy();$("studyReveal").focus();}
};
$("studyClose").onclick=()=>{stopStudy();syncStart();$("startToday").focus()};
$("studyListen").onclick=()=>{const w=studyRows[studyAt];if(w)say(w.article?sf(w):w.ru)};
$("studyReveal").onclick=()=>{const w=studyRows[studyAt];if(!w)return;studyShown=true;rememberStudy();$("studyMeaning").hidden=false;$("studyExample").hidden=!$("studyExample").textContent;$("studyTranslation").hidden=!$("studyTranslation").textContent;$("studyReveal").hidden=true;const next=studyAt+1<studyRows.length?"studyNext":"studyTest";$(next).hidden=false;$(next).focus()};
$("studyNext").onclick=()=>{if(studyShown&&studyAt+1<studyRows.length){studyAt++;drawStudy();rememberStudy();$("studyReveal").focus()}};
$("studyTest").onclick=()=>{if(!studyShown||!studyRows.length)return;const batch=studyRows.slice();delete S.studyPosition;stopStudy();save();launchQuiz(batch);};
$("restartToday").onclick=()=>{
 if(storageBlocked){storageError();return}if(!S.session)return;
 if(!confirm("Сакталган тесттин жооп берилбеген суроолорун калтырып, жаңы сабак баштайсыңбы? Мурдагы туура жооптор, упай жана кайталоо тарыхы сакталат."))return;
 S.session=null;delete S.studyPosition;if(!save()){syncStart();return}
 const st=dailyStatus();if(st.exists&&(st.mismatch.length>0||st.ids.length!==st.goal)){if(!rebuildToday({ask:false})){syncStart();return}}
 syncStart();$("startToday").click();
};
if(!S.lvSet){S.lvSet=1;if(!S.dailyLv&&!S.answers&&!Object.keys(S.cards).length&&!Object.keys(S.notebook).length){S.dailyLv="A1";$("dailyLv").value="A1";syncStart()}}
$("dailyLevelQuick").options[0].textContent=Course.lang==="ru"?"Орто · A2/B1":"Баштапкы · A1";
$("dailyLevelQuick").onchange=()=>{if(storageBlocked){storageError();return}const old=S.dailyLv;S.dailyLv=$("dailyLevelQuick").value;$("dailyLv").value=S.dailyLv;if(!save()){S.dailyLv=old;restoreDailySettings();syncStart();return}const st=dailyStatus();if(st.exists&&!S.session&&(st.mismatch.length>0||st.usable.length<st.goal))rebuildToday();else syncStart()};
$("dailySizeQuick").onchange=()=>{$("dailySize").value=$("dailySizeQuick").value;dailySettings()};
$("levelApplyNow").onclick=()=>rebuildToday();
// Reports go through the phone's own share sheet; nothing is sent automatically.
async function reportWord(w,button){
 const text='Сөздө ката бар: '+sf(w)+' — '+visibleGloss(w)+'\nID: '+w.id+' · '+Course.lang+' · v13.8.11\nТуурасы: ';
 try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text);button.textContent='Көчүрүлдү ✓'}catch{prompt('Ушул текстти көчүр:',text)}
}
$("studyReport").onclick=e=>{const w=studyRows[studyAt];if(w)reportWord(w,e.currentTarget)};
// Ten-question placement check. It changes only the daily level, never XP or cards.
$("placeBtn").onclick=()=>{
 if(storageBlocked){storageError();return}
 const good=w=>!w.unscored&&w.lvl&&!index.ambiguous(w)&&['Зат атооч','Этиш','Сын атооч'].includes(w.pos)&&w.cat!=='Техника жана инженерия';
 const pool=index.distinct(ST.filter(good)),pick=(l,n)=>shuf(pool.filter(w=>w.lvl===l)).slice(0,n);
 const rows=[...pick('A1',4),...pick('A2',3),...pick('B1',3)],hit={A1:0,A2:0,B1:0};let at=0;
 const d=document.createElement('dialog');d.className='word-dialog';d.setAttribute('aria-label','Деңгээлди аныктоо');
 const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n};
 function draw(){
  d.replaceChildren();
  if(at>=rows.length){
   const level=hit.A1<3||hit.A2<2?'A1':hit.B1<2?'A2':'B1',name={A1:'A1 · башталгыч',A2:'A2 · орто',B1:'B1 · ортодон жогору'}[level];
   const ok=el('button','Ушул деңгээлден баштоо','btn');ok.onclick=()=>{d.close();$("dailyLevelQuick").value=level;$("dailyLevelQuick").onchange()};
   d.append(el('h2',name),el('p','Туура жооп: '+(hit.A1+hit.A2+hit.B1)+' / '+rows.length+'. Бул болжолдуу жыйынтык, деңгээлди каалаган убакта өзгөртө аласың.'),ok);ok.focus();return;
  }
  const w=rows[at],used=new Set([w.ky]),others=[];
  for(const x of shuf(pool.filter(x=>x.pos===w.pos))){if(!used.has(x.ky)){used.add(x.ky);others.push(x)}if(others.length===3)break}
  const title=el('h2',sf(w));title.lang=Course.lang;d.append(el('p',(at+1)+' / '+rows.length,'m sm'),title);
  for(const x of shuf([w,...others])){const b=el('button',x.ky,'ans');b.type='button';b.onclick=()=>{if(x===w)hit[w.lvl]++;at++;draw()};d.append(b)}
  const skip=el('button','Билбейм','btn n sm');skip.onclick=()=>{at++;draw()};d.append(skip);
 }
 d.onclose=()=>d.remove();document.body.append(d);draw();d.showModal();
};

function dailyWords(){const lookup=index.byId;return (S.notebook[dailySelected]||[]).map(id=>lookup.get(id)).filter(Boolean)}
function renderDaily(){$("copyFallback").hidden=true;
 const t=today();if(!dailySelected||dailySelected===lastToday&&t!==lastToday){dailySelected=t;dailyPage=0;dailyHidden=false}lastToday=t;
 $('dailyDate').max=t;$('dailyDate').value=dailySelected;
 const rows=dailyWords(),exists=Object.hasOwn(S.notebook,dailySelected);
 $('dailySaved').textContent=exists?'✓ Сакталган':'';
 $('dailyUndo').hidden=!(undoDaily?.day===t&&S.notebook[t]?.[undoDaily.idx]===undoDaily.next&&canReplaceDaily(undoDaily.next));
 $('swipeHint').textContent=S.session?'Активдүү тест бүткөндө же жаңы тест баштаганда сөздөрдү алмаштыра аласың.':'Бүтө элек, билген сөздү солго сүрүп, «Билем» бас. Же сөздү басып, карточкасынан алмаштыр. Клавиатура: Shift+←.';
 $('dailyInfo').textContent=exists?rows.length+' сөз'+(dailySelected===t?' / максат '+dailyStatus().goal:''):'Бул күнгө тизме жок';
 $('dailyCreate').hidden=dailySelected!==t||Object.hasOwn(S.notebook,t);
 dailyPage=Math.min(dailyPage,Math.max(0,Math.ceil(rows.length/10)-1));
 $("dailyRows").innerHTML=rows.slice(dailyPage*10,dailyPage*10+10).map((w,i)=>'<tr role="row"><td role="cell">'+(dailyPage*10+i+1)+'</td><td role="cell" lang="'+Course.lang+'"><strong>'+esc(sf(w))+'</strong>'+(dailySelected===t&&S.nt.d===t&&S.dailyCorrect.includes(w.id)?'<small class="daily-complete-note">✓ Бүткөн'+(!matchesDailyLevel(w)?' · мурдагы '+esc(w.lvl||'деңгээл'):'')+'</small>':'')+'</td><td role="cell">'+(dailyHidden?'•••••':esc(visibleGloss(w)))+'</td><td role="cell"><button class="btn n sm" data-dsay="'+esc(w.id)+'" aria-label="Угуу">🔊</button></td></tr>').join("");
 bindSwipe(rows);$("dailyRows").querySelectorAll('[data-dsay]').forEach(b=>b.onclick=()=>{const w=rows.find(x=>x.id===b.dataset.dsay);if(w)say(w.article?sf(w):w.ru)});
 pager("dailyPager",rows.length,dailyPage,n=>{dailyPage=n;renderDaily()});
 for(const id of ["dailyHide","dailyCopy","dailyQuiz"])$(id).disabled=!rows.length;
 $("dailyHide").textContent=dailyHidden?'Котормону көрсөтүү':'Котормону жашыруу';
 syncStart();
}
// Today's notebook can be resized; archived dates and learning records stay intact.
function dailyPool(exclude=[]){
 const excluded=new Set(exclude),used=new Set(Object.values(S.notebook).flat());
 const represented=new Set(exclude.map(id=>index.search.get(id)?.ru));
 const pool=index.distinct(W().filter(w=>dailyEligible(w)&&!represented.has(index.search.get(w.id)?.ru)&&!excluded.has(w.id)));
 const due=pool.filter(w=>stateMatch(w,'due')).sort((a,b)=>(S.cards[a.id]?.d||0)-(S.cards[b.id]?.d||0)).slice(0,4);
 const medium=Course.lang==='ru'&&!S.dailyLv,rank=w=>S.dailyLv==='B1'?0:medium?(['A2','B1'].includes(w.lvl)?0:w.lvl==='A1'?2:3):({A1:0,A2:1,B1:2}[w.lvl]??3),basic=new Set(['привет','здравствуйте','спасибо','пожалуйста','да','нет','книга','мама','папа','быстрый','медленный','большой','маленький','хороший','плохой','хорошо','плохо','дом','день','ночь','вода','хлеб','один','два','три','пять','брат','сестра','друг','отвечать']),topics=['Билим жана университет','Техника жана инженерия','Жумуш жана бизнес','Жалпы аракеттер','Байланыш жана жалпы сөздөр','Транспорт жана саякат'],topicRank=w=>topics.includes(w.cat)?topics.indexOf(w.cat):topics.length,score=w=>rank(w)*4+(getEx(w)?0:2)+(used.has(w.id)?1:0)+(medium&&basic.has(nz(w.ru))?12:0)+(medium&&w.levelBasis==='provisional'?1:0),groups=new Map();
 for(const w of pool.filter(w=>!due.includes(w)).sort((a,b)=>score(a)-score(b)||((medium||S.dailyLv==='B1')?topicRank(a)-topicRank(b):0))){const k=(w.cat||'')+(medium?'|'+w.lvl:'');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w)}
 const order=[];while(groups.size){const floor=Math.min(...[...groups.values()].map(g=>score(g[0])));for(const [k,g] of groups){if(score(g[0])<=floor+1){order.push(g.shift());if(!g.length)groups.delete(k)}}}
 const unique=new Set();return [...due,...order].filter(w=>{const k=index.search.get(w.id)?.ru;if(!k||unique.has(k))return false;unique.add(k);return true});
}
function readDailySettings(){S.dailySize=+$('dailySize').value;S.dailyCat=$('dailyCat').value;S.dailyLv=$('dailyLv').value;S.dailyPos=$('dailyPos').value}
function restoreDailySettings(){$("dailySize").value=S.dailySize;$("dailyCat").value=S.dailyCat;$("dailyLv").value=S.dailyLv;$("dailyPos").value=S.dailyPos||""}
function dailySettings(){
 if(storageBlocked){storageError();restoreDailySettings();syncStart();return}
 const previous=JSON.parse(committed);readDailySettings();
 if(!save()){S=previous;restoreDailySettings();stats();renderDaily();$('dailyMsg').textContent='Жөндөөлөр сакталган жок. Кайра аракет кыл.';return;}
 const st=dailyStatus();
 if(st.exists&&!S.session&&(st.ids.length!==st.goal||st.mismatch.length)){rebuildToday();}
 else renderDaily();
}

for(const id of ["dailySize","dailyCat","dailyLv","dailyPos"])$(id).onchange=dailySettings;
$("dailyCreate").onclick=()=>{const t=today();if(Object.hasOwn(S.notebook,t))return;const previous=JSON.parse(committed);readDailySettings();const pool=dailyPool();if(!pool.length){if(!save()){S=previous;restoreDailySettings();stats();}$("dailyMsg").textContent="Бул шартка ылайык сөз жок.";return}S.notebook[t]=pool.slice(0,S.dailySize).map(w=>w.id);if(!save()){S=previous;restoreDailySettings();stats();renderDaily();$("dailyMsg").textContent="Тизме сакталган жок.";return}dailySelected=t;dailyPage=0;dailyHidden=false;renderDaily();$("dailyMsg").textContent=S.notebook[t].length<S.dailySize?"Бул шартка ылайык "+S.notebook[t].length+" сөз табылды (максат: "+S.dailySize+").":"Тизме сакталды. Мурунку күндөр архивде калат."};
$("dailyDate").onchange=()=>{dailySelected=$("dailyDate").value||today();dailyPage=0;dailyHidden=false;renderDaily()};$("dailyToday").onclick=()=>{dailySelected=today();dailyPage=0;dailyHidden=false;renderDaily()};$("dailyHide").onclick=()=>{dailyHidden=!dailyHidden;renderDaily()};
$("dailyCopy").onclick=async()=>{const t=dailyWords().map((w,i)=>(i+1)+'. '+sf(w)+' — '+visibleGloss(w)).join('\n');try{await navigator.clipboard.writeText(t);$("copyFallback").hidden=true;$("dailyMsg").textContent="Көчүрүлдү."}catch(e){$("dailyMsg").textContent="Автоматтык көчүрүү мүмкүн болбоду. Текстти кол менен көчүрүңүз.";const field=$("copyFallback");field.hidden=false;field.value=t;field.focus();field.select()}};
$("dailyQuiz").onclick=()=>{if(dailySelected===today()&&!S.session&&dailyStatus().mismatch.length&&!rebuildToday())return;launchQuiz(dailyWords())};
$("dailySettingsToggle").onclick=()=>{const el=$("dailySettingsPanel");el.open=!el.open;$("dailySettingsToggle").setAttribute("aria-expanded",String(el.open))};$("dailySettingsDone").onclick=()=>{$("dailySettingsPanel").open=false;$("dailySettingsToggle").setAttribute("aria-expanded","false")};

/* Backups keep the previous profile until the replacement is committed. */
function downloadText(text,filename){
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
}
$('expBtn').onclick=()=>{
 const raw=broken?store.raw:committed;
 if(raw===null){storageError();return}
 downloadText(broken?raw:JSON.stringify({...JSON.parse(raw),course:Course.lang}),Course.lang+'_til_'+(broken?'original_':'v13.8.11_')+today()+'.json');
 $('bkMsg').textContent='Файл экспортко даярдалды.';
};
function replaceProfile(text,backup,legacy=false){
 if(store.blocked){storageError();return false}
 let candidate;
 try{if(backup==='before-import'&&(JSON.parse(text).course||'ru')!==Course.lang)throw Error('Бул файл башка тилге таандык. Адегенде тилди тандаңыз.');candidate=cleanState(ProfileStorage.decode(text,legacy))}
 catch(e){$('bkMsg').textContent=e.message||'Файл туура эмес.';return false}
 const reviews=candidate.lessonReview;
 if(reviews!==undefined&&(!reviews||typeof reviews!=="object"||Array.isArray(reviews)||
    Object.values(reviews).some(r=>!r||!Number.isInteger(r.stage)||r.stage<0||r.stage>5||!Number.isFinite(r.due)||r.due<0||r.due>8640000000000000))){
    $('bkMsg').textContent="Грамматиканын кайталоо маалыматы бузулган. Профиль өзгөргөн жок.";return false;
 }
 const preview=candidate.custom.length+' жеке сөз · '+Object.keys(candidate.cards).length+' карточка · '+candidate.xp+' XP';
 if(!confirm(preview+'\nУчурдагы профилди ушул маалыматтар менен алмаштырасызбы?'))return false;
 S=candidate;
 if(!save({replace:true,backup})){ $('bkMsg').textContent='Калыбына келтирүү сакталган жок.';return false }
 reindex();stopBlitz();undoDaily=null;PQ=[];pw=null;lastAnswer=null;
 readingUI?.reset();resetLessons();
 $('quizSize').value=S.quizSize;applyTheme();fillC();restoreDailySettings();
 dailySelected=today();renderDaily();build();rd();if(!$('prac').classList.contains('hid')&&!resumeP())q();$('bkMsg').textContent='Профиль калыбына келтирилди.';return true;
}
$('ackLegacy').onclick=()=>{
 if(!confirm('Эски версиядагы өзгөрүүлөрдү өзүнчө резервге сактап, учурдагы профиль менен улантасызбы?'))return;
 try{store.acceptLegacyBranch();storageBlocked=store.blocked||broken; if(storageBlocked)storageError();else $('storageWarning').hidden=true}
 catch{storageError()}
};
$('startClean').onclick=()=>{if(!broken||store.blocked)return;replaceProfile('{"schema":1270,"cards":{}}','before-restore')};
$('impBtn').onclick=()=>$('impFile').click();
$('impFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{if(f.size>10*1024*1024)throw Error('Файл өтө чоң.');
 replaceProfile(await f.text(),'before-import');}
 catch(e){$('bkMsg').textContent=e.message||'Файл окулган жок.'}
 finally{$('impFile').value=''}
};
$('restoreBackup').onclick=()=>{
 try{
  const keys=store.backups();
  if(!keys.length){$('bkMsg').textContent='Окула турган резервдик көчүрмө жок.';return}
  const which=prompt(keys.map((k,i)=>(i+1)+'. '+k).join('\n'),'1');
  if(which===null)return;
  const selected=keys[Number(which)-1];
  if(selected)replaceProfile(browserStorage.getItem(selected),'before-restore',true);
 }catch{storageError()}
};
/* number dictation */
const NU=["ноль","один","два","три","четыре","пять","шесть","семь","восемь","девять","десять","одиннадцать","двенадцать","тринадцать","четырнадцать","пятнадцать","шестнадцать","семнадцать","восемнадцать","девятнадцать"],NT=["","","двадцать","тридцать","сорок","пятьдесят","шестьдесят","семьдесят","восемьдесят","девяносто"],NH=["","сто","двести","триста","четыреста","пятьсот","шестьсот","семьсот","восемьсот","девятьсот"],NK=["","одна","две","три","четыре","пять","шесть","семь","восемь","девять"];
function ruNum(n){if(Course.prefix)return Course.number(n);if(n<20)return NU[n];if(n<100)return NT[n/10|0]+(n%10?" "+NU[n%10]:"");if(n<1000)return NH[n/100|0]+(n%100?" "+ruNum(n%100):"");const k=n/1000|0,r=n%1000,kw=k===1?"тысяча":k<5?"тысячи":"тысяч";return (k===1?"":NK[k]+" ")+kw+(r?" "+ruNum(r):"")}
let nCur=0,nOk=0,nAll=0,nDone=false;
function nNext(){const mx=+$("nlv").value;nCur=Math.floor(Math.random()*(mx+1));nDone=false;$("nw").textContent="🎧";$("nfb").textContent="";$("ni").value="";$("ni").focus();playNumber()}
function nScore(){$("nsc").textContent="Упай: "+nOk+" / "+nAll;$("nsc").style.setProperty("--p",(nAll?nOk/nAll*100:0)+"%")}
function nCheck(){if(nDone)return;const v=Learning.digits($("ni").value);if(v===null){$("nfb").textContent="0–9 цифраларын гана жазыңыз.";return}if(!numberHeard)return;logHist(1);bump();if(!save())return;nDone=true;nAll++;const ok=v===nCur;if(ok)nOk++;$("nw").textContent=nCur+" — "+ruNum(nCur);$("nfb").textContent=ok?"Туура! 👏":"Туура жооп: "+nCur;nScore()}
$("nsp").onclick=()=>nDone?say(ruNum(nCur)):playNumber();$("nck").onclick=nCheck;$("nnx").onclick=nNext;$("ni").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!e.repeat){nDone?nNext():nCheck()}};$("nlv").onchange=()=>{nOk=nAll=0;nScore();nNext()};

window.addEventListener("focus",()=>{stats();if(!$("daily").classList.contains("hid"))renderDaily();if(!$("learn").classList.contains("hid"))renderReview()});
if(Course.lang!=="ru"){
 document.querySelector("#courseGrammar > p:last-child")?.remove();
 document.querySelectorAll("#courseGrammar .grammar-lesson").forEach(x=>x.remove());document.querySelector("#courseGrammar h2").textContent="Грамматика · A1–A2 · 18 сабак";document.querySelector("#courseGrammar > p").textContent="Эрежени оку, мисалды үн чыгарып айт, жооптун текстин басып 3–4 суроону текшер. Ката болсо кеңештен кийин кайра аракет кыл. A2 сабактары жаңы кошулду, мугалимдин текшерүүсүн күтөт.";}document.getElementById("courseGrammar").append(document.getElementById("pilotGrammar-"+Course.lang).content.cloneNode(true));
const lessonButtons=[...document.querySelectorAll(".lesson-check")],lessonIds=new Set(lessonButtons.map(b=>b.dataset.qid));let lessonDueOnly=false;
function cleanLessonReview(){const obj=S.lessonReview,clean={};if(!obj||typeof obj!=="object"||Array.isArray(obj))return clean;for(const id of lessonIds){const v=obj[id];if(v&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=5&&Number.isFinite(v.due)&&v.due>=0&&v.due<=8640000000000000)clean[id]={stage:v.stage,due:v.due}}return clean}
function renderLessonOverview(filter=false){
 const records=cleanLessonReview(),now=Date.now(),newCount=lessonButtons.filter(b=>!records[b.dataset.qid]).length,dueCount=lessonButtons.filter(b=>records[b.dataset.qid]?.due<=now).length;
 $("lessonOverview").textContent=lessonButtons.length+" көнүгүү · жаңы "+newCount+" · кайталоо "+dueCount+" · кийин "+(lessonButtons.length-newCount-dueCount);
 $("lessonAll").setAttribute("aria-pressed",String(!lessonDueOnly));$("lessonDue").setAttribute("aria-pressed",String(lessonDueOnly));
 if(filter){
   for(const d of document.querySelectorAll(".grammar-lesson")){
     const buttons=[...d.querySelectorAll(".lesson-check")];
     for(const b of buttons)b.closest("fieldset").hidden=lessonDueOnly&&records[b.dataset.qid]?.due>now;
     d.hidden=lessonDueOnly&&buttons.every(b=>b.closest("fieldset").hidden);
   }
   if(lessonDueOnly&&newCount+dueCount===0)$("lessonOverview").textContent+=" · Бүгүнкү тапшырмалар бүттү.";
 }
}
// Short drills use the same question IDs and schedule as lessons.
function mountDrills(){
 const host=$('drill');
 if(!host?.querySelectorAll||!host.querySelector('[data-drill]')?.dataset?.drill)return;
 const text=(id,t)=>$(id).textContent=t;
 const writeRules=DrillData.write[Course.lang]||{},lineRules=DrillData.line[Course.lang]||{};
 let kind='pick',queue=[],pos=0,tries=0,first=0,helped=false,locked=false,solution='',pieces=[],chosen=[];
 const pick=$('drillChoices'),result=$('drillResult'),entry=$('drillInput'),check=$('drillCheck'),next=$('drillNext');
 const tidy=x=>String(x).normalize('NFC').replace(/[’‘`´]/g,"'").replace(/\u0301/g,'').replace(/\s+/g,' ').trim().replace(/\s*[.!?]+$/,'');
 const shuffled=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 // Typed answers: listed equal forms, «е» typed for «ё» (never the reverse), and ae/oe/ue/ss for German letters.
 function writeMatches(value,q){
   const rule=writeRules[q.id],fold=x=>rule.caseSensitive?tidy(x):tidy(x).toLowerCase(),given=fold(value);
   return [q.right,...(rule.accept||[])].some(form=>{
     const f=fold(form);
     return given===f||Course.lang==='ru'&&given===f.replace(/ё/g,'е')||
       Course.lang==='de'&&given===f.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
   });
 }
 // Word buttons must not reveal the order through punctuation or the opening capital.
 function lineTokens(sentence){
   const a=sentence.split(/\s+/).map(x=>x.replace(/[.,!?…:;]/g,'')).filter(x=>/[\p{L}\p{N}]/u.test(x));
   if(a.length&&!/^I(?:['’]|$)/.test(a[0]))a[0]=a[0][0].toLowerCase()+a[0].slice(1);
   return a;
 }
 const lineKey=a=>tidy(a.join(' ')).toLowerCase();
 const oneSentence=s=>!/[.!?…]\s+\S/.test(s);
 function button(parent,label,fn){
   const b=document.createElement('button');b.type='button';b.className='drill-option';b.textContent=label;b.onclick=fn;parent.append(b);return b
 }
 function tokens(){
   pick.replaceChildren();$('drillLine').replaceChildren();
   chosen.forEach((i,n)=>button($('drillLine'),pieces[i],()=>{if(!locked){chosen.splice(n,1);tokens()}}));
   for(const i of queue[pos].order){
     const b=button(pick,pieces[i],()=>{if(!locked){chosen.push(i);tokens()}});
     b.disabled=locked||chosen.includes(i)
   }
   check.disabled=chosen.length!==pieces.length;
 }
 function start(mode){
   kind=mode;pos=first=0;
   host.querySelectorAll('[data-drill]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.drill===mode)));
   if(mode==='line'){
     queue=shuffled(PDATA.flatMap(g=>g.items).filter(t=>{const n=lineTokens(t.ru).length;return n>=3&&n<=10&&oneSentence(t.ru)})).slice(0,5)
   }else{
     const review=cleanLessonReview();
     const items=lessonButtons.map(b=>{
       const box=b.closest('fieldset'),opts=[...box.querySelectorAll('label')].map(l=>({key:l.querySelector('input').value,label:l.textContent.trim()}));
       return {id:b.dataset.qid,question:box.querySelector('legend').textContent.trim(),title:b.closest('details').querySelector('summary').textContent.trim(),key:b.dataset.right,right:opts.find(o=>o.key===b.dataset.right)?.label,opts,hint:b.dataset.hint,why:b.dataset.explanation}
     }).filter(q=>q.right&&q.question.length>5&&q.question.includes("___")&&(kind!=='write'||Object.hasOwn(writeRules,q.id)));
     queue=shuffled(items).sort((a,b)=>rank(a)-rank(b)).slice(0,5);
     function rank(q){const r=review[q.id];return !r?1:r.due<=Date.now()?0:2}
   }
   draw()
 }
 function draw(){
   tries=0;helped=locked=false;chosen=[];entry.value='';result.textContent='';result.dataset.state='';
   pick.replaceChildren();$('drillLine').replaceChildren();
   for(const x of [next,entry,check,$('drillLine'),$('drillHelp'),$('drillCue')])x.hidden=true;
   const q=queue[pos];
   $('drillMeter').value=pos;$('drillMeter').max=queue.length||1;
   if(!q){
     text('drillTitle','Машыгуу аяктады');text('drillPrompt',first+' / '+queue.length+(kind==='line'?' · кеңешсиз чогулду':' · биринчи аракетте туура'));
     text('drillStep','Даяр');text('drillNext','Дагы машыгуу');next.hidden=false;return;
   }
   text('drillStep',(pos+1)+' / '+queue.length);
   text('drillNext',pos+1===queue.length?'Жыйынтык':'Кийинки →');$('drillHelp').hidden=false;
   if(kind==='line'){
     text('drillTitle','Сүйлөмдү чогулт · артка алуу үчүн сөздү кайра бас');
     text('drillPrompt',q.ky);solution=q.ru;pieces=lineTokens(q.ru);q.order=shuffled(pieces.map((_,i)=>i));if(q.order.every((v,i)=>i===v))q.order.reverse();
     $('drillLine').hidden=check.hidden=false;tokens();
   }else{
     text('drillTitle',q.title);text('drillPrompt',q.question);solution=q.right;
     if(kind==='pick')for(const o of shuffled(q.opts))button(pick,o.label,()=>grade(o.label,o.key)).dataset.key=o.key;
     else{text('drillCue','Таяныч: '+writeRules[q.id].cue);$('drillCue').hidden=entry.hidden=check.hidden=false;check.disabled=false}
   }
 }
 function lineMatches(q){
   const built=lineKey(chosen.map(i=>pieces[i]));
   if(built===lineKey(pieces))return 'model';
   return (lineRules[q.ru.normalize('NFC').replace(/\u0301/g,'')]||[]).some(x=>lineKey([x])===built)?'listed':'';
 }
 function grade(answer,key){
   if(locked||!answer.trim())return;
   const q=queue[pos],order=kind==='line'?lineMatches(q):'',ok=kind==='pick'?key===q.key:kind==='write'?writeMatches(answer,q):!!order;
   if(kind!=='line'&&!tries&&!storageBlocked){
     const records=cleanLessonReview(),prev=records[q.id];
     if(!prev||prev.due<=Date.now()){
       records[q.id]=Learning.lessonGrade(prev,ok);S.lessonReview=records;save();renderLessonOverview(true)
     }
   }
   if(ok&&(kind==='line'?!helped:!tries))first++;
   tries++;result.dataset.state=ok?'ok':kind==='line'?'note':'retry';
   if(!ok&&tries===1){
     result.textContent=kind==='line'?'Бул тартип тизмебизде жок. Ал сөзсүз ката дегенди билдирбейт. Үлгү мындай башталат — '+pieces[0]+'…':q.hint||'Сүйлөмдү дагы бир жолу оку.';
     if(kind==='line'){chosen=[];tokens()}else if(kind==='write'){entry.select()}
     return;
   }
   locked=true;
   result.textContent=order==='listed'?'Туура! Бул тартип да болот. Үлгү — '+solution:(ok?'Туура! ':'Үлгү — ')+solution+(q.why?' · '+q.why:'');
   for(const b of pick.children){b.disabled=true;if(kind==='pick'&&b.dataset.key===q.key)b.classList.add('drill-good')}
   check.hidden=entry.hidden=$('drillHelp').hidden=true;next.hidden=false;next.focus({preventScroll:true})
 }
 check.onclick=()=>grade(kind==='line'?chosen.map(i=>pieces[i]).join(' '):entry.value);
 entry.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check.click()}};
 next.onclick=()=>{if(pos>=queue.length)start(kind);else{pos++;draw()}};
 $('drillHelp').onclick=()=>{const q=queue[pos];helped=true;if(!tries)tries=1;result.textContent=kind==='line'?pieces.slice(0,2).join(' ')+'…':(q.hint||'Биринчи тамга — '+solution[0])};
 host.querySelectorAll('[data-drill]').forEach(b=>b.onclick=()=>start(b.dataset.drill));
 start('pick');
}
mountDrills();


let hintUsed=new WeakSet();
function resetLessons(){
 hintUsed=new WeakSet();
 document.querySelectorAll('.lesson-question input').forEach(x=>x.checked=false);
 document.querySelectorAll('.lesson-result').forEach(x=>x.textContent='');
 document.querySelectorAll('.grammar-lesson textarea').forEach(x=>x.value='');
 document.querySelectorAll('.grammar-lesson input[type=checkbox]').forEach(x=>x.checked=false);
 lessonDueOnly=false;$("lessonFeedback").hidden=true;renderLessonOverview(true);
}
{
 $("lessonAll").onclick=()=>{lessonDueOnly=false;renderLessonOverview(true)};
 $("lessonDue").onclick=()=>{lessonDueOnly=true;renderLessonOverview(true)};
 lessonButtons.forEach(b=>{
   const box=b.closest("fieldset");
   box.addEventListener("change",()=>{box.querySelector(".lesson-result").textContent=""});
   b.onclick=()=>{const area=b.closest("fieldset"),choice=area.querySelector("input:checked"),out=area.querySelector(".lesson-result");
 if(!choice){out.textContent="Жоопту танда.";return}
 $("lessonFeedback").hidden=true;const ok=choice.value===b.dataset.right,records=cleanLessonReview();
 if(!ok&&b.dataset.hint&&!hintUsed.has(b)){hintUsed.add(b);out.textContent="Кеңеш: "+b.dataset.hint+" Кайра аракет кыл.";}else{out.textContent=(ok?"Туура! ":"Кайра кара: ")+b.dataset.explanation;if(ok)hintUsed.delete(b);}
 if(storageBlocked){out.textContent+=" · Прогресс сакталган жок.";return}
 records[b.dataset.qid]=Learning.lessonGrade(records[b.dataset.qid],ok);
 S.lessonReview=records;
 if(!save()){out.textContent+=" · Прогресс сакталган жок.";return}
 if(ok){
   out.textContent+=" · Кийинки кайталоо: "+Learning.day(0,records[b.dataset.qid].due);
   if(lessonDueOnly){
     const feedback=$("lessonFeedback");
     feedback.textContent=out.textContent;feedback.hidden=false;
     renderLessonOverview(true);
     const next=lessonButtons.find(x=>!x.closest("fieldset").hidden);
     if(next){next.closest("details").open=true;next.closest("fieldset").before(feedback)}
     else $("lessonOverview").after(feedback);
     feedback.focus();return;
   }
 }
 renderLessonOverview();
 }});
 renderLessonOverview();
}


// Independent, self-rated flashcards; historical source terms never enter scored quiz or core progress.
const extId=ru=>"x-"+Array.from(nz(ru),c=>c.codePointAt(0).toString(16)).join("-");
const extensionRows=Course.lang==="ru"?[
 ...ST.map(w=>({id:extId(w.ru),ru:w.ru,ky:w.ky,stress:w.stress,example:w.example,pos:w.pos,source:false,unscored:!!w.unscored,note:w.provisional?w.usageNote:"",latest:["13.8.0","13.8.5"].includes(w.wordBatch),rkey:nz(w.ru),kkey:nz(w.ky)})),
 ...referenceIndex.map(w=>({id:extId(w.ru),ru:w.ru,ky:w.learning?.ky||w.ky.join("; "),historical:w.ky.join("; "),stress:w.display,variants:Array.isArray(accentData.forms[w.ru]),recent:w.learning?.batch==="13.7.15",lastBatch:w.learning?.batch==="13.7.8",prevContext:w.learning?.batch==="13.7.4",priorRecent:w.learning?.batch==="13.7.2",example:w.learning?.example,pos:w.learning?.pos,topic:w.learning?.topic,enriched:!!w.learning,previous:w.learning?.batch==="13.5.0",sourceDaily:w.learning?.batch==="13.7.0",sourceLatest:w.learning?.batch==="13.6.1",source:true,rkey:w.rkey,kkey:w.kkey}))
]:[];
const extById=new Map(extensionRows.map(w=>[w.id,w]));
if(extById.size!==extensionRows.length)throw Error("Duplicate extended card");
function extRecords(){
 const out={};if(Course.lang!=="ru")return out;const raw=S.extendedReview;
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const [id,v] of Object.entries(raw))if(extById.has(id)&&v&&Number.isInteger(v.stage)&&v.stage>=0&&v.stage<=5&&Number.isFinite(v.due)&&v.due>=0&&v.due<=8640000000000000)out[id]={stage:v.stage,due:v.due};
 return out;
}
let extPosition=0,extPool=[],extCurrent=null,extRevealed=false;
function extFilter(){
 const mode=$("extMode").value,q=nz($("extSearch").value);
 return extensionRows.filter(w=>!(w.source&&!w.enriched)).filter(w=>(mode==="all"||(mode==="recent"?w.recent:mode==="lastBatch"?w.lastBatch:mode==="prevContext"?w.prevContext:mode==="priorRecent"?w.priorRecent:mode==="latest"?w.latest:mode==="previous"?w.previous:mode==="sourceDaily"?w.sourceDaily:mode==="sourceLatest"?w.sourceLatest:mode==="enriched"?w.enriched:mode==="source"?w.source:!w.source))&&(!q||w.rkey.includes(q)||w.kkey.includes(q)));
}
function renderExtended(reset=false){
 if(Course.lang!=="ru")return;
 extPool=extFilter();if(reset)extPosition=0;extPosition=Math.max(0,Math.min(extPosition,extPool.length-1));
 extCurrent=extPool[extPosition]||null;extRevealed=false;
 const rec=extRecords(),now=Date.now(),newCount=extPool.filter(w=>!rec[w.id]).length,due=extPool.filter(w=>rec[w.id]?.due<=now).length;
 $("extStats").textContent=extPool.length+" жазуу · жаңы "+newCount+" · кайталоо "+due+" · машыгылган "+(extPool.length-newCount);
 $("extNumber").max=String(Math.max(1,extPool.length));$("extNumber").value=String(extPosition+1);
 $("extNumber").disabled=!extPool.length;$("extPrev").disabled=extPosition===0;$("extNext").disabled=extPosition>=extPool.length-1;
 $("extDue").disabled=!extPool.length;$("extReveal").disabled=!extCurrent;$("extAudio").disabled=!extCurrent;
 $("extAnswer").hidden=true;$("extAgain").disabled=false;$("extKnow").disabled=false;$("extFeedback").textContent="";
 $("extWord").textContent=extCurrent?(extCurrent.stress||extCurrent.ru):"Табылган жок";
 $("extQuality").textContent=extCurrent?(extCurrent.enriched?"Окууга ылайыкталган · редакциялык сунуш · "+extCurrent.topic:extCurrent.source?"Булактык · Юдахин, 1965 · маанисин текшер":extCurrent.note?"Талаштуу котормо · тестке кирбейт · "+extCurrent.note:extCurrent.unscored?"Жаңы карточка · текшериле элек · тестке кирбейт":"Негизги окуу карточкасы"):"";
 if(extCurrent?.variants)$("extQuality").textContent+=" · Басымы маанисине жараша өзгөрүшү мүмкүн.";
 if(extCurrent?.source&&["за","вне","сверх","вот"].includes(extCurrent.ru))$("extQuality").textContent+=" · Бул кызматчы сөздүн басымы сүйлөмгө жараша болот.";
 $("extTranslation").textContent=extCurrent?.ky||"";
 $("extPart").textContent=extCurrent?.pos||"";
 $("extHistorical").textContent=extCurrent?.enriched?"Юдахин, 1965: "+extCurrent.historical:"";
 $("extExample").textContent=extCurrent?.example?extCurrent.example.ru+" — "+extCurrent.example.ky:(extCurrent?.source?"Азыркы котормосу менен мисалы тактала элек. Дефис кыргызча этиштин уңгусу болушу мүмкүн.":"");
}
function openExtended(word){
 if(Course.lang!=="ru")return;
 $("extMode").value="all";$("extSearch").value="";
 document.querySelector('[data-p="extended"]').click();
 const at=extPool.findIndex(w=>w.rkey===nz(word));if(at>=0){extPosition=at;renderExtended()}
}
if(Course.lang==="ru"){
 $("extMode").onchange=()=>renderExtended(true);
 let extDebounce;$("extSearch").oninput=()=>{clearTimeout(extDebounce);extDebounce=setTimeout(()=>renderExtended(true),150)};
 $("extPrev").onclick=()=>{extPosition--;renderExtended()};$("extNext").onclick=()=>{extPosition++;renderExtended()};
 $("extNumber").onchange=()=>{extPosition=Math.floor(Number($("extNumber").value)||1)-1;renderExtended()};
 $("extDue").onclick=()=>{const r=extRecords(),n=Date.now(),start=(extPosition+1)%Math.max(1,extPool.length);let best=-1;for(let i=0;i<extPool.length;i++){const j=(start+i)%extPool.length;if(r[extPool[j].id]?.due<=n){best=j;break}if(best<0&&!r[extPool[j].id])best=j}if(best>=0){extPosition=best;renderExtended()}else $("extFeedback").textContent="Бүгүн кайталоо жок. Сөздү өзүң тандай аласың."};
 $("extReveal").onclick=()=>{if(!extCurrent||extRevealed)return;extRevealed=true;$("extAnswer").hidden=false};
 $("extAudio").onclick=()=>{if(extCurrent)say(extCurrent.ru)};
 const rate=ok=>{if(!extCurrent||!extRevealed)return;if(storageBlocked){$("extFeedback").textContent="Прогресс сакталган жок.";return}const r=extRecords(),id=extCurrent.id;r[id]=Learning.lessonGrade(r[id],ok);S.extendedReview=r;if(!save()){$("extFeedback").textContent="Прогресс сакталган жок.";return}renderExtended();$("extAnswer").hidden=false;$("extReveal").disabled=true;$("extAgain").disabled=true;$("extKnow").disabled=true;$("extFeedback").textContent=ok?"Кийинки кайталоо: "+Learning.day(0,r[id].due):"Бүгүн кайра кайталоо керек.";};
 $("extAgain").onclick=()=>rate(false);$("extKnow").onclick=()=>rate(true);
}

function showLatestWords(){if(Course.lang==="ru"){$("extSearch").value="";$("extMode").value="latest";document.querySelector('[data-p="extended"]').click();return}releaseOnly=true;for(const id of ["se","dc","dstar","dpos"])$(id).value="";dictPage=0;document.querySelector('[data-p="dict"]').click()}
$("dictRelease").textContent="Жаңы карточкалар · "+newReleaseRows.length;
const readingUI=Course.lang==="ru"?ReadingUI.mount($("reading"),{offsets:accentData.readingOffsets,yo:accentData.readingYo,skip:accentData.readingSkip,accentOn:S.readingStress!==false,setAccent:on=>{S.readingStress=on;save()},getProgress:()=>S.readingProgress||{},setProgress:(id,value)=>{if(!/^read-\d{2}$/.test(id)||!Number.isSafeInteger(value.page)||value.page<0||value.page>10000||typeof value.completed!=="boolean")return false;const next={...(S.readingProgress||{})};delete next[id];next[id]=value;S.readingProgress=next;return save()}}):null;
if(Course.lang!=="ru")document.querySelector('#grammarSubnav [data-p="reading"]')?.remove();
const dictPages=new Set(["dict","extended","add"]),practicePages=new Set(["learn","prac"]),grammarPages=new Set(["courseGrammar","phr","reading"]);
function navState(page){
 document.body.dataset.page=page;
 if(typeof history!=="undefined"&&history.replaceState){
   const u=new URL(location.href);u.hash=page;u.searchParams.delete("new");history.replaceState(null,"",u.href);
 }
 const primary=dictPages.has(page)?"dict":practicePages.has(page)?"learn":grammarPages.has(page)?"courseGrammar":page;
 $("dictSubnav").hidden=!dictPages.has(page);$("practiceSubnav").hidden=!practicePages.has(page);$("grammarSubnav").hidden=!grammarPages.has(page);
 document.querySelectorAll(".tab").forEach(x=>{const isPrimary=!!x.closest(".primary-tabs"),active=x.dataset.p===(isPrimary?primary:page);x.classList.toggle("on",active);if(active)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
 if(lastPage==='reading')readingUI?.flush();stopBlitz();navState(b.dataset.p);
 document.querySelectorAll(".pg").forEach(x=>x.classList.toggle("hid",x.id!==b.dataset.p));document.body.classList.toggle("quiz-screen",b.dataset.p==="prac");lastPage=b.dataset.p;window.scrollTo(0,0);
 if(b.dataset.p!=="daily")stopStudy();if(b.dataset.p==="prac"){if(!launchingCustom&&!resumeP())startP()}
 if(b.dataset.p==="reading")readingUI?.show();if(b.dataset.p==="dict")rd();if(b.dataset.p==="extended")renderExtended(true);if(b.dataset.p==="courseGrammar")renderLessonOverview(true);
 if(b.dataset.p==="learn")renderReview();if(b.dataset.p==="daily"){stopStudy();renderDaily()}
});

const RANKS=[["BRONZE",0,"#b98a58"],["SILVER",500,"#a5b7ca"],["GOLD",1500,"#d6a93d"],["PLATINUM",3000,"#54b9c4"],["DIAMOND",5000,"#6499e5"],["MASTER",10000,"#a685df"],["LEGEND",20000,"#d6a93d"]];
function announceRank(rank){const el=document.createElement("div");el.className="rank-toast";el.setAttribute("role","status");el.textContent="Жаңы ранг: "+rank;document.body.append(el);setTimeout(()=>el.remove(),3500)}
function rankFor(xp){return [...RANKS].reverse().find(r=>xp>=r[1])||RANKS[0]}
function unlockAchievements(mastered=Number($("a2").textContent)){for(const [ok,label] of [[S.sk.n>=7,"7 күн"],[mastered>=100,"100 сөз"],[S.xp>=500,"500 XP"],[mastered>=500,"500 сөз"],[S.answers>=100,"100 жооп"],[S.xp>=20000,"Legend"]])if(ok&&!S.achievements.includes(label))S.achievements.push(label)}
function renderProfile(){const r=rankFor(S.xp),next=RANKS[RANKS.indexOf(r)+1];$('rankCard').innerHTML='<div class="rank-card"><span class="rank-icon" style="color:'+r[2]+'">◆</span><div><b style="color:'+r[2]+'">'+r[0]+'</b><p>'+S.xp+' XP'+(next?' / '+next[1]:'')+'</p><progress aria-label="Рангдын өсүшү" max="100" value="'+(next?Math.round((S.xp-r[1])/(next[1]-r[1])*100):100)+'"></progress></div></div>';const monthTotal=Object.entries(S.hist).filter(([d])=>d.startsWith(today().slice(0,7))).reduce((n,[,v])=>n+v,0);const items=[[S.manual.filter(scoredId).length,'Мурунтан билем'],[S.answers?Math.round(S.correct/S.answers*100)+'%':'—','Тактык (v12.6дан)'],[S.retry.filter(scoredId).length,'Ката кезеги'],[S.nt.n+' / '+(S.notebook[today()]?.length||S.dailySize),'Бүгүнкү туура сөздөр'],[monthTotal,'Бул айдагы аракеттер'],[S.answers,'Тест жооптору (v12.6дан)']];$('profileStats').innerHTML=items.map(([v,l])=>'<div><b>'+v+'</b><span>'+l+'</span></div>').join('');$('achievements').innerHTML=["7 күн","100 сөз","500 XP","500 сөз","100 жооп","Legend"].map(l=>[S.achievements.includes(l),l]).map(([ok,l])=>'<div class="'+(ok?'unlocked':'locked')+'"><b>'+(ok?'✓':'◇')+'</b><span>'+l+'</span></div>').join('')}
let lastPage='daily';$('profileBtn').onclick=()=>{if(lastPage==='reading')readingUI?.flush();document.body.dataset.page='profile';stopBlitz();document.body.classList.remove('quiz-screen');document.querySelectorAll('.pg').forEach(x=>x.classList.toggle('hid',x.id!=='profile'));document.querySelectorAll('.tab').forEach(x=>{x.classList.remove('on');x.removeAttribute('aria-current')});$('dictSubnav').hidden=true;$('practiceSubnav').hidden=true;$('grammarSubnav').hidden=true;stats();renderAnalytics();window.scrollTo(0,0)};$('profileBack').onclick=()=>document.querySelector('[data-p="'+lastPage+'"]').click();
function showWord(id,fromDaily=false){const w=index.byId.get(id);if(!w)return;const d=document.createElement('dialog');d.className='word-dialog';d.setAttribute('aria-label',sf(w));const ex=getEx(w),original=builtinById.get(id),overlay=original&&w!==original;d.innerHTML='<div class="section-head"><h2 lang="'+Course.lang+'">'+esc(sf(w))+'</h2><button class="btn n sm" data-close>Жабуу</button></div><p>'+esc(visibleGloss(w))+'</p>'+(w.unscored?[]:w.senses||[]).map(v=>'<p>'+esc(v.pos)+' · '+esc(v.ky)+'</p>').join('')+(w.unscored?'<p class="quality-flag">'+(w.reviewContext?'Мааниси оңдолду; упайсыз кайра кара. Мурунку прогресс сакталды.':w.provisional?'Котормосу талаштуу. Упайлуу тестке кирбейт. Мурунку прогресс сакталды.':'Мааниси такталууда. Упайлуу тестке кирбейт. Мурунку прогресс сакталды.')+'</p>':'')+'<p class="m sm">'+esc([w.pos||'Сөз түркүмү такталууда',w.cat,w.register==='technical'?'Кесиптик термин':'',w.lvl?(w.lvl+(w.levelBasis==='minimum'?' · РКИ тизмеси':' · болжолдуу')):'',w.gender&&Course.lang==='ru'?GL[w.gender]||w.gender:'',w.articleBasis==='editorial'?'Артикль · редакциялык сунуш':w.articleBasis==='source-checked'?'Артикль · сөздүктөн такталган':'',w.singular?'Жекелик: '+w.singular+' ('+w.singularGender+')':''].filter(Boolean).join(' · '))+'</p>'+(w.usageNote?'<p class="example-box">'+esc(w.usageNote)+'</p>':'')+(overlay?'<details><summary>Негизги карточка</summary><p>'+esc(original.ky)+'</p>'+(original.example?'<p lang="'+Course.lang+'">'+esc(original.example.ru)+'</p><p>'+esc(original.example.ky)+'</p>':'')+'</details>':'')+(ex?'<div class="example-box"><b lang="'+Course.lang+'">'+esc(ex.ru)+'</b><p>'+esc(ex.ky)+'</p></div>':'<p class="m sm">Мисал азырынча кошула элек.</p>')+relatedMeanings(w)+'<button class="btn n sm" data-audio>🔊 Угуу</button><button class="btn n sm" data-report>Ката бар</button>'+(fromDaily&&canReplaceDaily(id)?'<button class="btn g sm" data-known>Билем · жаңы сөзгө алмаштыруу</button>':'')+(S.manual.includes(id)?'<button class="btn n sm" data-restore>Кайра үйрөнүү</button>':'');document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.querySelector('[data-audio]').onclick=()=>say(w.article?sf(w):w.ru);d.querySelector('[data-report]').onclick=e=>reportWord(w,e.currentTarget);d.querySelector('[data-known]')?.addEventListener('click',()=>{d.close();replaceDaily(id)});d.querySelector('[data-restore]')?.addEventListener('click',()=>{S.manual=S.manual.filter(x=>x!==id);if(!save())return;d.close();rd();renderDaily()});d.addEventListener('close',()=>d.remove());d.showModal()}
let undoDaily=null;
function canReplaceDaily(id){return !storageBlocked&&!S.session&&dailySelected===today()&&S.notebook[today()]?.includes(id)&&!(S.nt.d===today()&&S.dailyCorrect.includes(id))}
function replaceDaily(id){if(!canReplaceDaily(id))return;const list=S.notebook[today()],idx=list?.indexOf(id);if(idx==null||idx<0)return;const w=index.byId.get(id);const used=[...new Set(Object.values(S.notebook).flat())];const candidates=dailyPool(used);const next=candidates.find(x=>x.cat===w.cat&&x.lvl===w.lvl)||candidates[0];if(!next){$('dailyMsg').textContent='Жаңы сөз калган жок. Чыпкаларды өзгөрт.';return}undoDaily={day:today(),idx,id,next:next.id,had:S.manual.includes(id)};undoDaily.retry=S.retry.includes(id);undoDaily.hit=S.retryHits[id];undoDaily.deadline=S.retryAt[id];
 if(!undoDaily.had)S.manual.push(id);S.retry=S.retry.filter(v=>v!==id);delete S.retryHits[id];delete S.retryAt[id];
 list[idx]=next.id;if(!save()){undoDaily=null;renderDaily();return}renderDaily();$('dailyUndo').hidden=false;$('dailyMsg').textContent=sf(w)+' — билем деп белгиленди.'}
$('dailyUndo').onclick=()=>{const u=undoDaily;if(!u||u.day!==today()||S.notebook[u.day]?.[u.idx]!==u.next||!canReplaceDaily(u.next))return;S.notebook[u.day][u.idx]=u.id;if(!u.had)S.manual=S.manual.filter(x=>x!==u.id);if(u.retry){S.retry.push(u.id);if(u.hit)S.retryHits[u.id]=u.hit;if(u.deadline)S.retryAt[u.id]=u.deadline}if(!save())return;undoDaily=null;$('dailyUndo').hidden=true;renderDaily();$('dailyMsg').textContent='Артка кайтарылды.'};
function bindSwipe(rows){
 const trs=[...$('dailyRows').querySelectorAll('tr')];
 trs.forEach((tr,i)=>{
  const w=rows[dailyPage*10+i];if(!w)return;
  const word=tr.querySelector('strong');word.tabIndex=0;word.setAttribute('role','button');
  word.onclick=()=>showWord(w.id,dailySelected===today());
  word.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}};
  if(!canReplaceDaily(w.id))return;
  const cell=tr.lastElementChild,act=document.createElement('button');
  act.type='button';act.className='btn know-action';act.textContent='Билем';act.hidden=true;
  act.setAttribute('aria-label',sf(w)+' — билем, жаңы сөзгө алмаштыруу');
  act.onclick=()=>replaceDaily(w.id);cell.append(act);
  function close(){tr.classList.remove('swipe-open');act.hidden=true}
  function reveal(){trs.forEach(t=>{t.classList.remove('swipe-open');const a=t.querySelector('.know-action');if(a)a.hidden=true});tr.classList.add('swipe-open');act.hidden=false}
  let gesture=null,suppressUntil=0;
  const begin=(x,y,id)=>{gesture={x,y,id,axis:null}};
  function move(x,y){if(!gesture)return null;const dx=x-gesture.x,dy=y-gesture.y;if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=10)gesture.axis=Math.abs(dx)>Math.abs(dy)*1.35?'x':'y';return gesture.axis}
  function finish(x,y){if(!gesture)return false;const dx=x-gesture.x,dy=y-gesture.y,axis=move(x,y);gesture=null;if(axis!=='x')return false;suppressUntil=Date.now()+350;if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.35){dx<0?reveal():close()}return true}
  tr.addEventListener('click',e=>{if(Date.now()<suppressUntil&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation()}},true);
  // Touch events handle Android/iOS even when the browser cancels touch pointers.
  tr.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('button')){gesture=null;return}const t=e.changedTouches[0];begin(t.clientX,t.clientY,t.identifier)},{passive:true});
  tr.addEventListener('touchmove',e=>{if(!gesture||e.touches.length!==1){gesture=null;return}const t=Array.from(e.touches).find(t=>t.identifier===gesture.id);if(t&&move(t.clientX,t.clientY)==='x'&&e.cancelable)e.preventDefault()},{passive:false});
  tr.addEventListener('touchend',e=>{if(!gesture)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===gesture.id);if(t&&finish(t.clientX,t.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
  tr.addEventListener('touchcancel',()=>{gesture=null});
  tr.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||e.target.closest('button'))return;begin(e.clientX,e.clientY,e.pointerId)});
  tr.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!gesture||gesture.id!==e.pointerId)return;if(move(e.clientX,e.clientY)==='x'){try{tr.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}});
  tr.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'&&gesture?.id===e.pointerId)finish(e.clientX,e.clientY)});
  tr.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')gesture=null});
  tr.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&gesture&&!tr.hasPointerCapture(e.pointerId))gesture=null});
  word.onkeydown=e=>{if(e.shiftKey&&e.key==='ArrowLeft'){e.preventDefault();reveal();act.focus()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}};
  act.onkeydown=e=>{if(e.key==='Escape'){close();word.focus()}};
 });
}

$("quizSize").value=S.quizSize;applyTheme();initPhrases();fillC();fillPos();restoreDailySettings();renderDaily();build();if(storageBlocked)storageError();renderAnalytics();document.querySelector(".tab.on").setAttribute("aria-current","page");
if(new URL(location.href).searchParams.get("new")==="1")showLatestWords();else{let hash=location.hash.slice(1);if(Course.lang!=="ru"){if(hash==="reading")hash="courseGrammar";if(hash==="extended")hash="dict"}if(["dict","extended","phr","add","courseGrammar","prac","learn","daily","reading"].includes(hash)&&(!["extended","reading"].includes(hash)||Course.lang==="ru"))document.querySelector('[data-p="'+hash+'"]').click()}

} catch(error){console.error(error); const msg=document.createElement('p');msg.textContent='Сөздүк жүктөлгөн жок. Интернетти текшерип, баракты жаңыртыңыз.';msg.setAttribute('role','alert');const recover=document.createElement('a');recover.href='./update.html?lang='+Course.lang;recover.textContent=' Жаңыртууну калыбына келтирүү';msg.append(recover);document.querySelector('main').prepend(msg);}
})();
