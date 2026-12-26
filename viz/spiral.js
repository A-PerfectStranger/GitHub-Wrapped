// Generate the same sky on resize, without keeping a bitmap per profile.
export function randomSource(seed){
  let state=1;
  for(const char of seed)state=Math.imul(state^char.charCodeAt(0),16777619);
  return ()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/4294967296;
  };
}

export function projection(width,height,seed){
  const random=randomSource(seed);
  const rx=width*.47,ry=height*.32;
  const lean=(random()>.5?1:-1)*(.22+.25*random());
  const phase=random()*Math.PI*2;
  const arms=random()<.5?2:3;
  const winding=(random()>.5?1:-1)*(4.5+random()*1.6);
  function project(x,y){
    return width>height?[rx*x,ry*(y+lean*x)]:[rx*(x+lean*y),ry*y];
  }
  return {rx,ry,lean,phase,arms,winding,project};
}

// Interpolated noise at several scales gives the dust lanes ragged edges.
function noiseField(random){
  const field=Float32Array.from({length:65536},()=>random()-.5);
  return (x,y)=>{
    const a=Math.floor(x),b=Math.floor(y);
    const index=(a+256*b)&65535;
    const u=x-a,v=y-b;
    return (field[index]*(1-u)+field[(index+1)&65535]*u)*(1-v)+
      (field[(index+256)&65535]*(1-u)+field[(index+257)&65535]*u)*v;
  };
}

export function paintSky(canvas,seed,theme,{calendar,year},radius){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  const view=projection(width,height,seed);
  const {rx,ry,lean,phase,arms,winding}=view;
  const random=randomSource(seed),noise=noiseField(random);
  const tint=theme.colors[7].slice(1).match(/../g).map(hex=>parseInt(hex,16)/255);
  const scale=Math.min(devicePixelRatio,2,Math.sqrt(1250000/(width*height)));
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const ctx=canvas.getContext('2d',{alpha:false});
  const image=ctx.createImageData(canvas.width,canvas.height),pixels=image.data;
  let i=0;
  for(let row=0;row<canvas.height;row++){
    for(let col=0;col<canvas.width;col++){
      let x=(col/scale-width/2)/rx,y=(row/scale-height/2)/ry;
      if(width>height)y-=lean*x;
      else x-=lean*y;
      const r=Math.sqrt(x*x+y*y);
      const grain=random();
      let red=4+grain*3,green=7+grain*3,blue=17+grain*5;
      if(r<1.4){
        const gas=noise(x*8,y*8)+.62*noise(x*21,y*21)+.42*noise(x*49,y*49)
          +.31*noise(x*107,y*107)+.2*noise(x*227,y*227);
        const angle=Math.atan2(y,x)-phase-winding*r;
        const band=.5+.5*Math.cos(arms*angle+gas*1.7);
        const fold=.5+.5*Math.cos(arms*angle*2+gas*3+1.5);
        const fade=Math.max(0,1-r/1.4)**2;
        const core=Math.exp(-r*r*19);
        const haze=(.19+band**3+.23*fold)*fade*Math.max(0,1+gas*1.65);
        const points=grain>.95?(grain-.95)*20:0;
        const light=haze*(62+points*310+grain**8*36);
        const center=(core*(.86+gas*.5)+Math.exp(-r*4)*.55)*(154+points*145);
        red+=center+light*(.35+.45*tint[0]);
        green+=center*.68+light*(.58+.48*tint[1]);
        blue+=center*.43+light*(1.32+.45*tint[2])+fade*13;
      }
      pixels[i++]=red;pixels[i++]=green;pixels[i++]=blue;pixels[i++]=255;
    }
  }
  ctx.putImageData(image,0,0);
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  // Fine grain and small stellar nurseries follow the same spiral arms.
  ctx.globalCompositeOperation='lighter';
  for(let j=0;j<13500;j++){
    const r=random()*1.22,angle=phase+winding*r+j%arms*Math.PI*2/arms+(random()+random()-1)*.64;
    const [x,y]=view.project(r*Math.cos(angle),r*Math.sin(angle));
    const size=.32+random()**4*1.25;
    ctx.fillStyle=j%3?'#bddeff':'#ffe7c5';
    ctx.globalAlpha=random()*.68*(1-r/1.22);
    ctx.fillRect(x,y,size,size);
  }
  for(let j=0;j<width*height/490;j++){
    const x=(random()-.5)*width,y=(random()-.5)*height;
    const size=.4+random()**6*1.5;
    ctx.fillStyle=j%4?'#b8d5ff':'#ffe2ba';
    ctx.globalAlpha=.12+random()*.62;
    ctx.fillRect(x,y,size,size);
  }

  // A tiny radial equalizer around the avatar, one bar per week.
  const weeks=Array(53).fill(0);
  for(const {date,count} of calendar){
    const index=Math.floor((Date.parse(date)-Date.UTC(year,0,1))/604800000);
    if(index>=0&&index<weeks.length)weeks[index]+=count;
  }
  const peak=Math.max(1,...weeks);
  ctx.strokeStyle='#fff6dc';ctx.lineWidth=1.4;ctx.globalAlpha=.86;
  for(const count of weeks){
    ctx.beginPath();ctx.moveTo(0,-radius-9);ctx.lineTo(0,-radius-10-radius*.25*count/peak);
    ctx.stroke();ctx.rotate(2*Math.PI/weeks.length);
  }
}
