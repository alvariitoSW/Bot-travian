// Hornea la loma y la cala una vez: alturas, hierba, camino y fondo del mar → datos/loma.bin y datos/cala.bin. Antes se calculaban en el aparato de quien juega: varios segundos cada vez.
//   node nosala/horno/sitios/hornea.mjs        (medio minuto). Hay que repetirlo si se tocan isla.js, cala.js o terreno.js: la prueba test/nosala-carga.test.mjs avisa si no casan.
// Formato (el mismo que isla.bin): 4 bytes con el largo de la cabecera, la cabecera en JSON y lo demás comprimido. Lo lee mapas.js.
import fs from 'node:fs';import zlib from 'node:zlib';import {fileURLToPath} from 'node:url';import {LOMA} from '../../isla.js';import {CALA} from '../../cala.js';import {crudoA,crudoF,hierbaC,FN,PASO,PASO_F,HONDO} from '../../mapas.js';
const aqui=fileURLToPath(new URL('../../datos/',import.meta.url)),{round,max,min}=Math,zz=v=>v<0?-2*v-1:2*v;
// lo que se guarda no es la altura, sino lo que se aparta de lo que dirían sus tres vecinos
const resto=(K,n)=>{const lo=new Uint8Array(n*n),hi=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,a=i?K[k-1]:0,b=j?K[k-n]:0,c=i&&j?K[k-n-1]:0,v=zz(K[k]-(i&&j?a+b-c:a+b));lo[k]=v&255;hi[k]=v>>8}return[lo,hi]};
// las hojas de 8 bits, por diferencias con la fila de arriba
const hoja=(B,n)=>{const o=new Uint8Array(n*n);for(let j=n;j--;)for(let i=0;i<n;i++)o[j*n+i]=B[j*n+i]-(j?B[(j-1)*n+i]:i?B[i-1]:0)&255;return o};
for(const[nombre,S]of[['loma',LOMA],['cala',CALA]]){const n=S.QN,A=new Int32Array(n*n),g=new Uint8Array(n*n),c=new Uint8Array(n*n),F=new Int32Array(FN*FN);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;A[k]=round(crudoA(S,i,j)/PASO);const[a,b]=hierbaC(S,i,j);g[k]=round((max(-2,min(1,a))+2)*80);c[k]=round(b*250)}
 for(let j=0;j<FN;j++)for(let i=0;i<FN;i++)F[j*FN+i]=round(max(HONDO,min(1,crudoF(S,i,j)))/PASO_F);
 const[al,ah]=resto(A,n),[fl,fh]=resto(F,FN),capas={al,ah,g:hoja(g,n),c:hoja(c,n),fl,fh},ind={v:1,n,f:FN,capas:Object.fromEntries(Object.entries(capas).map(([k,v])=>[k,v.length]))};
 const z=zlib.deflateRawSync(Buffer.concat(Object.values(capas).map(v=>Buffer.from(v))),{level:9,memLevel:9}),J=Buffer.from(JSON.stringify(ind)),L=Buffer.alloc(4);L.writeUInt32LE(J.length);fs.writeFileSync(aqui+nombre+'.bin',Buffer.concat([L,J,z]));
 console.log(nombre,Object.entries(capas).map(([k,v])=>k+' '+(zlib.deflateRawSync(Buffer.from(v),{level:9}).length/1e3).toFixed(0)).join(' · '),'→',((z.length+J.length)/1e3).toFixed(0)+' KB')}
