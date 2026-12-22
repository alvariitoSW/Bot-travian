import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const b=await chromium.launch({channel:'msedge',headless:true,timeout:120000,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const errores=[];
const p=await b.newPage({viewport:{width:1440,height:900}});
p.setDefaultTimeout(180000);p.setDefaultNavigationTimeout(180000);
p.on('pageerror',e=>{errores.push(e.message);console.log('Error',e.stack.slice(0,320))});
p.on('request',req=>{if(req.url().startsWith('http'))errores.push('Red externa '+req.url())});
const esperar=()=>p.waitForSelector('body[data-listo="si"]',{timeout:120000});
const pulsa=async a=>{
  const raiz=(await p.locator('#ventana[open]').count())?'#ventana ':'';
  return p.locator(raiz+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.invierno.v1')));
const foto=async nombre=>{
  await p.waitForTimeout(300);
  await p.screenshot({path:resolve(dir,nombre+'.jpg'),quality:92,timeout:90000});console.log('Captura',nombre);
};
try{
  await p.goto(pathToFileURL(resolve(dir,'Invierno.html')).href);
  await p.waitForURL(/escenario=invierno/);await esperar();
  await pulsa('gob:ciudades:siracusa');await foto('invierno-consejo');
  for(const [k,explicacion] of [['cartago','convoyes'],['campesinos','cosecha']]){
    await pulsa('propuestaGob:villa:'+k+':siracusa');
    assert.ok((await p.locator('#ventana').innerText()).includes(explicacion));
    await pulsa('gob:ciudades:siracusa');
  }
  await pulsa('propuestaGob:villa:socorro:siracusa');await foto('invierno-votos');
  await pulsa('aplicaGob:villa:socorro:siracusa');
  let s=await estado();assert.equal(s.grano,24);assert.equal(s.acciones,2);
  await pulsa('gob:dirigentes');await foto('dirigentes');
  await pulsa('gob:dirigentes:0');await pulsa('propuestaGob:persona:coalicion:0');await pulsa('aplicaGob:persona:coalicion:0');
  await pulsa('gob:elecciones');await foto('elecciones');
  await p.setViewportSize({width:390,height:844});await foto('elecciones-movil');
  const sinDesborde=async()=>assert.ok(await p.locator('#ventana').evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  await sinDesborde();await pulsa('gob:ciudades');await foto('gobierno-movil');await sinDesborde();
  await pulsa('salir');await foto('ciudad-gobierno-movil');await pulsa('gob');await pulsa('salir');
  await p.setViewportSize({width:1440,height:900});await p.reload();await esperar();
  assert.equal((await estado()).liga.politica.pacto.i,0);
  await p.keyboard.press('g');await pulsa('gob:ciudades');await pulsa('destino:siracusa');await foto('puerto-gobierno');
  await pulsa('gob:ciudades:siracusa');await pulsa('salir');await pulsa('capital');
  await pulsa('pasar');await foto('cierre-gobierno');await pulsa('cerrarTurno');
  s=await estado();assert.equal(s.turno,5);assert.equal(s.liga.politica.inviernos.length,1);
  await pulsa('asamblea');await pulsa('gob:elecciones');await pulsa('salir');
  await pulsa('menu');await pulsa('cambiarCampana');await p.waitForURL(/Hegemonia.html$/);await esperar();
  await pulsa('gob');await pulsa('gob:ciudades');await foto('primera-alianza');
  await pulsa('destino:tarento');await pulsa('via:pacto');await pulsa('enviar');
  await pulsa('gob:ciudades:tarento');await pulsa('propuestaGob:villa:tributo:tarento');await pulsa('aplicaGob:villa:tributo:tarento');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')).liga.gobierno.villas.tarento.regimen),'tributo');
  assert.deepEqual(await estado(),s);
  assert.deepEqual(errores,[]);
  console.log('Gobierno, coalición, cierre, navegación, móvil y guardados separados correctos.');
}catch(e){console.log(e.message.slice(0,600));console.log((await p.locator('body').innerText()).slice(-500));await foto('diagnostico-gobierno');process.exitCode=1}
finally{await b.close()}
