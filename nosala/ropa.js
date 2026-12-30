// La ropa del soldado por piezas: sin la coraza se le ve la túnica de lana, y sin las grebas, las piernas. Se hornea en horno/ropa (datos/ropa.json y .bin). El pelo y la barba van aquí también (pelo.js).
//   const R=await ropa(M,lee);R.viste(so,{casco:true,coraza:false,grebas:false,capa:false})   so = M.soldado(). El cuerpo de debajo (brazos, manos, piernas y cara) lo pone piel.js, con armadura y sin ella.
import * as T from 'three';import {abre} from './datos.js';import {piel,parpado,tramos,RUIDO,LUCES} from './piel.js';import {pelo} from './pelo.js';
/** lana hilada a mano, para la túnica y la capa. h_ = coordenadas del hilo; deja hil (trama), nud (grueso desigual) y el relieve en altLana */
export const TRAMA=`float hil=0.,nud=0.;void trama(vec2 u,float paso){vec2 h_=u/paso,w_=fwidth(h_);float cr=mod(floor(h_.x)+floor(h_.y),2.);hil=(mix(abs(sin(3.1416*h_.x)),abs(sin(3.1416*h_.y)),cr)-.6)*smoothstep(.75,.25,max(w_.x,w_.y));nud=rui(vec3(u.x*640.,u.y*34.,3.))*.5+rui(vec3(u.x*30.,u.y*640.,9.))*.5;}
vec3 relieve(vec3 n,vec3 p,float h){vec3 X_=dFdx(p),Y_=dFdy(p),A_=cross(Y_,n),B_=cross(n,X_);float d_=dot(X_,A_);return normalize(abs(d_)*n-sign(d_)*(dFdx(h)*A_+dFdy(h)*B_));}`;
const FALDA_V='void falda(inout vec3 p){}';
const LANA=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying float vTi;varying vec3 vCu;varying vec2 vHi;'+FALDA_V).replace('#include <begin_vertex>','#include <begin_vertex>\nvTi=aQ.x;vCu=position;vHi=uv;').replace('#include <project_vertex>','if(aQ.y>.5)falda(transformed);\n#include <project_vertex>');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTi;varying vec3 vCu;varying vec2 vHi;uniform float moj;'+RUIDO+TRAMA).replace('#include <lights_fragment_begin>',LUCES)
  // tipos (aQ.x): 0 lana · .5 cuero. La lana, gastada y con cercos de sal hacia abajo
  .replace('#include <color_fragment>',`#include <color_fragment>
float r1=rui(vCu*17.),r2=rui(vCu*61.),r3=rui(vCu*210.);
if(vTi<.12){trama(vHi,.0019);diffuseColor.rgb*=(1.+.55*hil)*(.72+.56*nud);float sal=smoothstep(.50,.72,r1*.6+r2*.4)*smoothstep(1.02,.70,vCu.y);diffuseColor.rgb*=.62+.50*r1+.22*r2+.16*r3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.165,.13),sal*.26);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.018,.014),smoothstep(.60,.80,rui(vCu*9.+7.))*.45);}
else diffuseColor.rgb*=.6+.5*r2+.3*r3;
if(!gl_FrontFacing)diffuseColor.rgb*=vTi<.12?.42:.8;
diffuseColor.rgb*=mix(1.,vTi<.12?.52:.70,moj);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=relieve(normal,-vViewPosition,vTi<.12?r3*.0009+r2*.0014+nud*.0009+hil*.00055:r3*.0004+r2*.0008);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=vTi<.12?mix(.95,.55,moj):.55;')};
/** qué lleva puesto en cada sitio: en el barco, todo; el mar se lo quita */
export const LLEVA={barco:{},isla:{casco:false,coraza:false,grebas:false}};
/** el armario, que se abre una sola vez por escena */
export const armario=(M,lee)=>M.armario??=ropa(M,lee).then(R=>M.vestuario=R);
/** piezas de cada triángulo del cuerpo viejo: 0 restos · 1 casco · 2 coraza, faldellín y mangas · 3 grebas · 4 a 9 la piel, que ahora es la de piel.js (9, los pies con sandalias, se quedan si va calzado) */
export async function ropa(M,lee0){const ya={},lee=f=>ya[f]??=lee0(f),[D,C,bin]=await Promise.all([abre(lee,'ropa'),piel(M,lee),lee('ropa.bin')]),[p,n]=D.ind.piezas,Z=new Uint8Array(bin,p,n),G=D.geo('ropa'),GP=D.geo('pelo'),{conPiel,fondo}=M.piel;parpado(GP,bin,D.ind.parpado);const PE=await pelo(M,lee,C.un);
 // las muñequeras se hicieron para un brazo más gordo: se ciñen al de ahora
 const hu=M.D.ind.huesos,ciñe=g=>{const a=g.attributes.position.clone(),I=g.attributes.aI.array,W=g.attributes.aW.array,c=new T.Vector3(),e=new T.Vector3(),p=new T.Vector3();for(const l of['L','R']){const b=hu.indexOf('lowerarm02.'+l),V=[];c.set(0,0,0);for(let v=0;v<a.count;v++){let k=0;for(let i=1;i<4;i++)if(W[v*4+i]>W[v*4+k])k=i;if(I[v*4+k]!==b)continue;p.fromBufferAttribute(a,v);if(p.y>1.04&&p.y<1.15&&Math.abs(p.x)>.41&&Math.abs(p.x)<.51&&p.z>.10&&p.z<.23){V.push(v);c.add(p)}}if(!V.length)continue;c.divideScalar(V.length);e.fromArray(C.muñeca[l]).sub(c).normalize();// a cada punto, el radio de la piel que tiene debajo
  const B=C.brazo(l),x=new T.Vector3(1,0,0).addScaledVector(e,-e.x).normalize(),y=new T.Vector3().crossVectors(e,x),cil=q=>{const t=q.dot(e),u=q.dot(x),w=q.dot(y);return[t,Math.atan2(w,u),Math.hypot(u,w)]};c.addScaledVector(e,-c.clone().sub(p.fromArray(C.muñeca[l])).dot(e));/* el eje, por el centro del antebrazo */const L=[];for(let i=0;i<B.length;i+=3){p.set(B[i],B[i+1],B[i+2]).sub(c);if(Math.abs(p.dot(e))<.16)L.push(p.clone())}const m=new T.Vector3();for(const q of L)m.add(q);m.divideScalar(L.length);m.addScaledVector(e,-m.dot(e));c.add(m);const S=L.map(q=>cil(q.sub(m)));
  for(const v of V){const[t,g,r]=cil(p.fromBufferAttribute(a,v).sub(c));let s=0,w=0;for(let j=1;j<9&&w<.01;j*=1.6){s=w=0;for(const q of S){const da=Math.atan2(Math.sin(q[1]-g),Math.cos(q[1]-g)),k=Math.exp(-(((q[0]-t)/.010/j)**2)-(da/.30/j)**2);s+=k*q[2];w+=k}}const R=s/w+.0035+Math.max(0,Math.min(.003,(r-.036)*.2));p.copy(c).addScaledVector(e,t).addScaledVector(x,Math.cos(g)*R).addScaledVector(y,Math.sin(g)*R);a.setXYZ(v,p.x,p.y,p.z)}}return a};
 const nom=(so,k)=>so.o.children.find(x=>x.name===k);
 return{piel:C,viste(so,{casco=true,coraza=true,grebas=true,capa=true,calzado=grebas}={}){const[c,me]=so.o.children,cu=C.pon(so),nada=!(casco||coraza||grebas||calzado);so.lleva={casco,coraza,grebas,capa,calzado};
   if(!so.ropa){// la primera vez: se crean las mallas. Después solo cambia qué triángulos se dibujan
    c.name='armadura';me.name='metal';cu.name='piel';for(const[x,l]of[[c,c.geometry.index.array],[me,me.geometry.index.array]]){const g=new T.BufferGeometry(),g0=x.geometry;for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);if(x===me)g.setAttribute('position',ciñe(g0));g.setIndex(new T.BufferAttribute(new l.constructor(l.length),1));x.userData.entera=g0;x.userData.propia=g}
    const r=so.ropa=new T.Mesh(G,conPiel(new T.MeshStandardMaterial({vertexColors:true,metalness:0,envMapIntensity:1.2,side:2}),'ropa',so.tex,{f:s=>{s.uniforms.moj=C.un.moj;LANA(s)}}));r.name='ropa';r.customDepthMaterial=conPiel(new T.MeshDepthMaterial({side:2}),'fondo-ropa',so.tex,{f:s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;'+FALDA_V).replace('#include <project_vertex>','if(aQ.y>.5)falda(transformed);\n#include <project_vertex>')}});r.userData.ve=tramos(r,G,{desde:M.movil?2.9:4.6,cerca:D.ind.grupos,lejos:D.ind.lejos,sombra:D.ind.sombra});
    const h=so.pelo=PE.malla(so);h.name='pelo';h.userData.ve=tramos(h,GP,{desde:1e9,extra:GP.index.array.length+D.ind.manto,cerca:D.ind.pelo,lejos:D.ind.pelo,sombra:[['pelo',0,D.ind.manto]]});for(const x of[r,h]){x.frustumCulled=false;x.castShadow=x.receiveShadow=true;so.o.add(x)}}
   const pon=(x,f)=>{const I=x.userData.entera.index.array,g=x.userData.propia,ix=g.index;let o=0;for(let i=0;i<I.length;i+=3)if(f(i,I)){ix.array[o++]=I[i];ix.array[o++]=I[i+1];ix.array[o++]=I[i+2]}ix.needsUpdate=true;g.setDrawRange(0,o);x.geometry=g;return o};
   pon(c,i=>{const z=Z[i/3];return z===1&&casco||z===2&&coraza||z===3&&grebas||z===9&&calzado});c.visible=!nada;const y=me.userData.entera.attributes.position.array;pon(me,(i,I)=>capa||y[I[i]*3+1]<1.34);
   // los forros que añade objetos.js comparten la malla de la armadura: siguen su suerte
   for(const x of so.o.children)if(x!==c&&(x.geometry===c.userData.entera||x.userData.deRopa)){x.geometry=c.geometry;x.userData.deRopa=1;x.visible=!nada}
   cu.userData.ve(k=>k==='caderas'?false:k==='espinillas'?!grebas:k==='pies'?!calzado:k==='orejas'?!casco:k==='pecho'?!coraza:true);
   so.ropa.userData.ve(()=>!coraza);so.pelo.userData.ve(k=>k==='barba'||!casco);
   // los broches de los hombros se van con la capa
   for(const x of so.o.children)if(x.material?.customProgramCacheKey?.()==='capa')x.material.visible=capa}}}
