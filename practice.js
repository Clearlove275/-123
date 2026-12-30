'use strict';
// Only normalized brush movements explicitly saved as part of a look persist.
// Discard malformed localStorage entries rather than applying them all over.
function validStrokes(strokes){
  return Array.isArray(strokes)&&strokes.length<=256&&strokes.every(s=>
    s&&Brush.tools.includes(s.tool)&&Number.isFinite(s.r)&&s.r>=.03&&s.r<=.25&&
    Array.isArray(s.points)&&s.points.length>=2&&s.points.length<=4096&&s.points.length%2===0&&
    s.points.every(n=>Number.isFinite(n)&&Math.abs(n)<=2.01));
}
const patterns={soft:'日常晕染',wing:'眼尾加深',smoke:'烟熏'};
const Practice=(()=>{
  const lessons={
    puff:'在双颊内侧轻点，少量多次向外拍开。鼻翼换小号粉扑。',
    brush:'从面中向发际线短距离扫开，留下薄薄一层。',
    blend:'沿已上妆的边缘轻扫，让粉底与周围肤色自然过渡。',
    erase:'在涂多的位置轻擦。也可以用下方撤销恢复上一笔。'
  };
  let editing=false,tool='puff',stroke=null,pointer=null,raf=0;
  function finish(){
    pointer=null;stroke=null;
    $('halo').hidden=true;
    if(raf){cancelAnimationFrame(raf);raf=0;render()}
  }
  function preview(){
    if(!editing||$('coverageMap').hidden)return;
    Complexion.guide(base,geo,layers.foundation?.strokes,$('coverageMap'));
  }
  function close(){
    finish();editing=false;
    $('coverageMap').hidden=true;
    $('inspect').setAttribute('aria-pressed','false');
    $('inspect').textContent='查看覆盖';
    $('kit').hidden=$('pad').hidden=true;
    stage.classList.remove('painting');
  }
  function open(){
    if(manual||!geo)return toast('请先完成五官定位');
    if(mode==='camera')capture();
    toggleSplit(false);toggleZoom(false);
    const old=layers.foundation;
    const candidate=Complexion.rank(Complexion.analyse(base,geo))[0];
    const p=productById(old?.id||memory.foundation)||candidate||products('foundation')[0];
    if(!old?.strokes||!old.level){
      remember();
      layers.foundation={id:p.id,level:old?.level||CATEGORIES.foundation.strength,strokes:old?.strokes||[]};
    }
    memory.foundation=p.id;category='foundation';editing=true;
    refresh();
    if(stage.getBoundingClientRect().top<0||$('kit').getBoundingClientRect().bottom>innerHeight)
      stage.scrollIntoView({block:'start'});
  }
  function sync(){
    const local=!!layers.foundation?.strokes;
    if(category!=='foundation'||!local||manual||mode==='camera')close();
    $('baseMode').hidden=category!=='foundation';
    $('autoBase').setAttribute('aria-pressed',String(!local&&active('foundation')));
    $('handBase').setAttribute('aria-pressed',String(local));
    $('handBase').textContent=editing?'手动上妆':local?'继续涂抹':mode==='camera'?'定格后手涂':'手动上妆';
    $('kit').hidden=$('pad').hidden=!editing;
    stage.classList.toggle('painting',editing);
    $('wipe').disabled=!layers.foundation?.strokes?.length;
    $('lipTune').hidden=category!=='lip';$('eyeTune').hidden=category!=='eye';
    $('smoothing').value=layers.lip?.smoothing??68;
    $('smoothText').textContent=$('smoothing').value+'%';
    for(const b of $('patterns').children)b.setAttribute('aria-pressed',String((layers.eye?.pattern||'soft')===b.dataset.pattern));
    $('lesson').textContent=$('coverageMap').hidden?lessons[tool]:'玫红色表示笔触范围，颜色越深叠加越多。提示色不会导出。';
  }
  function position(e){
    const rect=$('pad').getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    const a=geo.anchors[6],b=geo.anchors[9];
    const radius=Number($('radius').value)/100;
    const d=2*Math.hypot(a[0]-b[0],a[1]-b[1])*radius*rect.width/base.width;
    $('halo').hidden=false;
    Object.assign($('halo').style,{left:x+'px',top:y+'px',width:d+'px',height:(tool==='brush'?d*.68:d)+'px'});
    return Brush.point(geo,x*base.width/rect.width,y*base.height/rect.height);
  }
  function queue(){
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()});
  }
  function bind(){
    $('handBase').onclick=open;
    $('autoBase').onclick=()=>{
      if(active('foundation')&&!layers.foundation.strokes)return;
      close();remember();
      layers.foundation={id:memory.foundation,level:layers.foundation?.level||CATEGORIES.foundation.strength};
      refresh();
    };
    $('donePaint').onclick=()=>{
      close();
      if(!layers.foundation?.strokes?.length)remove('foundation');else refresh();
    };
    $('inspect').onclick=()=>{
      const on=$('coverageMap').hidden;
      $('coverageMap').hidden=!on;
      $('inspect').setAttribute('aria-pressed',String(on));
      $('inspect').textContent=on?'查看妆效':'查看覆盖';
      sync();preview();
    };
    $('wipe').onclick=()=>{finish();remember();layers.foundation.strokes=[];refresh()};
    $('brushes').onclick=e=>{
      const b=e.target.closest('[data-tool]');
      if(!b)return;
      tool=b.dataset.tool;
      for(const btn of $('brushes').querySelectorAll('[data-tool]'))btn.setAttribute('aria-pressed',String(b===btn));
      $('lesson').textContent=$('coverageMap').hidden?lessons[tool]:'玫红色表示笔触范围，颜色越深叠加越多。提示色不会导出。';
    };
    $('radius').oninput=()=>{$('radiusText').textContent=$('radius').value};
    const pad=$('pad');
    pad.onpointerdown=e=>{
      if(!editing||!geo||pointer!==null||e.button!==0)return;
      const marks=layers.foundation.strokes;
      if(marks.length>=256)return toast('已达 256 笔，可撤销或清空重画');
      if(!marks.length&&(tool==='blend'||tool==='erase'))return toast('请先用粉扑或刷子上妆');
      if(!layers.foundation.level)return toast('请先调高上妆浓度');
      const mark={tool,r:Number($('radius').value)/100,points:[]};
      if(!Brush.add(mark,position(e)))return;
      e.preventDefault();pad.setPointerCapture(e.pointerId);
      remember();pointer=e.pointerId;stroke=mark;marks.push(mark);
      $('wipe').disabled=false;
      queue();
    };
    pad.onpointermove=e=>{
      if(!editing||!geo||(pointer!==null&&pointer!==e.pointerId))return;
      const pt=position(e);
      if(stroke&&Brush.add(stroke,pt))queue();
    };
    pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
      if(pointer===e.pointerId)finish();
    };
    pad.onpointerleave=()=>{if(!stroke)$('halo').hidden=true};
    window.addEventListener('blur',finish);
    let tuning=false;
    $('smoothing').oninput=()=>{
      if(!tuning){remember();tuning=true}
      const value=Number($('smoothing').value);
      layers.lip={...layers.lip,id:memory.lip,level:layers.lip?.level||76,smoothing:value};
      $('smoothText').textContent=value+'%';updateLevel();render();
    };
    $('smoothing').onchange=()=>{tuning=false;refresh()};
    $('patterns').onclick=e=>{
      const pattern=e.target.dataset.pattern;
      if(!Object.hasOwn(patterns,pattern))return;
      remember();
      layers.eye={id:memory.eye,level:layers.eye?.level||CATEGORIES.eye.strength,pattern};
      refresh();
    };
    $('recipes').onclick=recipes;
  }
  return {bind,open,close,sync,finish,preview};
})();

