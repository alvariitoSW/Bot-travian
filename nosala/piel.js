// El cuerpo del soldado: brazos, manos con dedos, piernas, pies y cara, con su piel pintada. Se hornea en horno/ropa (datos/piel.json, .bin y las dos hojas).
//   const C=await piel(M,lee);C.pon(so)   → so.cuerpo (la malla) y so.mano={L,R}: lo que el capítulo pide a cada mano (dedos.js). Sin pedir nada, viven solas.
//   so.malla = lo que pide tacto() (tacto.js), para cerrar los dedos hasta tocar la pieza
import * as T from 'three';import {abre} from './datos.js';import {dedos} from './dedos.js';import {fina} from './sombra.js';import {dedosPie,calza} from './cuerpo.js';import {bisagra} from './mov.js';
/** talón, bola y punta de cada pie en reposo: los mismos de los movimientos (datos/mov.json, suela) */
const SUELA={L:[[.205,.017,-.1],[.248,.004,.075],[.256,.008,.15]],R:[[-.127,.014,-.1],[-.179,.004,.075],[-.193,.006,.145]]};
/** huesos: los del soldado, los dedos de las manos y los de los pies */
const NH=36,DED=15,HT=NH+2*DED+2,{min,max,sin,abs}=Math;
/** poros y celdas de la piel de muy cerca: una loseta de dos centímetros, hecha al abrir */
function poros(){const L=256,H=new Float32Array(L*L),P=[],R=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(4711);for(let i=0;i<560;i++)P.push([R()*L,R()*L,.6+R()*.8]);const C=32,G=Array.from({length:64},()=>[]);P.forEach(p=>G[(p[1]/C|0)*8+(p[0]/C|0)].push(p));
 for(let y=0;y<L;y++)for(let x=0;x<L;x++){let a=1e9,b=1e9;const cx=x/C|0,cy=y/C|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)for(const p of G[((cy+j+8)%8)*8+(cx+i+8)%8]){let dx=abs(p[0]-x),dy=abs(p[1]-y);dx=min(dx,L-dx);dy=min(dy,L-dy);const d=Math.hypot(dx,dy)*p[2];if(d<a){b=a;a=d}else if(d<b)b=d}H[y*L+x]=min(1,(b-a)/3.2)*.75-Math.exp(-a*a*.55)*.55}
 const Z=new Uint8Array(L*L*4);for(let y=0;y<L;y++)for(let x=0;x<L;x++){const q=(i,j)=>H[((y+j+L)%L)*L+(x+i+L)%L],dx=(q(-1,0)-q(1,0))*.9,dy=(q(0,-1)-q(0,1))*.9,n=Math.hypot(dx,dy,1),k=(y*L+x)*4;Z[k]=127.5+127.5*dx/n;Z[k+1]=127.5+127.5*dy/n;Z[k+2]=127.5+127.5/n;Z[k+3]=255*(.5+.5*H[y*L+x])}
 const t=new T.DataTexture(Z,L,L);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
