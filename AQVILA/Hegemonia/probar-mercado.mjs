import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({channel:'msedge',headless:true,timeout:120000,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(180000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.message,e.stack.slice(0,320))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:120000});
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
  await p.goto(pathToFileURL(resolve(dir,'Precio.html')).href);
  await p.waitForURL(/escenario=precio/);await esperar();
  await pulsa('lonja:consejo');await foto('precio-consejo');await sinDesborde();
  await pulsa('ofrecer:mutua:');await foto('precio-votacion');
  await pulsa('cerrarTrato:mutua:');
  assert.equal((await estado()).liga.mercado.edicto.tipo,'mutua');
  await pulsa('lonja:precios');await foto('precio-lonja');
  await pulsa('lonja:rutas');await foto('precio-rutas');
  await p.setViewportSize({width:390,height:844});await foto('precio-rutas-movil');await sinDesborde();
  await p.locator('#puertoPrecio').selectOption('tarento');
  await pulsa('lonja:precios');await foto('precio-lonja-movil');await sinDesborde();
  await pulsa('lonja:reservas');await sinDesborde();
  await pulsa('presion:rivalidad');assert.equal((await estado()).liga.mercado.modo,'rivalidad');
  await pulsa('presion:normal');
  await pulsa('lonja:precios');await pulsa('ofrecer:canteros');await sinDesborde();
  await pulsa('cerrarTrato:canteros:');assert.equal((await estado()).piedra,42);
  await pulsa('salir');await p.setViewportSize({width:1366,height:768});
  await p.reload();await esperar();await p.keyboard.press('c');
  await pulsa('lonja:rutas');await pulsa('lonja:rutas:tarento:grano');await pulsa('verMarPrecio:tarento');
  await foto('precio-mapa');await pulsa('lonja:rutas:tarento:grano');await pulsa('salir');
  await pulsa('capital');await pulsa('pasar');await pulsa('cerrarTurno');
  const q=await estado();assert.equal(q.turno,15);assert.equal(q.liga.mercado.historial[0].t,14);
  await pulsa('menu');await pulsa('cambiarCampana');await p.waitForURL(/Hegemonia.html$/);await esperar();
  await pulsa('comercio');await pulsa('lonja:rutas');
  await pulsa('lonja:rutas:siracusa:grano');await pulsa('ofrecer:grano:siracusa');await pulsa('cerrarTrato:grano:siracusa');
  await pulsa('salir');await pulsa('pasar');await pulsa('cerrarTurno');
  const base=await p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')));
  assert.equal(base.liga.mercado.historial[0].origen,'siracusa');
  assert.deepEqual(await estado(),q);assert.deepEqual(errores,[]);
  console.log('Mercado, mapa, ratificación, navegación móvil, dos guardados y llegada del flete correctos.');
}catch(e){console.log(e.message.slice(0,480));console.log((await p.locator('body').innerText()).slice(-450));await foto('diagnostico-mercado');process.exitCode=1}
finally{await b.close()}
