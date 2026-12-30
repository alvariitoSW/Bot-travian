// Andar por la isla sin dibujarla: caminos por donde de verdad cabe el cuerpo, y el soldado de verdad (mov.js, andar.js) siguiéndolos. Lo usan mide.mjs y test/nosala-isla.test.mjs.
import fs from 'node:fs';import {usa} from '../../terreno.js';import {abreIsla} from '../../suelo.js';import * as N from '../../isla-nosala.js';import {une,banco} from '../../mov.js';import {caminante} from '../../andar.js';
const {hypot,sin,cos,atan2,max,min,round}=Math,lee=f=>fs.readFileSync(new URL('../../datos/'+f,import.meta.url)),js=f=>JSON.parse(lee(f));
export const D=await abreIsla(lee('isla.bin'));usa(D.alt);
export const CIR=[...N.TRONCOS,...D.I.circulos],HA=new Map();for(const c of CIR)for(let j=(c[1]-c[2]-1)>>3;j<=(c[1]+c[2]+1)>>3;j++)for(let i=(c[0]-c[2]-1)>>3;i<=(c[0]+c[2]+1)>>3;i++){const k=i*4096+j;(HA.get(k)||HA.set(k,[]).get(k)).push(c)}
export const ob={alto:()=>0,ocupa(x,z,q=.28){for(const[a,b,R]of HA.get((x>>3)*4096+(z>>3))||[])if((x-a)**2+(z-b)**2<(R+q)**2)return true;return D.ciudad&&(D.ruina(x+q,z)>.45||D.ruina(x-q,z)>.45||D.ruina(x,z+q)>.45||D.ruina(x,z-q)>.45)},fuera:(x,z)=>!D.anda(x,z)};
/** ¿cabe el cuerpo aquí? */
export const cabe=(x,z,r=.34)=>D.anda(x,z)&&!ob.ocupa(x,z,r);
// reparto de distancias desde un punto, en casillas de un metro; el camino pesa menos que el campo
// quien juega no va rozando la pared: se prefiere dejar un metro
const hol=(x,z)=>cabe(x+1,z)&&cabe(x-1,z)&&cabe(x,z+1)&&cabe(x,z-1);
const G=1,NX=512,id=(x,z)=>round((z-D.Z0)/G)*NX+round((x-D.X0)/G),px=k=>[D.X0+k%NX*G,D.Z0+(k/NX|0)*G];
export function mapa(s,campo=1.5){const d=new Float32Array(NX*NX).fill(1e9),de=new Int32Array(NX*NX).fill(-1),B=[];let a=id(...s);if(!cabe(...px(a))){let m=9;for(let k=0;k<49;k++){const q=a+(k%7-3)+((k/7|0)-3)*NX,l=hypot(k%7-3,(k/7|0)-3);if(cabe(...px(q))&&l<m){m=l;a=q;}}a=a}d[a]=0;(B[0]=[]).push(a);
 for(let b=0;b<B.length;b++)for(const u of B[b]||[]){if((d[u]*2|0)<b)continue;const[x,z]=px(u);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const v=u+i+j*NX,[X,Z]=px(v);if(!cabe(X,Z)||!cabe((x+X)/2,(z+Z)/2))continue;const l=hypot(i,j)*(hol(X,Z)?1:3),q=Math.abs(D.alt(X,Z)-D.alt(x,z))/hypot(i,j),n=d[u]+l*(D.camino(X,Z)<1.6?1:campo)*(1+q*.8);if(n<d[v]-1e-4){d[v]=n;de[v]=u;(B[n*2|0]??=[]).push(v)}}}
 return{d,cerca(x,z,r=4){let m=1e9,k=-1;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const v=id(x,z)+i+j*NX;if(d[v]<1e9&&d[v]+hypot(i,j)*3<m){m=d[v]+hypot(i,j)*3;k=v}}return k},ruta(x,z){const o=[];for(let k=this.cerca(x,z);k>=0;k=de[k])o.unshift(px(k));return o}}}
let B=null;const banco_=()=>{if(B)return B;const GES=['coge','tira','cae','levanta','sienta','alza'],b=f=>{const q=lee(f);return q.buffer.slice(q.byteOffset,q.byteOffset+q.length)};return B=banco(...une([[js('mov.json'),b('mov.bin')],[js('mov2.json'),b('mov2.bin'),t=>t==='s'||t==='k'?t:null],[js('ges.json'),b('ges.bin'),(t,n)=>GES.includes(n)?'G':null],[js('esp.json'),b('esp.bin'),()=>'e']]),js('indice.json').huesos)};
const recto=(x,z,a,b)=>{const n=Math.ceil(hypot(a-x,b-z)/.4);for(let i=1;i<=n;i++)if(!cabe(x+(a-x)*i/n,z+(b-z)*i/n,.3))return hypot(a-x,b-z)<.8;return true};
/** el soldado de verdad sigue una ruta. modo: 'anda' | 'corre' | 'esprinta' (esprinta mientras hay aliento y, si no, corre) */
export function sigue(P,modo,{ve=null,tope=900,dt=1/30}={}){const s=caminante(banco_(),ob,{x:P[0][0],z:P[0][1],g:atan2(P[1][0]-P[0][0],P[1][1]-P[0][1]),armado:false,tela:false});let k=0,t=0,m=0,pe=0,lx=s.x,lz=s.z;const L=P.at(-1);
 for(;t<tope;t+=dt){while(k<P.length-1&&hypot(P[k][0]-s.x,P[k][1]-s.z)<(modo==='anda'?1.6:2.4)&&recto(s.x,s.z,...P[k+1]))k++;if(k===P.length-1&&hypot(L[0]-s.x,L[1]-s.z)<1.5)return{ok:true,t,m,s};const x=P[k][0]-s.x,z=P[k][1]-s.z,l=hypot(x,z)||1;s.paso(dt,x/l,z/l,modo==='anda'?false:modo==='corre'?1:s.sinA||s.fuelle<.05?1:2,-.6);m+=hypot(s.x-lx,s.z-lz);pe=hypot(s.x-lx,s.z-lz)<.004?pe+dt:0;lx=s.x;lz=s.z;ve?.(t,s);if(pe>4)return{ok:false,t,m,s,donde:[s.x,s.z]}}return{ok:false,t,m,s,donde:[s.x,s.z]}}
export {N};
