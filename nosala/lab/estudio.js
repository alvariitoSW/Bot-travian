// El cuerpo de estudio por capas (piel, músculos y huesos), con el mismo movimiento que el soldado: para ver qué hace de verdad cada articulación, sin túnica.
//   const F=await estudio(M,lee,leeLab);const m=F(so)   → m.pon('soldado' | 'cuerpo' | 'musculos' | 'huesos'), después de cada so.viste. Se hornea con horno/cuerpo/estudio.py
import * as T from 'three';import {calza,J} from './../cuerpo.js';import {bisagra} from './../mov.js';import {anatomia} from './anatomia3d.js';import {fina} from './../sombra.js';import {protagonista} from './../nuevo.js';
const NH=36;
export const CUERPOS={nuevo:'Nuevo',soldado:'Hoy',cuerpo:'Piel',musculos:'Músculos',huesos:'Huesos'};
/** Los músculos que mueven la piel del cuerpo de estudio, pasados a otro cuerpo con los mismos huesos: cada punto copia los del más cercano. La tela no se hincha */
function musculosDe(g,g0,tela){const p=g.attributes.position.array,q=g0.attributes.position.array,K0=g0.attributes.aK.array,B0=g0.attributes.aB.array,n=p.length/3,N=q.length/3,h=.03,ce=new Map(),k=(a,b,c)=>(a+64)+(b+64)*256+(c+64)*65536,K=new Float32Array(n*2),B=new Uint8Array(n*2);
 for(let i=0;i<N;i++){const c=k(Math.floor(q[i*3]/h),Math.floor(q[i*3+1]/h),Math.floor(q[i*3+2]/h));let l=ce.get(c);if(!l)ce.set(c,l=[]);l.push(i)}
 for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],a=Math.floor(x/h),b=Math.floor(y/h),c=Math.floor(z/h);let m=-1,md=.04*.04;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const l=ce.get(k(a+u,b+v,c+w));if(l)for(const j of l){const d=(q[j*3]-x)**2+(q[j*3+1]-y)**2+(q[j*3+2]-z)**2;if(d<md){md=d;m=j}}}
  if(m<0||tela[m])continue;K[i*2]=K0[m*2];K[i*2+1]=K0[m*2+1];B[i*2]=B0[m*2];B[i*2+1]=B0[m*2+1]}
 g.setAttribute('aK',new T.BufferAttribute(K,2));g.setAttribute('aB',new T.BufferAttribute(B,2,true))}
export async function estudio(M,lee,leeLab){const txt=async f=>JSON.parse(new TextDecoder().decode(await lee(f))),[bin,mov,pi,A]=await Promise.all([leeLab('estudio.bin'),txt('mov.json'),txt('piel.json'),anatomia(M,leeLab)]),{conPiel,fondo}=M.piel,h=n=>pi.huesos.indexOf(n);
 const S=mov.suela,PIE=['L','R'].map((l,i)=>[h('foot.'+l),NH+30+i,bisagra(S[l])]);
 // ---- la piel ----
 const d=new DataView(bin),n=d.getUint32(0,true),nt=d.getUint32(4,true),f=k=>d.getFloat32(8+k*4,true);let o=32;const Q=new Uint16Array(bin,o,n*4);o+=n*8;const I=new Uint8Array(bin,o,n*4).slice();o+=n*4;const W=new Uint8Array(bin,o,n*4).slice();o+=n*4;const Tr=new Uint16Array(bin,o,nt*3);
 const P=new Float32Array(n*3),K=new Float32Array(n*3),piel=new T.Color('#b98a6c'),tela=new T.Color('#4a4f55');for(let i=0;i<n;i++){for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*f(3+c)+f(c);(Q[i*4+3]?tela:piel).toArray(K,i*3)}
 calza(P,I,W,PIE);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('aI',new T.BufferAttribute(I,4));g.setAttribute('aW',new T.BufferAttribute(W,4,true));g.setIndex(new T.BufferAttribute(Tr,1));g.computeVertexNormals();
 A.enPiel(g);const te=new Uint8Array(n);for(let i=0;i<n;i++)te[i]=Q[i*4+3]?1:0;const PR=M.vestuario?.prota||await protagonista(M,lee,mov),NU=(so,X)=>PR.pon(so,A.PIEL(X.tM),'-estudio');musculosDe(PR.g,g,te);
 return so=>{const t=so.tex2,X=A.vivo(so),hz=(ge,ma,k,f)=>{const a=new T.Mesh(ge,conPiel(ma,'estudio-'+k,t,{f}));a.frustumCulled=false;a.castShadow=a.receiveShadow=true;a.customDepthMaterial=fondo(t);fina(a);a.visible=false;so.o.add(a);return a},mt=o=>new T.MeshStandardMaterial({metalness:0,envMapIntensity:1.1,...o}),
  cu=hz(g,mt({vertexColors:true,roughness:.62,side:2}),'cuerpo',A.PIEL(X.tM)),hu=hz(A.gh,mt({roughness:.58,side:2}),'huesos',A.HUESO),mu=hz(A.gm,mt({roughness:.5,side:2}),'musculos',A.MUSC(X.tM)),
  ve=hz(g,mt({color:'#cfe0e6',roughness:.5,transparent:true,opacity:.14,depthWrite:false}),'velo',A.PIEL(X.tM));ve.castShadow=false;ve.renderOrder=5;const nv=NU(so,X),mios=new Set([cu,hu,mu,ve,nv.m]),antes=new Map();
  return{X,pon(k){const mio=k!=='soldado';if(mio)X.paso();if(k==='nuevo')nv.paso();for(const x of so.o.children){if(mios.has(x))continue;if(mio){if(!antes.has(x))antes.set(x,x.visible);x.visible=false}else if(antes.has(x))x.visible=antes.get(x)}if(!mio)antes.clear();nv.m.visible=k==='nuevo';cu.visible=k==='cuerpo';mu.visible=k==='musculos';hu.visible=k==='huesos'||k==='musculos';ve.visible=k==='huesos'}}}}