/** la piel deja pasar algo de luz: donde empieza la sombra se pone roja. Sirve para el sol, la luna y el fuego */
export const LUZ_PIEL=T.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float dotNL = saturate( dot( geometryNormal, directLight.direction ) );\n\tvec3 pasa=clamp((vec3(dot(geometryNormal,directLight.direction))+vec3(.34,.11,.05)*PIEL_)/(1.+vec3(.34,.11,.05)*PIEL_),0.,1.);').replace('vec3 irradiance = dotNL * directLight.color;','vec3 irradiance = dotNL * directLight.color;\n\tvec3 difusa=pasa * directLight.color;').replace('reflectedLight.directDiffuse += irradiance *','reflectedLight.directDiffuse += difusa *');
/** de qué hueso es el agua de cada sitio: los dedos, su mano; los de los pies, su pie; las piezas de las junturas, el hueso que sigue */
export const MOJDE='float mojDe(float x){int k=int(x+.5);if(k>=68){int q=k-68;k=q<1?24:q<2?22:q<3?20:q<4?4:q<5?31:q<6?29:q<7?27:10;}else if(k==67)k=12;else if(k==66)k=6;else if(k>=51)k=31;else if(k>=36)k=24;return mojH[clamp(k,0,35)];}';
export async function piel(M,lee){const D=await abre(lee,'piel'),G=D.geo('piel'),todo=G.index.array,{conPiel,fondo,tHue}=M.piel,ma=D.ind.manos,un={moj:{value:0},mojH:{value:new Float32Array(36)},por:{value:M.movil?null:poros()}};
 const foto=async(f,s)=>{const b=new Blob([await lee('piel'+f+'.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil)im=await createImageBitmap(b,{...op,resizeWidth:im.width/2,resizeHeight:im.height/2,resizeQuality:'high'});const t=new T.Texture(im);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t},[c,n]=await Promise.all([foto('_c',true),foto('_n',false)]);
 const vivo=s=>{Object.assign(s.uniforms,{moj:un.moj,mojH:un.mojH,porN:un.por});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;uniform float mojH[36];varying vec3 vCu;varying float vTe,vMoj;\nfloat mojDe(float idx){int k=int(idx+.5);if(k>=67)k=12;else if(k==66)k=6;else if(k>=51)k=31;else if(k>=36)k=24;return mojH[clamp(k,0,35)];}').replace('#include <begin_vertex>','#include <begin_vertex>\nvCu=position;vTe=aQ.y*255.;vMoj=(aW.x*mojDe(aI.x)+aW.y*mojDe(aI.y))/max(aW.x+aW.y,1e-4);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#define PIEL_ 1.
varying vec3 vCu;varying float vTe,vMoj;uniform float moj;uniform sampler2D porN;
float aR(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aR(i),aR(i+vec3(1,0,0)),f.x),mix(aR(i+vec3(0,1,0)),aR(i+vec3(1,1,0)),f.x),f.y),mix(mix(aR(i+vec3(0,0,1)),aR(i+vec3(1,0,1)),f.x),mix(aR(i+vec3(0,1,1)),aR(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
   .replace('#include <lights_physical_pars_fragment>',LUZ_PIEL)
   // cada lado, distinto: el ruido va por el cuerpo y no por la hoja, que es la misma para los dos brazos; con moj y mojH a 0, idéntica a hoy
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat r1=rui(vCu*13.),r2=rui(vCu*47.),m_=max(moj,vMoj>.001?smoothstep(.05,.92,vMoj+(r1-.5)*.24):0.);diffuseColor.rgb*=.90+.13*r1+.09*r2;diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.60,.57),m_*.84);')
   .replace('#include <roughnessmap_fragment>',`float osc=dot(diffuseColor.rgb,vec3(.333));float roughnessFactor=mix(.56-.10*r2+.16*smoothstep(.07,.03,osc),.19+.10*r2,m_);`)
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nif(m_>.001){material.specularColor*=mix(1.,1.20,m_);material.specularF90=mix(material.specularF90,.75,m_*.38);}')
   .replace('#include <normal_fragment_maps>',`{vec3 mN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mN.xy*=normalScale;${M.movil?'':'vec4 pN=texture2D(porN,vNormalMapUv*vTe);mN.xy+=(pN.xy*2.-1.)*.42;diffuseColor.rgb*=.93+.14*pN.a;'}normal=normalize(tbn*mN);}`)};
 const mat=(so)=>{const m=conPiel(new T.MeshStandardMaterial({map:c,normalMap:n,normalScale:new T.Vector2(1,1),metalness:0,roughness:1,envMapIntensity:1.05,side:2}),'piel',so.tex2,{f:vivo});return m};
 // ---- las manos vivas: antebrazo, muñeca y dedos los decide y coloca dedos.js ----
 const wr={L:D.ind.huesos.indexOf('wrist.L'),R:D.ind.huesos.indexOf('wrist.R')},vivas=dedos(ma,D.ind.muñeca,D.ind.huesos,D.ind),malla={ind:D.ind,p:G.attributes.position.array,i:G.attributes.aI.array,w:G.attributes.aW.array},BR=[22,23,24,29,30,31];
 const nu=new T.Vector3(),mu=new T.Vector3(),fx=new T.Vector3(),fy=new T.Vector3(),fz=new T.Vector3();
 /** el agua en otro cuerpo con estos huesos (nuevo.js): lo mismo que en esta piel. */
 const moja=s=>{Object.assign(s.uniforms,{moj:un.moj,mojH:un.mojH});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float mojH[36];varying float vMoj;\n'+MOJDE+'').replace('#include <begin_vertex>','#include <begin_vertex>\nvMoj=(aW.x*mojDe(aI.x)+aW.y*mojDe(aI.y))/max(aW.x+aW.y,1e-4);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float moj;varying float vMoj;').replace('#include <map_fragment>','#include <map_fragment>\nfloat m_=max(moj,smoothstep(.05,.92,vMoj));diffuseColor.rgb*=mix(vec3(1.),vec3(.66,.60,.57),m_*.84);').replace('#include <metalnessmap_fragment>','roughnessFactor=mix(roughnessFactor,.26,m_*.85);\n#include <metalnessmap_fragment>')};
 return{un,moja,malla,manos:ma,muñeca:D.ind.muñeca,grupos:D.ind.grupos,
  /** los puntos del antebrazo de un lado, en reposo */
  brazo(l){const p=G.attributes.position,s=new Set(),O=[];for(const[k,a,c]of D.ind.grupos)if(k==='brazos')for(let i=0;i<c;i++){const v=todo[a+i];if(!s.has(v)&&p.getX(v)*(l==='L'?1:-1)>.36){s.add(v);O.push(p.getX(v),p.getY(v),p.getZ(v))}}return O},
  /** un brazo suelto, para cuando se mira con sus ojos: muñeca en su sitio, dedos hacia +z, dorso hacia +y. dedos([índice, corazón, anular, meñique, pulgar], tSim). posa({hombro,muneca,qMano,codo,clav}): articula hombro, codo, antebrazo y muñeca en ejes de la malla */
  suelto(izq=false){const l=izq?'L':'R',s=izq?1:-1,J_=ma[l].j,p=G.attributes.position,I=[],tex2=tHue(HT*3),so={tex2,mano:{L:{},R:{}}},Mz=new Float32Array(NH*12),Z=tex2.image.data;for(const[k,a,c]of D.ind.grupos)if(k==='manos'||k==='brazos'||k==='hombros')for(let i=0;i<c;i+=3)if(p.getX(todo[a+i])*s>0)I.push(todo[a+i],todo[a+i+1],todo[a+i+2]);
   const g=G.clone();g.setIndex(I);const o=new T.Mesh(g,mat(so));if(un.tono)o.material.color.setRGB(...un.tono);/* la piel de quien mira */o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.customDepthMaterial=fondo(tex2);
   nu.set(0,0,0);for(const f of[1,2,3,4])nu.add(fx.fromArray(J_[f*3]));nu.multiplyScalar(.25);mu.fromArray(D.ind.muñeca[l]);fz.subVectors(nu,mu).normalize();fx.subVectors(mu.fromArray(J_[3]),nu.fromArray(J_[12]));if(izq)fx.negate();fx.addScaledVector(fz,-fx.dot(fz)).normalize();fy.crossVectors(fz,fx);
   const R=new T.Matrix4().makeBasis(fx,fy,fz).transpose(),w=mu.fromArray(D.ind.muñeca[l]).applyMatrix4(R);R.setPosition(-w.x,.031-w.y,-.056-w.z);const e=R.elements,m=[e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]];for(let i=0;i<NH;i++){Mz.set(m,i*12);Z.set(m,i*12)}
   // articulaciones del brazo en reposo (las mismas de cuerpo.js / boga4.js)
   const h_=n=>D.ind.huesos.indexOf(n),iCl=h_('clavicle.'+l),iSh=h_('shoulder01.'+l),iU1=h_('upperarm01.'+l),iU2=h_('upperarm02.'+l),iL1=h_('lowerarm01.'+l),iL2=h_('lowerarm02.'+l),iWr=h_('wrist.'+l);
   const cCl=new T.Vector3(...(izq?[.045,1.405,.01]:[-.009,1.405,.01])),cUp=new T.Vector3(...(izq?[.196,1.378,-.012]:[-.168,1.378,-.012])),cLo=new T.Vector3(...(izq?[.353,1.193,.016]:[-.334,1.173,.014])),cWr=new T.Vector3(...D.ind.muñeca[l]);
   const u0=cLo.clone().sub(cUp),l1=u0.length();u0.divideScalar(l1);const f0=cWr.clone().sub(cLo),l2=f0.length();f0.divideScalar(l2);
   const cl0=cUp.clone().sub(cCl),l0=cl0.length();cl0.divideScalar(l0);
   const _v=new T.Vector3(),_p=new T.Vector3(),_e=new T.Vector3(),_u=new T.Vector3(),_f=new T.Vector3(),_c=new T.Vector3();
   const _qu=new T.Quaternion(),_ql=new T.Quaternion(),_qc=new T.Quaternion(),_qr=new T.Quaternion(),_qt=new T.Quaternion(),_qi=new T.Quaternion();
   const ponH=(bi,q_,C_,X_)=>{if(bi<0)return;const x=q_.x,y=q_.y,z=q_.z,w_=q_.w,k=bi*12;
    const m00=1-2*(y*y+z*z),m01=2*(x*y-z*w_),m02=2*(x*z+y*w_),m10=2*(x*y+z*w_),m11=1-2*(x*x+z*z),m12=2*(y*z-x*w_),m20=2*(x*z-y*w_),m21=2*(y*z+x*w_),m22=1-2*(x*x+y*y);
    Mz[k]=m00;Mz[k+1]=m01;Mz[k+2]=m02;Mz[k+3]=X_.x-(m00*C_.x+m01*C_.y+m02*C_.z);
    Mz[k+4]=m10;Mz[k+5]=m11;Mz[k+6]=m12;Mz[k+7]=X_.y-(m10*C_.x+m11*C_.y+m12*C_.z);
    Mz[k+8]=m20;Mz[k+9]=m21;Mz[k+10]=m22;Mz[k+11]=X_.z-(m20*C_.x+m21*C_.y+m22*C_.z);
    Z.set(Mz.subarray(k,k+12),k)};
   const posa=({hombro,muneca,qMano,codo,clav})=>{
    _v.subVectors(muneca,hombro);const d=Math.max(1e-4,_v.length()),RR=min(d,(l1+l2)*.992);_v.divideScalar(d);
    _p.copy(codo).addScaledVector(_v,-codo.dot(_v));if(_p.lengthSq()<1e-6)_p.set(s,-1,0);_p.normalize();
    const kk=(l1*l1-l2*l2+RR*RR)/(2*RR),hh=Math.sqrt(max(1e-6,l1*l1-kk*kk));
    _e.copy(hombro).addScaledVector(_v,kk).addScaledVector(_p,hh);
    _u.subVectors(_e,hombro).normalize();_f.subVectors(muneca,_e).normalize();
    _qu.setFromUnitVectors(u0,_u);_ql.setFromUnitVectors(f0,_f);
    // clavícula y huesos del torso que tocan el hombro: ninguno queda colgado del origen
    if(clav){_c.subVectors(hombro,clav).normalize();_qc.setFromUnitVectors(cl0,_c)}else _qc.copy(_qu);
    const cRef=clav?cCl:cUp,xRef=clav||hombro;
    for(let bi=0;bi<NH;bi++)ponH(bi,_qc,cRef,xRef);
    // reparte el giro del antebrazo desde el codo hasta la muñeca para que no se estrangule
    _qi.copy(_ql).invert();_qr.copy(_qi).multiply(qMano);
    let an=2*Math.atan2(_qr.x*f0.x+_qr.y*f0.y+_qr.z*f0.z,_qr.w);if(an>Math.PI)an-=2*Math.PI;if(an<-Math.PI)an+=2*Math.PI;an=max(-2.1,min(2.1,an));
    _qt.setFromAxisAngle(f0,an*.22);ponH(iL1,_qr.copy(_ql).multiply(_qt),cLo,_e);
    _qt.setFromAxisAngle(f0,an*.68);ponH(iL2,_qr.copy(_ql).multiply(_qt),cLo,_e);
    // reparte suavemente el giro del brazo superior
    _qi.copy(_qu).invert();_qr.copy(_qi).multiply(_ql);
    let au=2*Math.atan2(_qr.x*u0.x+_qr.y*u0.y+_qr.z*u0.z,_qr.w);if(au>Math.PI)au-=2*Math.PI;if(au<-Math.PI)au+=2*Math.PI;au=max(-1.4,min(1.4,au));
    _qt.setFromAxisAngle(u0,au*.18);ponH(iU1,_qr.copy(_qu).multiply(_qt),cUp,hombro);
    _qt.setFromAxisAngle(u0,au*.55);ponH(iU2,_qr.copy(_qu).multiply(_qt),cUp,hombro);
    ponH(iWr,qMano,cWr,muneca);tex2.needsUpdate=true};
   const pon_=(q,ts)=>{vivas.fija(l,q,ts??performance.now()/1000,Mz,Z,NH*12);tex2.needsUpdate=true};pon_([0,0,0,0,0],0);return{o,m:R,cWr,agarre:ma[l].agarre,posa,dedos:pon_,tira(){o.removeFromParent();g.dispose();o.material.dispose();tex2.dispose()}}},
  trozo(f){const I=[];for(const[k,a,c]of D.ind.grupos)if(f(k))for(let i=0;i<c;i++)I.push(todo[a+i]);return I},
  pon(so){if(so.cuerpo)return so.cuerpo;so.tex2=tHue(HT*3);so.mano={L:{},R:{}};so.malla=malla;const Z=so.tex2.image.data,g=G.clone(),PIE=['L','R'].map((l,i)=>[D.ind.huesos.indexOf('foot.'+l),NH+2*DED+i,bisagra(SUELA[l])]);calza(g.attributes.position.array,g.attributes.aI.array,g.attributes.aW.array,PIE);const m=so.cuerpo=new T.Mesh(g,mat(so));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=fondo(so.tex2);fina(m);so.o.add(m);let t0=0;
   const tras=s=>{const t=performance.now()/1000,dt=min(.1,max(0,t-t0));t0=t;vivas.paso(so,s,so.Mz,Z,NH*12,so.manoDt||dt);Z.set(so.Mz.subarray(0,NH*12));PIE.forEach(([f,d,b],i)=>dedosPie(so.Mz,f*12,b,s?.pies?s.pies[i].de:0,Z,d*12));if(s)for(const h of BR)so.tex.image.data.set(so.Mz.subarray(h*12,h*12+12),h*12);/* la ropa, con el mismo antebrazo */so.tex2.needsUpdate=true},v0=so.viste,p0=so.pon;
   so.viste=(s,t)=>{v0.call(so,s,t);tras(s)};so.pon=(...a)=>{p0.apply(so,a);tras()};
   /** el palo que lleva en el puño: punto y dirección, en el mundo */
   so.puño=(l,p,d)=>{const i=wr[l]*12,z=so.Mz,q=ma[l].agarre,f=(o,x,y,w,u)=>o.set(z[i]*x+z[i+1]*y+z[i+2]*w+z[i+3]*u,z[i+4]*x+z[i+5]*y+z[i+6]*w+z[i+7]*u,z[i+8]*x+z[i+9]*y+z[i+10]*w+z[i+11]*u);so.o.updateMatrixWorld();f(p,q[0],q[1],q[2],1).applyMatrix4(so.o.matrixWorld);if(d)f(d,q[3],q[4],q[5],0).transformDirection(so.o.matrixWorld);return p};
   tras();return m}}}
