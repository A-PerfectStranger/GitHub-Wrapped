import { score, amount } from './story.js';

// Keep each edition stable during navigation. Store only a counter and track indices.
const memory=new Map();
export function nextEdition(key){
  const name='wrapped:'+key;
  let previous=memory.get(name);
  try { previous??=JSON.parse(sessionStorage.getItem(name)); } catch {}
  const turn=Number.isSafeInteger(previous?.turn)&&previous.turn>=0?previous.turn+1:Math.floor(Math.random()*100000);
  const indices=score.map((_,i)=>i);
  const last=previous?.order;
  const valid=Array.isArray(last)&&last.length===indices.length&&indices.every(i=>last.includes(i));
  const order=valid?[...last]:indices;
  // Sattolo's shuffle moves every track to a different scene.
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [order[i],order[j]]=[order[j],order[i]];
  }
  const state={turn,order};
  memory.set(name,state);
  try { sessionStorage.setItem(name,JSON.stringify(state)); } catch {}
  return {turn,tracks:order.map(i=>score[i])};
}

export function highlights(data,facts,turn){
  const {commits,pullRequests,issues,newRepos}=data.totals;
  const {span,sampled,top,hour,active,peak,bestMonth}=facts;
  const pick=items=>items.length?items[turn%items.length]:null;
  const decimal=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1});
  const daily=decimal(commits/span);
  const rate=commits?pick([
    commits>=span?'Una media de '+daily+(daily==='1'?' commit':' commits')+' al día.':
      'De media, un commit cada '+amount(Math.round(span/commits),'día')+'.',
    'Si cada commit durara un minuto, la sesión sumaría '+amount(Math.floor(commits/60),'hora')+' y '+amount(commits%60,'minuto')+'.',
    'El recuento cubre '+amount(span,'día')+'. En ese tiempo también hubo '+amount(pullRequests,'pull request')+'.'
  ]):pick(['No encontramos commits públicos en '+data.year+'.','El contador de commits públicos se quedó a cero.']);
  const collaboration=pick([
    amount(issues,'issue')+' y '+amount(newRepos,'repo nuevo','repos nuevos')+'.',
    'En total, '+(issues+pullRequests)+' entre issues y pull requests.',
    'El año dejó '+amount(newRepos,'repositorio nuevo','repositorios nuevos')+' y '+amount(issues,'issue')+'.'
  ]);
  const units=n=>data.publicSearch?amount(n,'commit'):amount(n,'contribución','contribuciones');
  const calendar=active?pick([
    amount(active,'día activo','días activos'),
    units(peak.count)+' en un día',
    units(bestMonth[1])+' en '+bestMonth[0]
  ]):'0 días activos';
  const hours=data.hourHistogram;
  const start=turn%3===0?hour:turn%3===1?0:12;
  const count=turn%3===0?top:hours.slice(start,start+12).reduce((a,b)=>a+b,0);
  const clock=sampled?(turn%3===0?String(hour).padStart(2,'0')+':00':decimal(count*100/sampled)+'%'):'—';
  const period=turn%3===0?'en la hora punta':start?'entre las 12:00 y las 23:59':'entre las 00:00 y las 11:59';
  const rhythm=sampled?count+' de '+amount(sampled,'commit')+' '+period+' UTC.':'Sin horarios disponibles.';
  const windowSize=turn%3===0?1:12;
  const phrases=data.phrases?.length?data.phrases:data.phrase?[data.phrase]:[];
  const phrase=pick(phrases);
  const repo=pick(data.repos.slice(0,4));
  return {rate,collaboration,calendar,clock,rhythm,start,windowSize,repo,phrase,
    mostCommon:phrase?.count===phrases[0]?.count};
}

export async function chart(){
  try{
    const response=await fetch('https://itunes.apple.com/es/rss/topsongs/limit=50/json',{
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(4000)
    });
    if(!response.ok)return [];
    const {feed}=await response.json();
    const songs=new Map();
    for(const entry of feed.entry){
      const title=entry?.['im:name']?.label,artist=entry?.['im:artist']?.label,url=entry?.id?.label;
      if(typeof title!=='string'||!title.trim()||typeof artist!=='string'||!artist.trim()||
        typeof url!=='string'||!url.startsWith('https://music.apple.com/'))continue;
      const key=(title+' '+artist).toLowerCase();
      if(!songs.has(key))songs.set(key,{title,artist,url});
    }
    return [...songs.values()];
  }catch{return []}
}

export function suggestions(songs,turn){
  const size=Math.min(songs.length,score.length);
  const stride=songs.length>score.length?score.length:1;
  return Array.from({length:size},(_,i)=>songs[(turn*stride+i)%songs.length]);
}
