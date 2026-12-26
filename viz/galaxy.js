import { countLines } from './lines.js';
import { amount } from './story.js';
import { paintSky, projection, randomSource } from './spiral.js';

const tau=2*Math.PI;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// Prefer positions on the luminous arms, leaving room for fingers even
// near the core. More recent pushes get first choice of the inner radii.
export function locateStars(repos,width,height,seed,center){
  const view=projection(width,height,seed);
  const {phase,winding,arms,project}=view;
  const sorted=[...repos].sort((a,b)=>(Date.parse(b.lastPushed)||0)-(Date.parse(a.lastPushed)||0));
  const nodes=[];
  for(const [i,repo] of sorted.entries()){
    const random=randomSource(seed+repo.name);
    const target=.31+.66*(i+.5)/sorted.length;
    let best,score=-Infinity;
    for(let j=0;j<160;j++){
      const r=j<90?target+(random()-.5)*.18:.3+random()*.78;
      const angle=phase+winding*r+j%arms*tau/arms+(random()-.5)*(j<90?.8:tau);
      const [x,y]=project(Math.cos(angle)*r,Math.sin(angle)*r);
      if(Math.abs(x)>width*.5-24||Math.abs(y)>height*.26-10)continue;
      const gap=nodes.reduce((d,node)=>Math.min(d,distance(node,{x,y})),Math.hypot(x,y)-center);
      const value=Math.min(gap,Math.max(64,Math.min(width,height)*.23))
        -Math.abs(r-target)*90-(j<90?0:30)-Math.max(0,48-gap)*12;
      if(value>score){score=value;best={x,y,repo}}
    }
    // Keep the repository reachable even in an unusually short viewport.
    nodes.push(best??{x:(i%2?1:-1)*width*.32,y:0,repo});
  }
  return nodes;
}

function button(label,className){
  const el=document.createElement('button');
  el.className=className;
  el.setAttribute('aria-label',label);
  return el;
}

function annotate(nodes,width,height,center){
  const occupied=nodes.map(({x,y})=>({x,y,w:23,h:23}));
  occupied.push({x:0,y:0,w:center+12,h:center+12});
  const limit=width<600?4:8;
  for(const {x,y,repo,el} of nodes.slice(0,limit)){
    const label=document.createElement('span');
    const text=document.createElement('span');
    text.textContent=repo.name.split('/').at(-1);
    label.append(text);
    el.append(label);
    const w=label.offsetWidth/2,h=label.offsetHeight/2;
    const dx=Math.sign(x)||1,dy=Math.sign(y)||1;
    let placed=false;
    for(const [sx,sy] of [[dx,dy],[-dx,dy],[dx,-dy],[-dx,-dy]]){
      const cx=x+sx*(w+32),cy=y+sy*28;
      if(Math.abs(cx)+w>width/2-10||Math.abs(cy)+h>height*.26)continue;
      if(occupied.some(box=>Math.abs(cx-box.x)<box.w+w+4&&Math.abs(cy-box.y)<box.h+h+4))continue;
      occupied.push({x:cx,y:cy,w,h});
      label.style.left=22+cx-x-w+'px';
      label.style.top=22+cy-y-h+'px';
      label.style.setProperty('--line',Math.atan2(-sy,-sx)+'rad');
      label.style.setProperty('--edge',sx>0?'-4px':'calc(100% + 4px)');
      placed=true;
      break;
    }
    if(!placed)label.remove();
  }
}

function showDetails(output,repo,sampled,signal){
  const name=document.createElement('b'),info=document.createElement('span'),lines=document.createElement('strong');
  name.textContent=repo.name;
  info.textContent=[amount(repo.commits,'commit')+(sampled?(repo.commits===1?' analizado':' analizados'):''),
    repo.language==='Sin datos'?'':repo.language,repo.stars==null?'':amount(repo.stars,'estrella'),
    repo.forks==null?'':amount(repo.forks,'fork')].filter(Boolean).join(' · ');
  output.replaceChildren(name,info,lines);
  countLines(repo,signal,({additions,deletions,count,done,limited})=>{
    const total=amount(additions+deletions,'línea')+' (+'+additions.toLocaleString('es-ES')+' / −'+deletions.toLocaleString('es-ES')+')';
    const state=done?(limited?'Cuota limitada':'Parcial'):'Calculando';
    lines.textContent=count===repo.commits?total:(count?total+' · ':'')+state+' · '+count+' de '+repo.commits;
  });
}

