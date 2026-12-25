// Count a contiguous phrase at most once per subject. Favor the longer one on ties.
export function commonPhrase(messages){
  const counts=new Map();
  let best=null;
  for(const message of messages){
    const subject=message.split('\n')[0].normalize('NFC').slice(0,240)
      .replace(/^[a-z]+(?:\([^)]*\))?!?:\s*/i,'').trim();
    if(/^merge (?:pull request #\d+|(?:remote-tracking )?branch |tag )/i.test(subject))continue;
    const seen=new Set();
    for(const fragment of subject.split(/https?:\/\/\S+|\b[0-9a-f]{7,}\b|[.!?;]|\S+@\S+/gi)){
      const words=fragment.match(/[\p{L}][\p{L}\p{M}\d_-]*/gu)??[];
      for(let i=0;i<words.length-1;i++){
        for(let length=2;length<=6&&i+length<=words.length;length++){
          const text=words.slice(i,i+length).join(' ');
          if(text.length>48)break;
          const key=text.toLowerCase();
          if(seen.has(key))continue;
          seen.add(key);
          const entry=counts.get(key)??{text,count:0,length};
          entry.count++;
          counts.set(key,entry);
          if(!best||entry.count>best.count||entry.count===best.count&&entry.length>best.length)best=entry;
        }
      }
    }
  }
  return best?{text:best.text,count:best.count}:null;
}
