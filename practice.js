'use strict';
const Practice = {
  deck(base, size, smart, profile, day, now) {
    const manual=new Set(profile.manual), retry=new Set(profile.retry);
    const daily=new Set(profile.notebook[day]||[]);
    const pending=[],due=[],fresh=[],seen=[],other=[];
    for(const w of base){
      if(manual.has(w.id))continue;
      const card=profile.cards[w.id];
      if(retry.has(w.id)){if(!(profile.retryAt[w.id]>now))pending.push(w)}
      else if(card && card.d<=now)due.push(w);
      else if(daily.has(w.id))fresh.push(w);
      else if(card)seen.push(w);
      else other.push(w);
    }
    due.sort((a,b)=>profile.cards[a.id].d-profile.cards[b.id].d);
    const shuffle=Vocabulary.shuffle, lists=[shuffle(pending),due,shuffle(fresh),shuffle(seen),shuffle(other)];
    const order={A1:['A1','A2','B1'],A2:['A2','A1','B1'],B1:['B1','A2','A1']}[profile.dailyLv]||(Course.lang==='ru'?null:['A1','A2','B1']);
    if(order){const rank=w=>{const i=order.indexOf(w.lvl);return i<0?3:i};lists[4].sort((a,b)=>rank(a)-rank(b))}
    const out=[],cursor=[0,0,0,0,0];
    function take(group, limit){
      const list=lists[group];
      while(limit-->0 && out.length<size && cursor[group]<list.length)out.push(list[cursor[group]++]);
    }
    take(0,Math.ceil(size/2));take(1,smart?Math.ceil(size*.25):size);
    if(smart){take(2,Math.ceil(size*.3));take(3,Math.ceil(size*.2))}
    for(const group of [1,2,4,3,0])take(group,size);
    return shuffle(out);
  },
  grammarOrder(options, saved) {
    if(saved.length===options.length&&new Set(saved).size===options.length&&saved.every(v=>options.includes(v)))return saved;
    return Vocabulary.shuffle(options);
  }
};
