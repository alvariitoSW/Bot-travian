import {reglas} from './compilar.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
new Function(reglas())();
const L=Liga,M=Mundo,P=Polis,B=Campal,R=Relieve;
const cargar=s=>P.cargar(JSON.stringify(s));
const ataque=()=>P.cargar(readFileSync(new URL('./El-estrecho-de-Siracusa.json',import.meta.url),'utf8'));
const bien=r=>{assert.ok(r.ok,r.motivo);return r};
function enviar(s,id='siracusa',k='alejandria',extra=false){
  bien(L.enviar(s,id,'armas','hoplita',extra,0,'vanguardia',k));
  return B.crear(s,s.liga.expedicion);
}
function jugar(b,e,hasta=B.limite){
  while(!b.final&&b.t<hasta){B.paso(b);e.turno=b.t}
}
const inicio=P.nueva(37),tipos=new Set(L.puertos.map(c=>R.lugar(inicio,c.id).tipo));
assert.deepEqual(tipos,new Set(['llano','vado','paso','playa','lomas']));
assert.equal(R.lugar(inicio,'roma').tipo,'vado');
assert.equal(R.lugar(inicio,'atenas').tipo,'paso');
assert.equal(R.lugar(inicio,'tarento').tipo,'llano');
const rio=R.lugar(inicio,'roma');
assert.equal(R.zona(rio,0,R.rio(rio,0)),'Río');
assert.equal(R.zona(rio,22,R.rio(rio,22)),'Vado');
assert.ok(R.altura(rio,0,R.rio(rio,0))<0);
assert.ok(R.altura(rio,22,R.rio(rio,22))>0);
for(const id of ['tarento','atenas','siracusa']){
  const s=cargar(inicio),b=enviar(s,id,'plaza'),e=s.liga.expedicion;
  assert.equal(e.destacamento.ids.length,32);
  assert.equal(B.puntos(b,0),44*B.escala);
  assert.equal(L.resolver(s,{victoria:true}),null);
  assert.ok(B.emitir(b,e,6,'desplegar',2));
  jugar(b,e,25);assert.equal(B.emitir(b,e,6,'desplegar',1),false);
  assert.equal(B.emitir(b,e,1,'ir',400,44),false);
  assert.ok(B.emitir(b,e,4,'atacar',7));
  assert.ok(B.emitir(b,e,3,'cargar'));
  assert.ok(B.emitir(b,e,0,'ir',-20,2));
  jugar(b,e,49);
  const c=cargar(s),otro=B.restaurar(c,c.liga.expedicion);
  assert.deepEqual(otro,b);
  jugar(b,e);jugar(otro,c.liga.expedicion);assert.deepEqual(otro,b);
  const r=L.resolver(s,{}),t=L.resolver(c,{});
  assert.deepEqual(s,c);assert.deepEqual(r,t);
  assert.equal(s.liga.socios.includes(id),r.victoria);
  assert.equal(s.liga.ejercito.memorial.length,r.muertos);
  assert.equal(s.liga.ejercito.partes.length,1);
  assert.equal(s.liga.ejercito.partes[0].heridos.length,r.heridos);
  assert.equal(s.liga.mundo.p[id].def,inicio.liga.mundo.p[id].def-r.campal.plaza);
  assert.deepEqual(cargar(s),s);
  console.log(id,b.f.tipo,'·',r.campal.razon,r.campal.segundos,'s');
}
{
  const s=ataque(),w=s.liga.mundo,f=w.f.alejandria;
  assert.ok(B.amenazas(s,'siracusa').includes('alejandria'));
  const copia=cargar(s);
  bien(M.orden(copia,'paz','alejandria',null,0,true));
  assert.equal(B.amenazas(copia,'siracusa').length,0);
  assert.equal(L.enviar(copia,'siracusa','armas','hoplita',false,0,'vanguardia','alejandria').ok,false);
  const b=enviar(s),e=s.liga.expedicion;
  assert.ok(b.f.mar);assert.equal(b.q.rivales,39);
  assert.equal(b.q.plaza,0);assert.equal(b.f.est,1);
  assert.equal(P.hacer(s,{tipo:'pasar'}).ok,false);
  assert.equal(M.orden(s,'embargo','alejandria',null,0,true).ok,false);
  assert.equal(Ejercito.orden(s,0,'instruir','',true).ok,false);
  jugar(b,e,60);
  const abandono=cargar(s);
  const r0=L.resolver(abandono,{motivo:'retirada',caidos:0});
  assert.ok(!r0.victoria&&r0.campal.bajas>0&&r0.muertos+r0.heridos>0);
  assert.equal(abandono.liga.mundo.f.alejandria.e.a,'siracusa');
  assert.equal(abandono.liga.mundo.f.alejandria.e.n,39-r0.campal.bajas);
  const mal=cargar(s);mal.liga.expedicion.ordenes=[[1,4,'atacar',100,0]];
  assert.throws(()=>cargar(mal));
  const mal2=cargar(s);mal2.liga.expedicion.grande='roma';assert.throws(()=>cargar(mal2));
  jugar(b,e);
  const r=L.resolver(s,{});
  assert.ok(r.victoria);assert.equal(f.e.a,null);
  assert.equal(f.caidos,r.campal.bajas);assert.equal(f.e.n,39-r.campal.bajas);
  assert.equal(s.liga.socios.length,1);assert.equal(s.liga.ejercito.caidos,r.muertos);
  const copiaFin=cargar(s);
  assert.equal(L.resolver(s,{}),null);assert.deepEqual(s,copiaFin);
  bien(P.hacer(s,{tipo:'pasar'}));assert.equal(s.liga.amenaza,null);
  assert.deepEqual(cargar(s),s);
}
{
  const s=ataque();bien(P.hacer(s,{tipo:'pasar'}));
  const w=s.liga.mundo,k=s.liga.amenaza.autor;
  const n=w.f[k].e.n,def=w.p.siracusa.def;
  const b=enviar(s,'siracusa','plaza',true),e=s.liga.expedicion;
  assert.equal(b.grupos[5].espera,36);assert.ok(!B.activa(b.grupos[5]));
  jugar(b,e,36);assert.ok(B.activa(b.grupos[5]));
  jugar(b,e);const r=L.resolver(s,{});
  assert.equal(w.f[k].e.n,n-r.campal.bajas);
  assert.equal(w.p.siracusa.def,def);
  assert.equal(s.liga.amenaza===null,r.victoria);
  assert.deepEqual(cargar(s),s);
}
{
  const s=cargar(inicio),w=s.liga.mundo,e=w.f.roma.e;
  s.liga.socios.push('tarento');
  Object.assign(e,{en:'roma',a:'tarento',ini:1,fin:3,tipo:'tomar'});
  const f=R.lugar(s,'tarento','roma');
  assert.equal(f.mar,false);
  assert.notEqual(f.x,L.ciudades.tarento.x);
  const b=enviar(s,'tarento','roma');
  assert.deepEqual(b.f,f);assert.deepEqual(cargar(s),s);
  const q=cargar(s);q.liga.mundo.hoy=q.turno=2;
  const g=R.lugar(q,'tarento','roma');
  assert.ok(g.x>f.x);assert.notEqual(f.fase,g.fase);
  assert.notEqual(f.est,g.est);
}
console.log('Cinco paisajes, órdenes, censo único, combate guardado, retirada, refuerzos, bloqueo e interceptación verificados.');
// Matriz de escenarios controlados. La red de prueba concede todas las rutas
// adyacentes para poder examinar cada puerto con el mismo ejército.
let casos=0;
for(let estacion=1;estacion<=4;estacion++){
  const estacionBase=P.nueva(37);
  while(estacionBase.turno<estacion)bien(P.hacer(estacionBase,{tipo:'pasar'}));
  for(const id of M.enclaves){
    const s=cargar(estacionBase),l=s.liga;
    l.socios=M.enclaves.filter(a=>a!==id);
    s.poblacion=32;s.plata=s.grano=60;s.apoyo.costa=s.apoyo.llanura=s.apoyo.montana=90;
    const b=enviar(s,id,'plaza',estacion===4),e=l.expedicion;
    assert.equal(b.f.est,estacion-1);
    while(!b.final){
      if(b.t%38===0)B.emitir(b,e,6,'cargar');
      B.paso(b);e.turno=b.t;
    }
    const p=L.resolver(s,{});
    assert.ok(b.t<=B.limite);
    assert.ok(p.campal.propios>=0&&p.campal.rivales>=0&&p.campal.bajas>=0&&p.muertos+p.heridos<=32);
    assert.ok(b.grupos.every(u=>[u.x,u.z,u.moral,u.n].every(Number.isFinite)));
    assert.deepEqual(cargar(s),s);
    casos++;
  }
}
assert.equal(casos,80);
console.log('20 puertos × 4 estaciones. Resultados y guardados válidos.');
