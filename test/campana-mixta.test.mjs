import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import * as C from '../js/batalla/campana.js';
import {distribuir,emplazar} from '../js/batalla/ejercito.js';
import {leerFrente} from '../js/batalla/frente.js';
import {distancia2,desviar} from '../js/batalla/armas.js';
import {crearLucha} from '../js/gfx/lucha.js';
const require=createRequire(import.meta.url);
require('../js/data.js');
const G=require('../js/game.js'),sim=require('../js/simulador.js');
G.newGame('Campaña mixta');
const almacen=new Map();
global.localStorage={getItem:k=>almacen.get(k),setItem:(k,v)=>almacen.set(k,v),removeItem:k=>almacen.delete(k)};
const tropas=[{hastati:721,hoplitas:480,triarii:240,galos:240,equites:179,velites:240},
  {hoplitas:480,galos:1080,hastati:360,jinetes:180}];
const info={city:'capua',kind:'attack',cfg:{seed:987,defender:1,wall:1,terreno:'llano',sides:[
  {name:'Roma',units:tropas[0]},{fac:'galos',name:'Galos',units:tropas[1]}]}};
const S=G.estadoGuerra(info,null);
C.iniciar(S,sim);
assert.deepEqual(S.n0,tropas);
const mios=S.man.filter(u=>!u.lado),grupos=distribuir(mios,true);
assert.deepEqual(grupos.flat().map(u=>u.id).sort(),mios.map(u=>u.id).sort());
assert.equal(emplazar([[],[],[],mios],sim),false);
assert(emplazar(grupos,sim));
assert.deepEqual(distribuir(mios).map(l=>l.map(u=>u.id).sort()),grupos.map(l=>l.map(u=>u.id).sort()));
assert.deepEqual(leerFrente(S).sectores.map(s=>s.hombres),grupos.map(l=>l.reduce((n,u)=>n+u.n,0)));
assert.equal(leerFrente(S).filas[0],2100);
for(const a of mios)for(const b of mios){
  if(a===b)continue;
  assert(Math.abs(a.x-b.x)>=(sim.frente(a)+sim.frente(b))/2||Math.abs(a.y-b.y)>=(sim.fondo(a)+sim.fondo(b))/2);
}
const reserva=grupos[3][0];
assert.equal(reserva.tropa,'triarii');
assert.equal(C.habilidad(S,[reserva.id,reserva.id,mios.find(u=>u.tropa==='velites').id,S.man.length-1]),1);
assert.equal(C.marcha(S,reserva),0);
assert.equal(C.habilidad(S,[reserva.id]),0);
while(!Object.keys(S.cercana.pares).length&&S.t<145)sim.paso(S);
assert(S.t<145);
const [a,b]=Object.keys(S.cercana.pares)[0].split('-').map(x=>S.man[x]);
assert(C.gesto(S,a,b,1,1));
assert(Number.isFinite(C.extension(a,C.gesto(S,a,b,1,1),1.22)));
const sinOrden=sim.cargar(sim.guardar(S));
assert(C.habilidad(S,[a.id]));
assert.notEqual(C.factor(S,a,b,'frente'),C.factor(sinOrden,sinOrden.man[a.id],sinOrden.man[b.id],'frente'));
sim.avanzar(S,3.8);
G.guardarGuerra(info,S,null);
delete sim.motorCercano;
const reanudada=G.guerraGuardada(info).estado;
assert.deepEqual(reanudada.n0,tropas);
sim.avanzar(S,25);sim.avanzar(reanudada,25);
assert.equal(sim.guardar(S),sim.guardar(reanudada));
sim.avanzar(sinOrden,S.t-sinOrden.t);
assert.notDeepEqual(S.man.map(u=>u.n),sinOrden.man.map(u=>u.n));
G.jugarGuerra(S);
assert.equal(S.fase,'fin');
assert(S.cercana.golpes>0&&S.cercana.paradas>0);
const r=G.resultadoNueva(info,sim.resumen(S),null);
for(const i of [0,1])for(const [tipo,n] of Object.entries(tropas[i]))
  assert.equal((r.lost[i][tipo]||0)+(r.surv[i][tipo]||0)+(r.heridos?.[i][tipo]||0),n);
console.log('Campaña de 4.200 soldados. Guardado, habilidades, bajas y reservas comprobados.',S.cercana.golpes,'golpes,',S.cercana.paradas,'paradas.');
// Una pareja recíproca incluso si dos combatientes quieren el mismo rival.
const filas=[0,1,2,3].map(idx=>({idx,est:0,lucha:true,x:idx%2,z:idx<2?0:1.75,lado:idx<2?0:1}));
const L=crearLucha();L.paso(filas,.04);
for(const f of filas)assert.equal(f.du.rival.du.rival,f);
filas[0].est=1;L.paso(filas,.08);
assert(!filas.some(f=>f.du.rival===filas[0]));
const A=[0,1,0],B=[0,1,2],D=[-1,1,1],E=[1,1,1];
assert.equal(distancia2(A,B,D,E),0);
assert.equal(distancia2(A,B,[1,1,0],[1,1,2]),1);
assert.equal(distancia2(A,A,D,E),1);
assert.equal(distancia2(A,B,E,E),1);
for(const largo of [.72,1.04,1.95])for(const r of [.03,.052,.25]){
  const arma={p:A,dir:[0,0,1],r:.04,cola:.14,largo};
  const otro={a:[-1,1,largo*.85],b:[1,1,largo*.85],r};
  let v;
  for(let i=0;i<8;i++){
    v=desviar(arma,[otro],v);
    assert(v.antes>0&&v.fondo===0);
    assert(distancia2(v.a,v.b,otro.a,otro.b)>=(r+arma.r)**2);
    assert(Math.abs(Math.hypot(...v.a.map((x,j)=>x-v.b[j]))-largo-.14)<1e-8);
  }
}
console.log('Armas y parejas. Se mantiene la longitud de los filos, las astas y los mangos.');
// El tajo cruza una lanza entre dos poses, a pesar de empezar y acabar lejos.
const rapido=desviar({p:A,r:.04,dir:[.4,0,Math.sqrt(.84)],cola:.14,largo:2,
  anterior:{a:[.056,1,-.128],b:[-.8,1,1.833]}},
  [{a:[0,0,1],b:[0,2,1],r:.03,tipo:'arma',anterior:{a:[0,0,1],b:[0,2,1]}}]);
assert.equal(rapido.antes,0);
assert(rapido.rapido&&!rapido.cruza&&!rapido.fondo);
console.log('Tajo rápido. Se detecta y desvía el cruce entre dos poses separadas.');
