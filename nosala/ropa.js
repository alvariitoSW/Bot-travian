// La ropa del soldado por piezas: sin la coraza se le ve la túnica de lana, y sin las grebas, las piernas. Se hornea en horno/ropa (datos/ropa.json y .bin).
//   const R=await ropa(M,lee); R.viste(so,{casco:true,coraza:false,grebas:false,capa:false})   so = M.soldado(). Con las tres piezas puestas, es el soldado de siempre.
import * as T from 'three';import {abre} from './datos.js';
const LANA=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying float vTi;varying vec3 vCu,vMe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTi=aQ.x;vMe=aQ.yzw;vCu=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vTi;varying vec3 vCu,vMe;
float aR(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aR(i),aR(i+vec3(1,0,0)),f.x),mix(aR(i+vec3(0,1,0)),aR(i+vec3(1,1,0)),f.x),f.y),mix(mix(aR(i+vec3(0,0,1)),aR(i+vec3(1,0,1)),f.x),mix(aR(i+vec3(0,1,1)),aR(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  // tipos (aQ.x): 0 lana · .25 pelo · .5 cuero · .75 ojo · 1 piel. La lana, gastada y con cercos de sal hacia abajo; la piel, con manchas y polvo en las espinillas
  .replace('#include <color_fragment>',`#include <color_fragment>
float r1=rui(vCu*17.),r2=rui(vCu*61.),r3=rui(vCu*210.),heb=0.;
if(vTi<.12){float sal=smoothstep(.50,.72,r1*.6+r2*.4)*smoothstep(1.02,.70,vCu.y);diffuseColor.rgb*=.62+.50*r1+.22*r2+.16*r3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.235,.19),sal*.34);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.018,.014),smoothstep(.60,.80,rui(vCu*9.+7.))*.45);}
else if(vTi<.38){heb=vMe.z>0.?rui(vec3(vMe.x*9.+vMe.z*90.,vMe.y*1.3,vMe.z*30.)):r3;diffuseColor.rgb*=.45+1.1*heb;}
else if(vTi>.62&&vTi<.88);
else if(vTi>.88){float po=smoothstep(.46,.72,r1*.5+r2*.5)*smoothstep(.62,.20,vCu.y);diffuseColor.rgb*=.74+.26*r1+.18*r2+.10*r3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.29,.19),po*.38);}
else diffuseColor.rgb*=.6+.5*r2+.3*r3;
if(!gl_FrontFacing)diffuseColor.rgb*=vTi<.12?.42:.8;`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float h_=vTi<.12?r3*.0011+r2*.0016:vTi<.38?heb*.0022:vTi>.62&&vTi<.88?0.:vCu.y>1.4?r3*.00045+r2*.0003:r3*.0004+r2*.0008;vec3 X_=dFdx(-vViewPosition),Y_=dFdy(-vViewPosition),A_=cross(Y_,normal),B_=cross(normal,X_);float d_=dot(X_,A_);vec3 g_=sign(d_)*(dFdx(h_)*A_+dFdy(h_)*B_);normal=normalize(abs(d_)*normal-g_);}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=vTi<.12?.94:vTi<.38?.62-.2*heb:vTi<.62?.55:vTi<.88?.07:.60+.2*r2;')};
/** piezas de cada triángulo del cuerpo: 0 siempre · 1 casco · 2 coraza, faldellín y mangas · 3 grebas · 4 rodilla, que va con la pierna · 5 cuello, que va con el escote · 6 cara de debajo del casco, sin nuca ni frente */
export async function ropa(M,lee){const D=await abre(lee,'ropa'),bin=await lee('ropa.bin'),[p,n]=D.ind.piezas,Z=new Uint8Array(bin,p,n),G=D.geo('ropa'),todo=G.index.array,{conPiel,fondo}=M.piel;
 const trozo=(g,f)=>{const I=[];for(const[k,a,c]of D.ind.grupos)if(f(k))for(let i=0;i<c;i++)I.push(todo[a+i]);const o=g.clone();o.setIndex(I);return o};
 return{viste(so,{casco=true,coraza=true,grebas=true,capa=true}={}){const c=so.o.children[0],g0=c.userData.entera??=c.geometry,me=so.o.children[1],m0=me.userData.entera??=me.geometry;
   const v=z=>!(z===1&&!casco||(z===2||z===5)&&!coraza||(z===3||z===4)&&!grebas||z===6&&!casco),I=g0.index.array,L=[];for(let i=0;i<n;i++)if(v(Z[i]))L.push(I[i*3],I[i*3+1],I[i*3+2]);const g=g0.clone();g.setIndex(L);c.geometry=g;for(const x of so.o.children)if(x!==c&&(x.geometry===g0||x.userData.deRopa)){x.geometry=g;x.userData.deRopa=1}
   // los broches de los hombros se van con la capa
   for(const x of so.o.children)if(x.material?.customProgramCacheKey?.()==='capa')x.material.visible=capa;
   const y=m0.attributes.position.array,J=m0.index.array,K=[];for(let i=0;i<J.length;i+=3)if(capa||y[J[i]*3+1]<1.34)K.push(J[i],J[i+1],J[i+2]);const h=m0.clone();h.setIndex(K);me.geometry=h;
   let r=so.ropa;if(r){so.o.remove(r);r.geometry.dispose()}so.ropa=null;const q=k=>k==='piel'?!grebas:/^(cara|pelo|ojos)$/.test(k)?!casco:!coraza;if(coraza&&grebas&&casco)return;
   r=so.ropa=new T.Mesh(trozo(G,q),conPiel(new T.MeshStandardMaterial({vertexColors:true,metalness:0,envMapIntensity:1.2,side:2}),'ropa',so.tex,{f:LANA}));r.frustumCulled=false;r.castShadow=r.receiveShadow=true;r.customDepthMaterial=fondo(so.tex);so.o.add(r)}}}
