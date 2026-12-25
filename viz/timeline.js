import { longestStreak } from './stats.js';
export function renderTimeline(data) {
  const months=Array(12).fill(0);
  const days=data.calendar.filter(day=>day.count);
  for(const day of days) months[Number(day.date.slice(5,7))-1]+=day.count;
  const peak=Math.max(...months), streak=longestStreak(days).count;
  const hour=data.hourHistogram.indexOf(Math.max(...data.hourHistogram));
  const short=data.publicSearch;
  document.querySelector('#days').textContent=days.length+' días activos'+(short?' en la muestra':'');
  document.querySelector('#peak').textContent='Racha de '+streak+' días'+(data.sample.commits?' · Hora punta de la muestra '+hour+':00 UTC':'');
  const chart=document.querySelector('#months');
  chart.replaceChildren();
  const names='Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ');
  months.forEach((value,i)=>{
    const column=document.createElement('div'),bar=document.createElement('i'),count=document.createElement('span');
    column.className=peak&&value===peak?'best':'';
    count.textContent=value;count.className='mono';
    bar.style.height=2+65*value/(peak||1)+'%';bar.style.animationDelay=i*45+'ms';
    column.append(count,bar,names[i]);chart.append(column);
  });
  const timeline=document.querySelector('#timeline');
  timeline.replaceChildren();
  const dateFormat = new Intl.DateTimeFormat('es', { day: '2-digit', month: 'short', timeZone: 'UTC' });
  for (const item of data.timeline) {
    const card = document.createElement('article'); card.className = 'milestone';
    const time = document.createElement('time'); time.dateTime = item.date;
    time.textContent = item.type==='month'?names[Number(item.date.slice(5,7))-1]:item.type==='repo'?data.year:dateFormat.format(new Date(item.date));
    const title = document.createElement('h3'); title.textContent = item.title;
    const detail = document.createElement('p');
    detail.textContent = short?item.detail.replace('contribuciones','commits').replace('del año','de la muestra').replace('en el año','en la muestra'):item.detail;
    card.append(time, title, detail); timeline.append(card);
  }
}
