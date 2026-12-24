import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {heraclea} from '../js/ui-escaramuza.js';
import {iniciar,extension,distanciaGuardia} from '../js/batalla/campana.js';
import {TRAYECTORIAS} from '../js/batalla/trayectorias.js';
import {crearLucha} from '../js/gfx/lucha.js';
import {cruzaEntre,desviar,distancia2} from '../js/batalla/armas.js';
const require=createRequire(import.meta.url);
require('../js/data.js');
require('../js/tropas.js');
require('../js/tacticas.js');
const sim=require('../js/simulador.js');

for(const bando of ['roma','pirro']){
  const cfg=heraclea(bando);
  assert.equal(cfg.pueblo,bando==='roma'?'roma':'epiro');
  const S=sim.crear({...cfg,tacticas:true});
  iniciar(S,sim);
  const ele=S.man.filter(u=>u.tropa==='elefantes');
  assert.deepEqual(ele.map(u=>u.ala).sort(),[0,2]);
  assert.equal(ele.reduce((n,u)=>n+u.n,0),20);
  const salida=ele.map(u=>u.y);
  for(let i=0;i<50;i++)sim.paso(S);
  assert.deepEqual(ele.map(u=>u.y),salida);
  while(S.fase!=='fin'&&S.t<126)sim.paso(S);
  const aviso=S.reg.filter(e=>e.tipo==='elefantes-siris');
  assert.equal(aviso.length,1);
  assert(S.choqueSiris>0);
  assert(aviso[0].t>=Math.min(110,S.choqueSiris+8));
  assert(ele.some((u,i)=>Math.abs(u.y-salida[i])>2));
  assert(S.cercana.golpes>0);
  console.log(bando,'falange en contacto',S.choqueSiris,'elefantes',aviso[0].t);
}
const fal={tropa:'falange'},rom={tropa:'hastati'};
assert(distanciaGuardia(fal,rom)>distanciaGuardia(rom,rom)+3);
for(const [k,curva] of Object.entries(TRAYECTORIAS.falangita)){
  assert.equal(curva.length,31);
  const t=extension(fal,k,5.15)*30,i=Math.floor(t);
  assert(Math.abs(curva[i]+(curva[i+1]-curva[i])*(t-i)-5.15)<.001);
}
const pareja=['hastati','falange'].map((key,i)=>({key,est:0,lucha:true,lado:i,idx:i,x:0,z:i*6}));
const lucha=crearLucha(1,()=>true,()=>distanciaGuardia(fal,rom));
let bloqueos=0,golpes=0;
for(let i=0;i<600;i++){
  lucha.paso(pareja,i/30);
  const [a,b]=pareja;
  assert.notEqual(a.du.st,'golpe');
  if(b.du.st==='golpe'){golpes++;if(a.du.st==='para')bloqueos++;}
}
assert(golpes>0&&bloqueos>0);
// La hoja pasa de un lado al otro de una sarisa entre dos fotogramas.
for(const sentido of [-1,1]){
  const a={p:[0,1,0],dir:[sentido*.6,0,.8],r:.04,cola:0,largo:1,
    anterior:{a:[0,1,0],b:[-sentido*.6,1,.8]}};
  const v={a:[0,1,.65],b:[0,1,5.9],r:.028,tipo:'arma'};
  v.anterior={a:v.a,b:v.b};
  const r=desviar(a,[v]);
  assert(r.rapido&&!r.coste);
  assert(!cruzaEntre(r.a,r.b,a.anterior,v,a.r+v.r));
  assert(distancia2(r.a,r.b,v.a,v.b)>=(a.r+v.r)**2);
}
console.log('Sarisa, guardia, defensa anticipada y desvíos comprobados.');
