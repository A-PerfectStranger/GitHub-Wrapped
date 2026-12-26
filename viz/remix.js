import { score, amount, references } from './story.js';

export const themes=[
  {name:'cobre',base:'#201410',colors:['#ffb681','#ffe5af','#ff9771','#ffcc99','#ffe391','#fbb4a3','#ffa888','#ffdeb8']},
  {name:'hielo',base:'#101629',colors:['#c5dcff','#aae7fc','#ebf8ff','#86acff','#a5d4f9','#b7e7ee','#f3cf9a','#96dfff']},
  {name:'marea',base:'#061829',colors:['#61eaff','#68baff','#b9ffeb','#58ffbd','#ffda88','#74eaff','#b5a1ff','#ff9ebc']},
  {name:'solar',base:'#250e1c',colors:['#ff895f','#ffce67','#ff97ba','#ffaf62','#ff7b93','#ffe0a0','#ff725f','#faa5ee']},
  {name:'pulso',base:'#130e30',colors:['#c2a2ff','#ff91f2','#86d9ff','#b794ff','#f598ff','#a5bfff','#ffaaca','#d4c8ff']},
  {name:'selva',base:'#041e1a',colors:['#b6ff63','#67ffbd','#ffe982','#83ffd8','#cbf987','#82f3ff','#ffad79','#9ff48d']}
];
export function accent(theme,index){return theme.colors[index%theme.colors.length]}
export const playlist=score.filter(item=>item.track);

const transitions=['cortina','barrido','giro','salto','zoom','iris','diagonal'];
const randomItem=items=>items[Math.floor(Math.random()*items.length)];

// Prefer unseen motifs. Exclude both the last edition of this profile
// and the last query in this tab, which may be a different account.
let lastQuery;
function draw(items,previous,recent){
  const seen=Array.isArray(previous?.seen)?previous.seen:[];
  const available=items.filter(item=>item!==previous?.value&&item!==recent?.value);
  const unused=available.filter(item=>!seen.includes(item));
  const value=randomItem(unused.length?unused:available);
  return {value,seen:unused.length?[...seen,value]:[value]};
}
const memory=new Map();
export function nextEdition(key){
  const name='wrapped:'+key;
  let previous=memory.get(name);
  try { previous??=JSON.parse(sessionStorage.getItem(name)); } catch {}
  try { lastQuery??=JSON.parse(sessionStorage.getItem('wrapped:last')); } catch {}
  const decks={theme:themes.map(theme=>theme.name),...references};
  const choices={};
  for(const [id,items] of Object.entries(decks)){
    choices[id]=draw(items,previous?.choices?.[id],lastQuery?.choices?.[id]);
  }
  const effects=[];
  for(let i=0;i<score.length;i++){
    const exclude=[previous?.effects?.[i],lastQuery?.effects?.[i],effects.at(-1)];
    effects.push(randomItem(transitions.filter(effect=>!exclude.includes(effect))));
  }
  const turn=Number.isSafeInteger(previous?.turn)&&previous.turn>=0?previous.turn+1:Math.floor(Math.random()*100000);
  const indices=playlist.map((_,i)=>i);
  const last=previous?.order;
  const valid=Array.isArray(last)&&last.length===indices.length&&indices.every(i=>last.includes(i));
  const order=valid?[...last]:indices;
  // Sattolo's shuffle moves every track to a different scene.
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*i);
    [order[i],order[j]]=[order[j],order[i]];
  }
  lastQuery={choices,effects};
  const state={turn,order,...lastQuery};
  memory.set(name,state);
  try {
    sessionStorage.setItem(name,JSON.stringify(state));
    sessionStorage.setItem('wrapped:last',JSON.stringify(lastQuery));
  } catch {}
  const motifs=Object.fromEntries(Object.keys(references).map(id=>[id,choices[id].value]));
  // The closing credits reprise the opening track.
  return {turn,motifs,effects,theme:themes.find(t=>t.name===choices.theme.value),tracks:[...order,order[0]].map(i=>playlist[i])};
}

export function highlights(data,facts,turn){
  const {commits,pullRequests,issues,newRepos}=data.totals;
  const {span,sampled,top,hour,active,peak,bestMonth}=facts;
  const pick=items=>items.length?items[turn%items.length]:null;
  const decimal=n=>n.toLocaleString('es-ES',{maximumFractionDigits:1});
  const daily=decimal(commits/span);
  const beat=!commits?'':commits>=span?'Una media de '+daily+(daily==='1'?' commit':' commits')+' al día.':
    'De media, un commit cada '+amount(Math.round(span/commits),'día')+'.';
  const duration=[commits>=60?amount(Math.floor(commits/60),'hora'):'',commits%60?amount(commits%60,'minuto'):''].filter(Boolean).join(' y ');
  const rate=commits?pick([
    beat+' El metrónomo se llama Git.',
    'A un minuto por commit, el concierto duraría '+duration+'. Sin contar los bises.',
    'Un aplauso por commit. ¿Alguien tiene crema de manos?',
    'Si cada commit fuera una página, el libro tendría '+amount(commits,'página')+'. ¿Prólogo o directamente al bug?',
    'El recuento cubre '+amount(span,'día')+'. El historial de Git tiene mejor memoria que el grupo de chat.'
  ]):pick(['Cero commits públicos en '+data.year+'. Hoy el teclado hace playback.',
    'Sin commits públicos a la vista. El cursor ensaya en solitario.',
    'No encontramos commits públicos. Hasta las giras tienen descansos.']);
  const collaboration=pick([
    amount(issues,'issue')+' y '+amount(newRepos,'repo nuevo','repos nuevos')+'. El reparto de esta temporada.',
    'Entre issues y pull requests suman '+(issues+pullRequests)+'. Menos mal que GitHub lleva la cuenta.',
    'El año dejó '+amount(newRepos,'repositorio nuevo','repositorios nuevos')+' y '+amount(issues,'issue')+'. El guion ya está en el historial.',
    'En los créditos también aparecen los issues ('+issues+') y los repos nuevos ('+newRepos+').'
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
  const timing=pick(['El reloj pide un bis.','El día aún no ha llegado al intermedio.','Se cierra el telón a medianoche.',
    'La hora punta, sin atasco.','Turno de mañana. El café es opcional.','Segunda mitad del día, prórroga incluida.']);
  const rhythm=sampled?count+' de '+amount(sampled,'commit')+' '+period+' UTC. '+(count?timing:'El reloj se tomó un descanso.'):'Sin horarios disponibles.';
  const windowSize=turn%3===0?1:12;
  const phrases=data.phrases?.length?data.phrases:data.phrase?[data.phrase]:[];
  const phrase=pick(phrases);
  const repo=pick(data.repos.slice(0,8));
  return {rate,collaboration,calendar,clock,rhythm,start,windowSize,repo,phrase,
    mostCommon:phrase?.count===phrases[0]?.count};
}
