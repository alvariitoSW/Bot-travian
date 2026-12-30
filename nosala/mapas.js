// Las alturas y los mapas de la loma y de la cala, ya hechos (datos/loma.bin y datos/cala.bin). Aquí están las cuentas de las que salen (las usan el horno y la prueba) y quien los lee. Solo números: corre también en Node.
import {ss,fb} from './terreno.js';
/** cada cuánto va la altura (m), y la del fondo lejano; más hondo que HONDO, todo es igual de oscuro */
export const PASO=.0025,PASO_F=.1,HONDO=-14,FN=384;
const X=(S,i)=>S.QX+(i+.5)*S.RES,Z=(S,j)=>S.QZ+(j+.5)*S.RES;
/** altura de una casilla, con el camino ya hundido */
export const crudoA=(S,i,j)=>{const x=X(S,i),z=Z(S,j),c=S.camino(x,z);return S.crudo(x,z)-(c<2.4?.13*ss(1.5,.4,c):0)};
/** hierba (de −2 a 1) y cuánto hay de camino (de 0 a 1) */
export const hierbaC=(S,i,j)=>{const x=X(S,i),z=Z(S,j);return[S.mata(x,z),ss(1.95,.7,S.camino(x,z)+(fb(x*.5,z*.5,3)-.45)*1.5)]};
/** el fondo, de lejos */
export const crudoF=(S,i,j)=>{const[x,z,l]=S.lejos;return S.crudo(x+(i+.5)*l/FN,z+(j+.5)*l/FN)};
/** lee(nombre) → {A: alturas, G: hierba, C: camino, F: fondo lejano}. `cede` parte el trabajo en raciones */
export async function mapas(lee,nombre,cede){const es=p=>cede?.a?cede.a(p):p,/* mientras se espera al disco, el juego sigue con lo suyo */b=new Uint8Array(await es(lee(nombre+'.bin'))),L=new DataView(b.buffer,b.byteOffset).getUint32(0,true),ind=JSON.parse(new TextDecoder().decode(b.subarray(4,4+L))),
 d=new Uint8Array(await es(new Response(new Blob([b.subarray(4+L)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())),h={};let p=0;for(const k in ind.capas){h[k]=d.subarray(p,p+=ind.capas[k])}
 const alto=async(lo,hi,n,q)=>{const K=new Int32Array(n*n),A=new Float32Array(n*n);for(let j=0;j<n;j++){if(!(j&15)&&cede?.ya())await cede();for(let i=0,k=j*n;i<n;i++,k++){const v=lo[k]|hi[k]<<8,r=v&1?-(v+1>>1):v>>1;K[k]=r+(i&&j?K[k-1]+K[k-n]-K[k-n-1]:(i?K[k-1]:0)+(j?K[k-n]:0));A[k]=K[k]*q}}return A};
 const hoja=async(o,f)=>{const n=ind.n,B=new Uint8Array(n*n),A=new Float32Array(n*n);for(let j=0;j<n;j++){if(!(j&15)&&cede?.ya())await cede();for(let i=0,k=j*n;i<n;i++,k++)A[k]=f(B[k]=o[k]+(j?B[k-n]:i?B[k-1]:0)&255)}return A};
 return{A:await alto(h.al,h.ah,ind.n,PASO),G:await hoja(h.g,v=>v/80-2),C:await hoja(h.c,v=>v/250),F:await alto(h.fl,h.fh,ind.f,PASO_F)}}
