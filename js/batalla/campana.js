/* Puente de escala para el mando en vivo. En cada contacto de infantería,
   el motor del Ática resuelve un tramo de cuatro filas (dos por bando).
   El simulador de campaña conserva el recuento de bajas, las maniobras, los
   proyectiles y la moral. Nunca se suman los muertos de la muestra. */
import {crearBatalla} from './motor.js';
import {TROPAS} from './tropas.js';
import {HZ} from './reglas.js';
import {ataque,contacto} from './contacto.js';
export {crearContactos} from './armas.js';

export const MODELOS=Object.freeze({
  hastati:'hastatus',principes:'hastatus',vigiles:'hastatus',libios:'hastatus',
  hoplitas:'hoplita',sagrada:'hoplita',triarii:'triario',galos:'galo'
});
export const perfil=u=>TROPAS[MODELOS[u.tropa]];
// Las sarisas usan las reglas colectivas de la falange del simulador.
// Su pose se mide aparte. No convertirlas en lanzas cortas del Ática.
export const enPrimera=u=>u.tropa==='falange'||!!perfil(u);
export function distanciaGuardia(a,b){
  if(a.tropa==='falange'||b.tropa==='falange')return 5.79;
  return perfil(a)?.arma==='hasta'||perfil(b)?.arma==='hasta'?1.97:1.55;
}
const estados=new WeakMap();
const vivo=u=>u.estado==='firme'||u.estado==='duda';
const clave=(a,b)=>a.lado===0?a.id+'-'+b.id:b.id+'-'+a.id;
const DT=.2, SUBPASOS=Math.round(DT*HZ), VENTANA=50;

/* BU1: las habilidades y su efecto están en js/simulador.js (las mismas para la batalla jugada y para «Resolver»).
   Aquí queda solo la muestra hombre a hombre que da los gestos de la primera fila: no toca bajas ni moral. */
let SIM=null;
export function iniciar(S,sim){
  if(sim.PASO!==DT)throw Error('Reloj de campaña incompatible');
  SIM=sim; sim.motorCercano={paso};
  S.cercana??={semilla:S.sem,pares:{},golpes:0,paradas:0,heridas:0};
}

