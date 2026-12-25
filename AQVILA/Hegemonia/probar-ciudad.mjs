import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({channel:'msedge',headless:true,timeout:120000,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(180000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.message,e.stack.slice(0,320))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:40000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.precio.v1')));
const foto=async nombre=>{
  await p.waitForTimeout(300);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92,timeout:90000});console.log('Captura',nombre);
};
const sinDesborde=async()=>assert.ok(await p.locator('#ventana').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Desborde en la lonja');
try{
  await p.goto(pathToFileURL(resolve(dir,'../AQVILA-Hegemonia.html')).href);await esperar();
  await pulsa('polis:barrios');await foto('ciudad-barrios');await sinDesborde();
  await pulsa('polis:debate');await foto('ciudad-debate');
  await pulsa('aplazarCivil');await p.keyboard.press('b');
  await pulsa('polis:leyes');await sinDesborde();await pulsa('polis:archivo');assert.equal(await p.locator('#ventana details').count(),27);
  await p.setViewportSize({width:390,height:844});await pulsa('polis:barrios');await foto('ciudad-movil');await sinDesborde();
  await pulsa('polis:obras');await sinDesborde();
  await p.setViewportSize({width:1440,height:900});await pulsa('polis:obras:faro');await foto('ciudad-obras');
  await p.locator('[data-a^="proponerPolis:obra:faro:"]').click();
  await p.locator('[data-a^="confirmarPolis:obra:faro:"]').click();
  await pulsa('cancelar');
  const normal=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')));
  for(let i=1;i<=3;i++){
    await pulsa('pasar');await pulsa('cerrarTurno');
    const t=await normal(),f=t.liga.ciudad.obras[0];
    assert.equal(f.fase,i);
    if(i===1){
      await p.reload();await esperar();await p.keyboard.press('b');await pulsa('polis:debate');
      await p.locator('[data-a^="proponerPolis:decision:"]').first().click();
      await p.locator('[data-a^="confirmarPolis:decision:"]').click();await pulsa('salir');
    }
    await pulsa('solar:'+f.solar);
    await foto('ciudad-faro-'+i);await pulsa('cancelar');
  }
  await p.keyboard.press('b');await pulsa('polis:leyes');
  await pulsa('proponerPolis:norma:barrios:-1');await pulsa('confirmarPolis:norma:barrios:-1');
  await pulsa('salir');assert.equal((await normal()).liga.ciudad.leyes[0].id,'barrios');
  await p.keyboard.press('m');await p.locator('#miniLiga').click({position:{x:50,y:45}});
  await p.keyboard.press('+');await p.keyboard.press('d');await foto('ciudad-atlas');
  await pulsa('capital');await pulsa('polis:barrios');
  await p.locator('[data-a^="focoCivil:"][data-a$=":fuente"]').first().click();
  await pulsa('mudarCivil:35');await p.locator('[data-a^="proponerPolis:mudar:35:"]').first().click();
  await p.locator('[data-a^="confirmarPolis:mudar:35:"]').click();
  assert.equal((await normal()).mapa[35].tipo,null);
  assert.deepEqual(errores,[]);console.log('Ciudad en PC y móvil, aplazamiento, voto, tres tramos del faro y recarga correctos.');
}catch(e){console.log(e.message.slice(0,480));console.log((await p.locator('body').innerText()).slice(-450));await foto('diagnostico-ciudad');process.exitCode=1}
finally{await b.close()}
