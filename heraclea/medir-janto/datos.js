// Lee lo horneado (datos/mundo.bin + datos/indice.json) y lo convierte en geometrías y movimientos.
import * as T from 'three';
/** guarda lo ya leído: con un solo motor, cada archivo se pide y se descomprime una vez en toda la partida. El sonido no, que ya lo guarda su mesa */
/** si un archivo no llega, se vuelve a pedir: a los 0,4, 1,2 y 3,6 s. Un corte de un momento no tira la partida */
export const insiste=(lee,ms=400,veces=3)=>async f=>{for(let i=0;;i++)try{return await lee(f)}catch(x){if(i>=veces)throw x;await new Promise(r=>setTimeout(r,ms*3**i))}};
export const despensa=lee=>{const H=new Map();return async f=>{if(/\.(mp3|m4a|ogg|wav)$/.test(f))return lee(f);let p=H.get(f);if(!p){H.set(f,p=lee(f));p.catch(()=>H.delete(f))}return(await p).slice(0)}};
const YA=new WeakMap();
/** la isla y el soldado, o un monstruo por su nombre: mismo formato. La segunda vez que se pide, ya está */
export function abre(lee,nombre){let m=YA.get(lee);if(!m)YA.set(lee,m=new Map());let p=m.get(nombre);if(!p){m.set(nombre,p=abre_(lee,nombre));p.catch(()=>m.delete(nombre))}return p}
async function abre_(lee,nombre){const ind=JSON.parse(new TextDecoder().decode(await lee(nombre?nombre+'.json':'indice.json'))),bin=await lee(nombre?nombre+'.bin':'mundo.bin'),h2=T.DataUtils.fromHalfFloat;
 const geo=k=>{const g=ind.g[k],n=g.n,G=new T.BufferGeometry(),P=new Uint16Array(bin,g.p,n*4),p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)p[i*3+c]=P[i*4+c]*g.e[c]+g.mi[c];G.setAttribute('position',new T.BufferAttribute(p,3));
  G.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,g.nn,n*4),4,true));if(g.u!==undefined){const U=new Uint16Array(bin,g.u,n*2);G.setAttribute('uv',new T.BufferAttribute(Float32Array.from(U,x=>x*g.us+g.u0),2))}
  if(g.c!==undefined){const C=new Uint8Array(bin,g.c,n*4),c=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)c[i*3+k]=(C[i*4+k]/255)**2*g.cm;G.setAttribute('color',new T.BufferAttribute(c,3))}
  if(g.q!==undefined)G.setAttribute('aQ',new T.BufferAttribute(new Uint8Array(bin,g.q,n*4),4,true));
  if(g.si!==undefined){G.setAttribute('aI',new T.BufferAttribute(new Uint8Array(bin,g.si,n*4),4));G.setAttribute('aW',new T.BufferAttribute(new Uint8Array(bin,g.sw,n*4),4,true))}
  G.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(bin,g.i,g.t*3):new Uint32Array(bin,g.i,g.t*3),1));return G};
 const nh=ind.huesos.length,clips={};let filas=0;for(const[k,a]of Object.entries(ind.a)){/* los que se mueven en vivo (cuatro.js) no traen posturas, sino números */if(a.k===undefined){const c=clips[k]={n:a.n,fps:a.fps,v:a.v,fila:0,dur:a.n/a.fps};if(a.par!==undefined)c.par=Float32Array.from(new Uint16Array(bin,a.par,a.n*ind.par.campos.length),h2);continue}const M=new Float32Array(a.n*nh*12),s=new Uint16Array(bin,a.k,M.length);for(let i=0;i<M.length;i++)M[i]=h2(s[i]);const c=clips[k]={n:a.n,fps:a.fps,v:a.v,M,fila:filas,dur:a.n/a.fps,perfil:a.perfil};filas+=a.n;
  if(a.capa){const nv=ind.CW*ind.FR,q=new Uint16Array(bin,a.capa.p,a.capa.n*nv*3),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=q[i]*a.capa.e[i%3]+a.capa.mi[i%3];c.capa={n:a.capa.n,P,C:new Uint8Array(bin,a.capa.c,a.capa.n*nv)}}}
 // todos los movimientos en una textura: tres casillas por hueso, una fila por cuadro
 filas=Math.max(1,filas);const A=new Float32Array(nh*3*filas*4);for(const c of Object.values(clips))if(c.M)A.set(c.M,c.fila*nh*12);const tMov=new T.DataTexture(A,nh*3,filas,T.RGBAFormat,T.FloatType);tMov.needsUpdate=true;
 return{ind,geo,nh,clips,tMov,hueso:n=>ind.huesos.indexOf(n)}}