export function recarga(S,u){
  if(!perfil(u))return Infinity;
  return Math.max(0,(u.listaEn||0)-S.n)*DT;
}
export function activa(S,u){return (u.activaHasta||0)>S.n;}
/* BU1: el efecto lo pone el simulador; estas tres quedan para la pantalla y las pruebas */
export function marcha(S,u){
  if(!activa(S,u))return 1;
  const h=perfil(u)?.habilidad;
  return h?.fijo?0:h?.id==='falange'?.65:h?.id==='furia'?1.18:1;
}
export function proteccion(S,u){
  return activa(S,u)&&perfil(u)?.habilidad.cubre?.62:1;
}
export function habilidad(S,ids,lado=0){
  if(SIM&&SIM.habilidad)return SIM.habilidad(S,ids,lado);
  if(S.fase==='fin')return 0;
  let n=0;
  for(const id of new Set(ids)){
    const u=S.man[id];
    if(!u||u.lado!==lado||!vivo(u)||recarga(S,u)>0)continue;
    const h=perfil(u).habilidad;
    u.activaHasta=S.n+Math.round(h.dura/DT);
    u.listaEn=u.activaHasta+Math.round(h.recarga/DT);
    n++;
  }
  return n;
}
function nueva(S,a,b){
  const semilla=(S.cercana.semilla^Math.imul(a.id+1,73856093)^Math.imul(b.id+1,19349663)^Math.imul(S.n,83492791))>>>0;
  return {semilla,inicio:S.n,ticks:0,armas:[MODELOS[a.tropa],MODELOS[b.tropa]],
    fatiga:[a.fatiga,b.fatiga],ordenes:[],peso:[1,1]};
}
function formar(p){
  const B=crearBatalla({semilla:p.semilla,vivo:true,larga:true,bloques:p.armas.map((t,i)=>({
    id:String(i),bando:String(i),frente:3,filas:2,tropa:t,x:0,z:i?-1.57:0,yaw:i?Math.PI:0
  }))});
  for(const h of B.hombres)h.cansancio=p.fatiga[+h.bando]*.66;
  const campo={B,tick:0,saldo:[0,0],cursor:0};
  estados.set(p,campo);
  return campo;
}
function avanzar(p,m){
  const {B}=m;
  while(p.ordenes[m.cursor]?.[0]===m.tick){
    const [,i,postura,empuja]=p.ordenes[m.cursor++],b=B.bloques[i];
    if((b.postura!=='normal')!==postura)B.habilidad(b.id);
    B.orden(b.id,{avance:empuja?1:0});
    for(const c of b.cols)c.kViva=empuja?1.27:1;
  }
  let golpes=0,paradas=0,heridas=0;
  for(let i=0;i<2;i++)m.saldo[i]*=.89;
  for(let j=0;j<SUBPASOS;j++){
    for(const ev of B.paso(1/HZ)){
      if(ev.tipo!=='golpe')continue;
      golpes++;
      const l=+B.porId(ev.de).bando;
      if(ev.res==='parada'||ev.res==='bloqueo'){paradas++;m.saldo[l]-=.06;}
      if(ev.res==='muerte'||ev.res==='herida'){heridas++;m.saldo[l]+=.16;}
    }
  }
  m.tick++;
  return {golpes,paradas,heridas};
}
function recuperar(p){
  const m=estados.get(p)||formar(p);
  // Solo al reanudar. Semilla y órdenes reconstruyen como máximo diez segundos.
  while(m.tick<p.ticks)avanzar(p,m);
  return m;
}
export function muestra(S,a,b){
  const p=S.cercana?.pares[clave(a,b)];
  return p?recuperar(p).B:null;
}
// Las parejas visibles comparten el repertorio de su columna simulada.
export function gesto(S,a,b,col,numero){
  const B=muestra(S,a,b);
  if(!B)return null;
  const c=B.bloques[a.lado].cols[a.lado?2-col:col];
  const h=c.ids[0];
  return h?ataque(h,h.golpes+numero):null;
}
export function extension(u,k,distancia){
  if(u.tropa==='falange'&&['estoca_alta','estoca_baja','tajo'].includes(k))
    return Math.max(.34,contacto('falangita',k,distancia));
  const modelo=MODELOS[u.tropa];
  if(!modelo||!TROPAS[modelo].golpes.includes(k))return .58;
  return Math.max(.34,contacto(modelo,k,distancia));
}
export function paso(S){
  const c=S.cercana,siguiente={};
  for(const a of S.man){
    if(a.lado||!vivo(a)||!perfil(a))continue;
    for(const v of S.cont[a.id]){
      const b=S.man[v.id];
      if(!vivo(b)||!perfil(b))continue;
      const k=clave(a,b);
      let p=c.pares[k];
      if(!p||p.ticks>=VENTANA)p=nueva(S,a,b);
      siguiente[k]=p;
      const m=recuperar(p);
      const consigna=[a,b].map(u=>Number(activa(S,u))*2+Number(u.postura==='empujar'||u.carga));
      for(let i=0;i<2;i++)if(consigna[i]!==p.ultima?.[i])
        p.ordenes.push([p.ticks,i,!!(consigna[i]&2),!!(consigna[i]&1)]);
      p.ultima=consigna;
      const r=avanzar(p,m);
      p.ticks++;c.golpes+=r.golpes;c.paradas+=r.paradas;c.heridas+=r.heridas;
      for(let i=0;i<2;i++){   // BU1: cómo va la muestra; se lee en pantalla, no cambia las bajas
        const presion=m.B.bloques[i].terreno*.055+m.saldo[i]-m.saldo[1-i]*.35;
        p.peso[i]=1+Math.max(-.25,Math.min(.25,presion));
      }
    }
  }
  c.pares=siguiente;
}
export function factor(S,a,b,cara){
  const p=S.cercana.pares[clave(a,b)];
  let k=p?p.peso[a.lado]:1;
  const ataque=perfil(a)?.habilidad,defensa=perfil(b)?.habilidad;
  if(ataque&&activa(S,a))k*=1+(ataque.ataque||0)/100+(ataque.empuje-1)*.18;
  if(defensa&&activa(S,b)&&cara==='frente')k*=1-defensa.defensa/100;
  return k;
}
