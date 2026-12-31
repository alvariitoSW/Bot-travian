// El taller: el vestíbulo y, detrás de su puerta, la sala de la caída. Medidas, por dónde se anda y dónde está cada mesa. La piedra y la luz las pinta la sala de la biblioteca (biblioteca/sala.js).
import {sala as pinta,rutas} from '../biblioteca/sala.js';
const X=5,Z0=-7.7,Z1=8;export const alt=()=>0;/** a qué distancia deja de andar: el cuerpo aún da medio paso */export const frena=.45;
/** x,z: centro de la mesa · g: hacia dónde mira quien se sienta */
export const PUESTOS={claude:{x:0,z:-18.6,g:0,peana:0,solo:true},codex:{x:-2.5,z:-1.5,g:.70,peana:-1},antigravity:{x:2.5,z:-1.5,g:-.70,peana:1},isla:{x:-2.45,z:3.1,g:.9,peana:1}};
/** de la mesa al mundo: u, hacia un lado; d, hacia delante */
export const en=(p,u,d)=>[p.x+Math.cos(p.g)*u+Math.sin(p.g)*d,p.z-Math.sin(p.g)*u+Math.cos(p.g)*d];
/** las seis mesas de la sala: contra la pared, quien trabaja mira a su tabla. x,z: la pared · g: hacia dentro */
export const SALA={fin:-19.0,puerta:-8.15,mesas:[-10.1,-12.6,-15.1,-17.6].flatMap(z=>[{x:-3,z,g:Math.PI/2},{x:3,z,g:-Math.PI/2}])};
const PU=Object.values(PUESTOS).filter(p=>!p.solo),RED=[[-2.07,-7.32,.3],[2.07,-7.32,.3],[-4.45,-7.1,.45],[4.45,-7.1,.45],[4.5,3.3,.42],[-2.35,7.3,.42],[2.35,7.3,.42],...PU.map(p=>[...en(p,p.peana*1.62,.12),.3])];
export const ocupa=(x,z,r=.22)=>{if(z<Z0+.4+r&&Math.abs(x)<1.42-r&&z>SALA.puerta-.4)return false;if(z<SALA.puerta)return Math.abs(x)>1.3-r||z<SALA.fin+r||z>SALA.puerta-.15-r&&Math.abs(x)>1.42-r;if(Math.abs(x)>X-.1-r||z<Z0+.4+r)return true;if(z>Z1-.35&&Math.abs(x)>1.75-r||z>Z1+2.6)return true;for(const p of PU){const a=x-p.x,b=z-p.z,u=Math.cos(p.g)*a-Math.sin(p.g)*b,d=Math.sin(p.g)*a+Math.cos(p.g)*b;if(Math.abs(u)<(d>-.9?1.1:1.75)+r&&d>-1.65-r&&d<.5+r)return true}for(const[a,b,c]of RED)if((x-a)**2+(z-b)**2<(c+r)**2)return true;return false};
export const LIBRE={ocupa:(x,z)=>ocupa(x,z,.12),fuera:(x,z)=>Math.abs(x)>X||z<SALA.fin-1||z>Z1+3,alto:()=>0};
export const camino=rutas(ocupa,X,SALA.fin-.6,Z1+3);
export const sala=(piedra,obra)=>pinta(piedra,{obra,alto:alt,agua:false,claro:[0,-.8,1.7,4.4,4.7],dos:true,claridad:1.22,colores:{ia1:'#b2563c',ia2:'#1d7566',ia3:'#36609f',ia4:'#7a4f86',cera:'#2a2622',papiro:'#d8bd86',arena:'#cfa874',bronce:'#8a5a2a'}});
