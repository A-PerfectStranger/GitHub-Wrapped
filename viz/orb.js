const tau = Math.PI * 2, { sin, cos, sqrt } = Math;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const names = ['Ondas', 'Plasma', 'Estelas', 'Relieve', 'Eclipse'];
function disc(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.fillStyle = fill; ctx.fill();
}
function palette(gradient, colors) {
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}
function waves(ctx, t, mode, mini) {
  const relief = mode === 3;
  ctx.rotate(relief ? 0 : -.38);
  const colors = relief ? ['#92959e','#fff','#989da8'] : ['#7affdf','#34f7fd','#4272ff','#9b5cff','#fc8bff','#ffc2d3'];
  const ink = palette(ctx.createLinearGradient(-.94,-.4,.93,.44), colors);
  const rows = mini ? 20 : relief ? 38 : 126;
  ctx.strokeStyle = ink;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < rows; i++) {
    const a = i / rows * Math.PI, y = -cos(a), span = sin(a);
    const phase = 6*y + .68*t;
    ctx.beginPath();
    for (let k = 0; k <= 160; k++) {
      const u = k / 80 - 1, x = span*u, z = span*sqrt(1-u*u);
      const ridge = sin(x*4 + phase*.65 + .65*sin(4*x-t*.6)) + .38*sin(6*x - phase + t) + .14*cos(11*x+phase);
      const h = y + z * (relief ? .11*ridge+.019*sin(25*x+phase) : .204*ridge + .055*sin(3*phase+4*x));
      ctx.lineTo(x, h);
    }
    ctx.lineWidth = mini ? .035 : relief ? .006 : .0038 + .0024*(1+sin(phase*2));
    ctx.globalAlpha = mini ? 1 : .71 + .25*cos(phase*2);
    ctx.stroke();
  }
}
function plasma(ctx,t) {
  ctx.globalCompositeOperation = 'lighter';
  for (let i=0; i<120; i++) {
    const f = i/120;
    ctx.beginPath();
    for (let k=0; k<=240; k++) {
      const a = tau*k/240, r = .4 + .38*f + .13*sin(3*a+t+2*f) + .09*sin(2*a-t) + .05*sin(5*a+2*t);
      ctx.lineTo(r*cos(a),r*sin(a));
    }
    ctx.strokeStyle = f < .65 ? '#1746ff' : '#ff71fc';
    ctx.globalAlpha = .03+.23*f**10; ctx.lineWidth = .018;ctx.stroke();
  }
}
function trails(ctx, t) {
  for(let i=0;i<78;i++) {
    const x = (i*1.771 + t*(.28+.15*cos(i)))%3-1.6, y = sin(i*75);
    ctx.fillStyle = palette(ctx.createLinearGradient(x-.5,y,x+.16,y),['#48dbff00','#a2fcff','#ffce6a','#ff3259']);
    ctx.fillRect(x-.5,y,.66,.009);
  }
}
function eclipse(ctx,t) {
  ctx.rotate(-.15);
  for(let j=0;j<120;j++){
    ctx.strokeStyle = j%3 ? '#f88a4340' : '#bfefff66';
    ctx.lineWidth = .008;ctx.beginPath();
    for(let k=0;k<=200;k++){
      const x=k/100-1;
      ctx.lineTo(x,(j/120-.5)*.15+.38*Math.exp(-((x*3)**2))*sin(j*.38+t)+.03*sin(x*16+t+j));
    }
    ctx.stroke();
  }
  disc(ctx,0,0,.54,palette(ctx.createRadialGradient(0,0,.34,0,0,.54),['#000','#ffd999','#fb792c66','#6746fe00']));
  disc(ctx,0,0,.35,'black');
}
export function sphere(ctx,x,y,r,t,mode,mini=false) {
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  disc(ctx,0,0,1,'#090a17');ctx.clip();
  [waves,plasma,trails,waves,eclipse][mode](ctx,t,mode,mini);
  ctx.restore();
}
function satellite(ctx,x,y,r,color) {
  const g = ctx.createRadialGradient(x-r*.48,y-r*.55,0,x-r*.24,y-r*.28,r*1.3);
  disc(ctx,x,y,r,palette(g,['#ffffff',color,color,'#211a40','#080714']));
}
function sky(ctx,w,h,r,t,mode) {
  ctx.save();ctx.translate(w/2,h/2);
  for(let i=1;i<=230;i++) {
    const x=sin(i*824)*w*.49*cos(i*463), y=cos(i*793)*h*.43;
    disc(ctx,x,y,i%13===0?1.25:.65,'rgba(204,218,255,'+(.46+.31*sin(i+t))+')');
  }
  for(const [x,y,s] of [[-1.18,-.76,8],[.97,.69,10],[1.35,-.83,4],[-1.45,.36,5],[-.98,1,4]]){
    ctx.save();ctx.translate(x*r,y*r);ctx.scale(s,s);ctx.beginPath();
    ctx.moveTo(0,-1.3);for(let i=0;i<4;i++){ctx.quadraticCurveTo(.07,-.08,1.3,0);ctx.rotate(Math.PI/2)}
    ctx.fillStyle='#f1faff';ctx.fill();ctx.restore();
  }
  ctx.scale(r,r);
  function orbit(front) {
    ctx.save();ctx.rotate(-.41);
    for (const [size,ry,offset] of [[1.54,.44,0],[1.34,.63,.12]]) {
      ctx.rotate(offset);ctx.beginPath();
      ctx.ellipse(0,0,size,ry,0,front?0:Math.PI,front?Math.PI:tau);
      ctx.strokeStyle=front?'#c8dcff91':'#95a1cc69';ctx.lineWidth=.0035;ctx.stroke();
    }
    ctx.restore();
  }
  orbit(false);
  sphere(ctx,0,0,1,t,mode);
  orbit(true);
  ctx.rotate(-.41);
  for(const [phase,s,c] of [[2.92,.075,'#6bffef'],[.42,.045,'#ffa885'],[5.91,.108,'#c198ff']]){
    const a=phase+.15*sin(t*.55+phase);satellite(ctx,1.54*cos(a),.44*sin(a),s,c);
  }
  ctx.restore();
}
export function visualizer(audio) {
  const cover=document.querySelector('#orb'), summary=document.querySelector('#soundscape');
  const buttons=[...document.querySelectorAll('#effects button')];
  const thumbs=buttons.slice(1,-1);
  let mode=0, active=cover, time=0, last=0, frame, analyser, samples, pointer=0;
  audio.addEventListener('play',()=>{
    if (!window.AudioContext || analyser) return;
    const context=new AudioContext();
    analyser=context.createAnalyser();analyser.fftSize=256;
    samples=new Uint8Array(analyser.frequencyBinCount);
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
    audio.addEventListener('play',()=>context.resume());
  });
  const ambience=document.querySelector('#ambience');
  let slide=-1;
  function draw(now=0) {
    cancelAnimationFrame(frame);
    if (!active || document.hidden) return;
    if(now && now-last<32){frame=requestAnimationFrame(draw);return}
    time+=Math.min(.08,(now-last)/1000);last=now;
    const w=active.clientWidth,h=active.clientHeight,scale=Math.min(devicePixelRatio,2);
    if(!w || !h) return;
    if(active.width!==Math.round(w*scale)||active.height!==Math.round(h*scale)){
      active.width=Math.round(w*scale);active.height=Math.round(h*scale);
    }
    const ctx=active.getContext('2d');
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    let beat=0;
    if(analyser && !audio.paused && !reduced.matches){analyser.getByteFrequencyData(samples);beat=samples[2]/255}
    const radius=Math.min(w*.313,h*(active===cover?.316:.477))*(1+.035*beat);
    if(active===ambience){
      ctx.save();ctx.translate(w/2,h/2);ctx.scale(w*.52,h*.55);
      ctx.globalAlpha=.29;
      if(slide===1) {
        ctx.strokeStyle='#9685ff';ctx.lineWidth=.0018;
        for(let i=-18;i<=18;i++){
          ctx.beginPath();
          for(let k=-100;k<=100;k++){
            const x=k/100;
            ctx.lineTo(x,i/23+.085*sin(x*8+i*.26+time)+.045*sin(x*14-time+i*.2));
          }
          ctx.stroke();
        }
      } else trails(ctx,time);
      ctx.restore();
    }
    else if(active===cover)sky(ctx,w,h,radius,time+pointer,mode);
    else sphere(ctx,w/2,h/2,radius,time,mode);
    if(!reduced.matches)frame=requestAnimationFrame(draw);
  }
  function choose(index){
    mode=(index+names.length)%names.length;
    thumbs.forEach((btn,i)=>btn.setAttribute('aria-pressed',mode===i));
    draw();
  }
  thumbs.forEach((button,i)=>{
    const thumb=button.firstElementChild;
    thumb.width=thumb.height=92;
    sphere(thumb.getContext('2d'),46,46,46,1,i,true);
    button.title=names[i];button.onclick=()=>choose(i);
  });
  buttons[0].onclick=()=>choose(mode-1);buttons.at(-1).onclick=()=>choose(mode+1);
  cover.parentElement.onpointermove=e=>{if(!reduced.matches)pointer=e.clientX/innerWidth*.9};
  const resize=new ResizeObserver(()=>draw());resize.observe(cover);resize.observe(summary);
  reduced.addEventListener('change',()=>draw());document.addEventListener('visibilitychange',()=>draw());
  return chapter=>{slide=chapter;active=chapter<0?cover:chapter===0?summary:chapter===3?null:ambience;draw()};
}
