import fs from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {deflateSync,crc32} from 'node:zlib';
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),repo=resolve(root,'../bot-travian'),out=resolve(root,'Content/TarentoDatos');
fs.mkdirSync(out,{recursive:true});
export const vendor=fs.readFileSync(resolve(repo,'js/vendor/three.module.min.js'),'utf8');
export const T=await import('data:text/javascript;base64,'+Buffer.from(vendor).toString('base64'));
export const V=(x,y,z)=>new T.Vector3(x,y,z),C=(x,y,d)=>V(x,y,-d),pi=Math.PI, turn=pi*2;
let seed=146781;
export const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export const clamp=(a,b,c)=>Math.min(c,Math.max(a,b)),lerp=(a,b,t)=>a+(b-a)*t;
export const matList=[
 ['Roca','caliza',.76,0],['Muro','cal',.91,0],['Madera','madera',.72,0],['Tierra','caliza',.54,.02],['PiedraMojada','caliza',.22,.13],
 ['Cobre','metal',.36,.62],['Lana','tela',.87,0],['Teja','cal',.72,0],['Verde','hojas',.79,0],['Negro','',.9,0],
 ['Calido','',.3,0,3.8],['Cielo','cielo',1,0,1],['Piel','piel',.71,0],['Mar','mar',.20,.17],['Luz','',1,0,1.1],
 ['Oro','metal',.28,.6],['Agua','charco',.105,.34],['Lluvia','',.65,0,1.0],['Mascara','metal',.3,.52],['Ojos','',1,0,.7]
];
export const scene={materials:matList,boxes:[],lights:[],stairs:[[10.6,8,.50,.136],[18.9,6,.52,.14],[27.5,10,.48,.139],[37.5,5,.53,.133]],well:[2.38,4.35,1.15],limits:[-3.68,4.94,-8.5,45.55]};
export const height=d=>scene.stairs.reduce((y,[s,n,w,h])=>y+clamp(Math.floor((d-s)/w)+1,0,n)*h,0);
export const groups=new Map();
export function png(file,w,h,row){
 const all=Buffer.alloc(h*(1+w*3));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const rgb=row(x,y),p=y*(1+3*w)+1+x*3;
  for(let i=0;i<3;i++)all[p+i]=clamp(Math.round(rgb[i]),0,255)
 }
 const chunk=(tag,buf)=>{
  const c=Buffer.alloc(buf.length+12);c.writeUInt32BE(buf.length);c.write(tag,4);buf.copy(c,8);c.writeUInt32BE(crc32(c.subarray(4,-4)),c.length-4);return c
 };
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w);ihdr.writeUInt32BE(h,4);ihdr[8]=8;ihdr[9]=2;
 fs.writeFileSync(resolve(out,file+'.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(all)),chunk('IEND',Buffer.alloc(0))]))
}
export function batch(mat,tag=0){
 const key=mat+'_'+tag;
 if(!groups.has(key)){
  const id=matList.findIndex(m=>m[0]===mat);if(id<0)throw Error(mat);
  groups.set(key,{id,tag,pos:[],norm:[],uv:[],col:[],tri:[]})
 }
 return groups.get(key)
}
export const col=(s,k=1)=>new T.Color(s).multiplyScalar(k);
export function put(g,m,c,tag=0,tex=1,ao=null){
 const b=batch(m,tag),base=b.pos.length/3,clr=c?.isColor?c:col(c);
 const {position:p,normal:n,uv}=g.attributes;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
  b.pos.push(x,y,z);b.norm.push(n.getX(j),n.getY(j),n.getZ(j));
  const k=ao?ao(x,y,z,j):1;b.col.push(clr.r*k,clr.g*k,clr.b*k);
  if(tex<0){
   const f=Math.abs(tex),xx=Math.abs(n.getX(j)),yy=Math.abs(n.getY(j)),zz=Math.abs(n.getZ(j));
   b.uv.push((xx>zz&&xx>yy?z:x)*f,(yy>xx&&yy>zz?z:-y)*f)
  }else b.uv.push(uv.getX(j)*(Array.isArray(tex)?tex[0]:tex),uv.getY(j)*(Array.isArray(tex)?tex[1]:tex))
 }
 if(g.index){for(let i of g.index.array)b.tri.push(base+i)}else for(let j=0;j<p.count;j++)b.tri.push(base+j);
 return b
}
export function box(m,c,x,y,d,w,h,l,rot=0,tag=0,tex=-.76){
 const g=new T.BoxGeometry(w,h,l);
 if(Array.isArray(rot))g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot,'YXZ')));else if(rot)g.rotateY(rot);
 g.translate(x,y,-d);
 return put(g,m,c,tag,tex,tag?null:(a,b)=>.76+.24*clamp((b-y)/h+.5,0,1))
}
export function rod(m,c,a,b,r,r2=r,s=10,tag=0,tex=1){
 const v=b.clone().sub(a),h=v.length(),g=new T.CylinderGeometry(r2,r,h,s);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));const pos=a.clone().lerp(b,.5);
 g.translate(...pos.toArray());return put(g,m,c,tag,tex)
}
export function orb(m,c,p,r,tag=0,n=12){
 const g=new T.SphereGeometry(1,n,Math.max(4,n>>1));g.scale(...r);g.translate(...p.toArray());put(g,m,c,tag)
}
export function cord(m,c,pts,r,tag=0,n=5){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(5,pts.length*2),r,n,false);put(g,m,c,tag,[2,.35])
}
export function cloth(m,c,nx,ny,pos,tag=0,scale=1,ao=null){
 const g=new T.PlaneGeometry(1,1,nx,ny),a=g.attributes.position;
 for(let j=0;j<a.count;j++)a.setXYZ(j,...pos(j%(nx+1)/nx,Math.floor(j/(nx+1))/ny).toArray());
 g.computeVertexNormals();put(g,m,c,tag,scale,ao)
}
export function obstacle(x,d,w,l){scene.boxes.push([x,d,w*.5,l*.5])}
export function light(x,y,d,power,range=6,color=0xff9941){scene.lights.push([x,y,d,power,range,color])}
export function profile(m,c,x,y,d,coords,n=24,tag=0,tilt=0){
 const g=new T.LatheGeometry(coords.map(([r,y])=>new T.Vector2(r,y)),n);
 if(tilt)g.rotateZ(tilt);g.translate(x,y,-d);put(g,m,c,tag,[1,1],(x0,y0)=>.69+.31*clamp((y0-y)*2,0,1))
}
// Bloques con bordes biselados e imperfecciones. Se comparte la topología de cada hilada.
export function block(m,c,x,y,d,w,h,l,angle=0,bevel=.034,fac=.006){
 const B=batch(m),c0=c?.isColor?c:col(c),sn=Math.sin(angle),co=Math.cos(angle);
 const k=Math.min(bevel,w*.21,h*.27,l*.21),r=w*.5,t=l*.5;
 const points=[[-r+k,t],[r-k,t],[r,t-k],[r,-t+k],[r-k,-t],[-r+k,-t],[-r,-t+k],[-r,t-k]].map(([X,Z])=>[X+rand(-fac,fac),Z+rand(-fac,fac)]);
 let base=B.pos.length/3;
 for(let j=0;j<4;j++){
  const Y=[-h*.5,-h*.5+k,h*.5-k,h*.5][j];
  for(let i=0;i<8;i++){
   let [X,Z]=points[i],inset=(j===0||j===3)?k*.7:0;
   X-=Math.sign(X)*inset;Z-=Math.sign(Z)*inset;
   let a=x+X*co+Z*sn,z=-d-X*sn+Z*co,b=y+Y+rand(-fac,fac);
   B.pos.push(a,b,z);
   const v=V([-.38,.38,.92,.92,.38,-.38,-.92,-.92][i],[ -4,-.17,.23,5 ][j],[.92,.92,.38,-.38,-.92,-.92,-.38,.38][i]).normalize();
   B.norm.push(v.x*co+v.z*sn,v.y,-v.x*sn+v.z*co);
   const mul=[.38,.68,.94,1][j]*rand(.89,1.06);
   B.col.push(c0.r*mul,c0.g*mul,c0.b*mul);
   B.uv.push(a*.67+b*.21,z*.67-b*.72);
   const q=base+i+8*j,q2=base+(i+1)%8+8*j;
   if(j<3)B.tri.push(q,q2,q+8,q+8,q2,q2+8)
  }
 }
 for(let i=1;i<7;i++)B.tri.push(base,base+i+1,base+i,base+24,base+24+i,base+24+i+1)
}
