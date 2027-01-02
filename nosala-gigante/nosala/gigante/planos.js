// LAS TOMAS del primer gigante: dónde se pone la cámara cuando el juego enseña algo. Solo números.
//   c: cámara · m: a dónde mira · f: ángulo · entra, dura, sale: segundos · a, at: a dónde acaba mirando y entre qué segundos · y: altura mínima sobre el suelo · zona [x,y,z,r]: vale mientras se esté ahí · en: donde salta, una vez · firme: no la quita tocar la vista
import {DESVIOS} from './ruta.js';
export const PLANO={
 alza:{c:[100,2.2,239],m:[127,25.5,281],f:64,entra:1.3,dura:5.2,sale:1.6,y:1.3},
 mar:{c:[126.5,13,260.5],m:[131,3,269.8],f:52,entra:.8,dura:3.6,sale:1.1},
 cara:{en:[147.9,42.087,277.77,1.5],c:[149.5,44,281],m:[142,46,270],f:55,entra:1.1,dura:3.6,sale:1.2},
 balcon:{zona:[147.5,42.087,269.0,3.2],c:[152,44,276],m:[143.5,45.8,269.2],f:58,entra:.95,dura:99,sale:.9,mira:[144.48,271.09]},
 ojo:{c:[125.6,47.3,266.6],m:[2,27,230],f:42,/** dónde se asoma él */pies:[118.5,266.5]},
 cae:{c:[134,14,257.8],m:[144.6,25,254.6],a:[144.6,6,255.4],at:[.7,2.8],f:58,entra:.7,dura:6,sale:1.3,firme:1},
 fin:{c:[104,2.2,239],m:[133,24,277],f:64,entra:2.2,dura:1e9,sale:1,y:1.3,firme:1}};
/** las dos casas donde se entra: centro y radio de lo que se abre, y por dónde se anda dentro */
export const CASAS=DESVIOS.filter(d=>/^la casa/.test(d.n)).map(d=>{const[a,b,c]=d.L;return{n:d.n,c:[b[0],b[1]+1.4,b[2]],r:5,a:[(a[0]+b[0]*1.6)/2.6,(a[2]+b[2]*1.6)/2.6],b:[c[0],c[2]],y:b[1]}});
export const enCasa=(x,y,z)=>CASAS.find(q=>{if(Math.abs(y-q.y)>1)return false;const ux=q.b[0]-q.a[0],uz=q.b[1]-q.a[1],t=Math.max(0,Math.min(1.25,((x-q.a[0])*ux+(z-q.a[1])*uz)/(ux*ux+uz*uz)));return Math.hypot(q.a[0]+ux*t-x,q.a[1]+uz*t-z)<1.75})||null;
/** en estas escalas la vista va por este lado: el del mar, sin un poste delante */
export const LADO={pie:-1,muslo:-1};
