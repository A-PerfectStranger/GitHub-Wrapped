// Quote complete short clauses. Count them even when embedded in longer titles.
const connector=/^(?:a|al|con|de|del|el|en|la|las|los|o|para|por|que|sin|un|una|y|an|and|at|by|for|from|in|of|on|or|the|to|with)$/i;
const automatic=/^(?:merge (?:pull request #\d+|(?:remote-tracking )?branch |tag |verified\b)|bump .+ from .+ to |add files via upload$)/i;

export function phraseSummary(messages){
  const counts=new Map();
  for(const message of messages){
    const subject=message.split('\n')[0].normalize('NFC').trim()
      .replace(/^[a-z]+(?:\([^)]*\))?!?:\s*/i,'');
    if(automatic.test(subject)||subject.length>240)continue;
    const seen=new Set();
    for(const fragment of subject.split(/[!?;,¿¡]|\.(?:\s|$)|\s+[–—-]\s+/)){
      const words=fragment.trim().split(/\s+/);
      for(let i=0;i<words.length-1;i++){
        for(let length=2;length<=6&&i+length<=words.length;length++){
          const parts=words.slice(i,i+length);
          if(!parts.every(word=>/^\p{L}[\p{L}\p{M}\d_-]*$/u.test(word)&&!/^[0-9a-f]{7,}$/i.test(word)))break;
          const text=parts.join(' ');
          if(text.length>48)break;
          if(connector.test(parts.at(-1)))continue;
          const key=text.toLowerCase();
          const entry=counts.get(key)??{text,count:0,length,whole:false};
          if(length===words.length)entry.whole=true;
          if(!seen.has(key))entry.count++;
          seen.add(key);
          counts.set(key,entry);
        }
      }
    }
  }
  const ranked=[...counts.values()].filter(item=>item.whole).sort((a,b)=>b.count-a.count||b.length-a.length);
  const phrases=[];
  for(const {text,count} of ranked){
    const key=' '+text.toLowerCase()+' ';
    if(phrases.some(p=>{
      const other=' '+p.text.toLowerCase()+' ';
      return key.includes(other)||other.includes(key);
    }))continue;
    phrases.push({text,count});
    if(phrases.length===8)break;
  }
  return {phrase:phrases[0]??null,phrases};
}

export function commonPhrase(messages){
  return phraseSummary(messages).phrase;
}
