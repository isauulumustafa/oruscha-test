'use strict';
const Learning = (() => {
  const intervals=[0,1,3,7,16,35];
  function day(offset=0,now=Date.now()){
    const d=new Date(now);d.setDate(d.getDate()+offset);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function midnightAfter(n,now){const d=new Date(now);d.setDate(d.getDate()+n);d.setHours(0,0,0,0);return +d}
  function grade(previous,ok,written,now){
    const c={...(previous||{b:0,d:0,mc:0})};
    if(ok&&c.d>now)return c;
    if(!ok)return {b:Math.max(0,c.b-2),mc:0,d:now};
    if(!written&&!c.mc)return {...c,mc:1,d:midnightAfter(1,now)};
    if(c.b===5)return {b:5,mc:0,d:midnightAfter(120,now)};
    const b=Math.min(5,c.b+1);
    return {b,mc:0,d:midnightAfter(intervals[b],now)};
  }
  function correction(stage,deadline,ok,now){
    if(!ok)return {stage:2,deadline:0};
    if(stage===2 || (stage===1&&!deadline))return {stage:1,deadline:now+86400000};
    if(stage===1&&now<deadline)return {stage,deadline};
    return {stage:0,deadline:0};
  }
  function lessonGrade(previous,ok,now=Date.now()){
    const intervals=[1,3,7,14,30],v=previous&&Number.isInteger(previous.stage)&&previous.stage>=0&&previous.stage<=5&&Number.isFinite(previous.due)&&previous.due>=0?previous:{stage:0,due:0};
    if(!ok)return {stage:0,due:now};
    if(v.due>now)return {stage:v.stage,due:v.due};
    const stage=Math.min(5,v.stage+1);
    return {stage,due:midnightAfter(intervals[stage-1],now)};
  }
  function digits(value){const text=String(value).trim();return /^[0-9]+$/.test(text)?Number(text):null}
  return {day,grade,correction,lessonGrade,digits};
})();
