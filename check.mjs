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
    await demo.decode();
    defaultFace();refresh();
    check(PRODUCTS.length===120&&new Set(PRODUCTS.map(p=>p.id)).size===120,'catalog');
    check(products('foundation').length===48&&PRODUCTS.filter(p=>p.swatchURL).length===24,'foundation provenance');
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
    check(sums.size===120,'120 distinct renders on demo');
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
    for(const c of Object.keys(CATEGORIES))choose(products(c)[0]);
    check(Number($('count').textContent)===5,'five makeup layers');
    remove('cheek');check(!layers.cheek&&layers.glow,'remove layer');
    $('undo').onclick();check(layers.cheek,'undo');
    $('redo').onclick();check(!layers.cheek,'redo');
    $('undo').onclick();choose(PRODUCTS[0],62,'bitten');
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
    log.textContent+='ALL OK';
  }
  run().catch(e=>{log.textContent+='FAIL '+e;log.style.color='red';cameraStop()}).finally(()=>clearInterval(task));
}
const page=html.replace('<head>','<head><base href="'+root+'"><script>('+isolate+')()</script>')
  .replace('</body>','<script>('+browserChecks+')()</script></body>');
writeFileSync(path,page);
console.log(path);
