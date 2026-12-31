// Grabar lo que hace un hombre de la lucha para poder verlo en cualquier instante, hacia delante o hacia atrás. Lo usan lid-lab.js (la lucha por piezas) y sala-guardia.js (el muerto, para corregirlo). No dibuja a nadie.
//   pega · sufre · muere · guion    qué hace, contado en segundos: {dura, golpe, al:[[segundo, (R,e)=>…]], cada(R,e,dt,t)}
//   cinta(nodos, texturas, números, listas, cámara)   → {graba(centro), pon(cuadro), n(), cose(k), cam(cuadro)}
import {Quaternion} from 'three';const {PI,min,max,floor}=Math;
/** su golpe: medio segundo en guardia, avisa, da y se recoge. f: a qué le pega; pre: lo que tarda en dar; av: lo que se echa encima */
export const pega=(n,f,pre=.92,av=.45)=>({dura:.5+pre+1.35,golpe:.5+pre,al:[[.5,(R,e)=>{R.fuerza=f;R.suceso({t:'avisa',n,pre});Object.assign(e,{est:'ataca',t:0,n,pre,hecho:false})}],[.5+pre+.85,(R,e)=>{Object.assign(e,{est:'mide',t:0});R.fuerza=undefined}]],cada(R,e,dt){if(e.est!=='ataca')return;const q=e.pre-e.t;if(q<=0)e.hecho=true;else if(q<.34)e.z+=av/.34*dt}}),
 /** algo que le pasa a los .5 s: el estado en que queda y lo que lo provoca */
 sufre=(est,dura,q,o={})=>({dura:.5+dura+.9,golpe:.5,al:[[.5,(R,e)=>{Object.assign(e,{est,t:0,dura,agu:1});for(const s of[].concat(q||[]))R.suceso(s)}],[.5+dura,(R,e)=>est!=='cae'&&Object.assign(e,{est:'mide',t:0})]],...o}),
 muere=k=>({dura:3.4,golpe:.5,al:[[.5,(R,e)=>{R.nc=k+2;Object.assign(e,{est:'cae',t:0,vida:0})}]]}),
 /** un gesto del guion, en cuanto empieza */guion=(n,dura,golpe,o={})=>({dura,golpe,sin:true,al:[[0,R=>R.guion(n,{x:0,z:0,g:0,...o})]]});
export const J_={x:0,z:1.95,g:PI,ac:null,guar:0};
const QB=new Quaternion();
/** azar con semilla, solo mientras se graba: dos veces lo mismo sale lo mismo */
export const azar=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},
 con=(f,g)=>{const a=Math.random;Math.random=f;try{return g()}finally{Math.random=a}},numeros=u=>Object.values(u||{}).filter(x=>x&&typeof x==='object'&&(typeof x.value==='number'||x.value?.isVector2||x.value?.isVector3||x.value?.isVector4)),
 saca=(L,o,k)=>{for(const u of L){const v=u.value;if(typeof v==='number')o[k++]=v;else{v.toArray(o,k);k+=v.isVector2?2:v.isVector3?3:4}}return k},mete=(L,o,k)=>{for(const u of L){const v=u.value;if(typeof v==='number')u.value=o[k++];else{v.fromArray(o,k);k+=v.isVector2?2:v.isVector3?3:4}}return k};
/** una cinta de n cuadros: nodos (sitio, giro, tamaño, si se ve), dibujos de huesos, números de los materiales y cámara */
export function cinta(nodos,tex,nums,arr,cam){const lar=[...tex.map(t=>t.image.data),...arr],ND=nodos.length,NT=lar.reduce((a,b)=>a+b.length,0),NN=saca(nums,[],0),F=[];
 return{n:()=>F.length,graba(centro){const f={v:new Uint8Array(ND),n:new Float32Array(ND*10),t:new Float32Array(NT),u:new Float32Array(NN),c:new Float32Array(11)};nodos.forEach((o,i)=>{f.v[i]=o.visible?1:0;o.position.toArray(f.n,i*10);o.quaternion.toArray(f.n,i*10+3);o.scale.toArray(f.n,i*10+7)});let k=0;for(const a of lar){f.t.set(a,k);k+=a.length}saca(nums,f.u,0);cam.position.toArray(f.c,0);cam.quaternion.toArray(f.c,3);f.c[7]=cam.fov;centro.toArray(f.c,8);F.push(f)},
  /** que el final enlace con el principio: los últimos k cuadros se funden en los primeros */cose(k){const n=F.length-k;for(let i=0;i<k;i++){const a=F[n+i],b=F[i],w=i/k;for(const c of['n','t','u','c'])for(let j=0;j<b[c].length;j++)b[c][j]=a[c][j]+(b[c][j]-a[c][j])*w}F.length=n},
  pon(x){const n=F.length;x=max(0,min(n-1,x));const i=min(n-2,floor(x)),k=x-i,a=F[i],b=F[i+1],m=(c,j)=>c[0][j]+(c[1][j]-c[0][j])*k,N_=[a.n,b.n],T_=[a.t,b.t],U_=[a.u,b.u];nodos.forEach((o,j)=>{const z=j*10;o.visible=!!(k>.999?b:a).v[j];o.position.set(m(N_,z),m(N_,z+1),m(N_,z+2));o.quaternion.fromArray(a.n,z+3).slerp(QB.fromArray(b.n,z+3),k);o.scale.set(m(N_,z+7),m(N_,z+8),m(N_,z+9))});
   let j=0;for(const c of lar){for(let l=0;l<c.length;l++)c[l]=m(T_,j+l);j+=c.length}for(const t of tex)t.needsUpdate=true;const u=new Float32Array(NN);for(let l=0;l<NN;l++)u[l]=m(U_,l);mete(nums,u,0)},
  cam(x){const n=F.length;x=max(0,min(n-1,x));const i=min(n-2,floor(x)),k=x-i,a=F[i].c,b=F[i+1].c,m=j=>a[j]+(b[j]-a[j])*k;return{p:[m(0),m(1),m(2)],q:new Quaternion().fromArray(a,3).slerp(QB.fromArray(b,3),k).toArray(),fov:m(7),centro:[m(8),m(9),m(10)]}}}}
