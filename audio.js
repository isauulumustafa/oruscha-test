'use strict';
const AudioPrompt = (() => {
  let cancelPrevious;
  function play(text){
    if(cancelPrevious)cancelPrevious();
    return new Promise(resolve=>{
      const synth=window.speechSynthesis;
      if(!synth||!window.SpeechSynthesisUtterance){resolve(false);return}
      let started=false,settled=false,timer;
      const finish=ok=>{
        if(settled)return;
        settled=true;clearTimeout(timer);cancelPrevious=null;resolve(ok);
      };
      try{
        synth.cancel();
        const item=new window.SpeechSynthesisUtterance(String(text).replace(/́/g,''));
        item.lang=Vocabulary.languages.voice;item.rate=.85;
        item.onstart=()=>{started=true};
        item.onend=()=>finish(started);
        item.onerror=()=>finish(false);
        cancelPrevious=()=>finish(false);
        timer=setTimeout(()=>finish(false),20000);
        synth.speak(item);
      }catch{finish(false)}
    });
  }
  return {play};
})();
