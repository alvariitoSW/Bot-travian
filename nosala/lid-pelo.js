// EL PELO DE LA GENTE DE LA LUCHA (ver lid-piel.js).
// El pelo, la barba, las cejas y las pestañas del soldado: tiras con el dibujo de los mechones (datos/lid-pelo.webp, hecho en horno/ropa/mechas.py), recorte limpio y brillo alargado. La malla viene en ropa.bin («pelo»).
//   const P=await pelo(M,lee,un);P.malla(so)
import * as T from 'three';import {RUIDO,LUCES} from './lid-piel.js';
// la luz del pelo: difusa blanda (se cuela entre las hebras), un brillo claro y otro teñido a lo largo del pelo, y el borde encendido a contraluz
const PELO_F=`
uniform float moj,mue_;uniform vec2 par;varying vec3 vTg;varying float vV;float cla_=.5,lej_=0.;vec3 tan_=vec3(0.,1.,0.);`+RUIDO;
/** cuántas muestras por punto tiene el lienzo: con ellas, cada pelo sale fino y suave; sin ellas (nivel 0), a puntos */
export const MUE={value:4};
const LUZ_PELO=T.ShaderChunk.lights_physical_pars_fragment+`
void RE_Pelo(const in IncidentLight dl,const in vec3 gp,const in vec3 N,const in vec3 V,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight o){
 vec3 L=dl.direction,H=normalize(L+V);float nl=dot(N,L),di=saturate((nl+.45)/1.45);di*=di*.35+.65;
 float s=(cla_-.5)*.22,a=dot(normalize(tan_+N*(.10+s)),H),b=dot(normalize(tan_-N*(.16-s)),H),vi=smoothstep(-.20,.45,nl);
 float e1=pow(sqrt(max(0.,1.-a*a)),mix(70.,130.,moj)),e2=pow(sqrt(max(0.,1.-b*b)),mix(16.,34.,moj)),tr=pow(saturate(dot(-V,L)),5.);
 o.directDiffuse+=dl.color*di*m.diffuseColor*RECIPROCAL_PI;
 o.directSpecular+=dl.color*(vi*(vec3(.020)*mix(1.,2.6,moj)*e1+m.diffuseColor*.34*e2)*(.35+1.1*cla_)+m.diffuseColor*tr*.30)*RECIPROCAL_PI*2.4;}
#undef RE_Direct
#define RE_Direct RE_Pelo`;
export async function pelo(M,lee,un){const{conPiel,fondo}=M.piel,b=new Blob([await lee('lid-pelo.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil){im.close();im=await createImageBitmap(b,{...op,resizeWidth:512,resizeHeight:512,resizeQuality:'high'})}
 const t=new T.Texture(im);MUE.value=M.gl.getContextAttributes()?.antialias?4:0;t.flipY=false;t.generateMipmaps=true;t.anisotropy=M.movil?4:8;t.needsUpdate=true;
 const f=ca=>s=>{Object.assign(s.uniforms,{moj:un.moj,par:ca.par,mue_:MUE,tPe:{value:t}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ,aP;uniform vec2 par;uniform float moj;varying vec3 vTg;varying float vV;varying vec2 vPe;')
   // mojado se pega al cráneo
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvPe=uv;vV=aQ.x;transformed+=aP.xyz*.016*(position.x>.03?par.x:par.y)-normal*.0045*moj*vV;')
   .replace('#include <project_vertex>','{vec3 t_=aQ.yzw*2.-1.;vTg=mat3(modelViewMatrix)*vec3(dot(hA_.xyz,t_),dot(hB_.xyz,t_),dot(hC_.xyz,t_));}\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tPe;varying vec2 vPe;'+PELO_F).replace('#include <lights_physical_pars_fragment>',LUZ_PELO).replace('#include <lights_fragment_begin>',LUCES)
   .replace('#include <map_fragment>',`vec4 he=texture2D(tPe,vPe);{vec2 q=vPe*${M.movil?'512.':'1024.'};float ni=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))+1e-6);float ba=step(.4375,vPe.y)*step(vPe.y,.8125);lej_=smoothstep(1.5,3.,ni);he.a*=1.+max(0.,ni)*mix(.30,.14,ba);he.a*=1.-.28*ba*lej_;he.r=mix(he.r,.62,.6*ba*lej_);}// lejos, las hebras se juntan en vez de deshacerse
float ra=he.r*.26*(1.-lej_);diffuseColor.a=he.a*mix(1.,.86,moj)*smoothstep(ra-.02,ra+.10,vV);cla_=he.r;// la raíz de cada hebra empieza a su altura: no se ve dónde acaba la tira`)
   // con suavizado de bordes, el recorte sale en grados; sin él, en puntos muy finos
   .replace('#include <alphatest_fragment>','if(mue_>.5){diffuseColor.a=clamp((diffuseColor.a-.06)*1.22,0.,1.);if(diffuseColor.a<.06)discard;}else if(diffuseColor.a<.30+.30*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;')
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=(.40+1.15*he.r)*(.35+.80*he.g)*mix(1.,.45,moj);')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);tan_=normalize(vTg);')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=.55+.45*he.g;reflectedLight.indirectSpecular*=.45*he.g;')};
 return{malla(so){const m=conPiel(new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.62,envMapIntensity:.7,side:2,alphaTest:.42,alphaToCoverage:true}),'pelo',so.tex,{f:f(so.cara)}),o=new T.Mesh(new T.BufferGeometry(),m);o.customDepthMaterial=fondo(so.tex);return o}}}
