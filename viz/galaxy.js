const tau = 2 * Math.PI;
export function renderGalaxy(container, repos, avatar, sampled) {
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
  repos.forEach(({name},i)=>select.add(new Option(name,i)));
  function selectRepo(index) {
    select.selectedIndex=index;
    const repo=repos[index];
    output.textContent=repo.commits+(repo.commits===1?' commit':' commits')+(sampled?' en la muestra':'')+' · '+repo.language+
      (repo.stars==null?'':' · '+repo.stars+(repo.stars===1?' estrella · ':' estrellas · ')+repo.forks+(repo.forks===1?' fork':' forks'));
  }
  selectRepo(0);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=surface.getContext('2d');
  const sorted=repos.map((repo,i)=>({i,repo})).sort((a,b)=>(Date.parse(b.repo.lastPushed)||0)-(Date.parse(a.repo.lastPushed)||0));
  const max=Math.max(1,...repos.map(r=>r.commits));
  let width,height,nodes=[],frame,phase=0,last=0,running=false;
  function setup() {
    width=surface.clientWidth;height=surface.clientHeight;
    const scale=Math.min(devicePixelRatio,2);
    surface.width=width*scale;surface.height=height*scale;ctx.scale(scale,scale);
    const reach=Math.min(width*.44,height*1.38);
    const size=Math.min(width/25,22,height*.075);
    const limit=height*.5-size-9;
    const base=Math.min(sun.offsetWidth/2+size+12,limit);
    nodes=sorted.map(({i,repo},j)=>{
      const f=sorted.length===1?.6:j/(sorted.length-1);
      return {i,repo,a:base+(reach-base)*f,b:base+(limit-base)*f,
        radius:4+size*Math.sqrt(repo.commits/max),angle:j*2.4+.32,speed:.42-.32*f};
    });
    draw();
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    for(let i=1;i<230;i++){
      ctx.fillStyle=i%5?'#60678988':'#c0e9ff';
      ctx.fillRect((i*.61803%1)*width,(i*.41327%1)*height,1.4,1.4);
    }
    ctx.save();ctx.translate(width/2,height/2);
    const corona=ctx.createRadialGradient(0,0,0,0,0,height*.48);
    corona.addColorStop(0,'#6ffff746');corona.addColorStop(.4,'#5762ee22');corona.addColorStop(1,'#291a7600');
    ctx.fillStyle=corona;ctx.fillRect(-height/2,-height/2,height,height);
    for(const n of nodes) {
      const angle=n.angle+phase*n.speed;
      n.x=Math.cos(angle)*n.a;n.y=Math.sin(angle)*n.b;
      ctx.beginPath();ctx.ellipse(0,0,n.a,n.b,0,0,tau);
      ctx.strokeStyle=n.i===select.selectedIndex?'#99fbea88':nodes.length>20?'#9ea7ee22':'#9ea7ee55';ctx.stroke();
    }
    for (const {i,x,y,radius:r,repo} of nodes) {
      if(i%3===0){
        ctx.beginPath();ctx.ellipse(x,y,1.58*r,.35*r,-.46,Math.PI,tau);
        ctx.lineWidth=2;ctx.strokeStyle=repo.color;ctx.stroke();
      }
      const shade=ctx.createRadialGradient(x-r*.4,y-r*.48,0,x,y,r);
      shade.addColorStop(0,'#fff');shade.addColorStop(.46,repo.color);shade.addColorStop(1,'#17132c');
      ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=shade;ctx.fill();
      if(i%3===0){
        ctx.beginPath();ctx.ellipse(x,y,1.58*r,.35*r,-.46,0,Math.PI);
        ctx.strokeStyle='#fff9';ctx.stroke();ctx.lineWidth=1;
      }
      if(i===select.selectedIndex){
        ctx.beginPath();ctx.arc(x,y,r+4,0,tau);ctx.strokeStyle='white';ctx.stroke();
      }
    }
    ctx.restore();
  }
  function animate(now) {
    phase+=Math.min(.05,(now-last)/1000);last=now;draw();
    frame=requestAnimationFrame(animate);
  }
  function motion(play=running) {
    running=play;cancelAnimationFrame(frame);
    if(running&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate);
    else draw();
  }
  function hit(e){
    const node=nodes.findLast(n=>Math.hypot(e.offsetX-width/2-n.x,e.offsetY-height/2-n.y)<n.radius+7);
    surface.style.cursor=node?'pointer':'';
    if(node){selectRepo(node.i);draw()}
  }
  surface.onpointermove=surface.onclick=hit;
  select.onchange=()=>{selectRepo(select.selectedIndex);draw()};
  const resize=new ResizeObserver(setup);resize.observe(surface);
  const refresh=()=>motion();
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  setup();motion(true);
  return {
    motion,
    destroy(){
      cancelAnimationFrame(frame);
      resize.disconnect();
      reduced.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
    }
  };
}
