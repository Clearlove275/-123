'use strict';
// A dated, editorial catalogue. Source links document the styling idea;
// product choices, intensities and ordering are local simulation decisions.
const LookBook=(()=>{
  const sources={
    cocoa:{title:'中国青年网 · 秋冬可可妆',date:'2026-11-19',url:'https://d.youth.cn/newtech/202611/t20261119_16974338.htm'},
    mauve:{title:'Vogue Taiwan · 轻盈紫调',date:'2026-10-20',url:'https://www.vogue.com.tw/article/%E7%B4%AB%E8%89%B2%E5%BD%A9%E5%A6%9D-%E7%9C%BC%E5%BD%B1-%E8%85%AE%E7%B4%85'},
    nude:{title:'Vogue Taiwan · 柔雾裸唇',date:'2026-08-11',url:'https://www.vogue.com.tw/article/%E8%BF%AA%E5%A5%A7%E5%B7%A8%E6%98%9F%E6%8C%81%E8%89%B2%E5%94%87%E8%86%8F%E6%A5%B5%E9%9C%A7'},
    winter:{title:'Allure · 冬季妆容观察',date:'2026-11-06',url:'https://www.allure.com/story/winter-makeup-trends-2026'}
  };
  const skinTypes={
    any:['未选',''],dry:['偏干','水光'],oily:['偏油','柔雾'],
    mixed:['混合','自然光泽'],normal:['中性','自然光泽']
  };
  const intensity=['轻透','自然','浓郁'];
  function preset(name,description,scene,depth,finish,source,tip,items){
    const layers={};
    for(const [id,level,technique] of items){
      const p=productById(id);
      if(!p||layers[p.category])throw new Error('Invalid look item '+id);
      const layer=layers[p.category]={id,level};
      if(p.category==='lip')layer.style=technique||'full';
      if(p.category==='eye')layer.pattern=technique||'soft';
    }
    return {name,description,scene,depth,finish,source,tip,layers};
  }
  const sets=[
    preset('燕麦可可','浅棕眼窝，裸茶唇','通勤',0,'自然光泽','cocoa',
      '薄扫眼窝，眼尾留白。把奶茶色从唇中向外晕开，最后用小刷子补眉尾。',[
      ['lip-Clinique-Nude Honey',42],['eye-Bobbi Brown-Taupe',22],['cheek-Rare Beauty-Virtue',19],['brow-Benefit-3.5',25]]),
    preset('初雪微红','透明红唇，薄扫双颊','约会',0,'水光','winter',
      '先在双颊外侧轻点一层红色，晕开边缘。唇中央少量叠色，让红晕更自然。',[
      ['lip-Clinique-Hot Honey',44,'gradient'],['cheek-Rare Beauty-Grateful',21],['lash-YSL-Brown',24],['glow-Rare Beauty-Enlighten',10]]),
    preset('雾紫鸢尾','灰紫眼影，柔粉唇','通勤',0,'柔雾','mauve',
      '从眼尾向眼中带一层灰紫色，保持眼头干净。粉色唇膏只薄涂一遍。',[
      ['lip-Clinique-Pink Honey',47],['eye-Bobbi Brown-Dusty Mauve',26],['cheek-NARS-900',17],['lash-L’Oréal Paris-Black Brown',24]]),
    preset('晨光素颜','轻薄底色，淡眉粉唇','日常',0,'水光','winter',
      '保留原生肤色，眉笔只填空隙。用唇刷把淡粉色拍进唇中。',[
      ['lip-Dior-001',37],['brow-Benefit-3',24],['cheek-NARS-920',14]]),
    preset('裸杏柔雾','哑光米杏，细柔眉形','通勤',0,'柔雾','nude',
      '用指腹轻拍裸杏唇色，唇缘少留一层。眼皮铺少量米色，眉头顺着毛流梳开。',[
      ['lip-M·A·C-Honeylove',32,'gradient'],['eye-M·A·C-Brulé',20],['brow-CHANEL-808',27],['cheek-Rare Beauty-Bliss',18]]),
    preset('桃子乌龙','蜜桃双颊，清透唇光','日常',0,'水光',null,
      '把蜜桃色点在笑肌，再向上轻拍晕开。唇蜜集中在下唇中央。',[
      ['lip-Fenty Beauty-$weet Mouth',43],['cheek-Rare Beauty-Joy',23],['eye-Bobbi Brown-Golden Pink',16],['glow-Dior-003',11]]),
    preset('玫瑰水色','低饱和豆沙，淡棕睫毛','约会',0,'自然光泽',null,
      '让唇膏和腮红同色呼应。眉毛轻描，睫毛根部向上轻刷一次。',[
      ['lip-NARS-888',38],['cheek-Rare Beauty-Hope',21],['brow-Benefit-3.5',19],['lash-YSL-Brown',26]]),
    preset('冷泡红茶','莓色咬唇，清淡眉眼','日常',0,'柔雾',null,
      '只在唇内侧点一层深莓色，向外晕开。眼皮留白，眉尾和颊色轻轻带过。',[
      ['lip-Clinique-Black Honey',52,'bitten'],['cheek-NARS-888',17],['brow-Benefit-4.5',21]]),
    preset('无花果奶霜','雾粉腮红，柔焦唇缘','约会',0,'自然光泽','nude',
      '把唇色从中央向两侧轻拍，边缘不勾线。少量叠加灰粉色腮红。',[
      ['lip-Charlotte Tilbury-Pillow Talk Medium',36,'gradient'],['cheek-Rare Beauty-Encourage',23],['eye-M·A·C-Haux',16]]),
    preset('银杏碎光','香槟眼中，清亮唇蜜','聚会',0,'水光','winter',
      '只在上眼皮中间点亮香槟色，睫毛根部轻刷。高光留在颧骨上缘。',[
      ['lip-Fenty Beauty-Fenty Glow',40],['eye-Bobbi Brown-Mica',31],['glow-Rare Beauty-Exhilarate',17],['lash-YSL-Brown',30]]),
    preset('摩卡缎光','大地色眼尾，熟果红晕','约会',1,'水光','cocoa',
      '眼尾叠一层摩卡色，在颧骨上扫开暖色红晕。唇峰保留缎面光。',[
      ['lip-Dior-849',47,'gradient'],['eye-Bobbi Brown-Hazelnut',39,'wing'],['cheek-Rare Beauty-Worth',30],['glow-Rare Beauty-Mesmerize',24],['lash-YSL-Brown',41]]),
    preset('灰紫莓香','紫棕眼线，轻染莓唇','聚会',1,'自然光泽','mauve',
      '用紫棕色沿上睫毛根部短画，眼影轻轻压在眼尾。唇妆以一层莓色收尾。',[
      ['lip-Clinique-Black Honey',69],['eye-Bobbi Brown-Dusty Mauve',31],['liner-Urban Decay-Rockstar',39],['cheek-Rare Beauty-Grace',24],['lash-L’Oréal Paris-Deep Burgundy',43]]),
    preset('焦糖拿铁','哑光棕唇，柔和轮廓','通勤',1,'柔雾','cocoa',
      '沿脸侧少量扫修容，眼尾晕开暖棕。只在唇中叠加一次焦糖色。',[
      ['lip-Maybelline-Amazonian',46,'gradient'],['eye-M·A·C-Soft Brown',36],['contour-Armani-90',22],['brow-Benefit-4',34],['lash-YSL-Brown',37]]),
    preset('林间青黛','橄榄色眼影，奶咖唇','日常',1,'自然光泽',null,
      '把橄榄色贴着睫毛根部压实，眼尾淡淡拉长。选择偏中性的裸棕唇色。',[
      ['lip-Dior-200',45],['eye-Bobbi Brown-Midnight Olive',35,'wing'],['brow-Benefit-3.75',32],['cheek-NARS-921',24]]),
    preset('海盐蓝调','蓝色睫毛，低调粉唇','聚会',1,'柔雾',null,
      '让钴蓝睫毛成为唯一的亮色，眼皮保留浅淡底色。用轻薄的粉唇平衡。',[
      ['lip-NARS-208',37],['eye-Bobbi Brown-Vanilla',24],['lash-L’Oréal Paris-Cobalt Blue',65],['cheek-NARS-900',21]]),
    preset('雾粉通勤','柔雾玫瑰，自然眉眼','通勤',1,'柔雾',null,
      '把灰粉眼影晕开，再刷棕色睫毛。玫瑰唇色薄薄铺满，轻点同调腮红。',[
      ['lip-Dior-720',55],['eye-M·A·C-Haux',35],['cheek-NARS-900',27],['brow-CHANEL-808',36],['lash-YSL-Brown',41]]),
    preset('杏金日落','暖杏珠光，棕色眼尾','聚会',2,'水光',null,
      '眼尾加深棕色，眼中叠金色珠光。薄扫暖杏腮红，最后补上砖红唇妆。',[
      ['lip-M·A·C-Chili',69],['eye-M·A·C-Amber Lights',76,'wing'],['cheek-NARS-777',47],['contour-Armani-90',32],['liner-CHANEL-20',61],['glow-Dior-001',36]]),
    preset('丝绒红毯','复古红唇，深棕烟熏','聚会',2,'柔雾',null,
      '先画出红唇轮廓，再填满唇心。深棕眼影从睫毛根部向上晕开，最后在脸侧轻扫修容。',[
      ['lip-Dior-999',92],['eye-M·A·C-Espresso',68,'smoke'],['cheek-NARS-888',30],['liner-CHANEL-88',74],['lash-YSL-Black',80],['contour-CHANEL-390',48]])
  ];
  const profileKey='mirror.recommend.v1';
  function loadPrefs(){
    let saved;
    try{saved=JSON.parse(localStorage.getItem(profileKey))}catch{}
    return {skin:typeof saved?.skin==='string'&&Object.hasOwn(skinTypes,saved.skin)?saved.skin:'any',history:saved?.history!==false};
  }
  const prefs=loadPrefs();
  function savePrefs(){
    try{localStorage.setItem(profileKey,JSON.stringify(prefs));return true}catch{return false}
  }
  // Restrict time-sensitive promotion to the curated edition. Outside the
  // window these remain browsable as an explicitly dated archive.
  function period(now){
    const day=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
    return {active:day>=20261106&&day<=20270228,evening:now.getHours()>=18||now.getHours()<5};
  }
  // Only explicit saves contribute. No source pixels or browsing events
  // are persisted here. More recent combinations carry greater weight.
  function history(saved){
    const rows=saved.filter(o=>Object.keys(o.layers).some(k=>k!=='foundation'&&o.layers[k]?.strokes?.length!==0))
      .slice(0,12).map(({layers},i)=>({layers,weight:.86**i}));
    const total=rows.reduce((sum,r)=>sum+r.weight,0)||1;
    function affinity(set){
      let score=0,match='';
      for(const row of rows){
        let hit=0;
        for(const [key,layer] of Object.entries(set.layers)){
          const old=row.layers[key];
          if(!old||old.strokes?.length===0)continue;
          const p=productById(layer.id),q=productById(old.id);
          if(!q)continue;
          const same=old.id===layer.id;
          const near=Math.max(0,1-Complexion.difference(p.color,q.color)/.15);
          const value=(same?1:near*.46)+(p.finish===q.finish ? .12 : 0);
          const importance=key==='lip'?1:(key==='cheek'||key==='eye') ? .78 : .35;
          hit+=value*importance*(1-Math.abs(layer.level-old.level)/200);
          if(same&&!match)match=CATEGORIES[key].label+'同款';
        }
        score+=Math.min(hit,2.2)*row.weight/total;
      }
      return {score,match};
    }
    return {rows,affinity};
  }
  function remix(rows){
    const seed=rows.find(r=>r.layers.lip&&r.layers.lip.strokes?.length!==0);
    if(!seed)return null;
    const layers={};
    // Soften a real combination together. Never copy the original face's
    // placement, edge adjustment or foundation onto a different person.
    const caps={lip:47,cheek:23,eye:27,brow:29,lash:32,glow:13};
    for(const [key,limit] of Object.entries(caps)){
      const old=seed.layers[key];
      if(!old||old.strokes?.length===0)continue;
      const layer=layers[key]={id:old.id,level:Math.max(1,Math.min(limit,Math.round(old.level*.8)))};
      if(key==='lip')layer.style=old.style||'full';
      if(key==='eye')layer.pattern='soft';
    }
    const shade=productById(layers.lip.id);
    if(!layers.cheek)layers.cheek={id:'cheek-Rare Beauty-Hope',level:15};
    return {name:'我的轻妆版',description:shade.brand+' · '+shade.code,depth:0,scene:'日常',finish:'自然光泽',
      tip:'取最近保存的含唇妆搭配，降低用量，省去眼线和修容。没有腮红时，轻扫一层裸调藕粉。',custom:true,layers};
  }
  function recommend({skin='any',saved=[],tab='you',filter='all',onlyLight=false,now=new Date()}={}){
    const {active,evening}=period(now),finish=skinTypes[skin][1];
    const {rows,affinity}=history(saved);
    const choices=[];
    for(const set of sets){
      if(onlyLight&&set.depth!==0)continue;
      if(tab==='trend'&&!set.source)continue;
      if(filter!=='all'&&set.scene!==filter)continue;
      const popular=!!(active&&set.source),fit=!!finish&&set.finish===finish;
      const {score,match}=affinity(set);
      const timeFit=evening?['约会','聚会'].includes(set.scene):['通勤','日常'].includes(set.scene);
      const weight=[5,2,0][set.depth]+Number(fit)*2.5+Number(popular)*1.5+
        Number(timeFit)*.8+Math.min(4,score*3.2);
      const reason=match?'收藏里有'+match:score>.32?'接近已存搭配的配色':
        fit?skinTypes[skin][0]+'偏好 · '+finish:
        popular?set.scene+' · 本季灵感':set.scene+' · '+set.finish;
      choices.push({...set,weight,reason});
    }
    if(tab!=='all')choices.sort((a,b)=>b.weight-a.weight);
    if(tab==='you'&&(filter==='all'||filter==='日常')){
      const own=remix(rows);
      if(own)choices.unshift({...own,reason:'根据已保存的搭配'});
    }
    return choices;
  }
  function compose(set,analysis,baseLayer,skin,lighter){
    const look={};
    const good=analysis&&!analysis.warning&&analysis.tone;
    const finish=skinTypes[skin][1]||set.finish;
    const base=good?Complexion.rank(analysis,null,finish)[0]:null;
    const factor=lighter ? .65 : 1;
    if(baseLayer)look.foundation=baseLayer;
    else if(base)look.foundation={id:base.id,level:Math.round([21,32,43][set.depth]*factor)};
    const brightness=good?analysis.brightness:155;
    // Scale stronger colour accents slightly when they would have high
    // contrast. Avoid a bright veil from pale highlighters on deeper tones.
    for(const [key,layer] of Object.entries(set.layers)){
      const next=look[key]={...layer};
      const tint=productById(layer.id);
      let scale=1;
      if(key==='glow')scale=Makeup.clamp(brightness/157,.57,1);
      if(key==='cheek'||key==='lip'){
        const c=tint.color.slice(1).match(/../g).map(x=>parseInt(x,16));
        const delta=Math.abs(.299*c[0]+.587*c[1]+.114*c[2]-brightness);
        scale=Makeup.clamp(1.06-Math.max(0,delta-32)/510,.84,1.06);
      }
      if(skin==='oily'&&key==='glow')scale*=.48;
      if(skin==='mixed'&&key==='glow')scale*=.76;
      next.level=Math.max(1,Math.round(layer.level*factor*scale));
    }
    return look;
  }
  return {sets,skinTypes,sources,intensity,prefs,savePrefs,loadPrefs,period,history,recommend,compose};
})();


