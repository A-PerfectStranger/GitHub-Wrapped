import { renderSummary } from './viz/summary.js';
import { nextEdition, highlights, accent, playlist } from './viz/remix.js';
import { visualizer, poster } from './viz/orb.js';
import { mockData } from './viz/stats.js';
import { publicHistory } from './viz/public.js';
import { renderGalaxy } from './viz/galaxy.js';
import { amount, score, piano, refrain, planets, stairs } from './viz/story.js';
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
let facts, isDemo=false, countFrame, explicitlyPaused=false;
let edition, featured, collection, progress;
const duration=12000;
function startEdition(){
  edition=nextEdition((isDemo?'demo:':'profile:')+data.user.login.toLowerCase()+'/'+data.year);
  featured=highlights(data,facts,edition.turn);
}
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
  if(!sound)music.pause();
  if(sound && chapter>=0 && !playing){explicitlyPaused=false;play(true)}
  else if(sound && playing)listen();
};
function track(item){
  const src='./assets/'+item.track+'.mp3';
  if(music.getAttribute('src')!==src)music.src=src;
  music.currentTime=0;
  if(playing&&sound)listen();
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
  const alternate=edition.turn%2&&data.languages.length>1;
  $('#mix').replaceChildren();
  $('#mix').hidden=!total;
  $('#language').textContent=total?(alternate?amount(data.languages.length,'lenguaje'):top.name):'Sin lenguaje';
  const names=[];
  if(total)data.languages.forEach((lang,i)=>{
    const label=lang.name+' '+Math.round(100*value(lang)/total)+'%';
    const part=bar($('#mix'),lang.color,i);
    part.style.flex=value(lang);part.title=label;
    if(i<4)names.push(label);
  });
  $('#languages').textContent=names.join(' · ');
  const basis=data.publicSearch?'Por commits con lenguaje conocido en los 8 repos principales.':'Por bytes de código en los 8 repos principales.';
  const quips=['El compilador hace de intérprete.','Por fin un gráfico donde el punto y coma es opcional.','¿Subtítulos? Mejor comentarios.'];
  $('#basis').textContent=total?basis+' '+quips[edition.turn%quips.length]:'No se pudo identificar el lenguaje de estos repos.';
}
function showCoverage(index){
  const id=slides[index].id;
  const sampledData=['horario','frase','finde'].includes(id)||(data.publicSearch&&index>=3);
  const incomplete=data.sample.incomplete;
  let warning=data.sample.partial&&data.sample.complete!==false?'Resultados parciales':'';
  if(incomplete){
    const labels={commits:'commits',pullRequests:'PRs',issues:'issues',newRepos:'repos',merged:'PRs integrados'};
    const fields=id==='balance'?Object.keys(labels):index<2?['commits']:id==='equipo'?['pullRequests','issues','newRepos','merged']:[];
    const missing=fields.filter(field=>incomplete.includes(field));
    warning=missing.length?'Recuento parcial de '+missing.map(field=>labels[field]).join(', '):'';
    if(['lenguajes','galaxia','balance'].includes(id)&&incomplete.includes('metadata'))warning='Faltan detalles de repos';
  }
  const {commits,complete,loading}=data.sample;
  let label='';
  if(loading){
    const state=progress?.state==='waiting'?'Esperando cuota':'Analizando';
    const total=data.totals.commits;
    label=state+(total&&!incomplete?.includes('commits')?' · '+Math.min(99,Math.floor(100*(progress?.loaded??commits)/total))+'%':'…');
  }else if(complete===false&&(sampledData||id==='balance')){
    label='Parcial · '+format(commits)+' de '+amount(data.totals.commits,'commit');
  }
  $('#scope').textContent=[label,warning].filter(Boolean).join(' · ');
}

