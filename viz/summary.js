import { amount } from './story.js';

const date=new Intl.DateTimeFormat('es',{day:'numeric',month:'short',timeZone:'UTC'});
const number=n=>n.toLocaleString('es-ES');
export function summaryCards(data,facts){
  const {commits,pullRequests,merged,issues,reviews,newRepos}=data.totals;
  const {active,span,streak,peak,bestMonth,top,hour,sampled}=facts;
  const {weekends}=data.sample;
  const repo=data.repos[0],lang=data.languages[0];
  const units=n=>data.publicSearch?amount(n,'commit'):amount(n,'contribución','contribuciones');
  const weight=l=>l.bytes??l.commits;
  const sum=data.languages.reduce((s,l)=>s+weight(l),0);
  const daily=(commits/span).toLocaleString('es-ES',{maximumFractionDigits:2});
  const ratio=pullRequests&&merged!=null?' ('+Math.round(merged*100/pullRequests)+'%)':'';
  return [
    ['Commits',number(commits),daily+' al día',amount(active,'día activo','días activos'), 'Racha de '+amount(streak,'día')],
    ['Pull requests',number(pullRequests),merged==null?'':amount(merged,'integrada')+ratio,amount(issues,'issue'),reviews==null?'':amount(reviews,'revisión','revisiones')],
    ['Repos con commits',number(data.repos.length),amount(newRepos,'repo nuevo','repos nuevos'),repo?.name.split('/').at(-1),repo&&amount(repo.commits,'commit')],
    ['Mejor mes',bestMonth?.[0]||'—',bestMonth&&units(bestMonth[1]),active?'Día récord · '+date.format(Date.parse(peak.date)):'',active?units(peak.count):''],
    ['Hora punta UTC',sampled?String(hour).padStart(2,'0')+':00':'—',sampled?amount(top,'commit'):'','Lun–vie · '+number(sampled-weekends),'Sáb–dom · '+number(weekends)],
    ['Lenguaje principal',lang?.name||'—',sum?Math.round(100*weight(lang)/sum)+'% por '+(data.publicSearch?'commits':'bytes'):'',amount(data.languages.length,'lenguaje'),commits||sampled||data.repos.length||data.sample.incomplete?.includes('commits')?data.persona.title:'Año sabático']
  ];
}

export function renderSummary(container,data,facts,theme,phrase){
  const cards=summaryCards(data,facts).map(([label,value,...details],i)=>{
    const card=document.createElement('article');
    card.style.setProperty('--tint',theme.colors[i]);
    function line(tag,text){
      const element=document.createElement(tag);
      element.textContent=text;
      element.title=text;
      card.append(element);
    }
    line('h3',label);
    line('strong',value);
    for(const text of details)if(text)line('span',text);
    return card;
  });
  if(phrase){
    const quote=document.createElement('div');
    quote.className='summary-quote';
    quote.textContent='«'+phrase.text+'» · '+amount(phrase.count,'título');
    cards.push(quote);
  }
  container.replaceChildren(...cards);
}
