'use strict';
// Store brush marks in a face-aligned plane. One unit is the distance
// between the outer eye corners, or two mouth widths for lipstick. Coordinates never contain source pixels.
const Brush=(()=>{
  const size=512, unit=size/2;
  const tools=['puff','brush','blend','erase'];
  const cache=new WeakMap(),buffer=new Float32Array(size*size);
  function createPlane(){
    const plane=document.createElement('canvas');
    plane.width=plane.height=size;
    const ctx=plane.getContext('2d',{willReadFrequently:true});
    return {plane,ctx,raster:ctx.createImageData(size,size),coverage:new Float32Array(size*size),completed:0,tail:0};
  }
  function axis(g,key){
    if(key!=='lip')return [g.anchors[6],g.anchors[9]];
    const [[x,y],[u,v]]=g.anchors;
    return [[x-(u-x)/2,y-(v-y)/2],[u+(u-x)/2,v+(v-y)/2]];
  }
  function point(g,x,y,key){
    const [[a,b],[c,d]]=axis(g,key);
    const w=c-a,h=d-b,n=w*w+h*h;
    if(n<16)return null;
    const u=x-(a+c)/2,v=y-(b+d)/2;
    return [Math.round((u*w+v*h)/n*1024)/1024,Math.round((v*w-u*h)/n*1024)/1024];
  }
  function stamp(coverage,tool,cx,cy,r,precise,angle,pressure){
    const x0=Math.max(0,Math.floor(cx-r)),y0=Math.max(0,Math.floor(cy-r));
    const x1=Math.min(size,Math.ceil(cx+r)),y1=Math.min(size,Math.ceil(cy+r));
    const step=Math.max(1,Math.round(r*.26));
    if(tool==='blend'){
      const from=Math.max(0,y0-step)*size,to=Math.min(size,y1+step)*size;
      if(from>=to)return;
      buffer.set(coverage.subarray(from,to),from);
    }
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const weight=tool==='puff' ? (precise ? .76 : .52) : tool==='brush' ? (precise ? .57 : .27) : .96;
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const idx=j*size+i,dx=(i-cx)/r,dy=(j-cy)/r;
      const cross=dy*cos-dx*sin;
      const q=dx*dx+dy*dy+(tool==='brush'?1.15*cross*cross:0);
      if(q>=1)continue;
      const a=weight*pressure*(1-q)**(precise&&tool!=='blend'?1.15:2),old=coverage[idx];
      if(tool==='erase')coverage[idx]=old*(1-a);
      else if(tool==='blend'){
        if(i<step||i>=size-step||j<step||j>=size-step)continue;
        let sum=0;
        for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)sum+=buffer[idx+(y*size+x)*step];
        coverage[idx]=old+a*(sum/9-old);
      }else coverage[idx]=old+a*(1-old);
    }
  }
  function composite(mask,g,strokes,key){
    // Appends reuse previously stamped pixels. Undo and redo replace the
    // array, so replay is deterministic even for strokes using the blender.
    let state=cache.get(strokes);
    if(!state||state.completed>strokes.length){
      state=createPlane();cache.set(strokes,state);
    }
    const {ctx,plane,coverage,raster,completed,tail}=state;
    if(strokes.length!==completed||tail!==(strokes.at(-1)?.points.length||0)){
      const precise=['lip','liner','lash','brow'].includes(key);
      for(let k=Math.max(0,completed-1);k<strokes.length;k++){
        const {tool,r,points,flow,pressures}=strokes[k];
        for(let j=k===completed-1?tail:0;j<points.length;j+=2){
          // Look backwards only so replay and incremental drawing agree.
          const back=Math.max(0,j-6);
          const angle=flow&&j?Math.atan2(points[j+1]-points[back+1],points[j]-points[back]):0;
          const force=pressures?.[j/2]??1;
          stamp(coverage,tool,(points[j]+1)*unit,(points[j+1]+.8)*unit,
            r*unit*(.69+.31*force),precise,angle,.3+.7*force);
        }
        state.tail=points.length;
      }
      state.completed=strokes.length;
      for(let i=0;i<coverage.length;i++)raster.data[i*4+3]=coverage[i]*255;
      ctx.putImageData(raster,0,0);
    }
    const [[a,b],[c,d]]=axis(g,key);
    mask.save();mask.filter='none';mask.globalCompositeOperation='destination-in';
    mask.translate((a+c)/2,(b+d)/2);
    mask.transform((c-a)/unit,(d-b)/unit,(b-d)/unit,(c-a)/unit,0,0);
    mask.drawImage(plane,-unit,-unit*.8);mask.restore();
  }
  // Conservative screen-space bounds include interpolation at the edges
  // of the brush plane. Skip untouched areas even in a multi-layer look.
  function bounds(g,strokes,key,x,y,w,h){
    const [[a,b],[c,d]]=axis(g,key),dx=c-a,dy=d-b;
    const span=Math.hypot(dx,dy),cx=(a+c)/2,cy=(b+d)/2;
    let left=x+w,top=y+h,right=x,bottom=y;
    for(const {r,points} of strokes){
      const pad=span*(r+3/unit)+5;
      for(let i=0;i<points.length;i+=2){
        const u=cx+dx*points[i]-dy*points[i+1],v=cy+dy*points[i]+dx*points[i+1];
        left=Math.min(left,u-pad);right=Math.max(right,u+pad);
        top=Math.min(top,v-pad);bottom=Math.max(bottom,v+pad);
      }
    }
    left=Math.max(x,Math.floor(left));top=Math.max(y,Math.floor(top));
    right=Math.min(x+w,Math.ceil(right));bottom=Math.min(y+h,Math.ceil(bottom));
    return [left,top,right-left,bottom-top];
  }
  // Distance-driven resampling keeps opacity independent of pointer event rate.
  function add(stroke,pt,pressure=1){
    if(!pt||pt.some(x=>!Number.isFinite(x)||Math.abs(x)>2))return false;
    const {points,r,tool,pressures}=stroke;
    const force=Number.isFinite(pressure)?Math.round(Math.min(1,Math.max(0,pressure))*100)/100:1;
    if(!points.length){points.push(...pt);pressures?.push(force);return true}
    const x=points.at(-2),y=points.at(-1),dx=pt[0]-x,dy=pt[1]-y,dist=Math.hypot(dx,dy);
    const step=r*(tool==='puff' ? .52 : tool==='blend' ? .22 : .25);
    if(dist<step||points.length>=4096)return false;
    const last=pressures?.at(-1)??1;
    for(let i=step;i<=dist&&points.length<4096;i+=step){
      points.push(x+dx*i/dist,y+dy*i/dist);
      pressures?.push(Math.round(100*(last+(force-last)*i/dist))/100);
    }
    return true;
  }
  return {point,composite,add,tools,axis,bounds};
})();
