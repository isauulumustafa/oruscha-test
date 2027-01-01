'use strict';
const ReadingUI=(()=>{
 function mount(root,{getProgress,setProgress,offsets={},yo={},skip={},accentOn=true,setAccent=()=>{}}){
  const el=id=>root.querySelector('#'+id),view=el('readingView'),topic=el('readingTopic'),chapter=el('readingChapterSelect'),status=el('readingStatus');
  let catalogue=null,loading=null,current=null,pages=[],page=0,savedCompleted=false,suspendUntil=0,timer=null;
  const add=(tag,parent,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;parent.append(x);return x};
  const link=(parent,text,url)=>{if(typeof url!=='string'||!url.startsWith('https://'))return;const x=add('a',parent,text);x.href=url;x.target='_blank';x.rel='noopener noreferrer'};
  const progress=()=>getProgress()||{},embedded=b=>Boolean(b.paragraphs?.length||b.chapters?.length);
  const paragraphList=x=>Array.isArray(x)&&x.length>0&&x.every(p=>typeof p==='string'&&p.trim().length>0);
  const chunks=paragraphs=>{const out=[];let part=[],words=0;for(const text of paragraphs){const count=text.trim().split(/\s+/).length;if(part.length&&words+count>150){out.push(part);part=[];words=0}part.push(text);words+=count}if(part.length)out.push(part);return out};
  const paginate=b=>b.chapters?b.chapters.flatMap((c,i)=>chunks(c.paragraphs).map((paragraphs,part)=>({paragraphs,chapter:i,title:c.title,part}))):chunks(b.paragraphs).map((paragraphs,part)=>({paragraphs,chapter:0,title:"",part}));
  function checkBook(b){return b&&/^read-\d{2}$/.test(b.id)&&Number.isInteger(b.level)&&b.level>=1&&b.level<=11&&['collection','work'].includes(b.kind)&&['title','author','edition','description','sourceUrl'].every(k=>typeof b[k]==='string')&&b.sourceUrl.startsWith('https://')&&(!b.paragraphs||paragraphList(b.paragraphs))&&(!b.chapters||(Array.isArray(b.chapters)&&b.chapters.length>0&&b.chapters.every(c=>typeof c.title==='string'&&c.title.trim()&&paragraphList(c.paragraphs))))&&(!embedded(b)||Boolean(b.credit?.source&&b.credit?.rights&&b.credit?.spelling))}
  async function load(){if(catalogue)return catalogue;if(loading)return loading;loading=fetch('./reading-books.json?v=13.8.11').then(async r=>{if(!r.ok)throw Error('catalogue unavailable');const bytes=await r.arrayBuffer();
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==ReleaseData['reading-books'])throw Error('reading edition mismatch');
    const data=JSON.parse(new TextDecoder().decode(bytes));if(!Array.isArray(data.books)||data.books.length!==21||!data.books.every(b=>checkBook(b)&&embedded(b))||new Set(data.books.map(b=>b.id)).size!==data.books.length)throw Error('invalid catalogue');catalogue=data.books;return catalogue}).finally(()=>loading=null);return loading}
  function savePage(next){if(!current)return false;const last=progress()[current.id];if(last?.page===next&&Boolean(last.completed)===savedCompleted&&Object.keys(progress()).at(-1)===current.id){page=next;return true}if(!setProgress(current.id,{page:next,completed:savedCompleted})){status.textContent='Окуу орду сакталган жок. Браузердин сактагычын текшер.';return false}page=next;status.textContent='';return true}
  function updatePosition(){el('readingPage').textContent='Окуу орду '+(page+1)+' / '+pages.length;el('readingBar').max=pages.length;el('readingBar').value=page+1;}
  function renderCredits(){const box=el('readingCreditsList');box.replaceChildren();for(const b of catalogue){const row=add('div',box,undefined,'reader-credit-row');add('h3',row,b.title);add('p',row,b.author);add('p',row,b.edition);if(b.schoolSource)add('p',row,b.schoolSource);if(b.credit){add('p',row,b.credit.source);add('p',row,b.credit.rights);add('p',row,b.credit.spelling)}link(row,'Тексттин түпкү булагы',b.sourceUrl);if(b.archiveUrl!==b.sourceUrl)link(row,'Тарыхый басылыш',b.archiveUrl);if(b.credit?.revision)link(row,'Транскрипция / редакция тарыхы',b.credit.revision);if(b.credit?.licenseUrl)link(row,'Лицензия',b.credit.licenseUrl);if(b.schoolSourceUrl)link(row,'Мектептик программа же китеп',b.schoolSourceUrl)}}
  function renderTopics(){topic.replaceChildren();const none=add('option',topic,'Тема танда');none.value='';const g1=add('optgroup',topic);g1.label='Китептер жана чыгармалар';const g2=catalogue.some(b=>b.schoolSource)?add('optgroup',topic):null;if(g2)g2.label='Мектеп адабияты';for(const b of catalogue){const option=add('option',b.schoolSource?g2:g1,b.title);option.value=b.id;if(!embedded(b)){option.disabled=true;option.textContent+=' — даярдалып жатат'}}el('readingCount').textContent=catalogue.filter(embedded).length+' толук китеп/чыгарма · офлайн';renderCredits();topic.value=current?.id||''}
  function marked(t){
    if(!accentOn)return t;
    let last='';
    return t.replace(/[А-Яа-яЁё\u0301]+/g,w=>{
      const key=w.toLowerCase(),before=last;last=key;
      if(/[ёЁ\u0301]/.test(w)||skip[key]?.includes(before))return w;
      // Display only: the stored edition keeps its original spelling.
      const y=yo[key];
      if(Number.isInteger(y)&&/е/i.test(w[y]))return w.slice(0,y)+(w[y]==='Е'?'Ё':'ё')+w.slice(y+1);
      const i=offsets[key];
      return Number.isInteger(i)&&/[аеёиоуыэюя]/i.test(w[i])?w.slice(0,i+1)+'\u0301'+w.slice(i+1):w;
    });
  }
  const toggle=el('readingStress');
  function buttonState(){toggle.textContent=accentOn?'Басым ✓':'Басымды көрсөт';toggle.setAttribute?.('aria-pressed',String(accentOn))}
  buttonState();
  toggle.onclick=()=>{accentOn=!accentOn;buttonState();setAccent(accentOn);if(current)renderChapter(true)};
  function renderChapter(restore){const selected=pages[page].chapter;chapter.value=String(selected);const body=el('readingBody');body.classList.toggle('reader-verse',Boolean(current.verse));body.replaceChildren();let first=-1;for(let i=0;i<pages.length;i++){const part=pages[i];if(part.chapter!==selected)continue;if(first<0)first=i;const group=add('div',body,undefined,'reader-part');group.dataset.readerPage=String(i);for(const paragraph of part.paragraphs)add('p',group,marked(paragraph))}el('readingChapterTitle').hidden=!current.chapters;el('readingChapterTitle').textContent=marked(pages[page].title||"");el('readingTitle').textContent=marked(current.title);el('readingAuthor').textContent=current.author;updatePosition();suspendUntil=Date.now()+900;requestAnimationFrame(()=>{if(!current||view.hidden||root.classList.contains('hid')||page>=pages.length||pages[page].chapter!==selected)return;const target=restore&&page!==first?body.querySelector('[data-reader-page="'+page+'"]'):el('readingTitle');target?.scrollIntoView({block:'start',behavior:'instant'})})}
  function open(b){if(!embedded(b))return;current=b;pages=paginate(b);const old=progress()[b.id];page=Math.max(0,Math.min(pages.length-1,Number.isInteger(old?.page)?old.page:0));savedCompleted=Boolean(old?.completed);topic.value=b.id;view.hidden=false;el('readingCredits').open=false;chapter.replaceChildren();el('readingChapters').hidden=!b.chapters;if(b.chapters)b.chapters.forEach((c,i)=>{const o=add('option',chapter,(i+1)+'. '+c.title);o.value=String(i)});savePage(page);renderChapter(true)}
  topic.onchange=()=>{flush();const b=catalogue?.find(x=>x.id===topic.value);if(b)open(b);else{current=null;view.hidden=true}};
  chapter.onchange=()=>{const next=pages.findIndex(x=>x.chapter===Number(chapter.value));if(next>=0&&savePage(next))renderChapter(false);else chapter.value=String(pages[page].chapter)};
  function track(){timer=null;if(!current||root.classList.contains('hid')||view.hidden||Date.now()<suspendUntil)return;const parts=[...el('readingBody').querySelectorAll('.reader-part')];if(!parts.length)return;const marker=Math.min(150,innerHeight*.25);let visible=parts[0];for(const x of parts){if(x.getBoundingClientRect().top<=marker)visible=x;else break}const next=Number(visible.dataset.readerPage);if(Number.isSafeInteger(next)&&next!==page&&savePage(next))updatePosition()}
  function cancel(){if(timer!==null)clearTimeout(timer);timer=null}
  function flush(){if(timer!==null){cancel();track()}}
  function onScroll(){if(!current||root.classList.contains('hid')||view.hidden)return;cancel();timer=setTimeout(track,300)}
  let generation=0;
  function reset(){generation++;cancel();current=null;pages=[];view.hidden=true;topic.value='';el('readingBody').replaceChildren();status.textContent=''}
  window.addEventListener('pagehide',flush);
  window.addEventListener('scroll',onScroll,{passive:true});
  return {reset,flush,async show(){const token=++generation;try{status.textContent='Булактар жүктөлүүдө…';await load();if(token!==generation||root.classList.contains('hid'))return;renderTopics();status.textContent='';if(current){renderChapter(true)}else{view.hidden=true;const remembered=Object.keys(progress()).reverse().find(id=>catalogue.some(b=>b.id===id&&embedded(b)));if(remembered)open(catalogue.find(b=>b.id===remembered))}}catch{if(token!==generation)return;status.textContent='Окуу тексти жеткиликсиз. Интернетти текшер, кайра ач.';view.hidden=true}}}
 }return {mount};
})();