function explorer(container,sky,sun,stars,hint,onExplore){
  const desktop=matchMedia('(hover:hover) and (pointer:fine)');
  const viewport=document.createElement('div'),field=document.createElement('div');
  const controls=document.createElement('div');
  viewport.className='star-map';field.className='star-field';controls.className='map-controls';
  container.prepend(viewport);viewport.append(field);field.append(sky,sun,stars);
  container.append(controls);
  let x=0,y=0,zoom=1,drag;
  let flight;
  function focusStar(el){
    flight?.cancel();
    const before=field.style.transform;
    const rect=el.getBoundingClientRect();
    const side=innerHeight<=590&&innerWidth>=640;
    const ratio=Math.min(4,Math.max(2.5,zoom*1.4))/zoom;
    x=(x+innerWidth/2-rect.left-rect.width/2)*ratio-(side?innerWidth*.22:0);
    y=(y+innerHeight/2-rect.top-rect.height/2)*ratio-(side?0:innerHeight*.12);
    zoom*=ratio;
    update();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      flight=field.animate({transform:[before,field.style.transform]},
        {duration:650,easing:'cubic-bezier(.2,.75,.2,1)'});
    }
  }
  function update(){
    flight?.cancel();
    const clamp=(v,size)=>Math.sign(v)*Math.min(Math.abs(v),size*(zoom===1?.2:zoom*.5+.24));
    x=clamp(x,viewport.clientWidth);y=clamp(y,viewport.clientHeight);
    field.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
    field.style.setProperty('--inverse',1/zoom);
    reset.textContent=Math.round(zoom*100)+'%';
    minus.disabled=zoom<=1;plus.disabled=zoom>=4;
    hint.hidden=true;
  }
  function home(){x=y=0;zoom=1;update()}
  function zoomBy(factor,cx=0,cy=0){
    onExplore();
    const next=Math.max(1,Math.min(4,zoom*factor));
    x=cx+(x-cx)*next/zoom;y=cy+(y-cy)*next/zoom;
    zoom=next;
    if(zoom===1)home();else update();
  }
  function control(label,text,action){
    const el=button(label,'');
    el.textContent=text;el.title=label;el.onclick=action;controls.append(el);
    return el;
  }
  const minus=control('Alejar','−',()=>zoomBy(1/1.25));
  const reset=control('Centrar y restablecer zoom','100%',()=>{onExplore();home()});
  const plus=control('Acercar','+',()=>zoomBy(1.25));
  viewport.addEventListener('wheel',e=>{
    if(!desktop.matches||e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();e.stopPropagation();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    zoomBy(Math.exp(-delta*.002),e.clientX-innerWidth/2,e.clientY-innerHeight/2);
  },{passive:false});
  viewport.onpointerdown=e=>{
    if(!desktop.matches||e.button||e.pointerType==='touch')return;
    drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x,y};
  };
  viewport.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
    const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
    if(!viewport.hasPointerCapture(e.pointerId)){
      if(Math.hypot(dx,dy)<5)return;
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('moving');onExplore();
    }
    x=drag.x+dx;y=drag.y+dy;update();
  };
  viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=()=>{
    drag=null;viewport.classList.remove('moving');
  };
  viewport.ondblclick=e=>{if(desktop.matches&&!e.target.closest('button'))home()};
  desktop.addEventListener('change',home);
  home();
  return {home,focusStar,destroy:()=>desktop.removeEventListener('change',home)};
}

