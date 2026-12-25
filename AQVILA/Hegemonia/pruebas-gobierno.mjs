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
function decreto(s,id,tipo){
  const a=JSON.stringify(s),r=bien(A.orden(s,id,tipo));
  assert.equal(JSON.stringify(s),a);
  const anterior=JSON.parse(a);
  assert.deepEqual(bien(A.orden(s,id,tipo,true)),r);
  for(const [k,n] of Object.entries(r.coste))assert.equal(s[k],anterior[k]-n);
  assert.deepEqual(A.prever(s,id).sig,r.despues.sig);
  const t=JSON.stringify(s);assert.ok(!A.orden(s,id,tipo,true).ok);assert.equal(JSON.stringify(s),t);
  assert.deepEqual(copia(s),s);
}
{
  const ayuda=A.invierno(),espera=copia(ayuda);
  const id='siracusa',local=A.prever(ayuda,id);
  assert.equal(local.motivo,'Reserva de emergencia');assert.equal(local.cantidad,0);
  assert.equal(local.cierre,'');assert.equal(local.perdida,6);
  assert.ok(!P.resumen(espera).detalle.some(x=>x.nombre==='Ruta de Siracusa'));
  decreto(ayuda,id,'socorro');
  assert.equal(A.prever(ayuda,id).cantidad,4);
  assert.equal(ayuda.apoyo.llanura,espera.apoyo.llanura-2);assert.equal(ayuda.apoyo.costa,espera.apoyo.costa+3);
  assert.equal(P.resumen(ayuda).detalle.filter(x=>x.nombre==='Ruta de Siracusa').length,1);
  const reanuda=copia(ayuda);cerrar(ayuda);cerrar(reanuda);cerrar(espera);
  assert.deepEqual(reanuda,ayuda);assert.equal(ayuda.grano,espera.grano-4);
  assert.equal(espera.liga.gobierno.villas[id].decision,'Compra trigo para el vecindario');
  assert.ok(ayuda.liga.gobierno.villas[id].lealtad>espera.liga.gobierno.villas[id].lealtad);
  assert.equal(S.ficha(ayuda,1).edad,S.ficha(A.invierno(),1).edad+1);
}
{
  for(const tipo of ['muelle','tributo','directo']){
    const s=P.nueva(37),id='tarento';bien(L.enviar(s,id,'pacto'));
    const f=A.prever(s,id);decreto(s,id,tipo);
    const a=A.prever(s,id);
    if(tipo==='muelle')assert.equal(a.cantidad,f.cantidad+1);
    if(tipo==='tributo')assert.equal(a.impuesto,3);
    if(tipo==='directo'){assert.equal(a.gasto,2);assert.equal(a.cantidad,f.cantidad+2)}
    const t=copia(s);
    t.liga.mundo.p[id].corte=t.turno;
    assert.equal(A.prever(t,id).cantidad,0);assert.equal(A.prever(t,id).impuesto,0);
    cerrar(t);cerrar(s);
    if(tipo!=='muelle'){decreto(s,id,'autonomia');assert.equal(A.prever(s,id).v.regimen,'autonomia')}
  }
  const s=P.nueva(37);bien(L.enviar(s,'tarento','pacto'));
  s.liga.gobierno.villas.tarento.lealtad=17;
  assert.equal(A.prever(s,'tarento').motivo,'Huelga del puerto');
  decreto(s,'tarento','socorro');assert.equal(A.prever(s,'tarento').motivo,'');
  const sin=P.nueva(37);bien(L.enviar(sin,'tarento','pacto'));
  for(const b of Object.keys(sin.apoyo))sin.apoyo[b]=0;
  const prev=JSON.stringify(sin);assert.ok(!A.orden(sin,'tarento','directo',true).ok);assert.equal(prev,JSON.stringify(sin));
}
{
  const s=P.nueva(37);bien(L.enviar(s,'tarento','armas'));
  assert.ok(!S.orden(s,'audiencia',0,true).ok);
  {
    const antiguo=structuredClone(s);
    delete antiguo.liga.politica;delete antiguo.liga.gobierno;
    const t=copia(antiguo);assert.deepEqual(t.liga.expedicion,s.liga.expedicion);
    assert.deepEqual(t.liga.ejercito,s.liga.ejercito);
    assert.deepEqual(copia(t),t);
  }
  L.resolver(s,{victoria:true,caidos:2});const p=s.liga.politica;
  assert.equal(p.credito.i,3);assert.equal(s.liga.gobierno.villas.tarento.origen,'armas');
  const rec=copia(s);bien(S.orden(rec,'compartir',3,true));assert.equal(rec.liga.politica.guerra,p.guerra-6);
  const antes=copia(s);bien(S.orden(s,'honores',3,true));assert.ok(!S.orden(s,'honores',3,true).ok);
  assert.ok(S.ficha(s,3).prestigio>S.ficha(antes,3).prestigio);
  cerrar(s);bien(L.enviar(s,'atenas','armas'));L.resolver(s,{victoria:true});
  assert.equal(S.escrutinio(s).rival,3);
  bien(S.orden(s,'coalicion',3,true));assert.notEqual(S.escrutinio(s).rival,3);
  assert.ok(S.influencia(s,'montana')>0);
  cerrar(s);cerrar(s);assert.equal(s.liga.politica.credito,null);
  assert.ok(S.ficha(s,3).recuerdos.some(m=>m.texto.includes('Aclamación')));
  cerrar(s);assert.equal(S.ficha(s,3).aliado,false);
}
{
  const s=A.invierno(),p=s.liga.politica;
  p.guerra=74;
  const t=copia(s);bien(S.orden(t,'licenciar',0,true));
  assert.equal(t.liga.ultima,t.turno);assert.equal(L.plan(t,'tarento').ok,false);
  cerrar(t);assert.equal(t.fin,null);assert.equal(t.liga.politica.guerra,50);
  cerrar(s);assert.equal(s.fin?.titulo,'Moción de censura');
  bien(P.hacer(s,{tipo:'continuar'}));assert.ok(s.libre);cerrar(s);
}
{
  const s=P.nueva(37),pre=JSON.stringify(s);
  P.prever(s,{tipo:'prometer',id:'montana'});assert.equal(JSON.stringify(s),pre);
  bien(P.hacer(s,{tipo:'prometer',id:'montana'}));
  const influencia=S.influencia(s,'montana');
  cerrar(s);cerrar(s);
  assert.ok(S.influencia(s,'montana')<influencia);
  assert.ok(S.ficha(s,2).recuerdos.some(x=>x.texto.includes('vencer')));
  const t=P.nueva(37),antes=P.asamblea(t).leyes.map(l=>l.votos);
  bien(S.orden(t,'audiencia',0,true));assert.notDeepEqual(P.asamblea(t).leyes.map(l=>l.votos),antes);
  assert.ok(!S.orden(t,'coalicion',0,true).ok);
}
{
  const t=P.cargar(readFileSync(new URL('./El-estrecho-de-Siracusa.json',import.meta.url),'utf8'));
  assert.equal(t.turno,6);assert.deepEqual(copia(t),t);assert.equal(A.prever(t,'siracusa').cantidad,4);
  const x=P.nueva(37);bien(L.enviar(x,'siracusa','armas','hoplita',false,0,'vanguardia','plaza'));
  const e=x.liga.expedicion,b=Campal.crear(x,e);
  Campal.emitir(b,e,3,'atacar',7);
  for(let n=0;n<21;n++)Campal.paso(b);
  e.turno=b.t;
  delete x.liga.gobierno;delete x.liga.politica;
  const y=copia(x);
  assert.deepEqual(Campal.restaurar(y,y.liga.expedicion),b);
  assert.deepEqual(copia(y),y);
}
// En el mismo invierno, dos alternativas dejan obligaciones que sobreviven al guardado.
for(const tipo of ['cartago','campesinos']){
  const s=A.invierno(),id='siracusa',antes=copia(s);
  decreto(s,id,tipo);assert.equal(A.prever(s,id).cantidad,4);
  const fila=x=>P.resumen(x).detalle.find(o=>o.nombre==='Labradores en Siracusa');
  assert.equal(fila(s),undefined);
  if(tipo==='cartago'){
    assert.equal(s.liga.mundo.f.cartago.grano,antes.liga.mundo.f.cartago.grano-8);
    assert.equal(s.liga.mundo.f.cartago.rel,antes.liga.mundo.f.cartago.rel+8);
    assert.match(M.orden(s,'embargo','cartago').motivo,/Prometiste/);
  }
  const t=copia(s);cerrar(t);
  if(tipo==='campesinos')assert.equal(fila(t).grano,-6);
  else assert.match(M.orden(t,'embargo','cartago').motivo,/Prometiste/);
  cerrar(t);assert.equal(t.liga.gobierno.compromiso,null);assert.equal(fila(t),undefined);
  assert.doesNotMatch(M.orden(t,'embargo','cartago').motivo,/Prometiste/);
}
// Se recorren dieciséis cierres por vía sin editar el estado. Para aislar la
// política del combate, la ruta militar recibe tres partes de victoria simulados.
for(const via of [1,2,3]){
  const s=P.nueva(1);
  bien(Ejercito.orden(s,0,'licencia',null,true));
  const ruta=[
    'e:muelle p:costa 54:mercado l:cabotaje','p:montana 25:casa 52:puerto',
    'e:muro p:llanura 23:trigal','33:casa l:oficios','e:vela 56:casa','42:teatro','e:bronce 57:casa',
    via===2?'l:dionisias 64:casa':'l:dionisias',via===2?'e:abierto 65:casa':'e:abierto','m:14',
    'e:reparar','m:18','e:comprar','','e:comun',''
  ];
  for(const acciones of ruta){
    assert.equal(s.fin,null);
    for(const o of acciones.split(' ').filter(Boolean)){
      const [k,v]=o.split(':');
      if(Number.isInteger(+k))bien(P.hacer(s,{tipo:'construir',id:+k,edificio:v}));
      else bien(P.hacer(s,{tipo:({e:'evento',p:'prometer',l:'ley',m:'mejorar'})[k],id:k==='m'?+v:v}));
    }
    // La Liga vende el excedente, la vía civil protege sus rutas sin tropas.
    if(via===1&&s.turno===10)bien(P.hacer(s,{tipo:'comercio',id:'canteros'}));
    if(via===2&&[10,14].includes(s.turno))bien(Mercado.orden(s,'mutua','',true));
    const puerto=['tarento','atenas','siracusa','corinto'][s.turno-11];
    if(puerto&&via===1)bien(L.enviar(s,puerto,'pacto'));
    if(puerto&&via===3&&s.turno<=13){
      if(s.turno===11)bien(Ejercito.orden(s,0,'llamar','',true));
      bien(L.enviar(s,puerto,'armas'));assert.ok(L.resolver(s,{victoria:true,carros:12}).victoria);
      bien(S.orden(s,'compartir',3,true));
    }
    cerrar(s);
  }
  const vias=S.vias(s),a=S.escrutinio(s);
  assert.deepEqual(vias.map(x=>x.lista),vias.map((_,i)=>i===via));
  assert.ok(s.fin.victoria&&a.mayoria);
  assert.equal(s.fin.titulo,vias[via].nombre);
  assert.equal(s.liga.politica.inviernos.length,4);
  assert.equal(s.liga.politica.inviernos[0].votos,a.votos);
  console.log(s.fin.titulo+' · '+a.votos+'/30 · '+s.liga.socios.length+' ciudades aliadas');
}
for(const cambiar of [
  s=>s.liga.gobierno.compromiso={tipo:'campesinos',vence:100},
  s=>s.liga.gobierno.villas.siracusa.regimen=['autonomia'],
  s=>s.liga.gobierno.villas.siracusa.trigo=-8,
  s=>s.liga.gobierno.villas.siracusa.regimen='arbitrario',
  s=>s.liga.politica.guerra=121,
  s=>s.liga.politica.personas[0].recuerdos.push({t:1,texto:'<script>',confianza:0,prestigio:0}),
  s=>s.liga.politica.credito={i:0,id:'siracusa',vence:1},
  s=>s.liga.politica.pacto={i:7,fin:3}
]){
  const s=P.nueva(37);cambiar(s);assert.throws(()=>copia(s));
}
console.log('Gobiernos, ayuda, tributo, control directo, memoria, elecciones, censura, campaña anterior y partida interrumpida verificados.');
