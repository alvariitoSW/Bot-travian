// Un montón de caras con las pieles de pieles.js (aU, aM, color), para lo grande que no hace piezas.js: el pino que trajo el mar y lo que se arranca del casco.
//   const q=bulto(); q.capa(CAPA.madera); q.red(w,h,(u,v,i,j)=>[p,uv,color,m]); q.tapa(centro,[…]); const g=q.geo(); luego se puede mover y pedir q.normales(g,v0,v1,i0,i1)
// p, color y normales, en metros y del mundo o locales, como quiera quien lo use. Los vértices repetidos en el mismo sitio y grupo comparten normal; entre grupos hay canto.
import * as T from 'three';
export const NADA=[0,0,0];
export function bulto(){const P=[],U=[],C=[],A=[],G=[],I=[];let k=0,g=0,W=null;const q={P,U,C,A,G,I,capa(n){k=n;g++;return q},canto(){g++;return q},get n(){return P.length/3},
 v(p,u,c,m=NADA,ca=k){P.push(p[0],p[1],p[2]);U.push(u[0],u[1],u[2]??2);C.push(c[0],c[1],c[2]);A.push(ca,m[0],m[1],m[2]);G.push(g);return P.length/3-1},
 /** una red de (w+1)×(h+1). f(u,v,i,j) → [p, uv, color, m, capa]. deja(i,j) falso: esa casilla no se dibuja */
 red(w,h,f,deja=null){const b=q.n;for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)q.v(...f(i/w,j/h,i,j));for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(deja&&!deja(i,j))continue;const a=b+j*(w+1)+i,d=a+w+1;I.push(a,a+1,d,a+1,d+1,d)}return b},
 /** un tapón: abanico de c a los n puntos f(j) → [p,uv,color,m]. sg = hacia dónde mira */
 tapa(c,n,f,sg=1){q.canto();const a=q.v(...c),b=q.n;for(let j=0;j<=n;j++)q.v(...f(j));for(let j=0;j<n;j++)sg>0?I.push(a,b+j,b+j+1):I.push(a,b+j+1,b+j);return a},
 geo(){const o=new T.BufferGeometry(),n=q.n,pon=(k,a,m)=>o.setAttribute(k,new T.BufferAttribute(new Float32Array(a),m));pon('position',P,3);pon('normal',P,3);pon('color',C,3);pon('aU',U,3);pon('aM',A,4);o.setIndex(new T.BufferAttribute(new Uint16Array(I),1));
  // quién comparte sitio con quién: se mira una vez, y vale aunque luego se muevan
  const K=new Map();W=new Int32Array(n);for(let i=0;i<n;i++){const c=G[i]+'|'+Math.round(P[i*3]*4e3)+'|'+Math.round(P[i*3+1]*4e3)+'|'+Math.round(P[i*3+2]*4e3);let s=K.get(c);if(s===undefined)K.set(c,s=i);W[i]=s}
  q.normales(o,0,n,0,I.length);o.computeBoundingSphere();return o},
 normales(o,v0,v1,i0,i1){const p=o.attributes.position.array,N=o.attributes.normal.array,X=o.index.array,S=new Float64Array((v1-v0)*3);for(let t=i0;t<i1;t+=3){const a=X[t]*3,b=X[t+1]*3,c=X[t+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(let e=0;e<3;e++){const s=(W[X[t+e]]-v0)*3;S[s]+=x;S[s+1]+=y;S[s+2]+=z}}
  for(let i=v0;i<v1;i++){const s=(W[i]-v0)*3,l=Math.hypot(S[s],S[s+1],S[s+2])||1;N[i*3]=S[s]/l;N[i*3+1]=S[s+1]/l;N[i*3+2]=S[s+2]/l}o.attributes.normal.needsUpdate=true}};return q}
