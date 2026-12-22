import assert from 'node:assert/strict';
import {guardiaNocturna,escolta,HZ} from '../js/atenas/escolta.js';
import {volver,validar} from '../js/atenas/polis.js';
import {MODOS} from '../js/batalla/reglas.js';
import {TROPAS} from '../js/batalla/tropas.js';
import {contacto} from '../js/batalla/contacto.js';
import {TRAYECTORIAS} from '../js/batalla/trayectorias.js';
import {leerFrente} from '../js/batalla/frente.js';
const copia=structuredClone;
const ids=Object.keys(TROPAS);
const armar=(modo,propios,rival)=>guardiaNocturna(43,{modo,propios,rival});
const base=armar('noche','hoplita','hoplita');
for(const k of ['modo','propios','rival'])for(const x of ['toString','__proto__',null,[]]){
  assert.equal(validar({...base,[k]:x}),false);
  assert.throws(()=>guardiaNocturna(1,{[k]:x}));
}
for(const id of ids){
  const t=TROPAS[id],hab=t.habilidad;
  for(const gesto of new Set(t.golpes)){
    const z=TRAYECTORIAS[id][gesto];
    assert.equal(z.length,31);
    assert.ok(z.every(Number.isFinite));
    const a=contacto(id,gesto,1.22),b=contacto(id,gesto,1.48);
    assert.ok(a>=1/3&&b>=a&&b<=.6);
  }
  const p=armar('noche',id,'hoplita'),e=escolta(p);
  assert.ok(e.mandar('escudos'));assert.ok(!e.mandar('escudos'));
  assert.equal(e.a.postura,hab.id);
  assert.equal(e.a.cols[0].ids[0].tropa.defensa,t.defensa+hab.defensa);
  for(let i=0;i<5*HZ+1;i++){
    if(i===4*HZ){e.mandar(e.sector);e.mandar('empujar');}
    e.avanza();
  }
  assert.equal(Boolean(e.descargas[0].cubierta),!!hab.cubre);
  while(e.paso<hab.dura*HZ+2)e.avanza();
  assert.ok(e.B.recarga('a')<0);
  assert.equal(e.a.postura,'normal');
  assert.equal(e.a.cols[0].ids[0].tropa,t);
}
console.log('Cuatro habilidades, trayectorias, flechas y recargas verificadas.');
function dirigir(e){
  if(e.cfg.duelo){
    if(e.puedeParar&&e.ventana)e.mandar('parar');
    else if(e.puedeAtacar&&e.rival.d.fase==='abierto')e.mandar('golpear');
  }else{
    if(e.paso===21*HZ)e.mandar('reserva');
    if(e.tramo>=3&&e.tramo<11&&(!e.a.habilidad.fijo||e.energia<40))e.mandar('escudos');
    e.mandar(e.sector);
    e.mandar(e.flechas||e.energia<20||e.accion==='resistir'&&e.energia<63?'resistir':'empujar');
  }
}
function comprobar(p,e){
  assert.ok(e.final);
  assert.ok(validar(p));
  volver(p,e.final);
  assert.ok(validar(p));
  const copiaP=copia(p),repe=escolta(p,true);
  assert.equal(repe.mandar('retirada'),false);
  for(let i=0;i<=p.turno&&!repe.final;i++)repe.avanza();
  assert.deepEqual(repe.final,e.final);
  assert.equal(repe.B.huella(),e.B.huella());
  assert.deepEqual(copiaP,p);
}
for(const modo of Object.keys(MODOS)){
  let victorias=0,n=0;
  for(const propios of ids)for(const rival of ids){
    const p=armar(modo,propios,rival),e=escolta(p);
    for(let i=0;i<e.total*HZ&&!e.final;i++){
      dirigir(e);
      if(i===3*HZ&&propios===rival){
        const otro=escolta(copia(p));
        assert.equal(otro.B.huella(),e.B.huella());
        assert.equal(otro.energia,e.energia);
      }
      e.avanza();
    }
    comprobar(p,e);n++;
    if(e.final.victoria||e.final.carros===12)victorias++;
    assert.ok(e.B.hombres.every(h=>[h.vida,h.x,h.z,h.cansancio].every(Number.isFinite)));
    if(modo==='duelo')assert.equal(e.B.hombres.length,2);
  }
  console.log(modo,n,'partidas y repeticiones idénticas.',victorias,'victorias con la estrategia de prueba.');
  assert.ok(victorias>0);
  const p=armar(modo,'hastatus','galo'),e=escolta(p);
  for(let i=0;i<HZ;i++)e.avanza();
  assert.ok(e.mandar('retirada'));comprobar(p,e);
}
const p=armar('duelo','hastatus','galo'),e=escolta(p);
while(!e.final)e.avanza();
assert.equal(e.final.victoria,false);
const S={man:[-40,0,40,44].map((x,id)=>({x,id,lado:id===3?1:0,estado:'firme',moral:.81,n:30,fatiga:.2})),cont:{2:[{cara:'costado'}]}};
const antes=copia(S),f=leerFrente(S);
assert.deepEqual(f.filas,[90,30]);assert.equal(f.riesgo.nombre,'Derecha');
assert.equal(f.riesgo.prioridad,2);assert.deepEqual(S,antes);
console.log('Retiradas, derrota sin intervención y detección de flanqueo verificadas.');
