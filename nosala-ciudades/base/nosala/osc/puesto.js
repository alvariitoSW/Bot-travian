// Dónde va cada pieza nueva. ang: giro sobre Y. Solo números.
import {crudo} from '../nosala-isla.js';import * as C from '../coloso.js';import {SOMBRAS as SP_} from './pob/planta.js';const SP=typeof location!=='undefined'&&new URLSearchParams(location.search).get('idea')?[]:SP_;
export const PUERTA={x:410,z:30,ang:.504204},ROTA={x:414.7,z:27.4,ang:.504204};
export const CALZADA=[[438,129],[424,60],[417,37],[412.4,28.7],[404,14],[390,2],[374,-6]];
/** local → mundo de una pieza de pie: x' = x + X·cos + Z·sen, z' = z − X·sen + Z·cos */
export const pie=(o,g=o.g)=>{const c=Math.cos(g),s=Math.sin(g),y=o.y??crudo(o.x,o.z);const k=o.e||1;return{p:([a,b,d])=>(a*=k,b*=k,d*=k,[o.x+a*c+d*s,y+b,o.z-a*s+d*c]),n:([a,b,d])=>[a*c+d*s,b,-a*s+d*c]}};
export const GIGANTE={p:p=>C.aMundo(p),n:n=>C.gira(n)};
const yC=crudo(C.CABEZA.x,C.CABEZA.z)-C.CABEZA.hunde+6.4;export const TESTA={p:p=>C.aMundo(C.cabezaMundo(p),{...C.CABEZA,y:yC}),n:n=>C.gira(C.cabezaMundo(n),C.CABEZA)};
export const SOMBRAS=[[PUERTA.x,PUERTA.z,PUERTA.ang,1.4,.9,7.6],[ROTA.x,ROTA.z,ROTA.ang,1.3,.9,3.6],...SP];

/** la misma colocación, con la pieza volcada v radianes hacia +z antes de girarla */
export const vuelca=(q,v)=>{const c=Math.cos(v),s=Math.sin(v),g=([x,y,z])=>[x,y*c-z*s,y*s+z*c];return{p:p=>q.p(g(p)),n:n=>q.n(g(n))}};
