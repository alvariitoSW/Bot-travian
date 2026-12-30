// El cuerpo del soldado: brazos, manos con dedos, piernas, pies y cara, con su piel pintada. Se hornea en horno/ropa (datos/piel.json, .bin y las dos hojas).
//   const C=await piel(M,lee);C.pon(so)   → so.cuerpo (la malla) y so.mano={L,R}: cuánto agarra, cierra o abre cada mano, de 0 a 1. Sin pedir nada, cuelga suelta.
import * as T from 'three';import {abre} from './datos.js';
const NH=36,DED=15,{min,max,sin,abs}=Math;
/** poros y celdas de la piel de muy cerca: una loseta de dos centímetros, hecha al abrir */
function poros(){const L=256,H=new Float32Array(L*L),P=[],R=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(4711);for(let i=0;i<560;i++)P.push([R()*L,R()*L,.6+R()*.8]);const C=32,G=Array.from({length:64},()=>[]);P.forEach(p=>G[(p[1]/C|0)*8+(p[0]/C|0)].push(p));
 for(let y=0;y<L;y++)for(let x=0;x<L;x++){let a=1e9,b=1e9;const cx=x/C|0,cy=y/C|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const p of G[((cy+j+8)%8)*8+(cx+i+8)%8]){let dx=abs(p[0]-x),dy=abs(p[1]-y);dx=min(dx,L-dx);dy=min(dy,L-dy);const d=Math.hypot(dx,dy)*p[2];if(d<a){b=a;a=d}else if(d<b)b=d}H[y*L+x]=min(1,(b-a)/3.2)*.75-Math.exp(-a*a*.55)*.55}
 const Z=new Uint8Array(L*L*4);for(let y=0;y<L;y++)for(let x=0;x<L;x++){const q=(i,j)=>H[((y+j+L)%L)*L+(x+i+L)%L],dx=(q(-1,0)-q(1,0))*.9,dy=(q(0,-1)-q(0,1))*.9,n=Math.hypot(dx,dy,1),k=(y*L+x)*4;Z[k]=127.5+127.5*dx/n;Z[k+1]=127.5+127.5*dy/n;Z[k+2]=127.5+127.5/n;Z[k+3]=255*(.5+.5*H[y*L+x])}
 const t=new T.DataTexture(Z,L,L);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
