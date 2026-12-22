import {reglas} from './compilar.mjs';
import assert from 'node:assert/strict';
new Function(reglas())();
const E=globalThis.Ejercito,P=globalThis.Polis,L=globalThis.Liga;
const mil=s=>s.liga.ejercito;
const c=(s,i=0)=>mil(s).cuerpos[i];
const ok=r=>{assert.ok(r.ok,r.motivo);return r};
function comprobar(s){assert.deepEqual(P.cargar(JSON.stringify(s)),s)}
function orden(s,tipo,id='',i=0){
  const texto=JSON.stringify(s),r=E.orden(s,i,tipo,id);
  assert.equal(JSON.stringify(s),texto,'La consulta no puede alterar la partida');
  ok(r);assert.deepEqual(E.orden(s,i,tipo,id,true),r);comprobar(s);
}
function cerrar(s){
  const t=JSON.stringify(s),r=P.resumen(s);
  P.prever(s,{tipo:'pasar'});
  assert.equal(JSON.stringify(s),t);
  const a=JSON.parse(t);
  ok(P.hacer(s,{tipo:'pasar'}));comprobar(s);
  for(const k of Object.keys(r.balance)){
    assert.equal(s[k],a[k]+r.balance[k],k);
    assert.equal(r.detalle.reduce((n,f)=>n+f[k],0),r.balance[k]);
  }
  assert.deepEqual(s.apoyo,r.apoyo);
}
function enviar(s,puerto='siracusa',i=0,orden='vanguardia'){
  const r=ok(L.enviar(s,puerto,'armas','hoplita',false,i,orden));
  comprobar(s);
  return r.destacamento;
}
function parte(s,n=0,h=0){
  const e=s.liga.expedicion;
  const revista=e.destacamento.ids.map((_,j)=>j<n?3:j<n+h?2:0);
  const r=L.resolver(s,{victoria:true,carros:11,revista,caidos:500,heridos:500});
  assert.equal(r.muertos,n);comprobar(s);
  const antes=JSON.stringify(s);assert.equal(L.resolver(s,{}),null);assert.equal(JSON.stringify(s),antes);
}
{
  const s=P.nueva(37),antes=P.resumen(s).balance;
  const filas=c(s).filas.map(h=>h.id);
  assert.equal(E.revista(s).total,32);
  assert.equal(E.revista(s).limite,48);
  assert.ok(P.parcela(s,18).efectos.some(t=>t.includes('Servicio en filas')));
  orden(s,'licencia');
  const despues=P.resumen(s).balance;
  assert.equal(despues.plata-antes.plata,3);assert.equal(despues.piedra-antes.piedra,2);
  assert.equal(despues.grano-antes.grano,1);
  assert.equal(L.plan(s,'siracusa','armas').ok,false);
  assert.equal(L.plan(s,'siracusa','pacto').ok,true);
  cerrar(s);orden(s,'llamar');cerrar(s);
  assert.deepEqual(c(s).filas.map(h=>h.id),filas);
  orden(s,'instruir');assert.equal(E.estado(s,0).veteranos,32);
  const d=enviar(s);
  assert.ok(d.relevo);assert.equal(s.liga.expedicion.guardia,'veteranos');
  assert.equal(E.orden(s,0,'licencia','',true).ok,false);
  assert.equal(P.hacer(s,{tipo:'pasar'}).ok,false);
  parte(s,8,3);
  assert.equal(mil(s).caidos,8);assert.equal(s.liga.parte.cambio.poblacion,-1);
  assert.equal(mil(s).duelos.length,1);assert.equal(E.estado(s,0).heridos,3);
  assert.equal(c(s).filas[0].id,9);
  assert.equal(mil(s).memorial[0].id,1);
  const test=P.cargar(s);
  orden(test,'curar');orden(test,'amparar',s.turno);
  assert.equal(E.estado(test,0).heridos,0);assert.equal(mil(test).duelos.length,0);
  cerrar(s);
  assert.equal(E.estado(s,0).heridos,3);assert.equal(c(s).fatiga,65); // 15 de instrucción + 70 de campaña − 20 de cierre.
  assert.ok(P.resumen(s).detalle.some(r=>r.nombre.includes('Duelo sin atender')));
  cerrar(s);cerrar(s);assert.equal(mil(s).duelos.length,0);
  assert.equal(E.estado(s,0).heridos,0);assert.equal(c(s).fatiga,0);
  assert.ok(E.formar(s,0,'noche').ids.every(x=>x>8));
}
{
  const s=P.nueva(37);
  orden(s,'leva','llanura',1);
  assert.equal(E.estado(s,1).sanos,16);assert.equal(E.revista(s).total,48);
  assert.equal(E.orden(s,2,'leva','montana',true).ok,false);
  const d=enviar(s,'siracusa',1);assert.equal(d.ids.length,16);
  assert.equal(d.ahorro,2);
  const e=s.liga.expedicion;
  e.turno=10;e.ordenes=[[1,'empujar']];e.revista=d.ids.map((_,i)=>i===4?3:i===0?2:0);
  const t=P.cargar(s);
  L.resolver(t,{motivo:'retirada',caidos:0,carros:0});comprobar(t);
  assert.equal(c(t,1).filas[0].cura,3);assert.equal(c(t,1).bajas,1);assert.equal(c(t).combates,0);
  assert.equal(mil(t).memorial[0].id,d.ids[4]);
  for(const tocar of [x=>c(x).filas[0].id=2,x=>c(x,1).filas[0].xp=100,x=>c(x,1).filas[0].cura=8,x=>x.liga.expedicion.destacamento.ids.reverse(),x=>x.liga.expedicion.revista=[1,2],x=>mil(x).generales[0].honores=8,x=>c(x,1).general=0]){
    const x=structuredClone(s);tocar(x);assert.throws(()=>P.cargar(x));
  }
}
{
  const s=P.nueva(37);
  ok(P.hacer(s,{tipo:'prometer',id:'montana'}));ok(P.hacer(s,{tipo:'ley',id:'amparo'}));
  assert.equal(E.revista(s).camas,16);
  enviar(s,'tarento');parte(s,2,2);
  assert.equal(mil(s).duelos.length,0);cerrar(s);
  const d=enviar(s,'roma');assert.equal(d.ids.length,1);parte(s);
  assert.equal(mil(s).generales[0].victorias,2);
  assert.equal(E.peticion(mil(s).generales[0]),true);
  const copia=P.cargar(s);orden(copia,'cuentas',0);
  orden(s,'corona',0);assert.equal(E.peticion(mil(s).generales[0]),false);
  assert.equal(E.formar(s,0,'noche').votos-E.formar(copia,0,'noche').votos,1);
  assert.equal(s.plata+4,copia.plata);
  cerrar(s);cerrar(copia);
}
{
  const s=P.nueva(37);
  orden(s,'general',2);
  assert.equal(c(s,2).general,0);
  enviar(s);parte(s,0,2);assert.equal(c(s).filas[0].cura,2);
  cerrar(s);cerrar(s);
  orden(s,'leva','costa');
  const f=E.formar(s,0,'duelo','proteger'),v=E.formar(s,0,'duelo');
  assert.notEqual(f.ids[0],v.ids[0]);
  const previa=E.revista(s);assert.equal(previa.total,40);
}
{
  const s=P.nueva(37);enviar(s);
  s.liga.v=1;delete s.liga.ejercito;delete s.liga.expedicion.destacamento;
  const x=P.cargar(s);assert.equal(x.liga.v,3);assert.equal(x.liga.expedicion.destacamento.ids.length,32);
  comprobar(x);
  const plata=x.plata;parte(x,2,1);assert.equal(x.plata,plata+6);
  delete s.liga;assert.equal(E.revista(P.cargar(s)).total,32);
}
console.log('Ejército verificado · Identidades, oficios, licencias, reclutamiento, despliegue, bajas, salud, mandos, familias, leyes, guardado y migraciones.');
