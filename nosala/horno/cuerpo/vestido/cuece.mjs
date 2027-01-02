// Ejecutar desde la raíz. Los rizos entran por la entrada estándar.
import {readFileSync, writeFileSync} from 'node:fs';
import {MeshoptSimplifier as corte} from 'three/addons/libs/meshopt_simplifier.module.js';
import {abre} from '../../../datos.js';
import * as T from 'three';

const lee=async nombre=>Uint8Array.from(readFileSync('nosala/datos/'+nombre)).buffer;
const D=await abre(lee,'ropa'), ropa=D.geo('ropa'), pelo=JSON.parse(readFileSync(0,'utf8'));
await corte.ready;

// Conservar el ribete y el cinturón como superficies independientes.
// Compartir los vértices que se habían duplicado para pintar las costuras.
function tunica(ligera){
 const a=ropa.attributes, p=a.position.array, ids=[], caras=[], grupos=[];
 for(const [j,[nombre,inicio,n]] of D.ind.grupos.slice(0,4).entries()){
  const mapa=new Map(), tri=ropa.index.array.slice(inicio,inicio+n);
  for(let k=0;k<n;k++){
   const i=tri[k], clave=p.slice(i*3,i*3+3).join(',');
   if(!mapa.has(clave))mapa.set(clave,i);
   tri[k]=mapa.get(clave);
  }
  const meta=(ligera?[2330,1080,290,300]:[4710,2040,590,600])[j];
  const [I]=corte.simplify(tri,p,3,meta*3,1);
  grupos.push([nombre,caras.length,I.length]);
  const nuevos=new Map();
  for(const i of I){
   if(!nuevos.has(i)){nuevos.set(i,ids.length); ids.push(i)}
   caras.push(nuevos.get(i));
  }
 }
 const A={}, lados=ligera?12:16, filas=6;
 const inicio=grupos[1][1]+grupos[1][2];
 const patron=D.ind.grupos[1], primero=ropa.index.array[patron[1]];
 for(const [k,v] of Object.entries(a)){
  const m=v.itemSize, b=new v.array.constructor((ids.length+2*lados*filas)*m);
  ids.forEach((id,i)=>b.set(v.array.subarray(id*m,id*m+m),i*m));
  A[k]=b;
 }
 // Más amplitud en el bajo. Los pliegues nacen en la cintura, con ritmos distintos.
 for(let i=0;i<ids.length;i++){
  const q=A.position,x=q[i*3]-.02,y=q[i*3+1],z=q[i*3+2]+.02;
  const u=Math.max(0,Math.min(1,(1.034-y)/.345)),t=Math.atan2(z,x);
  const pliegue=Math.sin(15*t+.9*u+.46*Math.sin(7*t))+.42*Math.sin(23*t-u);
  const dr=u*(.015+.006*pliegue);
  q[i*3]+=dr*Math.cos(t);q[i*3+2]+=dr*Math.sin(t);
  // El pantalón llega más abajo por la parte delantera del muslo.
  if(ids[i]>=primero && ids[i]<primero+16*96){
   // El patrón del horno tiene 15 aros y una vuelta de dobladillo.
   const fila=Math.floor((ids[i]-primero)/96), h=Math.min(14,fila)/14;
   q[i*3+1]=1.062-.439*h+h*h*(.009*Math.cos(5*t)+.004*pliegue)+(fila===15?.006:0);
  }
  q[i*3+2]+=u*(.024+.027*Math.sin(t));
  if(y<.94){
   // Repartir la tela entre los dos muslos solo en el puente central.
   const l=Math.min(1,Math.max(0,.5+x/.128)),f=Math.min(1,(.94-y)/.175);
   const w=new Map([[3,l*f],[9,(1-l)*f]]);
   for(let k=0;k<4;k++){
    const j=A.aI[4*i+k];
    w.set(j,(w.get(j)||0)+(1-f)*A.aW[4*i+k]/255);
   }
   const L=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),total=L.reduce((s,e)=>s+e[1],0);
   let resto=255;
   for(let k=3;k>=0;k--){
    const peso=k?Math.round((L[k]?.[1]||0)*255/total):resto;
    A.aI[i*4+k]=L[k]?.[0]||0;A.aW[i*4+k]=peso;resto-=peso;
   }
  }
  for(let c=0;c<3;c++)A.color[i*3+c]*=1+u*.12*pliegue;
 }
 // Forro oscuro bajo los pliegues. Dos paños solapados, uno por muslo.
 // No recortar el cuerpo ni sustituir la textura del pantalón.
 const F=[];
 for(let lado=0;lado<2;lado++){
  const base=ids.length+lado*lados*filas, signo=lado?-1:1;
  for(let f=0;f<filas;f++)for(let j=0;j<lados;j++){
   const u=f/(filas-1),t=2*Math.PI*j/lados, c=Math.cos(t),s=Math.sin(t);
   const i=base+f*lados+j,b=lado?8:2,ancho=.102+.014*u+.003*Math.cos(5*t);
   A.position.set([.022+signo*(.072+.024*u)+ancho*c,.95-.315*u,.036+(.144-.017*u)*s],3*i);
   A.normal.set([Math.round(127*c),0,Math.round(127*s),0],4*i);
   A.color.set([.071,.011,.009],3*i);
   A.uv.set([j/lados,u],2*i);
   A.aI.set([13,b,b+1,0],4*i);
   const centro=Math.round(255*Math.max(0,.76-1.96*u)),fin=Math.round(255*Math.max(0,1.3*u-.39));
   A.aW.set([centro,255-centro-fin,fin,0],4*i);
   if(f){
    const k=base+f*lados+(j+1)%lados;
    F.push(i-lados,k-lados,i,k-lados,k,i);
   }
  }
 }
 caras.splice(inicio,0,...F);grupos[1][2]+=F.length;
 for(const g of grupos.slice(2))g[1]+=F.length;
 return empaqueta(A,caras,grupos);
}