/** la piel deja pasar algo de luz: donde empieza la sombra se pone roja. Sirve para el sol, la luna y el fuego */
export const LUZ_PIEL=T.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 pasa=clamp((vec3(dot(geometryNormal,directLight.direction))+vec3(.34,.11,.05)*PIEL_)/(1.+vec3(.34,.11,.05)*PIEL_),0.,1.);').replace('vec3 irradiance = dotNL * directLight.color;','vec3 irradiance = dotNL * directLight.color;\n\tvec3 difusa=pasa * directLight.color;').replace('reflectedLight.directDiffuse += irradiance *','reflectedLight.directDiffuse += difusa *');
export async function piel(M,lee){const D=await abre(lee,'piel'),G=D.geo('piel'),todo=G.index.array,{conPiel,fondo,tHue}=M.piel,ma=D.ind.manos,un={moj:{value:0},por:{value:M.movil?null:poros()}};
 const foto=async(f,s)=>{const b=new Blob([await lee('piel'+f+'.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil)im=await createImageBitmap(b,{...op,resizeWidth:im.width/2,resizeHeight:im.height/2,resizeQuality:'high'});const t=new T.Texture(im);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t},[c,n]=await Promise.all([foto('_c',true),foto('_n',false)]);
 const vivo=s=>{Object.assign(s.uniforms,{moj:un.moj,porN:un.por});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying vec3 vCu;varying float vTe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCu=position;vTe=aQ.y*255.;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#define PIEL_ 1.
varying vec3 vCu;varying float vTe;uniform float moj;uniform sampler2D porN;
float aR(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aR(i),aR(i+vec3(1,0,0)),f.x),mix(aR(i+vec3(0,1,0)),aR(i+vec3(1,1,0)),f.x),f.y),mix(mix(aR(i+vec3(0,0,1)),aR(i+vec3(1,0,1)),f.x),mix(aR(i+vec3(0,1,1)),aR(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <lights_physical_pars_fragment>',LUZ_PIEL)
   // cada lado, distinto: el ruido va por el cuerpo y no por la hoja, que es la misma para los dos brazos
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat r1=rui(vCu*13.),r2=rui(vCu*47.);diffuseColor.rgb*=.90+.13*r1+.09*r2;diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.72,.70),moj*.7);')
   .replace('#include <roughnessmap_fragment>',`float osc=dot(diffuseColor.rgb,vec3(.333));float roughnessFactor=mix(.56-.10*r2+.16*smoothstep(.07,.03,osc),.20+.18*r2,moj);`)
   .replace('#include <normal_fragment_maps>',`{vec3 mN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mN.xy*=normalScale;${M.movil?'':'vec4 pN=texture2D(porN,vNormalMapUv*vTe);mN.xy+=(pN.xy*2.-1.)*.42;diffuseColor.rgb*=.93+.14*pN.a;'}normal=normalize(tbn*mN);}`)};
 const mat=(so)=>{const m=conPiel(new T.MeshStandardMaterial({map:c,normalMap:n,normalScale:new T.Vector2(1,1),metalness:0,roughness:1,envMapIntensity:1.05,side:2}),'piel',so.tex2,{f:vivo});return m};
 // ---- los dedos: cada postura es un giro por hueso; se mezclan y se encadenan desde la muñeca ----
 const wr={L:D.ind.huesos.indexOf('wrist.L'),R:D.ind.huesos.indexOf('wrist.R')},Q=new T.Quaternion(),X=new T.Quaternion(),PO={};for(const l of['L','R']){PO[l]={};for(const k in ma[l].p)PO[l][k]=ma[l].p[k].map(q=>new T.Quaternion(...q))}
 const mA=new Float32Array(12),mB=new Float32Array(12),por_=(a,b,o)=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++)o[i*4+j]=a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0)};
 function dedos(so,Mz,Z,dt,s){for(const l of['L','R']){const m=so.mano[l],e=m.e??={ag:0,pu:0,ab:0},k=1-Math.exp(-dt*(m.prisa||11)),co=s?.v!==undefined?max(0,min(1,(s.v-2.2)/2.6)):0;e.ag+=((m.agarra||0)-e.ag)*k;e.pu+=(max(m.puno||0,co*.55*(1-(m.agarra||0)))-e.pu)*k;e.ab+=((m.abierta||0)-e.ab)*k;m.t=(m.t||(l==='L'?2:0))+dt;
   const b=(l==='L'?0:DED)+NH,w0=wr[l]*12,J=ma[l].j,P=PO[l];for(let f=0;f<5;f++){mA.set(Mz.subarray(w0,w0+12));for(let i=0;i<3;i++){const h=f*3+i,j=J[h];Q.copy(P.suelta[h]);if(i<2)Q.slerp(P.puno[h],.06+.05*sin(m.t*(.7+.13*f)+f*1.7));if(e.ab>.004)Q.slerp(P.abierta[h],e.ab);if(e.pu>.004)Q.slerp(P.puno[h],e.pu);if(e.ag>.004)Q.slerp(P.agarra[h],e.ag);if(m.q){const u=m.q[(f+4)%5];if(u>0)Q.slerp(P.puno[h],min(1,u/1.35));else Q.slerp(P.abierta[h],min(1,-u/.32))}
     const{x,y,z,w}=Q,a=1-2*(y*y+z*z),b_=2*(x*y-z*w),c_=2*(x*z+y*w),d=2*(x*y+z*w),e_=1-2*(x*x+z*z),f_=2*(y*z-x*w),g=2*(x*z-y*w),h_=2*(y*z+x*w),i_=1-2*(x*x+y*y);mB[0]=a;mB[1]=b_;mB[2]=c_;mB[3]=j[0]-a*j[0]-b_*j[1]-c_*j[2];mB[4]=d;mB[5]=e_;mB[6]=f_;mB[7]=j[1]-d*j[0]-e_*j[1]-f_*j[2];mB[8]=g;mB[9]=h_;mB[10]=i_;mB[11]=j[2]-g*j[0]-h_*j[1]-i_*j[2];
     const o=Z.subarray((b+h)*12,(b+h)*12+12);por_(mA,mB,o);mA.set(o)}}}}
 const nu=new T.Vector3(),mu=new T.Vector3(),fx=new T.Vector3(),fy=new T.Vector3(),fz=new T.Vector3();
 return{un,muñeca:D.ind.muñeca,grupos:D.ind.grupos,
  /** los puntos del antebrazo de un lado, en reposo */
  brazo(l){const p=G.attributes.position,s=new Set(),O=[];for(const[k,a,c]of D.ind.grupos)if(k==='brazos')for(let i=0;i<c;i++){const v=todo[a+i];if(!s.has(v)&&p.getX(v)*(l==='L'?1:-1)>.36){s.add(v);O.push(p.getX(v),p.getY(v),p.getZ(v))}}return O},
  /** un brazo suelto, para cuando se mira con sus ojos: muñeca en su sitio, dedos hacia +z, dorso hacia +y. dedos([índice, corazón, anular, meñique, pulgar]): más, se cierran; menos, se estiran */
  suelto(izq=false){const l=izq?'L':'R',s=izq?1:-1,J=ma[l].j,p=G.attributes.position,I=[],tex2=tHue((NH+2*DED)*3),so={tex2,mano:{L:{},R:{}}},Mz=new Float32Array(NH*12),Z=tex2.image.data;for(const[k,a,c]of D.ind.grupos)if(k==='manos'||k==='brazos'||k==='hombros')for(let i=0;i<c;i+=3)if(p.getX(todo[a+i])*s>0)I.push(todo[a+i],todo[a+i+1],todo[a+i+2]);
   const g=G.clone();g.setIndex(I);const o=new T.Mesh(g,mat(so));o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.customDepthMaterial=fondo(tex2);
   nu.set(0,0,0);for(const f of[1,2,3,4])nu.add(fx.fromArray(J[f*3]));nu.multiplyScalar(.25);mu.fromArray(D.ind.muñeca[l]);fz.subVectors(nu,mu).normalize();fx.subVectors(mu.fromArray(J[3]),nu.fromArray(J[12]));if(izq)fx.negate();fx.addScaledVector(fz,-fx.dot(fz)).normalize();fy.crossVectors(fz,fx);
   const R=new T.Matrix4().makeBasis(fx,fy,fz).transpose(),w=mu.fromArray(D.ind.muñeca[l]).applyMatrix4(R);R.setPosition(-w.x,.031-w.y,-.056-w.z);const e=R.elements,m=[e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]];for(let i=0;i<NH;i++){Mz.set(m,i*12);Z.set(m,i*12)}
   const pon_=q=>{so.mano[l].q=q;dedos(so,Mz,Z,9);tex2.needsUpdate=true};pon_([0,0,0,0,0]);return{o,dedos:pon_,tira(){o.removeFromParent();g.dispose();o.material.dispose();tex2.dispose()}}},
  trozo(f){const I=[];for(const[k,a,c]of D.ind.grupos)if(f(k))for(let i=0;i<c;i++)I.push(todo[a+i]);return I},
  pon(so){if(so.cuerpo)return so.cuerpo;so.tex2=tHue((NH+2*DED)*3);so.mano={L:{},R:{}};const Z=so.tex2.image.data,g=G.clone(),m=so.cuerpo=new T.Mesh(g,mat(so));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=fondo(so.tex2);so.o.add(m);let t0=0;
   const tras=s=>{const t=performance.now()/1000,dt=min(.1,max(0,t-t0));t0=t;Z.set(so.Mz.subarray(0,NH*12));dedos(so,so.Mz,Z,so.manoDt||dt,s);so.tex2.needsUpdate=true},v0=so.viste,p0=so.pon;
   so.viste=(s,t)=>{v0.call(so,s,t);tras(s)};so.pon=(...a)=>{p0.apply(so,a);tras()};
   /** el palo que lleva en el puño: punto y dirección, en el mundo */
   so.puño=(l,p,d)=>{const i=wr[l]*12,z=so.Mz,q=ma[l].agarre,f=(o,x,y,w,u)=>o.set(z[i]*x+z[i+1]*y+z[i+2]*w+z[i+3]*u,z[i+4]*x+z[i+5]*y+z[i+6]*w+z[i+7]*u,z[i+8]*x+z[i+9]*y+z[i+10]*w+z[i+11]*u);so.o.updateMatrixWorld();f(p,q[0],q[1],q[2],1).applyMatrix4(so.o.matrixWorld);if(d)f(d,q[3],q[4],q[5],0).transformDirection(so.o.matrixWorld);return p};
   tras();return m}}}
