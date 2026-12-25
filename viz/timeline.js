import { longestStreak } from './stats.js';
const shortDate = new Intl.DateTimeFormat('es', { day:'numeric', month:'short', timeZone:'UTC' });
const month = new Intl.DateTimeFormat('es', { month:'long', timeZone:'UTC' });
const dayMs=86400000;

export function insights(data, now=Date.now()) {
  const start=Math.max(Date.UTC(data.year,0,1),Date.parse(data.user.createdAt.slice(0,10)));
  const end=Math.min(Date.UTC(data.year+1,0,1)-1,now);
  const span=Math.max(1,Math.floor((end-start)/dayMs)+1);
  const active=data.calendar.filter(day=>day.count);
  const peak=active.reduce((best,day)=>day.count>best.count?day:best,{count:0});
  const months=new Map();
  let weekend=0,total=0;
  for(const {date,count} of active){
    const label=month.format(Date.parse(date));
    months.set(label,(months.get(label)||0)+count);
    if([0,6].includes(new Date(date).getUTCDay()))weekend+=count;
    total+=count;
  }
  const bestMonth=[...months].sort((a,b)=>b[1]-a[1])[0];
  const hours=data.hourHistogram;
  const top=Math.max(...hours),hour=hours.indexOf(top);
  const sampled=hours.reduce((a,b)=>a+b,0);
  return {span,active:active.length,peak,bestMonth,streak:longestStreak(active).count,
    weekend:total?Math.round(100*weekend/total):null,top,hour,sampled};
}

export function renderTimeline(data,facts,headline,turn){
  const {active,peak,streak,bestMonth}=facts;
  const units=n=>n+' '+(data.publicSearch?(n===1?'commit':'commits'):(n===1?'contribución':'contribuciones'));
  document.querySelector('#days').textContent=headline;
  const peakDate=active?shortDate.format(Date.parse(peak.date)):'';
  const days=active+(active===1?' día activo':' días activos');
  const mode=turn%3;
  const peakText=mode===1?'El '+peakDate+' fue el día con más actividad.':
    'Tu pico fue el '+peakDate+' con '+units(peak.count)+'.';
  document.querySelector('#peak').textContent=active?peakText:'Sin actividad registrada.';
  const details=[mode!==0?days:'','Racha máxima de '+streak+(streak===1?' día':' días')];
  if(active&&mode!==2)details.push(units(bestMonth[1])+' en '+bestMonth[0]+', tu mejor mes');
  document.querySelector('#streak').textContent=active?details.filter(Boolean).join(' · ')+'.':'';
  const grid=document.querySelector('#heatmap'),tooltip=document.querySelector('#day');
  grid.replaceChildren();tooltip.textContent='';
  const counts=new Map(data.calendar.map(day=>[day.date,day.count]));
  const first=Date.UTC(data.year,0,1),last=Date.UTC(data.year+1,0,1);
  const offset=(new Date(first).getUTCDay()+6)%7;
  const colors=['#4e3286','#774abc','#9767ef','#b694fb','#e1d0ff'];
  for(let time=first-offset*dayMs;time<last;time+=dayMs){
    const cell=document.createElement('i');
    const date=new Date(time).toISOString().slice(0,10),count=counts.get(date)||0;
    if(time<first||time>Date.now())cell.style.visibility='hidden';
    else {
      cell.dataset.date=date;
      const day=(time-first)/dayMs;
      const delay=[day,366-day,Math.abs(day-182)*2][mode];
      cell.style.animationDelay=delay*2+'ms';
      if(count){
        const level=Math.ceil(5*count/peak.count)-1;
        cell.style.setProperty('--night',colors[level]);
        cell.style.setProperty('--day',['#ffc6d6','#ff94b0','#ff608a','#ef295d','#bd0044'][level]);
      }
    }
    grid.append(cell);
  }
  function inspect(cell){
    grid.querySelector('.picked')?.classList.remove('picked');
    const date=cell?.dataset.date;
    if(!date){tooltip.textContent='';return}
    cell.classList.add('picked');
    const count=counts.get(date)||0;
    tooltip.textContent=shortDate.format(Date.parse(date))+' · '+units(count);
    const margin=tooltip.offsetWidth/2;
    tooltip.style.left=Math.max(margin,Math.min(grid.clientWidth-margin,cell.offsetLeft+cell.offsetWidth/2))+'px';
    tooltip.style.top=cell.offsetTop+'px';
  }
  grid.onpointermove=grid.onclick=e=>inspect(e.target);
  grid.onpointerleave=()=>inspect(null);
  grid.tabIndex=0;
  grid.setAttribute('aria-label','Calendario. Usa Inicio y Fin para consultar el primer y el último día, o las teclas más y menos para cambiar de día.');
  grid.onfocus=()=>inspect(grid.querySelector('[data-date]'));
  grid.onblur=()=>inspect(null);
  grid.onkeydown=e=>{
    const current=grid.querySelector('.picked');
    const next={Home:grid.querySelector('[data-date]'),End:[...grid.querySelectorAll('[data-date]')].at(-1),
      '+':current?.nextElementSibling,'-':current?.previousElementSibling}[e.key];
    if(next?.dataset.date){e.preventDefault();inspect(next)}
  };
}
