// El cuerpo de estudio por capas (piel, músculos y huesos), con el mismo movimiento que el soldado: para ver qué hace de verdad cada articulación, sin túnica.
//   const F=await estudio(M,lee,leeLab);const m=F(so)   → m.pon('soldado' | 'cuerpo' | 'musculos' | 'huesos'), después de cada so.viste. Se hornea con horno/cuerpo/estudio.py
import * as T from 'three';import {calza} from './../cuerpo.js';import {bisagra} from './../mov.js';import {anatomia} from './anatomia3d.js';import {fina} from './../sombra.js';
const NH=36;
export const CUERPOS={soldado:'Soldado',cuerpo:'Piel',musculos:'Músculos',huesos:'Huesos'};
export async function estudio(M,lee,leeLab){const txt=async f=>JSON.parse(new TextDecoder().decode(await lee(f))),[bin,mov,pi,A]=await Promise.all([leeLab('estudio.bin'),txt('mov.json'),txt('piel.json'),anatomia(M,leeLab)]),{conPiel,fondo}=M.piel,h=n=>pi.huesos.indexOf(n);
 const S=mov.suela,PIE=['L','R'].map((l,i)=>[h('foot.'+l),NH+30+i,bisagra(S[l])]);
 // ---- la piel ----
 const d=new DataView(bin),n=d.getUint32(0,true),nt=d.getUint32(4,true),f=k=>d.getFloat32(8+k*4,true);let o=32;const Q=new Uint16Array(bin,o,n*4);o+=n*8;const I=new Uint8Array(bin,o,n*4).slice();o+=n*4;const W=new Uint8Array(bin,o,n*4).slice();o+=n*4;const Tr=new Uint16Array(bin,o,nt*3);
 const P=new Float32Array(n*3),K=new Float32Array(n*3),piel=new T.Color('#b98a6c'),tela=new T.Color('#4a4f55');for(let i=0;i<n;i++){for(let c=0;c<3;c++)P[i*3+c]=Q[i*4+c]*f(3+c)+f(c);(Q[i*4+3]?tela:piel).toArray(K,i*3)}
 calza(P,I,W,PIE);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(K,3));g.setAttribute('aI',new T.BufferAttribute(I,4));g.setAttribute('aW',new T.BufferAttribute(W,4,true));g.setIndex(new T.BufferAttribute(Tr,1));g.computeVertexNormals();
 A.enPiel(g);
 return so=>{const t=so.tex2,X=A.vivo(so),hz=(ge,ma,k,f)=>{const a=new T.Mesh(ge,conPiel(ma,'estudio-'+k,t,{f}));a.frustumCulled=false;a.castShadow=a.receiveShadow=true;a.customDepthMaterial=fondo(t);fina(a);a.visible=false;so.o.add(a);return a},mt=o=>new T.MeshStandardMaterial({metalness:0,envMapIntensity:1.1,...o}),
  cu=hz(g,mt({vertexColors:true,roughness:.62,side:2}),'cuerpo',A.PIEL(X.tM)),hu=hz(A.gh,mt({roughness:.58,side:2}),'huesos',A.HUESO),mu=hz(A.gm,mt({roughness:.5,side:2}),'musculos',A.MUSC(X.tM)),
  ve=hz(g,mt({color:'#cfe0e6',roughness:.5,transparent:true,opacity:.14,depthWrite:false}),'velo',A.PIEL(X.tM));ve.castShadow=false;ve.renderOrder=5;const mios=new Set([cu,hu,mu,ve]),antes=new Map();
  return{X,pon(k){const mio=k!=='soldado';if(mio)X.paso();for(const x of so.o.children){if(mios.has(x))continue;if(mio){if(!antes.has(x))antes.set(x,x.visible);x.visible=false}else if(antes.has(x))x.visible=antes.get(x)}if(!mio)antes.clear();cu.visible=k==='cuerpo';mu.visible=k==='musculos';hu.visible=k==='huesos'||k==='musculos';ve.visible=k==='huesos'}}}}
