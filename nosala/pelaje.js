// El pelaje: piel, hueso y pelo de verdad para las criaturas. Coge la luz del juego (sol, luna y lumbre), no una pintada.
// El pelo son capas finas que crecen de la piel y siguen su dirección; se peinan solas mirando los huesos, así que vale para cualquier animal con el mismo formato.
import * as T from 'three';
const {min,max,hypot,abs}=Math,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const LIMPIO={sarna:0,echa:1.3,tira:false,col:[1.45,1.42,1.38],punta:[1.22,1.18,1.12]};
/** largo del pelo (m) por zona; col = tinte; barro = patas sucias; sarna = calvas; s = grueso de la hebra */
export const PELOS={
 base:{largo:{pelvis:.015,lumbar:.013,torax:.012,cuello:.019,cabeza:.006,quijada:.004,presa:0,oreja:.0012,cadera:.014,escapula:.014,humero:.011,radio:.007,mano:.004,dedos:.0015,femur:.014,tibia:.008,pie:.004,garra:.0015,cola:.022},s:.0034,echa:1.75,sarna:.15,tira:true,desnudo:[],ojo:[0,0,0,0],iris:[.16,.08,.03],pupila:0,col:[1.42,1.36,1.28],punta:[1.30,1.24,1.16],barro:[.235,.18,.135],brillo:1},
 rompehuesos:{largo:{torax:.010,lumbar:.012,cuello:.016,femur:.011},sarna:.30,s:.0038,col:[1.45,1.33,1.22],barro:[.20,.165,.135]},
 llama_viejo:{largo:{pelvis:.022,lumbar:.022,torax:.020,cuello:.030,escapula:.024,humero:.018,radio:.012,femur:.022,tibia:.013,cola:.030},echa:1.5,sarna:.30,s:.0042,col:[1.62,1.62,1.60],punta:[1.36,1.30,1.26]},
 llama_joven:{largo:{pelvis:.012,lumbar:.011,torax:.010,cuello:.015,escapula:.011,femur:.011},sarna:.08,s:.0028,echa:1.4,col:[1.78,1.62,1.44]},
 jabali:{...LIMPIO,largo:{pelvis:.016,lumbar:.017,torax:.017,cuello:.020,cabeza:.006,escapula:.016,humero:.011,radio:.005,femur:.013,tibia:.006,mano:.003,pie:.003,cola:.012},s:.0040,echa:1.5,col:[2.0,1.92,1.82],punta:[1.5,1.38,1.22],barro:[.105,.085,.068],desnudo:[[0.0,0.91,1.04,0.098],[0.13,0.975,0.969,0.078],[-0.13,0.975,0.969,0.078]],ojo:[0.0988,1.1388,0.8385,0.0175],iris:[.75,.10,.03],pupila:0,brillo:1.2},
 ibice:{...LIMPIO,col:[1.85,1.76,1.62],anillos:1,desnudo:[[0,.82,.705,.05]],ojo:[.073,.898,.512,.0135],iris:[.42,.26,.07],pupila:1,largo:{torax:.016,cuello:.022,cuello3:.016,cabeza:.007}},
 gacela:{...LIMPIO,col:[1.50,1.74,1.86],desnudo:[[0,.68,.525,.042]],ojo:[.055,.735,.385,.0125],iris:[.055,.03,.015],pupila:1,largo:{pelvis:.008,lumbar:.008,torax:.008,cuello:.009,cabeza:.004,escapula:.008,humero:.007,femur:.008,cola:.014},s:.0028},
 jabali_monte:{...LIMPIO,col:[2.0,1.95,1.9],punta:[1.55,1.45,1.30],desnudo:[[0,.46,.955,.11]],ojo:[.100,.638,.752,.0105],iris:[.12,.05,.02],pupila:0,largo:{pelvis:.024,lumbar:.030,torax:.036,cuello:.034,cabeza:.012,escapula:.022,femur:.020,humero:.014},s:.0052,brillo:1.3},
 lobo:{...LIMPIO,col:[1.62,1.52,1.38],desnudo:[[0,.625,.76,.036]],ojo:[.068,.666,.622,.0115],iris:[.62,.38,.08],pupila:0,largo:{pelvis:.024,lumbar:.026,torax:.030,cuello:.036,cabeza:.010,escapula:.024,femur:.022,cola:.034,humero:.014},s:.0038},
 vaca:{...LIMPIO,desnudo:[[0,.85,1.41,.11]],ojo:[.145,1.058,1.19,.021],iris:[.05,.025,.012],pupila:1,largo:{pelvis:.009,lumbar:.009,torax:.010,cuello:.012,cabeza:.008}},
 oveja:{...LIMPIO,desnudo:[[0,.59,.65,.05]],ojo:[.066,.69,.495,.0125],iris:[.40,.26,.09],pupila:1,largo:{pelvis:.030,lumbar:.034,torax:.036,cuello:.030,cabeza:.004,escapula:.030,femur:.028,humero:.012,radio:.004,tibia:.006},s:.008,rizo:1},
 // con escamas: sin pelo, y brilla al mojarse (moj)
 cocodrilo:{...LIMPIO,escama:1,col:[1,1,1],largo:Object.fromEntries('pelvis lumbar torax cuello cabeza quijada humero radio mano dedos femur tibia pie garra cola raiz'.split(' ').map(k=>[k,0]))},
 // el caballo: pelo muy corto y pegado, que brilla como raso; la crin y la cola van aparte (crin.js)
 janto:{...LIMPIO,raso:1,largo:{raiz:0,pelvis:.0060,lumbar:.0060,torax:.0060,cuello:.0055,cabeza:.0028,quijada:.0025,oreja:.0020,escapula:.0058,humero:.0052,radio:.0040,cana:.0030,cuartilla:.0045,casco:0,femur:.0058,tibia:.0045,tarso:.0032,menudillo:.0050,cola:.004},s:.0024,echa:2.1,col:[1.02,.90,.82],punta:[1.10,1.09,1.08],barro:[.07,.085,.07],desnudo:[],ojo:[.12,1.724,1.143,.026],iris:[.19,.23,.29],pupila:2,brillo:.30},
 cuervo:{...LIMPIO,largo:{raiz:0,raiz_:0,cuello:0,cabeza:0,cola:0,femur:0,ala:0,pluma:0,timon:0},barro:[.03,.028,.027],brillo:1.6,aspero:'.68',pluma:'vec3(1.7,1.85,2.3)',ojo:[.026,.348,.158,.0075],iris:[.10,.055,.03]},
};
const az=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)},ruido=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,y-j),w=ss(0,1,z-k),l=(a,b,t)=>a+(b-a)*t;return l(l(l(az(i,j,k),az(i+1,j,k),u),l(az(i,j+1,k),az(i+1,j+1,k),u),v),l(l(az(i,j,k+1),az(i+1,j,k+1),u),l(az(i,j+1,k+1),az(i+1,j+1,k+1),u),v),w)};
/** peina la malla: por cada punto, hacia dónde cae el pelo y cuánto mide (aP) y qué es (aZ: desnudo, fino, mechón, suciedad) */
export function peina(D,g,O){const{huesos:H,padres,junta:J}=D.ind,nh=H.length,p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv.array,q=g.attributes.aQ.array,I=g.attributes.aI.array,W=g.attributes.aW.array,N=p.length/3,P=new Float32Array(N*4),Z=new Uint8Array(N*4),L=new Float32Array(nh),dir=[],ra=H.map(h=>h.replace(/\d*(_[LR])?$/,'')),hijo=i=>H.findIndex((h,k)=>padres[k]===H[i]&&ra[k]!=='oreja'&&ra[k]!=='escapula'),d_=(a,b)=>{const v=[0,1,2].map(c=>J[b][c]-J[a][c]),l=hypot(...v)||1;return v.map(x=>x/l)};
 for(let i=0;i<nh;i++){const r=ra[i],h=hijo(i),pa=H.indexOf(padres[i]);L[i]=O.largo[H[i]]??O.largo[r]??.01;let v=[0,0,-1];
  if(/lumbar|torax|cuello/.test(r)&&pa>0){v=d_(i,pa);v[1]-=.28}else if(r==='pelvis')v=[0,-.35,-1];else if(/cabeza|quijada/.test(r))v=[0,.25,-1];else if(r==='oreja')v=[0,1,-.1];else if(/escapula|humero|radio|femur|tibia|cola/.test(r)&&h>=0){v=d_(i,h);if(r==='escapula'||r==='femur'){v[2]-=.55}else if(r!=='cola')v[2]-=.22}else if(r==='cola'&&pa>=0)v=d_(pa,i);else if(/radio|tibia/.test(r))v=[0,-1,-.15];else if(r==='cadera')v=[0,-.6,-.8];else if(/mano|pie|cana|tarso|cuartilla|menudillo/.test(r))v=[0,-1,-.1];else if(/dedos|garra/.test(r))v=[0,-.2,1];dir.push(v)}
 // puntos que comparten sitio (costuras): deben salir iguales
 const ju=new Map(),de=new Int32Array(N);for(let i=0;i<N;i++){const k=Math.round(p[i*3]*4e3)+','+Math.round(p[i*3+1]*4e3)+','+Math.round(p[i*3+2]*4e3);let a=ju.get(k);if(a===undefined)ju.set(k,a=i);de[i]=a}
 // trozos sueltos de la malla: cuernos y colmillos no llevan pelo
 const pa=de.slice(),raiz=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},cu=new Map();for(let t=0;t<g.index.count;t+=3){const a=raiz(de[g.index.array[t]]);for(let k=1;k<3;k++)pa[raiz(de[g.index.array[t+k]])]=raiz(a)}for(let i=0;i<N;i++){const k=raiz(de[i]);cu.set(k,(cu.get(k)||0)+1)}const gorda=O.tira?-1:[...cu].sort((a,b)=>b[1]-a[1])[0][0];
 const F=new Float32Array(N*3),A=new Float32Array(N);let y0=1e9;for(let i=0;i<N;i++)y0=min(y0,p[i*3+1]);
 for(let i=0;i<N;i++){let l=0,x=0,y=0,z=0,ore=0,ga=0,pat=0;for(let k=0;k<4;k++){const w=W[i*4+k]/255,b=I[i*4+k];if(!w)continue;l+=w*L[b];x+=w*dir[b][0];y+=w*dir[b][1];z+=w*dir[b][2];const r=ra[b];if(r==='oreja'&&!(O.tira===false&&H[b].startsWith('oreja_')))ore+=w;if(r==='dedos'||r==='garra')ga+=w;if(/radio|mano|dedos|tibia|pie|garra|cana|tarso|cuartilla|menudillo|casco/.test(r))pat+=w}
  const hue=min(1,max(0,(.86-q[i*4+1]/255)/.36)),X=p[i*3],Y=p[i*3+1],K=p[i*3+2],mec=O.tira?uv[i*2+1]<.0615:q[i*4]>200,ca=ruido(X*9+3,Y*9,K*9)*.65+ruido(X*23,Y*23,K*23)*.35;
  // calvas de sarna, más en costillas y codos; y el largo cambia de un sitio a otro, que ninguno es igual
  for(const[a,b,c,R]of O.desnudo)l*=ss(.8,1.15,hypot(X-a,Y-b,K-c)/R);if(O.ojo[3])l*=ss(1.1,2.3,hypot((abs(X)-O.ojo[0])*.5,Y-O.ojo[1],K-O.ojo[2])/O.ojo[3]);const suelta=!mec&&gorda>=0&&raiz(de[i])!==gorda;if(suelta)l=0;
  l*=1-ss(.02,.30,hue);l*=ore>.3?1:.75+.5*ruido(X*14,Y*14+9,K*14);l*=1-O.sarna*(1-min(1,ore*2))*ss(.56,.76,ca);if(ore>.2&&n[i*3+2]>25)l=0;
  const nx=n[i*3]/127,ny=n[i*3+1]/127,nz=n[i*3+2]/127,rx=(ruido(X*7,Y*7,K*7+5)-.5)*.5,ry=(ruido(X*7+8,Y*7,K*7)-.5)*.5;x+=rx;y+=ry;const t=x*nx+y*ny+z*nz;F[i*3]=x-nx*t;F[i*3+1]=y-ny*t;F[i*3+2]=z-nz*t;A[i]=mec?0:l;
  Z[i*4]=255*hue;Z[i*4+1]=255*min(1,ore);Z[i*4+2]=mec?255:suelta?128:0;Z[i*4+3]=255*min(1,max(pat*ss(.52,.05,Y-y0+.12*(ca-.5)),ga*.8,.22*ss(.55,.8,ruido(X*5+2,Y*5,K*5))*(1-hue)*(1-min(1,ore*2))))}
 const ix=g.index.array;for(let v=0;v<4;v++){const f=new Float32Array(N*3),c=new Float32Array(N);for(let t=0;t<ix.length;t+=3)for(let a=0;a<3;a++)for(let b=0;b<3;b++){const i=de[ix[t+a]],j=ix[t+b];f[i*3]+=F[j*3];f[i*3+1]+=F[j*3+1];f[i*3+2]+=F[j*3+2];c[i]++}for(let i=0;i<N;i++){const k=de[i];if(!c[k])continue;const nx=n[i*3]/127,ny=n[i*3+1]/127,nz=n[i*3+2]/127,x=f[k*3]/c[k],y=f[k*3+1]/c[k],z=f[k*3+2]/c[k],t=x*nx+y*ny+z*nz;F[i*3]=x-nx*t;F[i*3+1]=y-ny*t;F[i*3+2]=z-nz*t}}
 for(let i=0;i<N;i++){const l=hypot(F[i*3],F[i*3+1],F[i*3+2])||1;P[i*4]=F[i*3]/l;P[i*4+1]=F[i*3+1]/l;P[i*4+2]=F[i*3+2]/l;P[i*4+3]=A[i]}
 g.setAttribute('aP',new T.BufferAttribute(P,4));g.setAttribute('aZ',new T.BufferAttribute(Z,4,true));
 const con=[];for(let t=0;t<ix.length;t+=3)if(A[ix[t]]+A[ix[t+1]]+A[ix[t+2]]>.004)con.push(ix[t],ix[t+1],ix[t+2]);return con}

