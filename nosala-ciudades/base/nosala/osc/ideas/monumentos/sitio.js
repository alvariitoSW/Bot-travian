// Dónde va cada monumento y cómo se talla el suelo a su alrededor. Solo números.
import * as P from './plano.js';import * as IF from '../indio/forma.js';import * as IC from '../indio/campo.js';import * as GR from '../griego/forma.js';import * as FA from './fam.js';import * as C from '../ciudad_c/forma.js';
const {hypot:H,max,min,abs,cos,sin,PI}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
/** g: giro como en PLANTA (x' = x+X·cos g+Z·sen g; z' = z−X·sen g+Z·cos g). y: alto de su pie */
export const SITIO={
 columna:{x:496,z:135,y:20.5,g:Math.atan2(.443,.896),pie:[7.4,7.4],cae:6.5,ciudad:'monte'}, // +x local: la esfinge mira al mausoleo; de costado al ocaso y a la peña
 torana:{x:1334.28,z:277.74,y:20.2,g:Math.atan2(.789,-.615)-PI/2+PI,ciudad:'hoja'} /* a caballo del canal, 26 m aguas abajo del Ojo: el Ojo se ve por dentro de la puerta */,
 mausoleo:{x:1300.8,z:-262.6,y:9.4,g:-50*PI/180,pie:[19,16],ciudad:'familias'}};
export const aMundo=(k,[X,Y,Z])=>{const s=SITIO[k],c=cos(s.g),q=sin(s.g);return[s.x+X*c+Z*q,s.y+Y,s.z-X*q+Z*c]};
export const aLocal=(k,x,z)=>{const s=SITIO[k],a=x-s.x,b=z-s.z,c=cos(s.g),q=sin(s.g);return[a*c-b*q,a*q+b*c]};
const ciudad=(k,x,z,y)=>{if(k==='monte')return GR.suelo(x,z,y);const[a,b]=P.local(k,x,z);if(k==='hoja'){const[u,v]=IF.uv(a,b),d=min(IF.fuera(u,v),IF.dep(u,v)-9),en=a>395&&a<775&&b>-30&&b<325,o=en&&IC.tabla(a,b)?0:ss(6,30,d);if(o>=1)return y;return lp(IC.suelo(a,b,IF.suelo(a,b,P.crudo(a,b))),y,o)}const d=C.dPol(a,b,C.CONTORNO);return d>28?y:lp(FA.suelo(a,b),y,ss(0,28,d))};
const cerca=(s,x,z)=>H(x-s.x,z-s.z)<(s.ciudad==='familias'?330:290);
/** el suelo con las tres ciudades y con los pies de los monumentos */
export const talla=(x,z,y)=>{let h=y;for(const k in SITIO){const s=SITIO[k];if(cerca(s,x,z))h=ciudad(s.ciudad,x,z,h)}for(const k in SITIO){const s=SITIO[k];if(H(x-s.x,z-s.z)>60)continue;const[X,Z]=aLocal(k,x,z);if(s.pie){const e=max(abs(X)-s.pie[0],abs(Z)-s.pie[1]);h=lp(s.y,h,ss(.8,s.cae||12,e))}if(extra[k])h=extra[k](X,Z,h,x,z)}return h};
export const CTX=k=>[];const extra={};export const EXTRA=extra;
// los dos pies de la puerta, cada uno en su orilla; el agua del canal pasa por medio sin tocarla
extra.torana=(X,Z,h,x,z)=>{const e=min(max(abs(X-6.2)-3.3,abs(Z)-3.3),max(abs(X+6.2)-3.3,abs(Z)-3.3)),[a,b]=P.local('hoja',x,z),w=IF.agua(a,b);if(w<.6||e>5)return h;return lp(h,lp(SITIO.torana.y,h,ss(.3,4,e)),ss(.6,1.4,w))};
extra.mausoleo=(X,Z,h)=>X>12&&Z>-8?max(h,SITIO.mausoleo.y+(()=>{const d=H(max(0,abs(X-18.4)-1.2),max(0,abs(Z-9.5)-3.2));return 6.02-.50*max(0,d-.4)+(d>.6?.35*(Math.sin(X*1.7+Z)*Math.sin(Z*1.3)*.5):0)})()):h;

// la rampa de los albañiles arranca de un llano, no de un escalón del monte
extra.columna=(X,Z,h)=>{const e=max(abs(X+12)-7.5,abs(Z)-1.5);return e>4?h:lp(SITIO.columna.y-.05,h,ss(0,4,e))};
