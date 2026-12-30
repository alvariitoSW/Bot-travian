// Los brazos de brazos-obra.js (los mismos de la capa y de la faena), colgados de la postura para el trabajo de pie: el refugio y la muesca del poste. Aquí solo está cuándo mandan y cómo se pide.
//   const B=brazosPie({s,so,po})  en ejes del cuerpo (x a su izquierda, y arriba, z delante) · B.si = manda (0/1) · B.pide(l,modo,g,x,y,dedos,prisa) · B.cambia(l,T) · B.aC(p,o) un punto del mundo al cuerpo · B.dC(d,o) una dirección · B.suelta() · B.fuera()
//   B.antes(dt) se llama justo antes de colocar los brazos: ahí se mueven las cosas y se pide. B.temblor = 0…1 (frío) · B.pecho, B.rodilla y B.cabeza, como en pose-dia.js
import * as T from 'three';import {cl} from './terreno.js';import {brazos,DE} from './brazos-obra.js';import {qrot} from './cuerpo.js';
const {sin,cos}=Math,V=()=>new T.Vector3(),LR=['L','R'];export const DEDOS=DE;
export function brazosPie({s,so,po}){const c=s.c,br=brazos(c,so,po),B={si:0,temblor:0,antes:null,pecho:0,rodilla:0,cabeza:.2,t:0,L:br.B_.L,R:br.B_.R,pide:br.pide,cambia:br.cambia,base:br.base},P={L:[0,0,0],R:[0,0,0]};let puesto=false;
 const haz0=po.haz,haz=(L,cc,dt)=>{B.t+=dt;br.t=B.t;if(!B.si&&!B.L.peso&&!B.R.peso){if(puesto){puesto=false;for(const l of LR)if(so.mano?.[l])so.mano[l].q=null}haz0(L,cc,dt);return}const o=po.pide;
  if(B.si){if(!puesto){puesto=true;for(const l of LR)B[l].k=1}B.antes?.(dt)}
  if(B.si){/* puede haber soltado ahí mismo */for(const l of LR){const b=B[l],a=P[l];br.mide(b,dt);if(B.temblor>.02){const t=B.t*47+b.sg;b.w1.x+=B.temblor*.0022*sin(t);b.w1.y+=B.temblor*.0030*sin(t*1.31+1)}br.dedos(l,dt,B.temblor);a[0]=b.w1.x;a[1]=b.w1.y;a[2]=b.w1.z}o.L=P.L;o.R=P.R;o.vivo=40;o.rodilla=B.rodilla;o.cabeza=B.cabeza;o.pecho=B.pecho}
  haz0(L,cc,dt);for(const l of LR){const b=B[l];b.peso=cl(b.peso+(B.si?dt/.22:-dt/.30));br.pinta1(b,L)}};po.haz=haz;
 B.suelta=()=>{if(!B.si)return;B.si=0;Object.assign(po.pide,{L:null,R:null,rodilla:0,cabeza:0,pecho:0})};
 B.aC=(p,o=V())=>{const a=p.x-c.x,b=p.z-c.z,S=sin(c.g),K=cos(c.g);return o.set(a*K-b*S,p.y-c.ys+.008,a*S+b*K)};B.dC=(p,o=V())=>{const a=p.x,b=p.z,S=sin(c.g),K=cos(c.g);return o.set(a*K-b*S,p.y,a*S+b*K)};
 B.fuera=()=>{B.suelta();if(po.haz===haz)po.haz=haz0};return B}

/** sus ojos, de pie: salen de la cabeza de verdad (hueso 6, con su giro), van suaves y nunca se quedan detrás de su propia cara. const OJ=mirador(); OJ(c,dt,k) → V3 desde c.x,c.ys,c.z; OJ() → empieza de nuevo */
export const mirador=()=>{const q=new Float32Array(3),a=new T.Vector3(),n=new T.Vector3(),h=new T.Vector3();let r=null;return(c,dt,k=7)=>{if(!c){r=null;return null}const X=c.X;const S=Math.sin(c.g),K=Math.cos(c.g);/* arriba, lo dice el cuello; adelante, el cuerpo: así la cara, mire a donde mire, no se cruza */qrot(q,0,c.G,24,0,1,0);const f0=Math.max(0,q[0]*S+q[2]*K),d=.165+.05*f0;a.set(X[18]+q[0]*.08+S*d,X[19]+.085*Math.max(.3,q[1]),X[20]+q[2]*.08+K*d);if(!r)r=a.clone();else r.lerp(a,1-Math.exp(-dt*k));n.set(S,0,K);const f=h.copy(r).sub(a).dot(n);if(f<-.02)r.addScaledVector(n,-.02-f);const l=h.copy(r).sub(a).length();if(l>.09)r.copy(a).addScaledVector(h,.09/l);return r}};
/** hacia dónde puede mirar sin verse la nuca: v = de los ojos a lo que mira (se corrige ahí mismo), g = hacia dónde está vuelto. Ni más de 34° a un lado, ni del todo a plomo */
export const encuadra=(v,g,lado=.6,plomo=.42)=>{const h=Math.max(Math.hypot(v.x,v.z),Math.abs(Math.min(0,v.y))*plomo),d=Math.atan2(v.x,v.z)-g,a=Math.atan2(Math.sin(d),Math.cos(d)),b=g+Math.max(-lado,Math.min(lado,a));v.x=Math.sin(b)*h;v.z=Math.cos(b)*h;return v};
