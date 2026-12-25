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
// Un guion fijo intenta las mismas acciones incluso si cambian los precios.
// Los fallos no se compensan con órdenes gratuitas ni cambios de estado.
function jugar(semilla,plan,turnos=16){
  const s=P.nueva(semilla);
  if(plan!=='guardia')bien(Ejercito.orden(s,0,'licencia',null,true));
  const ruta=[
    'e:muelle p:costa 54:mercado l:cabotaje','p:montana 25:casa 52:puerto',
    'e:muro p:llanura 23:trigal','33:casa l:oficios','e:vela 56:casa','42:teatro','e:bronce 57:casa',
    'l:dionisias 64:casa','e:abierto 65:casa','m:14',
    'e:reparar','m:18','e:comprar','','e:comun',''
  ];
  for(const acciones of ruta.slice(0,turnos)){
    if(s.fin)break;
    for(const o of acciones.split(' ').filter(Boolean)){
      const [k,v]=o.split(':');
      if(Number.isInteger(+k))P.hacer(s,{tipo:'construir',id:+k,edificio:v});
      else P.hacer(s,{tipo:({e:'evento',p:'prometer',l:'ley',m:'mejorar'})[k],id:k==='m'?+v:v});
    }
    if(plan==='seguro'&&[10,14].includes(s.turno))T.orden(s,'mutua','',true);
    if(plan==='reserva'&&s.turno===10)Ejercito.orden(s,0,'llamar','',true);
    bien(P.hacer(s,{tipo:'pasar'}));
  }
  return s;
}
function comparar(){
  for(const plan of ['licencia','guardia','seguro','reserva']){
    let ganadas=0,p=0,v=0;
    for(let i=1;i<=64;i++){
      const s=jugar(i,plan);if(s.fin.victoria)ganadas++;
      p+=s.plata;v+=S.escrutinio(s).votos;
    }
    console.log(plan,ganadas+'/64 victorias · medias',p/64,'plata',v/64,'votos');
  }
}

const muestra=jugar(1,'licencia',13);
if(process.argv.includes('--escenario')){
  const {writeFileSync}=await import('node:fs');
  writeFileSync(new URL('./El-precio-de-la-paz.json',import.meta.url),JSON.stringify(muestra)+'\n');
}
assert.deepEqual(muestra,P.cargar(readFileSync(new URL('./El-precio-de-la-paz.json',import.meta.url),'utf8')));
assert.equal(muestra.poblacion,72);
assert.equal(T.parte(muestra).expuesto,4);
{
  const s=P.nueva(37),prev=JSON.stringify(s),a={tipo:'comercio',id:'comprar',puerto:'siracusa'};
  const w=s.liga.mundo,f=w.f[w.p.siracusa.dueno],g=f.grano,p=f.plata;
  const oferta=T.cotizar(s,a.id,a.puerto);
  bien(P.prever(s,a));bien(T.orden(s,'grano','siracusa'));P.resumen(s);
  assert.equal(JSON.stringify(s),prev);
  bien(P.hacer(s,a));
  assert.equal(s.grano,34);assert.equal(s.plata,47-oferta.precio);
  assert.equal(f.grano,g-12);assert.equal(f.plata,p+oferta.precio);
  assert.equal(P.hacer(s,a).ok,false);
  assert.deepEqual(copia(s),s);
  const old=JSON.parse(prev);delete old.liga.mercado;delete old.liga.ciudad;
  assert.equal(copia(old).liga.mercado.inflacion,0);
  assert.equal(C.asunto(copia(old)).op,null);
}
{
  const s=P.nueva(37),q=s.liga.mercado,w=s.liga.mundo;
  const o=T.cotizar(s,'canteros','tarento');
  bien(P.hacer(s,{tipo:'comercio',id:'canteros',puerto:'tarento'}));
  assert.equal(q.plazas.tarento.piedra,20);assert.equal(s.piedra,11);
  assert.equal(s.plata,47+o.precio);
  const {precio}=T.cotizar(s,'comprar','siracusa');
  q.plazas.siracusa.onda=6;
  assert.ok(T.cotizar(s,'comprar','siracusa').precio>precio);
  w.p.siracusa.corte=w.hoy;
  assert.ok(T.cotizar(s,'comprar','siracusa').motivo);
}
{
  const s=P.nueva(37);
  bien(T.orden(s,'grano','siracusa',true));assert.ok(!T.orden(s,'mutua').ok);
  const a=T.parte(s).envio;
  assert.equal(a.id,'siracusa');assert.equal(a.n,6);
  assert.deepEqual(T.parte(copia(s)).envio,a);
  const cortado=copia(s),w=cortado.liga.mundo;
  w.p.siracusa.corte=w.hoy;
  const b=T.parte(cortado).envio;assert.notEqual(b.id,a.id);assert.equal(b.n,6);
  assert.ok(!b.ruta.includes('siracusa'));cerrar(cortado);
  assert.equal(cortado.liga.mercado.historial[0].origen,b.id);
  const vecino=Object.keys(M.ady.siracusa).find(id=>id!=='cali');
  assert.ok(cortado.liga.mercado.plazas[vecino].onda>=3);
  const aislado=copia(s);
  for(const id of Object.keys(M.ady.cali))aislado.liga.mundo.p[id].corte=1;
  assert.equal(T.parte(aislado).envio.n,0);
  assert.equal(P.resumen(aislado).detalle.some(x=>x.nombre==='Flete de Siracusa'),false);
  assert.ok(P.resumen(s).detalle.some(x=>x.nombre==='Flete de Siracusa'&&x.grano===6&&x.plata===-a.coste));
  cerrar(s);cerrar(s);cerrar(s);assert.equal(s.liga.mercado.flete,null);
}
{
  const s=P.nueva(37);
  bien(T.orden(s,'acopiar','',true));assert.equal(s.grano,8);assert.ok(!T.orden(s,'soltar').ok);
  cerrar(s);
  const a=copia(s),g=s.grano,p=a.plata,o=T.parte(a).libro.grano;
  bien(T.orden(s,'soltar','',true));assert.equal(s.grano,g+14);
  bien(T.orden(a,'liquidar','',true));assert.equal(a.plata,p+o.venta);
  assert.ok(!T.orden(a,'liquidar').ok);assert.equal(s.liga.mercado.deposito,null);
}
{
  const s=copia(muestra),q=s.liga.mercado;
  const normal=S.escrutinio(s).votos;q.inflacion=30;
  assert.ok(S.escrutinio(s).votos<normal);
  bien(T.orden(s,'mutua','',true));
  assert.equal(T.parte(s).expuesto,0);
  assert.ok(T.dificultad(s,'rivalidad'));assert.equal(T.parte(s).expuesto,1);
  assert.ok(T.dificultad(s,'amparo'));s.plata=0;assert.ok(T.parte(s).alivio);
  const t=P.nueva(37);bien(T.orden(t,'pan','',true));
  for(let i=0;i<4;i++){assert.ok(T.parte(t).pan);cerrar(t)}
  assert.equal(t.liga.mercado.edicto,null);
}
for(const v of [q=>q.inflacion=31,q=>q.plazas.atenas.onda=-1,q=>q.historial=[{}],q=>q.flete={bien:'oro',id:'tarento',fin:1},q=>q.modo='libre']){
  const s=P.nueva(1);v(s.liga.mercado);assert.throws(()=>copia(s));
}
console.log('Precios, existencias, pólizas, contagio, desvíos, suspensión, almacén, urnas y escenario verificados.');
if(process.argv.includes('--balance'))comparar();
