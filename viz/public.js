import { phraseSummary, wordsFrom, milestones, personality } from './stats.js';

const colors = {JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572A5',HTML:'#e34c26',CSS:'#663399',Java:'#b07219',Rust:'#dea584',Go:'#00ADD8',Ruby:'#701516',Dart:'#00B4AB',PHP:'#4F5D95',Shell:'#89e051',Swift:'#F05138',Kotlin:'#A97BFF',C:'#555555','C++':'#f34b7d','C#':'#178600',Vue:'#41b883',Jupyter:'#DA5B0B'};
async function github(path, signal, budget) {
  const response = await fetch('https://api.github.com' + path, { signal, credentials: 'omit' });
  if(budget&&response.headers.has('x-ratelimit-remaining')){
    budget.remaining=Math.min(budget.remaining,Number(response.headers.get('x-ratelimit-remaining')));
  }
  if ([403,429].includes(response.status)) {
    if(budget)budget.remaining=0;
    throw new Error('GitHub ha limitado las consultas. Espera unos minutos o prueba la demo.');
  }
  if (response.status === 404) throw new Error('Usuario no encontrado');
  if (!response.ok) throw new Error('GitHub no pudo completar la búsqueda. Inténtalo más tarde.');
  return response.json();
}

// Date qualifiers have inclusive endpoints. Each day belongs to exactly one slice.
function dateRange(year,start,end){
  const day=(month,date)=>new Date(Date.UTC(year,month,date)).toISOString().slice(0,10);
  return day(start,1)+'..'+day(end,0);
}

async function annualSearches(login,organization,year,signal){
  const who=(organization?'org:':'author:')+login;
  const queries={
    commits:['commits',who+' author-date:'],
    pullRequests:['issues','type:pr '+who+' created:'],
    issues:['issues','type:issue '+who+' created:'],
    newRepos:['repositories',(organization?'org:':'user:')+login+' created:',' fork:true'],
    merged:['issues','type:pr is:merged '+who+' created:']
  };
  const budget={remaining:Infinity};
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
    const items=[];
    while(ranges.length){
      if(available()<ranges.length||deadline.aborted)return;
      const [start,end]=ranges.shift();
      extra--;
      const size=key==='commits'?(end-start===1?8:25):1;
      const part=await search(key,start,end,size,deadline);
      if(part.incomplete_results){
        if(end-start===1)return;
        // Replace the failed slice, never add its subtotal to the monthly counts.
        for(let month=start;month<end;month++)ranges.push([month,month+1]);
        continue;
      }
      if(part.incomplete_results!==false||!Number.isSafeInteger(part.total_count)||part.total_count<0)return;
      total+=part.total_count;
      if(key==='commits')items.push(...part.items);
    }
    counts[key]={total_count:total,items,incomplete_results:false};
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

// Pages has no secret store. Only use public, unauthenticated search here.
export async function publicSummary(login, year, signal) {
  const profile = await github('/users/' + encodeURIComponent(login), signal);
  const organization=profile.type==='Organization';
  if (year < Number(profile.created_at.slice(0,4))) throw new Error('La cuenta todavía no existía ese año.');
  const results=await annualSearches(login,organization,year,signal);
  const {commits,pullRequests:prs,issues,newRepos:created,merged}=results;
  const incomplete=Object.keys(results).filter(key=>results[key].incomplete_results);
  const sample = commits.items.filter(c=>c.repository.private===false);
  const days=new Map(), counts=new Map(), hours=Array(24).fill(0);
  let weekends=0;
  for (const {repository,commit} of sample) {
    const date = new Date(commit.author.date), key=date.toISOString().slice(0,10);
    days.set(key,(days.get(key)||0)+1);
    counts.set(repository.full_name,(counts.get(repository.full_name)||0)+1);
    hours[date.getUTCHours()]++;
    if([0,6].includes(date.getUTCDay())) weekends++;
  }
  const calendar = [...days].sort().map(([date,count])=>({date,count}));
  const languages = new Map();

  const repos = await Promise.all([...counts].sort((a,b)=>b[1]-a[1]).slice(0,60).map(async ([name,commits],i)=>{
    let info = {};
    if(i<8) {
      try { info = await github('/repos/'+name,signal); }
      catch (error) { if(signal?.aborted)throw error; if(!incomplete.includes('metadata'))incomplete.push('metadata'); }
    }
    const language=info.language, color=colors[language] || '#a995f9';
    if(language) {
      const entry=languages.get(language)||{name:language,color,commits:0};
      entry.commits+=commits; languages.set(language,entry);
    }
    return { name, commits, stars:info.stargazers_count, forks:info.forks_count, language:language||'Sin datos',color,lastPushed:info.pushed_at };
  }));
  const mergedCount=merged.incomplete_results||prs.incomplete_results||merged.total_count>prs.total_count?null:merged.total_count;
  const ranked=[...languages.values()].sort((a,b)=>b.commits-a.commits);
  return {
    organization,user:{login:profile.login,name:profile.name,avatarUrl:profile.avatar_url,createdAt:profile.created_at},year,
    totals:{commits:commits.total_count,pullRequests:prs.total_count,merged:mergedCount,issues:issues.total_count,newRepos:created.total_count},
    repos, calendar, languages:ranked, hourHistogram:hours, ...phraseSummary(sample.map(c=>c.commit.message)), commitWords:wordsFrom(sample.map(c=>c.commit.message)),
    persona:personality(hours,weekends,sample.length,[],calendar),timeline:milestones(calendar,repos),
    sample:{commits:sample.length,weekends,partial:incomplete.length>0,incomplete,timezone:'UTC'},publicSearch:true
  };
}
