import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(20000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.message.slice(0,200))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:60000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.estrecho.v1')));
const principal=()=>p.evaluate(()=>localStorage.getItem('aqvila.hegemonia.v1'));
const foto=async nombre=>{
  await p.waitForTimeout(380);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92});console.log('Captura',nombre);
};
try{
  await p.goto(pathToFileURL(resolve(dir,'../AQVILA-Hegemonia.html')).href);await esperar();
  await pulsa('ejercito');await pulsa('ordenMil:instruir:');await pulsa('salir');
  const inicial=await principal();assert.ok(inicial);
  await p.goto(pathToFileURL(resolve(dir,'Siracusa.html')).href);
  await p.waitForURL(/escenario=siracusa/);await esperar();await foto('estrecho');
  await pulsa('vigilarEstrecho');await foto('amenaza-siracusa');
  await pulsa('fuera');await pulsa('exterior');await pulsa('seccionExt:defensa');
  await pulsa('ordenExt:proteger:siracusa:siracusa:0');await pulsa('salir');
  await pulsa('pasar');await pulsa('cerrarTurno');assert.equal((await estado()).liga.amenaza,null);
  await pulsa('diarioMar');await pulsa('filtroMar:guerra');await foto('defensa-siracusa');
  await pulsa('salir');await pulsa('capital');await pulsa('menu');await pulsa('nueva');
  await pulsa('reemplazar');await pulsa('pasar');await pulsa('cerrarTurno');
  const asedio=await estado();assert.equal(asedio.liga.amenaza.autor,'alejandria');
  await pulsa('mapamundo');await pulsa('destino:siracusa');
  await p.getByText('Dominio · Triarios').waitFor();
  await foto('bloqueo-siracusa');
  await pulsa('fuera');await pulsa('capital');await pulsa('menu');await pulsa('cambiarCampana');
  await p.waitForURL(/Hegemonia.html$/);await esperar();
  assert.equal(await principal(),inicial);assert.deepEqual((await estado()),asedio);
  assert.deepEqual(errores,[]);
  console.log('Escenario independiente, defensa, bloqueo y retorno a la partida original comprobados.');
}catch(e){
  console.log(e.message.slice(0,620));console.log((await p.locator('body').innerText()).slice(-660));process.exitCode=1;
}finally{await b.close()}
