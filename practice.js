'use strict';
// Only normalized brush movements explicitly saved as part of a look persist.
// Discard malformed localStorage entries rather than applying them all over.
function validStrokes(strokes){
  return Array.isArray(strokes)&&strokes.length<=256&&strokes.every(s=>
    s&&Brush.tools.includes(s.tool)&&Number.isFinite(s.r)&&s.r>=.01&&s.r<=.25&&
    Array.isArray(s.points)&&s.points.length>=2&&s.points.length<=4096&&s.points.length%2===0&&
    s.points.every(n=>Number.isFinite(n)&&Math.abs(n)<=2.01));
}
const patterns={soft:'日常晕染',wing:'眼尾加深',smoke:'烟熏'};
const Practice=(()=>{
  // Sequence doubles as a short, optional lesson. The user can jump to
  // any category, or mix automatic and hand-painted layers in one look.
  const lessons={
    foundation:[14,'粉扑','粉底刷','从面中少量点拍，向两颊外侧铺开。','换小号刷，带过鼻翼和嘴角。'],
    contour:[10,'点按','修容刷','从耳前向颧骨下方轻扫，停在眼尾下方。','轻扫下颌线，再向上晕开。'],
    cheek:[13,'点拍','腮红刷','轻点笑肌外侧，朝太阳穴方向扫开。','两侧少量叠色，晕开边界。'],
    glow:[7,'点亮','高光刷','轻扫颧骨上缘，少量点亮鼻尖。','缩小笔触，沿鼻梁短短扫过。'],
    brow:[5,'点补','眉笔','顺着眉毛生长方向，从眉中向眉尾短画。','眉头留浅，顺毛流补空隙。'],
    eye:[8,'点染','眼影刷','在上眼皮轻铺一层，避开眼球。','加深眼尾，再沿眼窝轻轻晕开。'],
    liner:[3,'点填','眼线笔','沿上睫毛根部，从眼中向眼尾短画。','小笔触补齐睫毛间隙，眼尾轻提。'],
    lash:[6,'点刷','睫毛刷','贴近上睫毛根部，向上轻刷。','在外眼角多刷一次，拉长睫毛。'],
    lip:[5,'点涂','唇刷','沿唇峰勾边，从嘴角向唇中描画。','填满下唇，叠涂唇中或晕开唇缘。']
  };
  const order=Object.keys(lessons);
  const next=()=>order[(order.indexOf(category)+1)%order.length];
  let editing=false,tool='puff',stroke=null,pointer=null,raf=0;
  function teach(){
    const steps=lessons[category];
    const tip=!$('coverageMap').hidden?'玫红色标出当前这一层的笔触，不会导出。':
      tool==='blend'?'轻扫已有笔触的边缘，柔化过渡。':
      tool==='erase'?'擦去这层多余的颜色，其他彩妆会保留。':
      steps[layers[category]?.strokes?.length?4:3];
    $('lesson').textContent=CATEGORIES[category].label+' · '+tip;
  }
  function finish(){
    pointer=null;stroke=null;
    $('halo').hidden=true;
    if(raf){cancelAnimationFrame(raf);raf=0;render()}
  }
  function preview(){
    if(!editing||$('coverageMap').hidden)return;
    if(geo&&layers[category]?.strokes)Makeup.guide(base,geo,category,layers[category],$('coverageMap'));
  }
  function close(){
    finish();
    if(editing){editing=false;toggleZoom(false)}
    $('coverageMap').hidden=true;
    $('inspect').setAttribute('aria-pressed','false');
    $('inspect').textContent='查看覆盖';
    $('kit').hidden=$('pad').hidden=true;
    stage.classList.remove('painting');
  }
  // Merely visiting another category shouldn't discard a previous auto coat.
  function leaveBlank(key){
    const layer=layers[key];
    if(layer?.strokes?.length!==0)return;
    if(layer.resumeAuto){delete layer.strokes;delete layer.resumeAuto}
    else delete layers[key];
  }
  function open(key=category){
    if(manual||!geo)return toast('请先完成五官定位');
    if(mode==='camera')capture();
    finish();toggleSplit(false);
    const old=layers[key],first=products(key)[0];
    const p=productById(old?.id||memory[key])||
      (key==='foundation'&&Complexion.rank(Complexion.analyse(base,geo))[0])||first;
    if(!old?.strokes||!old.level||old.hidden){
      remember();
      layers[key]={...old,id:p.id,level:old?.level||CATEGORIES[key].strength,strokes:old?.strokes||[]};
      if(old?.level&&!old.strokes)layers[key].resumeAuto=true;
      delete layers[key].hidden;
    }
    if(editing&&category!==key)leaveBlank(category);
    memory[key]=p.id;category=key;editing=key;
    const [size,round,flat]=lessons[key];
    tool=['liner','brow','lash','lip'].includes(key)?'brush':'puff';
    for(const b of $('brushes').querySelectorAll('[data-tool]')){
      if(b.dataset.tool==='puff'||b.dataset.tool==='brush')
        b.lastChild.textContent=b.dataset.tool==='puff'?round:flat;
      b.setAttribute('aria-pressed',String(b.dataset.tool===tool));
    }
    $('radius').value=size;$('radiusText').textContent=size;
    $('nextProduct').textContent='下一步 · '+CATEGORIES[next()].label+' ›';
    toggleZoom(['lip','eye','liner','lash','brow'].includes(key));
    refresh();
    if(stage.getBoundingClientRect().top<0||$('kit').getBoundingClientRect().bottom>innerHeight)
      stage.scrollIntoView({block:'start'});
  }
  function sync(){
    const local=!!layers[category]?.strokes;
    if(editing&&(editing!==category||!local||manual||mode==='camera'))close();
    $('baseMode').hidden=false;
    $('autoBase').textContent=category==='foundation'?'一键全脸':category==='lip'?'一键满唇':'一键上妆';
    const full=category!=='lip'||(layers.lip?.style||'full')==='full';
    $('autoBase').setAttribute('aria-pressed',String(!!(!local&&full&&active(category))));
    $('handBase').setAttribute('aria-pressed',String(local));
    $('practice')?.setAttribute('aria-pressed',String(!!editing));
    $('handBase').textContent=editing?'手动上妆':mode==='camera'?'定格后手涂':local?'继续涂抹':'手动上妆';
    $('kit').hidden=$('pad').hidden=!editing;
    stage.classList.toggle('painting',!!editing);
    $('wipe').disabled=!layers[category]?.strokes?.length;
    $('edgeTune').hidden=$('lipTune').hidden=category!=='lip';$('eyeTune').hidden=category!=='eye';
    $('smoothing').value=layers.lip?.smoothing??68;
    $('smoothText').textContent=$('smoothing').value+'%';
    $('lipEdge').value=layers.lip?.edge??0;
    edgeLabel();
    for(const b of $('patterns').children)b.setAttribute('aria-pressed',String((layers.eye?.pattern||'soft')===b.dataset.pattern));
    if(editing)teach();
  }
  function edgeLabel(){
    const amount=Number($('lipEdge').value);
    $('edgeText').textContent=amount?(amount>0?'外扩 ':'内收 ')+Math.abs(amount)+'%':'默认';
  }
  function position(e){
    const rect=$('pad').getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    const [a,b]=Brush.axis(geo,category);
    const radius=Number($('radius').value)/100;
    const d=2*Math.hypot(a[0]-b[0],a[1]-b[1])*radius*rect.width/base.width;
    $('halo').hidden=false;
    Object.assign($('halo').style,{left:x+'px',top:y+'px',width:d+'px',height:(tool==='brush'?d*.68:d)+'px'});
    return Brush.point(geo,x*base.width/rect.width,y*base.height/rect.height,category);
  }
  function queue(){
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()});
  }
  function bind(){
    $('handBase').onclick=()=>open();
    $('nextProduct').onclick=()=>open(next());
    $('autoBase').onclick=()=>{
      const old=layers[category];
      if(active(category)&&!old.strokes&&(category!=='lip'||(old.style||'full')==='full'))return;
      close();remember();
      const layer={...old,id:memory[category],level:old?.level||CATEGORIES[category].strength};
      delete layer.strokes;delete layer.hidden;delete layer.resumeAuto;
      if(category==='lip')layer.style='full';
      layers[category]=layer;
      refresh();
    };
    $('donePaint').onclick=()=>{
      close();
      leaveBlank(category);refresh();
    };
    $('inspect').onclick=()=>{
      const on=$('coverageMap').hidden;
      $('coverageMap').hidden=!on;
      $('inspect').setAttribute('aria-pressed',String(on));
      $('inspect').textContent=on?'查看妆效':'查看覆盖';
      sync();preview();
    };
    $('wipe').onclick=()=>{finish();remember();delete layers[category].resumeAuto;layers[category].strokes=[];refresh()};
    $('brushes').onclick=e=>{
      const b=e.target.closest('[data-tool]');
      if(!b)return;
      tool=b.dataset.tool;
      for(const btn of $('brushes').querySelectorAll('[data-tool]'))btn.setAttribute('aria-pressed',String(b===btn));
      teach();
    };
    $('radius').oninput=()=>{$('radiusText').textContent=$('radius').value};
    const pad=$('pad');
    pad.onpointerdown=e=>{
      if(!editing||!geo||pointer!==null||e.button!==0)return;
      const marks=layers[category].strokes;
      if(marks.length>=256)return toast('已达 256 笔，可撤销或清空重画');
      if(!marks.length&&(tool==='blend'||tool==='erase'))return toast('请先用前两种工具上妆');
      if(!layers[category].level)return toast('请先调高上妆浓度');
      const mark={tool,r:Number($('radius').value)/100,points:[]};
      if(!Brush.add(mark,position(e)))return;
      e.preventDefault();pad.setPointerCapture(e.pointerId);
      remember();delete layers[category].resumeAuto;pointer=e.pointerId;stroke=mark;marks.push(mark);
      $('wipe').disabled=false;updateLevel();
      queue();
    };
    pad.onpointermove=e=>{
      if(!editing||!geo||(pointer!==null&&pointer!==e.pointerId))return;
      const pt=position(e);
      if(stroke&&Brush.add(stroke,pt))queue();
    };
    pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
      if(pointer===e.pointerId){finish();teach()}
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
    $('lipEdge').oninput=()=>{
      if(!tuning){remember();tuning=true}
      layers.lip={...layers.lip,id:memory.lip,level:layers.lip?.level||76,edge:Number($('lipEdge').value)};
      edgeLabel();updateLevel();render();
    };
    $('lipEdge').onchange=()=>{tuning=false;refresh()};
    $('patterns').onclick=e=>{
      const pattern=e.target.dataset.pattern;
      if(!Object.hasOwn(patterns,pattern))return;
      remember();
      layers.eye={...layers.eye,id:memory.eye,level:layers.eye?.level||CATEGORIES.eye.strength,pattern};
      refresh();
    };
    $('recipes').onclick=recipes;
  }
  return {bind,open,close,sync,finish,preview,isEditing:()=>!!editing};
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
