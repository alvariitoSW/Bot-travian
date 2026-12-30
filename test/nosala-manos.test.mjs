// Lo que hacen los brazos del soldado cuando está parado, visto con la malla vestida: ningún antebrazo ni ninguna mano se mete en la barriga, la mano a la
// cadera toca la cadera, al mirarse la palma se mira la palma, y la mayoría de los gestos se ven desde detrás, por fuera de la capa. Con los dos brazos. Corre en Node, sin dibujar.
import fs from 'fs';import {bancoDe} from '../nosala/mov.js';import {caminante} from '../nosala/andar.js';import {usa} from '../nosala/terreno.js';import {J} from '../nosala/cuerpo.js';import {tronco} from './nosala-tronco.mjs';
const D=new URL('../nosala/datos/',import.meta.url),lee=async f=>{const b=fs.readFileSync(new URL(f,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},DT=1/60;
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++};usa(()=>0);const B=await bancoDe(lee,JSON.parse(fs.readFileSync(new URL('indice.json',D))).huesos,['coge','tira','cae','levanta','sienta','alza','arrastra']);
const nuevo=()=>caminante(B,{ocupa:()=>false,fuera:()=>false},{x:0,z:0,g:0,armado:false,tela:false}),T=tronco(),LADO={L:'izquierda',R:'derecha'},QUE={frente:'secarse la frente',cadera:'mano a la cadera',palma:'mirarse la palma',limpia:'limpiarse en la túnica',sacude:'sacudir la mano',cinto:'mano al cinto',aprieta:'apretar el puño'};
// un punto a 1 está en la tela y a 0 en mitad del cuerpo. La lana cede y ahueca: hasta 0,78 (menos de tres dedos de tela) es apoyarse; más adentro, atravesarse
const TELA=.78,DENTRO=3.2;
for(const q in QUE)for(const l of['L','R']){let ro=9,cm=-9,en='',cu=0,dur=0;const pa=[],to=[],mi=[];for(const pre of[2,3.5,6]){const s=nuevo(),G=s.ge;for(let i=0;i<pre*60;i++){G.viT=9;G.reT=9;s.paso(DT,0,0,0,-9);T.mide(s.c,DT)}
  G.vi_={q,l,u:0,k:1};let i=0;for(;i<420&&(!i||G.vi_);i++){G.reT=9;G.viT=9;s.paso(DT,0,0,0,-9);const m=T.mide(s.c,DT)[l];if(m.ro<ro){ro=m.ro;cu=i*DT;en=m.en}cm=Math.max(cm,m.cm);
   if(i>75&&i<240){pa.push(m.apoyo);to.push(m.toca)}if(i>60&&i<140){const h=J.head*3,w=J['wrist.'+l]*3,X=s.c.X,a=[0,1,2].map(k=>X[h+k]-X[w+k]),n=Math.hypot(...a);mi.push((a[0]*m.palma[0]+a[1]*m.palma[1]+a[2]*m.palma[2])/n)}}dur=i*DT}
 vale(ro>=TELA&&cm<=DENTRO,`${QUE[q]}, ${LADO[l]}: el brazo no se mete en el cuerpo (lo más hondo ${ro.toFixed(2)}, ${Math.max(0,cm).toFixed(1)} cm, ${en}, a los ${cu.toFixed(1)} s)`);
 if(q==='cadera')vale(Math.max(...pa)<4&&Math.max(...to)<.6&&Math.min(...to)>-DENTRO,`   y la mano se apoya: la palma, a ${Math.max(...pa).toFixed(1)} cm de la tela como mucho, y siempre toca (${Math.max(...to).toFixed(1)})`);
 if(q==='palma'){const m=mi.reduce((a,b)=>a+b,0)/mi.length;vale(m>.6,`   y se mira la palma, no el dorso (${m.toFixed(2)}; 1 es de frente a la cara)`)}}
{// cinco minutos parado, con la cámara detrás: cuántos gestos sacan el brazo por fuera de la capa, y que nunca salga el mismo dos veces seguidas
 const s=nuevo(),G=s.ge;let c=null,n=0,ve=0,rep=0,ant='',fu=0,la={L:0,R:0};s.mira=0;for(let i=0;i<300*60;i++){s.paso(DT,0,0,0,-9);const v=G.vi_;if(v!==c){if(c){n++;la[c.l]++;if(fu>.4)ve++}if(v){if(v.q===ant)rep++;ant=v.q}fu=0;c=v}
  if(v){const X=s.c.X,sp=J.spine03*3,cx=Math.cos(s.c.g),cz=-Math.sin(s.c.g),z=v.l==='L'?1:-1,f=j=>((X[j*3]-X[sp])*cx+(X[j*3+2]-X[sp+2])*cz)*z,h=J['upperarm01.'+v.l]*3;if(Math.max(f(J['lowerarm01.'+v.l]),f(J['wrist.'+v.l]))>.33||X[J['wrist.'+v.l]*3+1]>X[h+1]-.05)fu+=DT}}
 vale(n>=25,`cinco minutos parado: ${n} gestos de brazo`);vale(ve/n>=.55,`   ${Math.round(ve/n*100)} de cada 100 se ven desde detrás`);vale(!rep,'   nunca el mismo dos veces seguidas');vale(Math.min(la.L,la.R)>=n*.2,`   con los dos brazos (izquierdo ${la.L}, derecho ${la.R})`)}
if(mal){console.log(mal+' cosas mal');process.exit(1)}console.log('todo bien');
