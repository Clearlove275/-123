// Run with Node.js, then open the printed test page in your browser.
// Neither getUserMedia nor localStorage accesses a real device or user storage.
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const root=new URL('./',import.meta.url).href;
const path=join(mkdtempSync(join(tmpdir(),'MirrorMe-')),'verify.html');
function isolate(){
  const storage=new Map();
  Object.defineProperty(window,'localStorage',{value:{
    getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)
  }});
  Object.defineProperty(navigator,'mediaDevices',{value:{}});
}
function browserChecks(){
  // Local browser test: generated portrait, synthetic video and isolated storage.
  const log = document.createElement('pre');
  log.style="position:fixed;top:10px;right:5px;background:white;color:green;z-index:100;padding:10px;font:16px monospace";
  document.body.appendChild(log);
  function check(val,message) {
    if(!val)throw new Error(message);
    log.textContent+='PASS '+message+'\n';
  }
  function pixels(c) {return c.getContext('2d').getImageData(0,0,c.width,c.height).data}
  let task;
  async function run() {
    if(location.hash==='#offline')getTracker=async()=>({setOptions:async()=>{},detect:()=>({faceLandmarks:[]})});
    await demo.decode();
    defaultFace();refresh();
    check(PRODUCTS.length===225&&new Set(PRODUCTS.map(p=>p.id)).size===PRODUCTS.length,'catalog');
    check(products('foundation').length===48&&PRODUCTS.filter(p=>p.swatchURL).length===24,'foundation provenance');
    check(new Set(PRODUCTS.map(p=>p.brand)).size===15&&products('lip').length===74,'15 brands and 74 lip shades');
    check(PRODUCTS.every(p=>p.source.startsWith('https://')&&/^#[A-F0-9]{6}$/i.test(p.color)&&productById(p.id)===p),'shade index and references');
    check(!$('smoothing')&&!$('lipTune')&&!$('smoothText'),'texture is not an independent setting');
    const savedLip={id:PRODUCTS[0].id,level:61,edge:1,style:'gradient',smoothing:0,
      strokes:[{tool:'puff',r:.07,points:[0,.08]}]};
    const restored=cleanLook({lip:savedLip});
    check(!('smoothing' in restored.lip)&&restored.lip.edge===1&&restored.lip.style==='gradient'&&
      restored.lip.strokes.length===1&&!previewLook(restored).includes('遮盖'),'legacy looks keep technique and ignore old slider');
    const small=canvas(), out=canvas();small.width=small.height=360;
    small.getContext('2d').drawImage(base,0,0,360,360);
    const original=pixels(small), g=Makeup.manual(Makeup.example(360,360)), sums=new Set();
    for(const p of PRODUCTS){
      Makeup.render(small,out,g,{[p.category]:{id:p.id,level:75}});
      const data=pixels(out);let delta=0,changed=0;
      for(let i=0;i<data.length;i++)if(data[i]!==original[i]){
        delta+=Math.abs(data[i]-original[i])*(1+(i%27));changed++;
        if(i<(p.category==='foundation'?9:70)*360*4)throw new Error('stray color '+p.id);
      }
      if(changed<40)throw new Error('empty '+p.id);
      sums.add(delta);
    }
    check(sums.size===PRODUCTS.length,'225 distinct renders on demo');
    const analysis=Complexion.analyse(small,g);
    check(!analysis.warning&&analysis.patches.length===3,'three-region sampling');
    const matches=Complexion.rank(analysis);
    check(matches.length===48&&new Set(matches.map(p=>p.brand)).size===3,'cross-brand ranking');
    const exact=products('foundation')[6];
    check(Complexion.rank({tone:exact.color.slice(1).match(/../g).map(x=>parseInt(x,16))})[0]===exact,'identical RGB ranks first');
    const badFrame=canvas();badFrame.width=badFrame.height=360;
    const bad=badFrame.getContext('2d',{willReadFrequently:true});
    for(const color of ['black','white','blue']){
      bad.fillStyle=color;bad.fillRect(0,0,360,360);
      const scored=Complexion.analyse(badFrame,Makeup.manual(Makeup.example(360,360)));
      check(scored.warning&&Complexion.rank(scored).length===0,'no suggestions on '+color);
    }
    bad.fillStyle='#603F33';bad.fillRect(0,0,360,360);
    check(Complexion.rank(Complexion.analyse(badFrame,Makeup.manual(Makeup.example(360,360))))[0].code==='9N','deep tone fixture');
    bad.fillStyle='#ffe0c0';bad.fillRect(0,0,180,360);
    check(Complexion.analyse(badFrame,Makeup.manual(Makeup.example(360,360))).warning.includes('受光'),'uneven lighting');
    Makeup.render(small,out,g,{foundation:{id:exact.id,level:100}});
    const coated=pixels(out);
    const changedAt=(x,y)=>{const pos=(360*y+x)*4;return [0,1,2].some(i=>coated[pos+i]!==original[pos+i])};
    check(!changedAt(10,180)&&!changedAt(145,142)&&!changedAt(228,142)&&!changedAt(191,246),'protect background, irises and lips');
    check(changedAt(140,194)&&changedAt(194,86),'cheek and forehead coverage');
    const cropped=canvas();cropped.width=360;cropped.height=260;
    cropped.getContext('2d').drawImage(small,0,-100);
    const partial=Makeup.manual(Makeup.example(360,360).map(([x,y])=>[x,y-100]));
    const partialAnalysis=Complexion.analyse(cropped,partial);
    check(partialAnalysis.warning&&!Complexion.rank(partialAnalysis).length,'no recommendation on cropped forehead');
    Makeup.render(cropped,out,partial,{foundation:{id:exact.id,level:100}});
    const rawCrop=pixels(cropped);
    check(pixels(out).some((v,i)=>v!==rawCrop[i]),'manual swatch on cropped face');
    bad.fillStyle='#c69b83';bad.fillRect(0,0,360,360);
    bad.fillStyle='#f1c6ae';bad.fillRect(185,76,17,17);
    const lit=Makeup.manual(Makeup.example(360,360));
    function highlight(finish){
      Makeup.render(badFrame,out,lit,{});
      Complexion.apply(badFrame,out.getContext('2d'),lit,{color:'#c69b83',finish},1);
      return pixels(out)[(360*84+193)*4+1];
    }
    check(highlight('水光')>highlight('自然光泽')&&highlight('自然光泽')>highlight('柔雾'),'foundation finish response');
    const scenes=new Set();
    for(const key of Object.keys(Light.profiles)){
      Makeup.render(small,out,null,{},key);
      const v=pixels(out);scenes.add(v.reduce((sum,c,i)=>sum+c*(1+i%5),0));
    }
    check(scenes.size===5,'five lighting profiles');
    check(pixels(small).every((v,i)=>v===original[i]),'source image unchanged');
    $('categories').querySelector('[data-cat=foundation]').click();
    check(category==='foundation'&&current().id===Complexion.rank(Complexion.analyse(base,geo),'Dior')[0].id,'initial shade from raw source');
    selectBrand('foundation','NARS');
    check(current()===Complexion.rank(Complexion.analyse(base,geo),'NARS')[0],'nearest shade on brand switch');
    setScene('warm');toggleSplit(true);
    const before=pixels($('base')),raw=pixels(base);
    check(before.some((v,i)=>v!==raw[i]),'lighting on before side');
    matchFoundation();
    check($('suggestions').children.length===3,'one suggestion per brand');
    $('matchGrid').click();
    check($('pairs').children.length===4&&$('option0').value===Complexion.rank(Complexion.analyse(base,geo))[0].id,'frozen comparison ignores simulated light');
    $('use0').click();
    await new Promise(resolve=>setTimeout(resolve,80));
    setScene('original');
    check(pixels($('base')).every((v,i)=>v===raw[i]),'reset to original light');
    toggleSplit(false);
    const wearDeltas=[];
    for(const style of Object.keys(wearNames)){
      Makeup.render(small,out,g,{lip:{id:PRODUCTS[1].id,level:100,style}});
      const data=pixels(out);
      wearDeltas.push(data.reduce((sum,v,i)=>sum+Math.abs(v-original[i]),0));
    }
    check(wearDeltas[0]>wearDeltas[1]&&wearDeltas[1]>wearDeltas[2]&&wearDeltas[2]>0,'lip application masks');
    Makeup.render(small,out,g,{});
    const pixelsOnce=pixels(out);
    check(original.every((v,i)=>v===pixelsOnce[i]),'reset') ;
    const m=Makeup.example(360,360);
    m[4][1]-=5;m[5][1]+=5;const opened=Makeup.manual(m);
    Makeup.render(small,out,opened,{lip:{id:PRODUCTS[1].id,level:100}});
    let idx=(Math.round(m[4][1]+5)*360+Math.round(m[4][0]))*4;
    check(pixels(out).slice(idx,idx+3).every((v,i)=>v===original[idx+i]),'open-mouth exclusion');
    const eye=products('eye').find(p=>p.code==='Espresso');
    const eyeSums=new Set();
    const at=(x,y)=>(360*y+x)*4;
    for(const pattern of Object.keys(patterns)){
      Makeup.render(small,out,g,{eye:{id:eye.id,level:95,pattern}});
      const v=pixels(out);
      check([[145,142],[228,142],[180,170],[126,99]].every(([x,y])=>
        [0,1,2].every(c=>original[at(x,y)+c]===v[at(x,y)+c])),'protect pupils and brow '+pattern);
      eyeSums.add(v.reduce((a,b,i)=>a+Math.abs(b-original[i]),0));
    }
    check(eyeSums.size===3,'three shadow placements');
    // A synthetic series of fine, vertical grooves on the lower lip.
    const lipTest=canvas();lipTest.width=lipTest.height=360;
    const lipCtx=lipTest.getContext('2d');
    lipCtx.drawImage(small,0,0);
    for(let x=174;x<205;x++){
      lipCtx.fillStyle=x%2?'#c99187':'#955a55';lipCtx.fillRect(x,241,1,10);
    }
    function texturedLip(id,level,extra={}){
      Makeup.render(lipTest,out,g,{lip:{id,level,...extra}});
      return pixels(out);
    }
    function ripple(v){
      const l=x=>.299*v[at(x,246)]+.587*v[at(x,246)+1]+.114*v[at(x,246)+2];
      let sum=0,light=0;
      for(let x=177;x<201;x++){sum+=Math.abs(l(x)-l(x-1));light+=l(x)}
      return sum/light;
    }
    const velvet=PRODUCTS[1].id,ink='lip-Maybelline-Pioneer',sheer='lip-Clinique-Black Honey';
    const contrast=[0,30,65,100].map(level=>ripple(texturedLip(velvet,level)));
    check(contrast.every((v,i)=>!i||v<contrast[i-1])&&contrast[3]<contrast[0]*.4,'fine lines recede progressively with application');
    check(ripple(texturedLip(ink,90))<ripple(texturedLip(sheer,90)),'opacity and texture follow formula');
    const oldMin=texturedLip(velvet,70,{smoothing:0}),oldMax=texturedLip(velvet,70,{smoothing:100});
    check(oldMin.every((v,i)=>v===oldMax[i]),'old smoothing data cannot affect rendering');
    const dabLip={tool:'puff',r:.17,points:Brush.point(g,189,246,'lip')};
    check(ripple(texturedLip(velvet,100,{strokes:[dabLip,dabLip]}))<
      ripple(texturedLip(velvet,100,{strokes:[dabLip]})),'repeat lip dabs fill fine lines');
    check(ripple(texturedLip(velvet,100,{style:'bitten'}))>contrast[3],'bitten lip edges retain more texture');
    const mark=(x,y,tool='puff')=>({tool,r:.17,points:Brush.point(g,x,y)});
    const apply=(strokes)=>{
      Makeup.render(small,out,g,{foundation:{id:exact.id,level:92,strokes}});
      return pixels(out);
    };
    const distanceAt=(v,x,y)=>[0,1,2].reduce((s,c)=>s+Math.abs(v[at(x,y)+c]-original[at(x,y)+c]),0);
    const left=mark(140,194);
    check(apply([]).every((v,i)=>v===original[i]),'manual mode starts bare');
    const once=apply([left]),twice=apply([left,left]);
    const first=distanceAt(once,140,194);
    check(first>0&&!distanceAt(once,234,194)&&!distanceAt(once,194,86),'local coverage');
    check(distanceAt(twice,140,194)>first,'buildable sponge');
    check(distanceAt(apply([left,mark(140,194,'erase')]),140,194)<first,'eraser reduces coverage');
    check(distanceAt(apply([left,mark(140,194,'blend')]),140,194)<first,'blend softens center');
    const swept=mark(140,194,'brush');
    Brush.add(swept,Brush.point(g,211,194));
    check(distanceAt(apply([swept]),177,194)>0,'continuous brush interpolation');
    const guarded=apply([mark(145,142),mark(191,246),mark(19,15)]);
    check(!distanceAt(guarded,145,142)&&!distanceAt(guarded,191,246)&&!distanceAt(guarded,19,15),'manual exclusions');
    const lipLayer={id:PRODUCTS[1].id,level:100};
    function lipArea(edge){
      Makeup.render(small,out,g,{lip:{...lipLayer,edge}});
      const v=pixels(out);
      let changed=0;
      for(let y=210;y<264;y++)for(let x=140;x<240;x++)if(distanceAt(v,x,y)>16)changed++;
      return changed;
    }
    check(lipArea(-2)<lipArea(0)&&lipArea(0)<lipArea(2),'signed lip edge control');
    Makeup.render(small,out,g,{lip:lipLayer});
    const fullLips=pixels(out);
    check([[154,234],[225,233],[183,228],[197,228],[190,255],[177,253],[203,253]]
      .every(([x,y])=>distanceAt(fullLips,x,y)>12),'corners, cupid bow and bottom rim covered');
    check([[190,260],[191,222],[147,234],[231,231]]
      .every(([x,y])=>!distanceAt(fullLips,x,y)),'skin beyond lip border unchanged');
    Makeup.render(small,out,opened,{lip:{...lipLayer,edge:3}});
    check(!distanceAt(pixels(out),190,240),'edge adjustment still protects open mouth');
    const targets={foundation:[140,194],cheek:[140,194],contour:[140,194],glow:[140,194],
      eye:[140,130],brow:[140,117],liner:[140,135],lash:[140,134],lip:[173,243]};
    const marks={},hand={};
    for(const [key,[x,y]] of Object.entries(targets)){
      const dab={tool:'puff',r:key==='lip'?.08:.13,points:Brush.point(g,x,y,key)};
      marks[key]=dab;
      hand[key]={id:products(key)[0].id,level:92,strokes:[dab,dab]};
      Makeup.render(small,out,g,{[key]:{...hand[key],strokes:[]}});
      check(pixels(out).every((v,i)=>v===original[i]),key+' empty layer is bare');
      let all=0;
      for(const item of products(key)){
        Makeup.render(small,out,g,{[key]:{...hand[key],id:item.id}});
        const pix=pixels(out);
        let local=0;
        for(let k=0;k<pix.length;k++){
          if(pix[k]===original[k])continue;
          const dx=(k>>2)%360-x,dy=Math.floor((k>>2)/360)-y;
          if(dx*dx+dy*dy>22*22)throw new Error('paint outside brush '+item.id);
          local++;
        }
        if(!local)throw new Error('empty stroke '+item.id);
        all++;
      }
      check(all===products(key).length,key+' all products paint locally');
      Makeup.guide(small,g,key,hand[key],out);
      check(pixels(out).some((v,i)=>i%4===3&&v>0),key+' guide covers painted feature');
    }
    check(Object.keys(cleanLook(hand)).length===9,'manual look validates across all categories');
    check(!cleanLook({eye:{...hand.eye,strokes:[{tool:'puff',r:.12,points:[0]}]}}).eye,'bad manual layer never expands to automatic');
    Makeup.render(small,out,opened,{lip:{...lipLayer,strokes:[{...marks.lip,r:.18,points:Brush.point(opened,190,240,'lip')}]}});
    check(!distanceAt(pixels(out),190,240)&&distanceAt(pixels(out),190,249),'manual lips protect teeth');
    listView('find');
    for(const [query,count] of [['美宝莲 口红',12],['Clinique',4],['欧莱雅',5],['CT 哑光',10],['UD',8],['MAC',36],['Fussy',1],['loreal',5],['贝玲妃',12]]){
      $('find').value=query;$('find').oninput();
      check($('list').children.length===count,'find '+query);
    }
    $('find').value='倩碧 黑樱桃';$('find').oninput();
    $('list').querySelector('button').click();
    check(layers.lip.id===sheer&&$('brands').children.length===7&&$('swatches').children.length===4,'apply new brand from search');
    selectBrand('lip','Maybelline');
    check(current().id===ink&&$('swatches').children.length===12,'switch to matte liquid');
    choose(PRODUCTS[0]);
    await new Promise(r=>setTimeout(r,80));
    const fake=Array.from({length:478},(_,i)=>({x:i===33?.28:.62,y:.45}));
    const moved=fake.map(v=>({x:v.x+.001,y:v.y}));
    check(steadyFace(moved,fake,28)[0].x<moved[0].x&&steadyFace(moved,fake,240)===moved,'tracking jitter and reacquisition');
    Practice.open('foundation');
    check(!$('kit').hidden&&layers.foundation.strokes.length===0,'brush tray opens');
    layers.foundation.strokes.push(left);
    choose(products('foundation')[8]);
    check(layers.foundation.strokes.length===1,'shade change preserves stroke');
    const withoutGuide=pixels(painted);
    $('inspect').click();
    check(!$('coverageMap').hidden&&pixels($('coverageMap')).some(v=>v>0),'guide shows hand coverage');
    check(pixels(painted).every((v,i)=>v===withoutGuide[i]),'coverage guide excluded from export');
    $('wipe').click();$('undo').click();
    check(layers.foundation.strokes.length===1,'undo brush clear');
    $('redo').click();check(!layers.foundation.strokes.length,'redo brush clear');
    $('undo').click();$('donePaint').click();
    check($('kit').hidden&&$('coverageMap').hidden&&layers.foundation.strokes.length===1,'finish retains mask');
    $('autoBase').click();check(!layers.foundation.strokes,'restore automatic coverage');
    $('undo').click();
    const pencil={tool:'brush',flow:true,points:[],pressures:[],r:.12};
    Brush.add(pencil,Brush.point(g,140,179),.1);
    Brush.add(pencil,Brush.point(g,140,200),.95);
    check(validStrokes([pencil])&&pencil.pressures.at(-1)>.7,'pen pressure interpolated and validated');
    check(!validStrokes([{...pencil,pressures:[1]}]),'reject invalid pressure samples');
    const low=apply([{...left,pressures:[.1]}]),high=apply([{...left,pressures:[1]}]);
    check(distanceAt(low,140,194)<distanceAt(high,140,194),'pen pressure changes pigment deposit');
    const applyPen=apply([JSON.parse(JSON.stringify(pencil))]);
    check(apply([pencil]).every((v,i)=>v===applyPen[i]),'angled brush replay');
    const {sets,history:study,recommend,compose,period}=LookBook;
    const winter=new Date(2026,11,31,9),late=new Date(2026,11,31,20);
    check(period(winter).active&&!period(new Date(2027,2,1)).active,'trend window expires');
    const picks=recommend({now:winter}),trends=recommend({now:winter,tab:'trend'});
    check(sets.length===18&&picks.filter(s=>s.depth===0).length===10,'18 looks including ten lightweight options');
    check(picks.slice(0,3).every(s=>s.depth===0)&&picks[0].name!==recommend({now:late})[0].name,'light and time-aware cold start');
    check(trends.length===10&&trends.every(s=>LookBook.sources[s.source]?.url.startsWith('https://')),'seasonal picks have sources');
    check(recommend({now:new Date(2027,2,1)}).every(s=>!s.reason.includes('本季灵感')),'no expired promotion');
    check(recommend({skin:'dry',now:winter})[0].finish==='水光'&&recommend({skin:'oily',now:winter})[0].finish==='柔雾','finish responds to skin type');
    for(const set of sets){
      const originalSet=compose(set,analysis,null,'any',false),lightSet=compose(set,analysis,null,'any',true);
      if(!Object.keys(originalSet).every(k=>lightSet[k].level<originalSet[k].level&&productById(originalSet[k].id)?.category===k))
        throw new Error('invalid recipe '+set.name);
      Makeup.render(small,out,g,originalSet);
      if(!pixels(out).some((v,i)=>v!==original[i]))throw new Error('blank look '+set.name);
    }
    check(true,'all look previews and lighter levels');
    const snow=sets.find(s=>s.name==='初雪微红');
    const oil=compose(snow,analysis,null,'oily',false),dry=compose(snow,analysis,null,'dry',false);
    check(oil.glow.level<dry.glow.level,'skin preference adjusts highlight');
    check(!compose(snow,partialAnalysis,null,'dry').foundation,'no auto foundation without valid sample');
    check(compose(snow,{tone:[95,61,46],brightness:70},null,'any').glow.level<dry.glow.level,'deep skin highlight adaptation');
    const saved=[{name:'sample',layers:{lip:{id:'lip-Dior-999',level:95,style:'bitten',strokes:[marks.lip]},
      liner:{id:'liner-CHANEL-88',level:68},cheek:{id:'cheek-NARS-888',level:41}}}];
    const custom=recommend({now:winter,saved})[0];
    check(custom.custom&&custom.layers.lip.level<50&&custom.layers.lip.style==='bitten'&&
      !custom.layers.lip.strokes&&!custom.layers.liner&&custom.layers.cheek.id==='cheek-NARS-888','remix preserves shade pairing without face-specific placement');
    check(study(Array(20).fill(saved[0])).rows.length===12&&!study([{layers:{foundation:oil.foundation}}]).rows.length,'bounded relevant history');
    check(recommend({saved,now:winter}).find(s=>s.name==='丝绒红毯').weight>picks.find(s=>s.name==='丝绒红毯').weight,'matching pair boosts recommendations');
    for(const tab of ['all','you','trend'])for(const filter of ['通勤','日常','约会','聚会']){
      const light=recommend({tab,filter,saved,now:winter,onlyLight:true});
      if(!light.length||light.some(s=>s.depth||s.scene!==filter))throw new Error('light options '+tab+filter);
    }
    check(true,'light options in every tab and scene');
    const previous=JSON.stringify(layers);
    looks.unshift(saved[0]);
    recipes();
    check($('looksGrid').children.length===3,'recipe previews');
    check($('looksGrid').firstChild.dataset.look==='我的轻妆版','saved look remix is featured');
    $('onlyLight').click();
    check($('bookPages').textContent.includes('11 套'),'light filter includes personalized look');
    $('skinKind').value='dry';$('skinKind').onchange({target:$('skinKind')});
    $('useLooks').click();
    check($('bookPages').textContent.includes('10 套')&&!$('looksGrid').querySelector('[data-look=我的轻妆版]'),'opt out removes remix');
    looks.shift();
    $('onlyLight').click();
    check(LookBook.loadPrefs().skin==='dry'&&!LookBook.loadPrefs().history,'skin and history opt-out persist locally');
    $('bookTabs').querySelector('[data-tab=trend]').click();
    check($('bookPages').textContent.includes('10 套'),'trend tab count');
    $('looksGrid').querySelector('.lookInfo').click();
    check($('bookDetail').querySelector('a').href.startsWith('https://'),'trend details and attribution');
    $('backBook').click();
    $('bookTabs').querySelector('[data-tab=all]').click();
    $('occasion').value='聚会';$('occasion').onchange({target:$('occasion')});
    $('nextBook').click();
    $('lighter').click();
    check(JSON.stringify(layers)===previous,'preview settings do not edit live makeup');
    $('looksGrid').querySelector('[data-look=杏金日落] .wearLook').click();
    check(layers.eye.pattern==='wing'&&layers.foundation.strokes.length===1&&layers.contour&&layers.lip.level<50,'light recipe keeps hand-painted base');
    $('undo').click();check(JSON.stringify(layers)===previous,'undo full recipe');
    $('redo').click();
    await new Promise(r=>setTimeout(r,80));
    for(const c of Object.keys(CATEGORIES))choose(products(c)[0]);
    check(Number($('count').textContent)===9,'nine makeup layers');
    remove('cheek');check(!layers.cheek&&layers.glow,'remove layer');
    $('undo').onclick();check(layers.cheek,'undo');
    $('redo').onclick();check(!layers.cheek,'redo');
    $('undo').onclick();choose(PRODUCTS[0],62,'bitten');
    $('handBase').click();
    check(category==='lip'&&zoom&&!$('pad').hidden&&layers.lip.strokes.length===0,'lip tool focuses mouth');
    for(const key of Object.keys(targets)){
      $('categories').querySelector('[data-cat='+key+']').click();
      check(Practice.isEditing()&&category===key&&!!layers[key].strokes,key+' switches in manual mode');
      layers[key].strokes=[marks[key]];
      if(key==='eye'){
        $('patterns').lastElementChild.click();
        check(layers.eye.pattern==='smoke'&&layers.eye.strokes.length===1,'pattern keeps painted area');
      }
    }
    const proof=canvas();
    render();
    Makeup.render(base,proof,geo,layers,scene);
    const expected=pixels(proof);
    check(pixels(painted).every((v,i)=>v===expected[i]),'cached manual preview equals full render');
    $('lipEdge').value='1.5';$('lipEdge').oninput();$('lipEdge').onchange();
    $('wipe').click();
    check(!layers.lip.strokes.length&&layers.eye.strokes.length===1,'wipe affects only current category');
    $('undo').click();$('donePaint').click();
    check(!zoom&&Object.values(layers).every(l=>l.strokes?.length===1),'nine independent layers survive undo and finish');
    $('autoBase').click();
    check(!layers.lip.strokes&&layers.lip.style==='full'&&layers.eye.strokes.length===1,'one-click full lips affects only lips');
    $('undo').click();
    check(layers.lip.edge===1.5&&layers.lip.style==='bitten','undo restores lip edge and style');
    const stored=JSON.stringify(cleanLook(layers));
    saveLook();$('lookName').value='试妆 <b>测试</b>';$('lookForm').requestSubmit();
    check(JSON.stringify(JSON.parse(localStorage.getItem(looksKey))[0].layers)===stored,'local look save');
    await new Promise(resolve=>setTimeout(resolve,80));
    $('reset').onclick();listLooks();
    check(!$('list').querySelector('b'),'look name displayed as text');
    $('list').querySelector('.applyLook').click();
    check(JSON.stringify(cleanLook(layers))===stored,'restore layers and lip style');
    await new Promise(resolve=>setTimeout(resolve,80));
    compare();$('layout').lastChild.click();
    check($('pairs').children.length===4,'four shades comparison');
    $('option2').value=PRODUCTS[14].id;$('option2').onchange();
    const sheet=comparisonSheet(62,' · 咬唇');
    check(sheet.height>sheet.width&&sheet.toDataURL('image/jpeg').length>100000,'comparison JPEG');
    $('layout').firstChild.click();$('layout').lastChild.click();
    check($('option2').value===PRODUCTS[14].id,'retain comparison selection');
    $('use2').onclick();check(current()===PRODUCTS[14]&&layers.lip.style==='bitten','apply comparison');
    await new Promise(resolve=>setTimeout(resolve,80));
    toggleSplit(true);check($('base').getBoundingClientRect().width>0,'split');toggleSplit(false);
    startPins();check(manual.length===10,'manual adjustment');endPins(false);
    check(painted.toDataURL('image/jpeg').length>100000,'JPEG export');
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>{
      throw new DOMException('Permission denied by test','NotAllowedError');
    }});
    await startCamera();
    check(!stream&&mode==='demo'&&geo&&$('camera').disabled===false,'camera denial preserves photo');
    const clip=canvas();clip.width=clip.height=640;
    const cc=clip.getContext('2d');const movie=clip.captureStream(20);
    task=setInterval(()=>cc.drawImage(demo,Math.sin(performance.now()/500)*24-25,-20,690,690),46);
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>movie});
    await startCamera();
    check(mode==='camera','simulated camera');
    if(location.hash==='#offline'){
      capture();check(movie.getTracks()[0].readyState==='ended','offline stop');
      log.textContent+='ALL OK (offline)';return;
    }
    const start=performance.now();let x;
    while(performance.now()-start<38000){
      await new Promise(r=>setTimeout(r,100));
      if(geo){
        if(!x)x=geo.nose[0];
        if(Math.abs(x-geo.nose[0])>6)break;
      }
    }
    clearInterval(task);
    check(geo&&Math.abs(x-geo.nose[0])>6,'moving face landmarks');
    capture();check(mode==='capture'&&geo&&movie.getTracks()[0].readyState==='ended','camera stopped on freeze');
    await scan(generation);
    check(geo&&!manual,'switch to still model');
    check(geo.oval.length===36&&Complexion.rank(Complexion.analyse(base,geo)).length===48,'detected contour and recommendations');
    const detected=pixels(base);
    for(const key of ['lip','eye']){
      const obj=canvas(),layer={id:products(key)[0].id,level:95};
      Makeup.render(base,obj,geo,{[key]:layer});
      check(pixels(obj).some((v,i)=>v!==detected[i]),'detected '+key+' renders');
    }
    log.textContent+='ALL OK';
  }
  run().catch(e=>{log.textContent+='FAIL '+(e.stack||e);log.style.color='red';cameraStop()}).finally(()=>clearInterval(task));
}
const page=html.replace('<head>','<head><base href="'+root+'"><script>('+isolate+')()</script>')
  .replace('</body>','<script>('+browserChecks+')()</script></body>');
writeFileSync(path,page);
console.log(path);
