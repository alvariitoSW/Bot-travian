import fs from 'node:fs';
import {resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {T,V,C,pi,turn,rand,clamp,lerp,scene,col,put,box,rod,orb,cord,cloth,profile,block,batch,groups,root,repo,out,vendor} from './base.mjs';
import {generate} from './calle.mjs';
import {traveler} from './viajero.mjs';

const read=f=>fs.readFileSync(resolve(root,'Taller',f),'utf8');
if(!process.argv.includes('--vista')){
 generate();const frames=traveler();
 const data=[Buffer.from('TAR1')],ints=(...args)=>data.push(Buffer.from(new Uint32Array(args).buffer));
 ints(groups.size);let vertices=0,triangles=0;
 for(const b of groups.values()){
  const nv=b.pos.length/3,ni=b.tri.length;ints(b.id,b.tag,nv,ni);vertices+=nv;triangles+=ni/3;
  const buf=Buffer.alloc(36*nv);
  if(b.norm.length!==nv*3||b.uv.length!==nv*2||b.tri.some(k=>k<0||k>=nv)||ni%3)throw Error('Datos inconsistentes '+b.id);
  for(let i=0;i<nv;i++){
   const off=i*36;
   const record=[b.pos[3*i],b.pos[3*i+1],b.pos[3*i+2],b.norm[3*i],b.norm[3*i+1],b.norm[3*i+2],b.uv[2*i],b.uv[2*i+1]];
   for(let j=0;j<8;j++){
    if(!Number.isFinite(record[j]))throw Error('Coordenadas no válidas '+b.id);
    buf.writeFloatLE(record[j],off+j*4)
   }
   for(let j=0;j<3;j++)buf[off+32+j]=Math.round(255*clamp(T.ColorManagement.fromWorkingColorSpace(new T.Color().setRGB(b.col[i*3+j],0,0),T.SRGBColorSpace).r,0,1));
   buf[off+35]=255
  }
  data.push(buf,Buffer.from(new Uint32Array(b.tri).buffer))
 }
 ints(frames.length,frames[0].verts.length/6);
 for(const frame of frames)data.push(Buffer.from(new Float32Array(frame.anchors).buffer),Buffer.from(frame.verts.buffer));
 fs.writeFileSync(resolve(out,'Calle.bin'),Buffer.concat(data));fs.writeFileSync(resolve(out,'Calle.json'),JSON.stringify(scene));
 console.log({vertices,triangles,grupos:groups.size,clips:frames.length})
}
if(process.argv.includes('--datos'))process.exit(0);
const names=fs.readdirSync(out).filter(f=>f.endsWith('.png'));
const assets=Object.fromEntries(names.map(f=>[f.slice(0,-4),'data:image/png;base64,'+fs.readFileSync(resolve(out,f)).toString('base64')]));
const metadata=fs.readFileSync(resolve(out,'Calle.json'),'utf8'),binary=gzipSync(fs.readFileSync(resolve(out,'Calle.bin')),{level:4}).toString('base64');
const v=vendor.lastIndexOf('export{'),exp=vendor.slice(v+7,vendor.lastIndexOf('}')).split(',').map(p=>p.trim().split(' as ').reverse().join(':'));
const three='const T=(()=>{'+vendor.slice(0,v)+';return {'+exp.join(',')+'}})();';
const sound={};for(const k of ['madera2','viento1','paso1','paso2'])sound[k]='data:audio/mpeg;base64,'+fs.readFileSync(resolve(repo,'assets/sonido/'+k+'.mp3')).toString('base64');
const legal=['js/vendor/THREE-LICENSE','assets/soldados/LICENSE.txt','assets/sonido/LICENSE.txt'].map(f=>fs.readFileSync(resolve(repo,f),'utf8')).join('\n');
const chunks=[three,'const db='+metadata+';let binary="',binary,'";const images=',JSON.stringify(assets),',sound=',JSON.stringify(sound),',licenses='+JSON.stringify(legal)+';',read('noche.js'),read('mision.js'),read('vista.js')];
const portada=fs.readFileSync(resolve(root,'Tarento.jpg')).toString('base64');
const [head,tail]=read('vista.html').replace('PORTADA_JPG',portada).split('/*ESCENA*/');
const file=resolve(root,'../Tarento-El-Pozo.html'),tmp=file+'.tmp';
const fd=fs.openSync(tmp,'w');
try{
 fs.writeSync(fd,head);
 for(const chunk of chunks)fs.writeSync(fd,chunk.replace(/<\/script/gi,'<\\/script'));
 fs.writeSync(fd,tail)
}finally{fs.closeSync(fd)}
fs.renameSync(tmp,file);
console.log('Vista portátil creada')
