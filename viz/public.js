import { activity, commitPages } from './history.js';
import { phraseSummary, wordsFrom, milestones, personality } from './stats.js';

const colors = {JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572A5',HTML:'#e34c26',CSS:'#663399',Java:'#b07219',Rust:'#dea584',Go:'#00ADD8',Ruby:'#701516',Dart:'#00B4AB',PHP:'#4F5D95',Shell:'#89e051',Swift:'#F05138',Kotlin:'#A97BFF',C:'#555555','C++':'#f34b7d','C#':'#178600',Vue:'#41b883',Jupyter:'#DA5B0B'};
async function github(path, signal, budget) {
  const response = await fetch('https://api.github.com' + path, { signal, credentials: 'omit' });
  if(budget&&response.headers.has('x-ratelimit-remaining')){
    budget.remaining=Math.min(budget.remaining,Number(response.headers.get('x-ratelimit-remaining')));
    if(budget.remaining===0)budget.reset=Math.max(budget.reset||0,Number(response.headers.get('x-ratelimit-reset'))*1000);
  }
  if ([403,429].includes(response.status)) {
    if(budget){
      budget.remaining=0;
      const retry=Number(response.headers.get('retry-after'))||60;
      budget.reset=Math.max(budget.reset||0,Date.now()+retry*1000);
    }
    throw new Error('GitHub ha limitado las consultas. Espera unos minutos o prueba la demo.');
  }
  if (response.status === 404) throw new Error('Usuario no encontrado');
  if(!response.ok){
    const error=new Error('GitHub no pudo completar la búsqueda. Inténtalo más tarde.');
    error.status=response.status;
    throw error;
  }
  return response.json();
}

// Date qualifiers have inclusive endpoints. Each day belongs to exactly one slice.
function dateRange(year,start,end){
  const day=(month,date)=>new Date(Date.UTC(year,month,date)).toISOString().slice(0,10);
  return day(start,1)+'..'+day(end,0);
}

async function annualSearches(login,organization,year,signal,budget){
  const who=(organization?'org:':'author:')+login;
  const queries={
    commits:['commits',who+' author-date:'],
    pullRequests:['issues','type:pr '+who+' created:'],
    issues:['issues','type:issue '+who+' created:'],
    newRepos:['repositories',(organization?'org:':'user:')+login+' created:',' fork:true'],
    merged:['issues','type:pr is:merged '+who+' created:']
  };
  const search=(key,start,end,size,deadline)=>{
    const [kind,prefix,suffix='']=queries[key];
    const q=prefix+dateRange(year,start,end)+suffix+' is:public';
    return github('/search/'+kind+'?'+new URLSearchParams({q,per_page:size}),deadline,budget);
  };
  const keys=Object.keys(queries);
  const results=await Promise.all(keys.map(async key=>{
    try{return await search(key,0,12,key==='commits'?100:1,signal)}
    catch(error){
      if(key!=='merged'||signal?.aborted)throw error;
      return {incomplete_results:true};
    }
  }));
  const counts=Object.fromEntries(keys.map((key,i)=>[key,results[i]]));
  // Keep the original result until every interval has a reliable count.
  // Reserve at most four extra searches when GitHub doesn't advertise a quota.
  if(!keys.some(key=>counts[key].incomplete_results))return counts;
  const timeout=AbortSignal.timeout(7000);
  const deadline=signal?AbortSignal.any([signal,timeout]):timeout;
  let extra=Number.isFinite(budget.remaining)?Math.min(8,budget.remaining):4;
  const available=()=>Math.min(extra,budget.remaining);
  async function recount(key){
    const step=key==='commits'?3:6;
    const ranges=Array.from({length:12/step},(_,i)=>[i*step,(i+1)*step]);
    let total=0;
    const items=[],slices=[];
    while(ranges.length){
      if(available()<ranges.length||deadline.aborted)return;
      const [start,end]=ranges.shift();
      extra--;
      const size=key==='commits'?100:1;
      const part=await search(key,start,end,size,deadline);
      if(part.incomplete_results){
        if(end-start===1)return;
        // Replace the failed slice, never add its subtotal to the monthly counts.
        for(let month=start;month<end;month++)ranges.push([month,month+1]);
        continue;
      }
      if(part.incomplete_results!==false||!Number.isSafeInteger(part.total_count)||part.total_count<0)return;
      total+=part.total_count;
      if(key==='commits'){
        items.push(...part.items);
        slices.push({from:Date.UTC(year,start,1)/1000,until:Date.UTC(year,end,1)/1000,result:part});
      }
    }
    counts[key]={total_count:total,items,slices,incomplete_results:false};
  }
  for(const key of keys){
    if(!counts[key].incomplete_results)continue;
    try{await recount(key)}
    catch(error){
      if(signal?.aborted)throw error;
      break;
    }
  }
  return counts;
}

function waitForQuota(ms,signal){
  return new Promise((resolve,reject)=>{
    signal?.throwIfAborted();
    function abort(){clearTimeout(timer);reject(signal.reason)}
    const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve()},ms);
    signal?.addEventListener('abort',abort,{once:true});
  });
}