const RUI=`float aR(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 aR3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float rui(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aR(i),aR(i+vec3(1,0,0)),f.x),mix(aR(i+vec3(0,1,0)),aR(i+vec3(1,1,0)),f.x),f.y),mix(mix(aR(i+vec3(0,0,1)),aR(i+vec3(1,0,1)),f.x),mix(aR(i+vec3(0,1,1)),aR(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const SUYA='uniform highp sampler2DShadow tS2;uniform mat4 mS2;uniform float kS;float suya(){if(kS<0.)return 1.;vec3 q=(mS2*vec4(vMu,1.)).xyz;q.z-=.0006;if(q.z>1.)return 1.;float r=.0036;return .25*(texture(tS2,q+vec3(r,.4*r,0.))+texture(tS2,q+vec3(-.4*r,r,0.))+texture(tS2,q+vec3(-r,-.4*r,0.))+texture(tS2,q+vec3(.4*r,-r,0.)));}';
// Una sola luz para todo. gT: hacia dónde va la hebra · gP: cuánto hay de pelo · gH: altura en el pelo (0 raíz, 1 punta) · gF: fino, deja pasar luz · gB: brillo del pelo
const LUZ=M=>`vec3 gT=vec3(0.,1.,0.);float gP=0.,gH=1.,gF=0.,gB=1.;
void RE_Pelaje(const in IncidentLight dl,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 cc,const in PhysicalMaterial m,inout ReflectedLight r){vec3 L=dl.direction;float nl=dot(n,L);
 // pelo
 vec3 h=normalize(L+v),t1=normalize(gT-n*.10),t2=normalize(gT+n*.16);float a=dot(t1,h),b=dot(t2,h),tl=dot(gT,L),st=sqrt(max(0.,1.-tl*tl)),w=clamp((nl+.38)/1.38,0.,1.);w*=w;
 float hu=mix(.55,1.,gH),dp=w*mix(1.,st,.62)*hu,s1=pow(max(1.-a*a,0.),60.),s2=pow(max(1.-b*b,0.),14.),nv=max(dot(n,v),0.);
 float con=pow(max(dot(v,-L),0.),3.)*(1.-nv*nv)*gH*gH;                          // a contraluz, el pelo se enciende en el borde
 vec3 pd=m.diffuseContribution*(dp*1.05+con*2.6)*RECIPROCAL_PI,ps=(s1*vec3(.050)+s2*m.diffuseContribution*.17)*smoothstep(-.15,.5,nl)*hu*gB;
 // piel desnuda y hueso: la luz entra un poco y sale caliente
 vec3 wr=mix(vec3(.10,.075,.05),vec3(.46,.20,.12),gF),d=clamp((nl+wr)/(1.+wr),0.,1.);vec3 bd=d*BRDF_Lambert(m.diffuseContribution)+max(-nl,0.)*gF*vec3(.42,.12,.06)*RECIPROCAL_PI*${M.noche?'.35':'.8'},bs=max(nl,0.)*BRDF_GGX(L,v,n,m)*m.multiScatteringCompensation;
 r.directDiffuse+=dl.color*mix(bd,pd,gP);r.directSpecular+=dl.color*mix(bs,ps,gP);}`;
/** los dos materiales (el cuerpo y las capas de pelo) y cómo se cuidan por cuadro */
export function pelaje(M,D,{g,nombre,c,n,tex,un,poros,conPiel,O=PELOS[nombre.replace('_lejos','')]||PELOS.base,movil=M.movil}){O={...PELOS.base,...O,largo:{...PELOS.base.largo,...(O.largo||{})}};
 const con=peina(D,g,O),MAX=movil?6:13,W=M.W,V=x=>new T.Vector3(...x),u={tS2:W.tS2,mS2:W.mS2,tDe:{value:poros},nC:{value:MAX},vie:{value:new T.Vector3()},moj:{value:0},cT:{value:V(O.col)},cP:{value:V(O.punta)},cB:{value:V(O.barro)},gr:{value:O.s},oj:{value:new T.Vector4(...O.ojo)},iris:{value:V(O.iris)},tp:{value:0},...un};
 const LUNA=x=>T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n'+x+'\n#endif');
 const viste=capas=>s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP,aZ;varying vec4 vZ;varying vec3 vMu,vRe,vNr,vTg;varying vec2 vH;uniform float nC,tp;uniform vec3 vie;')
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 tg_=aP.xyz;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vZ=aZ;vRe=position;vNr=normal;float cH=${capas?'(float(gl_InstanceID)+1.)/nC':'0.'};vH=vec2(cH,aP.w);
${capas?'float cx=cH*(1.35-.35*cH);transformed+=(normal*'+(O.raso?'.95':'.52')+'*cx+aP.xyz*('+O.echa.toFixed(2)+'*cH*cH+.35*cH))*aP.w;tg_=normalize(aP.xyz*(1.+2.*cH)+normal*.45*(1.-.6*cH));':'tg_=normalize(aP.xyz+normal*.25);'}`)
   .replace('#include <fog_vertex>',`#include <fog_vertex>
vMu=(modelMatrix*vec4(transformed,1.)).xyz;vTg=normalize((viewMatrix*modelMatrix*vec4(dot(hA_.xyz,tg_),dot(hB_.xyz,tg_),dot(hC_.xyz,tg_),0.)).xyz);`);
  // el viento y la inercia mueven las puntas, ya puesto el esqueleto
  if(capas)s.vertexShader=s.vertexShader.replace('#include <project_vertex>','{float f=cH*cH*aP.w;transformed+=vie*f*(.55+.45*sin(tp*5.+position.x*9.+position.z*13.+position.y*7.));}\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vZ;varying vec3 vMu,vRe,vNr,vTg;varying vec2 vH;uniform sampler2D tDe;uniform vec3 cT,cP,cB;uniform float gr,nC,moj;uniform vec4 oj;uniform vec3 iris;\n'+SUYA+'\n'+RUI+`
// una hebra por celda, en el sitio de reposo: no depende de las costuras del dibujo
float hebra(vec3 p,vec3 n,float s,float h,out float az){vec3 q=p/s,i=floor(q),z=aR3(i);az=z.z;vec3 d=q-i-.5-(z-.5)*.5;d-=n*dot(d,n);float R=.66*(1.-pow(h/(.5+.5*z.x),2.2));return R-length(d);}`)
   .replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+LUZ(M)+'\n#undef RE_Direct\n#define RE_Direct RE_Pelaje')
   .replace('#include <map_fragment>',`#include <map_fragment>
float leja=length(vViewPosition),mec=step(.75,vZ.z),cue=step(.3,vZ.z)*(1.-mec),ojo=0.,eH=0.,des=smoothstep(.15,.6,vZ.x),pel=mec>.5?1.:max(smoothstep(.0008,.0035,vH.y),.55*vZ.y),hh=vH.x,azh=.5;
vec3 nr=normalize(vNr);float hue=fwidth(vRe.x)+fwidth(vRe.y)+fwidth(vRe.z),niv=max(0.,log2(hue*.85/gr)),n0=floor(niv),nf=niv-n0;
${capas?`float a1,a2,e0=hebra(vRe,nr,gr*exp2(n0),hh,a1),e1=hebra(vRe,nr,gr*exp2(n0+1.),hh,a2);float ca=mix(e0,e1,nf)/.22+.5-smoothstep(.0,.9,niv)*.10;azh=mix(a1,a2,nf);
diffuseColor.a=clamp(ca,0.,1.)*step(.0008,vH.y);if(diffuseColor.a<.02)discard;`:`float a1,a2;hebra(vRe,nr,gr*exp2(n0),0.,a1);hebra(vRe,nr,gr*exp2(n0+1.),0.,a2);azh=mix(a1,a2,nf);
if(mec<.5)diffuseColor.a=1.;else{float t=(vMapUv.y-.003)/.053;${O.tira?'':'hh=.7;if(diffuseColor.a<.05)discard;'}${O.tira?`hh=clamp(t,0.,1.);float c_=floor(vMapUv.x*420.),z_=fract(sin(c_*12.99)*43758.5);diffuseColor.a=clamp((1.02-t*(.85+.75*z_*z_))*5.,0.,1.);azh=fract(z_*7.3);if(diffuseColor.a<.05)discard;`:''}}`}
{float gra=rui(vRe*vec3(26.,26.,26.)),gr2=rui(vRe*vec3(7.)+4.);vec3 b=diffuseColor.rgb,pe=pow(b,vec3(${O.tira?'1.28':'1.05'}))*cT;pe=mix(vec3(dot(pe,vec3(.3,.59,.11))),pe,.85);
 pe*=mix(vec3(1.),vec3(1.08,.98,.86),gr2)*(.86+.28*gra);
 pe*=mix(.72,1.12,smoothstep(.55,-.6,nr.y));                                                         // lomo oscuro y tripa clara, como casi todo animal
 pe*=mix(vec3(${O.raso?'.92':capas?'.72':'.70'}),cP,${O.raso&&!capas?'.6':'hh'})*(.80+.40*azh);                                              // raíz oscura, punta tostada, y cada hebra la suya
 pe=mix(pe,cB*(.5+.7*gra)*(.7+.5*azh),vZ.w*.50*(${capas?'1.-.4*hh':'1.'}));
 vec3 hu=pow(b,vec3(1.12))*vec3(.98,.90,.77);float gx=rui(vRe*vec3(60.,60.,60.)),gy=rui(vRe*17.+2.);hu*=.80+.30*gy;hu=mix(hu,hu*vec3(.55,.40,.27),smoothstep(.52,.78,gy*.6+gx*.4)*.75);
 ${O.tira?'':'if(mec>.5)pe*=vec3(.62,.50,.40);'}
 diffuseColor.rgb=mix(mix(mix(b*${O.pluma||(O.escama?'vec3(1.12,1.06,.96)':'vec3(.70,.60,.55)')},b*vec3(.66,.50,.44),vZ.y),hu,des),pe,pel);if(cue>.5)diffuseColor.rgb=b*mix(.55,.95,gx)*(${O.anillos?'.75+.35*sin(vRe.y*260.+gx*2.)':'1.'});diffuseColor.rgb*=mix(1.,mix(.80,.52,pel),moj);
${O.ojo[3]&&!capas?`vec3 ev=vec3(abs(vRe.x)-oj.x,vRe.yz-oj.yz)/oj.w;float ed=length(vec3(ev.x*.35,ev.y*1.12,ev.z));if(ed<1.45){float pu=${O.pupila===2?'length(vec2(ev.z*1.02,ev.y*2.1))':O.pupila?'max(abs(ev.z)*.95,abs(ev.y)*2.6)':'length(ev.yz)*1.9'};vec3 ir=mix(vec3(.003),iris*.34*(.55+.9*rui(vRe*900.)),smoothstep(.62,.80,pu));ir*=1.-.8*smoothstep(.55,.95,ed);ir*=1.-.7*smoothstep(-.1,.75,ev.y);diffuseColor.rgb=mix(ir,diffuseColor.rgb*vec3(.20,.17,.15),smoothstep(.93,1.02,ed));diffuseColor.rgb=mix(diffuseColor.rgb,b*.6,smoothstep(1.2,1.45,ed));ojo=1.-smoothstep(.93,1.0,ed);eH=sqrt(max(0.,1.-min(1.,ed*ed)))*oj.w*.85-smoothstep(1.,1.2,ed)*0.;pel*=smoothstep(1.2,1.45,ed);}`:''}}`)
   .replace('#include <roughnessmap_fragment>','vec3 de=texture2D(tDe,vMapUv*17.).rgb;float cer=1.-smoothstep(3.,8.,leja);de=mix(vec3(.5),de,cer);float roughnessFactor=clamp(mix(mix('+(O.aspero||(O.escama?'.66':'.62'))+','+(O.aspero||'.50')+',des)+(de.b-.5)*.35,'+(O.raso?'.46':'.9')+',pel)-moj*.3,.16,1.);roughnessFactor=mix(roughnessFactor,'+(O.raso?'.13':'.06')+',ojo);if(pel<.5)diffuseColor.rgb*=.80+.40*de.b;')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <normal_fragment_maps>',`{vec3 mN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;mN.xy*=mix(${O.escama?'1.5':'1.15'},1.6,pel)*(1.-mec)*smoothstep(.35,.75,mN.z);mN.xy+=(de.xy*2.-1.)*.42*(1.-pel);mN.z=sqrt(max(.05,1.-dot(mN.xy,mN.xy)));normal=normalize(tbn*mN);${O.ojo[3]&&!capas?'if(ojo>0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,nonPerturbedNormal),R2=cross(nonPerturbedNormal,sx);float dt_=dot(sx,R1);normal=normalize(mix(normal,normalize(abs(dt_)*nonPerturbedNormal-sign(dt_)*(dFdx(eH)*R1+dFdy(eH)*R2)),ojo));}':''}
