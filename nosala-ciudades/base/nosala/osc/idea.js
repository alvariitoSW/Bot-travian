// Una idea de poblado puesta en la isla: ?idea=nombre → osc/ideas/nombre/planta.js. Ver osc/ideas/LEEME.md
const ID=typeof location!=='undefined'?new URLSearchParams(location.search).get('idea'):null;
export const IDEA=ID?await import('./ideas/'+ID+'/planta.js?'+Date.now()):null;
// alto de la obra en cada casilla de 0,5 m: con eso da sombra en el suelo (sin huecos: para que la luz cruce un ojo, IDEA.luz)
export let techo=null;
if(IDEA){const {lee}=await import('./lee.js'),{pie}=await import('./puesto.js'),M=new Map(),K=2;
 for(const o of IDEA.PLANTA){if(o.sinSombra)continue;let d;try{d=await lee(o.n)}catch{continue}const q=pie(o),n=d.P.length/3,W=new Float32Array(n*3);for(let i=0;i<n;i++)W.set(q.p([d.P[i*3],d.P[i*3+1],d.P[i*3+2]]),i*3);
  for(let t=0;t<d.I.length;t+=3){const[a,b,c]=[d.I[t]*3,d.I[t+1]*3,d.I[t+2]*3],ax=W[a],az=W[a+2],bx=W[b],bz=W[b+2],cx=W[c],cz=W[c+2],D=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(D)<1e-9)continue;
   for(let i=Math.floor(Math.min(ax,bx,cx)*K);i<=Math.ceil(Math.max(ax,bx,cx)*K);i++)for(let j=Math.floor(Math.min(az,bz,cz)*K);j<=Math.ceil(Math.max(az,bz,cz)*K);j++){const x=i/K,z=j/K,u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/D,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/D;if(u<-.05||v<-.05||u+v>1.05)continue;const y=u*W[a+1]+v*W[b+1]+(1-u-v)*W[c+1],k=i*8192+j;if(!(M.get(k)>=y))M.set(k,y)}}}
 techo=(x,z)=>M.get(Math.round(x*K)*8192+Math.round(z*K))??-99}
