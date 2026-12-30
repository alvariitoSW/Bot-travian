// Hornea lo que llena el tramo del pozo a la peña → datos/llena.bin: el coloso sentado, la cabeza, la puerta y el antebrazo, cada uno en varias tallas, y dos acacias en tres.
//   node nosala/horno/isla/llena.mjs            (un par de minutos)
// Las formas son del equipo de las islas (piezas/, versión 3), sin rediseñar. Aquí se tallan una vez y se les calcula lo que luego no hay que calcular: cuánto cielo ve cada punto y cuánto sol le llega a cada hora.
// Formato: 4 bytes con el largo de la cabecera, la cabecera en JSON y lo demás comprimido (deflate). Lo lee llena.js.
import fs from 'node:fs';import zlib from 'node:zlib';import * as C from './piezas/coloso.js';import * as O from './piezas/obras.js';import * as V from './piezas/verde.js';import * as L from './piezas/lleno.js';import * as N from '../../isla-mas.js';import {cl,ss} from '../../terreno.js';
const {hypot,cos,sin,PI,max,min,round,sqrt}=Math,t0=Date.now(),seg=()=>((Date.now()-t0)/1000).toFixed(0)+' s';
// los soles de aspecto.js (HORAS). La luna va casi por donde el sol de la tarde
const SOLES=[[.957,.232,-.176],[-.656,.335,-.755],[.47,.357,.86]];
const partes=[];let p=0;const mete=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=p,r=(4-b.length%4)%4;partes.push(b);if(r)partes.push(Buffer.alloc(r));p+=b.length+r;return[o,a.length,a.constructor.name]};
const cab={v:1,piezas:{},arboles:{},donde:[]},yo=p=>p;
/** talla, limpia y pone luz. f: distancia a la piedra · s: dónde está · gi: cómo está tumbada · corta: quita lo que queda dentro del monte */
const pieza=(k,f,caja,s,pasos,{gi=yo,corta=0}={})=>{const L_=[];for(const paso of pasos){const t=C.talla?C.talla(f,caja,paso):O.talla(f,caja,paso),W=i=>C.aMundo(gi([t.P[i*3],t.P[i*3+1],t.P[i*3+2]]),s);let n=t.P.length/3;
  const den=new Uint8Array(n);if(corta)for(let i=0;i<n;i++){const w=W(i);den[i]=N.crudo(w[0],w[2])-w[1]>corta?1:0}
  const M=new Int32Array(n).fill(-1),I=[],V_=[];for(let i=0;i<t.I.length;i+=3){const q=[t.I[i],t.I[i+1],t.I[i+2]];if(den[q[0]]&&den[q[1]]&&den[q[2]])continue;for(const a of q){if(M[a]<0){M[a]=V_.length;V_.push(a)}I.push(M[a])}}n=V_.length;
  const T={P:[],N:[]};for(const a of V_)for(let j=0;j<3;j++){T.P.push(t.P[a*3+j]);T.N.push(t.N[a*3+j])}
  const so=SOLES.map(S=>C.sol(T,f,s,gi,S)),P=new Int16Array(n*3),No=new Int8Array(n*4),A=new Uint8Array(n*4);let hay=0;
  for(let i=0;i<n;i++){const a=[0,1,2].map(j=>T.P[i*3+j]),b=[0,1,2].map(j=>T.N[i*3+j]),g=gi(a),h=gi(b);
   // cuánto cielo ve: se mira hacia fuera a cuatro distancias. Lo hondo de verdad (axila, regazo, entre las piernas) queda oscuro: así se lee el cuerpo
   let oc=0;for(const[d,w]of[[.7,.34],[2,.40],[4.6,.42],[9,.34]]){const q=[0,1,2].map(j=>a[j]+b[j]*d),m=C.aMundo(gi(q),s),e=min(f(q),m[1]-N.crudo(m[0],m[2])+d*.55);oc+=w*max(0,1-max(e,-d*.4)/d)}
   for(let j=0;j<3;j++){P[i*3+j]=round(g[j]*800);No[i*4+j]=round(h[j]*127)}A[i*4]=round(255*cl(1.06-oc,.10,1));for(let q=0;q<3;q++)A[i*4+1+q]=round(255*so[q][i]);hay=max(hay,Math.abs(g[0]),Math.abs(g[1]),Math.abs(g[2]))}
  if(hay>40.9)throw Error('no cabe '+k+' '+hay);L_.push({t:I.length/3,P:mete(P),N:mete(No),A:mete(A),I:mete(n>65535?new Uint32Array(I):new Uint16Array(I))});console.log(k,paso,I.length/3,'triángulos',seg())}
 cab.piezas[k]={s:{x:s.x,y:+s.y.toFixed(3),z:s.z,g:PI/2-s.mira},L:L_}};