function pageReader(who,budget,signal,notify){
  return async(range,page)=>{
    const params=new URLSearchParams({q:who+' author-date:'+range+' is:public',per_page:100,page});
    for(let attempt=0;;attempt++){
      if(budget.remaining===0){
        notify('waiting');
        await waitForQuota(Math.max(1000,(budget.reset||Date.now()+60000)-Date.now()+1000),signal);
        budget.remaining=Infinity;
        budget.reset=0;
      }
      notify('loading');
      const timeout=AbortSignal.timeout(15000);
      const deadline=signal?AbortSignal.any([signal,timeout]):timeout;
      try{return await github('/search/commits?'+params,deadline,budget)}
      catch(error){
        if(signal?.aborted||attempt>=2)throw error;
        if(budget.remaining===0)continue;
        if(!(error.status>=500||error.name==='TimeoutError'||error instanceof TypeError))throw error;
        await waitForQuota(1000*2**attempt,signal);
      }
    }
  };
}

// Pages has no secret store. Only use public, unauthenticated search here.
export async function* publicHistory(login,year,signal,onProgress=()=>{}){
  const profile=await github('/users/'+encodeURIComponent(login),signal);
  const organization=profile.type==='Organization';
  if(year<Number(profile.created_at.slice(0,4)))throw new Error('La cuenta todavía no existía ese año.');
  const budget={remaining:Infinity};
  const results=await annualSearches(login,organization,year,signal,budget);
  const {commits,pullRequests:prs,issues,newRepos:created,merged}=results;
  const incomplete=Object.keys(results).filter(key=>results[key].incomplete_results);
  const mergedCount=merged.incomplete_results||prs.incomplete_results||merged.total_count>prs.total_count?null:merged.total_count;
  const base={
    organization,user:{login:profile.login,name:profile.name,avatarUrl:profile.avatar_url,createdAt:profile.created_at},year,
    totals:{commits:commits.total_count,pullRequests:prs.total_count,merged:mergedCount,issues:issues.total_count,newRepos:created.total_count},
    publicSearch:true
  };
  const collected=activity(year),metadata=new Map();
  const notify=state=>onProgress({state,loaded:collected.messages.length});
  const read=pageReader((organization?'org:':'author:')+login,budget,signal,notify);
  let lastUpdate=0;
  try{
    for await(const batch of commitPages(year,commits,read)){
      signal?.throwIfAborted();
      collected.add(batch.items);
      if(batch.done&&batch.verified&&commits.incomplete_results){
        base.totals={...base.totals,commits:batch.total};
        incomplete.splice(incomplete.indexOf('commits'),1);
      }
      const complete=batch.done&&batch.verified&&batch.total===base.totals.commits&&collected.messages.length===batch.total;
      // Rebuild heavy reports periodically while the lightweight counter advances per page.
      if(!lastUpdate||batch.done||budget.remaining===0||Date.now()-lastUpdate>=15000){
        yield await snapshot(base,collected,metadata,incomplete,complete,!batch.done,signal);
        lastUpdate=Date.now();
      }
    }
  }catch(error){
    if(signal?.aborted||!lastUpdate)throw error;
    // A later failed request must not discard the pages that already arrived.
    yield await snapshot(base,collected,metadata,incomplete,false,false,signal);
  }
}

async function snapshot(base,collected,metadata,incomplete,complete,loading,signal){
  const {days,repos:counts,hours,messages,weekends}=collected;
  const calendar=[...days].sort().map(([date,count])=>({date,count}));
  const languages=new Map(),missing=[...incomplete];
  const sorted=[...counts].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
  const repos=await Promise.all(sorted.map(async ([name,shas],i)=>{
    const commits=shas.length;
    if(i<8&&!metadata.has(name)){
      const timeout=AbortSignal.timeout(5000);
      try{metadata.set(name,await github('/repos/'+name,signal?AbortSignal.any([signal,timeout]):timeout))}
      catch(error){if(signal?.aborted)throw error;metadata.set(name,null)}
    }
    const info=metadata.get(name);
    if(i<8&&!info&&!missing.includes('metadata'))missing.push('metadata');
    const language=info?.language,color=colors[language]||'#a995f9';
    if(i<8&&language){
      const entry=languages.get(language)||{name:language,color,commits:0};
      entry.commits+=commits;languages.set(language,entry);
    }
    return {name,commits,shas:shas.slice(),stars:info?.stargazers_count,forks:info?.forks_count,language:language||'Sin datos',color,lastPushed:info?.pushed_at};
  }));
  const ranked=[...languages.values()].sort((a,b)=>b.commits-a.commits);
  return {
    ...base,repos,calendar,languages:ranked,hourHistogram:[...hours],...phraseSummary(messages),commitWords:wordsFrom(messages),
    persona:personality(hours,weekends,messages.length,[],calendar),timeline:milestones(calendar,repos),
    sample:{commits:messages.length,weekends,complete,loading,partial:!complete||missing.length>0,incomplete:missing,timezone:'UTC'}
  };
}

export async function publicSummary(login,year,signal){
  let final;
  for await(const summary of publicHistory(login,year,signal))final=summary;
  return final;
}
