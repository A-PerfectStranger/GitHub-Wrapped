import {accent} from './remix.js';
import {score} from './story.js';
const { sin, cos, PI } = Math;
const original = ['#ff552d','#fe4926','#bc95ff','#ff91bc','#cdff4d','#8165ff','#fcf0ce','#ff812d'];
let palette=original;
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
      for(let i=0;i<62;i++){
        const f=i/62;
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
      for(let j=0;j<=120;j++){
        const a=PI*j/60;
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

const constellations={
  orion:[[-.24,.075],[0,0],[.23,-.09]],
  dipper:[[-.44,-.08],[-.27,-.06],[-.16,.02],[0,.04],[.08,.19],[.34,.16],[.4,-.05],[0,.04]],
  cross:[[.02,-.12],[-.14,0],[-.02,.2],[.15,.01],[.02,-.12]],
  triangle:[[-.3,-.09],[.08,.16],[.28,-.12],[-.3,-.09]]
};

function dial(ctx,w,h,t,motif){
  const r=Math.min(w,h)*.46;
  ctx.translate(w/2,h*.52);ctx.rotate(t*(motif==='clock'?.1:.5));
  ctx.strokeStyle=palette[3];
  if(motif==='clock'){
    for(let i=0;i<60;i++){
      ctx.rotate(PI/30);ctx.lineWidth=i%5?1:3;
      ctx.beginPath();ctx.moveTo(0,r);ctx.lineTo(0,r*(i%5?.97:.88));ctx.stroke();
    }
  }else{
    for(let i=0;i<80;i++){
      ctx.globalAlpha=.12+.1*sin(i*.18);
      ctx.beginPath();ctx.arc(0,0,r-i*r*.008,0,PI*2);ctx.stroke();
    }
    ctx.globalAlpha=.7;ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(0,0,r,0,PI*.4);ctx.stroke();
  }
}

function margins(ctx,w,h,t,motif){
  for(let side=0;side<2;side++){
    if(side){ctx.translate(w,h);ctx.rotate(PI)}
    const size=Math.min(w*.12,h*.14);
    ctx.translate(w*.04,-size*(t%1));
    ctx.strokeStyle=ctx.fillStyle=palette[1];
    if(motif==='film'){
      for(let j=0;j<h/size+2;j++){
        ctx.strokeRect(0,j*size,size,size*.94);
        for(let i=0;i<6;i++)ctx.fillRect(-size*.19,(j+i/6)*size,size*.1,size*.1);
      }
    }else{
      for(let i=0;i<12;i++){
        ctx.globalAlpha=.3+.3*cos(i-t);
        ctx.beginPath();ctx.moveTo(size*i*.08,-size);
        if(motif==='track')ctx.quadraticCurveTo(size*i*.08,h*.85,w*.5,h*1.05+size*i*.08);
        else ctx.lineTo(size*.02*i,h*.9+size*.05*i);
        ctx.stroke();
      }
    }
    ctx.translate(-w*.04,size*(t%1));
  }
}

function playBorder(ctx,w,h,t,motif){
  const size=Math.min(w/8,h*.072);
  for(let side=0;side<2;side++){
    if(side){ctx.translate(w,h);ctx.rotate(PI)}
    if(motif==='guitar'){
      for(let i=0;i<6;i++){
        const y=h*.08+i*size*.24;
        ctx.lineWidth=1+i*.35;ctx.strokeStyle=palette[i];
        ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(w*.5,y+size*.4*sin(t*5+i),w,y);ctx.stroke();
      }
    }else for(let i=0;i<w/size+2;i++){
      const x=(i-t%2)*size;
      ctx.fillStyle=palette[i%2];ctx.globalAlpha=.35+.28*cos(t+i*.3);
      if(motif==='chess')ctx.fillRect(x,h*.05+(i%2)*size,size,size);
      else{
        ctx.save();ctx.translate(x,h*.04);ctx.rotate(.22*sin(t+i));
        ctx.beginPath();ctx.roundRect(0,0,size*.92,size*1.4,4);ctx.fill();ctx.restore();
      }
    }
  }
}

function world(ctx,w,h,t,motif,beat) {
  const s=Math.min(w,h);
  ctx.save();
  if(motif in constellations){
    const path=constellations[motif];
    ctx.translate(w/2,h*.72);
    ctx.scale(s*.52,s*.52);
    ctx.lineWidth=.002;ctx.strokeStyle=palette[2];ctx.beginPath();
    for(const [x,y] of path)ctx.lineTo(x,y);
    ctx.stroke();
    for(const [x,y] of path){
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,.009+beat*.006,0,2*PI);ctx.fill();
    }
  }else if(motif==='beat'){
    const length=s*.23;
    ctx.translate(w/2,h*.89);ctx.rotate(.7*sin(t*2*PI));
    ctx.strokeStyle=palette[4];ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-length);ctx.stroke();
    ctx.fillStyle=palette[4];ctx.fillRect(-10,-length*.8,20,14);
  }else if(motif==='clock'||motif==='vinyl'){
    dial(ctx,w,h,t,motif);
  }else if(motif==='film'||motif==='book'||motif==='track'){
    margins(ctx,w,h,t,motif);
  }else if(motif==='chess'||motif==='cards'||motif==='guitar'){
    playBorder(ctx,w,h,t,motif);
  }else if(motif==='tower'){
    // An iron lattice in perspective, with a moving elevator on each side.
    for(let side=0;side<2;side++){
      ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
      ctx.translate(w*.036,0);ctx.scale(Math.min(h*.34,w*.21),h);
      const rail=(u,f)=>.08+u*(.05+.93*f**3)+.04*sin(t);
      ctx.lineWidth=.005;ctx.strokeStyle=palette[1];
      for(let i=0;i<38;i++){
        const y=i/38,f=(i+1)/38;
        ctx.beginPath();
        for(const [u,k] of [[-1,y],[1,y],[-1,f],[-1,y],[1,f],[1,y]])ctx.lineTo(rail(u,k),k);
        ctx.globalAlpha=.4+.4*sin(i*.16-t);ctx.stroke();
        if(i===14||i===26){
          ctx.globalAlpha=1;ctx.fillStyle='#ffe593';
          ctx.fillRect(rail(-1,y)-.045,y,rail(1,y)-rail(-1,y)+.09,.015);
        }
      }
      const lift=1-(t*.11+side*.37)%1;
      ctx.globalAlpha=1;ctx.fillStyle='#fff3bc';ctx.fillRect(rail(1,lift)-.04,lift,.08,.025);
      ctx.restore();
    }
  }else if(motif==='orbit'){
    const r=Math.max(w*.85,h*.8),y=h*.75+r+.013*h*sin(t);
    const halo=ctx.createRadialGradient(w/2,y,r*.8,w/2,y,r+s*.22);
    const glow=palette[3];
    for(const [p,c] of [[0,'#08142e'],[.38,glow],[.49,'#fff'],[.56,glow],[1,glow+'00']])halo.addColorStop(p,c);
    ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
    ctx.beginPath();ctx.arc(w/2,y,r,0,PI*2);ctx.fillStyle='#083f81';ctx.fill();
    ctx.save();ctx.clip();
    for(let i=0;i<420;i++){
      const x=(i*.618+t*.018)%1*w,dy=s*.25*(i*.723%1);
      const py=y-Math.sqrt(r*r-(x-w/2)**2)+dy;
      ctx.fillStyle=i%4?'#6defff38':'#fceeff44';ctx.fillRect(x,py,4+i%53,1.6);
    }
    ctx.restore();
    const x=((t/13+.09)%1)*1.2-.1;
    ctx.translate(w*x,h*(.72+.38*(x-.5)**2));ctx.rotate(-.36+.2*sin(t));ctx.scale(s/550,s/550);
    ctx.fillStyle='#edecea';ctx.fillRect(-53,-2,106,4);ctx.fillRect(-8,-15,16,30);
    for(const dx of [-49,-32,21,38]){
      ctx.fillStyle='#b0d6ff';ctx.fillRect(dx,-26,11,52);
      ctx.fillStyle='#2a3cb5';for(let i=0;i<9;i++)ctx.fillRect(dx+1,i*5.6-25,9,4.6);
    }
  }else if(motif==='piano'){
    const unit=Math.max(22,w/29);
    for(let side=0;side<2;side++){
      ctx.save();
      if(side){ctx.translate(w,h);ctx.rotate(PI)}
      ctx.translate(-unit*(t%7),0);
      for(const black of [false,true])for(let i=0;i<w/unit+8;i++){
        if(black && [2,6].includes(i%7))continue;
        const k=.5+.5*cos(i*.9+t*2.1);
        ctx.fillStyle=black?'#0c0c0e':k>.78?palette[2]:'#ffecd9';
        ctx.fillRect((i+(black?.72:0))*unit,0,unit*(black?.55:.96),h*(black?.105:.13+.081*k+.02*beat));
      }
      ctx.restore();
    }
  }else if(motif==='frase'){
    for(let i=0;i<8;i++){
      ctx.save();
      if(i%2){ctx.translate(w,0);ctx.scale(-1,1)}
      if(i%4<2){ctx.translate(0,h);ctx.scale(1,-1)}
      for(let j=0;j<60;j++){
        const f=j/60, x=w*(.055+.35*f+.018*sin(t+i)),y=h*(.03+.13*sin(f*4+i+t*.8)+.135*(i>=4));
        const r=(1-f)*s*.066+1;
        ctx.fillStyle=i>=4?palette[0]:palette[3]+'aa';ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
        if(j%5===1){ctx.beginPath();ctx.arc(x,y+r*.65,r*.29,0,2*PI);ctx.fillStyle='#ffbbc6';ctx.fill()}
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

export function visualizer(audio){
  const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
  let motifs={},index=-1, turn=0, bpm=120, last=0, frame, t=0, frozen=false, pointer=0, drift=0;
  function animate(now){
    if(now-last<32){frame=requestAnimationFrame(animate);return}
    draw(now);
  }
  function draw(now=performance.now()){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,1.75,Math.sqrt(2400000/(w*h)));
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
    const beat=motion&&!audio.paused?Math.exp(-5*(audio.currentTime*bpm/60%1)):0;
    const id=score[index]?.id;
    const variant=(turn+index)%3;
    const time=index<0?t:t*[1,.82,1.15][variant]+turn%11;
    if(index>=0&&id!=='lenguajes'&&turn%2){ctx.translate(w,0);ctx.scale(-1,1)}
    if(index===-1||id==="lenguajes"){
      const cycle=t/7;
      const style=id==="lenguajes"?variant:Math.floor(cycle)%3;
      const edgeTime=time+drift;
      edges(ctx,w,h,edgeTime,style,beat);
      const cut=cycle%1;
      if(index===-1 && cut>.87){
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,h*(cut-.87)/.13);ctx.clip();ctx.clearRect(0,0,w,h);
        edges(ctx,w,h,edgeTime,(style+1)%3,beat);
        ctx.fillStyle='#ff572e';ctx.fillRect(0,h*(cut-.87)/.13-4,w,4);ctx.restore();
      }
    }else{
      const effect={resumen:[0,6,2],equipo:[1,2,5],linea:[2,3,5],horario:[3,5,7],identidad:[6,0,1],
        balance:[7,7,7],estacion:[7,7,7],planetas:[7,7,7]}[id]?.[variant];
      if(index===-2||effect!==undefined)field(ctx,w,h,time,effect??-2,beat,palette[index%8]);
      if(motifs[id]||id==='frase')world(ctx,w,h,time,motifs[id]??id,beat);
    }
    // The galaxy animates its own foreground. Keep the distant stars still.
    if(motion&&id!=='galaxia'&&id!=='balance')frame=requestAnimationFrame(animate);
  }
  document.addEventListener('pointermove',e=>pointer=e.clientX/innerWidth-.5);
  for(const [target,event] of [[document,'visibilitychange'],[window,'resize'],[reduced,'change']])target.addEventListener(event,()=>draw());
  document.fonts.ready.then(()=>draw());
  return (next,paused=false,edition)=>{
    motifs=edition?.motifs??{};
    turn=edition?.turn??0;
    bpm=edition?.tracks[next]?.bpm??120;
    if(next!==index)t=0;
    index=next;frozen=paused;
    const theme=edition?.theme;
    palette=theme?.colors??original;
    const body=document.body;
    body.dataset.theme=theme?.name||'';
    body.style.setProperty('--base',theme?.base||'#0c0c0e');
    body.style.setProperty('--accent',theme?accent(theme,index):'#ff592f');
    draw();
  };
}

export function poster(ctx){
  ctx.fillStyle='#0c0c0e';ctx.fillRect(0,0,1080,1350);
  ctx.save();ctx.beginPath();ctx.rect(0,0,1080,1350);ctx.clip();
  ctx.translate(1080,0);ctx.rotate(PI/2);edges(ctx,1350,1080,1,0,0);
  ctx.restore();
}
