'use strict';
const $=id=>document.getElementById(id);
const canvas=()=>document.createElement('canvas');
const base=canvas(),painted=$('painted'),video=$('live'),stage=$('stage'),modal=$('modal');
let scene='original';
const ctx=base.getContext('2d',{willReadFrequently:true});
const memory={lip:PRODUCTS[0].id},historyStack=[],redoStack=[];
const wearNames={full:'满唇',gradient:'渐变',bitten:'咬唇'};
const looksKey='mirror.looks.v1';
let looks=[];
let category='lip', layers={lip:{id:memory.lip,level:76}}, geo=null, mode='demo';
let favorites=[], zoom=false,split=false,manual=null,handleStep=0,realigning=null;
let generation=0,stream=null,frame=0,tracker=null,detectorRequest=null;
let toastTimer, warnTimer;
try{favorites=JSON.parse(localStorage.getItem('mirror.v1')||'[]').filter(productById)}catch{}
function cleanLook(input){
  const selection={};
  for(const cat of Object.keys(CATEGORIES)){
    const item=input?.[cat];
    if(productById(item?.id)?.category!==cat||!Number.isInteger(item.level)||item.level<1||item.level>100)continue;
    if(item.strokes!==undefined&&!validStrokes(item.strokes))continue;
    selection[cat]={id:item.id,level:item.level};
    if(item.strokes)selection[cat].strokes=JSON.parse(JSON.stringify(item.strokes));
    if(cat==='lip'&&Number.isFinite(item.edge)&&Math.abs(item.edge)<=3)selection[cat].edge=item.edge;
    if(cat==='eye'&&Object.hasOwn(patterns,item.pattern))selection[cat].pattern=item.pattern;
    if(cat==='lip'&&Object.hasOwn(wearNames,item.style))selection[cat].style=item.style;
  }
  return selection;
}
try{
  const local=JSON.parse(localStorage.getItem(looksKey)||'[]');
  if(Array.isArray(local))looks=local.filter(o=>typeof o?.name==='string')
    .map(o=>({name:o.name.slice(0,32),layers:cleanLook(o.layers)}))
    .filter(o=>Object.keys(o.layers).length);
}catch{}
const current=()=>productById(memory[category]);
const products=cat=>PRODUCTS.filter(p=>p.category===cat);
const active=key=>layers[key]&&!layers[key].hidden&&layers[key].level>0;
const dot=p=>'<span class="dot" data-f="'+p.finish+'" style="--color:'+p.color+'"></span>';
const demo=new Image();
const label={demo:'示范模特',photo:'我的照片',camera:'实时相机',capture:'相机定格'};
function toast(text) {
  clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,2800);
}
function hint(text='',delay=0) {
  clearTimeout(warnTimer);$('hint').hidden=!text;$('hint').textContent=text;
  if(delay)warnTimer=setTimeout(()=>hint(),delay);
}
function remember(){
  historyStack.push(JSON.stringify(layers));if(historyStack.length>40)historyStack.shift();
  redoStack.length=0;
  $('undo').disabled=false;$('redo').disabled=true;
}
function travel(from,to){
  Practice.finish();
  if(!from.length)return;
  to.push(JSON.stringify(layers));
  layers=JSON.parse(from.pop());
  syncHistory();
}
let draft=null;
function render(){
  if(!Practice.isEditing())draft=null;
  else if(draft?.key!==category||draft.geo!==geo)draft={key:category,geo};
  Makeup.render(base,painted,geo,layers,scene,draft);
  Practice.preview();
  if(split)Makeup.render(base,$('base'),null,{},scene);
}
function setScene(key){
  if(!Object.hasOwn(Light.profiles,key))return;
  scene=key;
  $('lightName').textContent=Light.profiles[scene][0];
  $('light').classList.toggle('lit',scene!=='original');
  $('split').firstElementChild.textContent=scene==='original'?'原图':'妆前';
  render();
}
function sceneMenu(){
  const raw=canvas();
  Makeup.render(base,raw,geo,layers);
  const names=Object.keys(Light.profiles).filter(k=>k!=='original');
  openDialog('光照预览',
    '<div id="scenes">'+names.map(k=>'<button data-scene="'+k+'" aria-pressed="'+(k===scene)+'">'+
    '<canvas></canvas><span>'+Light.profiles[k][0]+'</span></button>').join('')+'</div>'+
    '<p class="caption">模拟画面色温和亮度。妆前与妆后使用同一光照，肤色选色始终参考拍摄原图。</p>'+
    '<button class="primary" id="originalLight">恢复原光</button>');
  const k=Math.min(1,480/Math.max(raw.width,raw.height));
  for(const b of $('scenes').children){
    const c=b.querySelector('canvas');
    c.width=Math.max(1,Math.round(k*raw.width));c.height=Math.max(1,Math.round(k*raw.height));
    c.getContext('2d',{willReadFrequently:true}).drawImage(raw,0,0,c.width,c.height);
    Light.apply(c,b.dataset.scene);
    b.onclick=()=>{setScene(b.dataset.scene);modal.close()};
  }
  $('originalLight').onclick=()=>{setScene('original');modal.close()};
}
function fit(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!base.width||!base.height||!w||!h)return;
  const isSample=mode==='demo';
  const scale=isSample?Math.min(Math.max(w/base.width,h/base.height),h*1.14/base.height,w*1.5/base.width):Math.min(w/base.width,h/base.height);
  let k=scale, x=base.width/2,y=base.height/2;
  if(zoom&&geo){
    const a=geo.anchors;
    const pts=category==='lip'?a.slice(0,2):['eye','brow','lash','liner'].includes(category)?a.slice(6):geo.cheeks;
    x=pts.reduce((sum,v)=>sum+v[0],0)/pts.length;
    y=pts.reduce((sum,v)=>sum+v[1],0)/pts.length;
    const width=Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0]));
    k=Math.min(scale*5,Math.max(scale*1.28,w*(Practice.isEditing() ? .76 : .57)/Math.max(1,width)));
    x=Makeup.clamp(x,w/2/k,Math.max(w/2/k,base.width-w/2/k));
    y=Makeup.clamp(y,h/2/k,Math.max(h/2/k,base.height-h/2/k));
  }
  const left=w/2-x*k,top=h/2-y*k,media=$('media');
  Object.assign(media.style,{width:base.width*k+'px',height:base.height*k+'px',
    left:left+'px',top:top+'px',transform:'none'});
  const cut=w*Number($('position').value)/100;
  stage.style.setProperty('--cut',$('position').value+'%');
  media.style.setProperty('--cut',Makeup.clamp((cut-left)/(base.width*k))*100+'%');
}
function refresh(){
  draft=null;
  const p=current(), list=products(category), cat=CATEGORIES[category];
  $('categories').innerHTML=['lip','foundation','cheek','eye','glow','brow','liner','lash','contour'].map(key=>[key,CATEGORIES[key]]).map(([key,c])=>
    '<button data-cat="'+key+'" aria-pressed="'+(key===category)+'" class="'+(key===category?'selected':active(key)?'worn':'')+'">'+icon(c.icon)+c.label+'</button>').join('')+
    '<button id="practice" title="手动涂抹'+cat.label+'">'+icon('puff')+'手涂</button>';
  $('practice').onclick=()=>Practice.open();
  Practice.sync();
  const brands=[...new Set(list.map(item=>item.brand))];
  $('brands').classList.toggle('expanded',brands.length>4);
  $('brands').innerHTML=brands.map(name=>
    '<button data-brand="'+name+'" class="'+(p.brand===name?'selected':'')+'" aria-pressed="'+(p.brand===name)+'">'+name+'</button>').join('');
  $('art').innerHTML=productArt(p);
  $('summary').innerHTML='<small>'+p.brand+' · '+p.title.split(' · ')[0]+'</small><button id="details" title="查看商品资料"><h1>'+shadeName(p)+'</h1></button><div class="desc"><span class="finish">'+p.finish+'</span>'+p.tone+'</div>';
  $('details').onclick=details;
  $('match').hidden=category!=='foundation';
  $('swatches').classList.toggle('range24',category==='foundation'&&p.brand==='Dior');
  $('item').classList.toggle('bottle',category==='foundation');
  $('heart').classList.toggle('chosen',favorites.includes(p.id));
  $('heart').setAttribute('aria-pressed',String(favorites.includes(p.id)));
  $('heart').title=favorites.includes(p.id)?'取消收藏':'收藏当前色号';
  $('heart').setAttribute('aria-label',$('heart').title);
  const shades=list.filter(item=>item.brand===p.brand);
  $('swatches').classList.toggle('named',shades.some(item=>item.code.length>10));
  $('swatches').innerHTML=shades.map(item=>{
    const name=shadeName(item)+' · '+item.finish+' · '+item.tone;
    const chosen=item.id===p.id&&active(category);
    return '<button aria-label="'+name+'" aria-pressed="'+chosen+'" title="'+name+'" class="'+(chosen?'selected':'')+'" data-swatch="'+item.id+'">'+dot(item)+'<span>'+item.code+'</span></button>';
  }).join('');
  $('off').textContent=(active(category)?'移除':'应用')+cat.label;
  $('remove').querySelector('span').innerHTML=icon(active(category)?'minus':cat.icon);
  $('undo').disabled=!historyStack.length;
  $('redo').disabled=!redoStack.length;
  $('wear').hidden=category!=='lip';
  for(const el of $('wear').children){
    el.setAttribute('aria-pressed',String((layers.lip?.style||'full')===el.dataset.style));
  }
  $('reset').disabled=!Object.keys(layers).length;
  $('level').style.setProperty('--tone',p.color);
  updateLevel();fit();render();
}
function updateLevel(){
  const val=active(category)?layers[category].level:0;
  $('level').value=val;$('percent').textContent=val+'%';
  $('level').style.setProperty('--percent',val+'%');
  const worn=Object.keys(layers).filter(key=>active(key)&&layers[key].strokes?.length!==0);
  $('count').textContent=worn.length;
  $('saveLook').disabled=!worn.length;
}
function choose(p,level,style) {
  if(!p)return;
  remember();category=p.category;memory[category]=p.id;
  const layer={...layers[category],id:p.id,level:level??(layers[category]?.level||CATEGORIES[category].strength)};
  if(category==='lip')layer.style=style||layers.lip?.style||'full';
  layers[category]=layer;
  refresh();
}
function remove(key){
  remember();delete layers[key];refresh();
}
function syncHistory() {
  for(const [key,layer] of Object.entries(layers))memory[key]=layer.id;
  if(!layers[category]&&Object.keys(layers).length)category=Object.keys(layers)[0];
  refresh();
}
function toggleFavorite(id) {
  const has=favorites.includes(id);
  favorites=has?favorites.filter(v=>v!==id):[id,...favorites];
  try{localStorage.setItem('mirror.v1',JSON.stringify(favorites));toast(has?'已取消收藏':'已加入我的收藏')}
  catch{toast('浏览器限制存储，收藏仅在本次打开期间有效')}
  refresh();
}
function openDialog(title,html,wide=false){
  $('heading').textContent=title;$('body').innerHTML=html;
  modal.classList.toggle('wide',wide);
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function details(){
  const p=current();
  const evidence=p.swatchURL?'<p>参考色 '+p.color+' 取自 <a href="'+p.swatchURL+'" target="_blank" rel="noopener noreferrer">品牌色样图</a> 中央区域。图片颜色与真人上脸存在差异。</p>':
    '<p>参考色 '+p.color+' 依据品牌公开色调描述估算，未经实物测色。</p>';
  const film=category==='lip'?'<p>唇纹与光泽随质地、用量和涂法一起变化。薄涂会透出更多原生唇色，叠涂会增加覆盖。</p>':'';
  openDialog('色号资料', '<div class="row">'+dot(p)+'<div><strong>'+p.brand+' · '+shadeName(p)+'</strong><small>'+p.title+' / '+p.finish+' / '+p.tone+
  '</small></div></div>'+film+evidence+'<p>品牌、系列及色号参考品牌公开资料。妆效及包装插画均为模拟，未做实物校准。'+(category==='glow'&&p.brand==='Dior'?'高光盘以混合色近似预览。':'')+
  '原有妆容、拍摄光线与屏幕显示都可能带来色差。</p><a href="'+p.source+'" target="_blank" rel="noopener noreferrer">查看 '+p.brand+' 官方系列页面 ↗</a>');
}
function collectionTabs(tab){
  return '<div class="seg collections"><button id="savedItems" aria-pressed="'+(tab==='favorites')+'">单品 · '+favorites.length+
    '</button><button id="savedLooks" aria-pressed="'+(tab==='looks')+'">搭配 · '+looks.length+'</button></div>';
}
function bindCollectionTabs(){
  $('savedItems').onclick=()=>listView('favorites');
  $('savedLooks').onclick=listLooks;
}
function persistLooks(){
  try{localStorage.setItem(looksKey,JSON.stringify(looks));return true}
  catch{return false}
}
function previewLook(selection){
  return Object.entries(selection).map(([key,layer])=>{
    const p=productById(layer.id);
    const style=key==='lip'?' · '+wearNames[layer.style||'full']+' · '+p.finish:
      key==='eye'?' · '+patterns[layer.pattern||'soft']:'';
    const technique=layer.strokes?' · 手涂 '+layer.strokes.length+' 笔':'';
    return '<div class="row">'+dot(p)+'<span><strong>'+p.brand+' · '+shadeName(p)+'</strong><small>'+
      CATEGORIES[key].label+' · '+layer.level+'%'+style+technique+'</small></span></div>';
  }).join('');
}
function saveLook(){
  const selection=cleanLook(layers);
  for(const key in selection)if(selection[key].strokes?.length===0)delete selection[key];
  if(!Object.keys(selection).length)return toast('请先选择一款彩妆');
  openDialog('保存搭配','<form id="lookForm"><label for="lookName">搭配名称</label>'+
    '<input id="lookName" maxlength="32" required placeholder="例如，通勤玫瑰妆" autocomplete="off">'+
    '<div id="lookPreview">'+previewLook(selection)+'</div>'+
    '<p>仅在此浏览器保存搭配与相对笔触，不保存人脸照片或五官定位点。</p><button type="submit" class="primary">存入我的收藏</button></form>');
  const input=$('lookName');
  input.focus();
  input.oninput=()=>input.setCustomValidity('');
  $('lookForm').onsubmit=e=>{
    e.preventDefault();
    const name=input.value.trim();
    if(!name||looks.some(o=>o.name===name)){
      input.setCustomValidity(name?'已有同名搭配，请换个名字':'请输入搭配名称');
      input.reportValidity();return;
    }
    looks.unshift({name,layers:selection});
    const ok=persistLooks();
    modal.close();toast(ok?'已保存到「我的收藏 · 搭配」':'浏览器限制存储，搭配仅在本次打开期间有效');
  };
}
function listLooks(){
  openDialog('我的收藏',collectionTabs('looks')+'<div id="list"></div>');
  bindCollectionTabs();
  if(!looks.length)$('list').innerHTML='<p>试好一套妆，点击「保存搭配」，下次就能在这里一键试回。</p>';
  for(const look of looks){
    const row=document.createElement('div');
    row.className='row lookRow';
    const values=Object.values(look.layers);
    row.innerHTML='<button class="pick"><span class="miniPalette">'+values.map(v=>dot(productById(v.id))).join('')+
      '</span><span><strong></strong><small></small></span></button><button class="applyLook">试用</button>';
    row.querySelector('strong').textContent=look.name;
    row.querySelector('small').textContent=values.map(v=>productById(v.id).code).join(' · ');
    const apply=()=>{
      remember();layers=cleanLook(look.layers);category=Object.keys(layers)[0];
      toggleSplit(false);syncHistory();modal.close();toast('已应用整套搭配，可撤销');
    };
    row.querySelector('.applyLook').onclick=apply;
    row.querySelector('.pick').onclick=()=>{
      openDialog('搭配详情','<button id="backLooks">‹ 返回搭配</button><h3 id="lookTitle"></h3>'+
        previewLook(look.layers)+'<div class="line"><button id="deleteLook">删除搭配</button>'+
        '<button class="primary" id="applyLook">试用整套</button></div>');
      $('lookTitle').textContent=look.name;
      $('backLooks').onclick=listLooks;
      $('applyLook').onclick=apply;
      $('deleteLook').onclick=()=>{
        $('deleteLook').textContent='确认删除这套搭配';
        $('deleteLook').onclick=()=>{
          looks=looks.filter(o=>o!==look);
          const ok=persistLooks();listLooks();
          if(!ok)$('list').insertAdjacentHTML('afterbegin','<p>浏览器限制存储，删除仅本次有效。</p>');
        };
      };
    };
    $('list').append(row);
  }
}
function listView(type){
  const search=type==='find',bag=type==='layers';
  openDialog(search?'搜索全部彩妆':bag?'当前妆容':'我的收藏',
    (search?'<input type="search" id="find" placeholder="搜索中英文品牌、色号或质地" aria-label="搜索">':bag?'':collectionTabs('favorites'))+'<div id="list"></div>');
  if(!search&&!bag)bindCollectionTabs();
  const clean=s=>s.replace(/\$/g,'s').normalize('NFD').toLowerCase().replace(/[.·#'’$\s\u0300-\u036f-]/g,'');
  const shortNames=new Map([['ct','Charlotte Tilbury'],['ud','Urban Decay'],['mac','M·A·C']]);
  function populate() {
    const terms=search?$('find').value.trim().split(/\s+/).map(clean):[];
    const items=search?PRODUCTS.filter(p=>{
      const text=clean([p.brand,brandAliases[p.brand],p.title,p.name,p.code,p.finish,p.tone,p.category==='lip'?'口红':'',CATEGORIES[p.category].label].join(' '));
      return terms.every(term=>shortNames.has(term)?p.brand===shortNames.get(term):text.includes(term));
    }):
      bag?Object.values(layers).filter(l=>l.strokes?.length!==0).map(l=>productById(l.id)):favorites.map(productById);
    $('list').innerHTML=items.map(p=>{
      const extra=bag?' · '+layers[p.category].level+'%'+(p.category==='lip'?' · '+wearNames[layers.lip.style||'full']:''):'';
      return '<div class="row"><button class="pick" data-apply="'+p.id+'">'+dot(p)+'<span><strong>'+p.brand+' · '+shadeName(p)+'</strong><small>'+CATEGORIES[p.category].label+' · '+p.finish+' · '+p.tone+extra+
      '</small></span></button>'+(search?'':'<button class="round" data-del="'+p.id+'" aria-label="移除 '+shadeName(p)+'">'+icon('close')+'</button>')+'</div>';
    }).join('')||'<p>'+(search?'暂未找到匹配的色号。试试「豆沙」或「999」。':bag?'还没有上妆，点选色号即可试妆。':'点击商品右上方的爱心，就能把色号保存在这台设备上。')+'</p>';
  }
  if(search){$('find').oninput=populate;$('find').focus()}
  $('list').onclick=e=>{
    const btn=e.target.closest('button');if(!btn)return;
    if(btn.dataset.apply){
      const selected=productById(btn.dataset.apply);
      if(!bag&&Practice.isEditing()&&selected.category!==category)Practice.open(selected.category);
      choose(selected);modal.close();
    }
    else if(btn.dataset.del){
      if(bag)remove(productById(btn.dataset.del).category);
      else{toggleFavorite(btn.dataset.del);$('savedItems').textContent='单品 · '+favorites.length}
      populate();
    }
  };populate();
}
function snapshot(){
  const snap=canvas();
  snap.width=base.width;snap.height=base.height;snap.getContext('2d').drawImage(base,0,0);
  return {snap,fixed:geo};
}
function matchFoundation(){
  if(!geo||manual)return toast('请先正对相机或完成五官校准');
  const fixedFrame=snapshot();
  const analysis=Complexion.analyse(fixedFrame.snap,fixedFrame.fixed);
  if(analysis.warning){
    const advice=analysis.tone?'你仍然可以手动试色。':'请重新取景后试色。';
    openDialog('请调整拍摄条件','<p>'+analysis.warning+'。本次暂不推荐色号。'+advice+'</p>');
    return;
  }
  const ranked=Complexion.rank(analysis);
  const brands=[...new Set(ranked.map(p=>p.brand))];
  const matches=brands.map(name=>ranked.find(p=>p.brand===name));
  const first4=[...matches,ranked.find(p=>!matches.includes(p))];
  const zones=['额头','左脸颊','右脸颊'];
  openDialog('肤色选色','<div class="sampleTones">'+analysis.patches.map((v,i)=>
    '<span><b style="background:rgb('+v.join(',')+')"></b>'+zones[i]+'</span>').join('')+
    '</div><p class="caption">'+label[mode]+' · 拍摄原光。按三处肤色的中间值，从每个品牌挑出一个近似色，按接近程度排列。</p>'+
    '<div id="suggestions">'+matches.map(p=>'<button class="row" data-item="'+p.id+'">'+dot(p)+
      '<span><strong>'+p.brand+' · '+shadeName(p)+'</strong><small>'+p.finish+' · '+p.tone+' · '+
      (p.swatchURL?'官网图取色':'估算色')+'</small></span><span class="tryIt">试用</span></button>').join('')+
    '</div><button class="primary" id="matchGrid">四宫格对比 · 再看一个相近色</button>'+
    '<p class="caption">已带妆、偏色或受光不均会影响结果。以上建议仅供初筛，购买前建议在下颌处试色。</p>');
  for(const b of $('suggestions').children)b.onclick=()=>{choose(productById(b.dataset.item));modal.close()};
  if(layers.foundation?.strokes?.length===0){
    $('matchGrid').disabled=true;
    $('matchGrid').textContent='手涂后可在涂抹区域对比四款色号';
  }
  $('matchGrid').onclick=()=>compare(first4.map(p=>p.id),fixedFrame);
}
function compare(picks=null,frozen=null){
  if((!geo&&!frozen)||manual)return toast('请先正对相机或完成五官校准');
  const {snap,fixed}=frozen||snapshot();
  const list=products(category),pick=current(),baseLook=cleanLook(layers);
  const level=baseLook[category]?.level||CATEGORIES[category].strength;
  const style=category==='lip'?' · '+wearNames[baseLook.lip?.style||'full']:
    category==='eye'?' · '+patterns[baseLook.eye?.pattern||'soft']:'';
  const technique=baseLook[category]?.strokes?' · 手涂':'';
  if(baseLook[category]?.strokes?.length===0)return toast('请先涂一笔再对比粉底');
  const selected=picks||Array.from({length:4},(_,i)=>list[(list.indexOf(pick)+i)%list.length].id);
  openDialog(CATEGORIES[category].label+'色号对比',
    '<div class="compareBar"><div id="layout" class="seg"><button data-cols="2">双图</button><button data-cols="4">四宫格</button></div>'+
    '<span>'+level+'%'+style+technique+'</span><button id="saveGrid">'+icon('download')+'保存对比</button></div>'+
    '<div id="pairs"></div><p class="compareNote">'+Light.profiles[scene][0]+' · 同一帧画面、相同浓度。可切换下方色号。模拟试色，未经实物校准。</p>',true);
  function layout(count){
    const pairs=$('pairs');
    pairs.replaceChildren();pairs.classList.toggle('quad',count===4);
    for(const b of $('layout').children)b.setAttribute('aria-pressed',String(Number(b.dataset.cols)===count));
    for(let i=0;i<count;i++){
      const cell=document.createElement('div');
      cell.innerHTML='<canvas id="sample'+i+'"></canvas><label class="shadeChoice"><span></span>'+icon('down')+
        '<select id="option'+i+'" aria-label="对比色号 '+(i+1)+'">'+
        list.map(p=>'<option value="'+p.id+'">'+p.brand+' · '+shadeName(p)+'</option>').join('')+
        '</select></label><button id="use'+i+'">使用这款</button>';
      pairs.append(cell);
      const el=$('option'+i);
      el.value=selected[i];
      const draw=()=>{
        selected[i]=el.value;
        cell.querySelector('.shadeChoice span').textContent=el.selectedOptions[0].textContent;
        Makeup.render(snap,$('sample'+i),fixed,{...baseLook,[category]:{...baseLook[category],id:el.value,level}},scene);
      };
      el.onchange=draw;draw();
      $('use'+i).onclick=()=>{choose(productById(el.value),level);modal.close()};
    }
  }
  $('layout').onclick=e=>{if(e.target.dataset.cols)layout(Number(e.target.dataset.cols))};
  $('saveGrid').onclick=()=>exportJPEG(comparisonSheet(level,style+technique),'MirrorMe-Compare');
  if(list.length<4)$('layout').lastChild.hidden=true;
  layout(picks?4:2);
}
function comparisonSheet(level,style){
  const images=[...$('pairs').querySelectorAll('canvas')];
  const target=canvas(),ctx=target.getContext('2d');
  const tile=780,gap=24;
  const height=Math.round(Makeup.clamp(tile*images[0].height/images[0].width,480,1024));
  const rowHeight=height+92;
  target.width=tile*2+gap*3;target.height=164+rowHeight*images.length/2;
  ctx.fillStyle='#fcfaf9';ctx.fillRect(0,0,target.width,target.height);
  ctx.fillStyle='#772840';ctx.font='italic 46px Georgia';ctx.fillText('MirrorMe',gap,60);
  ctx.font='28px sans-serif';ctx.fillText(CATEGORIES[category].label+'试色 · '+level+'%'+style+' · '+Light.profiles[scene][0],270,56);
  images.forEach((im,i)=>{
    const p=productById($('option'+i).value);
    const x=gap+(tile+gap)*(i%2),y=88+rowHeight*Math.floor(i/2);
    const k=Math.min(tile/im.width,height/im.height);
    ctx.fillStyle='#eee6e1';ctx.fillRect(x,y,tile,height);
    ctx.drawImage(im,x+(tile-im.width*k)/2,y+(height-im.height*k)/2,im.width*k,im.height*k);
    ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(x+20,y+height+37,17,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#341e23';ctx.font='29px sans-serif';
    ctx.fillText(p.brand+'   '+shadeName(p)+' · '+p.finish,x+52,y+height+47,tile-52);
  });
  ctx.fillStyle='#7c676c';ctx.font='25px sans-serif';
  ctx.fillText('模拟试色，仅供参考。色彩与质感未经实物校准。',gap,target.height-32);
  return target;
}
function toggleSplit(on) {
  if(on){Practice.close();Practice.sync()}
  split=on;stage.classList.toggle('compare',split);$('split').hidden=!split;
  $('before').classList.toggle('on',split);$('before').setAttribute('aria-pressed',String(split));
  $('position').value=50;fit();
  if(split)Makeup.render(base,$('base'),null,{},scene);
  else $('base').width=1;
}
function toggleZoom(on){
  zoom=on;$('zoom').classList.toggle('on',on);$('zoom').setAttribute('aria-pressed',String(on));
  $('zoom').title=on?'查看全脸':'放大局部';fit();
  $('zoom').setAttribute('aria-label',$('zoom').title);
}
function cameraStop() {
  cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());
  stream=null;video.srcObject=null;
}
function setMode(next){
  Practice.close();
  mode=next;Practice.sync();$('who').textContent=label[mode];
  $('camLabel').textContent=mode==='camera'?'拍照定格':'开启相机';
  $('upLabel').textContent=mode==='camera'?'关闭相机':'上传照片';
  $('upload').querySelector('span').innerHTML=icon(mode==='camera'?'close':'image');
  $('align').disabled=mode==='camera';$('before').disabled=false;
  hint();toggleZoom(false);toggleSplit(false);
}
function loadImage(img,source) {
  cameraStop();endPins(false);setMode(source);
  const k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  base.width=Math.round(img.naturalWidth*k);base.height=Math.round(img.naturalHeight*k);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,base.width,base.height);ctx.drawImage(img,0,0,base.width,base.height);
  geo=source==='demo'?Makeup.manual(Makeup.example(base.width,base.height)):null;
  fit();render();
}
function defaultFace(){
  generation++;if(demo.naturalWidth)loadImage(demo,'demo');
}
function sourceMenu(){
  openDialog('选择试妆画面',[
    ['user','示范模特','使用内置照片，清除当前画面'],
    ['image','上传照片','选择一张光线均匀的正脸照'],
    ['camera','实时相机','正对镜头，保持嘴唇自然放松']
  ].map(([key,name,sub])=>'<button class="row" id="src-'+key+'">'+icon(key)+'<span><strong>'+name+'</strong><small>'+sub+'</small></span></button>').join('')+
    '<p>照片和实时画面仅在本机处理。自动识别首次使用时需要联网加载模型。收藏只保存色号与搭配设置。</p>');
  $('src-user').onclick=()=>{modal.close();defaultFace()};
  $('src-image').onclick=()=>{modal.close();$('photo').click()};
  $('src-camera').onclick=()=>{modal.close();if(mode!=='camera')startCamera()};
}
function savePhoto() {
  if(!geo||manual)return toast('请先完成人脸定位');
  exportJPEG(painted,'MirrorMe');
}
function exportJPEG(image,name){
  image.toBlob(blob=>{
    if(!blob)return toast('保存失败，请重试');
    const a=document.createElement('a');a.download=name+'-'+Date.now()+'.jpg';
    a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    if(!modal.open)toast('已导出妆照');
  },'image/jpeg',.95);
}

// A failed network request never requires the user to upload a face to a server.
async function getTracker() {
  if(tracker)return tracker;
  if(!detectorRequest) {
    detectorRequest=(async()=>{
      const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
      const {FaceLandmarker,FilesetResolver}=await import(cdn+'/vision_bundle.mjs');
      const files=await FilesetResolver.forVisionTasks(cdn+'/wasm');
      const model='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
      return FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model},
        runningMode:'IMAGE',numFaces:1,minFaceDetectionConfidence:.48,minFacePresenceConfidence:.5});
    })().then(t=>tracker=t).catch(err=>{detectorRequest=null;throw err});
  }
  return detectorRequest;
}
async function detectReady() {
  let timer;
  try{
    return await Promise.race([getTracker(),new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('加载超时')),32000);
    })]);
  }finally{clearTimeout(timer)}
}
function checkLight(){
  if(!geo)return;
  const [cx,cy]=geo.nose, radius=Math.max(2,Math.round(Math.abs(geo.anchors[0][0]-geo.anchors[1][0])*.24));
  const data=ctx.getImageData(Math.round(cx-radius),Math.round(cy-radius),2*radius,2*radius).data;
  let dark=0,bright=0;
  for(let i=0;i<data.length;i+=4){
    const l=(data[i]+2*data[i+1]+data[i+2])/4;
    if(l<38)dark++;else if(l>243)bright++;
  }
  if(dark>data.length*.13)hint('画面偏暗，建议面向自然光重新拍摄',4600);
  else if(bright>data.length*.1)hint('局部过曝，建议避开强光重新拍摄',4600);
}
async function scan(token){
  hint('正在定位五官，首次加载模型需要联网…');
  try{
    const tracker=await detectReady();
    if(token!==generation||manual)return;
    await tracker.setOptions({runningMode:'IMAGE'});
    if(token!==generation||manual)return;
    const result=tracker.detect(base).faceLandmarks[0];
    if(!result){hint('未检测到完整人脸。请换一张正脸照，或点击右上角校准。');return}
    geo=Makeup.geometry(result,base.width,base.height);render();hint();fit();checkLight();
  }catch{
    if(token===generation&&!manual){startPins();toast('自动识别暂不可用，请手动校准五官')}
  }
}
async function uploadPhoto(){
  const file=$('photo').files[0];$('photo').value='';
  if(!file)return;
  if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type))return toast('请使用 JPG、PNG、WebP 或 AVIF 图片');
  const url=URL.createObjectURL(file),image=new Image();
  try{
    image.src=url;await image.decode();
    const token=++generation;
    loadImage(image,'photo');await scan(token);
  }catch{toast('无法读取照片，请检查格式后重试')}
  finally{URL.revokeObjectURL(url)}
}
function capture(){
  const located=geo;
  generation++;cameraStop();setMode('capture');fit();render();
  if(!located)scan(generation);else checkLight();
}
async function startCamera(){
  if($('camera').disabled||mode==='camera')return;
  if(manual)endPins(false);
  if(!navigator.mediaDevices?.getUserMedia)return toast('当前环境无法调用相机，请使用 HTTPS 或上传照片');
  const token=++generation;
  $('camera').disabled=true;
  let next;
  try{
    hint('请允许相机权限，或选择上传照片');
    next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}}});
    if(token!==generation||document.hidden){next.getTracks().forEach(t=>t.stop());return}
    cameraStop();endPins(false);stream=next;video.srcObject=next;
    await video.play();
    if(token!==generation||document.hidden){
      if(stream===next)cameraStop();
      return;
    }
    setMode('camera');geo=null;
    const factor=Math.min(1,960/Math.max(video.videoWidth,video.videoHeight));
    base.width=Math.round(video.videoWidth*factor);base.height=Math.round(video.videoHeight*factor);fit();
    hint('正在加载识别模型，可以先拍照定格');
    let tracking=null,last=-1,missing=false,lastLight=0,previous=null,lastAt=0;
    function unable(){
      tracking=null;geo=null;hint('识别不可用，请拍照定格后手动校准');
    }
    detectReady().then(async t=>{
      if(token!==generation)return;
      await t.setOptions({runningMode:'VIDEO'});
      if(token===generation){tracking=t;hint()}
    }).catch(()=>{if(token===generation)unable()});
    function tick(now){
      if(token!==generation||!stream)return;
      if(video.readyState>=2&&video.currentTime!==last){
        last=video.currentTime;
        ctx.save();ctx.translate(base.width,0);ctx.scale(-1,1);
        ctx.drawImage(video,0,0,base.width,base.height);ctx.restore();
        if(tracking)try{
          const face=tracking.detectForVideo(base,now).faceLandmarks[0];
          previous=steadyFace(face,previous,now-lastAt);lastAt=now;
          geo=previous?Makeup.geometry(previous,base.width,base.height):null;
          if(!geo&&!missing){missing=true;hint('请正对镜头，让整张脸进入画面')}
          if(geo&&missing){missing=false;hint()}
          if(geo&&now-lastLight>5000){lastLight=now;checkLight()}
        }catch{unable()}
        if(zoom)fit();render();
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    next.getVideoTracks()[0].onended=()=>{if(token===generation)capture()};
  }catch(err){
    if(token!==generation)return;
    if(next)cameraStop();
    hint(err.name==='NotAllowedError'?'相机权限未开启，仍可上传照片':'未能打开相机，可上传照片试妆',4800);
  }finally{$('camera').disabled=false}
}
function startPins(){
  if(mode==='camera')return;
  Practice.close();Practice.sync();generation++;toggleSplit(false);toggleZoom(false);
  realigning=geo;
  const w=base.width,h=base.height,s=Math.min(w,h);
  manual=geo?geo.anchors.map(p=>p.slice()):Makeup.example(s,s).map(([x,y])=>[x+(w-s)/2,y+(h-s)/2]);
  handleStep=0;
  stage.classList.add('adjusting');
  $('tools').hidden=true;$('pins').hidden=false;$('adjust').hidden=false;
  $('align').classList.add('on');$('zoom').disabled=true;
  updatePins();
}
function updatePins(){
  const names=['左嘴角','右嘴角','上唇外缘','下唇外缘','上唇内缘','下唇内缘','左眼外角','左眼内角','右眼内角','右眼外角'];
  const steps=[[0,1,2,3],[4,5],[6,7,8,9]];
  const place=(el,i)=>{
    el.style.left=manual[i][0]/base.width*100+'%';el.style.top=manual[i][1]/base.height*100+'%';
  };
  hint(['拖动 1、2 到两侧嘴角，3、4 到上下唇外缘','张嘴时拉开 5、6 对齐唇缝，闭嘴时保持重合','从左到右对齐四个眼角，再完成校准'][handleStep]);
  $('nextPins').textContent=['调整唇缝','调整眼睛','调整嘴唇'][handleStep];
  $('pins').replaceChildren();
  function apply(){geo=Makeup.manual(manual);render()}
  for(const i of steps[handleStep]){
    const pin=document.createElement('button');pin.className='pin';pin.textContent=i+1;pin.title=names[i];pin.setAttribute('aria-label',names[i]);place(pin,i);
    const move=(x,y)=>{
      const prev=manual[i];manual[i]=[Makeup.clamp(x,0,base.width),Makeup.clamp(y,0,base.height)];
      if(handleStep===0){
        const ratio=i<2?.34:.16;
        for(const idx of [4,5])manual[idx]=manual[idx].map((z,k)=>z+(manual[i][k]-prev[k])*ratio);
      }
      place(pin,i);apply();
    };
    pin.onpointerdown=e=>{pin.setPointerCapture(e.pointerId);e.preventDefault()};
    pin.onpointermove=e=>{
      if(!pin.hasPointerCapture(e.pointerId))return;
      const box=$('pins').getBoundingClientRect();
      move((e.clientX-box.left)*base.width/box.width,(e.clientY-box.top)*base.height/box.height);
    };
    pin.onkeydown=e=>{
      const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(delta){e.preventDefault();move(manual[i][0]+delta[0],manual[i][1]+delta[1])}
    };
    $('pins').append(pin);
  }
  apply();
}
function endPins(apply) {
  if(!manual)return;
  stage.classList.remove('adjusting');
  $('tools').hidden=false;$('adjust').hidden=true;$('pins').hidden=true;$('pins').replaceChildren();
  $('align').classList.remove('on');$('zoom').disabled=false;
  geo=apply?Makeup.manual(manual):realigning;
  manual=realigning=null;Practice.sync();
  hint(geo?'':'请点击画面右上角的五官图标完成校准');fit();render();
}

