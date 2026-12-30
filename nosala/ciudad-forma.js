// Qué asoma de la ciudad y dónde la tapan la tierra y la hierba. Son las fórmulas de las piezas v2 del equipo de las islas (sitio5.js), sin pantalla: las usan el horno (la hierba de las calles) y ciudad.js (los muros).
import * as N from './isla-mas.js';import {fb,ss,lp} from './terreno.js';
const ve=f=>(x,z)=>{const a=N.VISTA.ciudad;N.VISTA.ciudad=true;const v=f(x,z);N.VISTA.ciudad=a;return v};
/** 0–1: trozos enteros que el viento ha cubierto. Las orillas, más */
export const enterrado=(x,z)=>{const d=N.CIUDAD,o=Math.min(x-d.x0,d.x1-x,z-d.z0,d.z1-z);return ss(.545,.62,fb(x*.021+11,z*.021+5,3)+.16*ss(26,0,o)+(fb(x*.16,z*.16,2)-.375)*.10)};
/** el hueco de una puerta, un cuarto de metro más ancho por lado: lo que se choca va de medio en medio metro y, justo, un hombre pasaba rozando */
const hueco=d=>!(d.i===N.TAPIADA.i&&d.j===N.TAPIADA.j)&&N.PUERTAS.some(([a,b,c,e])=>{/* las tres primeras cruzan muros a lo ancho; la cuarta, el tabique */const f=e-c<2;return d.u>a-(f?0:.25)&&d.u<b+(f?0:.25)&&d.v>c-(f?.25:0)&&d.v<e+(f?.25:0)});
const pie=(x,z)=>{const w=N.muro(x,z);if(w>=.5)return 0;const d=N.donde(x,z);if(!d||d.m!=="casa")return 0;return N.PUERTAS.some(([a,b,c,e])=>d.u>a&&d.u<b&&d.v>c&&d.v<e)?0:.26+.2*fb(x*.4,z*.4,2)},
 esq=(x,z,h)=>{const d=N.donde(x,z);if(!d||d.m!=='casa')return h;const r=Math.sin(d.i*12.9+d.j*78.2)*43758.5,q=r-Math.floor(r);if(q>.36)return h;const u=q<.09||q>.27?1:19,v=q<.18?1:15,l=Math.hypot(d.u-u,d.v-v);if(h<=0)return h;/* la esquina aguanta más, pero rota: a escalones, y sin acabar en rampa */const k=2.05*ss(6.5,1.2,l+(fb(x*.9,z*.9,2)-.375)*7);return Math.max(h,Math.floor(k/.42+fb(x*1.7,z*1.7,2)*1.2)*.42)};
/** metros de muro que asoman; para dibujar y para chocar */
const sorteo=d=>{const r=Math.sin(d.i*41.7+d.j*17.3+2.6)*24634.6;return r-Math.floor(r)};
/** cómo está cada casa: 2, casi entera (una de cada diez: el patio se ve cerrado) · 1, a medias · 0, en los cimientos. Sin esto, la ciudad es una cuadrícula igual por todas partes */
export const estado=d=>{const q=sorteo(d);return q<.11?2:q<.45?0:1};
export const sobre=ve((x,z)=>{const d=N.donde(x,z);if(!d||d.m!=='casa')return esq(x,z,Math.max(N.ruina(x,z),pie(x,z)));if(hueco(d))return 0;const s=estado(d),en=enterrado(x,z);let h=esq(x,z,Math.max(N.ruina(x,z),pie(x,z)));
 if(s===2&&pie(x,z)>0){/* 2,9 m, mellados; el fondo aguanta más que la fachada */const n=fb(x*.15+5,z*.15+2,2)+(fb(x*.55,z*.55,1)-.25)*.22;return n>.56?.63:n>.47?1.26:n>.38?1.89:n>.27?2.31:2.73}
 if(s===0)h=Math.min(h*.45,.75);return Math.max(0,h-3.2*en)});
/** la torre: cuatro lados rotos en diagonal, a escalones; de 13 m en una esquina a 4 en la contraria */
export const torre=(x,z)=>{const T=N.TORRE,u=((x-T.x)*.8-(z-T.z)*.6)/T.r;return Math.round((13.2-9*ss(-.55,1.25,u+(fb(x*.45,z*.45,2)-.375)*1.3))/.62)*.62};
/** la hierba con la ciudad a la vista: calles de ancho desigual, cortadas y llenas a trozos */
export const mata=ve((x,z)=>{const en=enterrado(x,z),wx=(fb(x*.21+3,z*.21,3)-.44)*6,wz=(fb(x*.21+40,z*.21+9,3)-.44)*6,dd=N.donde(x,z);let g=dd?N.pasto(x+wx,z+wz):N.pasto(x,z);if(dd){if(g>.5)g=Math.min(g,1.25*ss(.24,.40,fb(x*.075+8,z*.075,3))-.28);g=lp(g,-.12+.95*ss(.52,.64,fb(x*.045+2,z*.045+7,3)),en);if(sobre(x,z)>.3)g=Math.min(g,-.6)}if(g>-.3&&g<.1&&dd&&(dd.m==='casa'||dd.m==='plaza'))g=Math.min(.3,-.62+1.9*ss(.34,.62,fb(x*.22+4,z*.22,3))*ss(1.4,.6,g));return g});
