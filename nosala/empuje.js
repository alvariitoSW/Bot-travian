// Empujar algo pesado que está en el suelo (la balsa): se pone detrás sin pisarlo, se agacha, las manos en los troncos, y a dos tirones se lo lleva con él.
// Ningún gesto nuevo: anda agachado, que ya sabe, y los brazos y la espalda van a la madera (pose-dia.js). La cosa va donde él la lleva, así que las manos no se despegan. Aquí no se dibuja nada: corre igual en Node.
//   ruta(q)  q = [a lo ancho, a lo largo] de quien llega, vistos desde la cosa → por dónde se llega detrás
//   const e=empuje(s,po,{x,z,g},{mueve,punto,son}): mueve(d) la pone d metros más allá · punto(u,y,v) → [x,y,z] del mundo de un punto suyo · son('coge'|'tira',n) lo que suena
//   m=e.mando(dt), antes de mover el cuerpo · e.brazo(L,c,dt), desde retoca · e.d metros que lleva · e.listo ya se va · e.fuera()
import {alCuerpo} from './pose-dia.js';
const {sin,cos,atan2,abs,max,min}=Math;
/** DET: a qué distancia de su centro se pone · TIRON: lo que avanza con cada uno · COLA: dónde acaban los troncos, y lo altos que son */
export const DET=2.42,TIRON=.74,COLA=[.33,-1.76];
export const ruta=([u,v])=>{const l=u<0?-1:1,R=[];if(v>-2.1){if(abs(u)<1.6)R.push([l*1.75,max(-1.9,v)]);R.push([l*1.6,-2.2])}R.push([0,-DET]);return R};
export function empuje(s,po,{x,z,g},{mueve,punto,son=()=>{}}){const S=sin(g),K=cos(g),lado=()=>(s.x-x)*K-(s.z-z)*S,largo=()=>(s.x-x)*S+(s.z-z)*K;let n=0,t=0,u=0,v0=0,ma=false;const otro=()=>{n++;t=0},e={d:0,get n(){return n},get listo(){return e.d>TIRON*1.55},
  mando(dt){t+=dt;s.encara=g;s.pulgar=null;const va=q=>{s.pulgar=q;return{ox:S,oz:K}};
   // se vuelve hacia ella; se agacha y pone las manos, y si se ha quedado corto, medio paso
   if(n===0){if(abs(atan2(sin(g-s.g),cos(g-s.g)))<.3&&t>.1||t>1.2){u=max(-.5,min(.25,lado()));ma=true;s.agach=true;Object.assign(po.pide,{agacha:1,vivo:22});otro();son('coge',0)}return{}}
   if(n===1){if(t>.8){v0=largo();otro()}else if(largo()<-DET-.08)return va(.4);return{}}
   // tirón, respiro y tirón
   if(n===2||n===4){if(t<=dt)son('tira',n/2);if(e.d>=TIRON*(n/2)||t>1.6)otro();else return va(1)}else if(n===3&&t>.38)otro();return{}},
  brazo(L,c,dt){if(ma){if(n>1)e.d=max(e.d,(c.x-x)*S+(c.z-z)*K-v0);mueve(e.d);for(const l of[1,-1])po.pide[l>0?'L':'R']=alCuerpo(c,...punto(u+l*.23,...COLA))}po.haz(L,c,dt)},
  fuera(){s.encara=s.pulgar=null;s.agach=false;Object.assign(po.pide,{L:null,R:null,agacha:0,vivo:0})}};return e}
