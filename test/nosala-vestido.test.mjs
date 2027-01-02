// Sin navegador ni Three.js. Comprobar ambos patrones y el movimiento libre del bajo.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bajo} from '../nosala/lab/tunica-nueva.js';
const lee=f=>readFileSync(new URL('../nosala/'+f,import.meta.url));
const huesos=JSON.parse(lee('datos/piel.json')).huesos.slice(0,36);
const caras=[0,0];
let bytes=0;
for(const nombre of ['tunica','pelo']){
 const archivo=lee('lab/datos/nuevo-'+nombre+'.bin'),offset=4+archivo.readUInt32LE(0);
 const niveles=JSON.parse(archivo.subarray(4,offset)),b=archivo.subarray(offset);
 bytes+=archivo.length;
 assert.equal(niveles.length,2);
 let fin=0;
 for(const [nivel,ind] of niveles.entries()){
  const g=ind.g.ropa;
  assert.deepEqual(ind.huesos,huesos);
  assert.equal(g.p,fin);
  assert.deepEqual(ind.grupos.map(x=>x[0]),nombre==='pelo'?['pelo']:['camisa','falda','ribete','cinto']);
  assert.equal(ind.grupos.reduce((s,[,i,n])=>{assert.equal(i,s);return s+n},0),g.t*3);
  for(let i=0;i<g.t*3;i++)assert.ok(b.readUInt16LE(g.i+2*i)<g.n);
  for(let j=0;j<g.n;j++){
   let suma=0;
   for(let k=0;k<4;k++){
    const w=b[g.sw+4*j+k],h=b[g.si+4*j+k];
    assert.ok(h<36);
    if(nombre==='pelo'&&w)assert.equal(huesos[h],'head');
    suma+=w;
   }
   assert.equal(suma,255);
  }
  fin=g.i+g.t*6;caras[nivel]+=g.t;
 }
 assert.equal(fin,b.length);
}
assert.ok(caras[0]<=14000&&caras[1]<=7000&&bytes<=1000000);
const Z=new Float32Array(432),pos={array:Float32Array.of(.12,.64,.12,-.09,.65,.1,.01,1.06,.16)};
const p=pos.array,original=p.slice(),paso=bajo(pos,Z);
Z[2*12+9]=1;Z[8*12+9]=-1;paso(1/60);
assert.ok(p[2]<original[2]&&p[5]>original[5]);
for(let k=0;k<240;k++){
 paso(k===1?1:1/60);
 assert.ok(Math.abs(p[2]-original[2])<=.01801);
 assert.deepEqual(p.subarray(6),original.subarray(6));
}
assert.ok(Math.abs(p[2]-original[2])<1e-5);
console.log('Vestido · triángulos PC / móvil',caras,'· bytes de los dos archivos',bytes,'· pesos y retorno del bajo correctos');
