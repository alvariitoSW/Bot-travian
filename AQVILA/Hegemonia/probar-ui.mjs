import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url)),ruta=resolve(dir,'../AQVILA-Hegemonia.html');
const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu','--force_high_performance_gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(25000);
p.on('pageerror',e=>{errores.push(e.message);console.log('ERROR',e.message.slice(0,200))});
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,320))});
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
const marco=p.frameLocator('#expedicion iframe'),cmd=k=>marco.locator('[data-orden="'+k+'"]').first();
const listo=async()=>{
  await marco.locator('[data-orden="seguir"]:enabled').waitFor({timeout:60000});
  console.log('Campo cargado',await marco.locator('#pausa-capa').innerText());
};
try{
  await p.goto(pathToFileURL(ruta).href);await esperar();await foto('ciudad');
  await pulsa('mapamundo');await foto('mapamundo');
  console.log('Etiquetas',await p.locator('.ciudadLiga:visible').allTextContents());
  await pulsa('destino:siracusa');await foto('siracusa');
  await pulsa('enviar');await listo();await foto('mision');
  await cmd('seguir').click();await cmd('escudos').click();await p.waitForTimeout(2000);
  await cmd('pausa').click();await foto('pausa');await marco.locator('#pausa-capa [data-orden="menu"]').click();await p.waitForSelector('#expedicion[hidden]',{state:'attached'});
  const g=await estado();assert.ok(g.liga.expedicion.turno>0);
  assert.equal(g.acciones,2);
  console.log('Guardado en el pulso',g.liga.expedicion.turno);
  await p.reload();await esperar();await pulsa('reanudar');await listo();
  await cmd('seguir').evaluate(el=>{el.click();el.ownerDocument.querySelector('[data-orden="retirada"]').click()});await marco.locator('#retirar').click();
  await p.waitForSelector('#ventana[open]');await foto('parte');
  const f=await estado();assert.equal(f.liga.expedicion,null);assert.equal(f.liga.reveses,1);assert.equal(f.plata,g.plata);
  await pulsa('capital');await pulsa('pasar');await pulsa('cerrarTurno');
  await pulsa('mapamundo');await pulsa('atlas:centro');await pulsa('destino:tarento');await pulsa('via:pacto');await pulsa('enviar');
  assert.deepEqual((await estado()).liga.socios,['tarento']);
  await pulsa('balance');await p.getByText('Ruta de Tarento').waitFor();await pulsa('salir');
  await pulsa('fuera');await pulsa('atlas:centro');
  await p.setViewportSize({width:390,height:844});await foto('movil');await pulsa('puertos');await pulsa('destino:atenas');await foto('puerto-movil');
  await pulsa('fuera');await pulsa('capital');await foto('polis-movil');
  assert.deepEqual(errores,[]);
  console.log('Campaña conectada, sin errores ni peticiones de red.');
}catch(e){
  console.log(e.message.slice(0,500));console.log((await p.locator('body').innerText()).slice(-800));
  await foto('error');process.exitCode=1;
}finally{await b.close()}
