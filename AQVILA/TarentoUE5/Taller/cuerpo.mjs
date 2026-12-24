import fs from 'node:fs';
import {resolve} from 'node:path';
import {T,V,C,pi,turn,rand,clamp,lerp,scene,col,put,box,rod,orb,cord,cloth,profile,block,batch,repo,groups} from './base.mjs';
function data(name){
 const buf=fs.readFileSync(resolve(repo,'assets/soldados/'+name));
 return buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
}
const m=JSON.parse(fs.readFileSync(resolve(repo,'assets/soldados/hondero.json'),'utf8'));
const buf=data('hondero.bin'),n=m.verts,o=m.off,indices=new Uint16Array(buf,o.idx,m.tris*3);
const P=new Float32Array(buf,o.pos,n*3),N=new Int8Array(buf,o.nor,n*3),uv=new Float32Array(buf,o.uv,n*2);
const I=new Uint8Array(buf,o.si,n*4),W=new Uint8Array(buf,o.sw,n*4);
const A=Float32Array.from(new Uint16Array(data('movimientos_escudo_74.bin')),i=>T.DataUtils.fromHalfFloat(i));
function transformed(f){
 const out=new Float32Array(n*6);
 for(let v=0;v<n;v++){
  const p=v*3;
  for(let k=v*4;k<v*4+4;k++){
   const w=W[k]/255;if(!w)continue;
   for(let c=0;c<3;c++){
    const j=(f*74+I[k])*12+c*4;
    out[v*6+c]+=(A[j]*P[p]+A[j+1]*P[p+1]+A[j+2]*P[p+2]+A[j+3])*w;
    out[v*6+3+c]+=(A[j]*N[p]+A[j+1]*N[p+1]+A[j+2]*N[p+2])*w/127
   }
  }
 }
 return out
}
function point(a,id){
 let x=0,y=0,z=0,nv=0;
 for(let j=0;j<n;j++){
  if(I[j*4]!==id)continue;
  x+=a[j*6];y+=a[j*6+1];z+=a[j*6+2];nv++
 }
 return V(-x/nv,y/nv,-z/nv)
}
if(process.argv.includes('--medir')){
 for(let f of [0,20,76,96,118]){const a=transformed(f);console.log(f,[16,17,50,59,73].map(id=>[m.huesos[id],point(a,id).toArray().map(n=>n.toFixed(3))]))}
 console.log(m.piezas)
}
export {data,transformed,point,m,n,indices,uv,I,W}
