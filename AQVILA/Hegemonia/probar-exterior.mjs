import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url)),ruta=resolve(dir,'../AQVILA-Hegemonia.html');
const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(15500);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.message.slice(0,200))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:60000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')));
const foto=async nombre=>{
  await p.waitForTimeout(380);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92});console.log('Captura',nombre);
};
const turno=async()=>{await pulsa('pasar');await pulsa('cerrarTurno')};
try{
  await p.goto(pathToFileURL(ruta).href);await esperar();
  await pulsa('mapamundo');await foto('campana-viva');
  assert.equal(await p.locator('.estandarteMapa:visible').count(),8);
  await pulsa('capaMar:comercio');await foto('convoyes');await pulsa('mercante:roma');await foto('exterior');
  await pulsa('seguirMar:roma');await foto('legion');
  await pulsa('atlas:centro');await pulsa('capaMar:dominios');await foto('influencia');
  await pulsa('capaMar:campana');await pulsa('potencia:roma');
  await pulsa('ordenExt:embargo:roma::0');
  let s=await estado();assert.equal(s.liga.mundo.f.roma.e.a,null);assert.equal(s.acciones,2);
  await pulsa('salir');await pulsa('destino:siracusa');await pulsa('via:pacto');await pulsa('enviar');
  await pulsa('fuera');await turno();await pulsa('atlas:centro');await pulsa('exterior');await pulsa('seccionExt:defensa');
  await foto('guarnicion');await pulsa('ordenExt:proteger:siracusa:siracusa:0');
  s=await estado();assert.equal(s.liga.mundo.guardia.id,'siracusa');
  await pulsa('salir');await pulsa('ejercito');await pulsa('pestaMil:leva');await foto('leva-guarnicion');await pulsa('salir');
  await p.reload();await esperar();await p.keyboard.press('x');await p.locator('.exterior[open]').waitFor();
  assert.deepEqual((await estado()).liga.mundo,s.liga.mundo);
  await pulsa('seccionExt:diario');await foto('diario');await pulsa('salir');
  await pulsa('mapamundo');await turno();await turno();await foto('otono-mar');
  assert.equal((await estado()).liga.mundo.guardia,null);
  await p.setViewportSize({width:390,height:844});await pulsa('atlas:centro');await foto('exterior-movil-mapa');
  await pulsa('exterior');await foto('exterior-movil');
  for(const tab of ['potencias','defensa','diario']){
    await pulsa('seccionExt:'+tab);
    assert.ok(await p.locator('#ventana').evaluate(el=>el.scrollWidth<=el.clientWidth+1),tab+' desborda');
  }
  await pulsa('salir');await pulsa('puertos');await pulsa('destino:mesina');await foto('exterior-movil-puerto');
  assert.deepEqual(errores,[]);
  console.log('Embargo, convoyes, ocho ejércitos, mapa de influencia, guardia, cuatro estaciones y recarga verificados.');
}catch(e){
  console.log(e.message.slice(0,650));console.log((await p.locator('body').innerText()).slice(-800));
  await foto('incidencia-exterior');process.exitCode=1;
}finally{await b.close()}
