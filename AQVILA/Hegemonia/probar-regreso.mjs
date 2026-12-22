// Una escolta en tiempo real de principio a fin en un perfil desechable.
import {chromium} from 'playwright';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-gpu']});
const p=await browser.newPage({viewport:{width:1440,height:940}});
const errores=[];
p.on('pageerror',err=>errores.push(err.message));
p.on('request',req=>{if(req.url().startsWith('http'))errores.push(req.url())});
p.setDefaultTimeout(30000);
const pulsa=async a=>{
  const modal=await p.locator('#ventana[open]').count();
  await p.locator((modal?'#ventana ':'')+'[data-a="'+a+'"]:visible').first().click();
};
const estado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('aqvila.hegemonia.v1')));
const listo=()=>p.waitForSelector('body[data-listo="si"]',{timeout:60000});
const foto=async n=>p.screenshot({path:resolve(dir,n+'.jpg'),quality:92});
try{
  await p.goto(pathToFileURL(resolve(dir,'../AQVILA-Hegemonia.html')).href);
  await listo();await foto('patrullas');await pulsa('ejercito');await pulsa('ordenMil:instruir:');
  await pulsa('marchar');await pulsa('destino:siracusa');await pulsa('enviar');
  const marco=p.frameLocator('#expedicion iframe');
  const seguir=marco.locator('[data-orden="seguir"]:enabled').first();
  await seguir.waitFor({timeout:60000});
  const inicio=await estado();assert.equal(inicio.liga.expedicion.guardia,'veteranos');
  assert.equal(inicio.liga.expedicion.destacamento.ids.length,32);
  await seguir.click();await marco.locator('[data-orden="reserva"]').first().waitFor();
  console.log('La guardia de 32 veteranos entra en combate con relevo.');
  await p.locator('#ventana[open] [data-a="archivoMilitar"]').waitFor({timeout:180000});
  const s=await estado(),a=s.liga.ejercito,c=a.cuerpos[0],parte=a.partes.at(-1);
  assert.equal(s.liga.expedicion,null);assert.equal(c.combates,1);
  assert.equal(32,c.filas.length+parte.perdidos.length);
  assert.equal(a.caidos,s.liga.parte.muertos);
  assert.equal(parte.heridos.length,c.filas.filter(h=>h.cura).length);
  assert.ok(c.filas.every(h=>h.misiones===1&&h.ultima==='siracusa'));
  assert.ok(c.filas.every(h=>!parte.perdidos.includes(h.id)));
  assert.equal(a.duelos.length,Number(parte.perdidos.length>0));
  assert.equal(s.poblacion,26-Math.floor(a.caidos/8));
  await foto('regreso');
  console.log('Parte real',s.liga.parte, 'Heridos',parte.heridos,'Caídos',parte.perdidos);
  if(a.duelos.length){
    await pulsa('consejoMilitar');await foto('familias');await pulsa('ordenMil:amparar:1');
    assert.equal((await estado()).liga.ejercito.duelos.length,0);
    await pulsa('salir');await pulsa('capital');
  }else await pulsa('capital');
  await pulsa('ejercito');await foto('supervivientes');
  await pulsa('salir');await pulsa('pasar');await pulsa('cerrarTurno');
  const final=await estado();
  await p.reload();await listo();await pulsa('ejercito');await pulsa('pestaMil:archivo');
  await p.getByText(/en Siracusa/).first().waitFor();
  assert.deepEqual((await estado()).liga.ejercito,final.liga.ejercito);
  assert.deepEqual(errores,[]);
  console.log('Regreso, familias, cierre y recarga correctos.');
}finally{await browser.close()}
