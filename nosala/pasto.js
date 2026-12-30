// El pasto alto: dónde está, cuánto mide y cuánto tapa. Manchas puestas a mano, de un metro a uno cuarenta: agachado, medio tapado; tumbado, tapado del todo.
// Solo números: corre también en Node. Vale para cualquier sitio: prado(lista) devuelve pasto(x,z), alto(x,z) y tapa(x,z,postura); la lista es de quien lo use.
//   mancha = [x, z, medio largo, medio ancho, giro, alto en metros]
import {cl,ss,fb,alt} from './terreno.js';
const {hypot,sin,cos,max,min}=Math;
/** la loma: ocho manchas a los dos lados del camino. De una a otra, nunca más de catorce metros; las dos últimas miran al arco, y ninguna está entre el corro y el árbol */
export const LOMA_P=[[3.4,-5.4,3.6,2.3,.5,1.20],[-13.2,-11.4,3.3,2.2,1.1,1.25],[-5.2,-21.6,3.9,2.4,-.5,1.30],[-9.4,-29.6,3.2,2.2,.9,1.25],[-6.6,-36.4,3.6,2.4,1.3,1.35],[1.4,-47.6,3.8,2.3,.35,1.20],[-1.6,-60.6,3.0,2.1,-.5,1.15],[18.6,20.5,3.4,2.3,.6,1.25]];
/** la cala: al pie de la rampa, una a cada lado, y otra más arriba */
export const CALA_P=[[-15.2,-27.6,3.0,1.8,.35,1.15],[1.2,-28.4,3.3,1.9,-.35,1.20]];
/** a qué altura llega cada postura */
export const TALLA={pie:1.74,agach:1.16,tumba:.44};
export function prado(L){
 /** de 0 (fuera) a 1 (dentro). El borde no es una elipse: se deshace en lenguas */
 const cual=(x,z)=>{let b=null,m=0;for(const q of L){const dx=x-q[0],dz=z-q[1];if(max(dx,-dx)>q[2]+1.5||max(dz,-dz)>q[2]+1.5)continue;const c=cos(q[4]),s=sin(q[4]),u=(dx*c+dz*s)/q[2],v=(dz*c-dx*s)/q[3],k=ss(1.10,.84,hypot(u,v)+(fb(x*.8+q[0],z*.8,2)-.37)*.55);if(k>m){m=k;b=q}}return[m,b]};
 const pasto=(x,z)=>cual(x,z)[0],alto=(x,z)=>{const[k,q]=cual(x,z);return q?q[5]*(.70+.30*k):0};
 /** metros hasta la mancha más cercana, más o menos (negativo, dentro) */
 const lejos=(x,z)=>{let m=1e9;for(const q of L)m=min(m,hypot(x-q[0],z-q[1])-(q[2]+q[3])/2);return m};
 /** cuánto tapa de la vista, 0…1: postura 'pie', 'agach' o 'tumba'. Para quien sí ve; el cíclope no lo usa */
 const tapa=(x,z,postura='pie')=>{const[k,q]=cual(x,z);if(!q||k<=0)return 0;const f=min(1,q[5]*(.70+.30*k)*.94/(TALLA[postura]??1.74));return cl(ss(.05,.75,k)*(postura==='tumba'?1:f**1.6))};
 return{manchas:L,pasto,alto,tapa,lejos,cual}}

/** el pasto entero suena cuando le entra la racha: paso(dt,x,z,r) con r de 0 a 1. Es el aviso de que ahora no se te oye */
export function rumor(so,P){let w=0;return(dt,x,z,r)=>{if((w-=dt)>0||!so||!P||r<.42)return 0;const k=ss(3.5,0,P.lejos(x,z));if(k<.05)return 0;w=.26+.3*Math.random();const a=Math.random()*6.28,d=1+2.4*Math.random(),v=k*(.22+.62*ss(.42,1,r));so.pon('p_alta',{x:x+cos(a)*d,y:alt(x,z)+.5,z:z+sin(a)*d,vol:v,tono:.78+.24*Math.random()});return v}}
