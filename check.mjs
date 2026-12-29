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
    check(PRODUCTS.length===72&&new Set(PRODUCTS.map(p=>p.id)).size===72,'catalog');
    const small=canvas(), out=canvas();small.width=small.height=360;
    small.getContext('2d').drawImage(base,0,0,360,360);
    const original=pixels(small), g=Makeup.manual(Makeup.example(360,360)), sums=new Set();
    for(const p of PRODUCTS){
      Makeup.render(small,out,g,{[p.category]:{id:p.id,level:75}});
      const data=pixels(out);let delta=0,changed=0;
      for(let i=0;i<data.length;i++)if(data[i]!==original[i]){
        delta+=Math.abs(data[i]-original[i])*(1+(i%27));changed++;
        if(i<70*360*4)throw new Error('stray color '+p.id);
      }
      if(changed<40)throw new Error('empty '+p.id);
      sums.add(delta);
    }
    check(sums.size===72,'72 distinct renders on demo');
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
    check(Number($('count').textContent)===4,'four makeup layers');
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
    log.textContent+='ALL OK';
  }
  run().catch(e=>{log.textContent+='FAIL '+e;log.style.color='red';cameraStop()}).finally(()=>clearInterval(task));
}
const page=html.replace('<head>','<head><base href="'+root+'"><script>('+isolate+')()</script>')
  .replace('</body>','<script>('+browserChecks+')()</script></body>');
writeFileSync(path,page);
console.log(path);