function render(index,selection){
  const {commits,pullRequests,reviews,merged}=data.totals;
  const id=slides[index].id;
  const {sampled,top,streak}=facts;
  const {turn}=edition;
  const alternate=turn%2;
  const pick=options=>options[turn%options.length];
  const team=data.organization;
  const percent=(n,d)=>Math.round(n*100/d)+'%';
  const incomplete=data.sample.incomplete;
  $('#source-label').textContent=isDemo?'Demo':team?'Organización':'';
  showCoverage(index);
  if(id==='resumen'){
    $('#resumen>p').textContent=alternate?'El contador de '+data.year+' marca':'En '+data.year+(team?' sumaron':' hiciste');
    $('#resumen em').textContent=commits===1?'commit':'commits';
    count('#commits',commits);
    $('#rate').textContent=incomplete?.includes('commits')?'GitHub no pudo contar todos los commits. La cifra puede cambiar.':featured.rate;
  }
  if(id==='paris'){
    $('#steps').textContent=amount(commits,'escalón','escalones');
    $('#tower').textContent=stairs(commits,turn);
  }
  if(id==='equipo'){
    $('#equipo>p').textContent=team?'Se abrieron':'Abriste';
    $('#equipo em').textContent=pullRequests===1?'pull request':'pull requests';
    count('#pulls',pullRequests);
    $('#issues').textContent=featured.collaboration;
    $('#ratio').textContent=(pullRequests && merged!=null && merged<=pullRequests?
      'Ya se integró el '+percent(merged,pullRequests)+' de tus PRs ('+merged+' de '+pullRequests+'). ':'')+
      (reviews==null?'':'Revisaste código '+amount(reviews,'vez','veces')+'.');
  }
  if(id==='linea')renderTimeline(data,facts,featured.calendar,turn);
  if(id==='estacion'){
    if(!streak){
      $('#run').textContent='Sin rachas en el calendario';
      $('#orbits').textContent='0 días';
      $('#station').textContent=pick(['La estación espacial sigue dando vueltas. Aquí esperamos el despegue.',
        'Houston, tenemos el calendario en blanco.','El primer día activo encenderá los motores.']);
    }else if(alternate){
      $('#run').textContent='Tu racha más larga';
      $('#orbits').textContent=amount(streak,'día');
      $('#station').textContent='La Estación Espacial Internacional daría unas '+amount(streak*16,'vuelta')+' a la Tierra. '+pick(['¿Ventanilla o pasillo?','El GPS sigue recalculando.','¡Un amanecer cada 90 minutos!']);
    }else{
      $('#run').textContent='En una racha de '+amount(streak,'día')+' caben unas';
      $('#orbits').textContent=amount(streak*16,'vuelta');
      $('#station').textContent='a la Tierra en la Estación Espacial Internacional. '+pick(['¿Ya hemos pasado por aquí?','Y sin pagar equipaje extra.','Menuda vuelta a la manzana.']);
    }
  }
  if(id==='horario'){
    $('#hour').textContent=featured.clock;
    $('#hours').replaceChildren();
    if(sampled)data.hourHistogram.forEach((n,i)=>{
      const el=bar($('#hours'),'',i);
      el.style.height=n/top*100+'%';el.title=i+':00 UTC · '+n;
      if(i>=featured.start&&i<featured.start+featured.windowSize)el.className='peak';
    });
    $('#rhythm').textContent=featured.rhythm;
  }
  if(id==='finde'){
    const n=alternate?sampled-data.sample.weekends:data.sample.weekends;
    $('#keys').textContent=sampled?amount(n,'tecla'):'—';
    const period=alternate?' de lunes a viernes':' en fin de semana';
    $('#weekend').textContent=sampled?amount(n,'commit')+period+' UTC ('+percent(n,sampled)+').':'Sin horarios para comparar los días de la semana.';
    $('#piano').textContent=sampled?piano(n,turn):'';
  }
  if(id==='lenguajes')languages();
  if(id==='frase'){
    const [quote,frequency,joke]=refrain(featured.phrase,featured.mostCommon,turn);
    $('#quote').textContent=quote;
    $('#quote').dataset.word=quote;
    $('#favorite').textContent=frequency;
    $('#joke').textContent=joke;
  }
  if(id==='identidad'){
    $('#persona').textContent=data.persona.title;
    if(!commits&&!sampled&&!data.repos.length&&!incomplete?.includes('commits')){
      $('#persona').textContent='Año sabático';
      $('#reason').textContent=pick(['Sin commits públicos. La barra espaciadora salió a tomar aire.',
        'Sin commits visibles. Hasta la tecla de pausa tiene derecho a vacaciones.',
        'Ningún commit a la vista. La tecla Esc se salió con la suya.']);
      $('#top').textContent='';return;
    }
    $('#reason').textContent=data.persona.reason;
    const repo=featured.repo;
    if(repo && data.persona.title==='Constructor'){
      const sum=data.repos.reduce((total,r)=>total+r.commits,0);
      $('#reason').textContent='Este proyecto reunió el '+percent(repo.commits,sum)+' de los commits de tu sistema solar.';
    }
    $('#reason').textContent+=' '+pick(['La capa de superhéroe se descarga aparte.','El pato de goma aprueba el veredicto.','Ya hay nombre para la próxima gira.','Este título sí se puede poner en la firma del correo.']);
    $('#top').textContent=repo?repo.name+' · '+amount(repo.commits,'commit'):'';
  }
  if(id==='planetas'){
    $('#worlds').textContent=amount(data.repos.length,'planeta');
    const revisited=data.repos.filter(repo=>repo.commits>1).length;
    $('#comparison').textContent=turn%3===1&&data.repos.length?
      'Un planeta por repo. '+(revisited?amount(revisited,'repo tiene','repos tienen'):'Ninguno tiene')+' más de un commit.':planets(data.repos.length,turn);
  }
  if(id==='balance')renderSummary($('#cards'),data,facts,edition.theme,featured.phrase);
  if(id==='galaxia'){
    $('#universe').textContent=data.repos.length?pick(['Toca un planeta. Cada repo tiene su órbita.',
      'Elige un repo. No hace falta traje espacial.','Toca un planeta para explorar sus commits.',
      'Elige un planeta. El combustible corre por cuenta de Git.']):'';
    galaxy=renderGalaxy($('#galaxy'),data.repos,$('#avatar'),data.publicSearch&&!data.sample.complete,turn,selection,()=>{if(playing)play(false)});
  }
}
function fit(){
  if(chapter<0)return;
  const slide=slides[chapter];
  const title=slide.querySelector('h2');
  if(!title||slide.id==='balance')return;
  title.style.fontSize='';
  if(['lenguajes','paris','planetas'].includes(slide.id)){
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
  document.body.classList.toggle('daylight',slides[chapter].id==='linea' && elapsed>5100 && !reduced.matches);
  $('#progress').style.setProperty('--progress',(chapter+elapsed/duration)/slides.length);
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
    if(elapsed>=duration){startEdition();show(0)}
    last=performance.now();frame=requestAnimationFrame(tick);if(sound)listen();
  }else music.pause();
  document.body.classList.toggle('paused',!value);
  scene(chapter,!value,edition);
}
function transition(direction,index){
  const stage=$('#stage');
  stage.getAnimations().forEach(animation=>animation.cancel());
  $('.wipe')?.remove();
  const variant=(edition.turn+index)%5;
  stage.dataset.transition=['cortina','barrido','giro','salto','zoom'][variant];
  if(variant>=2){
    const transform=variant===2?'rotate('+direction*13+'deg) scale(.65)':
      variant===3?'translateY('+direction*68+'%) skewY(-8deg)':'scale(1.65)';
    stage.animate([{transform,opacity:0},{transform:'none',opacity:1}],
      {duration:540,easing:'cubic-bezier(.18,.8,.16,1)'});
    return;
  }
  const axis=variant===1?'X':'Y';
  stage.animate([
    {opacity:0,transform:'translate'+axis+'('+direction*32+'%) scale(.84)'},
    {opacity:1,offset:.58},
    {opacity:1,transform:'none'}
  ],{duration:580,easing:'cubic-bezier(.18,.8,.16,1)'});
  const wipe=document.createElement('div');
  wipe.className='wipe';wipe.setAttribute('aria-hidden','true');
  if(variant===1)wipe.style.flexDirection='column';
  document.body.append(wipe);
  const colors=[accent(edition.theme,index+1),accent(edition.theme,index),edition.theme.base];
  for(let i=0;i<7;i++){
    const stripe=document.createElement('i');
    stripe.style.background=colors[(index+i)%3];
    wipe.append(stripe);
    const delay=(variant===0?Math.abs(i-3):i)*18;
    const sign=variant===0&&i%2?-direction:direction;
    stripe.animate([{transform:'translate'+axis+'('+sign*100+'%)'},{transform:'translate'+axis+'('+sign*-105+'%)'}],
      {duration:390,delay,fill:'both',easing:'cubic-bezier(.55,.03,.22,.99)'});
  }
  setTimeout(()=>wipe.remove(),510);
}
function show(index){
  galaxy?.destroy();galaxy=null;
  cancelAnimationFrame(countFrame);
  const direction=index<chapter?-1:1;
  if(chapter!==index&&!reduced.matches)transition(direction,index);
  chapter=index;elapsed=0;
  slides.forEach((slide,i)=>slide.hidden=i!==chapter);
  [...$('#progress').children].forEach((button,i)=>button.setAttribute('aria-current',chapter===i?'step':'false'));
  $('#prev').disabled=chapter===0;
  $('#next').setAttribute('aria-label',chapter===slides.length-1?'Repetir con otra mezcla':'Siguiente');
  track(edition.tracks[index]);render(index);fit();
  scene(index,!playing,edition);updateProgress();
}
function manual(index){
  if(index<0)return;
  if(index===slides.length)startEdition();
  show(index%slides.length);
  if(!playing&&!explicitlyPaused&&!reduced.matches)play(true);
}
score.forEach(({label:name},i)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label',name);
  btn.onclick=()=>manual(i);$('#progress').append(btn);
});
$('#prev').onclick=()=>manual(chapter-1);
$('#next').onclick=()=>manual(chapter+1);
$('#toggle').onclick=()=>{explicitlyPaused=playing;play(!playing)};
$('#exit').onclick=()=>{
  collection?.abort();
  play(false);galaxy?.destroy();galaxy=null;chapter=-1;
  $('#story').hidden=$('#exit').hidden=true;$('#cover').hidden=false;
  $('.wipe')?.remove();
  document.body.classList.remove('in-story','paused','daylight');scene(-1);
  history.replaceState(null,'',location.pathname);$('#username').focus();
};
document.addEventListener('keydown',e=>{
  if(chapter<0||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){$('#exit').click();return}
  if(e.target.closest('input,select'))return;
  const delta={ArrowUp:-1,ArrowDown:1,PageUp:-1,PageDown:1}[e.key];
  if(delta){e.preventDefault();manual(chapter+delta)}
  if(e.code==='Space' && !e.target.closest('button,a')){e.preventDefault();$('#toggle').click()}
});
// Accumulate tiny trackpad deltas and suppress inertia after a single gesture.
let previousWheel=-Infinity,lastStep=-Infinity,wheelDistance=0;
window.addEventListener('wheel',e=>{
  if(chapter<0||e.ctrlKey||e.metaKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
  e.preventDefault();
  const now=performance.now(),gap=now-previousWheel;
  previousWheel=now;
  const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1);
  if(gap>140||delta*wheelDistance<0)wheelDistance=0;
  if(now-lastStep<260||gap<90&&now-lastStep<620)return;
  wheelDistance+=delta;
  if(Math.abs(wheelDistance)<16)return;
  const index=chapter+Math.sign(wheelDistance);
  wheelDistance=0;lastStep=now;
  if(index>=0&&index<slides.length)manual(index);
},{passive:false});
let touch;
$('#stage').ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
$('#stage').ontouchend=e=>{
  if(!touch)return;
  const end=e.changedTouches[0],diff=touch.clientY-end.clientY;
  if(Math.abs(diff)>Math.max(55,Math.abs(touch.clientX-end.clientX))&&chapter+Math.sign(diff)<slides.length)manual(chapter+Math.sign(diff));
  touch=null;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)play(false)});
