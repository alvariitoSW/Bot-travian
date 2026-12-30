// Saca de gestos.json/bin (17 gestos de cuerpo entero, Mesh2Motion, CC0) solo los que usa el juego y los deja en datos/faena.json + faena.bin.
//   node nosala/horno/faena/recorta.mjs <carpeta de gestos> [nombre…]      Si cambian los gestos, se vuelve a lanzar y ya está: los tiempos de los golpes viajan en el json.
// TRAMPA: banco() (mov.js) endereza los hombros con la media de TODOS los clips del banco. Con cuatro clips la media es otra y las manos se irían del mango unos centímetros.
// Por eso aquí se endereza con el banco entero, que es como se probaron, y lo que sale ya va derecho: no hay que volver a pasarlo por banco().
import {readFileSync,writeFileSync} from 'fs';import {dirname,join} from 'path';import {fileURLToPath} from 'url';
import {NJ,J,qmul,qinv,qnor} from '../../cuerpo.js';
const[,,D,...N]=process.argv,Q_=N.length?N:['tala','jabalina','martilla','planta'],aqui=dirname(fileURLToPath(import.meta.url)),ind=JSON.parse(readFileSync(join(D,'gestos.json'))),b=readFileSync(join(D,'gestos.bin')),bin=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),n=ind.n;
const Q=new Int16Array(bin,0,n*NJ*4),A=new Int16Array(bin,n*NJ*8,n*7);
for(const l of['.L','.R']){const c=J['clavicle'+l]*4,u=J['upperarm01'+l]*4,m=[0,0,0,0],q=[0,0,0,1],r=[0,0,0,1],v=[0,0,0,1];for(let f=0;f<n;f++)for(let i=0;i<4;i++)m[i]+=Q[f*NJ*4+c+i]*(Q[f*NJ*4+c+3]<0?-1:1);qnor(m,0);if(m[3]>.99)continue;qinv(v,0,m,0);
 for(let f=0;f<n;f++){const o=f*NJ*4,C=[0,1,2,3].map(i=>Q[o+c+i]/32767),U=[0,1,2,3].map(i=>Q[o+u+i]/32767);qmul(q,0,C,0,v,0);qmul(r,0,m,0,U,0);qnor(q,0);qnor(r,0);for(let i=0;i<4;i++){Q[o+c+i]=Math.round(q[i]*32767);Q[o+u+i]=Math.round(r[i]*32767)}}}
const clips=[],g={},q=[],a=[];let k=0;for(const[nom,t,ini,F]of ind.clips){if(!Q_.includes(nom))continue;clips.push([nom,t,k,F]);g[nom]={...ind.g[nom],ini:k,n:F};q.push(Q.subarray(ini*NJ*4,(ini+F)*NJ*4));a.push(A.subarray(ini*7,(ini+F)*7));k+=F}
const s=new Int16Array(k*(NJ*4+7));let o=0;for(const x of[...q,...a]){s.set(x,o);o+=x.length}
writeFileSync(join(aqui,'../../datos/faena.json'),JSON.stringify({n:k,fps:ind.fps,derecho:1,clips,g}));writeFileSync(join(aqui,'../../datos/faena.bin'),Buffer.from(s.buffer));console.log(clips.map(c=>c[0]+' '+c[3]).join(', '),'·',s.byteLength,'bytes');