gT=normalize(vTg);if(mec>.5){gT=normalize(-tbn[1]+1e-5);}
// cada mechón mira un poco a su aire
vec3 z=vec3(rui(vRe*85.),rui(vRe*85.+9.),rui(vRe*85.+23.))-.5;gT=normalize(gT+z*${O.raso?'.10':'.55'}*pel);normal=normalize(normal+z*${O.raso?'.05':'.42'}*pel);
gT=normalize(gT-normal*dot(gT,normal)*.65);gP=pel*${O.raso?'.6':'1.'};gH=${capas?(O.raso?'.6+.4*hh':'hh'):`mec>.5?mix(.35,1.,hh):${O.raso?'.8':'.12'}`};gF=vZ.y*(1.-pel*.6);gB=(.6+.8*azh)*${(+O.brillo).toFixed(2)}*(1.+1.6*moj);}`)
   .replace('#include <lights_fragment_begin>',LUNA('{float su=suya();directLight.color*=abs(kS)*su;}'))
   // la luz del cielo no llega a la raíz, y de canto el pelo recoge la que hay
   .replace('#include <aomap_fragment>',`{float oc=mix(1.,mix(.62,1.10,gH)*${M.noche?'1.7':'1.1'},gP);reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc*mix(1.,.35,gP);float ra=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),bo=ra*ra*ra;{float k=mix(1.,.18,smoothstep(.45,.95,ra)*(1.-ojo));reflectedLight.indirectSpecular*=k${O.raso?'*(1.-.72*ojo)':''};reflectedLight.directSpecular*=k;}reflectedLight.indirectDiffuse+=reflectedLight.indirectDiffuse*bo*gP*gH*.9;}`);
  // las tiras y las capas no tienen revés
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0',capas?'1.0':'(gl_FrontFacing||vZ.z>.5)?1.0:-1.0'))};
 const mt=x=>new T.MeshStandardMaterial({map:c,normalMap:n,vertexColors:true,roughness:1,metalness:0,envMapIntensity:1.15,alphaTest:.5,alphaToCoverage:true,...x});
 const piel=conPiel(mt({side:2}),'pelaje-'+nombre,tex,{f:viste(false)}),gC=new T.InstancedBufferGeometry();for(const k in g.attributes)gC.setAttribute(k,g.attributes[k]);gC.setIndex(con);gC.instanceCount=MAX;
 const capa=conPiel(mt({side:0}),'pelaje-c-'+nombre,tex,{f:viste(true)}),v0=new T.Vector3(),v1=new T.Vector3();let ant=null;
 return{piel,gC,capa,u,tri:con.length/3,max:MAX,
  /** o = grupo de la criatura: de lejos, menos capas; al correr y con viento, el pelo se queda atrás */
  cuida(o,dt,t){const d=M.cam.position.distanceTo(o.position),k=O.raso?/* pelo corto de raso: a cuatro pasos ya no se distinguen las capas */(d<3?1:d<4.4?.5:0):d<5?1:d<9?.6:d<16?.3:0,N=Math.round(MAX*k);gC.instanceCount=N;capa.visible=N>0&&con.length>0;u.nC.value=max(1,N);u.tp.value=t;
   if(ant&&dt>1e-4)v0.subVectors(o.position,ant).divideScalar(dt);else v0.set(0,0,0);ant=(ant||new T.Vector3()).copy(o.position);v0.clampLength(0,9).multiplyScalar(-.10);v0.x+=(M.VIE?.[0]||0)*.35;v0.z+=(M.VIE?.[1]||0)*.35;v1.lerp(v0,1-Math.exp(-dt*7));u.vie.value.copy(v1).applyAxisAngle(T.Object3D.DEFAULT_UP,-o.rotation.y)}}}
