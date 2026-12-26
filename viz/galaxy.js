import { countLines } from './lines.js';
import { amount } from './story.js';
// Light arrives from the right in the texture, then turns towards the avatar.
function texture(color,index){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(128,128);
  const rgb=color.slice(1).match(/../g).map(value=>parseInt(value,16));
  for(let i=0;i<128*128;i++){
    const x=(i%128-63.5)/64,y=(Math.floor(i/128)-63.5)/64;
    const z2=1-x*x-y*y;
    if(z2<0)continue;
    const z=Math.sqrt(z2),lat=y+.13*Math.sin(x*4+index)*z+.27*x;
    const band=.82+.09*Math.sin(lat*32+index)+.075*Math.cos(lat*71)+.06*Math.sin(x*57+y*82);
    const day=Math.max(0,.82*x+.59*z);
    const limb=(1-z)**3;
    for(let c=0;c<3;c++){
      const shade=[11,10,32][c];
      pixels.data[i*4+c]=shade+rgb[c]*band*(day+.09)+limb*(120+80*x)+68*day**4;
    }
    pixels.data[i*4+3]=Math.min(255,255*z*10);
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}
// Blend adjacent precomputed spheres instead of tinting every pixel per frame.
const colors=['#ff7652','#ffd45b','#8bed63','#50ffca','#54bbff','#817bff','#cf82ff','#ff65ac'];
const sprites=[];
function sprite(i){return sprites[i]??=texture(colors[i],i)}
const tau = 2 * Math.PI;
export function renderGalaxy(container, repos, avatar, sampled, turn=0, selection, onExplore=()=>{}) {
  const space=document.createElement('div'), surface=document.createElement('canvas');
  const sun=avatar.cloneNode(true);
  sun.removeAttribute('id');sun.className='sun';
  space.className='space';space.append(surface,sun);
  const select=document.createElement('select'), output=document.createElement('output');
  select.setAttribute('aria-label','Explorar repositorios');
  container.replaceChildren(space,select,output);
  if(!repos.length){
    select.hidden=true;output.textContent='No hay repositorios con commits en este periodo.';
    return;
  }
  const options=document.createDocumentFragment();
  options.append(new Option('Elige un repositorio',''));
  repos.forEach(({name},i)=>options.append(new Option(name,i)));
  select.append(options);
  const tooltip=document.createElement('span');
  tooltip.className='planet-label';
  tooltip.hidden=true;
  space.append(tooltip);
  let group=-1,sorted,controller,selected=-1,pointer,hovered;
  function selectRepo(index) {
    controller?.abort();
    selected=index;
    select.selectedIndex=index+1;
    const repo=repos[index];
    select.title=repo?.name??'Elige un repositorio';
    // Draw at most 60 planets at once, with every repository available in the selector.
    const start=index<0?0:Math.floor(index/60)*60;
    if(start!==group){
      group=start;
      sorted=repos.slice(start,start+60).map((repo,i)=>({i:i+start,repo}))
        .sort((a,b)=>(Date.parse(b.repo.lastPushed)||0)-(Date.parse(a.repo.lastPushed)||0));
      setup();
    }
    if(!repo){output.replaceChildren();return}
    const info=document.createElement('span'), lines=document.createElement('strong');
    info.textContent=[amount(repo.commits,'commit')+(sampled?(repo.commits===1?' analizado':' analizados'):''),
      repo.language==='Sin datos'?'':repo.language, repo.stars==null?'':amount(repo.stars,'estrella'),
      repo.forks==null?'':amount(repo.forks,'fork')].filter(Boolean).join(' · ');
    output.replaceChildren(info,lines);
    controller=new AbortController();
    countLines(repo,controller.signal,({additions,deletions,count,done,limited})=>{
      const total=amount(additions+deletions,'línea')+' (+'+additions.toLocaleString('es-ES')+' / −'+deletions.toLocaleString('es-ES')+')';
      const state=done?(limited?'Cuota limitada':'Parcial'):'Calculando';
      lines.textContent=count===repo.commits?total:
        (count?total+' · ':'')+state+' · '+count+' de '+repo.commits;
    });
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=surface.getContext('2d');
  const max=repos.reduce((m,r)=>Math.max(m,r.commits),1);
  let width,height,nodes=[],frame,phase=turn%17,last=0,sky,tilt,sunRadius;
  function setup() {
    width=surface.clientWidth;height=surface.clientHeight;
    if(!width||!height)return;
    const scale=Math.min(devicePixelRatio,2);
    surface.width=width*scale;surface.height=height*scale;ctx.scale(scale,scale);
    const reach=Math.min(width*.424,height*1.52);
    const size=Math.min(width*.04,34,height*.08);
    const limit=height*.5-size-10;
    sunRadius=sun.offsetWidth/2;
    const base=Math.min(sunRadius+size+16,limit);
    tilt=(width>height*1.4?.115:.24)*(turn%2?1:-1);
    const maxB=Math.sqrt(Math.max(base**2,limit**2-(reach*Math.sin(tilt))**2));
    nodes=sorted.map(({i,repo},j)=>{
      const f=sorted.length===1?.64:j/(sorted.length-1);
      const start=Math.min(reach,base*(width>height*1.4?1.86:1.16));
      return {i,repo,a:start+(reach-start)*f,b:base+(maxB-base)*f,
        radius:5+size*Math.sqrt(repo.commits/max),angle:j*2.4+.4,speed:.53-.38*f};
    });
    // Render distant dust once, leaving the nearby asteroid belt in motion.
    sky=document.createElement('canvas');sky.width=surface.width;sky.height=surface.height;
    const bg=sky.getContext('2d');
    bg.scale(scale,scale);bg.translate(width/2,height/2);
    bg.rotate(tilt);bg.scale(width/height,1);
    const cloud=bg.createRadialGradient(0,0,0,0,0,height*.49);
    cloud.addColorStop(0,'#ffa04677');cloud.addColorStop(.27,'#b34caf47');
    cloud.addColorStop(.68,'#3938bb40');cloud.addColorStop(1,'#21175500');
    bg.fillStyle=cloud;bg.fillRect(-height/2,-height/2,height,height);
    for(let i=0;i<4700;i++){
      const t=i*8.13,r=height*.49*(i*.38277%1);
      const a=t*.2+r/height*15;
      const y=r*Math.sin(a)*(.47+.32*Math.cos(t));
      bg.fillStyle=i%6?'#c8b5ff60':'#ffdeaec2';
      bg.fillRect(r*Math.cos(a),y, .55, .6+i%3*.3);
    }
    bg.setTransform(scale,0,0,scale,scale*width/2,scale*height/2);
    bg.strokeStyle=nodes.length>20?'#c6dfff1a':'#c6dfff46';
    for(const n of nodes){
      bg.beginPath();bg.ellipse(0,0,n.a,n.b,tilt,0,tau);bg.stroke();
    }
    draw();
  }
  function draw(){
    if(!sky)return;
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(sky,0,0,width,height);
    ctx.save();ctx.translate(width/2,height/2);

    for(let j=0;j<48;j++){
      ctx.beginPath();ctx.strokeStyle=j%4?'#ffbf5988':'#fff4b6';ctx.lineWidth=1.5;
      const a=j*tau/48+phase*.22;
      ctx.arc(0,0,sunRadius+5+4*Math.sin(j*4+phase*3),a,a+.095);ctx.stroke();
    }

    for(const n of nodes){
      const angle=n.angle+phase*n.speed;
      const x=Math.cos(angle)*n.a,y=Math.sin(angle)*n.b;
      n.x=x*Math.cos(tilt)-y*Math.sin(tilt);n.y=x*Math.sin(tilt)+y*Math.cos(tilt);
      n.depth=Math.sin(angle);
      const hue=(n.i*3.05+phase*(.52+n.speed))%colors.length;
      n.color=Math.floor(hue);n.blend=hue-n.color;
      if(n.i===selected){
        ctx.beginPath();ctx.ellipse(0,0,n.a,n.b,tilt,0,tau);
        ctx.strokeStyle='#ffeca4a8';ctx.lineWidth=.9;ctx.stroke();
      }
      ctx.beginPath();ctx.ellipse(0,0,n.a,n.b,tilt,angle-.33,angle);
      ctx.strokeStyle=colors[n.color];ctx.lineWidth=1.7;ctx.stroke();
    }
    const belt=nodes.find(n=>n.i===sorted[Math.floor(nodes.length*.6)].i);
    ctx.save();ctx.rotate(tilt);
    for(let j=0;j<450;j++){
      const a=phase*.12+j*2.14,k=.96+.08*Math.sin(j*59);
      ctx.fillStyle=j%4?'#f4bde855':'#82ecff99';
      ctx.fillRect(belt.a*k*Math.cos(a),belt.b*k*Math.sin(a),1.3,1.3);
    }
    ctx.restore();
    nodes.sort((a,b)=>a.depth-b.depth);
    for(const n of nodes){
      const {i,x,y,radius}=n;
      const r=radius*(1+.16*n.depth);
      ctx.save();ctx.translate(x,y);
      const ring=(start,end)=>{
        for(const f of [1.27,1.39,1.53,1.6]){
          ctx.beginPath();ctx.ellipse(0,0,r*f,r*f*.225,-.38,start,end);
          ctx.lineWidth=r*.065;ctx.strokeStyle=f===1.39?'#fff9':colors[n.color]+'be';ctx.stroke();
        }
      };
      if(i%3===0)ring(Math.PI,tau);
      ctx.save();ctx.rotate(Math.atan2(-y,-x));ctx.drawImage(sprite(n.color),-r,-r,2*r,2*r);
      ctx.globalAlpha=n.blend;
      ctx.drawImage(sprite((n.color+1)%colors.length),-r,-r,2*r,2*r);ctx.restore();
      if(i%3===0)ring(0,Math.PI);
      if(i===selected){
        ctx.beginPath();ctx.lineWidth=1.5;ctx.strokeStyle='#fff';
        for(let j=0;j<4;j++){
          const a=j*tau/4+phase*.7;ctx.moveTo((r+6)*Math.cos(a),(r+6)*Math.sin(a));
          ctx.arc(0,0,r+6,a,a+.55);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    if(pointer)inspect();
  }
  function animate(now) {
    if(now-last>=32){phase+=Math.min(.08,(now-last)/1000);last=now;draw()}
    frame=requestAnimationFrame(animate);
  }
  function motion(){
    cancelAnimationFrame(frame);
    if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate);
    else draw();
  }
  function hit({x,y}){
    return nodes.findLast(n=>Math.hypot(x-width/2-n.x,y-height/2-n.y)<n.radius*(1+.16*n.depth)+7);
  }
  function inspect(){
    const node=pointer&&hit(pointer);
    if(hovered===node)return;
    hovered=node;
    surface.style.cursor=node?'pointer':'';
    tooltip.hidden=!node;
    if(!node)return;
    tooltip.textContent=node.repo.name;
    const margin=tooltip.offsetWidth/2+4;
    tooltip.style.left=Math.max(margin,Math.min(width-margin,pointer.x))+'px';
    tooltip.style.top=Math.max(0,pointer.y-tooltip.offsetHeight-18)+'px';
  }
  surface.onpointermove=e=>{
    if(e.pointerType==='touch')return;
    pointer={x:e.offsetX,y:e.offsetY};inspect();
  };
  surface.onpointerleave=()=>{pointer=null;inspect()};
  surface.onclick=e=>{
    const node=hit({x:e.offsetX,y:e.offsetY});
    if(node){onExplore();selectRepo(node.i);draw()}
  };
  select.onchange=()=>{onExplore();selectRepo(select.selectedIndex-1);draw()};
  const resize=new ResizeObserver(()=>{
    if(width!==surface.clientWidth||height!==surface.clientHeight)setup();
  });resize.observe(surface);
  const refresh=motion;
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  const previous=repos.findIndex(repo=>repo.name===selection);
  selectRepo(previous);
  motion();
  return {
    get selection(){return repos[selected]?.name},
    destroy(){
      cancelAnimationFrame(frame);
      controller?.abort();
      resize.disconnect();
      reduced.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
    }
  };
}
