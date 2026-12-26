// Quote complete short clauses. Count them even when embedded in longer titles.
const connector=/^(?:a|al|con|de|del|el|en|la|las|los|o|para|por|que|sin|un|una|y|an|and|at|by|for|from|in|of|on|or|the|to|with)$/i;
const automatic=/^(?:merge (?:pull request #\d+|(?:remote-tracking )?branch |tag |verified\b)|bump .+ from .+ to |add files via upload$)/i;

export function phraseSummary(messages){
  // Only index phrases that can actually be quoted. Avoid keeping millions
  // of arbitrary word combinations for large organizations.
  const counts=new Map(),titles=[];
  for(const message of messages){
    const subject=message.split('\n',1)[0].normalize('NFC').trim()
      .replace(/^[a-z]+(?:\([^)]*\))?!?:\s*/i,'');
    if(automatic.test(subject)||subject.length>240)continue;
    const fragments=subject.split(/[!?;,¿¡]|\.(?:\s|$)|\s+[–—-]\s+/).map(fragment=>fragment.trim().split(/\s+/));
    titles.push(fragments);
    for(const words of fragments){
      if(words.length<2||words.length>6||connector.test(words.at(-1)))continue;
      if(!words.every(word=>/^\p{L}[\p{L}\p{M}\d_-]*$/u.test(word)&&!/^[0-9a-f]{7,}$/i.test(word)))continue;
      const text=words.join(' '),key=text.toLowerCase();
      if(text.length<=48&&!counts.has(key))counts.set(key,{text,count:0,length:words.length});
    }
  }
  for(const fragments of titles){
    const seen=new Set();
    for(const words of fragments){
      for(let i=0;i<words.length-1;i++){
        let key=words[i].toLowerCase();
        for(let j=i+1;j<words.length&&j<i+6;j++){
          key+=' '+words[j].toLowerCase();
          if(key.length>48)break;
          const entry=counts.get(key);
          if(entry&&!seen.has(entry)){entry.count++;seen.add(entry)}
        }
      }
    }
  }
  const ranked=[...counts.values()].sort((a,b)=>b.count-a.count||b.length-a.length);
  const phrases=[];
  for(const {text,count} of ranked){
    const key=' '+text.toLowerCase()+' ';
    if(phrases.some(p=>{
      const other=' '+p.text.toLowerCase()+' ';
      return key.includes(other)||other.includes(key);
    }))continue;
    phrases.push({text,count});
    if(phrases.length===16)break;
  }
  return {phrase:phrases[0]??null,phrases};
}

export function commonPhrase(messages){
  return phraseSummary(messages).phrase;
}
