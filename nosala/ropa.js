// La ropa del soldado por piezas: sin la coraza se le ve la túnica de lana, y sin las grebas, las piernas. Se hornea en horno/ropa (datos/ropa.json y .bin).
//   const R=await ropa(M,lee);R.viste(so,{casco:true,coraza:false,grebas:false,capa:false})   so = M.soldado(). El cuerpo de debajo (brazos, manos, piernas y cara) lo pone piel.js, con armadura y sin ella.
import * as T from 'three';import {abre} from './datos.js';import {piel,MOJDE} from './piel.js';import {fina} from './sombra.js';import {protagonista,SALE,TONO} from './nuevo.js';import {entalla,acompaña} from './entalla.js';
const LANA=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;uniform float mojH[36];varying float vTi,vMoj;varying vec3 vCu,vMe;varying vec2 vHi;\n'+MOJDE).replace('#include <begin_vertex>','#include <begin_vertex>\nvTi=aQ.x;vMe=aQ.yzw;vCu=position;vHi=uv;vMoj=(aW.x*mojDe(aI.x)+aW.y*mojDe(aI.y))/max(aW.x+aW.y,1e-4);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vTi,vMoj;varying vec3 vCu,vMe;varying vec2 vHi;uniform float moj;
float aR(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aR(i),aR(i+vec3(1,0,0)),f.x),mix(aR(i+vec3(0,1,0)),aR(i+vec3(1,1,0)),f.x),f.y),mix(mix(aR(i+vec3(0,0,1)),aR(i+vec3(1,0,1)),f.x),mix(aR(i+vec3(0,1,1)),aR(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
  // tipos (aQ.x): 0 lana · .25 pelo · .5 cuero · .75 ojo · 1 piel. La lana, gastada y con cercos de sal hacia abajo; la piel, con manchas y polvo en las espinillas
  .replace('#include <color_fragment>',`#include <color_fragment>
float r1=rui(vCu*17.),r2=rui(vCu*61.),r3=rui(vCu*210.),heb=0.,hil=0.,nud=0.,m_=max(moj,vMoj>.001?smoothstep(.05,.92,vMoj+(r1-.5)*.26):0.);
if(vTi<.12){// hilo grueso de lana: la trama se ve de cerca; de lejos quedan las vetas del hilado
 vec2 h_=vHi/.0019,w_=fwidth(h_);float cr=mod(floor(h_.x)+floor(h_.y),2.);hil=(mix(abs(sin(3.1416*h_.x)),abs(sin(3.1416*h_.y)),cr)-.6)*smoothstep(.75,.25,max(w_.x,w_.y));nud=rui(vec3(vHi.x*640.,vHi.y*34.,3.))*.5+rui(vec3(vHi.x*30.,vHi.y*640.,9.))*.5;diffuseColor.rgb*=(1.+.55*hil)*(.72+.56*nud);float sal=smoothstep(.50,.72,r1*.6+r2*.4)*smoothstep(1.02,.70,vCu.y);diffuseColor.rgb*=.62+.50*r1+.22*r2+.16*r3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.235,.19),sal*.34);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.018,.014),smoothstep(.60,.80,rui(vCu*9.+7.))*.45);}
else if(vTi<.38){heb=vMe.z>0.?rui(vec3(vMe.x*9.+vMe.z*90.,vMe.y*1.3,vMe.z*30.)):r3;diffuseColor.rgb*=.62+.75*heb;}
else if(vTi>.62&&vTi<.88);
else if(vTi>.88){float po=smoothstep(.46,.72,r1*.5+r2*.5)*smoothstep(.62,.20,vCu.y);diffuseColor.rgb*=.74+.26*r1+.18*r2+.10*r3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.29,.19),po*.38);}
else diffuseColor.rgb*=.6+.5*r2+.3*r3;
if(!gl_FrontFacing)diffuseColor.rgb*=vTi<.12?.42:.8;
if(vTi<.62){float bor=smoothstep(.02,.32,m_)*smoothstep(.88,.32,m_);diffuseColor.rgb*=vTi<.12?mix(vec3(1.),vec3(.48,.31,.28),m_)*(1.-.10*bor):vec3(mix(1.,vTi<.38?.48:.56,m_));}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float h_=vTi<.12?r3*.0009+r2*.0014+nud*.0009+hil*.00055:vTi<.38?heb*.0022:vTi>.62&&vTi<.88?0.:vCu.y>1.4?r3*.00045+r2*.0003:r3*.0004+r2*.0008;vec3 X_=dFdx(-vViewPosition),Y_=dFdy(-vViewPosition),A_=cross(Y_,normal),B_=cross(normal,X_);float d_=dot(X_,A_);vec3 g_=sign(d_)*(dFdx(h_)*A_+dFdy(h_)*B_);normal=normalize(abs(d_)*normal-g_);}`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(vTi>.12&&vTi<.38){material.specularColor*=mix(.30,.68,m_);material.specularF90=mix(.25,.42,m_);}\nelse if(vTi<.12&&m_>.001){material.specularF90=mix(material.specularF90,.40,m_);}')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=vTi<.12?mix(.95,.64,m_):vTi<.38?mix(.74-.16*heb,.34,m_):vTi<.62?mix(.55,.28,m_):vTi<.88?.07:.60+.2*r2;')};
/** qué lleva puesto en cada sitio: en el barco, todo; el mar se lo quita */
export const LLEVA={barco:{},isla:{casco:false,coraza:false,grebas:false,prota:true}};
/** el armario, que se abre una sola vez por escena */
export const armario=(M,lee)=>M.armario??=ropa(M,lee).then(R=>M.vestuario=R);
/** piezas de cada triángulo del cuerpo viejo: 0 siempre · 1 casco · 2 coraza, faldellín y mangas · 3 grebas · 4 a 9 la piel, que ahora es la de piel.js (9, los pies con sandalias, se quedan si va calzado) */
export async function ropa(M,lee){const[D,C,bin,PR]=await Promise.all([abre(lee,'ropa'),piel(M,lee),lee('ropa.bin'),SALE?lee('mov.json').then(b=>protagonista(M,lee,JSON.parse(new TextDecoder().decode(b)))):null]),[p,n]=D.ind.piezas,Z=new Uint8Array(bin,p,n),G=D.geo('ropa'),todo=G.index.array,{conPiel,fondo}=M.piel;
 const trozo=(g,f)=>{const I=[];for(const[k,a,c]of D.ind.grupos)if(f(k))for(let i=0;i<c;i++)I.push(todo[a+i]);const o=g.clone();o.setIndex(I);return o};
 // las muñequeras se hicieron para un brazo más gordo: se ciñen al de ahora
 const hu=M.D.ind.huesos,ciñe=g=>{const a=g.attributes.position.clone(),I=g.attributes.aI.array,W=g.attributes.aW.array,c=new T.Vector3(),e=new T.Vector3(),p=new T.Vector3();for(const l of['L','R']){const b=hu.indexOf('lowerarm02.'+l),V=[];c.set(0,0,0);for(let v=0;v<a.count;v++){let k=0;for(let i=1;i<4;i++)if(W[v*4+i]>W[v*4+k])k=i;if(I[v*4+k]!==b)continue;p.fromBufferAttribute(a,v);if(p.y>1.04&&p.y<1.15&&Math.abs(p.x)>.41&&Math.abs(p.x)<.51&&p.z>.10&&p.z<.23){V.push(v);c.add(p)}}if(!V.length)continue;c.divideScalar(V.length);e.fromArray(C.muñeca[l]).sub(c).normalize();// a cada punto, el radio de la piel que tiene debajo
  const B=C.brazo(l),x=new T.Vector3(1,0,0).addScaledVector(e,-e.x).normalize(),y=new T.Vector3().crossVectors(e,x),cil=q=>{const t=q.dot(e),u=q.dot(x),w=q.dot(y);return[t,Math.atan2(w,u),Math.hypot(u,w)]};c.addScaledVector(e,-c.clone().sub(p.fromArray(C.muñeca[l])).dot(e));/* el eje, por el centro del antebrazo */const L=[];for(let i=0;i<B.length;i+=3){p.set(B[i],B[i+1],B[i+2]).sub(c);if(Math.abs(p.dot(e))<.16)L.push(p.clone())}const m=new T.Vector3();for(const q of L)m.add(q);m.divideScalar(L.length);m.addScaledVector(e,-m.dot(e));c.add(m);const S=L.map(q=>cil(q.sub(m)));
  for(const v of V){const[t,g,r]=cil(p.fromBufferAttribute(a,v).sub(c));let s=0,w=0;for(let j=1;j<9&&w<.01;j*=1.6){s=w=0;for(const q of S){const da=Math.atan2(Math.sin(q[1]-g),Math.cos(q[1]-g)),k=Math.exp(-(((q[0]-t)/.010/j)**2)-(da/.30/j)**2);s+=k*q[2];w+=k}}const R=s/w+.0035+Math.max(0,Math.min(.003,(r-.036)*.2));p.copy(c).addScaledVector(e,t).addScaledVector(x,Math.cos(g)*R).addScaledVector(y,Math.sin(g)*R);a.setXYZ(v,p.x,p.y,p.z)}}return a};
 // la túnica se hizo para el cuerpo de siempre: al nuevo se le entalla una vez, al abrir
 const tun=k=>!/^(ojos|barba|pelo)$/.test(k),G2=PR&&(()=>{const g=trozo(G,tun);const a=g.attributes,b=PR.g.attributes,p=entalla(a.position.array,g.index.array,b.position.array,b.normal.array);g.setAttribute('position',new T.BufferAttribute(p,3));acompaña(p,a.normal.array,g.index.array,a.aI.array,a.aW.array,b.position.array,b.normal.array,b.aI.array,b.aW.array);return g})();
 if(PR)C.un.tono=TONO;
 return{piel:C,prota:PR,viste(so,{casco=true,coraza=true,grebas=true,capa=true,calzado=grebas,prota=false}={}){const c=so.o.children[0],g0=c.userData.entera??=c.geometry,me=so.o.children[1],m0=me.userData.entera??=me.geometry,cu=C.pon(so);so.lleva={casco,coraza,grebas,capa,calzado};
   const v=z=>z<1||z===1&&casco||z===2&&coraza||z===3&&grebas||z===9&&calzado,I=g0.index.array,L=[];for(let i=0;i<n;i++)if(v(Z[i]))L.push(I[i*3],I[i*3+1],I[i*3+2]);const g=g0.clone();g.setIndex(L);c.geometry=g;for(const x of so.o.children)if(x!==c&&x!==cu&&(x.geometry===g0||x.userData.deRopa)){x.geometry=g;x.userData.deRopa=1}
   cu.geometry.setIndex(C.trozo(k=>k==='brazos'||k==='manos'||k==='muslos'||k==='cara'||k==='espinillas'&&!grebas||k==='pies'&&!calzado||(k==='pecho'||k==='caderas')&&!coraza));
   // los broches de los hombros se van con la capa
   for(const x of so.o.children)if(x.material?.customProgramCacheKey?.()==='capa')x.material.visible=capa;
   const y=m0.attributes.position.array,J=m0.index.array,K=[];for(let i=0;i<J.length;i+=3)if(capa||y[J[i]*3+1]<1.34)K.push(J[i],J[i+1],J[i+2]);const h=m0.clone();h.setIndex(K);if(!me.userData.ajusta)me.userData.ajusta=ciñe(m0);h.setAttribute('position',me.userData.ajusta);me.geometry=h;
   if(PR&&prota&&!so.nuevo){const nv=so.nuevo=PR.pon(so,C.moja);so.otra=nv.otra;const v0=so.viste,p0=so.pon;so.viste=(s,t)=>{v0.call(so,s,t);nv.sigue()};so.pon=(...a)=>{p0.apply(so,a);nv.sigue()}}
   const tr=PR&&prota?so.nuevo.tx:so.tex;/* la túnica, con los huesos de quien la lleva */
   let r=so.ropa;if(r){so.o.remove(r);r.geometry.dispose()}
   r=so.ropa=new T.Mesh(G2&&prota?G2.clone():trozo(G,k=>k==='ojos'||k==='barba'||(k==='pelo'?!casco:!coraza)),conPiel(new T.MeshStandardMaterial({vertexColors:true,metalness:0,envMapIntensity:1.2,side:2}),'ropa',tr,{f:s=>{s.uniforms.moj=C.un.moj;s.uniforms.mojH=C.un.mojH;LANA(s)}}));r.frustumCulled=false;r.castShadow=r.receiveShadow=true;r.customDepthMaterial=fondo(tr);fina(r);so.o.add(r);
   if(so.nuevo){so.nuevo.m.visible=prota;if(prota)c.visible=cu.visible=me.visible=false}}}}