export function renderGalaxy(container,data,avatar,edition,selection,onExplore,isDemo){
  const {repos,user,year}=data;
  const {turn,theme}=edition;
  const seed=user.login+'/'+year+'/'+turn;
  const sky=document.createElement('canvas'),sun=avatar.cloneNode(true);
  const stars=document.createElement('div'),pages=document.createElement('div');
  const output=document.createElement('output'),hint=document.createElement('span');
  sky.setAttribute('aria-hidden','true');
  sun.removeAttribute('id');sun.className='sun';sun.setAttribute('aria-hidden','true');
  stars.className='stars';pages.className='sectors';hint.className='star-hint';hint.hidden=true;
  container.replaceChildren(sky,sun,stars,hint,pages,output);
  const camera=explorer(container,sky,sun,stars,hint,onExplore);
  const max=repos.reduce((m,repo)=>Math.max(m,repo.commits),1);
  let selected=repos.find(repo=>repo.name===selection),controller,page=0,size=0;
  function select(repo){
    controller?.abort();
    selected=repo;
    for(const star of stars.children)star.setAttribute('aria-pressed',star.repo===repo);
    output.classList.toggle('repo-card',!!repo);
    if(!repo){
      camera.home();
      output.textContent=!repos.length?'No hay repositorios con commits en este periodo.':[
        'Toca una estrella para ver los cambios de su repositorio.',
        'Cada estrella es un repo. Tócala para ver sus commits.',
        'Las estrellas más brillantes tienen más commits. Elige una.',
        'Elige una estrella para ver las líneas que cambiaste.'
      ][turn%4];
      return;
    }
    controller=new AbortController();
    showDetails(output,repo,data.publicSearch&&!data.sample.complete,controller.signal);
    const close=button('Cerrar tarjeta','close-repo');
    close.textContent='×';
    close.onclick=()=>{
      const star=stars.querySelector('[aria-pressed=true]');
      select(null);
      star?.focus({preventScroll:true});
    };
    output.append(close);
    if(isDemo){
      const note=document.createElement('small');
      note.textContent='Repositorio ficticio de la demo';
      output.append(note);
    }else{
      const link=document.createElement('a');
      link.href='https://github.com/'+repo.name.split('/').map(encodeURIComponent).join('/');
      link.target='_blank';link.rel='noopener noreferrer';
      link.textContent='Abrir en GitHub ↗';
      output.append(link);
    }
    const star=stars.querySelector('[aria-pressed=true]');
    if(star)camera.focusStar(star);
    close.focus({preventScroll:true});
  }
  const back=button('Grupo anterior de repositorios',''),next=button('Grupo siguiente de repositorios','');
  const counter=document.createElement('span');
  back.textContent='‹';next.textContent='›';
  pages.append(back,counter,next);
  function change(delta){
    onExplore();camera.home();page+=delta;select(null);layout();
    if(delta>0?next.disabled:back.disabled)(delta>0?back:next).focus();
  }
  back.onclick=()=>change(-1);next.onclick=()=>change(1);
  function layout(){
    const width=sky.clientWidth,height=sky.clientHeight,center=sun.offsetWidth/2+12;
    if(!width||!height)return;
    const anchor=selected?repos.indexOf(selected):page*size;
    size=Math.min(60,Math.max(1,Math.floor(width*height/14500)));
    page=Math.floor(anchor/size);
    const start=page*size,group=repos.slice(start,start+size);
    pages.hidden=repos.length<=size;
    counter.textContent=(start+1)+'–'+(start+group.length)+' de '+repos.length;
    back.disabled=!page;next.disabled=start+size>=repos.length;
    const nodes=locateStars(group,width,height,seed,center);
    const focused=stars.contains(document.activeElement)?document.activeElement.repo:null;
    hint.hidden=true;stars.replaceChildren();
    for(const node of nodes){
      const {repo,x,y}=node;
      const weight=Math.sqrt(repo.commits/max);
      const el=button(repo.name+', '+amount(repo.commits,'commit'),'star');
      el.repo=repo;node.el=el;
      el.setAttribute('aria-pressed',repo===selected);
      el.style.left='calc(50% + '+x+'px)';
      el.style.top='calc(50% + '+y+'px)';
      el.style.setProperty('--color',repo.color||theme.colors[7]);
      el.style.setProperty('--size',(6+13*weight)+'px');
      el.style.setProperty('--delay',(-weight*3)+'s');
      el.onclick=()=>{onExplore();select(repo===selected?null:repo);hint.hidden=true};
      function inspect(){
        hint.textContent=repo.name+' · '+amount(repo.commits,'commit')+(repo.stars==null?'':' · '+amount(repo.stars,'estrella'));
        hint.hidden=false;
        const rect=el.getBoundingClientRect();
        const margin=hint.offsetWidth/2+8;
        hint.style.left=Math.max(margin,Math.min(width-margin,rect.left+rect.width/2))+'px';
        hint.style.top=Math.max(hint.offsetHeight+8,rect.top-4)+'px';
      }
      el.onpointerenter=e=>{if(e.pointerType!=='touch')inspect()};
      el.onfocus=()=>{if(el.matches(':focus-visible')){onExplore();camera.home();inspect()}};
      el.onpointerleave=el.onblur=()=>hint.hidden=true;
      stars.append(el);
    }
    annotate(nodes,width,height,center);
    if(selected)camera.focusStar(stars.querySelector('[aria-pressed=true]'));
    if(focused)nodes.find(node=>node.repo===focused)?.el.focus({preventScroll:true});
  }
  select(selected);
  const resize=new ResizeObserver(()=>{
    const w=sky.clientWidth,h=sky.clientHeight;
    if(!w||!h)return;
    paintSky(sky,seed,theme,data,sun.offsetWidth/2);
    layout();
  });
  resize.observe(sky);
  return {
    close(){output.querySelector('.close-repo')?.click()},
    get selection(){return selected?.name},
    destroy(){camera.destroy();controller?.abort();resize.disconnect()}
  };
}