reduced.addEventListener('change',()=>{if(reduced.matches && chapter>=0)play(false)});
const cache=new Map();
async function* request(user,year,signal) {
  const key=user.toLowerCase()+'/'+year;
  const cached=cache.get(key);
  if(cached&&Date.now()-cached.time<600000){yield cached.data;return}
  if(apiOrigin || (!location.hostname.endsWith('.github.io') && location.pathname==='/' )){
    const res=await fetch(apiOrigin+'/api/wrapped?'+new URLSearchParams({user,year}),{signal});
    if(res.status!==503 && res.headers.get('Content-Type')?.includes('application/json')){
      const result=await res.json();
      if(!res.ok)throw new Error(result.error);
      yield result;return;
    }
  }
  function report(value){
    if(signal.aborted||chapter<0)return;
    progress=value;
    showCoverage(chapter);
  }
  for await(const result of publicHistory(user,year,signal,report)){
    if(!result.sample.partial){
      if(cache.size>=5)cache.delete(cache.keys().next().value);
      cache.set(key,{time:Date.now(),data:result});
    }
    yield result;
  }
}

async function completeHistory(stream,signal){
  try{
    for await(const result of stream){
      if(signal.aborted||chapter<0)return;
      const sameTotal=data.totals.commits===result.totals.commits&&data.sample.incomplete.includes('commits')===result.sample.incomplete.includes('commits');
      data=result;
      facts=insights(data);
      featured=highlights(data,facts,edition.turn);
      if(chapter===2||chapter<2&&sameTotal){showCoverage(chapter);continue}
      const selection=galaxy?.selection;
      galaxy?.destroy();galaxy=null;
      cancelAnimationFrame(countFrame);
      render(chapter,selection);fit();
    }
  }catch(error){
    if(signal.aborted)return;
    data.sample.loading=false;
    data.sample.partial=true;
    showCoverage(chapter);
  }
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
  collection?.abort();
  const controller=new AbortController();
  collection=controller;
  const {signal}=controller;
  progress=null;
  const deadline=setTimeout(()=>controller.abort(new DOMException('GitHub','TimeoutError')),16000);
  const stream=mock?null:request(user,year,signal);
  const autoplay=gesture&&!reduced.matches;
  if(autoplay&&sound){track(playlist[Math.floor(Math.random()*playlist.length)]);listen()}
  try{
    [data]=await Promise.all([
      mock?mockData(user,year):stream.next().then(first=>first.value),
      new Promise(resolve=>setTimeout(resolve,reduced.matches||!gesture?0:420))
    ]);
    isDemo=mock;facts=insights(data);startEdition();
    const query=new URLSearchParams(mock?{mock:'1',year}:{user,year});
    history.replaceState(null,'','?'+query);
    $('#launch').hidden=true;$('#story').hidden=$('#exit').hidden=false;
    document.body.classList.add('in-story');
    profile();show(0);play(autoplay&&!document.hidden);$('#stage').focus();
    if(stream)completeHistory(stream,signal);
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
  if(data.sample.incomplete?.some(field=>['commits','pullRequests','issues','newRepos'].includes(field)))line('Recuento parcial de GitHub',955,36);
  else if(data.sample.complete===false)line('Personalidad basada en '+amount(data.sample.commits,'commit'),955,36);
  const link=document.createElement('a');
  link.download='Wrapped-'+data.user.login+'-'+data.year+'.png';link.href=canvas.toDataURL();link.click();
};
$('#search-form').onsubmit=e=>{e.preventDefault();load(false,true)};
$('#demo').onclick=()=>load(true,true);
$('#username').value=params.get('user')||'';
if([...$('#year').options].some(opt=>opt.value===params.get('year')))$('#year').value=params.get('year');
if(params.has('user')||params.get('mock')==='1')load(params.get('mock')==='1',false);
