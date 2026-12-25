// Count a contiguous phrase at most once per subject. Favor the longer one on ties.
export function phraseSummary(messages){
  const counts=new Map();
  for(const message of messages){
    const subject=message.split('\n')[0].normalize('NFC').slice(0,240)
      .replace(/^[a-z]+(?:\([^)]*\))?!?:\s*/i,'').trim();
    if(/^merge (?:pull request #\d+|(?:remote-tracking )?branch |tag )/i.test(subject))continue;
    const seen=new Set();
    for(const fragment of subject.split(/https?:\/\/\S+|\b[0-9a-f]{7,}\b|[.!?;,¿¡()]|\S+@\S+/gi)){
      const words=fragment.trim().split(/\s+/);
      for(let i=0;i<words.length-1;i++){
        for(let length=2;length<=6&&i+length<=words.length;length++){
          const parts=words.slice(i,i+length);
          if(!parts.every(word=>/^\p{L}[\p{L}\p{M}\d_-]*$/u.test(word)))break;
          const text=parts.join(' ');
          if(text.length>48)break;
          const key=text.toLowerCase();
          if(seen.has(key))continue;
          seen.add(key);
          const entry=counts.get(key)??{text,count:0,length};
          entry.count++;
          counts.set(key,entry);
        }
      }
    }
  }
  const ranked=[...counts.values()].sort((a,b)=>b.count-a.count||b.length-a.length);
  const phrases=[],vocabulary=new Set();
  for(const {text,count} of ranked){
    const key=' '+text.toLowerCase()+' ';
    // Don't offer the same words in reverse across a repeated expression.
    const signature=text.toLowerCase().split(' ').sort().join(' ');
    if(vocabulary.has(signature)||phrases.some(p=>{
      const other=' '+p.text.toLowerCase()+' ';
      return key.includes(other)||other.includes(key);
    }))continue;
    vocabulary.add(signature);
    phrases.push({text,count});
    if(phrases.length===8)break;
  }
  return {phrase:phrases[0]??null,phrases};
}

export function commonPhrase(messages){
  return phraseSummary(messages).phrase;
}
