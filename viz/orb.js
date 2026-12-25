const { sin, cos, PI } = Math;
const palette = ['#ff552d','#fe4926','#bc95ff','#ff91bc','#cdff4d','#8165ff','#fcf0ce','#ff812d'];
const glyphs = ['{}','✳','</>','●','↗','+','#','⌘','_','*','◆','01','⎇','≡','@','>_'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function tile(ctx, a, b, c, d, seed, style, shade) {
  const n=Math.abs(Math.floor(sin(seed*473.1)*100000));
  const color=palette[n%palette.length];
  ctx.beginPath();
  for (const p of [a,b,c,d]) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fillStyle=style===2 ? ['#100f14','#462574','#7e54cb','#b891ff'][n%4] : color;
  ctx.fill();
  ctx.strokeStyle='#0f0d13';ctx.lineWidth=1.4;ctx.stroke();
  if (style!==2 && n%5!==0) {
    ctx.save();
    ctx.clip();
    // Project the glyph along the two local tangents of the curved strip.
    ctx.transform((b[0]-a[0]+c[0]-d[0])/200,(b[1]-a[1]+c[1]-d[1])/200,
      (d[0]-a[0]+c[0]-b[0])/200,(d[1]-a[1]+c[1]-b[1])/200,
      (a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4);
    ctx.fillStyle='#171317';
    if(n%6===1){
      for(let i=-7;i<=7;i++)ctx.fillRect(-70,i*10,140,4);
    }else if(n%6===2){
      for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if((i+j)%2)ctx.fillRect(i*20-10,j*20-10,20.2,20.2);
    }else{
      const mark=glyphs[Math.floor(n/7)%glyphs.length];
      ctx.font='bold '+(mark.length>1?43:78)+'px monospace';
      ctx.fillText(mark,0,3,95);
    }
    ctx.restore();
  }
  ctx.fillStyle='rgba(0,0,0,'+shade+')';ctx.fill();
}

function ribbon(ctx,w,h,t,side,style,beat) {
  const phase=side*2.75+.38*sin(t*.54);
  const cols=style===2?9:5;
  const rows=Math.round(h/(.046*w))+4;
  const offset=t*(side?1.15:-1.06);
  let prev;
  for(let j=-4;j<=rows+4;j++){
    const f=(j+offset-Math.floor(offset))/rows;
    const turn=7.6*f+phase+.45*cos(t*.47);
    const x=.067+.1*sin(6*f+phase-.95)+.026*sin(10*f+t*.55);
    const depth=.94+.19*sin(turn*1.6);
    const row=[];
    for(let i=0;i<=cols;i++){
      const u=i/cols*2-1;
      const z=1/(1-.19*sin(turn)*u);
      const width=.115*depth*z*(1+beat*.05);
      row.push([(x+width*cos(turn)*u)*w,
        h*f+w*width*u*(.42+.28*cos(5*f+phase))]);
      if(!i||!prev)continue;
      tile(ctx,prev[i-1],prev[i],row[i],row[i-1],(j-Math.floor(offset))*17+i+side*47,style,
        .06+.48*(1-Math.abs(cos(turn)))**2+.09*sin(turn)*u);
    }
    prev=row;
  }
}

function edges(ctx,w,h,t,style,beat) {
  ctx.save();
  if(w/h<1.07){
    ctx.translate(w,0);ctx.rotate(PI/2);
    [w,h]=[h,w];
    ctx.translate(-w*.09,0);w*=1.18;
  }
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let side=0;side<2;side++){
    ctx.save();
    if(side){ctx.translate(w,0);ctx.scale(-1,1)}
    if(style===1){
      for(let i=0;i<92;i++){
        const f=i/92;
        ctx.beginPath();
        for(let j=0;j<=100;j++){
          const y=j/100;
          const x=.045+.15*f+.072*sin(y*7+t+f*4+side)+.037*sin(y*12-t+f*3);
          ctx.lineTo(x*w*(1+.05*beat),y*h);
        }
        ctx.strokeStyle=palette[Math.floor(f*6)];ctx.lineWidth=1.5;ctx.stroke();
      }
    }else ribbon(ctx,w,h,t,side,style,beat);
    ctx.restore();
  }
  ctx.restore();
}

function field(ctx,w,h,t,index,beat,color) {
  const size=Math.hypot(w,h);
  ctx.save();ctx.translate(w/2,h/2);
  if(index===-2 || index===0){
    // A tunnel of blocks turning into the first commit counter.
    for(let i=0;i<260;i++){
      const p=(i*.618+t*(index===-2?1.3:.23))%1,a=i*13.6+t*.065;
      const r=.115+.54*p*p;
      ctx.save();ctx.rotate(a);ctx.fillStyle=palette[i%8];ctx.globalAlpha=Math.min(1,p*1.25);
      ctx.fillRect(size*r,0,size*.13*p*(.7+beat*.6),2+i%7);ctx.restore();
    }
  }else if(index===1 || index===6){
    ctx.scale(w,h);
    for(let i=0;i<58;i++){
      const f=i/58;
      ctx.beginPath();
      for(let j=0;j<=180;j++){
        const a=PI*j/90;
        const r=.23+.54*f+.06*sin(5*a+t+f*5)+.036*cos(3*a-t*2)+beat*.015;
        ctx.lineTo(r*cos(a),r*sin(a));
      }
      ctx.globalAlpha=.07+f*.85;
      ctx.strokeStyle=index===1?color:palette[Math.floor(f*7)];ctx.lineWidth=.0016+f*.002;ctx.stroke();
    }
  }else if(index===2 || index===5){
    for(let i=0;i<360;i++){
      const y=(i*.381%1-.5)*h;
      const x=((i*.7121+t*(.07+i%4*.02))%1-.5)*w;
      ctx.fillStyle=i%4?color:'#fff';ctx.globalAlpha=(x*x/w/w+y*y/h/h)**2*2;
      if(index===2)ctx.fillRect(x,y,6+i%13,6+i%13);
      else ctx.fillRect(x,y,8+i%93,2+i%6);
    }
    if(index===5){
      ctx.globalAlpha=.55;ctx.fillStyle=color;
      ctx.fillRect(w*(.46*sin(t*.75)),-h/2,1,h);
    }
  }else{
    for(let i=0;i<460;i++){
      ctx.fillStyle=i%4?color:'#fff';ctx.globalAlpha=.38+.28*sin(i+t);
      ctx.fillRect((i*.75621%1-.5)*w,(i*.33375%1-.5)*h,1+i%2,1+i%2);
    }
    if(index===3){
      for(let i=0;i<70;i++){
        ctx.beginPath();
        for(let j=-70;j<=70;j++){
          const x=j/140;
          ctx.lineTo(w*x,h*(.5-i*.002+.11*sin(x*8+t+i*.023)+.055*sin(x*15-t+i*.08)));
        }
        ctx.strokeStyle=i%3?color:'#8c73fc';ctx.globalAlpha=.48;ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function visualizer(audio){
  const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
  let index=-1, last=0, frame, t=0, frozen=false, pointer=0, drift=0;
  const bpm=[120,100,120,80,160,120,100,120];
  const colors=['#ff633f','#caff50','#c6a7ff','#65e5fc','#ffb75c','#ff4861','#ff99ba','#79f6db'];
  function draw(now=performance.now()){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,1.75);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    const motion=!reduced.matches&&!frozen;
    if(motion){
      t+=Math.min(.075,(now-last)/1000);
      drift+=(pointer-drift)*.05;
    }
    last=now;
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    const beat=motion&&!audio.paused?Math.exp(-5*(audio.currentTime*(bpm[index]||120)/60%1)):0;
    if(index===-1||index===4){
      const cycle=t/7;
      const style=index===4?0:Math.floor(cycle)%3;
      const edgeTime=t+drift;
      edges(ctx,w,h,edgeTime,style,beat);
      const cut=cycle%1;
      if(index===-1 && cut>.87){
        ctx.save();ctx.beginPath();ctx.rect(0,0,w*(cut-.87)/.13,h);ctx.clip();ctx.clearRect(0,0,w,h);
        edges(ctx,w,h,edgeTime,(style+1)%3,beat);
        ctx.fillStyle='#ff572e';ctx.fillRect(w*(cut-.87)/.13-4,0,4,h);ctx.restore();
      }
    }else field(ctx,w,h,t,index,beat,colors[index]);
    if(motion)frame=requestAnimationFrame(draw);
  }
  document.addEventListener('pointermove',e=>pointer=e.clientX/innerWidth-.5);
  for(const [target,event] of [[document,'visibilitychange'],[window,'resize'],[reduced,'change']])target.addEventListener(event,()=>draw());
  document.fonts.ready.then(()=>draw());
  return (next,paused=false)=>{
    if(next!==index)t=0;
    index=next;frozen=paused;
    document.body.style.setProperty('--accent',colors[index]||'#ff592f');
    draw();
  };
}

export function poster(ctx){
  ctx.fillStyle='#0c0c0e';ctx.fillRect(0,0,1080,1350);
  ctx.save();ctx.beginPath();ctx.rect(0,0,1080,1350);ctx.clip();
  ctx.translate(1080,0);ctx.rotate(PI/2);edges(ctx,1350,1080,1,0,0);
  ctx.restore();
}
