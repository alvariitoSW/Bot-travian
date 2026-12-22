import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(30000);
p.setDefaultNavigationTimeout(90000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.stack.slice(0,400))});
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,230))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:60000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const bat=k=>p.locator('[data-bat="'+k+'"]').click();
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.estrecho.v1')));
const foto=async nombre=>{
  await p.waitForTimeout(500);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92});console.log('Captura',nombre);
};
try{
  await p.goto(pathToFileURL(resolve(dir,'../AQVILA-Hegemonia.html')).href+'?escenario=siracusa');await esperar();
  await pulsa('interceptar:alejandria');await foto('plan-playa');
  await pulsa('enviarCampo');await foto('campo-playa');
  await bat('cerca');await p.waitForTimeout(1200);await foto('campo-cerca');
  await bat('vista');await bat('plan2');await bat('fila3');await bat('hito2');
  await bat('pausa');await bat('velocidad');await p.waitForTimeout(4300);await bat('pausa');
  await foto('campo-ataque');
  const g=await estado();assert.ok(g.liga.expedicion.turno>0);
  await bat('mapa');await p.reload();await esperar();await pulsa('reanudar');
  assert.deepEqual((await estado()).liga.expedicion,g.liga.expedicion);
  await p.setViewportSize({width:390,height:844});await foto('campo-movil');
  await p.setViewportSize({width:1440,height:900});
  await bat('todos');await bat('avanzar');await bat('velocidad');await bat('velocidad');await bat('pausa');
  await p.locator('[data-bat="fin"]').waitFor({timeout:110000});await foto('campo-final');await bat('fin');
  await foto('campo-parte');
  const final=await estado();assert.equal(final.liga.expedicion,null);console.log(final.liga.parte);
  assert.equal(final.liga.mundo.f.alejandria.e.n,39-final.liga.parte.campal.bajas);
  if(final.liga.parte.victoria)assert.equal(final.liga.mundo.f.alejandria.e.a,null);
  await pulsa('capital');await pulsa('pasar');await pulsa('cerrarTurno');
  await p.goto(pathToFileURL(resolve(dir,'../AQVILA-Hegemonia.html')).href);await esperar();
  await pulsa('mapamundo');await pulsa('destino:atenas');await pulsa('granBatalla');await pulsa('enviarCampo');await foto('campo-atenas');
  await bat('mapa');await pulsa('renuncia');await pulsa('retirarLiga');await pulsa('capital');
  assert.deepEqual(errores,[]);
} catch(e) {console.log(e.message.slice(0,700));await foto('error-campo');throw e}
finally{await b.close()}
