// The search API exposes 100 items per page and at most 1,000 per query.
// Internally intervals are half-open UTC seconds. GitHub's upper bound is inclusive.
const day=86400;
const stamp=seconds=>new Date(seconds*1000).toISOString().replace('.000Z','Z');
export function interval(from,until){
  if(from%day===0&&until%day===0)return stamp(from).slice(0,10)+'..'+stamp(until-day).slice(0,10);
  return stamp(from)+'..'+stamp(until-1);
}

function split({from,until},count){
  const unit=from%day===0&&until%day===0&&until-from>day?day:1;
  const length=(until-from)/unit;
  const parts=Math.min(length,Math.max(2,Math.ceil(count/850)));
  const boundary=i=>from+Math.floor(i*length/parts)*unit;
  return Array.from({length:parts},(_,i)=>({from:boundary(i),until:boundary(i+1),page:1}));
}

// Retain only the data needed for the graphs, never the full GitHub responses.
export function activity(year){
  const seen=new Set(),messages=[],days=new Map(),repos=new Map(),hours=Array(24).fill(0);
  let weekends=0;
  function add(items){
    for(const {repository,sha,commit} of items){
      if(repository?.private!==false||!repository.full_name||!commit?.author?.date)continue;
      const date=new Date(commit.author.date);
      if(date.getUTCFullYear()!==year)continue;
      const name=repository.full_name;
      const id=name+'@'+(sha||commit.author.date+' '+commit.message);
      if(seen.has(id))continue;
      seen.add(id);
      messages.push(commit.message.split('\n',1)[0].slice(0,241));
      const key=date.toISOString().slice(0,10);
      days.set(key,(days.get(key)||0)+1);
      if(!repos.has(name))repos.set(name,[]);
      repos.get(name).push(sha);
      hours[date.getUTCHours()]++;
      if([0,6].includes(date.getUTCDay()))weekends++;
    }
  }
  return {add,messages,days,repos,hours,get weekends(){return weekends}};
}

// Queue later pages behind other intervals to cover the year early in a long import.
export async function* commitPages(year,initial,read){
  const queue=[];
  let total=0,verified=true;
  function accept(range,result){
    const {page,from,until}=range;
    const count=result.total_count;
    if(!Number.isSafeInteger(count)||count<0)throw new Error('Recuento de GitHub no válido.');
    if((count>1000&&until-from>1)||(result.incomplete_results&&until-from>day)){
      if(page>1)total-=range.count;
      queue.push(...split(range,count));
      return;
    }
    if(page===1)total+=count;
    if(result.incomplete_results||count>1000||(range.count!=null&&count!==range.count))verified=false;
    if(page*100<Math.min(1000,count)&&result.items.length){
      queue.push({from,until,page:page+1,count});
    }
  }
  const from=Date.UTC(year,0,1)/1000,until=Date.UTC(year+1,0,1)/1000;
  const slices=initial.slices??[{from,until,result:initial}];
  for(const slice of slices)accept({...slice,page:1},slice.result);
  yield {items:initial.items,done:!queue.length,total,verified};
  while(queue.length){
    const range=queue.shift();
    const result=await read(interval(range.from,range.until),range.page);
    accept(range,result);
    yield {items:result.items,done:!queue.length,total,verified};
  }
}
