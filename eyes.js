'use strict';
// Upper and lower lids use the same coordinate system on either side:
// u runs from inner to outer corner, v runs upwards in units of eye width.
const Eyes=(()=>{
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
  const bell=x=>Math.exp(-x*x);
  function frame(g,i){
    const side=i?1:-1,points=g.lids[i],origin=points[i?0:points.length-1],tip=points[i?points.length-1:0];
    const dx=tip[0]-origin[0],dy=tip[1]-origin[1],w=Math.hypot(dx,dy);
    if(w<4)return null;
    const X=dy*side,Y=-dx*side;
    const project=([x,y])=>[((x-origin[0])*dx+(y-origin[1])*dy)/(w*w),
      ((x-origin[0])*X+(y-origin[1])*Y)/(w*w)];
    const at=(u,v)=>[origin[0]+u*dx+v*X,origin[1]+u*dy+v*Y];
    function profile(points){
      const data=points.map(project).sort((a,b)=>a[0]-b[0]);
      return u=>{
        let k=1;
        while(k<data.length-1&&data[k][0]<u)k++;
        const a=data[k-1],b=data[k];
        return a[1]+(b[1]-a[1])*clamp((u-a[0])/Math.max(.001,b[0]-a[0]));
      };
    }
    const top=profile(points);
    const bottom=g.lowerLids?profile(g.lowerLids[i]):u=>-.128*Math.sin(Math.PI*u);
    const browCenter=project(g.brows[i])[1];
    const brow=g.browPaths?profile(g.browPaths[i]):u=>browCenter-.047+.084*Math.sin(Math.PI*(u-.08))-.028*u**4;
    return {w,top,bottom,brow,at,project};
  }
  function shadow(ctx,F,p,level,pattern,guide){
    const {w,top,bottom,brow,at,project}=F;
    const region=[at(-.1,-.42),at(-.1,.85),at(1.32,.85),at(1.32,-.42)];
    const left=Math.max(0,Math.floor(Math.min(...region.map(q=>q[0]))));
    const y0=Math.max(0,Math.floor(Math.min(...region.map(q=>q[1]))));
    const width=Math.min(ctx.canvas.width,Math.ceil(Math.max(...region.map(q=>q[0]))))-left;
    const height=Math.min(ctx.canvas.height,Math.ceil(Math.max(...region.map(q=>q[1]))))-y0;
    if(width<1||height<1)return;
    const pixels=ctx.getImageData(left,y0,width,height),d=pixels.data;
    const pigment=p.color.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16));
    const pearl=p.finish==='珠光'?1:p.finish==='缎光' ? .37 : 0;
    const outer=pattern==='wing',smoke=pattern==='smoke';
    const end=outer?1.27:smoke?1.19:1.11;
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const [u,v]=project([i+left+.5,j+y0+.5]);
      if(u<0||u>end)continue;
      const pos=clamp(u),edge=top(pos),low=bottom(pos);
      const roof=Math.min(.72,brow(pos)-.07);
      const under=low-v;
      let amount=0,flash=0;
      if(u<1&&under>0){
        // Connect only the outer third of the lower lash line.
        amount=(smoke ? .53 : .25)*bell((under-.035)/(smoke ? .079 : .05))*
          smooth((u-.44)/.42)*smooth(under/.028)*smooth((1.02-u)/.1);
      }else{
        // Height follows the space between the moving lid and the actual brow.
        const base=u>1?(u-1)*.19:edge;
        const space=Math.max(.055,roof-base);
        const h=(v-base)/space;
        if(h<=0||h>=1)continue;
        const fade=smooth((end-u)/(outer ? .24 : .16))*smooth(u/.25)*smooth((1-h)/.46)*smooth((v-base)/(.038+.11*smooth((u-.72)/.32)));
        const lid=bell((h-.14)/.4)*bell((u-.51)/.58);
        const crease=bell((h-.47)/.28)*bell((u-.65)/.43);
        const corner=bell((u-(outer ? .96 : .85)+.19*h)/(outer ? .22 : .21))*bell((h-.26)/.32);
        const root=bell(h/.19)*smooth(u/.45);
        amount=fade*Math.tanh((outer ? .27 : .54)*lid+.25*crease+
          (outer ? .91 : .53)*corner+(smoke ? .64 : .14)*root);
        const sheen=bell((u-.43)/.215)*bell((h-.24)/.28);
        // Texture follows the eyelid to avoid random flicker from frame to frame.
        const fleck=Math.max(0,Math.sin(u*287+h*55)*Math.cos(h*94-u*126))**5;
        flash=pearl*fade*(sheen*(49+64*fleck)+5*lid);
      }
      if(!amount&&!flash)continue;
      const k=4*(j*width+i);
      if(guide){d[k+3]=255*clamp(amount*1.8+flash/55);continue}
      const light=(d[k]+2*d[k+1]+d[k+2])*.25;
      const a=level*smooth((light-17)/62);
      for(let c=0;c<3;c++){
        const tint=pigment[c]*(.39+.61*light/188);
        const target=tint*.64+.36*d[k+c]*pigment[c]/227;
        d[k+c]+=a*(amount*(target-d[k+c])*(smoke ? .93 : .87)+flash*(1-d[k+c]/300));
      }
    }
    ctx.putImageData(pixels,left,y0);
  }
  function details(ctx,F,p,level){
    const {w,top,brow,at}=F;
    ctx.save();ctx.strokeStyle=ctx.fillStyle=p.color;ctx.lineCap='round';
    const stroke=(a,b,c,size,opacity)=>{
      ctx.globalAlpha=level*opacity;ctx.lineWidth=Math.max(.4,w*size);
      ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...b,...c);ctx.stroke();
    };
    if(p.category==='liner'){
      ctx.globalAlpha=level;ctx.beginPath();
      for(let k=0;k<=60;k++){
        const u=.035+.965*k/60;
        ctx.lineTo(...at(u,top(u)));
      }
      ctx.lineTo(...at(1.12,.076));
      for(let k=60;k>=0;k--){
        const u=.035+.965*k/60;
        ctx.lineTo(...at(u,top(u)+.055*Math.sqrt(u-.035)));
      }
      ctx.closePath();ctx.fill();
    }else if(p.category==='lash'){
      // Tiny fans have irregular spacing and a tapered tip. Their roots
      // follow the lash line rather than the horizontal image axis.
      const noise=k=>Math.sin(k*2.873+Math.sin(k*11)*2.7);
      for(let k=0;k<21;k++){
        const u=.085+.044*k+.012*noise(k),len=(.045+.099*Math.sin(u*2.83))*(.86+.22*noise(k+41));
        for(let m=-1;m<=1;m++){
          const root=u+m*.012,t=top(root);
          const drift=.18*(u-.34)+.018*noise(k+12)-.007*m;
          const length=len*(1-.19*Math.abs(m)+.082*noise(k*3+m));
          const pos=f=>at(root+drift*(1.5*f-.5*f*f),t+length*(.51*f+.49*f*f));
          stroke(pos(0),pos(.16),pos(.36),.012,.72);
          stroke(pos(.33),pos(.51),pos(.72),.007,.57);
          stroke(pos(.68),pos(.85),pos(1),.0034,.39);
        }
      }
    }else{
      for(let k=0;k<108;k++){
        const u=-.055+1.14*k/107;
        const v=brow(u)+.019+.024*Math.sin(k*1.87);
        const length=.086*(1-smooth((u-.5)/.62))*(.86+.14*Math.sin(k*5));
        const a=at(u,v-.048);
        stroke(a,at(u+.045,v+length*.25-.023),at(u+.037+.096*u,v-.052+length),
          .012,.35*smooth((u+.08)/.23)*smooth((1.12-u)/.25));
      }
    }
    ctx.restore();
  }
  const work=document.createElement('canvas'),temp=work.getContext('2d',{willReadFrequently:true});
  function paint(ctx,g,p,level,pattern='soft',strokes,guide=false){
    const target=strokes?temp:ctx;
    let area;
    if(strokes){
      if(work.width!==ctx.canvas.width)work.width=ctx.canvas.width;
      if(work.height!==ctx.canvas.height)work.height=ctx.canvas.height;
      area=Brush.bounds(g,strokes,p.category,0,0,work.width,work.height);
      if(area[2]<=0||area[3]<=0)return;
      temp.save();temp.beginPath();temp.rect(...area);temp.clip();
      temp.clearRect(...area);
      // Only shadow samples the original illumination. Keep fine details
      // on transparent pixels to preserve the space between lashes.
      if(p.category==='eye')temp.drawImage(ctx.canvas,...area,...area);
    }
    for(let i=0;i<2;i++){
      const f=frame(g,i);
      if(!f)continue;
      if(p.category==='eye')shadow(target,f,p,level,pattern,guide);
      else details(target,f,p,level);
    }
    if(strokes){
      Brush.composite(temp,g,strokes,p.category);
      temp.restore();ctx.drawImage(work,...area,...area);
    }
  }
  return {paint};
})();
