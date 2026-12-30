// El pelo, la barba, las cejas y las pestañas del soldado: tiras con el dibujo de los mechones (datos/pelo.webp, hecho en horno/ropa/mechas.py), recorte limpio y brillo alargado. La malla viene en ropa.bin («pelo»).
//   const P=await pelo(M,lee,un);P.malla(so)
import * as T from 'three';import {RUIDO,LUCES} from './piel.js';
// la luz del pelo: difusa blanda (se cuela entre las hebras), un brillo claro y otro teñido a lo largo del pelo, y el borde encendido a contraluz
const PELO_F=`
uniform float moj;uniform vec2 par;varying vec3 vTg;varying float vV,vBa;float cla_=.5,lej_=0.,man_=0.;vec3 tan_=vec3(0.,1.,0.);`+RUIDO;
const LUZ_PELO=T.ShaderChunk.lights_physical_pars_fragment+`
void RE_Pelo(const in IncidentLight dl,const in vec3 gp,const in vec3 N,const in vec3 V,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight o){
 vec3 L=dl.direction,H=normalize(L+V);float nl=dot(N,L),di=saturate((nl+.65)/1.65);di*=(di*.30+.70)*.80;/* la luz se cuela entre las hebras: el sol no aclara el flequillo ni deja negros los lados */
 float s=(cla_-.5)*.22,a=dot(normalize(tan_+N*(.10+s)),H),b=dot(normalize(tan_-N*(.16-s)),H),vi=smoothstep(-.20,.45,nl);
 float e1=pow(sqrt(max(0.,1.-a*a)),mix(70.,130.,moj)),e2=pow(sqrt(max(0.,1.-b*b)),mix(16.,34.,moj)),tr=pow(saturate(dot(-V,L)),5.);
 o.directDiffuse+=dl.color*di*m.diffuseColor*RECIPROCAL_PI;
 o.directSpecular+=dl.color*(vi*(vec3(.016)*mix(1.,1.9,moj)*e1+m.diffuseColor*.30*e2)*mix(.35+1.1*cla_,min(1.2,cla_*cla_*2.2),moj)*(1.-.75*man_)+m.diffuseColor*tr*.30)*RECIPROCAL_PI*2.4;}
#undef RE_Direct
#define RE_Direct RE_Pelo`;
export async function pelo(M,lee,un){const{conPiel,fondo}=M.piel,b=new Blob([await lee('pelo.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil){im.close();im=await createImageBitmap(b,{...op,resizeWidth:512,resizeHeight:512,resizeQuality:'high'})}
 const t=new T.Texture(im),aa=!!M.gl.getContextAttributes()?.antialias;t.flipY=false;t.generateMipmaps=true;t.anisotropy=M.movil?4:8;t.needsUpdate=true;
 const f=ca=>s=>{Object.assign(s.uniforms,{moj:un.moj,curte:un.curte,par:ca.par,tPe:{value:t}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ,aP;uniform vec2 par;uniform float moj,curte;varying vec3 vTg;varying float vV,vBa;varying vec2 vPe;')
   // mojado se pega al cráneo
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvPe=uv;vV=aQ.x;float ba_=step(.5,aP.w),cr_=smoothstep(.0,.9,curte),mo_=step(aP.w,-.5);vBa=mix(1.,smoothstep(.02,.35,curte),ba_)*mix(1.,smoothstep(.12,.55,moj),mo_);transformed+=aP.xyz*.016*mix(position.x>.03?par.x:par.y,(1.-cr_)*vV,ba_)-normal*moj*(ba_*.0013*vV+(1.-ba_)*max(aP.w,0.)*.0635*.42);// la barba crece desde su raíz')
   .replace('#include <project_vertex>','{vec3 t_=aQ.yzw*2.-1.;vTg=mat3(modelViewMatrix)*vec3(dot(hA_.xyz,t_),dot(hB_.xyz,t_),dot(hC_.xyz,t_));}\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tPe;varying vec2 vPe;'+PELO_F).replace('#include <lights_physical_pars_fragment>',LUZ_PELO).replace('#include <lights_fragment_begin>',LUCES)
   .replace('#include <map_fragment>',`/* mojado, cada mechón junta sus hebras y se afila hacia la punta */float gr_=step(vPe.y,.3125)*step(vPe.x,.75),fi_=step(.4375,vPe.x)*step(.3125,vPe.y)*step(vPe.y,.4356),an_=mix(.046875,.09375,gr_),x0_=mix(.4375,0.,gr_),ce_=(floor((vPe.x-x0_)/an_)+.5)*an_+x0_,lu_=(vPe.x-ce_)/an_*(1.+moj*(gr_+fi_)*(.25+1.15*vV));vec4 he=texture2D(tPe,gr_+fi_>.5?vec2(ce_+clamp(lu_,-.49,.49)*an_,vPe.y):vPe);he.a*=1.-(gr_+fi_)*step(.5,abs(lu_));man_=step(.4376,vPe.x)*step(.4376,vPe.y);/* el volumen de debajo solo da sombra: el brillo es de los mechones */{vec2 q=vPe*${M.movil?'512.':'1024.'};float ni=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))+1e-6);float ba=step(vPe.x,.4375)*step(.3125,vPe.y);lej_=smoothstep(1.5,3.,ni);he.a*=1.+max(0.,ni)*mix(.30,.14,ba);he.a*=1.-.28*ba*lej_;he.r=mix(he.r,.62,.6*ba*lej_);}// lejos, las hebras se juntan en vez de deshacerse
float ra=he.r*.26*(1.-lej_);diffuseColor.a=he.a*vBa*mix(1.,.86,moj)*smoothstep(ra-.02,ra+.10,vV);cla_=he.r;// la raíz de cada hebra empieza a su altura: no se ve dónde acaba la tira`)
   // con suavizado de bordes, el recorte sale en grados; sin él, en puntos muy finos
   .replace('#include <alphatest_fragment>',aa?'diffuseColor.a=clamp((diffuseColor.a-.06)*1.22,0.,1.);if(diffuseColor.a<.06)discard;':'if(diffuseColor.a<.30+.30*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;')
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix((.20+1.62*he.r)*(.35+.80*he.g),(.12+1.45*he.r)*(.30+.80*he.g)*.55,moj);')
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);tan_=normalize(vTg+normal*(cla_-.5)*.5);')
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=.85+.60*he.g;reflectedLight.indirectSpecular*=.45*he.g;')};
 return{malla(so){const m=conPiel(new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.62,envMapIntensity:.7,side:2,alphaTest:.42,alphaToCoverage:aa}),'pelo',so.tex,{f:f(so.cara)}),o=new T.Mesh(new T.BufferGeometry(),m);o.customDepthMaterial=fondo(so.tex);return o}}}