// Follow large movements and blinks immediately, filter subpixel jitter
// only between consecutive detections in one video session.
function steadyFace(face,last,dt){
  if(!face||!last||face.length!==last.length||dt>180)return face;
  const span=Math.max(.02,Math.hypot(face[33].x-face[263].x,face[33].y-face[263].y));
  const floor=1-Math.exp(-Math.max(8,dt)/77);
  return face.map((p,i)=>{
    const q=last[i],dx=p.x-q.x,dy=p.y-q.y;
    const gain=Math.min(1,floor+Math.hypot(dx,dy)*21/span);
    return {x:q.x+dx*gain,y:q.y+dy*gain};
  });
}

function recipes(){
  if(!geo||manual)return toast('请先完成五官定位');
  const {snap,fixed}=snapshot();
  const baseShade=Complexion.rank(Complexion.analyse(snap,fixed))[0];
  const sets=[
    ['雾粉通勤','柔雾玫瑰 · 自然眉眼','soft',[
      ['lip','Dior','720',72],['eye','M·A·C','Haux',48],['cheek','NARS','900',36],['brow','CHANEL','808',46],['lash','YSL','Brown',54]]],
    ['杏金日落','暖杏珠光 · 棕色眼尾','wing',[
      ['lip','M·A·C','Chili',69],['eye','M·A·C','Amber Lights',76],['cheek','NARS','777',47],['contour','Armani','90',32],['liner','CHANEL','20',61],['glow','Dior','001',36]]],
    ['丝绒红毯','复古红唇 · 深棕烟熏','smoke',[
      ['lip','Dior','999',92],['eye','M·A·C','Espresso',68],['cheek','NARS','888',30],['liner','CHANEL','88',74],['lash','YSL','Black',80],['contour','CHANEL','390',48]]]
  ];
  openDialog('推荐妆容','<div id="looksGrid"></div><p class="caption">整套试用会替换当前彩妆，可撤销。'+
    (layers.foundation?'保留当前底妆与笔触。':baseShade?'底妆搭配原图肤色的近似色。':'取样条件不足，本次不加底妆。')+'</p>',true);
  for(const [name,desc,pattern,items] of sets){
    const look={};
    if(layers.foundation)look.foundation=layers.foundation;
    else if(baseShade)look.foundation={id:baseShade.id,level:45};
    for(const [key,brand,code,level] of items)look[key]={id:key+'-'+brand+'-'+code,level};
    look.eye.pattern=pattern;
    const b=document.createElement('button');
    b.innerHTML='<canvas></canvas><span><strong>'+name+'</strong><small>'+desc+'</small><i>试用整套</i></span>';
    Makeup.render(snap,b.querySelector('canvas'),fixed,look,scene);
    b.onclick=()=>{
      remember();layers=cleanLook(look);category='lip';toggleSplit(false);syncHistory();modal.close();
      toast('已试用「'+name+'」，可在当前妆容里逐件调整');
    };
    $('looksGrid').append(b);
  }
}
