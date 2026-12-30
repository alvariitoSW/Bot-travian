// Abre los GLB de Mesh2Motion (comprimidos con meshopt) y deja cada movimiento muestreado a 30 por segundo, sin comprimir.
//   MESHOPT=…/three/examples/jsm/libs/meshopt_decoder.module.js node abre.mjs salida/ a.glb b.glb …
// Salida: nombre.json {huesos, padre, reposo:[x,y,z, qx,qy,qz,qw]…, F, dur} y nombre.f32 (F × huesos × 7, giros y sitios LOCALES)
import fs from 'node:fs';import path from 'node:path';
const{MeshoptDecoder:MD}=await import(process.env.MESHOPT);await MD.ready;const[,,sal,...G]=process.argv,FPS=+(process.env.FPS||30);fs.mkdirSync(sal,{recursive:true});
const TI={5126:[4,(b,p)=>b.readFloatLE(p)],5122:[2,(b,p)=>Math.max(-1,b.readInt16LE(p)/32767)],5123:[2,(b,p)=>b.readUInt16LE(p)/65535],5120:[1,(b,p)=>Math.max(-1,b.readInt8(p)/127)],5121:[1,(b,p)=>b.readUInt8(p)/255]},NC={SCALAR:1,VEC3:3,VEC4:4};
for(const g of G){const b=fs.readFileSync(g),jl=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jl)),bin=b.subarray(28+jl),N=j.nodes,pad=N.map(()=>-1);N.forEach((n,i)=>(n.children||[]).forEach(c=>pad[c]=i));
 const BV=j.bufferViews.map(v=>{const x=v.extensions?.EXT_meshopt_compression;if(!x)return bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength);const o=new Uint8Array(x.count*x.byteStride);MD.decodeGltfBuffer(o,x.count,x.byteStride,bin.subarray(x.byteOffset||0,(x.byteOffset||0)+x.byteLength),x.mode,x.filter);return Buffer.from(o.buffer)});
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],n=NC[a.type],[t,lee]=TI[a.componentType],st=v.byteStride||v.extensions?.EXT_meshopt_compression?.byteStride||n*t,B=BV[a.bufferView],r=[];for(let k=0;k<a.count;k++){const e=[];for(let c=0;c<n;c++)e.push(lee(B,(a.byteOffset||0)+k*st+c*t));r.push(e)}return r};
 const nom=path.basename(g,'.glb'),A=j.animations?.[0];if(!A){console.log(nom,'sin animación');continue}
 const C={};let dur=0;for(const c of A.channels){if(c.target.path==='scale')continue;const s=A.samplers[c.sampler],t=acc(s.input).map(x=>x[0]);dur=Math.max(dur,t.at(-1));(C[c.target.node]??={})[c.target.path]={t,v:acc(s.output),m:s.interpolation}}
 const val=(c,t,q)=>{let i=0;while(i<c.t.length-2&&c.t[i+1]<=t)i++;const a=c.v[i],d=c.v[Math.min(i+1,c.v.length-1)],u=c.m==='STEP'?(t>=(c.t[i+1]??1e9)?1:0):Math.max(0,Math.min(1,(t-c.t[i])/((c.t[i+1]??c.t[i]+1)-c.t[i])));const s=q&&a.reduce((x,y,k)=>x+y*d[k],0)<0?-1:1,r=a.map((x,k)=>x*(1-u)+d[k]*u*s);if(!q)return r;const l=Math.hypot(...r);return r.map(x=>x/l)};
 const F=Math.round(dur*FPS)+1,o=new Float32Array(F*N.length*7),re=N.map(n=>[...(n.translation||[0,0,0]),...(n.rotation||[0,0,0,1])]);
 for(let f=0;f<F;f++)N.forEach((n,i)=>{const c=C[i]||{},t=Math.min(dur,f/FPS),p=c.translation?val(c.translation,t):re[i].slice(0,3),q=c.rotation?val(c.rotation,t,1):re[i].slice(3);o.set([...p,...q],(f*N.length+i)*7)});
 fs.writeFileSync(sal+'/'+nom+'.f32',Buffer.from(o.buffer));fs.writeFileSync(sal+'/'+nom+'.json',JSON.stringify({huesos:N.map(n=>n.name),padre:pad,reposo:re,F,fps:FPS,dur}))}
console.log(G.length,'abiertos');