function rizos({P,C,I}){
 const g=new T.BufferGeometry(), huesos=new Uint8Array(P.length*4), pesos=huesos.slice();
 g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setIndex(I);g.computeVertexNormals();
 const normal=new Int8Array(P.length*4);
 for(let i=0;i<P.length;i++){
  huesos[i*4]=D.hueso('head');pesos[i*4]=255;
  for(let c=0;c<3;c++)normal[i*4+c]=Math.round(g.attributes.normal.array[i*3+c]*127);
 }
 return empaqueta({position:g.attributes.position.array,normal,color:C.flat(),aI:huesos,aW:pesos},I,[['pelo',0,I.length]]);
}

// Dos índices de datos.js en una cabecera JSON y un solo bloque de datos alineados.
let partes, offset;
function empaqueta(a,I,grupos){
 const {position:p}=a,n=p.length/3,g={n,t:I.length/3,mi:[],e:[],cm:.36};
 function pon(k,v){
  g[k]=offset;
  const b=Buffer.from(v.buffer,v.byteOffset,v.byteLength);
  partes.push(b);offset+=b.length;
 }
 const P=new Uint16Array(n*4),C=new Uint8Array(n*4);
 for(let c=0;c<3;c++){
  const v=p.filter((_,i)=>i%3===c);
  g.mi[c]=Math.min(...v);g.e[c]=(Math.max(...v)-g.mi[c])/65535;
  v.forEach((x,i)=>{
   P[i*4+c]=Math.round((x-g.mi[c])/g.e[c]);
   C[i*4+c]=Math.min(255,Math.round(255*Math.sqrt(a.color[i*3+c]/g.cm)));
  });
 }
 pon('p',P);pon('nn',a.normal);pon('c',C);
 if(a.uv){
  g.u0=Math.min(...a.uv);g.us=(Math.max(...a.uv)-g.u0)/65535;
  pon('u',Uint16Array.from(a.uv,x=>Math.round((x-g.u0)/g.us)));pon('q',a.aQ);
 }
 pon('si',a.aI);pon('sw',a.aW);pon('i',Uint16Array.from(I));
 return {a:{},huesos:D.ind.huesos,g:{ropa:g},grupos};
}
for(const nombre of ['pelo','tunica']){
 partes=[];offset=0;
 const niveles=nombre==='pelo'?pelo.map(rizos):[tunica(false),tunica(true)];
 const j=Buffer.from(JSON.stringify(niveles)), h=Buffer.alloc(4);h.writeUInt32LE(j.length);
 const b=Buffer.concat([h,j,...partes]);
 console.log(nombre,b.length,niveles.map(x=>x.g.ropa.t));
 writeFileSync('nosala/lab/datos/nuevo-'+nombre+'.bin',b);
}
