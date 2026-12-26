'use strict';
const ProfileStorage = (() => {
  const schema = 1270;
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const validDay = day => {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const date = new Date(day + 'T12:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
  };
  function decode(text, legacy = false) {
    const data = JSON.parse(text);
    if (!record(data) || ![undefined, 1260, 1261, schema].includes(data.schema))
      throw Error('Профилдин форматы же версиясы колдоого алынбайт.');
    if (!record(data.cards) && !(legacy && data.cards === undefined && (Array.isArray(data.custom) || Array.isArray(data.stars))))
      throw Error('Профилдин карточкалары окулбай калды.');
    for (const name of ['custom','stars','manual','retry','achievements','dailyCorrect']) {
      if (data[name] !== undefined && !Array.isArray(data[name])) throw Error('Тизме бузулган: '+name);
    }
    for (const name of ['cards','hist','err','notebook','earned','skills','retryHits','retryAt','modeStats','grammarStats','orphans','blitz','sk','nt']) {
      if (data[name] !== undefined && !record(data[name])) throw Error('Талаа бузулган: '+name);
    }
    if(data.readingProgress!==undefined&&(!record(data.readingProgress)||Object.entries(data.readingProgress).some(([id,v])=>!/^read-\d{2}$/.test(id)||!record(v)||!Number.isSafeInteger(v.page)||v.page<0||v.page>10000||typeof v.completed!=="boolean")))throw Error("Invalid reading progress");
    for (const n of ['xp','answers','correct']) {
      if (data[n] !== undefined && (!Number.isSafeInteger(data[n]) || data[n]<0)) throw Error('Упайлар туура эмес.');
    }
    if ((data.correct||0)>(data.answers||0)) throw Error('Жооптордун саны туура эмес.');
    if ((data.custom||[]).some(w=>!record(w)||typeof w.ru!=='string'||!w.ru.trim()||typeof w.ky!=='string'||!w.ky.trim()||w.ru.length>200||w.ky.length>500))
      throw Error('Жеке сөздөр туура эмес. Баштапкы файл сакталат.');
    for (const [d,ids] of Object.entries(data.notebook||{})) if (!validDay(d)||!Array.isArray(ids)) throw Error('Күндөлүктүн датасы же тизмеси туура эмес.');
    for (const [d,n] of Object.entries(data.hist||{})) if (!validDay(d)||!Number.isSafeInteger(n)||n<0) throw Error('Тарых туура эмес.');
    for (const card of Object.values(data.cards||{})) {
      if (!record(card) || !Number.isInteger(card.b) || card.b<0 || card.b>5 || !Number.isFinite(card.d) || card.d<0)
        throw Error('Карточканын графиги бузулган.');
    }
    const uint=v=>Number.isSafeInteger(v)&&v>=0;
    for(const [field,max] of [['earned',63],['skills',15],['retryHits',1],['retryAt',8640000000000000],['err',Number.MAX_SAFE_INTEGER]]){
      for(const v of Object.values(data[field]||{}))if(!uint(v)||v>max)throw Error('Маани жараксыз: '+field);
    }
    for(const field of ['modeStats','grammarStats'])for(const v of Object.values(data[field]||{})){
      if(!record(v)||!uint(v.total)||!uint(v.correct)||v.correct>v.total)throw Error('Статистика жараксыз: '+field);
    }
    if(data.xpDays!==undefined&&(!record(data.xpDays)||Object.values(data.xpDays).some(day=>!validDay(day))))throw Error('XP датасы жараксыз.');
    for(const [object,dateKey,count] of [[data.nt,'d','n'],[data.sk,'last','n']]){
      if(object&&((object[dateKey]!==undefined&&object[dateKey]!==''&&!validDay(object[dateKey]))||(object[count]!==undefined&&!uint(object[count]))))throw Error('Календарь жараксыз.');
    }
    for(const n of Object.values(data.blitz||{}))if(!uint(n))throw Error('Блиц упайлары жараксыз.');
    if(data.session!==undefined&&data.session!==null&&!record(data.session))throw Error('Тест жараксыз.');
    return data;
  }
  // Hold a single origin/path-scoped writer for this document. A second tab can read and export.
  async function ownWriter(locks, name) {
    if (!locks) return false;
    return new Promise(resolve => {
      locks.request(name, {ifAvailable:true}, lock => {
        resolve(Boolean(lock));
        if (lock) return new Promise(()=>{});
      }).catch(()=>resolve(false));
    });
  }
  function open(db, path, writer) {
    const old = 'orus_v12:'+path, key = 'orus_v127:'+path;
    const legacyBase=key+':legacy-baseline';
    let legacyRaw=null;
    let raw=null, source=key, baseline=null, recovery=false, failedRead=false, conflict=false, data={cards:{}};
    try {
      baseline=db.getItem(key);legacyRaw=db.getItem(legacyBase);
      for (const k of Course.prefix?[key]:[key,old,'orus_v12','orus_v7','orus_v6','orus_v4','oruscha_words_v3']) {
        const value=k===key?baseline:db.getItem(k);
        if (value === null) continue;
        raw=value; source=k;
        if (k==='oruscha_words_v3') {
          const v3=JSON.parse(value);
          if (!Array.isArray(v3?.words)) throw Error();
          data={cards:{},custom:v3.words.filter(w=>w.custom)};
          decode(JSON.stringify(data));
        } else data=decode(value,k!==key);
        break;
      }
    } catch { recovery=true; failedRead=raw===null; }
    function snapshot(name,value){
      const prefix=key+':'+name;
      let slot=prefix,revision=1;
      while(db.getItem(slot)!==null && db.getItem(slot)!==value)slot=prefix+'-'+(++revision);
      if(db.getItem(slot)===null)db.setItem(slot,value);
    }
    function legacyChanged(){
      try{return baseline!==null&&legacyRaw!==null&&db.getItem(old)!==legacyRaw}catch{return true}
    }
    function acceptLegacyBranch(){
      if(!writer||failedRead||conflict||db.getItem(key)!==baseline)throw Error('Профилди кайра ачыңыз.');
      const latest=db.getItem(old);
      if(latest!==null)snapshot('legacy-branch',latest);
      if(latest===null)db.removeItem(legacyBase);else db.setItem(legacyBase,latest);
      legacyRaw=latest;
    }
    function commit(text, {replace=false, backup=null}={}) {
      if (!writer || conflict || failedRead || legacyChanged() || (recovery&&!replace)) throw Error('Профиль окуу режиминде.');
      if (db.getItem(key)!==baseline || (source!==key && db.getItem(source)!==raw)) {
        conflict=true; throw Error('Башка терезеде прогресс өзгөрдү. Кайра ачыңыз.');
      }
      // Preserve the exact input before an explicitly confirmed replacement.
      if (recovery && raw!==null && source===key) {
        snapshot('original',raw);
      }
      if(backup && !recovery && raw!==null)snapshot(backup,raw);
      if(source===old&&raw!==null&&legacyRaw===null){db.setItem(legacyBase,raw);legacyRaw=raw}
      if (text!==baseline) db.setItem(key,text);
      raw=baseline=text; source=key; recovery=false;
    }
    function backups() {
      const keys=Course.prefix?[key+":before-restore",key+":before-import"]:[key+':before-restore',key+':before-import',old,old+':before-restore',old+':before-import',old+':before-v12.6.1',old+':before-v12.6','orus_v12','orus_v7','orus_v6','orus_v4'];
      for(let i=0;i<db.length;i++){
        const item=db.key(i);
        if((item?.startsWith(key+':before-')||item?.startsWith(key+':legacy-branch'))&&!keys.includes(item))keys.unshift(item);
      }
      return keys.filter(k=>{try{const value=db.getItem(k);if(value===null)return false;decode(value,true);return true}catch{return false}});
    }
    return {key, data, commit, backups, legacyChanged,acceptLegacyBranch, markDamaged(){recovery=true}, get raw(){return raw},get recovery(){return recovery}, get blocked(){return !writer||conflict||failedRead}, get conflict(){return conflict}, get source(){return source}};
  }
  return {schema,decode,open,ownWriter,validDay};
})();
