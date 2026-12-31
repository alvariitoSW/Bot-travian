// node cam.mjs fov  cu cv cy  mu mv my  [su sv giro] → cámara en ejes del monte. cy: «+1.7» sobre el suelo o absoluto
import * as F from './forma.js';import{crudo}from'../../../nosala-isla.js';import{execFileSync}from'node:child_process';const[f,a,b,c,d,e,y,s,t,g]=process.argv.slice(2),al=(x,z,h)=>String(h)[0]==='+'?F.suelo(x,z,crudo(x,z))+ +h:+h,p=(u,v,h)=>{const[x,z]=F.xz(+u,+v);return[x,al(x,z,h),z].map(v=>v.toFixed(2)).join()};
const S=s!==undefined?' '+(()=>{const[x,z]=F.xz(+s,+t);const D=[Math.cos(+g),Math.sin(+g)],w=[D[0]*F.A[0]+D[1]*F.B[0],D[0]*F.A[1]+D[1]*F.B[1]];return[x.toFixed(2),z.toFixed(2),Math.atan2(w[0],w[1]).toFixed(2)].join()})():'';
process.stdout.write(execFileSync('node',['j.mjs',`${f} ${p(a,b,c)} ${p(d,e,y)}${S}`]).toString().trim());
