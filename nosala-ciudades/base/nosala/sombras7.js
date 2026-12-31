// Alto de las ruinas y los toros, a trazos gruesos: solo para que den sombra en el suelo.
import * as L from './lleno.js';import {crudo,cuesta} from './nosala-isla.js';
const C=[],caja=(x,z,g,u,v,h,dx=0,dz=0)=>{const c=Math.cos(g),s=Math.sin(g);const X=x+dx*c+dz*s,Z=z-dx*s+dz*c;C.push({x:X,z:Z,c,s,u,v,r:Math.hypot(u,v),y:crudo(X,Z)+h})}; // u a lo ancho, v a lo largo (+z local)
for(const r of L.RUINAS){if(r.t==='puerta')for(const[s,h]of[[1,r.alto],[-1,r.alto*.52]])caja(r.x-Math.sin(r.g)*3.5*s,r.z+Math.cos(r.g)*3.5*s,-r.g,1.4,1.4,h-.6);
 if(r.t==='brazo')caja(r.x,r.z,r.g,1.5,4.3,1.9);if(r.t==='presa')for(const s of[-1,1])caja(r.x,r.z,Math.PI/2-r.g,r.largo/4-.8,1.2,r.alto-.5,s*(r.largo/4+.9));
 if(r.t==='atalaya')caja(r.x,r.z,-r.g,2.7,2.7,r.alto*.6)}
{const t=L.MONUMENTOS[2],g=Math.PI/2;caja(t.x,t.z,g,4,9.5,15.5,0,-1.4);caja(t.x,t.z,g,2.2,3,21,0,10.5);caja(t.x,t.z,g,1.5,2,19,0,16);caja(t.caido.x,t.caido.z,g+.22,8,9.5,6,12,-1.4);caja(t.caido.x,t.caido.z,g+.22,3,5,3.6,19.5,13)}
for(const e of (await import('./osc/puesto.js')).SOMBRAS)caja(...e);
for(const p of L.RASTRO)caja(p.x,p.z,p.g,p.k,p.k*.8,p.k*.8);
const M=new Map();for(const q of C){const n=Math.ceil(q.r/8)+1,a=Math.floor(q.x/8),b=Math.floor(q.z/8);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const k=(a+i)*4096+b+j;(M.get(k)||M.set(k,[]).get(k)).push(q)}}
const OB=typeof location==='undefined'||!location.search.includes('ob=0');
export const obra=(x,z)=>{if(!OB)return-99;let y=-99;for(const q of M.get(Math.floor(x/8)*4096+Math.floor(z/8))||[]){const a=x-q.x,b=z-q.z,u=a*q.c-b*q.s,v=a*q.s+b*q.c;if(Math.abs(u)<q.u&&Math.abs(v)<q.v)y=Math.max(y,q.y)}return y};