// All previews share a single raw frame. The only state written on opening
// a card is the user's explicitly changed preference, never the source photo.
function recipes(){
  if(!geo||manual)return toast('请先完成五官定位');
  const {snap,fixed}=snapshot(),now=new Date();
  const {prefs,skinTypes,sources,intensity,period,compose,recommend}=LookBook;
  const analysis=Complexion.analyse(snap,fixed);
  const retained=active('foundation')?cleanLook({foundation:layers.foundation}).foundation:null;
  const baseLayer=retained?.strokes?.length===0?null:retained;
  const seasonal=period(now).active;
  const time=period(now).evening?'晚间':'白天';
  let tab='you',filter='all',lighter=false,onlyLight=false,page=0;
  const size=3;
  const options=Object.entries(skinTypes).map(([key,[label]])=>
    '<option value="'+key+'">'+label+'</option>').join('');
  openDialog('推荐妆容',`
    <section id="book" aria-label="妆容选择">
      <div class="bookNav">
        <div id="bookTabs" role="group" aria-label="妆容分组">
          <button data-tab="you">为你推荐</button>
          <button data-tab="trend">${seasonal?'本季趋势':'趋势回顾'}</button>
          <button data-tab="all">全部妆容</button>
        </div>
        <div class="bookFilters">
          <label>肤质<select id="skinKind">${options}</select></label>
          <label>场景<select id="occasion"><option value="all">不限</option>
            <option>日常</option><option>通勤</option><option>约会</option><option>聚会</option>
          </select></label>
          <label class="lightOnly"><input id="onlyLight" type="checkbox">只看轻妆</label>
        </div>
      </div>
      <div class="bookSummary">
        <span id="bookReason" aria-live="polite"></span>
        <button id="lighter" aria-pressed="false">${icon('puff')}再淡一点</button>
      </div>
      <div id="looksGrid"></div>
      <div id="bookPages"></div>
      <details id="whyLooks"><summary>推荐依据与趋势来源</summary>
        <label><input id="useLooks" type="checkbox"> 参考本机保存的搭配</label>
        <p>参考最近 12 套含彩妆的收藏，比较色调、质地、用量和一起使用的单品，越近期保存的权重越高。关闭后原收藏会保留。肤质由你自选，设置只保存在本机。</p>
        <p>按本地时间，白天优先通勤和日常，晚间优先约会和聚会。「只看轻妆」筛选轻透搭配，「再淡一点」把预览用量降至约 65%，保留已有底妆。</p>
        <p id="skinNote"></p>
        <p>2026 年冬季灵感 · 2026 年 12 月整理。依据公开报道选编，适用期为 2026 年 11 月 6 日至 2027 年 2 月 28 日，过季后转为回顾。妆容配方由妆镜搭配，热度未经实时统计。</p>
        <div class="bookSources">${Object.values(sources).map(sourceLink).join('')}</div>
      </details>
      <div id="bookNotice"></div>
    </section>`,true);
  const grid=$('looksGrid'),book=$('book');
  function sourceLink(source){
    return '<a href="'+source.url+'" target="_blank" rel="noopener noreferrer">'+source.title+' · '+source.date+'</a>';
  }
  function baseNote(){
    if(baseLayer)return '已保留当前底妆和笔触';
    if(analysis.warning)return '肤色取样不足，本次不加底妆';
    return '底妆按原图选色';
  }
  function skinNote(){
    const finish=skinTypes[prefs.skin][1];
    const tone=baseLayer?'当前底妆优先，肤质偏好只用于妆容排序和高光用量。':
      analysis.warning?'本次肤色取样不足，保留原肤色。':'原图只用于本地选色和试妆。色号接近时才优先匹配质地。';
    return (finish?'已选'+skinTypes[prefs.skin][0]+'，优先推荐'+finish+'妆效。':'未设置肤质时按妆容搭配底妆。')+tone;
  }
  function context(){
    if(tab==='trend')return '2026 冬季 · '+(seasonal?'本季灵感':'往季回顾');
    if(tab==='all')return onlyLight?'轻透系列':'从轻透到浓郁';
    const savedCount=prefs.history?LookBook.history(looks).rows.length:0;
    const taste=savedCount?'参考 '+savedCount+' 套收藏':prefs.history?time+'推荐':'未参考历史';
    const finish=skinTypes[prefs.skin][1];
    return taste+' · '+(finish?finish+'优先':onlyLight?'轻透系列':'淡妆优先');
  }
  // Center the crop on the detected face even in a landscape camera frame.
  function preview(look,target){
    const painted=canvas();
    Makeup.render(snap,painted,fixed,look,scene);
    const [l,r]=[fixed.anchors[6],fixed.anchors[9]];
    const span=Math.hypot(l[0]-r[0],l[1]-r[1]);
    const side=Math.min(snap.width,snap.height,Math.max(span*2.32,1));
    const x=Makeup.clamp((l[0]+r[0])/2-side/2,0,snap.width-side);
    const y=Makeup.clamp((l[1]+r[1])/2-side*.405,0,snap.height-side);
    target.width=target.height=Math.min(640,Math.ceil(side));
    target.getContext('2d').drawImage(painted,x,y,side,side,0,0,target.width,target.height);
    painted.width=1;
  }
  function tryOn(set,look){
    Practice.close();remember();layers=cleanLook(look);category='lip';
    toggleZoom(false);toggleSplit(false);syncHistory();modal.close();
    toast('已试用「'+set.name+'」，可逐件调整或撤销');
  }
  function detail(set,look,card){
    const savedScroll=modal.scrollTop;
    const detail=document.createElement('section');
    detail.id='bookDetail';
    const base=productById(look.foundation?.id);
    const source=sources[set.source];
    detail.innerHTML='<button id="backBook">返回推荐</button><div class="bookPair"><div>'+
      '<canvas aria-label="整套上脸预览"></canvas><h3>'+set.name+'</h3><p>'+set.tip+'</p>'+
      (source?sourceLink(source):'')+'</div><div><strong>搭配清单</strong>'+
      previewLook(look)+'<p>'+baseNote()+(base?' · '+base.finish:'')+'。其余彩妆会替换，可撤销。</p>'+
      '<button class="primary" id="wearSet">试用整套</button></div></div>';
    const copy=detail.querySelector('canvas'),image=card.querySelector('canvas');
    copy.width=image.width;copy.height=image.height;copy.getContext('2d').drawImage(image,0,0);
    book.hidden=true;$('body').append(detail);modal.scrollTop=0;
    $('backBook').onclick=()=>{
      detail.remove();book.hidden=false;modal.scrollTop=savedScroll;
      card.querySelector('.moreLook').focus({preventScroll:true});
    };
    $('wearSet').onclick=()=>tryOn(set,look);
    $('backBook').focus({preventScroll:true});
  }
  function cardFor(set){
    const look=compose(set,analysis,baseLayer,prefs.skin,lighter);
    const card=document.createElement('article');
    card.dataset.look=set.name;
    const colors=['lip','cheek','eye','glow','brow'].filter(k=>look[k]).slice(0,3)
      .map(k=>dot(productById(look[k].id))).join('');
    const source=sources[set.source];
    const why=tab==='trend'&&source?source.title.split(' · ')[1]:tab==='all'?set.scene+' · '+set.description:set.reason;
    card.innerHTML='<button class="moreLook" aria-label="查看'+set.name+'搭配">'+
      '<canvas aria-hidden="true"></canvas><span class="bookTag">'+intensity[set.depth]+(lighter?' · 减淡':'')+'</span>'+
      '<span class="bookTitle"><strong>'+set.name+'</strong><span class="palette">'+colors+'</span></span>'+
      '<span class="bookDesc">'+(tab==='all'?why:set.description)+'</span></button>'+
      '<div class="bookActions"><button class="lookInfo">看搭配</button><button class="wearLook">试用整套</button></div>';
    if(tab!=='all'){
      const line=document.createElement('span');
      line.className='bookHint';line.textContent=why;
      card.querySelector('.moreLook').append(line);
    }
    preview(look,card.querySelector('canvas'));
    card.querySelector('.moreLook').onclick=card.querySelector('.lookInfo').onclick=()=>detail(set,look,card);
    card.querySelector('.wearLook').onclick=()=>tryOn(set,look);
    return card;
  }
  function draw(){
    const deck=recommend({skin:prefs.skin,saved:prefs.history?looks:[],tab,filter,onlyLight,now});
    const pages=Math.max(1,Math.ceil(deck.length/size));
    page=Math.min(page,pages-1);
    for(const b of $('bookTabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
    $('lighter').setAttribute('aria-pressed',String(lighter));
    $('skinNote').textContent=skinNote();
    $('bookReason').textContent=context();
    $('bookNotice').textContent=baseNote()+' · 试用会替换其他彩妆，可撤销';
    grid.replaceChildren(...deck.slice(page*size,page*size+size).map(cardFor));
    const nav=$('bookPages');
    nav.innerHTML='<button id="prevBook" aria-label="上一组">上一组</button><span>'+
      (page+1)+' / '+pages+' 组 · '+deck.length+' 套</span><button id="nextBook">换一组</button>';
    nav.hidden=pages===1;
    const turn=step=>{page=(page+step+pages)%pages;draw();modal.scrollTop=0};
    $('prevBook').onclick=()=>turn(-1);$('nextBook').onclick=()=>turn(1);
  }
  function update(){
    page=0;draw();
    if(!LookBook.savePrefs())toast('浏览器限制存储，偏好仅在本次打开时生效');
  }
  $('skinKind').value=prefs.skin;
  $('useLooks').checked=prefs.history;
  $('skinKind').onchange=e=>{prefs.skin=e.target.value;update()};
  $('useLooks').onchange=e=>{prefs.history=e.target.checked;update();modal.scrollTop=0};
  $('onlyLight').onchange=e=>{onlyLight=e.target.checked;page=0;draw()};
  $('occasion').onchange=e=>{filter=e.target.value;page=0;draw()};
  $('bookTabs').onclick=e=>{
    const key=e.target.closest('[data-tab]')?.dataset.tab;
    if(key&&key!==tab){tab=key;page=0;draw()}
  };
  $('lighter').onclick=()=>{lighter=!lighter;draw()};
  draw();
}
