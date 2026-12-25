import {reglas} from './compilar.mjs';
import assert from 'node:assert/strict';
import {crearEncuentro} from '../bot-travian/js/batalla/encuentro.js';
import {configuracion} from '../bot-travian/js/batalla/reglas.js';
new Function(reglas())();
const L=globalThis.Liga,P=globalThis.Polis;
const json=s=>JSON.stringify(s);
const fin=s=>{
  const r=P.resumen(s);
  const origen={...s};
  assert.ok(P.hacer(s,{tipo:'pasar'}).ok);
  for(const k of Object.keys(r.balance)){
    assert.equal(s[k],origen[k]+r.balance[k],'Balance de '+k);
    assert.equal(r.detalle.reduce((n,f)=>n+f[k],0),r.balance[k]);
  }
  assert.deepEqual(P.cargar(json(s)),s);
};
function exito(s,a){
  const p=P.hacer(s,a);assert.ok(p.ok,p.motivo);
}
const inicial=P.nueva(37);
assert.equal(L.puertos.length,20);
const vieja=structuredClone(inicial);delete vieja.liga;
assert.deepEqual(P.cargar(vieja),inicial);
for(const c of L.puertos){
  const cerca=c.origen==='cali';
  for(const via of ['armas','pacto']){
    const s=P.cargar(inicial);
    const antes=json(s);
    const a=L.plan(s,c.id,via);
    assert.equal(a.ok,cerca);
    assert.equal(antes,json(s));
    assert.deepEqual(L.enviar(s,c.id,via).ok,a.ok);
    if(!a.ok){assert.equal(antes,json(s));continue}
    assert.deepEqual(P.cargar(s),s);assert.equal(s.acciones,2);
    if(via==='armas'){
      assert.ok(!P.hacer(s,{tipo:'pasar'}).ok);
      assert.ok(!P.hacer(s,{tipo:'mejorar',id:14}).ok);
      const r=L.resolver(s,{victoria:true,carros:8,caidos:2,heridos:10});
      assert.ok(r.victoria);
      const despues=json(s);
      assert.equal(L.resolver(s,{victoria:true}),null);
      assert.equal(json(s),despues);
    }
    assert.ok(!L.enviar(s,'tarento','pacto').ok);
    assert.ok(s.liga.socios.includes(c.id));fin(s);
  }
}
{
  const s=P.nueva(37);
  assert.ok(L.enviar(s,'siracusa','pacto').ok);
  for(let i=0;i<10&&!s.liga.amenaza;i++)fin(s);
  assert.equal(s.liga.amenaza.id,'siracusa');
  assert.ok(Mundo.ids.includes(s.liga.amenaza.autor));
  assert.equal(L.plan(s,'cartago').ok,false);
  assert.equal(P.resumen(s).detalle.some(x=>x.nombre==='Ruta de Siracusa'),false);
  const defensa=P.cargar(s);
  assert.ok(L.enviar(defensa,'siracusa','pacto').ok);
  assert.equal(defensa.liga.amenaza,null);
  assert.ok(P.resumen(defensa).detalle.some(x=>x.nombre==='Ruta de Siracusa'));
  fin(s);fin(s);assert.deepEqual(s.liga.socios,[]);
}
{
  const s=P.nueva();
  assert.ok(L.enviar(s,'siracusa','armas').ok);
  const e=s.liga.expedicion;
  e.ordenes=[[1,'empujar'],[52,'escudos'],[120,'resistir']];e.turno=155;
  const rec=P.cargar(s);
  const sim=t=>{const partida=t.liga.expedicion,cfg=configuracion(partida);cfg.reserva=false;
    const m=crearEncuentro(cfg,partida);while(!m.final)m.avanza();return m.final};
  const r=sim(s);assert.deepEqual(r,sim(rec));
  assert.equal(L.resolver(s,r).victoria,r.carros>=8);
  assert.deepEqual(P.cargar(s),s);
}
{
  for(const c of ['tarento','atenas','siracusa','roma']){
    const s=P.nueva(8);
    if(c==='roma'){L.enviar(s,'tarento','pacto');fin(s);exito(s,{tipo:'prometer',id:'montana'})}
    assert.ok(L.enviar(s,c,'armas').ok);
    const e=s.liga.expedicion;
    const cfg=configuracion(e);cfg.reserva=false;
    const m=crearEncuentro(cfg,e);
    for(let i=0;i<1800&&!m.final;i++){
      if(cfg.duelo){if(m.puedeParar&&m.ventana)m.mandar('parar');else if(m.puedeAtacar)m.mandar('golpear')}
      else{
        m.mandar(m.sector);
        if(m.energia>75&&!m.flechas)m.mandar('empujar');
        if(m.energia<20||m.flechas)m.mandar('resistir');
        if(m.embate)m.mandar('escudos');
      }
      m.avanza();
    }
    assert.ok(m.final);
    const r=L.resolver(s,m.final);
    assert.deepEqual(P.cargar(s),s);
    console.log(c,cfg.modo,r.texto);
  }
}
for(const manipular of [s=>s.liga.socios.push('roma'),s=>s.liga.amenaza={id:'atenas',vence:1},s=>s.liga.expedicion={id:'inventado'},s=>s.liga.ultima=20]){
  const s=P.nueva();manipular(s);assert.throws(()=>P.cargar(s));
}
// Dos mandatos completos. En el segundo se reincorpora la guardia y se
// disputa la tercera ruta con los mismos ciudadanos de la primera estación.
for(const militar of [false,true]){
  const s=P.nueva(1);
  // En esta ruta civil se devuelve al trabajo a toda la guardia inicial.
  assert.ok(Ejercito.orden(s,0,'licencia',null,true).ok);
  const ruta=[
    'e:muelle p:costa 54:mercado l:cabotaje',
    'p:montana 25:casa 52:puerto',
    'e:muro p:llanura 23:trigal',
    '33:casa l:oficios',
    'e:vela 56:casa',
    '42:teatro',
    'e:bronce 57:casa',
    'l:dionisias 64:casa',
    'e:abierto 65:casa',
    // Vender una partida de piedra financia las tres embajadas.
    'm:14 c:canteros',
    'e:reparar',
    'm:18',
    'e:comprar d:atenas',
    'd:tarento',
    'e:comun d:siracusa',
    ''
  ];
  for(const ordenes of ruta){
    if(militar&&[13,14].includes(s.turno)){
      const r=Ejercito.orden(s,0,s.turno===13?'llamar':'instruir','',true);
      assert.ok(r.ok,r.motivo);
    }
    for(const o of ordenes.split(' ').filter(Boolean)){
      const [k,v]=o.split(':');
      if(militar&&k==='d'&&v==='siracusa'){
        const r=L.enviar(s,v,'armas');
        assert.ok(r.ok,r.motivo);
        const e=s.liga.expedicion;
        assert.deepEqual(e.destacamento.ids,Array.from({length:32},(_,i)=>i+1));
        assert.equal(e.guardia,'veteranos');
        const cfg=configuracion(e);
        const campo=crearEncuentro(cfg,e);
        while(!campo.final){
          campo.mandar(campo.sector);
          if(campo.energia>75&&!campo.flechas)campo.mandar('empujar');
          if(campo.energia<20||campo.flechas)campo.mandar('resistir');
          if(campo.embate)campo.mandar('escudos');
          if(campo.paso===390)campo.mandar('reserva');
          campo.avanza();
        }
        const revista=[];
        for(const h of campo.B.hombres.filter(h=>h.bando==='a')){
          const [,fila,col]=h.id.split(':');
          revista[8*Number(fila)+Number(col)]=!h.vivo?3:h.vida<.5?2:h.vida<.99?1:0;
        }
        const parte=L.resolver(s,{...campo.final,revista});
        assert.ok(parte.victoria,JSON.stringify(parte));
        if(s.liga.ejercito.duelos.length)assert.ok(Ejercito.orden(s,0,'honrar',s.turno,true).ok);
        console.log('La Guardia recuperó la ruta de Siracusa con',parte.carros,'carros.');
      }else if(k==='d'){
        const r=L.enviar(s,v,'pacto');assert.ok(r.ok,v+' · '+r.motivo+' · '+s.plata+' de plata y '+s.grano+' de grano');
      }else if(Number.isInteger(+k))exito(s,{tipo:'construir',id:+k,edificio:v});
      else exito(s,{tipo:({e:'evento',p:'prometer',l:'ley',m:'mejorar',c:'comercio'})[k],id:k==='m'?+v:v});
    }
    fin(s);
  }
  console.log(s.fin,P.resumen(s).objetivos);
  assert.equal(s.fin.victoria,true);
  exito(s,{tipo:'continuar'});fin(s);
}
console.log('Campaña, rutas, bloqueos, los cuatro combates, balances y partidas guardadas correctos.');
