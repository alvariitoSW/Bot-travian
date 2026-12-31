// La sombra de un cuerpo, con pocos triángulos: la misma malla y los mismos huesos, con una lista de triángulos más corta que solo se usa al dibujar la sombra. A la vista no cambia nada.
//   fina(malla,.03)   una vez, al crearla. Si luego se cambia de ropa (otra geometría u otra lista), la corta se rehace sola.
import * as T from 'three';
const YA=new WeakMap();
/** junta los puntos que caen en la misma casilla de «paso» metros, con el cuerpo en reposo, y tira los triángulos que se quedan en nada */
export function resume(g,paso){const P=g.attributes.position.array,I=g.index.array,M=new Map(),de=new Int32Array(P.length/3).fill(-1),o=[],ya=new Set(),B=131072;
 const r=v=>{let q=de[v];if(q>=0)return q;const k=((Math.round(P[v*3]/paso)+512)*1024+Math.round(P[v*3+1]/paso)+512)*1024+Math.round(P[v*3+2]/paso)+512;q=M.get(k);if(q===undefined)M.set(k,q=v);return de[v]=q};
 for(let i=0;i<I.length;i+=3){const a=r(I[i]),b=r(I[i+1]),c=r(I[i+2]);if(a===b||b===c||a===c)continue;const x=Math.min(a,b,c),z=Math.max(a,b,c),k=(x*B+a+b+c-x-z)*B+z;if(ya.has(k))continue;ya.add(k);o.push(a,b,c)}
 return new T.BufferAttribute(P.length/3>65535?new Uint32Array(o):new Uint16Array(o),1)}
/** la lista corta de una geometría, hecha una sola vez */
export const corta=(g,paso)=>{let s=YA.get(g.index);if(!s)YA.set(g.index,s=resume(g,paso));return s};
export function fina(x,paso=.03){let I=null;x.onBeforeShadow=(r,o,c,k,g)=>{if(!g.index?.count)return;I=g.index;g.index=corta(g,paso)};x.onAfterShadow=(r,o,c,k,g)=>{if(I){g.index=I;I=null}};return x}
