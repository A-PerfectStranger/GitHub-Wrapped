import { visualizer } from './viz/orb.js';
const $ = selector => document.querySelector(selector);
const music = $('#music');
const scene = visualizer(music);
const currentYear = new Date().getUTCFullYear();
for (let year = currentYear; year >= 2008; year--) $('#year').add(new Option(year, year));
import { mockData } from './viz/stats.js';
import { publicSummary } from './viz/public.js';
import { sphere } from './viz/orb.js';
import { renderGalaxy } from './viz/galaxy.js';
import { renderWords } from './viz/wordcloud.js';
import { renderTimeline } from './viz/timeline.js';

const apiOrigin = ''; // Optional HTTPS origin of the GitHub App backend for Pages.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = [...document.querySelectorAll('.slide')];
const format = value => value.toLocaleString('es-ES');
const params = new URLSearchParams(location.search);
const valid = /^[a-zA-Z0-9-]{1,39}$/;
let data, chapter=-1, elapsed=0, last=0, playing=false, sound=true, cleanup, frame;
let isDemo=false;
music.volume=.42;
function audioState() {
  const audible=!music.paused && !music.muted;
  document.body.classList.toggle('playing',audible);
  $('#sound').setAttribute('aria-pressed',audible);
  $('#sound-label').textContent=audible?'Silenciar':sound?'Sonido':'Sin sonido';
}
function listen() {
  if (sound) music.play().catch(()=>{ sound=false;audioState() });
}
music.onplay=music.onpause=audioState;
$('#sound').onclick=()=>{
  sound=music.paused;
  if(sound) listen();else music.pause();
  audioState();
};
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
  $('#source-label').textContent=isDemo?'Demo · Datos ficticios':data.publicSearch?
    'GitHub · Muestra de '+data.sample.commits+' commits'+(data.sample.partial?' (parcial)':''):'GitHub · Contribuciones';
}
function summary() {
  $('#persona').textContent=data.persona.title;
  $('#reason').textContent=data.persona.reason;
  $('#metrics').replaceChildren();
  const numbers=[[$('#commits'),data.totals.commits]];
  for (const [key,label] of Object.entries({pullRequests:'Pull requests',issues:'Issues',reviews:'Revisiones',newRepos:'Repos nuevos'})){
    if(data.totals[key]==null) continue;
    const metric=document.createElement('div'),number=document.createElement('strong'),title=document.createElement('span');
    title.textContent=label;metric.append(number,title);$('#metrics').append(metric);numbers.push([number,data.totals[key]]);
  }
  const start=performance.now();
  function count(now){
    const f=reduced.matches?1:Math.min((now-start)/960,1);
    for(const [node,value] of numbers)node.textContent=format(Math.round(value*(1-(1-f)**3)));
    if(f<1)requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
  const value=lang=>lang.bytes??lang.commits;
  const total=data.languages.reduce((n,lang)=>n+value(lang),0);
  $('#languages').replaceChildren();
  for(const lang of data.languages.slice(0,4)){
    const label=document.createElement('span'),mark=document.createElement('i');
    mark.style.backgroundColor=lang.color;
    label.append(mark,lang.name+' '+Math.round(value(lang)*100/total)+'%');
    $('#languages').append(label);
  }
  $('#language-note').textContent=!total?'Sin lenguajes en esta muestra':data.publicSearch?
    'Por commits con lenguaje identificado en los 8 repos principales':'Por bytes en los 8 repos más activos';
}
function words(){
  const first=data.commitWords[0];
  $('#favorite').textContent=first?'«'+first.word+'» apareció '+first.count+(first.count===1?' vez':' veces'):'';
  renderWords($('#wordcloud'),data.commitWords);
  $('#sample-note').textContent='Muestra de '+data.sample.commits+' commits'+(data.publicSearch?' de la búsqueda pública.':', hasta 100 por cada uno de los 8 repos principales.')+(data.sample.partial?' Algunos resultados están incompletos.':'');
}
function updateProgress(){
  [...$('#progress').children].forEach((button,i)=>{
    button.firstChild.style.transform='scaleX('+(i<chapter?1:i===chapter?Math.max(.04,elapsed/12000):0)+')';
  });
}
function tick(now){
  elapsed+=Math.min(500,now-last);last=now;
  if(elapsed>=12000){
    if(chapter===3){elapsed=12000;updateProgress();play(false);return}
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
    if(elapsed>=12000){show(0);music.currentTime=0}
    last=performance.now();frame=requestAnimationFrame(tick);listen();
  }else music.pause();
}
function show(index){
  cleanup?.();cleanup=null;
  chapter=index;elapsed=0;
  slides.forEach((slide,i)=>slide.hidden=i!==chapter);
  [...$('#progress').children].forEach((button,i)=>button.setAttribute('aria-current',chapter===i?'step':'false'));
  $('#prev').disabled=chapter===0;
  $('#next').setAttribute('aria-label',chapter===3?'Volver al inicio':'Siguiente');
  $('#stage').scrollTop=0;
  if(index===0)summary();
  if(index===1)renderTimeline(data);
  if(index===2)words();
  if(index===3)cleanup=renderGalaxy($('#galaxy'),data.repos,$('#avatar'),data.publicSearch);
  scene(index);updateProgress();
}
function manual(index){
  if(index<0)return;
  if(index>3)index=0;
  show(index);
  if(playing)music.currentTime=index*12;
}
['Resumen','Actividad','Palabras','Sistema solar'].forEach((name,i)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label',name);btn.append(document.createElement('i'));
  btn.onclick=()=>manual(i);$('#progress').append(btn);
});
$('#prev').onclick=()=>manual(chapter-1);
$('#next').onclick=()=>manual(chapter+1);
$('#toggle').onclick=()=>play(!playing);
$('#exit').onclick=()=>{
  play(false);cleanup?.();cleanup=null;chapter=-1;
  $('#story').hidden=$('#exit').hidden=true;$('#cover').hidden=false;
  document.body.classList.remove('in-story');scene(-1);
  history.replaceState(null,'',location.pathname);$('#username').focus();
};
document.addEventListener('keydown',e=>{
  if(chapter<0 || e.target.closest('input,select') || e.metaKey || e.ctrlKey || e.altKey)return;
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key];
  if(delta){e.preventDefault();manual(chapter+delta)}
  if(e.key==='Escape')$('#exit').click();
  if(e.code==='Space' && !e.target.closest('button,a')){e.preventDefault();play(!playing)}
});
let wheelTime=0,startX;
$('#stage').onwheel=e=>{
  const el=$('#stage'),now=performance.now();
  if(e.ctrlKey || Math.abs(e.deltaY)<15 || now-wheelTime<700)return;
  if(e.deltaY>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>1)return;
  wheelTime=now;manual(chapter+Math.sign(e.deltaY));
};
$('#stage').ontouchstart=e=>{startX=e.touches[0].clientX};
$('#stage').ontouchend=e=>{
  const diff=startX-e.changedTouches[0].clientX;
  if(Math.abs(diff)>70)manual(chapter+Math.sign(diff));
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)play(false)});
reduced.addEventListener('change',()=>{if(reduced.matches)play(false)});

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
  $('#status').className='loading';$('#status').textContent='Preparando tu año en GitHub…';
  const autoplay=gesture&&!reduced.matches;
  if(autoplay) listen();
  try{
    data=mock?mockData(user,year):await request(user,year,AbortSignal.timeout(16000));
    isDemo=mock;
    const query=new URLSearchParams(mock?{mock:'1',year}:{user,year});
    history.replaceState(null,'','?'+query);
    $('#cover').hidden=true;$('#story').hidden=$('#exit').hidden=false;
    document.body.classList.add('in-story');
    profile();show(0);music.currentTime=0;play(autoplay);
    $('#stage').focus();$('#status').textContent='';
  }catch(error){
    music.pause();
    $('#status').textContent=error.name==='TimeoutError'?'GitHub tardó demasiado. Vuelve a intentarlo.':
      error instanceof TypeError?'No se pudo conectar con GitHub. Revisa tu conexión.':error.message;
  }finally{
    $('#submit').disabled=$('#demo').disabled=false;$('#status').className='';
  }
}
$('#download').onclick=()=>{
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#07080d';ctx.fillRect(0,0,1080,1350);
  ctx.textAlign='center';
  function line(text,y,size,color='#f6f7ff'){
    ctx.fillStyle=color;ctx.font='bold '+size+'px Space, sans-serif';ctx.fillText(text,540,y,940);
  }
  line('GitHub Wrapped '+data.year,115,60);
  sphere(ctx,540,475,286,1,0);
  line('@'+data.user.login+(isDemo?' · Demo':''),858,46);
  line(data.persona.title,984,96,'#68f5d4');
  line(format(data.totals.commits)+' commits',1110,92);
  line(data.totals.pullRequests+' PRs  /  '+data.totals.issues+' issues  /  '+data.totals.newRepos+' repos nuevos',1220,40);
  const link=document.createElement('a');
  link.download='Wrapped-'+data.user.login+'-'+data.year+'.png';link.href=canvas.toDataURL();link.click();
};
$('#search-form').onsubmit=e=>{e.preventDefault();load(false,true)};
$('#demo').onclick=()=>load(true,true);
$('#username').value=params.get('user')||'';
if([...$('#year').options].some(opt=>opt.value===params.get('year')))$('#year').value=params.get('year');
if(params.has('user')||params.get('mock')==='1')load(params.get('mock')==='1',false);
