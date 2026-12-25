import { commonPhrase, wordsFrom, milestones, personality } from './stats.js';

const colors = {JavaScript:'#f1e05a',TypeScript:'#3178c6',Python:'#3572A5',HTML:'#e34c26',CSS:'#663399',Java:'#b07219',Rust:'#dea584',Go:'#00ADD8',Ruby:'#701516',Dart:'#00B4AB',PHP:'#4F5D95',Shell:'#89e051',Swift:'#F05138',Kotlin:'#A97BFF',C:'#555555','C++':'#f34b7d','C#':'#178600',Vue:'#41b883',Jupyter:'#DA5B0B'};
async function github(path, signal) {
  const response = await fetch('https://api.github.com' + path, { signal, credentials: 'omit' });
  if ([403,429].includes(response.status)) throw new Error('GitHub ha limitado las consultas. Espera unos minutos o prueba la demo.');
  if (response.status === 404) throw new Error('Usuario no encontrado');
  if (!response.ok) throw new Error('GitHub no pudo completar la búsqueda. Inténtalo más tarde.');
  return response.json();
}

// Pages has no secret store. Only use public, unauthenticated search here.
export async function publicSummary(login, year, signal) {
  const profile = await github('/users/' + encodeURIComponent(login), signal);
  const organization=profile.type==='Organization';
  const who=(organization?'org:':'author:')+login;
  if (year < Number(profile.created_at.slice(0,4))) throw new Error('La cuenta todavía no existía ese año.');
  const range = year + '-01-01..' + year + '-12-31';
  const search = (kind,q,size=1) => github('/search/' + kind + '?' + new URLSearchParams({ q:q+' is:public', per_page:size }),signal);
  const [commits,prs,issues,created,merged] = await Promise.all([
    search('commits', who+' author-date:'+range,100),
    search('issues','type:pr '+who+' created:'+range),
    search('issues','type:issue '+who+' created:'+range),
    search('repositories',(organization?'org:':'user:')+login+' created:'+range+' fork:true'),
    search('issues','type:pr is:merged '+who+' created:'+range).catch(error=>{
      if(signal.aborted)throw error;
      return { incomplete_results:true };
    })
  ]);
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
  let partial = [commits,prs,issues,created,merged].some(result=>result.incomplete_results);
  const repos = await Promise.all([...counts].sort((a,b)=>b[1]-a[1]).slice(0,60).map(async ([name,commits],i)=>{
    let info = {};
    if(i<8) {
      try { info = await github('/repos/'+name,signal); }
      catch (error) { if(signal.aborted) throw error; partial=true; }
    }
    const language=info.language, color=colors[language] || '#a995f9';
    if(language) {
      const entry=languages.get(language)||{name:language,color,commits:0};
      entry.commits+=commits; languages.set(language,entry);
    }
    return { name, commits, stars:info.stargazers_count, forks:info.forks_count, language:language||'Sin datos',color,lastPushed:info.pushed_at };
  }));
  const ranked=[...languages.values()].sort((a,b)=>b.commits-a.commits);
  return {
    organization,user:{login:profile.login,name:profile.name,avatarUrl:profile.avatar_url,createdAt:profile.created_at},year,
    totals:{commits:commits.total_count,pullRequests:prs.total_count,merged:merged.incomplete_results?null:merged.total_count,issues:issues.total_count,newRepos:created.total_count},
    repos, calendar, languages:ranked, hourHistogram:hours, phrase:commonPhrase(sample.map(c=>c.commit.message)), commitWords:wordsFrom(sample.map(c=>c.commit.message)),
    persona:personality(hours,weekends,sample.length,[],calendar),timeline:milestones(calendar,repos),
    sample:{commits:sample.length,weekends,partial,timezone:'UTC'},publicSearch:true
  };
}
