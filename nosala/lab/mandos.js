// Los mandos de cada sala: lo que se puede cambiar al momento en un movimiento, con sus límites. Los límites protegen el cuerpo: se han probado en los extremos (test/nosala-mandos.test.mjs).
//   SALAS[id] = {titulo, haz (jugada de jugadas.js), dura, version, mandos}
//   const t=toque(id); t.pon({clave:valor}); actor.toque=t (retoca los giros); actor.prisa=t.prisa (ritmo según el segundo)
import {J,NJ,qmul,qnor,qeje,slerp} from '../cuerpo.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},/** 0 → 1 entre a y b, y vuelve a 0 entre c y d */bu=(t,a,b,c,d)=>ss(a,b,t)*(1-ss(c,d,t)),GR=Math.PI/180;
const M_=(golpe,g0,g1)=>[
 {clave:'golpe',nombre:golpe,parte:'tronco',min:g0,max:g1,valor:golpe.includes('dobla')?30:20,unidad:'grados'},
 {clave:'cabeza',nombre:'Cuánto más tarda la cabeza en seguir al cuerpo',parte:'cabeza',min:0,max:.12,valor:0,unidad:'segundos'},
 {clave:'brazos',nombre:'Cuánto más tardan los brazos en acusar el golpe',parte:'brazos',min:0,max:.12,valor:0,unidad:'segundos'},
 {clave:'rodillas',nombre:'Cuánto más encoge las rodillas al rodar',parte:'rodillas',min:-15,max:15,valor:0,unidad:'grados'},
 {clave:'separa',nombre:'Cuánto más separa las piernas al rodar',parte:'piernas',min:-8,max:10,valor:0,unidad:'grados'},
 {clave:'hunde',nombre:'Cuánto se hunde al apoyar los pies',parte:'piernas',min:0,max:10,valor:0,unidad:'cm'},
 {clave:'yergue',nombre:'Cuánto más tarda en ponerse derecho',parte:'todo él',min:0,max:.6,valor:0,unidad:'segundos'},
 {clave:'prisa',nombre:'A qué velocidad va',parte:'todo él',min:75,max:130,valor:100,unidad:'por ciento'}];
export const SALAS={
 'rodar-atras':{titulo:'Golpe de frente: caer, rodar y levantarse',haz:'ruedaat',dura:2.07,version:'2026-12-31-1',signo:1,manos:[.18,.58],hit:[-.02,.14,.36,.74],rueda:[.55,.8,1.1,1.3],pisa:[1.2,1.42,1.5,1.85],sube:[1.35,1.95],mandos:M_('Cuánto se dobla con el golpe',5,45)},
 'rodar-delante':{titulo:'Golpe por la espalda: tropezar, rodar y levantarse',haz:'rueda',dura:2.5,version:'2026-12-31-1',signo:-1,manos:[.08,.48],hit:[-.02,.10,.16,.40],rueda:[.5,.75,1.1,1.4],pisa:[1.35,1.6,1.75,2.1],sube:[1.55,2.2],mandos:M_('Cuánto se arquea con el golpe',0,35)}};
export const hoy=id=>Object.fromEntries(SALAS[id].mandos.map(m=>[m.clave,m.valor]));
const ESP=['spine05','spine03','spine02'],CAB=['neck01','neck03','head'],BRA=['clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R'];
export function toque(id){const S=SALAS[id],q=[0,0,0,1],V={...hoy(id)},H=[];let k=0;const gira=(L,n,x,y,z,g)=>{if(!g)return;const j=J[n]*4;qmul(L,j,qeje(x,y,z,g*GR),0,L,j);qnor(L,j)};
 const t=(L,c)=>{const g=c.ges,u=g?.nom===S.haz?g.t:-1;if(u<0){H.length=0;return}
  // lo que llega tarde: la cabeza y los brazos llevan la postura de hace un momento
  H.push({u,L:L.slice()});while(H.length>90)H.shift();if(H.length>1&&u<H[H.length-2].u)H.splice(0,H.length-1);
  const tarde=(N,d,w=1)=>{w*=1-ss(S.sube[0],S.sube[1]+.1,u);if(d<.004||w<=0)return;const b=u-d;let i=H.length-1;while(i>0&&H[i].u>b)i--;const A=H[i],B=H[Math.min(H.length-1,i+1)],f=B.u>A.u?Math.max(0,Math.min(1,(b-A.u)/(B.u-A.u))):0;for(const n of N){const j=J[n]*4;slerp(q,0,A.L,j,B.L,j,f);slerp(L,j,L,j,q,0,w)}};tarde(CAB,V.cabeza);/* solo con el golpe: la mano que ya carga el peso no se retrasa */tarde(BRA,V.brazos,1-ss(...S.manos,u));
  // el golpe, en el tronco
  const go=(V.golpe-S.mandos[0].valor)*S.signo*bu(u,...S.hit);if(go){gira(L,'spine05',1,0,0,go*.4);gira(L,'spine03',1,0,0,go*.35);gira(L,'spine02',1,0,0,go*.25)}
  // rodando: rodillas y piernas
  const r=bu(u,...S.rueda);if(r>0){for(const[l,s]of[['L',1],['R',-1]]){gira(L,'upperleg01.'+l,1,0,0,-V.rodillas*.5*r);gira(L,'lowerleg01.'+l,1,0,0,V.rodillas*r);gira(L,'upperleg01.'+l,0,0,1,V.separa*s*r)}}
  // al cargar, la cadera cede y los pies se quedan
  c.oy-=V.hunde/100*bu(u,...S.pisa)};
 t.pon=v=>{Object.assign(V,hoy(id));for(const m of S.mandos){const x=+v?.[m.clave];if(Number.isFinite(x))V[m.clave]=Math.max(m.min,Math.min(m.max,x))}H.length=0;return{...V}};t.valor=()=>({...V});
 /** cuánto corre el tiempo en el segundo u del gesto */t.prisa=u=>{const k=V.prisa/100,[a,b]=S.sube,n=b-a;return k*(u>=a&&u<=b&&V.yergue?n/(n+V.yergue*k):1)};return t}
