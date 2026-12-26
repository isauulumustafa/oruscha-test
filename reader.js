
'use strict';
const ReadingUI=(()=>{
  function mount(root,{getProgress,setProgress}){
    const el=id=>root.querySelector('#'+id),list=el('readingList'),view=el('readingView'),status=el('readingStatus');
    let catalogue=null,loading=null,current=null,pages=[],page=0,oldComplete=false;
    const add=(tag,parent,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;parent.append(x);return x};
    const link=(parent,text,url,cls)=>{const x=add('a',parent,text,cls);x.href=url;x.target='_blank';x.rel='noopener noreferrer';return x};
    const progress=()=>getProgress()||{};
    const chunks=paragraphs=>{const out=[];let part=[],words=0;for(const text of paragraphs){const count=text.trim().split(/\s+/).length;if(part.length&&words+count>150){out.push(part);part=[];words=0}part.push(text);words+=count}if(part.length)out.push(part);return out};
    function checkBook(b){return b&&/^read-\d{2}$/.test(b.id)&&Number.isInteger(b.level)&&b.level>=1&&b.level<=11&&typeof b.title==='string'&&typeof b.author==='string'&&typeof b.edition==='string'&&typeof b.description==='string'&&typeof b.sourceUrl==='string'&&b.sourceUrl.startsWith('https://')&&['collection','work'].includes(b.kind)&&(!b.paragraphs||(Array.isArray(b.paragraphs)&&b.paragraphs.length>0&&b.paragraphs.every(p=>typeof p==='string'&&p.trim().length>0)&&b.credit?.source&&b.credit?.rights&&b.credit?.spelling))}
    async function load(){
      if(catalogue)return catalogue;if(loading)return loading;
      loading=fetch('./reading-books.json?v=13.7.12').then(async r=>{if(!r.ok)throw Error('catalogue unavailable');const data=await r.json();if(!Array.isArray(data.books)||data.books.length!==11||!data.books.every(checkBook)||new Set(data.books.map(b=>b.id)).size!==11)throw Error('invalid catalogue');catalogue=data.books;return catalogue}).finally(()=>{loading=null});return loading;
    }
    function store(completed=false){if(!current)return false;const success=setProgress(current.id,{page,completed:oldComplete||completed});oldComplete=oldComplete||completed&&success;status.textContent=success?'':'Окуу орду сакталган жок. Башка терезени жаап, кайра аракет кыл.';return success}
    function card(b){
      const box=add('article',list,undefined,'reader-card');const meta=add('div',box,undefined,'reader-card-meta');add('span',meta,'Деңгээл '+b.level,'reader-level');add('span',meta,b.paragraphs?'Офлайн толук чыгарма':b.kind==='collection'?'Онлайн толук жыйнак':'Онлайн толук чыгарма','reader-tag');
      add('h3',box,b.title);add('p',box,b.author,'reader-author');add('p',box,b.description,'reader-desc');
      if(b.paragraphs){const pr=progress()[b.id],n=chunks(b.paragraphs).length,part=Number.isInteger(pr?.page)?Math.min(n,pr.page+1):0;if(part)add('p',box,pr.completed?'Окулду · '+n+' бөлүк':('Окуу орду '+part+' / '+n),'reader-progress');const btn=add('button',box,part?'Улантуу':'Толук чыгарма окуу','btn reader-open');btn.type='button';btn.dataset.readerOpen=b.id;btn.onclick=()=>open(b);}
      else{link(box,b.kind==='collection'?'Расмий толук китепти ачуу ↗':'Толук чыгарманы ачуу ↗',b.sourceUrl,'reader-external');add('p',box,'Онлайн булак; сайттан тышкары ачылат, офлайн көчүрмө жок.','m sm')}
      const d=add('details',box,undefined,'reader-attribution');add('summary',d,'Булак жана басылыш');add('p',d,b.edition);link(d,'Окуу булагы',b.sourceUrl);if(b.archiveUrl&&b.archiveUrl!==b.sourceUrl){add('span',d,' · ');link(d,'Тарыхый басылыш',b.archiveUrl)}if(b.credit){add('p',d,b.credit.source);add('p',d,b.credit.rights);add('p',d,b.credit.spelling);if(b.credit.revision){link(d,'Текст нускасы/авторлор',b.credit.revision)}if(b.credit.licenseUrl){add('span',d,' · ');link(d,'Лицензия',b.credit.licenseUrl)}}
    }
    function renderList(){current=null;view.hidden=true;list.hidden=false;list.replaceChildren();for(const b of catalogue||[])card(b);el('readingCount').textContent=catalogue?catalogue.length+' толук чыгарма/жыйнак · '+catalogue.filter(b=>b.paragraphs).length+' офлайн': '';status.textContent='';}
    function open(b){
      if(!b.paragraphs)return;current=b;pages=chunks(b.paragraphs);const pr=progress()[b.id];page=Math.max(0,Math.min(pages.length-1,Number.isInteger(pr?.page)?pr.page:0));oldComplete=Boolean(pr?.completed);list.hidden=true;view.hidden=false;store(false);renderPage(true)
    }
    function renderPage(focus){
      el('readingTitle').textContent=current.title;el('readingAuthor').textContent=current.author;el('readingEdition').textContent=current.edition;const body=el('readingBody');body.replaceChildren();for(const paragraph of pages[page])add('p',body,paragraph);el('readingPage').textContent='Бөлүк '+(page+1)+' / '+pages.length;el('readingBar').max=pages.length;el('readingBar').value=page+1;el('readingPrev').disabled=page===0;el('readingNext').hidden=page>=pages.length-1;el('readingFinish').hidden=page<pages.length-1||oldComplete;el('readingDone').hidden=!oldComplete;el('readingRestart').hidden=page===0;const src=el('readingCredit');src.replaceChildren();link(src,'Булак: толук текст',current.sourceUrl);if(current.archiveUrl&&current.archiveUrl!==current.sourceUrl){add('span',src,' · ');link(src,'Тарыхый басылыш',current.archiveUrl)}if(current.credit){add('p',src,current.credit.source);add('p',src,current.credit.rights);add('p',src,current.credit.spelling);if(current.credit.revision)link(src,'Тексттин нускасы жана авторлор',current.credit.revision);if(current.credit.licenseUrl){add('span',src,' · ');link(src,'Лицензия',current.credit.licenseUrl)}}if(focus){el('readingTitle').focus({preventScroll:true});el('readingTitle').scrollIntoView({block:'start'})}
    }
    el('readingBack').onclick=()=>{renderList();el('readingIntro').focus({preventScroll:true});root.scrollIntoView({block:'start'})};
    el('readingPrev').onclick=()=>{if(page>0){const prev=page;page--;if(!store(false))page=prev;renderPage(true)}};
    el('readingNext').onclick=()=>{if(page<pages.length-1){const prev=page;page++;if(!store(false))page=prev;renderPage(true)}};
    el('readingRestart').onclick=()=>{const prev=page;page=0;if(!store(false))page=prev;renderPage(true)};
    el('readingFinish').onclick=()=>{if(page===pages.length-1&&store(true)){oldComplete=true;renderPage(false);status.textContent='Толук чыгарма окулду деп белгиленди. Упай кошулган жок.'}};
    return {async show(){try{if(!catalogue)status.textContent='Китептер жүктөлүүдө…';await load();renderList()}catch{status.textContent='Окуу каталогу жеткиликсиз. Интернетке кошулуп, кайра ач.';list.hidden=false;view.hidden=true}}}
  }return {mount};
})();

