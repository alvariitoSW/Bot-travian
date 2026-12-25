import {reglas} from './compilar.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
new Function(reglas())();
const L=Liga,P=Polis,M=Mundo,A=Aliadas,S=Senado;
const bien=r=>{assert.ok(r.ok,r.motivo);return r};
const copia=s=>P.cargar(JSON.stringify(s));
function cerrar(s){
  const texto=JSON.stringify(s),r=P.resumen(s);
  P.prever(s,{tipo:'pasar'});
  assert.equal(JSON.stringify(s),texto);
  const a=JSON.parse(texto);
  const prev=s.liga.socios.map(id=>A.prever(s,id));
  bien(P.hacer(s,{tipo:'pasar'}));
  for(const [k,n] of Object.entries(r.balance)){
    assert.equal(s[k]-a[k],n,k+' no coincide con la previsión');
    assert.equal(n,r.detalle.reduce((n,f)=>n+f[k],0));
  }
  for(const f of prev)assert.deepEqual(s.liga.gobierno.villas[f.id],f.sig);
  assert.deepEqual(s.apoyo,r.apoyo);
  assert.deepEqual(copia(s),s);
}
const T=Mercado,C=Civitas;

function emitir(s,tipo,id='',solar=-1){
  const previo=JSON.stringify(s),r=bien(C.orden(s,tipo,id,solar));
  assert.equal(JSON.stringify(s),previo);
  assert.deepEqual(bien(C.orden(s,tipo,id,solar,true)),r);
  assert.deepEqual(copia(s),s);return r;
}
{
  const s=P.nueva(37),d=C.distrito(s),b=d.barrios.centro;
  assert.equal(d.casas.reduce((n,x)=>n+x.n,0)+d.sinCasa,s.poblacion);
  assert.equal(b.agua,12);
  const a=C.recomendar(s,'centro','agua')[0];assert.equal(a.nuevos,14);
  bien(P.hacer(s,{tipo:a.mejora?'mejorar':'construir',id:a.id,edificio:a.tipo}));
  assert.equal(C.distrito(s).barrios.centro.agua,b.agua+a.nuevos);
  const c=copia(s);
  for(const p of c.mapa)if(['fuente','mercado','templo'].includes(p.tipo))p.nivel=3;
  assert.ok(S.escrutinio(c).grupos[0].factores.servicios>0);
  assert.equal(C.orden(s,'mudar',45,1).ok,false);
  assert.equal(C.orden(s,'mudar',63,17).ok,false);
  emitir(s,'mudar',35,33);
  assert.equal(s.mapa[33].nivel,2);assert.equal(s.mapa[35].tipo,null);
  cerrar(s);
}
for(const o of C.obras){
  const s=P.nueva(37);
  s.poblacion=o.pob;s.plata=60;s.piedra=30;s.apoyo={llanura:85,montana:85,costa:85};
  for(const p of s.mapa)if(p.tipo==='casa')p.nivel=3;
  const id=C.solares(s,o)[0].id;
  emitir(s,'obra',o.id,id);
  const bloqueado={tipo:'construir',edificio:'casa',id};
  assert.ok(!P.hacer(s,bloqueado).ok);
  emitir(s,'pausa',o.id);cerrar(s);
  assert.equal(C.ocupa(s,id).fase,0);
  emitir(s,'reanudar',o.id);
  for(let i=1;i<=3;i++){
    const precio=C.cuota(s,o),resumen=P.resumen(s).detalle.find(x=>x.nombre===o.nombre+' · Tramo '+i+'/3');
    assert.equal(resumen.plata,-precio.plata);assert.equal(resumen.piedra,-precio.piedra);
    cerrar(s);assert.equal(C.ocupa(s,id).fase,i);
  }
  assert.ok(C.hecha(s,o.id));
  assert.ok(!C.orden(s,'retirar',o.id).ok);
  assert.ok(!P.hacer(s,bloqueado).ok);
  if(o.id==='faro'){
    const a=copia(s);a.liga.ciudad.obras=[];
    assert.equal(T.parte(s).cobertura,T.parte(a).cobertura+1);
    assert.ok(T.parte(s).filas.some(x=>x.porte<T.parte(a).nodos[x.id].porte));
  }
}
{
  const s=P.nueva(37);
  emitir(s,'obra','faro',64);
  s.piedra=1;cerrar(s);assert.equal(C.ocupa(s,64).fase,0);
  emitir(s,'retirar','faro');assert.ok(!C.ocupa(s,64));
  bien(P.hacer(s,{tipo:'construir',edificio:'casa',id:64}));
}
{
  const s=P.nueva(37);
  const a=C.asunto(s);emitir(s,'aplazar');
  cerrar(s);assert.equal(C.asunto(s).id,a.id);
  const d=emitir(s,'decision',a.id,0);
  assert.ok(!C.orden(s,'decision',a.id,1).ok);
  for(let i=0;i<2;i++){
    assert.ok(P.resumen(s).detalle.some(x=>x.nombre===d.nombre));cerrar(s);
  }
  assert.ok(!P.resumen(s).detalle.some(x=>x.nombre===d.nombre));
  assert.ok(!C.orden(s,'aplazar').ok);cerrar(s);
  assert.equal(s.liga.ciudad.sesiones[1].op,null);
  assert.notEqual(C.asunto(s).id,a.id);
}
for(const l of C.leyes){
  const s=P.nueva(37);
  while(s.turno<l.desde){s.grano=32;s.concordia=90;s.plata=60;cerrar(s)}
  s.apoyo={llanura:90,montana:90,costa:90};
  emitir(s,'norma',l.id);assert.ok(C.vigente(s,l.id));
  assert.ok(!P.hacer(s,{tipo:'ley',id:'acequias'}).ok);
  for(let i=0;i<4;i++){assert.ok(C.vigente(s,l.id));cerrar(s)}
  assert.ok(!C.vigente(s,l.id));assert.ok(!C.orden(s,'norma',l.id).ok);
}
for(const caso of C.casos)for(const i of [0,1]){
  const s=P.nueva(37);s.liga.ciudad.sesiones[0].id=caso.id;
  emitir(s,'decision',caso.id,i);cerrar(s);cerrar(s);
}
{
  const s=P.nueva(37);s.apoyo={llanura:99,montana:99,costa:99};
  bien(L.enviar(s,'tarento','armas'));
  const t=copia(s);
  assert.ok(!C.orden(s,'obra','faro',64,true).ok);
  assert.ok(!T.orden(s,'grano','siracusa',true).ok);
  assert.equal(T.dificultad(s,'amparo'),false);
  assert.deepEqual(s,t);
}
for(const v of [c=>c.obras.push({id:'faro',solar:45,fase:2,pausa:false}),c=>c.leyes=[{id:'barrios',fin:65}],c=>c.sesiones[0].op=8,c=>c.sesiones[0].id='desconocido',c=>c.sesiones.push(c.sesiones[0])]){
  const s=P.nueva(37);v(s.liga.ciudad);assert.throws(()=>copia(s));
}
console.log('Cuatro barrios, traslados, once obras, trece ordenanzas, treinta y cuatro respuestas, aplazamientos y bloqueos verificados.');
