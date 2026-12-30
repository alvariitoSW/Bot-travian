// De qué están hechas las piezas: corteza, madera, cáñamo, lino, cuero, piedra, hueso y bronce, en una sola textura de ocho capas y un solo material.
// Así una cosa hecha de cuatro materiales se dibuja de una vez. Las capas salen de datos/pz_c.webp y datos/pz_n.webp (horno/piezas/hornea.py; de dónde viene cada una, en LEEME.md).
//   const pi=await pieles(M,lee,cede)  → {mat, CAPA, sombra (material de la mancha de contacto), peso (bytes en la tarjeta), fuera()}. Es del motor, no del sitio: se hace una vez en toda la partida y no se suelta. cede = el de cambio.js, si se hace mientras se juega
// Lo que pide el material en cada vértice (lo pone piezas.js):
//   aU = (u, v, borde): dónde cae en su capa, con la veta a lo largo de u. borde 0 en el filo de una lámina y 1 dentro: el material se come el filo por sus grietas o sus hilos, y la corteza y la tela acaban en jirones
//   aM = (capa, metal, brillo, luz): capa 0…7 · metal 0…1 (el verdín no brilla aunque valga 1) · brillo se suma a la aspereza (−1 pulido … 1 mate) · luz que atraviesa (lascas finas, tela)
//   color = multiplica: quemado, mojado, sucio, gastado
import * as T from 'three';
export const CAPA={corteza:0,madera:1,cuerda:2,lino:3,cuero:4,piedra:5,hueso:6,bronce:7};
const N=512,C=8;
const GL=`uniform highp sampler2DArray tPc,tPn;varying vec3 vPu,vPm;flat varying float vPk;`;
export function pieles(M,lee,cede){const pausa=async()=>{if(cede?.ya?.()??cede)await cede()},a_=cede?.a||(p=>p);const K=M.motor||M;return K.pieles??=(async()=>{
 const tira=async f=>createImageBitmap(new Blob([await lee(f)],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),[a,b]=await a_(Promise.all([tira('pz_c.webp'),tira('pz_n.webp')]));
 // color y aspereza juntos; el relieve en dos números, y el tercero lo saca el sombreado: 6 bytes por punto en vez de 8
 const K=N*N,P=new Uint8Array(K*C*4),R=new Uint8Array(K*C*2),lz=document.createElement('canvas');lz.width=N;lz.height=N;const x=lz.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 // la fila de arriba de la foto es la última de la tarjeta
 const pasa=(im,sx,sw,k,f)=>{x.drawImage(im,sx,k*N,sw,N,0,0,N,N);const d=x.getImageData(0,0,N,N).data;for(let j=0;j<N;j++)for(let i=0,o=(k*N+N-1-j)*N,q=j*N*4;i<N;i++,o++,q+=4)f(o,d,q)};
 for(let k=0;k<C;k++){pasa(a,0,N,k,(o,d,q)=>{P[o*4]=d[q];P[o*4+1]=d[q+1];P[o*4+2]=d[q+2]});await pausa();pasa(b,0,N,k,(o,d,q)=>{R[o*2]=d[q]});await pausa();pasa(b,N,N,k,(o,d,q)=>{R[o*2+1]=d[q]});await pausa();pasa(b,N*2,N/2,k,(o,d,q)=>{P[o*4+3]=d[q]});await pausa()}
 a.close();b.close();lz.width=lz.height=1;
 const an=Math.min(4,M.r.capabilities.getMaxAnisotropy()),capas=(d,f,s)=>{const t=new T.DataArrayTexture(d,N,N,C);t.format=f;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=an;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;/* ya en la tarjeta, la copia de aquí sobra */t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};M.r.initTexture(t);return t};
 const tc=capas(P,T.RGBAFormat,1);await pausa();const tn=capas(R,T.RGFormat,0);await pausa();
 const mat=M.prep(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,metalness:1,envMapIntensity:1}),'piezas',s=>{s.uniforms.tPc={value:tc};s.uniforms.tPn={value:tn};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aU;attribute vec4 aM;varying vec3 vPu,vPm;flat varying float vPk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPu=aU;vPm=aM.yzw;vPk=aM.x;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL)
   .replace('#include <map_fragment>',`vec3 pzU=vec3(vPu.xy,vPk);vec4 pz=texture(tPc,pzU);if(vPu.z<.995){float g=dot(pz.rgb,vec3(.34));g/=vPk<.5?.17:vPk<2.5?.25:vPk<3.5?.46:.11;if(vPu.z<.08+.62*clamp(1.35-g,0.,1.))discard;}diffuseColor.rgb*=pz.rgb;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(pz.a+vPm.y,.09,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=vPm.x*smoothstep(-.012,.045,pz.r-pz.g);')
   // el relieve, sin tangentes guardadas: la base sale de cómo cambian el sitio y la textura de un punto al de al lado
   .replace('#include <normal_fragment_maps>',`{vec2 t=texture(tPn,pzU).rg*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vPu.xy),s1=dFdy(vPu.xy);vec3 a=cross(q1,normal),b=cross(normal,q0),X=a*s0.x+b*s1.x,Y=a*s0.y+b*s1.y;float d=max(dot(X,X),dot(Y,Y));d=d==0.?0.:inversesqrt(d)*faceDirection;normal=normalize(X*(t.x*d)+Y*(t.y*d)+normal*sqrt(max(.04,1.-dot(t,t))));}`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nif(vPm.z>.004)reflectedLight.directDiffuse+=vPm.z*directionalLights[0].color*(.15+.85*saturate(dot(-normal,directionalLights[0].direction)))*diffuseColor.rgb*RECIPROCAL_PI;\n#endif`)});
 // la mancha blanda que hace que una cosa pese en el suelo
 const sombra=M.prep(new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,toneMapped:false}),'pieza-s',s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv*2.-1.;').replace('#include <project_vertex>','#include <project_vertex>\ngl_Position=projectionMatrix*vec4(mvPosition.xyz*(1.-.004/max(.05,length(mvPosition.xyz))),1.);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace(/void main\(\) \{[\s\S]*\}/,'void main(){float r=dot(vQ,vQ);gl_FragColor=vec4(vec3(1.-.50*exp(-r*2.8)*smoothstep(1.,.45,r)),1.);}')});
 return{mat,CAPA,sombra,tc,tn,peso:Math.round(K*C*6*4/3),fuera(){tc.dispose();tn.dispose();mat.dispose();sombra.dispose();K.pieles=null}}})().then(p=>{K.fijos?.add?.(p.tc).add(p.tn).add(p.mat).add(p.sombra);return p},x=>{K.pieles=null;throw x})}
