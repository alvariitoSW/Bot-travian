import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url)),ruta=resolve(dir,'../AQVILA-Hegemonia.html');
const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(18000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.message.slice(0,200))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:60000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')));
const foto=async nombre=>{
  await p.waitForTimeout(250);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92});console.log('Captura',nombre);
};
const marco=p.frameLocator('#expedicion iframe'),cmd=k=>marco.locator('[data-orden="'+k+'"]').first();
try{
  await p.goto(pathToFileURL(ruta).href);await esperar();
  await pulsa('ejercito');await foto('cuartel');
  await pulsa('revista3d');await p.waitForSelector('#patioMil canvas');
  await p.waitForTimeout(600);await foto('revista');
  await p.locator('#patioMil canvas').click();await pulsa('acercarMil');await foto('revista-cerca');
  await pulsa('ejercito');
  await pulsa('soldadoMil:4');await pulsa('ordenMil:instruir:');
  assert.equal((await estado()).liga.ejercito.cuerpos[0].filas[3].xp,2);
  await pulsa('cuerpoMil:1');await pulsa('pestaMil:leva');await foto('levas');
  await pulsa('ordenMil:leva:llanura');
  await pulsa('pestaMil:consejo');await foto('consejo');
  await pulsa('salir');await p.reload();await esperar();await p.keyboard.press('j');
  await p.waitForSelector('.cuartel[open]');await pulsa('cuerpoMil:1');await pulsa('marchar');
  await pulsa('destino:siracusa');await foto('embarque');
  assert.equal(await p.locator('#cuerpoLiga').inputValue(),'1');
  await pulsa('enviar');
  await marco.locator('[data-orden="seguir"]:enabled').waitFor({timeout:60000});
  const campo=p.frames().find(f=>f.parentFrame());
  const cuenta=()=>campo.evaluate(()=>window.campoPolis.B.hombres.filter(h=>h.bando==='a').length);
  assert.equal(await cuenta(),16);
  await cmd('seguir').click();await p.waitForTimeout(2300);await cmd('pausa').click();
  await marco.locator('#pausa-capa [data-orden="menu"]').click();
  await p.waitForSelector('#expedicion[hidden]',{state:'attached'});
  const g=await estado();assert.equal(g.liga.expedicion.revista.length,16);
  await p.reload();await esperar();await pulsa('renuncia');await pulsa('retirarLiga');
  const h=await estado();assert.equal(h.liga.ejercito.cuerpos[1].combates,1);
  assert.equal(h.liga.ejercito.cuerpos[0].combates,0);
  assert.equal(h.liga.parte.muertos,g.liga.expedicion.revista.filter(n=>n===3).length);
  await pulsa('archivoMilitar');await foto('archivo');
  await pulsa('salir');await pulsa('capital');await pulsa('asamblea');await pulsa('ley:amparo');
  await pulsa('consejoMilitar');await pulsa('salir');
  await p.setViewportSize({width:390,height:844});await pulsa('ejercito');await foto('cuartel-movil');
  for(const tab of ['filas','leva','consejo','archivo']){
    await pulsa('pestaMil:'+tab);
    assert.ok(await p.locator('#ventana').evaluate(el=>el.scrollWidth<=el.clientWidth+1),tab+' desborda');
  }
  await pulsa('salir');await pulsa('pasar');await pulsa('cerrarTurno');
  assert.equal((await estado()).turno,2);
  assert.deepEqual(errores,[]);
  console.log('Cuartel, segunda compañía, despliegue de 16, retirada, móvil y política correctos.');
}catch(e){
  console.log(e.message.slice(0,500));console.log((await p.locator('body').innerText()).slice(-800));
  await foto('incidencia-cuartel');process.exitCode=1;
}finally{await b.close()}
