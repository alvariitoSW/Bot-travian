// El edificio por fuera, con el aspecto de Nosala: la forma y la luz salen de horno/edificio.py; las piedras, de horno/piedras.py; el cielo y el mar, de aquí.
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
/** material -> [piedra, metros que ocupa, color] */
const MA={piedra:['sillar',2.4,'#e2c9a6'],revoco:['revoco',3.4,'#e3c79c'],revoco2:['revoco',3.4,'#efe3cc'],azul:['revoco',3.4,'#6f9ba3'],verde:['revoco',3.4,'#7c9478'],ocre:['revoco',3.4,'#d49a55'],rojo:['revoco',3.4,'#a8452e'],losa:['losa',4.2,'#e6d2b2'],columna:['fuste',1,'#f3e2c6'],marmol:['lisa',2.6,'#f0dfc4'],friso:['lisa',2.6,'#e9d3b0'],teja:['teja',2.2,'#e09a72'],madera:['madera',1.8,'#a8805c'],alfombra:['pano',1.4,'#9c3524'],oro:['lisa',1.5,'#d9a04a'],oscuro:['lisa',2,'#1c1613'],barro:['lisa',1.5,'#b0623c']};
const LUZ=3,DEC='varying vec3 wP,wN;',VER=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+DEC).replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;wN=mat3(modelMatrix)*normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+DEC)};
export const CIELO=`#include <common>
varying vec3 d;uniform float t;float a(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(a(i),a(i+vec2(1,0)),f.x),mix(a(i+vec2(0,1)),a(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p=mat2(.8,.6,-.6,.8)*p*2.03+3.1;k*=.5;}return s;}
void main(){vec3 v=normalize(d);float so=max(0.,dot(v,normalize(vec3(.60,.62,.52))));vec3 ho=mix(vec3(.93,.72,.58),vec3(1.25,.94,.62),pow(so,2.)),c=mix(ho,vec3(.30,.58,.68),smoothstep(-.02,.30,v.y));c=mix(c,vec3(.055,.27,.46),smoothstep(.20,.95,v.y));
 if(v.y>0.){/* cirros que se abren desde el horizonte, peinados por el viento */vec2 p=v.xz/(v.y+.13);p=mat2(.86,.5,-.5,.86)*p;p.x+=t*.006;float w=fb(p*vec2(.42,.42)+2.),q=fb(vec2(p.x*.34,p.y*1.9)+w*1.5),r=fb(vec2(p.x*.8+4.,p.y*4.6)+w*2.4);float m=smoothstep(.44,.80,q*.72+r*.34)*smoothstep(.34,.60,w+.10);c=mix(c,mix(vec3(1.02,.83,.72),vec3(1.22,1.10,.98),smoothstep(.05,.5,v.y)),m*.80*smoothstep(.0,.10,v.y));
  /* cúmulos bajos, sobre el mar */float an=atan(v.x,-v.z),y=v.y;float al=fb(vec2(an*5.+t*.002,3.))*.20+fb(vec2(an*17.,7.))*.055-.045,bo=smoothstep(.0,.028,al-y)*smoothstep(-.005,.02,y);float lu=fb(vec2(an*22.,y*70.));c=mix(c,mix(vec3(.80,.62,.58),vec3(1.24,1.03,.86),smoothstep(.30,.70,lu+(y-al*.4)*3.)),bo*.88);}
 else{float y=-v.y;vec2 p=v.xz/y;float dis=smoothstep(.16,.0,y);float o=n(p*vec2(3.2,5.)+vec2(t*.35,t*.2))*.5+n(p*vec2(9.,13.)-t*.55)*.3+n(p*vec2(23.,31.)+t*.8)*.2;vec3 q=mix(vec3(.055,.40,.43),vec3(.03,.20,.31),smoothstep(.55,.05,y));q+=vec3(.10,.17,.16)*(o-.5)*(1.-dis);q=mix(q,vec3(.42,.52,.55),pow(1.-min(1.,y*3.2),5.)*.7);q+=vec3(.75,.68,.56)*smoothstep(.69,.80,o)*(1.-dis)*.55;c=mix(ho*vec3(.80,.86,.92),q,smoothstep(0.,.030,y));}
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export async function edificio(M,obra,dir,aniso){const tl=new T.TextureLoader(),X={};
 const pi=async n=>X[n]??=tl.loadAsync(dir+n+'.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;return t});
 const[g,luz]=await Promise.all([new GLTFLoader().loadAsync(obra+'fuera.glb'),tl.loadAsync(obra+'fuera.webp'),...[...new Set(Object.values(MA).map(m=>m[0])),'roca','hierba'].map(pi)]);
 R_=await X.roca;H_=await X.hierba;luz.colorSpace=T.SRGBColorSpace;luz.flipY=false;luz.channel=1;luz.anisotropy=aniso;luz.needsUpdate=true;const F=M.fuera={},de={};
 for(const n in MA){const[t,m,c]=MA[n],tx=(await X[t]).clone();tx.repeat.set(1/m,1/m);tx.needsUpdate=true;const q=de[n]=new T.MeshBasicMaterial({map:tx,color:c,lightMap:luz,lightMapIntensity:LUZ*Math.PI,side:2});q.name=n;
  q.onBeforeCompile=s=>{VER(s);s.uniforms.tR={value:null};s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`/* lo que tapa la entrada, que es de las salas */if((abs(wP.x)<4.92&&wP.y<4.66&&wP.z>-2.5&&wP.z<3.95)||(cameraPosition.y<4.5&&abs(wP.x)<2.2&&wP.y<7.1&&wP.z>-5.6&&wP.z<3.95))discard;
   #include <map_fragment>
   {/* manchas grandes: la misma piedra nunca se repite igual */float a=sin(wP.x*.37+sin(wP.z*.29+wP.y*.2)*1.9)*cos(wP.y*.43+wP.z*.21+sin(wP.x*.17));diffuseColor.rgb*=1.+.09*a;}`)};q.customProgramCacheKey=()=>'edificio'}
 const V=3.0;for(const o of[...g.scene.children]){F[o.name]=o;o.traverse(m=>{if(!m.isMesh)return;if(o.name==='hojas'){m.material=new T.MeshBasicMaterial({vertexColors:true,side:2});m.material.color.setScalar(V*1.12)}
  else if(o.name==='monte'){m.geometry.computeVertexNormals();const q=m.material=new T.MeshBasicMaterial({vertexColors:true,side:2});q.color.setScalar(V);q.onBeforeCompile=s=>{VER(s);s.uniforms.tR={value:R_};s.uniforms.tH={value:H_};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tR,tH;').replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 N=normalize(wN),w=pow(abs(N),vec3(5.));w/=w.x+w.y+w.z;vec3 r=texture2D(tR,wP.zy*.17).rgb*w.x+texture2D(tR,wP.xz*.17).rgb*w.y+texture2D(tR,wP.xy*.17).rgb*w.z;r*=.62+.5*(texture2D(tR,wP.xy*.043+wP.z*.03).r);
    /* vetas de la roca, como las del acantilado de Nosala */float b=wP.y+1.1*sin(wP.x*.13+wP.z*.1)+.5*sin(wP.x*.41+1.7*sin(wP.z*.23));float k=.5+.5*sin(b*1.55),k2=.5+.5*sin(b*3.9+1.3);vec3 c=mix(vec3(.60,.34,.21),vec3(.84,.65,.46),k);c=mix(c,vec3(.72,.50,.42),k2*.45);c=mix(c,vec3(.55,.43,.36),smoothstep(2.,-2.5,wP.y)*.7);
    float m=smoothstep(.70,.88,abs(N.y)+.16*(texture2D(tH,wP.xz*.06).g-.45))*smoothstep(.2,1.4,wP.y);vec3 h=texture2D(tH,wP.xz*.21).rgb*mix(vec3(.92,.86,.62),vec3(.78,.84,.60),texture2D(tH,wP.xz*.031).g);diffuseColor.rgb*=mix(r*c*1.05,h*.78,m);}`)};q.customProgramCacheKey=()=>'monte'}
  else m.material=de[m.material.name]||de.revoco})}
 M.e.add(g.scene);return de}
let R_,H_;
