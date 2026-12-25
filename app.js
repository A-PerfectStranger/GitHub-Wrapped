import { visualizer, poster } from './viz/orb.js';
import { mockData } from './viz/stats.js';
import { publicSummary } from './viz/public.js';
import { renderGalaxy } from './viz/galaxy.js';
import { renderWords } from './viz/wordcloud.js';
import { renderTimeline, insights } from './viz/timeline.js';

const $ = selector => document.querySelector(selector);
const music = $('#music');
const scene = visualizer(music);
const currentYear = new Date().getUTCFullYear();
for (let year = currentYear; year >= 2008; year--) $('#year').add(new Option(year, year));

const apiOrigin = ''; // Optional HTTPS origin of the GitHub App backend for Pages.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = [...document.querySelectorAll('.slide')];
const format = value => value.toLocaleString('es-ES');
const params = new URLSearchParams(location.search);
const valid = /^[a-zA-Z0-9-]{1,39}$/;
let data, chapter=-1, elapsed=0, last=0, playing=false, sound=true, galaxy, frame;
const titles=['Ignición','Enlace','Racha','Desvelo','Prisma','Glifo','Pulso','Órbita'];
const labels=['Commits','Colaboración','Calendario','Hora punta','Lenguajes','Palabras','Personalidad','Sistema solar'];
let facts, isDemo=false, countFrame, explicitlyPaused=false;
const duration=12000;
music.volume=.52;
function setSound(enabled) {
  sound=enabled;
  music.muted=!enabled;
  $('#sound').setAttribute('aria-pressed',enabled);
  $('#sound').setAttribute('aria-label',enabled?'Silenciar música':'Activar música');
  $('#sound-label').textContent=enabled?'Sonido':'Sin sonido';
}
function listen(){
  music.play().catch(error=>{
    if(error.name==='NotAllowedError')setSound(false);
  });
}
$('#sound').onclick=()=>{
  setSound(!sound);
  if(sound && chapter>=0 && !playing){explicitlyPaused=false;play(true)}
  else if(sound && playing)listen();
};
function track(i){
  const src='./assets/'+titles[i].normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()+'.mp3';
  if(music.getAttribute('src')!==src)music.src=src;
  music.currentTime=0;
  if(playing)listen();
}
function profile() {
  const {login,avatarUrl}=data.user;
  const avatar=$('#avatar');
  avatar.replaceChildren(login.charAt(0).toUpperCase());
  if(avatarUrl && (isDemo||/^https:\/\/avatars\.githubusercontent\.com\//.test(avatarUrl))){
    const img=new Image();img.alt='@'+login;img.referrerPolicy='no-referrer';
    img.onerror=()=>{img.replaceWith(login.charAt(0).toUpperCase());const sun=$('.sun img');if(sun)sun.replaceWith(login.charAt(0).toUpperCase())};
    img.src=avatarUrl;avatar.replaceChildren(img);
  }
  $('#account').textContent='@'+login+' · '+data.year;
}
function count(selector,value){
  const el=$(selector);
  const start=performance.now();
  el.style.fontSize='min('+Math.min(27,117/String(format(value)).length)+'vw,32dvh)';
  function step(now){
    const p=reduced.matches?1:Math.min((now-start)/1150,1);
    el.textContent=format(Math.round(value*(1-(1-p)**3)));
    if(p<1)countFrame=requestAnimationFrame(step);
  }
  step(start);
}
function bar(container,color,i){
  const item=document.createElement('i');
  item.style.backgroundColor=color;
  item.style.animationDelay=i*32+'ms';
  container.append(item);
  return item;
}
function languages(){
  const value=item=>item.bytes??item.commits;
  const total=data.languages.reduce((sum,item)=>sum+value(item),0);
  const top=data.languages[0];
  $('#mix').replaceChildren();
  $('#mix').hidden=!total;
  $('#lang-lead').textContent=total?'El lenguaje que dominó tus repos':'Lenguajes';
  $('#language').textContent=total?top.name:'Sin datos';
  const names=[];
  if(total)data.languages.forEach((lang,i)=>{
    const label=lang.name+' '+Math.round(100*value(lang)/total)+'%';
    const part=bar($('#mix'),lang.color,i);
    part.style.flex=value(lang);part.title=label;
    if(i<4)names.push(label);
  });
  $('#languages').textContent=names.join(' · ');
  $('#basis').textContent=data.publicSearch?'Según los commits en repos con lenguaje identificado entre los 8 principales.':'Según los bytes de código de tus 8 repos más activos.';
}
function amount(n,one,many=one+'s'){
  return format(n)+' '+(n===1?one:many);
}
function render(index){
  const {commits,pullRequests,issues,newRepos,reviews,merged}=data.totals;
  const {sampled,top,hour,span,weekend}=facts;
  const percent=(n,d)=>Math.round(n*100/d)+'%';
  const partial=data.sample.partial?' · Parcial':'';
  const sampledData=[3,5].includes(index)||(data.publicSearch&&index>=2);
  $('#source-label').textContent=(isDemo?'Demo · ':'')+(sampledData?
    'Muestra de '+data.sample.commits+' commits':'Datos '+(isDemo?'ficticios':'públicos'))+partial;
  if(index===0){
    $('#resumen>p').textContent='En '+data.year+' hiciste';
    $('#resumen em').textContent=commits===1?'commit':'commits';
    count('#commits',commits);
    $('#rate').textContent=commits>=span?
      'Una media de '+(commits/span).toLocaleString('es',{maximumFractionDigits:1})+' commits al día durante '+amount(span,'día')+'.':
      commits?'De media, un commit cada '+amount(Math.round(span/commits),'día')+'.':'No encontramos commits públicos en '+data.year+'.';
  }
  if(index===1){
    $('#equipo em').textContent=pullRequests===1?'pull request':'pull requests';
    count('#pulls',pullRequests);
    $('#issues').textContent='También abriste '+amount(issues,'issue')+' y creaste '+amount(newRepos,'repositorio')+'.';
    $('#ratio').textContent=(pullRequests && merged!=null && merged<=pullRequests?
      'Ya se integró el '+percent(merged,pullRequests)+' de tus PRs ('+merged+' de '+pullRequests+'). ':'')+
      (reviews==null?'':'Revisaste código '+amount(reviews,'vez','veces')+'.');
  }
  if(index===2)renderTimeline(data,facts);
  if(index===3){
    $('#hour').textContent=sampled?String(hour).padStart(2,'0')+':00':'—';
    $('#hours').replaceChildren();
    if(sampled)data.hourHistogram.forEach((n,i)=>{
      const el=bar($('#hours'),'',i);
      el.style.height=n/top*100+'%';el.title=i+':00 UTC · '+n;
      if(n===top)el.className='peak';
    });
    $('#rhythm').textContent=sampled?top+' de '+amount(sampled,'commit')+' en esa hora ('+percent(top,sampled)+').':'Sin horarios disponibles.';
    $('#weekend').textContent=weekend==null?'':weekend+'% de '+(data.publicSearch?'los commits':'las contribuciones')+' en fin de semana.';
  }
  if(index===4)languages();
  if(index===5){
    const first=data.commitWords[0];
    $('#word').textContent=first?(first.word.length>40?first.word.slice(0,39)+'…':first.word):'—';
    $('#word').dataset.word=$('#word').textContent;
    $('#favorite').textContent=first?'La escribiste '+first.count+(first.count===1?' vez':' veces')+' en los mensajes de tus commits.':'No hay palabras que contar en esta muestra.';
    renderWords($('#wordcloud'),data.commitWords);
  }
  if(index===6){
    $('#persona').textContent=data.persona.title;
    $('#reason').textContent=data.persona.reason;
    const repo=data.repos[0];
    if(repo && data.persona.title==='Constructor'){
      const sum=data.repos.reduce((total,r)=>total+r.commits,0);
      $('#reason').textContent='Tu proyecto principal reunió el '+percent(repo.commits,sum)+' de los commits de tu sistema solar.';
    }
    $('#top').textContent=repo?repo.name+' · '+amount(repo.commits,'commit'):'';
  }
  if(index===7){
    $('#planets').textContent=data.repos.length?amount(data.repos.length,'repo')+' en órbita. Cuantos más commits, mayor el planeta.':'';
    galaxy=renderGalaxy($('#galaxy'),data.repos,$('#avatar'),data.publicSearch);
  }
}
function fit(){
  if(chapter<0)return;
  const slide=slides[chapter];
  const title=slide.querySelector('h2');
  title.style.fontSize='';
  if(chapter===4||chapter===5){
    title.style.whiteSpace='nowrap';
    if(title.scrollWidth>title.clientWidth){
      title.style.fontSize=Math.max(25,parseFloat(getComputedStyle(title).fontSize)*title.clientWidth/title.scrollWidth*.98)+'px';
    }
    title.style.whiteSpace='';
  }
  for(let i=0;i<15 && ((title.offsetHeight>innerHeight*.33 && chapter>1) || slide.scrollHeight>slide.clientHeight+2);i++){
    title.style.fontSize=parseFloat(getComputedStyle(title).fontSize)*.87+'px';
  }
}
window.addEventListener('resize',fit);
function updateProgress(){
  document.body.classList.toggle('daylight',chapter===2 && elapsed>5100 && !reduced.matches);
  [...$('#progress').children].forEach((button,i)=>{
    const fraction=i<chapter?1:i===chapter?Math.max(.04,elapsed/duration):0;
    button.firstChild.style.transform='scaleX('+fraction+')';
  });
}
function tick(now){
  elapsed+=Math.min(500,now-last);last=now;
  if(elapsed>=duration){
    if(chapter===slides.length-1){elapsed=duration;updateProgress();play(false);return}
    show(chapter+1);
  }
  updateProgress();frame=requestAnimationFrame(tick);
}
function play(value){
  playing=value;
  cancelAnimationFrame(frame);
  $('#toggle use').setAttribute('href',value?'#pause':'#play');
  $('#toggle').setAttribute('aria-label',value?'Pausar':'Reproducir');
  if(value){
    if(elapsed>=duration)show(0);
    last=performance.now();frame=requestAnimationFrame(tick);listen();
  }else music.pause();
  document.body.classList.toggle('paused',!value);
  galaxy?.motion(value);
  scene(chapter,!value);
}
function show(index){
  galaxy?.destroy();galaxy=null;
  cancelAnimationFrame(countFrame);
  $('#stage').style.setProperty('--direction',index<chapter?'-48%':'48%');
  chapter=index;elapsed=0;
  slides.forEach((slide,i)=>slide.hidden=i!==chapter);
  [...$('#progress').children].forEach((button,i)=>button.setAttribute('aria-current',chapter===i?'step':'false'));
  $('#prev').disabled=chapter===0;
  $('#next').setAttribute('aria-label',chapter===slides.length-1?'Volver al inicio':'Siguiente');
  $('#counter').textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  $('#track').textContent=titles[index];
  track(index);render(index);fit();galaxy?.motion(playing);scene(index,!playing);updateProgress();
}
function manual(index){
  if(index<0)return;
  show(index%slides.length);
  if(!playing&&!explicitlyPaused&&!reduced.matches)play(true);
}
labels.forEach((name,i)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label',name);btn.append(document.createElement('i'));
  btn.onclick=()=>manual(i);$('#progress').append(btn);
});
$('#prev').onclick=()=>manual(chapter-1);
$('#next').onclick=()=>manual(chapter+1);
$('#toggle').onclick=()=>{explicitlyPaused=playing;play(!playing)};
$('#exit').onclick=()=>{
  play(false);galaxy?.destroy();galaxy=null;chapter=-1;
  $('#story').hidden=$('#exit').hidden=true;$('#cover').hidden=false;
  document.body.classList.remove('in-story','paused','daylight');scene(-1);
  history.replaceState(null,'',location.pathname);$('#username').focus();
};
document.addEventListener('keydown',e=>{
  if(chapter<0 || e.target.closest('input,select') || e.metaKey || e.ctrlKey || e.altKey)return;
  const delta={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(delta){e.preventDefault();manual(chapter+delta)}
  if(e.key==='Escape')$('#exit').click();
  if(e.code==='Space' && !e.target.closest('button,a')){e.preventDefault();$('#toggle').click()}
});
let touch;
$('#stage').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
$('#stage').ontouchend=e=>{
  if(!touch)return;
  const end=e.changedTouches[0],diff=touch.clientX-end.clientX;
  if(Math.abs(diff)>Math.max(55,Math.abs(touch.clientY-end.clientY)))manual(chapter+Math.sign(diff));
  touch=null;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)play(false)});
