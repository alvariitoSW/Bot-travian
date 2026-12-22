import {reglas} from './compilar.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
new Function(reglas())();
const M=Mundo,L=Liga,P=Polis;
const w=s=>s.liga.mundo;
const copia=s=>P.cargar(JSON.stringify(s));
const bien=r=>{assert.ok(r.ok,r.motivo);return r};
function pasar(s){
  const texto=JSON.stringify(s),r=P.resumen(s);
  P.prever(s,{tipo:'pasar'});
  assert.equal(JSON.stringify(s),texto);
  const a=JSON.parse(texto);
  bien(P.hacer(s,{tipo:'pasar'}));
  for(const [k,n] of Object.entries(r.balance)){
    assert.equal(s[k],a[k]+n,'Previsión incorrecta · '+k);
    assert.equal(n,r.detalle.reduce((n,f)=>n+f[k],0));
  }
  assert.deepEqual(s.apoyo,r.apoyo);
  assert.deepEqual(copia(s),s);
}
function ordenar(s,tipo,k,id=null,i=0){
  const anterior=JSON.stringify(s),consulta=M.orden(s,tipo,k,id,i);
  assert.equal(JSON.stringify(s),anterior);
  const r=bien(M.orden(s,tipo,k,id,i,true));assert.deepEqual(consulta,r);
  assert.deepEqual(copia(s),s);
  return r;
}
const a=P.nueva(37);
assert.equal(M.ids.length,8);assert.equal(M.enclaves.length,20);
assert.equal(M.ids.filter(k=>w(a).f[k].e.a).length,8);
assert.ok(M.ids.some(k=>w(a).f[k].convoy));
assert.deepEqual(w(a),w(P.nueva(37)));assert.notDeepEqual(w(a),w(P.nueva(52)));
for(const id of M.enclaves)assert.ok(M.ady[id]);
{
  const s=copia(a),o=w(s).oferta,c=M.contratos[o.tipo];
  ordenar(s,'aceptar',o.k);
  assert.equal(w(s).oferta,null);
  for(const [k,n] of Object.entries(c.premio))assert.equal(s[k],a[k]+n);
  assert.equal(M.orden(s,'ayuda','roma',null,0,true).ok,false);
  const sinApoyo=copia(a);for(const k of Object.keys(sinApoyo.apoyo))sinApoyo.apoyo[k]=0;
  const guardado=JSON.stringify(sinApoyo);
  assert.ok(!M.orden(sinApoyo,'paz','roma',null,0,true).ok);
  assert.equal(JSON.stringify(sinApoyo),guardado);
}
{
  const s=copia(a),oferta=w(s).oferta;
  ordenar(s,'embargo','roma');
  assert.equal(w(s).f.roma.convoy,null);assert.equal(w(s).f.roma.e.a,null);
  assert.equal(s.apoyo.montana,a.apoyo.montana+4);
  pasar(s);
  assert.notEqual(w(s).f.roma.e.a,'caralis');
  assert.equal(w(s).f.roma.convoy,null);
  assert.equal(oferta.k,w(a).oferta.k);
}
// Mismo encuentro con cuatro respuestas de Calípolis. Solo órdenes legales.
const base=copia(a);
bien(L.enviar(base,'siracusa','pacto'));
for(let i=0;i<5;i++)pasar(base);
assert.equal(w(base).f.alejandria.e.a,'siracusa');
assert.equal(w(base).f.alejandria.e.fin,7);
assert.ok(P.resumen(base).avisos.some(t=>t.includes('Alejandría')));
if(process.argv.includes('--escenario'))writeFileSync(new URL('./El-estrecho-de-Siracusa.json',import.meta.url),JSON.stringify(base));
for(const orden of ['esperar','proteger','embargo','paz']){
  const s=copia(base);
  if(orden==='proteger'){
    ordenar(s,orden,'siracusa','siracusa');
    assert.equal(L.plan(s,'tarento','armas').ok,false);
    assert.ok(!Ejercito.orden(s,0,'licencia','',true).ok);
    assert.ok(P.resumen(s).detalle.some(x=>x.nombre==='Guarnición de Siracusa'&&x.grano===-2&&x.plata===-1));
  }else if(orden!=='esperar')ordenar(s,orden,'alejandria');
  pasar(s);
  const llega=P.resumen(s).detalle.some(x=>x.nombre==='Ruta de Siracusa');
  assert.equal(llega,orden!=='esperar');
  if(orden==='esperar'){
    assert.equal(s.liga.amenaza.autor,'alejandria');
    const t=copia(s);
    bien(L.enviar(t,'siracusa','armas'));
    assert.equal(t.liga.expedicion.rival,M.potencias.alejandria.tropa);
    assert.equal(M.orden(t,'paz','roma',null,0,true).ok,false);
    assert.deepEqual(copia(t),t);
    L.resolver(t,{victoria:true,caidos:0,heridos:0});
    assert.equal(t.liga.amenaza,null);
    assert.equal(w(t).f.alejandria.e.tipo,'volver');
    assert.deepEqual(copia(t),t);
    pasar(s);pasar(s);assert.ok(!s.liga.socios.includes('siracusa'));
  }
  if(orden==='proteger'){
    assert.equal(w(s).f.alejandria.e.tipo,'volver');assert.ok(w(s).guardia);
    pasar(s);assert.equal(w(s).guardia,null);
  }
  if(orden==='paz')assert.ok(M.pacto(s,'alejandria'));
  console.log(orden,llega?'llega el trigo':'se pierde la ruta');
}
// Si se cierra una escala, una segunda ruta conectada permite seguir comerciando.
{
  const s=copia(a);
  s.liga.socios=['atenas','cnosos','rodas'];
  w(s).p.atenas.corte=s.turno;
  assert.ok(M.aislada(s,'rodas'));
  s.liga.socios.push('siracusa','cirene');
  assert.ok(!M.aislada(s,'rodas'));
  assert.ok(P.resumen(s).detalle.some(x=>x.nombre==='Ruta de Rodas'));
  assert.deepEqual(copia(s),s);
}
{
  const s=copia(a);
  bien(L.enviar(s,'siracusa','armas'));
  delete s.liga.mundo;s.liga.v=2;s.liga.expedicion.ordenes=[[1,'empujar']];s.liga.expedicion.turno=10;
  const t=copia(s);assert.equal(t.liga.v,3);
  assert.deepEqual(t.liga.expedicion,s.liga.expedicion);
  assert.deepEqual(t.liga.ejercito,s.liga.ejercito);
  assert.equal(t.plata,s.plata);assert.deepEqual(copia(t),t);
}
for(const manipular of [
  s=>w(s).f.roma.e.a='alejandria',s=>w(s).f.roma.e.fin=90,s=>w(s).f.rodas.e.n=-1,
  s=>w(s).p.tarento.dueno='desconocido',s=>w(s).oferta.k='falso',s=>w(s).historial[0].texto='<script>',
  s=>w(s).guardia={id:'roma',i:0,fin:2},s=>w(s).hoy++
]){
  const copia=structuredClone(a);manipular(copia);assert.throws(()=>P.cargar(copia));
}
const tipos=new Set(),marchas=new Set();
let treguas=0;
for(let seed=0;seed<24;seed++){
  const s=P.nueva(seed);s.libre=true;
  for(let i=0;i<60;i++){
    const t=copia(s);bien(P.hacer(s,{tipo:'pasar'}));bien(P.hacer(t,{tipo:'pasar'}));
    assert.deepEqual(w(s),w(t));
    for(const n of w(s).historial){
      if(n.t!==w(s).hoy)break;
      tipos.add(n.tipo);if(n.tipo==='marcha')marchas.add(n.actor);
      if(n.texto.includes('tregua'))treguas++;
    }
  }
}
assert.equal(marchas.size,8);assert.ok(treguas>0);
for(const k of ['marcha','choque','conquista','comercio','pacto'])assert.ok(tipos.has(k));
console.log('24 mundos × 60 estaciones, 8 ejércitos, '+M.red.length+' enlaces y '+treguas+' treguas. Reanudación determinista verificada.');
