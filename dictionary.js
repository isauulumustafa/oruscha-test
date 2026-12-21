'use strict';
const Vocabulary = (() => {
  const languages = {source:Course.lang, target:'ky', voice:Course.voice};
  const exact = s => String(s).normalize('NFC').replace(/[’‘]/g,"'").toLowerCase().replace(/́/g,'').replace(/\s+/g,' ').trim();
  const searchKey = s => exact(s).replace(/ё/g,'е');
  const idFor = s => 'w-'+Array.from(exact(s),c=>c.codePointAt(0).toString(16)).join('-');
  function availableId(text,used) {
    const root=idFor(text); let id=root, i=1;
    while(used.has(id)) id=root+'-u'+(i++);
    return id;
  }
  function shuffle(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  function create(builtins,custom) {
    const builtinIds=new Set(builtins.map(w=>w.id)), personal=new Map(custom.map(w=>[w.id,w]));
    const rows=builtins.map(w=>personal.has(w.id)?{...w,...personal.get(w.id),pos:personal.get(w.id).pos||w.pos,example:null,senses:[],accepted:[]}:w);
    for(const w of custom) if(!builtinIds.has(w.id)) rows.push(w);
    const byId=new Map(), byRu=new Map(), glosses=new Map(), categories=new Map(), search=new Map();
    for(const w of rows){
      byId.set(w.id,w); byRu.set(exact(w.ru),w);
      const terms=[...new Set(w.ky.split(/[;,]/).map(exact).filter(Boolean))];
      search.set(w.id,{ru:searchKey(w.ru),ky:searchKey(w.ky),terms});
      for(const t of terms){if(!glosses.has(t))glosses.set(t,{count:0,parts:new Map()});const group=glosses.get(t);group.count++;group.parts.set(w.pos||'',1+(group.parts.get(w.pos||'')||0))}
      if(!categories.has(w.cat))categories.set(w.cat,[]);
      categories.get(w.cat).push(w);
    }
    function unambiguous(term,w){
      const group=glosses.get(term);
      return w.pos?group.parts.get(w.pos)===1&&!group.parts.has(''):group.count===1;
    }
    const eligible=new Set();
    for(const w of rows){
      if(w.senses?.length>1 || w.unscored) continue;
      if(search.get(w.id).terms.every(t=>unambiguous(t,w))) eligible.add(w.id);
    }
    function answersMatch(value,w){const x=exact(value);return (w.article&&x===exact(w.article+" "+w.ru))||x===exact(w.ru)||(!byRu.has(x)&&!w.strictYo&&exact(w.ru).includes('ё')&&x===exact(w.ru).replace(/ё/g,'е'))||(w.accepted||[]).some(a=>exact(a)===x)}
    function choices(w) {
      const out=[w],ru=new Set([searchKey(w.ru)]),terms=new Set(search.get(w.id).terms);
      function take(v){
        const t=search.get(v.id).terms,r=searchKey(v.ru);
        if(ru.has(r)||t.some(s=>terms.has(s))||answersMatch(v.ru,w)||answersMatch(w.ru,v))return;
        out.push(v);ru.add(r);t.forEach(s=>terms.add(s));
      }
      for(const pool of [categories.get(w.cat)||[],rows]){
        for(let n=0;n<24&&pool.length&&out.length<4;n++)take(pool[Math.floor(Math.random()*pool.length)]);
        if(out.length===4)break;
      }
      if(out.length<4)for(const v of rows){take(v);if(out.length===4)break}
      return shuffle(out);
    }
    return {rows,byId,byRu,categories,search,canWrite:w=>eligible.has(w.id),answersMatch,choices};
  }
  return {languages,exact,searchKey,idFor,availableId,create,shuffle};
})();
