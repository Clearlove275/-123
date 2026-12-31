'use strict';
// Use pixels from the unpainted source. Camera frames and edited landmarks
// receive fresh geometry objects, so cached samples never cross frames.
const Complexion=(()=>{
  const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
  const L=(r,g,b)=>.299*r+.587*g+.114*b;
  const rgb=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16));
  const median=a=>a.sort((x,y)=>x-y)[a.length>>1];
  const cache=new WeakMap();
  const work=document.createElement('canvas'),mask=work.getContext('2d',{willReadFrequently:true});
  const detail=document.createElement('canvas'),soft=detail.getContext('2d',{willReadFrequently:true});
  function coordinates(g) {
    const a=g.anchors,[x0,y0]=a[6],[x1,y1]=a[9];
    const w=Math.hypot(x1-x0,y1-y0), angle=Math.atan2(y1-y0,x1-x0);
    const cx=(x0+x1)/2,cy=(y0+y1)/2;
    const dx=(a[0][0]+a[1][0])/2-cx,dy=(a[0][1]+a[1][1])/2-cy;
    // Local horizontal units are outer-eye distance. Vertical units run from
    // the midpoint of the eyes to the midpoint of the mouth.
    const at=(u,v)=>[cx+(x1-x0)*u+dx*v,cy+(y1-y0)*u+dy*v];
    const face=g.oval||[[0,-1.21],[.39,-1.08],[.61,-.74],[.69,-.2],[.66,.54],
      [.52,1.09],[.29,1.5],[0,1.68],[-.29,1.5],[-.52,1.09],[-.66,.54],[-.69,-.2],
      [-.61,-.74],[-.39,-1.08]].map(p=>at(...p));
    const mid=([a,b],[c,d],t)=>[a+(c-a)*t,b+(d-b)*t];
    const zones=[mid([cx,cy],face[0],.53),...g.cheeks.map((p,i)=>mid(p,at(i ? .33 : -.33,.86),.58))];
    return {face,zones,angle,w};
  }
  function sample(ctx,[x,y],radius) {
    const r=Math.round(radius),left=Math.round(x)-r,top=Math.round(y)-r;
    if(left<0||top<0||left+2*r>ctx.canvas.width||top+2*r>ctx.canvas.height)return null;
    const pix=ctx.getImageData(left,top,r*2,r*2).data;
    const buckets=[[],[],[]];
    for(let i=0;i<pix.length;i+=4){
      if(pix[i+3]<250)continue;
      for(let c=0;c<3;c++)buckets[c].push(pix[i+c]);
    }
    return buckets[0].length?buckets.map(median):null;
  }
  function analyse(source,g){
    if(!g)return {warning:'请先对齐五官再匹配粉底'};
    const old=cache.get(g);
    if(old?.source===source)return old.result;
    const frame=coordinates(g), {zones,w}=frame;
    const ctx=source.getContext('2d',{willReadFrequently:true});
    const patches=zones.map(p=>sample(ctx,p,clamp(w*.043,2,26)));
    // A cropped forehead can still leave enough skin for manual rendering.
    // Automatic suggestions always require all three regions.
    const valid=patches.filter(Boolean);
    const cropped='请让额头和两侧脸颊都进入画面';
    if(!valid.length)return {warning:cropped};
    const tone=[0,1,2].map(c=>median(valid.map(p=>p[c])));
    const brightness=L(...tone), levels=valid.map(v=>L(...v));
    let warning='';
    if(w<42)warning='人脸太小，请靠近镜头或换一张正脸照';
    else if(valid.length<3)warning=cropped;
    else if(brightness<38)warning='画面较暗，建议面向柔和的自然光重拍';
    else if(brightness>239||tone.filter(v=>v>=251).length>1)warning='画面过曝，建议避开强光重拍';
    else if(Math.abs(levels[1]-levels[2])>48)warning='两侧受光不均，请正对光源后再试';
    else if(tone[2]>tone[0]+6||tone[1]>tone[0]+7||tone[0]-tone[2]>115)
      warning='画面可能偏色，请在自然光下重新取样';
    const result={frame,tone,brightness,warning,patches};
    cache.set(g,{source,result});
    return result;
  }
  // Euclidean distance in OKLab is used solely for ranking indicative swatches.
  const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
  function lab([red,green,blue]){
    const r=linear[red],g=linear[green],b=linear[blue];
    const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
    const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
    const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,
      1.9779984951*l-2.428592205*m+.4505937099*s,
      .0259040371*l+.7827717662*m-.808675766*s];
  }
  function difference(first,second){
    const a=lab(rgb(first)),b=lab(rgb(second));
    return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  }
  function rank(analysis,brand,finish){
    if(analysis.warning||!analysis.tone)return [];
    const [light,a,b]=lab(analysis.tone);
    return PRODUCTS.filter(p=>p.category==='foundation'&&(!brand||brand===p.brand)).map(p=>{
      const [l,u,v]=lab(rgb(p.color));
      // Finish is only a tie-breaker among close shades. Never select a
      // distant shade just to satisfy the user's skin-finish preference.
      const d=Math.hypot(l-light,u-a,v-b);
      return {p,d:d-(finish&&p.finish===finish ? .027 : 0)};
    }).sort((x,y)=>x.d-y.d).map(row=>row.p);
  }
  function stencil(g,frame,x,y,w,h,strokes){
    const k=Math.min(1,440/Math.max(w,h)),width=frame.w;
    work.width=Math.ceil(w*k);work.height=Math.ceil(h*k);
    mask.setTransform(k,0,0,k,-x*k,-y*k);
    mask.fillStyle='#fff';mask.strokeStyle='#fff';mask.lineJoin='round';
    const path=points=>{
      mask.beginPath();mask.moveTo(...points[0]);
      for(const p of points.slice(1))mask.lineTo(...p);
      mask.closePath();mask.fill();
    };
    const oval=(p,a,b)=>{
      mask.beginPath();mask.ellipse(...p,a,b,frame.angle,0,2*Math.PI);mask.fill();
    };
    mask.filter='blur('+Math.max(.6,width*.027*k)+'px)';
    path(frame.face);
    mask.globalCompositeOperation='destination-out';
    mask.filter='blur('+Math.max(.4,width*.011*k)+'px)';
    for(let i=0;i<2;i++){
      const lid=g.lids[i],u=lid[0],v=lid.at(-1);
      const span=Math.hypot(u[0]-v[0],u[1]-v[1]);
      oval([(u[0]+v[0])/2,(u[1]+v[1])/2],span*.68,span*.35);
      oval(g.brows[i],span*.83,span*.21);
    }
    path(g.upper.concat([...g.lower].reverse()));
    mask.lineWidth=width*.05;mask.stroke();
    // Opaque cutouts prevent colour from leaking into lips and open eyes.
    mask.filter='none';mask.fill();
    for(const lid of g.lids){
      const u=lid[0],v=lid.at(-1),span=Math.hypot(u[0]-v[0],u[1]-v[1]);
      oval([(u[0]+v[0])/2,(u[1]+v[1])/2],span*.55,span*.238);
    }
    if(strokes)Brush.composite(mask,g,strokes);
    return {alpha:mask.getImageData(0,0,work.width,work.height).data,mw:work.width,k};
  }
  // Render the same feathered mask into a separate, non-exportable overlay.
  function guide(source,g,strokes,canvas){
    canvas.width=source.width;canvas.height=source.height;
    const {frame}=analyse(source,g);
    if(!frame||!strokes?.length)return;
    const {x,y,w,h}=bounds(source,frame);
    if(w<=0||h<=0)return;
    stencil(g,frame,x,y,w,h,strokes);
    const thumb=canvas.getContext('2d');
    thumb.drawImage(work,x,y,w,h);
    thumb.save();thumb.globalCompositeOperation='source-in';
    thumb.fillStyle='#af1a6ac4';thumb.fillRect(x,y,w,h);thumb.restore();
  }
  function bounds(source,frame){
    const xs=frame.face.map(q=>q[0]),ys=frame.face.map(q=>q[1]),pad=frame.w*.08;
    const x=Math.max(0,Math.floor(Math.min(...xs)-pad)),y=Math.max(0,Math.floor(Math.min(...ys)-pad));
    const w=Math.min(source.width,Math.ceil(Math.max(...xs)+pad))-x,h=Math.min(source.height,Math.ceil(Math.max(...ys)+pad))-y;
    return {x,y,w,h};
  }
  function apply(source,ctx,g,p,amount,strokes) {
    if(strokes&&!strokes.length)return;
    const {frame,tone,brightness}=analyse(source,g);
    if(!tone||!amount)return;
    const {x,y,w,h}=bounds(source,frame);
    if(w<=0||h<=0)return;
    const [left,top,sw,sh]=strokes?Brush.bounds(g,strokes,p.category,x,y,w,h):[x,y,w,h];
    if(sw<=0||sh<=0)return;
    const {alpha,mw,k}=stencil(g,frame,x,y,w,h,strokes);
    // Estimate the low-frequency illumination field, then keep fine texture
    // from the original frame. The mask and RGB residual reject dark hair.
    const dw=detail.width=clamp(Math.round(w/Math.max(1,frame.w*.04)),12,90);
    const dh=detail.height=clamp(Math.round(dw*h/w),12,120);
    soft.drawImage(source,x,y,w,h,0,0,dw,dh);
    const blurred=soft.getImageData(0,0,dw,dh).data;
    const pixels=ctx.getImageData(left,top,sw,sh),v=pixels.data;
    const tint=rgb(p.color), matte=p.finish==='柔雾', glow=p.finish==='水光';
    const powder=['cheek','glow','contour'].includes(p.category);
    const cover=powder?amount:amount*(matte ? .85 : glow ? .76 : .65), light=L(...tint);
    const target=clamp(light-brightness,-82,82);
    const scale=(brightness+target)/Math.max(30,light);
    const colorShift=tint.map((c,i)=>c*scale-tone[i]);
    const strength=matte ? -.43 : glow ? .31 : .11;
    const lum=new Float32Array(dw*dh);
    for(let j=0;j<lum.length;j++)lum[j]=L(blurred[4*j],blurred[4*j+1],blurred[4*j+2]);
    for(let row=top-y;row<top-y+sh;row++){
      const arow=Math.floor(row*k)*mw;
      const v0=clamp((row+.5)*dh/h-.5,0,dh-1),j=Math.floor(v0),fy=v0-j;
      const y0=j*dw,y1=Math.min(j+1,dh-1)*dw;
      for(let col=left-x;col<left-x+sw;col++){
        const m=alpha[(arow+Math.floor(col*k))*4+3];
        if(!m)continue;
        const i=((row-top+y)*sw+col-left+x)*4,r=v[i],green=v[i+1],b=v[i+2],local=L(r,green,b);
        const chroma=Math.abs(r-green-tone[0]+tone[1])+Math.abs(green-b-tone[1]+tone[2]);
        const a=m/255*cover*clamp((local/Math.max(24,brightness)-.35)*3.1)*clamp((96-chroma)/55);
        if(!a)continue;
        // Only the skin stencil constrains hand-placed powder. Preserve local
        // shading and pore contrast instead of airbrushing every pigment.
        if(powder){
          const sheen=clamp((local-brightness+40)/60);
          for(let c=0;c<3;c++){
            const base=v[i+c],ink=tint[c];
            const reflected=(255-base)*ink/255;
            if(p.category==='glow')v[i+c]+=a*reflected*(.54+.4*sheen);
            else if(p.category==='contour')v[i+c]-=a*base*(1-ink/255)*.82;
            else v[i+c]+=a*(.50*(ink*local/Math.max(light,55)-base)-.24*base*(1-ink/255)
              +(p.finish==='珠光'?.15*sheen*reflected:p.finish==='水光'?.13*sheen**2*(255-base):0));
          }
          continue;
        }
        const u=clamp((col+.5)*dw/w-.5,0,dw-1),l=Math.floor(u),fx=u-l,right=Math.min(dw-1,l+1);
        const broad=(lum[y0+l]*(1-fx)+lum[y0+right]*fx)*(1-fy)+(lum[y1+l]*(1-fx)+lum[y1+right]*fx)*fy;
        // Keep fine pores visible and tone down small high-contrast blemishes.
        // Specular response depends on local illumination and finish. A shadow
        // beside the nose should not be softened like a bright forehead.
        const residual=local-broad;
        const detail=clamp((Math.abs(residual)-3)/21);
        const texture=(matte ? .13 : .07)+detail*(matte ? .32 : .24);
        const high=Math.max(0,local-brightness-6)*clamp((broad-brightness+25)/29);
        const relief=(broad-brightness)*(-.095)-residual*texture+strength*high;
        const t=clamp(local/Math.max(brightness,30),.43,1.12);
        for(let c=0;c<3;c++)v[i+c]+=a*(colorShift[c]*t+relief+.24*(tone[c]-brightness-v[i+c]+local));
      }
    }
    ctx.putImageData(pixels,left,top);
  }
  return {analyse,rank,apply,guide,difference};
})();

// Preview colour transforms only. They never feed back into matching.
const Light=(()=>{
  const profiles={
    original:['原光',1,1,1,0],
    window:['窗边日光',1.038,1.04,1.055,3],
    office:['冷白灯',.944,1.014,1.082,1],
    warm:['室内暖光',1.065,.965,.829,1],
    sunset:['黄昏',1.014,.823,.735,-6]
  };
  const lut=new Map();
  function apply(canvas,key){
    if(!key||key==='original'||!Object.hasOwn(profiles,key))return;
    if(!lut.has(key)){
      const [,r,g,b,lift]=profiles[key];
      lut.set(key,[r,g,b].map(gain=>Uint8ClampedArray.from({length:256},(_,v)=>{
        const at=v*gain+lift;
        return at<=228?at:228+27*(1-Math.exp(-(at-228)/27));
      })));
    }
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),v=pixels.data;
    const [r,g,b]=lut.get(key);
    for(let i=0;i<v.length;i+=4){v[i]=r[v[i]];v[i+1]=g[v[i+1]];v[i+2]=b[v[i+2]]}
    ctx.putImageData(pixels,0,0);
  }
  return {profiles,apply};
})();