reduced.addEventListener('change',()=>{if(reduced.matches && chapter>=0)play(false)});
async function request(user,year,signal) {
  if(apiOrigin || (!location.hostname.endsWith('.github.io') && location.pathname==='/' )){
    const res=await fetch(apiOrigin+'/api/wrapped?'+new URLSearchParams({user,year}),{signal});
    if(res.status!==503 && res.headers.get('Content-Type')?.includes('application/json')){
      const result=await res.json();
      if(!res.ok)throw new Error(result.error);
      return result;
    }
  }
  return publicSummary(user,year,signal);
}
async function load(mock,gesture) {
  const user=mock?'demo':$('#username').value.trim().replace(/^@/,'');
  const year=Number($('#year').value);
  if(!valid.test(user)){
    $('#status').textContent='Usa de 1 a 39 letras, números o guiones.';return;
  }
  $('#submit').disabled=$('#demo').disabled=true;
  $('#status').textContent='';
  $('#target').textContent='@'+user;
  $('#target').style.fontSize='min('+Math.min(10,130/user.length)+'vw,18dvh)';
  $('#cover').hidden=true;$('#launch').hidden=false;
  scene(-2);
  explicitlyPaused=false;
  const autoplay=gesture&&!reduced.matches;
  if(autoplay){track(titles.length-1);listen()}
  try{
    [data]=await Promise.all([
      mock?mockData(user,year):request(user,year,AbortSignal.timeout(16000)),
      new Promise(resolve=>setTimeout(resolve,reduced.matches?0:1450))
    ]);
    isDemo=mock;facts=insights(data);
    const query=new URLSearchParams(mock?{mock:'1',year}:{user,year});
    history.replaceState(null,'','?'+query);
    $('#launch').hidden=true;$('#story').hidden=$('#exit').hidden=false;
    document.body.classList.add('in-story');
    profile();show(0);play(autoplay&&!document.hidden);$('#stage').focus();
  }catch(error){
    music.pause();scene(-1);
    $('#launch').hidden=true;$('#cover').hidden=false;
    $('#status').textContent=error.name==='TimeoutError'?'GitHub tardó demasiado. Vuelve a intentarlo.':
      error instanceof TypeError?'No se pudo conectar con GitHub. Revisa tu conexión.':error.message;
    $('#username').focus();
  }finally{
    $('#submit').disabled=$('#demo').disabled=false;
  }
}
setSound(true);
scene(-1);
$('#download').onclick=()=>{
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');
  poster(ctx);
  ctx.textAlign='center';
  function line(text,y,size,color='#faf8f2'){
    ctx.fillStyle=color;ctx.font='bold '+size+'px Space, sans-serif';ctx.fillText(text,540,y,940);
  }
  line('GitHub Wrapped '+data.year,385,50);
  line('@'+data.user.login+(isDemo?' · Demo':''),465,44);
  line(data.persona.title,625,110,'#ff6035');
  line(format(data.totals.commits)+' commits',760,98);
  line(data.totals.pullRequests+' PRs  /  '+data.totals.issues+' issues  /  '+data.totals.newRepos+' repos nuevos',875,40);
  const link=document.createElement('a');
  link.download='Wrapped-'+data.user.login+'-'+data.year+'.png';link.href=canvas.toDataURL();link.click();
};
$('#search-form').onsubmit=e=>{e.preventDefault();load(false,true)};
$('#demo').onclick=()=>load(true,true);
$('#username').value=params.get('user')||'';
if([...$('#year').options].some(opt=>opt.value===params.get('year')))$('#year').value=params.get('year');
if(params.has('user')||params.get('mock')==='1')load(params.get('mock')==='1',false);
