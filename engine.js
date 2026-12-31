'use strict';
// Geometry is always expressed in source pixels, including in mirrored video.
const Makeup = (() => {
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>a+t*(b-a);
  const between=([x,y],[u,v],t=.5)=>[mix(x,u,t),mix(y,v,t)];
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const color=hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16));
  const luma=(r,g,b)=>.299*r+.587*g+.114*b;
  const canvas=()=>document.createElement('canvas');
  const scratch=canvas(), mask=scratch.getContext('2d',{willReadFrequently:true});
  const top=[61,185,40,39,37,0,267,269,270,409,291];
  const bottom=[61,146,91,181,84,17,314,405,321,375,291];
  const innerTop=[78,191,80,81,82,13,312,311,310,415,308];
  const innerBottom=[78,95,88,178,87,14,317,402,318,324,308];
  const eyes=[[33,246,161,160,159,158,157,173,133],[362,398,384,385,386,387,388,466,263]];
  function geometry(points,w,h) {
    const map=ids=>ids.map(i=>[points[i].x*w,points[i].y*h]);
    const lids=eyes.map(map);
    return {upper:map(top),lower:map(bottom),up:map(innerTop),down:map(innerBottom),
      oval:map([10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,
        152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]),
      lids,
      lowerLids:[map([33,7,163,144,145,153,154,155,133]),map([362,382,381,380,374,373,390,249,263])],
      browPaths:[map([46,53,52,65,55]),map([285,295,282,283,276])],
      brows:map([105,334]),cheeks:map([50,280]),nose:map([4])[0],
      anchors:map([61,291,0,17,13,14,33,133,362,263])};
  }
  // Editable template. The first six controls describe the outer and inner lip contours.
  const template=[[533,814],[792,810],[663,800],[663,892],[662,836],[662,836],
    [410,505],[569,512],[737,512],[884,505]];
  function example(w,h) { return template.map(([x,y])=>[x*w/1254,y*h/1254]); }
  function manual(a) {
    const [left,right,t,b,u,d,...eye]=a;
    const n=distance(left,right);
    function lip(mid,coords) {
      return coords.map(([x,k,offset=0])=>{
        const p=between(left,right,x),center=between(left,right);
        return [p[0]+k*(mid[0]-center[0]),p[1]+k*(mid[1]-center[1])+offset*n];
      });
    }
    const upper=lip(t,[[0,0],[.09,.24],[.22,.68],[.34,1,-.021],[.41,1,-.032],
      [.5,1],[.59,1,-.032],[.69,.9,-.017],[.84,.58],[.94,.24],[1,0]]);
    const lower=lip(b,[[0,0],[.07,.205],[.17,.52],[.25,.74],[.39,.955],[.5,1],
      [.63,.95],[.77,.72],[.86,.48],[.94,.2],[1,0]]);
    const inside=[[0,0],[.09,.45],[.21,.72],[.38,.89],[.5,1],[.62,.89],[.8,.72],[.93,.43],[1,0]];
    const lids=[0,2].map(i=>[0,.12,.32,.5,.7,.88,1].map(f=>{
      const p=between(eye[i],eye[i+1],f);
      const k=Math.sin(Math.PI*f)*.23;
      return [p[0]+k*(eye[i+1][1]-eye[i][1]),p[1]-k*(eye[i+1][0]-eye[i][0])];
    }));
    const centers=[between(eye[0],eye[1]),between(eye[2],eye[3])];
    const v=between(...centers), mouth=between(left,right);
    const offset=(q,k)=>[q[0]+(mouth[0]-v[0])*k,q[1]+(mouth[1]-v[1])*k];
    return {upper,lower,up:lip(u,inside),down:lip(d,inside),lids,
      brows:centers.map(p=>offset(p,-.32)),
      cheeks:[between(eye[0],eye[1],.26),between(eye[2],eye[3],.74)].map(p=>offset(p,.5)),
      nose:offset(v,.64),anchors:a};
  }
  function curve(ctx,points) {
    ctx.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) {
      const a=points[i-2]||points[0],b=points[i-1],c=points[i],d=points[i+1]||c;
      ctx.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,
        c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,...c);
    }
    ctx.closePath();
  }
  // Material constants are visual estimates. Colour opacity, reflected light
  // and filling of fine grooves all respond to the same local coat.
  const material={
    '哑光':   {opacity:.98,shine:.06,fill:.76,build:.22},
    '丝绒':   {opacity:.96,shine:.21,fill:.94,build:.29},
    '缎光':   {opacity:.86,shine:.60,fill:.72,build:.12},
    '水润':   {opacity:.69,shine:1.02,fill:.52,build:.04},
    '镜面':   {opacity:.51,shine:1.65,fill:.51,build:0},
    ink:      {opacity:.99,shine:.05,fill:.82,build:.36},
    softMatte:{opacity:.92,shine:.16,fill:.87,build:.17},
    sheer:    {opacity:.39,shine:.88,fill:.31,build:-.14},
    pearlGloss:{opacity:.42,shine:1.56,fill:.49,build:-.04}
  };
  // Project the four contours onto the mouth axis. A lookup table keeps
  // feathering relative to each lip, even when the face tilts or lips part.
  function lipProfile(g,span,cos,sin,style) {
    const [x0,y0]=g.upper[0], n=Math.max(24,Math.ceil(span));
    function profile(points) {
      const knots=points.map(([x,y])=>[
        ((x-x0)*cos+(y-y0)*sin)*n/span,(y-y0)*cos-(x-x0)*sin
      ]);
      const row=new Float32Array(n+1);
      let k=1;
      for(let i=0;i<=n;i++){
        while(k<knots.length-1&&knots[k][0]<i)k++;
        const a=knots[k-1], b=knots[k];
        row[i]=mix(a[1],b[1],clamp((i-a[0])/Math.max(.001,b[0]-a[0])));
      }
      return row;
    }
    const top=profile(g.upper),bottom=profile(g.lower);
    const upperEdge=profile(g.up),lowerEdge=profile(g.down);
    return (x,y)=>{
      const dx=x-x0,dy=y-y0;
      const u=clamp((dx*cos+dy*sin)/span),v=dy*cos-dx*sin;
      const i=Math.round(u*n), above=v<(upperEdge[i]+lowerEdge[i])*.5;
      const inner=above?upperEdge[i]:lowerEdge[i],outer=above?top[i]:bottom[i];
      const depth=clamp(Math.abs(v-inner)/Math.max(1,Math.abs(outer-inner)));
      const fade=depth*depth*(3-2*depth),center=1-(2*u-1)**2;
      if(style==='gradient')return (.24+.76*(1-fade))*(.74+.26*center);
      return .055+.945*Math.exp(-3.9*depth*depth)*center**1.65;
    };
  }
  // Mask-normalized smoothing excludes teeth and skin. The spatial scale
  // follows lip width, so fine lines respond similarly at different zooms.
  function lipSurface(rgb,alpha,w,h,span,mean){
    const n=w*h, light=new Float32Array(n), weight=new Float32Array(n), tmp=new Float32Array(n);
    for(let i=0;i<n;i++){
      const v=luma(rgb[i*4],rgb[i*4+1],rgb[i*4+2]);
      weight[i]=alpha[i*4+3]/255*clamp((v/mean-.21)*3);
      light[i]=weight[i]*v;
    }
    function blur(src,dst,len,lines,step,stride,r){
      for(let j=0;j<lines;j++){
        const start=j*stride;
        let sum=0;
        for(let i=-r;i<len;i++){
          if(i+r<len)sum+=src[start+(i+r)*step];
          if(i>r)sum-=src[start+(i-r-1)*step];
          if(i>=0)dst[start+i*step]=sum/(2*r+1);
        }
      }
    }
    for(const a of [light,weight]){
      for(let pass=0;pass<2;pass++){
        blur(a,tmp,w,h,1,w,Math.max(1,Math.round(span*.021)));
        blur(tmp,a,h,w,w,1,Math.max(1,Math.round(span*.011)));
      }
    }
    for(let i=0;i<n;i++)light[i]=weight[i]>.01?light[i]/weight[i]:mean;
    return light;
  }
  function lipMask(ctx,g,edge=0) {
    const {upper,lower,up,down}=g;
    const span=distance(upper[0],upper.at(-1));
    if(span<5)return;
    const outer=upper.concat(lower.slice(1,-1).reverse()), pad=Math.ceil(span*.09)+2;
    const xs=outer.map(v=>v[0]),ys=outer.map(v=>v[1]);
    const x=Math.max(0,Math.floor(Math.min(...xs))-pad), y=Math.max(0,Math.floor(Math.min(...ys))-pad);
    const w=Math.min(ctx.canvas.width,Math.ceil(Math.max(...xs))+pad)-x;
    const h=Math.min(ctx.canvas.height,Math.ceil(Math.max(...ys))+pad)-y;
    if(w<=0||h<=0)return;
    scratch.width=w; scratch.height=h;
    mask.translate(-x,-y);
    // Keep the feather outside the traced border. The signed adjustment
    // is in % of mouth width and never expands into the oral cavity.
    const reach=span*(.009+clamp(edge,-3,3)/100);
    mask.beginPath();curve(mask,outer);
    mask.lineJoin='round';mask.fillStyle=mask.strokeStyle='#fff';
    mask.filter='blur('+Math.max(.35,span*.0055)+'px)';
    mask.fill();
    if(reach!==0){
      if(reach<0)mask.globalCompositeOperation='destination-out';
      mask.lineWidth=2*Math.abs(reach);mask.stroke();
    }
    const dx=(upper.at(-1)[0]-upper[0][0])/span,dy=(upper.at(-1)[1]-upper[0][1])/span;
    const separated=down.some(([u,v],i)=>(v-up[i][1])*dx-(u-up[i][0])*dy>span*.007);
    if(separated){
      mask.globalCompositeOperation='destination-out';
      mask.filter='none';
      mask.beginPath();curve(mask,up.concat(down.slice(1,-1).reverse()));mask.fill();
      mask.lineWidth=Math.max(.55,span*.003);mask.stroke();
    }
    return {x,y,w,h,span};
  }
  function lipstick(ctx,g,p,{level,style='full',edge,strokes}) {
    const region=lipMask(ctx,g,edge);
    if(!region)return;
    const {x,y,w,h,span}=region,{upper,lower,down}=g;
    let alpha=mask.getImageData(0,0,w,h).data;
    const pixels=ctx.getImageData(x,y,w,h),rgb=pixels.data;
    const tint=color(p.color);
    const {opacity,shine,fill,build}=material[p.formula||p.finish];
    let sum=0,total=0;
    for(let i=0;i<rgb.length;i+=4){
      sum+=alpha[i+3]*luma(rgb[i],rgb[i+1],rgb[i+2]);
      total+=alpha[i+3];
    }
    if(!total)return;
    const mean=sum/total, exposure=clamp(1+(mean-137)/350,.72,1.16);
    const surface=lipSurface(rgb,alpha,w,h,span,Math.max(1,mean));
    // A dab and a full coat use the same reference colour and surface.
    if(strokes){
      Brush.composite(mask,g,strokes,'lip');
      alpha=mask.getImageData(0,0,w,h).data;
    }
    const inner=down[Math.floor(down.length/2)],outerLow=lower[Math.floor(lower.length/2)];
    const lo=between(inner,outerLow,.42);
    const glossWidth=clamp(distance(inner,outerLow)/span,.05,.35);
    const matte=p.finish==='哑光'||p.finish==='丝绒';
    const angle=Math.atan2(upper.at(-1)[1]-upper[0][1],upper.at(-1)[0]-upper[0][0]);
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const profile=style==='full'?null:lipProfile(g,span,cos,sin,style);
    for(let i=0;i<rgb.length;i+=4) {
      let a=alpha[i+3]/255*level/100;
      if(a===0)continue;
      if(profile)a*=profile(x+(i/4)%w+.5,y+Math.floor(i/4/w)+.5);
      // The same deposit drives both pigment and smoothing, including
      // gradient edges and repeated dabs in hand-painted areas.
      if(a<=0)continue;
      const deposit=a*(1+build*(1-a));
      const lum=luma(rgb[i],rgb[i+1],rgb[i+2]), diff=lum-mean;
      const broad=surface[i/4],detail=lum-broad;
      // Reduce fine creases separately from the volume and mouth seam.
      const seam=clamp((lum/Math.max(broad,1)-.24)*2.45);
      const groove=clamp((broad-lum)/Math.max(1,broad)*3.2);
      const attenuation=fill*deposit*(1.34-.34*deposit)*seam*(1-.69*groove**2);
      const corrected=diff-detail*attenuation;
      const relief=clamp(1+corrected/Math.max(65,mean)*.99,.14,1.37);
      const dx=(x+(i/4)%w-lo[0])/span,dy=(y+Math.floor(i/4/w)-lo[1])/span;
      const u=dx*cos+dy*sin,v=(dy*cos-dx*sin)/glossWidth;
      const ridge=v+u*u*1.45;
      const band=Math.exp(-((u*4.7)**2+(ridge*(shine>1?5.8:3.2))**2));
      const hot=Math.exp(-(((Math.abs(u)-.103)*17)**2+((ridge+.045)*12)**2));
      const reflection=clamp((broad-mean+13)/25)*(.83+.17*clamp(detail/14));
      const sparkle=p.formula==='pearlGloss'
        ? Math.max(0,Math.sin(u*291+v*43)*Math.cos(u*139-v*52))**6*18 : 0;
      const specular=shine*(Math.max(0,corrected-12)*.68+reflection*(band*21+hot*shine*9+sparkle));
      const compress=matte ? Math.max(0,corrected-10)*.26 : 0;
      for(let c=0;c<3;c++) {
        const diffuse=tint[c]*exposure*relief+corrected*.105-compress;
        const baseTone=rgb[i+c]-detail*attenuation;
        rgb[i+c]=mix(baseTone,diffuse,deposit*opacity)+deposit*specular;
      }
    }
    ctx.putImageData(pixels,x,y);
    return Math.round(mean);
  }
  function soft(ctx,center,rx,ry,rotation,hex,amount,mode) {
    ctx.save();ctx.translate(...center);ctx.rotate(rotation);ctx.scale(rx,ry);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,hex);grad.addColorStop(.44,hex+'b0');grad.addColorStop(1,hex+'00');
    ctx.globalCompositeOperation=mode;ctx.fillStyle=grad;ctx.globalAlpha=clamp(amount);
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function powders(ctx,g,p,amount) {
    const angle=Math.atan2(g.lids[1][0][1]-g.lids[0].at(-1)[1],g.lids[1][0][0]-g.lids[0].at(-1)[0]);
    g.lids.forEach((lid,i)=>{
      const size=distance(lid[0],lid.at(-1)),sign=i===0?1:-1;
      if(size<3)return;
      const center=lid[Math.floor(lid.length/2)];
      if(p.category==='cheek'){
        const cheek=g.cheeks[i];
        soft(ctx,cheek,size*.91,size*.47,angle+sign*.28,p.color,amount*.56,'multiply');
        soft(ctx,cheek,size*.9,size*.43,angle+sign*.28,p.color,amount*.48,'source-over');
        if(p.finish==='水光')soft(ctx,between(cheek,center,.15),size*.52,size*.22,angle+sign*.27,'#ffeee4',amount*.15,'screen');
        if(p.finish==='珠光')soft(ctx,between(cheek,center,.14),size*.61,size*.17,angle+sign*.25,'#ffdb9f',amount*.2,'screen');
      }else if(p.category==='contour'){
        const mid=between(g.cheeks[i],g.nose,.27);
        const ax=Math.cos(angle),ay=Math.sin(angle);
        const at=(x,y)=>[mid[0]+size*(x*ax-y*ay),mid[1]+size*(x*ay+y*ax)];
        soft(ctx,at(-sign*.28,.23),size*.81,size*.255,angle+sign*.46,p.color,amount*.74,'multiply');
        soft(ctx,at(-sign*.32,.22),size*.69,size*.23,angle+sign*.46,p.color,amount*.14,'source-over');
        soft(ctx,between(g.nose,lid[i?0:lid.length-1],.43),size*.102,size*.41,
          angle-sign*.22,p.color,amount*.27,'multiply');
      }else{
        soft(ctx,between(g.cheeks[i],lid[i?lid.length-1:0],.27),size*.69,size*.195,
          angle+sign*.35,p.color,amount*.76,'screen');
        if(!i)soft(ctx,g.nose,size*.15,size*.15,angle,p.color,amount*.59,'screen');
      }
    });
  }
  const eyeKeys=['eye','liner','brow','lash'];
  function guide(source,g,key,layer,overlay){
    if(key!=='lip'&&!eyeKeys.includes(key))
      return Complexion.guide(source,g,layer.strokes,overlay);
    overlay.width=source.width;overlay.height=source.height;
    if(!layer.strokes?.length)return;
    const ctx=overlay.getContext('2d');
    if(key==='lip'){
      const region=lipMask(ctx,g,layer.edge);
      if(!region)return;
      ctx.drawImage(scratch,region.x,region.y);
    }else Eyes.paint(ctx,g,productById(layer.id),1,layer.pattern,null,true);
    Brush.composite(ctx,g,layer.strokes,key);
    ctx.save();ctx.globalCompositeOperation='source-in';ctx.fillStyle='#af1a6ac4';
    ctx.fillRect(0,0,overlay.width,overlay.height);ctx.restore();
  }
  const order=['foundation','contour','cheek','eye','liner','lash','brow','glow','lip'];
  function render(source,target,geo,layers,light='original',draft=null) {
    if(target.width!==source.width)target.width=source.width;
    if(target.height!==source.height)target.height=source.height;
    const ctx=target.getContext('2d',{willReadFrequently:true});
    // During a drag, layers below the tool are fixed. Reuse those pixels,
    // sampling the untouched source for skin tone and applying light last.
    const start=draft?order.indexOf(draft.key):0;
    if(start>0&&geo){
      if(!draft.under){
        draft.under=canvas();
        const before=Object.fromEntries(order.slice(0,start).map(key=>[key,layers[key]]));
        render(source,draft.under,geo,before);
      }
      ctx.drawImage(draft.under,0,0);
    }else ctx.drawImage(source,0,0);
    if(!geo){Light.apply(target,light);return}
    for(const key of order.slice(start)){
      const layer=layers[key];
      if(!layer?.level||layer.hidden||layer.strokes?.length===0)continue;
      const p=productById(layer.id);
      if(!p)continue;
      if(key==='lip')lipstick(ctx,geo,p,layer);
      else if(eyeKeys.includes(key))Eyes.paint(ctx,geo,p,layer.level/100,layer.pattern,layer.strokes);
      else if(key==='foundation'||layer.strokes)Complexion.apply(source,ctx,geo,p,layer.level/100,layer.strokes);
      else powders(ctx,geo,p,layer.level/100);
    }
    Light.apply(target,light);
  }
  return {geometry,manual,example,render,guide,clamp};
})();
