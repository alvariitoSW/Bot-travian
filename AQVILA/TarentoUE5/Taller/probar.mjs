import {chromium} from 'playwright';
import fs from 'node:fs';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try {
 const p=await b.newPage({viewport:{width:1440,height:810}});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='warning'||!m.text().includes('ReadPixels'))console.log(m.text().slice(-1100))});
 p.setDefaultTimeout(90000);
 await p.goto(pathToFileURL(resolve(root,'../Tarento-El-Pozo.html')).href);
 await p.locator('#jugar').click();
 await p.waitForFunction(()=>window.ready||document.getElementById('state').textContent.includes('WebGL'),null,{polling:180});
 assert.ok(await p.evaluate(()=>window.ready));
 const shot=async n=>{await p.evaluate(()=>{manual=true;$('help').hidden=$('place').hidden=$('trama').hidden=true;draw()});await p.screenshot({path:resolve(root,n+'.jpg'),quality:94})};
 await shot('Tarento');console.log('Primer plano guardado');
 assert.ok(await p.evaluate(()=>reduced&&renderer.getPixelRatio()<1));await p.keyboard.press('q');assert.ok(await p.evaluate(()=>!reduced));await p.keyboard.press('q');
 await p.mouse.move(350,315);await p.mouse.down();await p.mouse.move(420,354);await p.mouse.up();
 assert.ok(await p.evaluate(()=>state.yaw>0&&state.pitch<-.05));
 await p.mouse.wheel(0,200);await p.waitForFunction(()=>state.zoom>1.3);
 await p.keyboard.press('r');
 await p.keyboard.press('f');assert.equal(await p.evaluate(()=>state.lit),false);await p.keyboard.press('f');
 await p.keyboard.down('w');await p.waitForFunction(()=>state.d>1.45);await p.keyboard.up('w');
 console.log('Avance con teclado',await p.evaluate(()=>state.d));
 await p.evaluate(()=>{reset();state.d=2.76;state.x=.71;state.yaw=.43;state.zoom=state.zoomNow=2.16;update(.02);draw()});
 await shot('Pozo');await p.keyboard.press('e');assert.ok(await p.evaluate(()=>state.seen));
 await p.evaluate(()=>{for(let i=0;i<88;i++)update(.05)});
 assert.equal(await p.evaluate(()=>groups[5].visible),false);
 const test=await p.evaluate(()=>{
  let ok=true;const h=[];
  for(const [x1,d1,x2,d2] of [[.4,1.82,4.58,1.82],[4.58,1.82,4.58,6.34],[4.58,6.34,.4,6.34],[.4,6.34,.4,1.82]]){
    for(let i=0;i<100;i++)ok=ok&&free(x1+(x2-x1)*i/100,d1+(d2-d1)*i/100)
  }
  reset();keys.add('KeyW');keys.add('ShiftLeft');for(let i=0;i<442;i++){update(1/40);if(i%40===0)h.push([state.d,state.h])}keys.clear();
  let end=state.d;reset();state.x=1.94;for(let i=0;i<42;i++)move(0,.15);
  return {end,blocked:state.d<3.12,h,fullCircle:ok}
 });console.log(test);assert.ok(test.end>44&&test.blocked&&test.fullCircle);
 await p.evaluate(()=>{reset();state.d=12.4;state.h=heightAt(state.d);state.zoom=state.zoomNow=2.48;update(.02);draw()});await shot('Subida');
 await p.evaluate(()=>{state.yaw=Math.PI;state.rotation=Math.PI;update(.02);draw()});await shot('Regreso');
 await p.keyboard.press('r');assert.equal(await p.evaluate(()=>state.d),0);assert.equal(errors.length,0);console.log('OK')
}finally{await b.close()}