const y=(x,z)=>N.crudo(x,z);
// El coloso va en espejo (su x cambiada de signo): del pozo se le ve de perfil, y así ese lado es el del brazo entero, con la mano en la rodilla. Al derecho se veía el muñón y no se entendía. ESPEJO=0 lo deja como en piezas/. Lo que se apoye en él (agarres, higueras, puertas) lleva también la x cambiada.
export const re=process.env.ESPEJO==='0'?p=>p:p=>[-p[0],p[1],p[2]];
pieza('coloso',P=>C.piedra(re(P)),C.CAJA_S,C.SENTADO,[.62,.92,1.3,2],{corta:1.2});
pieza('cabeza',C.cara,C.CAJA_C,{...C.CABEZA,y:y(C.CABEZA.x,C.CABEZA.z)-N.ribazo(C.CABEZA.x,C.CABEZA.z)-C.CABEZA.hunde+3.3},[.40,.70,1.15],{gi:C.cabezaMundo});
{const r=L.RUINAS.find(r=>r.t==='puerta'),n=[-sin(r.g),cos(r.g)],y0=y(r.x,r.z),J=[[1,r.alto],[-1,r.alto*.52]].map(([s,h])=>({s,f:O.jamba(h,s+r.x),d:y(r.x+n[0]*3.5*s,r.z+n[1]*3.5*s)-y0}));
 pieza('puerta',P=>min(...J.map(j=>j.f([P[0],P[1]-j.d,P[2]-3.5*j.s]))),[-2.6,2.6,-2.8,r.alto+1.6,-6.2,6.2],{x:r.x,y:y0,z:r.z,mira:PI/2+r.g},[.26,.42,.8])}
{const r=L.RUINAS.find(r=>r.t==='brazo');pieza('brazo',O.brazo,[-2.4,2.4,-1.6,2.8,-5.4,5.4],{x:r.x,y:y(r.x,r.z)-.35,z:r.z,mira:PI/2-r.g},[.24,.5])}
// ---- acacias: dos formas y tres tallas; cada árbol del mapa es una de ellas con su giro, su alto y su inclinación ----
const ALTO=6;for(const[k,sem]of[['a',31],['b',907]])cab.arboles[k]=[1,.40,.085].map(det=>{let s=sem;const S=V.saco();V.planta(S,'acacia',0,0,0,ALTO,()=>(s=s*16807%2147483647)/2147483647,det,[0,0]);const nl=S.L.P.length/3,nh=S.H.P.length/3,n=nl+nh,P=new Int16Array(n*3),No=new Int8Array(n*4),Q=new Int16Array(n*4),Oc=new Int16Array(n*3),U=new Int16Array(n*2),I=new Uint16Array(S.L.I.length+S.H.I.length),i16=v=>max(-32767,min(32767,round(v*2000)));
 const pasa=(G,o,hoja)=>{for(let i=0;i<G.P.length/3;i++){const k=o+i;for(let j=0;j<3;j++){P[k*3+j]=i16(G.P[i*3+j]);No[k*4+j]=round(max(-1,min(1,G.N[i*3+j]))*127);Oc[k*3+j]=i16(hoja?G.O[i*3+j]:G.P[i*3+j])}for(let j=0;j<4;j++)Q[k*4+j]=i16(G.C[i*4+j]);U[k*2]=hoja?i16(G.UV[i*2]*4):-32767;U[k*2+1]=hoja?i16(G.UV[i*2+1]*4):0}};pasa(S.L,0,false);pasa(S.H,nl,true);I.set(S.L.I);for(let i=0;i<S.H.I.length;i++)I[S.L.I.length+i]=S.H.I[i]+nl;
 console.log('acacia',k,det,I.length/3,seg());return{t:I.length/3,P:mete(P),N:mete(No),C:mete(Q),O:mete(Oc),U:mete(U),I:mete(I)}});
{let az=5;const r=()=>(az=az*16807%2147483647)/2147483647;for(const a of L.ARBOLES){if(a.t!=='acacia')continue;let{x,z}=a;for(let i=0;i<12&&N.camino(x,z)<2.6;i++){const e=.5,u=N.camino(x+e,z)-N.camino(x-e,z),v=N.camino(x,z+e)-N.camino(x,z-e),l=hypot(u,v)||1;x+=u/l*.5;z+=v/l*.5}cab.donde.push([+x.toFixed(1),+y(x,z).toFixed(2),+z.toFixed(1),+(a.h).toFixed(2),+(r()*6.283).toFixed(2),r()<.5?0:1])}}
cab.alto=ALTO;cab.rastro=L.RASTRO.map(q=>[q.x,q.z,q.k,q.g].map(v=>+v.toFixed(2)));cab.postes=L.POSTES.filter(q=>q.x<330&&hypot(q.x-C.CABEZA.x,q.z-C.CABEZA.z)>9).map(q=>{const[x,z]=N.junto(q.x,q.z);return[x,z,q.g,q.cae,q.alto].map(v=>+v.toFixed(2))});
{let m=0;const s=C.SENTADO;for(const[a,b]of N.TREPA)for(let q=0;q<5;q++){const h=N.crudo(a,b)+.4+q*.4,g=PI/2-s.mira,c=cos(g),n=sin(g),dx=a-s.x,dz=b-s.z,l=[dx*c-dz*n,h-s.y,dx*n+dz*c];if(C.piedra(re(l))<.35){m++;if(q===0)console.log('la subida choca con el coloso en',a.toFixed(1),b.toFixed(1),'local',l.map(v=>v.toFixed(1)).join(' '))}}console.log('choques con la subida',m)}
const h=Buffer.from(JSON.stringify(cab)),l4=Buffer.alloc(4);l4.writeUInt32LE(h.length);const bin=Buffer.concat([l4,h,zlib.deflateRawSync(Buffer.concat(partes),{level:9})]);fs.writeFileSync(new URL('../../datos/llena.bin',import.meta.url),bin);console.log('llena.bin',(bin.length/1000).toFixed(0)+' KB ·',(p/1000).toFixed(0)+' KB sin comprimir ·',cab.donde.length,'acacias ·',seg());