paintIcons();
Practice.bind();
function selectBrand(key,brand){
  const first=products(key).find(p=>p.brand===brand);
  if(key!=='foundation')return choose(first);
  const result=Complexion.analyse(base,geo);
  const nearest=Complexion.rank(result,brand)[0];
  if(nearest)choose(nearest);
  else if(layers[key]?.strokes){choose(first);toast(result.warning+'，请手动选色')}
  else{
    memory[key]=first.id;
    if(layers[key])remove(key);else refresh();
    toast(result.warning+(result.tone?'，可手动选色':''));
  }
}
$('categories').onclick=e=>{
  const key=e.target.closest('[data-cat]')?.dataset.cat;
  if(!key||key===category)return;
  if(Practice.isEditing())return Practice.open(key);
  category=key;
  if(!memory[key])selectBrand(key,products(key)[0].brand);else refresh();
};
$('brands').onclick=e=>{
  const name=e.target.closest('[data-brand]')?.dataset.brand;
  if(name&&name!==current().brand)selectBrand(category,name);
};
$('swatches').onclick=e=>{
  const id=e.target.closest('[data-swatch]')?.dataset.swatch;
  if(id)choose(productById(id));
};
let changing=false;
$('level').oninput=()=>{
  if(!changing){remember();changing=true}
  layers[category]={...layers[category],id:memory[category],level:Number($('level').value)};updateLevel();render();
};
$('level').onchange=()=>{changing=false;refresh()};
$('presets').onclick=e=>{if(e.target.dataset.v)choose(current(),Number(e.target.dataset.v))};
$('heart').onclick=()=>toggleFavorite(current().id);
$('remove').onclick=()=>active(category)?remove(category):choose(current());
$('reset').onclick=()=>{remember();layers={};refresh();toast('已卸除全部彩妆，可撤销恢复')};
$('undo').onclick=()=>travel(historyStack,redoStack);
$('redo').onclick=()=>travel(redoStack,historyStack);
$('wear').onclick=e=>{
  const style=e.target.dataset.style;
  if(style&&category==='lip'&&(!active('lip')||style!==(layers.lip?.style||'full')))choose(current(),undefined,style);
};
$('saveLook').onclick=saveLook;
$('zoom').onclick=()=>toggleZoom(!zoom);
$('before').onclick=()=>toggleSplit(!split);
$('position').oninput=fit;
$('align').onclick=()=>manual?endPins(false):startPins();
$('nextPins').onclick=()=>{handleStep=(handleStep+1)%3;updatePins()};
$('confirm').onclick=()=>endPins(true);
$('abort').onclick=()=>endPins(false);
$('source').onclick=sourceMenu;
$('photo').onchange=uploadPhoto;
$('upload').onclick=()=>mode==='camera'?defaultFace():$('photo').click();
$('camera').onclick=()=>mode==='camera'?capture():startCamera();
$('save').onclick=savePhoto;
$('data').onclick=details;
$('favorites').onclick=()=>listView('favorites');
$('search').onclick=()=>listView('find');
$('layers').onclick=()=>listView('layers');
$('compare').onclick=()=>compare();
$('match').onclick=matchFoundation;
$('light').onclick=sceneMenu;
$('studio').onclick=()=>{toggleZoom(false);toggleSplit(false);window.scrollTo({top:0,behavior:'smooth'})};
$('close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{$('body').replaceChildren()});
modal.onclick=e=>{if(e.target===modal){
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
}};
$('help').onclick=()=>openDialog('如何试妆',
  '<p><strong>选择画面</strong><br>开启相机或上传单人正脸照。尽量卸去原有彩妆，在柔和的自然光下正对镜头。左上角可切回示范模特。</p>'+
  '<p><strong>调整五官</strong><br>识别有偏差时，点击右上角的五官图标，按顺序拖动定位点。相机画面需先拍照定格。点击放大镜查看局部。</p>'+
  '<p><strong>组合与对比</strong><br>选择品类和品牌，点击色号上妆。拖动浓度条或移除单品，切换品类会保留其余妆容。点击妆前对比拖动分界线，或用色号对比查看两款或四款产品。</p>'+
  '<p><strong>手动上妆</strong><br>选中任意品类，点「手涂」从这层的空白状态开始，相机会先定格。刷头随拖动方向转动，支持压感的触控笔还可以轻按薄涂、重按叠色。直接切换品类可连续手涂，每类独立保留笔触。换色后笔触不变。点「完成」保留手涂，点「一键」换回自动上妆。唇妆、眉眼会自动放大，点放大镜可查看全脸。<br>「唇缘微调」向右外扩，向左内收。若唇峰或嘴角明显错位，请先校准五官。</p>'+
  '<p><strong>推荐妆容</strong><br>先选肤质和场景，再用「再淡一点」降低整套用量。「看搭配」可查看每个色号、步骤和出处。「推荐依据与趋势来源」中可关闭本机历史偏好。未设置肤质时只按画面取色。</p>'+
  '<p><strong>眼妆与唇纹</strong><br>在眼影下选择日常、眼尾加深或烟熏。唇纹随产品质地和用量自然变化。轻透唇膏保留较多原唇纹理，厚涂丝绒唇膏会柔化更多细纹。试试推荐妆容，再按需要调节眉笔、睫毛膏、眼线或修容。</p>'+
  '<p><strong>底妆与光照</strong><br>首次切换到底妆或更换粉底品牌时，系统会试用原图肤色的近似色。选择「肤色选色」可比较三款粉底。切换照片后请重新选色。点击画面左上角的太阳图标预览光照，保存妆照会包含所选光照，保存搭配仅记录彩妆。</p>'+
  '<p><strong>唇妆与搭配</strong><br>满唇均匀覆盖。渐变从唇缝向外慢慢变淡，咬唇集中在唇心。点击「保存搭配」为全套妆容命名，下次在「我的收藏」里一键试回。</p>'+
  '<p><strong>隐私与数据</strong><br>画面仅在本机处理。首次识别会从 jsDelivr 和 Google 加载模型组件。收藏只在本机保存商品编号、搭配名、浓度、涂法和相对笔触，照片由你主动导出。点击商品名可查看品牌来源。模拟结果仅供参考。</p>');
window.addEventListener('pagehide',()=>{generation++;cameraStop();if(mode==='camera')defaultFace()});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(mode==='camera')capture();
  else if($('camera').disabled){
    generation++;
    cameraStop();
    hint('相机启动已取消，可重新开启',3000);
  }
});
new ResizeObserver(fit).observe(stage);
demo.onload=()=>{if(!generation){defaultFace();refresh()}};
demo.src=SAMPLE;
