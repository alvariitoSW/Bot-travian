/* node test/atenas.test.mjs — El precio del pan, reglas y restauración de la escolta. */
import assert from 'node:assert/strict';
import {nueva,CLAVE,FLETE,distritos,balance,validar,ratificar,volver,desenlace} from '../js/atenas/polis.js';
import {escolta,HZ} from '../js/atenas/escolta.js';

const copia=s=>JSON.parse(JSON.stringify(s));
function votacion(cambios={}){
  return {...nueva(1),fase:'asamblea',...cambios};
}
function tierra(cambios={}){
  const s=votacion({pactos:['filon'],...cambios});
  assert.ok(ratificar(s));
  assert.equal(s.fase,'paso');
  assert.ok(validar(s));
  return s;
}
assert.notEqual(CLAVE,'aqvila-save-v1');
assert.ok(validar(nueva()));
assert.equal(balance(nueva()).pan,3);
assert.equal(ratificar(votacion()),false);
assert.equal(ratificar(votacion({via:'mar',pactos:['demos']})),false);
assert.equal(ratificar(votacion({pactos:['demos']})),true);
assert.equal(balance(votacion({guardia:'leva'})).plazo,3);
assert.equal(balance(votacion({guardia:'leva',puerto:'jornal'})).plazo,1);

let presupuestos=0;
for(const [agora,,,a=0] of distritos.agora.opciones)
for(const [puerto,,,p=0] of distritos.puerto.opciones)
for(const [guardia,,,g=0] of distritos.guardia.opciones){
  const s=votacion({agora,puerto,guardia,pactos:['filon','demos','cleon']});
  assert.equal(balance(s).tesoro,120-a-p-g-30);
  assert.equal(validar(s),a+p+g+30<=120);
  assert.equal(ratificar(s),a+p+g+30<=120);
  presupuestos++;
}
assert.equal(presupuestos,27);
console.log('Atenas · Presupuestos, jornales y mayorías');

for(const flete of ['plata','grano']){
  const s=votacion({via:'mar',pactos:['filon','demos'],flete});
  const plata=flete==='plata';
  assert.ok(ratificar(s));
  assert.equal(s.fase,'mar');
  assert.equal(ratificar(s),false);
  volver(s);
  assert.equal(s.fase,'mar','La concesión se decide antes de repartir el trigo');
  s.fallo='cumplir';
  volver(s);
  assert.ok(validar(copia(s)));
  assert.equal(s.resultado.carros,plata?12:9);
  assert.equal(s.resultado.heridos,0);
  const d=desenlace(s,'cumplir','familias'),r=desenlace(s,'romper','guardar');
  assert.equal(d.tasas,20);
  assert.equal(d.saldo,120-35-(plata?FLETE:0));
  assert.equal(d.pan,plata?15:12);
  assert.equal(r.tasas,0);
  assert.equal(d.confianza-r.confianza,12);
  assert.ok(r.abandono&&r.rompe);
  assert.ok(validar({...s,fase:'final',ayuda:'familias'}));
}
assert.equal(ratificar(votacion({via:'mar',pactos:['filon'],guardia:'veteranos',agora:'compra',flete:'plata'})),false);
console.log('Atenas · Flete en plata o grano, compromisos y regreso por mar');

const quieta=escolta(tierra());
assert.equal(quieta.mandar('reserva'),false);
for(let i=0;i<60*HZ&&!quieta.final;i++)quieta.avanza();
assert.equal(quieta.final.motivo,'rota');
assert.ok(quieta.final.carros>0&&quieta.final.carros<12);

function ordenes(e){
  const t=e.paso/HZ;
  if(t%14===5){
    e.mandar(e.sector);
    e.mandar('escudos');
    e.mandar('empujar');
  }
  if(t%14===12)e.mandar('resistir');
}
const s=tierra(),e=escolta(s);
for(let i=0;i<21*HZ;i++){
  if(i===19*HZ){
    assert.equal(e.mandar('escudos'),false,'La falange no está disponible durante la recarga');
  }
  ordenes(e);e.avanza();
}
assert.ok(!e.final);
assert.ok(validar(copia(s)));
assert.ok(e.mandar('resistir'));
const guardado=copia(s),reinicio=escolta(guardado);
assert.deepEqual(s,guardado);
assert.equal(e.B.huella(),reinicio.B.huella());
assert.equal(e.accion,reinicio.accion);
assert.equal(e.energia,reinicio.energia);
for(const motor of [e,reinicio]){
  for(let i=0;i<60*HZ&&!motor.final;i++){ordenes(motor);motor.avanza();}
}
assert.equal(e.B.huella(),reinicio.B.huella());
assert.deepEqual(e.final,reinicio.final);
assert.equal(e.final.carros,12);
assert.equal(e.final.segundos,60);
assert.equal(e.final.motivo,'cruzan');
volver(s,e.final);
assert.ok(validar(copia(s)));
assert.equal(desenlace(s,'cumplir','familias').heridos,Math.max(0,e.final.heridos-16));
assert.equal(desenlace(s,'cumplir','pan').pan,17);
assert.equal(validar({...s,resultado:{...e.final,heridos:'dato roto'}}),false);
assert.equal(validar({...s,pactos:['demos','demos']}),false);
assert.equal(validar({...s,ordenes:[[2,'empujar'],[1,'izq']]}),false);
console.log('Atenas · Rotura, victoria, cuidados y repetición exacta del combate');

const corta=tierra({puerto:'atajo',guardia:'leva'}),ret=escolta(corta);
assert.equal(ret.total,48);
for(let i=0;i<8*HZ;i++)ret.avanza();
assert.equal(ret.mandar('reserva'),true);
assert.equal(ret.mandar('reserva'),false);
assert.equal(escolta(copia(corta)).reserva,false);
assert.ok(ret.mandar('retirada'));
assert.equal(ret.mandar('empujar'),false);
assert.equal(ret.final.carros,2);
volver(corta,ret.final);
assert.equal(balance(corta).pan,5);
assert.ok(validar(corta));
console.log('Atenas · Atajo, relevo único y retirada con el trigo ya salvado');
