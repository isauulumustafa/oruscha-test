'use strict';
const Vocabulary = (() => {
  const languages = {source:Course.lang, target:'ky', voice:Course.voice};
  const clean=s=>String(s).normalize('NFC').replace(/[’‘]/g,"'").replace(/́/g,'').replace(/\s+/g,' ').trim();
  const exact=s=>clean(s).toLowerCase();
  const searchKey=s=>exact(s).replace(/ё/g,'е');
  const idFor=s=>'w-'+Array.from(exact(s),c=>c.codePointAt(0).toString(16)).join('-');
  function availableId(text,used) {
    const root=idFor(text); let id=root,i=1;
    while(used.has(id))id=root+'-u'+(i++);
    return id;
  }
  function shuffle(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    return a;
  }
  const display=w=>w.article?w.article+' '+w.ru:w.stress||w.ru;
  function create(builtins,custom) {
    const builtinIds=new Set(builtins.map(w=>w.id)), personal=new Map(custom.map(w=>[w.id,w]));
    const rows=builtins.map(w=>personal.has(w.id)?{...w,...personal.get(w.id),pos:personal.get(w.id).pos||w.pos,example:null,senses:[],accepted:[]}:w);
    for(const w of custom)if(!builtinIds.has(w.id))rows.push(w);
    const byId=new Map(),byRu=new Map(),glosses=new Map(),categories=new Map(),search=new Map();
    const related=new Map(),senses=new Map(),seen=new Map(),duplicates=new Set(),eligible=new Set();
    for(const w of rows){
      byId.set(w.id,w);
      byRu.set(exact(w.ru),w);
      byRu.set(exact(display(w)),w);
      const terms=[...new Set(w.ky.split(/[;,]/).map(exact).filter(Boolean))];
      const form=searchKey(w.ru);
      const key=JSON.stringify([clean(display(w)),exact(w.ky),w.pos||'']);
      if(!related.has(form))related.set(form,[]);
      related.get(form).push(w);
      const spellings=[...new Set([form,searchKey(display(w)),...(w.accepted||[]).map(searchKey)])];
      search.set(w.id,{spellings,ru:form,full:searchKey(display(w)),ky:searchKey(w.ky),aliases:(w.accepted||[]).map(searchKey),terms,key});
      if(!categories.has(w.cat))categories.set(w.cat,[]);
      categories.get(w.cat).push(w);
      if(w.unscored)continue;
      if(seen.has(key))duplicates.add(w.id);
      else seen.set(key,w.id);
      if(!senses.has(form))senses.set(form,new Set());
      senses.get(form).add(exact(w.ky));
      for(const t of terms){
        if(!glosses.has(t))glosses.set(t,new Map());
        const group=glosses.get(t),pos=w.pos||'';
        if(!group.has(pos))group.set(pos,new Set());
        group.get(pos).add(form);
      }
    }
    function matches(w,q){
      const s=search.get(w.id);
      return !q||s.ru.includes(q)||s.full.includes(q)||s.ky.includes(q)||s.aliases.some(a=>a.includes(q));
    }
    function unambiguous(term,w){
      const g=glosses.get(term);
      return !!g && (w.pos?g.get(w.pos)?.size===1&&!g.has(''):g.size===1&&g.get('')?.size===1);
    }
    for(const w of rows){
      const t=search.get(w.id).terms;
      if(!w.unscored && !(w.senses?.length>1) && t.length && t.every(v=>unambiguous(v,w)))eligible.add(w.id);
    }
    function answersMatch(value,w){
      const x=exact(value);
      if(w.caseSensitive)return clean(value)===clean(w.ru);
      return x===exact(display(w))||(!w.requireCorrectForm&&x===exact(w.ru))||
        (!byRu.has(x)&&!w.strictYo&&exact(w.ru).includes('ё')&&x===exact(w.ru).replace(/ё/g,'е'))||
        (w.accepted||[]).some(a=>exact(a)===x);
    }
    function conflict(a,b){
      const sa=search.get(a.id),sb=search.get(b.id);
      return sa.terms.some(t=>sb.terms.includes(t)) || sa.spellings.some(t=>sb.spellings.includes(t));
    }
    function validOptions(ids,answer){
      if(ids.length!==4 || !ids.includes(answer.id))return false;
      const pool=ids.map(id=>byId.get(id));
      return pool.every((w,i)=>w&&!w.unscored&&!pool.slice(0,i).some(v=>conflict(w,v)));
    }
    function otherMeanings(w){
      const current=search.get(w.id);
      return distinct((related.get(current.ru)||[]).filter(v=>!v.unscored && search.get(v.id).key!==current.key));
    }
    function choices(w){
      const out=[w],ru=new Set([searchKey(w.ru)]),terms=new Set(search.get(w.id).terms);
      function take(v){
        if(v.unscored)return;
        const t=search.get(v.id).terms,r=searchKey(v.ru);
        if(ru.has(r)||t.some(s=>terms.has(s))||out.some(o=>conflict(o,v)))return;
        out.push(v);ru.add(r);t.forEach(s=>terms.add(s));
      }
      for(const pool of [categories.get(w.cat)||[],rows]){
        for(let n=0;n<24&&pool.length&&out.length<4;n++)take(pool[Math.floor(Math.random()*pool.length)]);
        if(out.length===4)break;
      }
      if(out.length<4)for(const v of rows){take(v);if(out.length===4)break}
      return shuffle(out);
    }
    // Keep every ID in the profile. Only group exact repeats in freshly built sets.
    function distinct(list) {
      const used=new Set();
      return list.filter(w=>{const k=search.get(w.id).key;if(used.has(k))return false;used.add(k);return true});
    }
    const examples=new Map();
    for(const w of rows){
      if(!personal.has(w.id)&&w.example?.ru&&w.example.ky&&(!w.unscored||w.reviewContext))
        examples.set(search.get(w.id).key,w.example);
    }
    function exampleFor(w){
      if(w.unscored&&!w.reviewContext)return null;
      return w.example||(!personal.has(w.id)&&examples.get(search.get(w.id)?.key))||null;
    }
    const ambiguous=w=>(senses.get(search.get(w.id).ru)?.size||0)>1;
    return {exampleFor,rows,byId,byRu,categories,search,matches,distinct,duplicates,ambiguous,
      otherMeanings,validOptions,conflict,canWrite:w=>eligible.has(w.id),answersMatch,choices};
  }
  return {languages,exact,searchKey,idFor,availableId,create,shuffle,display};
})();
