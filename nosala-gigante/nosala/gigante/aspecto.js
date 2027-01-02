// Los gigantes de piedra con su pueblo a hombros: carga datos/gigante-obra.bin, elige talla por distancia y los pinta con la luz de la isla. Las formas y la luz horneada son del taller (horno/gigante/empaca.mjs).
// Una llamada de dibujo por material (piedra de los gigantes, cal, barro, madera, tela y hojas) y otra más mientras una talla se funde con la siguiente. No hay saltos: el fundido lo decide la distancia de cada punto, con un tramado fino.
// La luz horneada trae dos soles (mañana y ocaso; la luna sale por donde se pone el sol). Las horas buenas son 'manana', 'ocaso' y 'noche'; aquí se añaden las dos que la isla no tenía.
import * as T from 'three';import {HORAS} from '../aspecto.js';import {cl,ss} from '../terreno.js';import {trozos} from '../pena.js';import {estorbos} from './estorbos.js';
const {hypot,min,max,floor,abs,round,PI,cos,sin,sqrt}=Math,V=T.Vector3,ASTRO=[-.47,.172,-.86];
HORAS.ocaso??={...HORAS.tarde,astro:ASTRO,cSol:['#ffb25c',3.18],cCie:['#7596c4',.76],cReb:['#c9a072',.26],aA:['#c99c8a',.88],aS:['#ffa04c',1.16],cHz:[1,.60,.26]};HORAS.noche??={...HORAS.luna,astro:ASTRO};
/** abre el archivo: índice y, por tipo, los puntos entrelazados (20 bytes) y los triángulos. Sin pantalla: vale en Node */
export async function abre(buf,cede=()=>0){const b=new Uint8Array(buf),L=new DataView(b.buffer,b.byteOffset).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(b.subarray(4,4+L))),d=new Uint8Array(await new Response(new Blob([b.subarray(4+L)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());let p=0;const G=[];
 for(const t of I.tipos){if(!t.n){G.push(null);continue}const n=t.n,A=new ArrayBuffer(n*20),w=new Uint16Array(A),y=new Uint8Array(A);
  const p2=(k,at)=>{let u=0;for(let i=0;i<n;i++){const z=d[p+i]|d[p+n+i]<<8;u=u+((z>>1)^-(z&1))&65535;w[i*10+at]=u}p+=2*n},p1=at=>{let u=0;for(let i=0;i<n;i++){const z=d[p+i];u=u+((z>>1)^-(z&1))&255;y[i*20+at]=u}p+=n};
  for(let k=0;k<4;k++)p2(k,k);for(let k=0;k<8;k++)p1(8+k);await cede();p2(0,8);p2(1,9);const m=t.ni,J=n>65535?new Uint32Array(m):new Uint16Array(m);let sig=0;for(let i=0;i<m;i++){const v=sig-(d[p+i]|d[p+m+i]<<8|d[p+2*m+i]<<16);J[i]=v;if(v===sig)sig++}p+=3*m;G.push({A,w,y,J,n});await cede()}
 return{I,G}}
/** por tipo (barro, madera, tela, piedra, cal, hojas), hasta dónde llegan la talla de cerca y la media, en metros; y cuánto duran los dos fundidos */
export const TALLAS={corte:[[28,90],[34,96],[42,110],[44,118],[30,92],[38,96]],funde:[7,20]};
const VERT=`attribute vec4 aP,aQ,aSo;
#if TIPO==1||TIPO==2
attribute float aId;uniform sampler2D tVe;varying float vH;
#endif
attribute vec2 aU;uniform vec3 uO,uD,uPal[48];uniform vec4 uUv;uniform float uSe;varying vec3 w,nn,vC;varying vec4 k;varying vec2 R;varying float vT;
void main(){w=uO+aP.xyz*uD;
#if TIPO==1||TIPO==2
 {int q=int(aId+.5);vH=texelFetch(tVe,ivec2(q&255,q>>8),0).r;if(vH>.98){gl_Position=vec4(0.,0.,2.,0.);return;}}
#endif
int c=int(aP.w*65535.+.5);vC=uPal[c];vec2 o=aQ.xy*2.-1.;nn=vec3(o,1.-abs(o.x)-abs(o.y));if(nn.z<0.)nn.xy=(1.-abs(nn.yx))*vec2(nn.x>=0.?1.:-1.,nn.y>=0.?1.:-1.);nn=normalize(nn);
 float z=floor(aSo.z*255.+.5);vT=mod(z,4.);k=vec4(aQ.z,mix(aSo.y,aSo.x,uSe),floor(z/4.)/63.,aSo.w);R=uUv.xy+aU*uUv.zw;
#if TIPO==2
 if(vC.r>1.5&&noc<.02){gl_Position=vec4(0.,0.,2.,0.);return;}/* las ventanas encendidas, solo de noche */
 {float s=pow(clamp(R.y/1.05,0.,1.),1.75);vec2 f=vec2(w.x*.9+w.y*1.4,w.z*1.1);float a=.55+racha(w.xz);if(vC.r<1.5){w.xz+=VI*(.085+.145*a)*s;w+=nn*(sin(t*4.1-R.y*4.4+f.x*2.4+f.y*1.8)*.068+sin(t*7.6-R.y*6.8+f.x*4.5)*.026)*s*a;}}
#endif
#if TIPO==5
 {float r=racha(w.xz),f=k.z*6.28;w.xz+=VI*(.05+.26*r)*aQ.w*(.75+.25*sin(t*1.3+w.x*.4+f*.2));w.y+=.05*sin(t*2.6+f)*(.2+r);}
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
// cuánto sol le quita el soldado a un punto de los gigantes, y cuánto se oscurece bajo sus pies
const SOLD=`uniform vec3 uPi;float solda(vec3 w,vec3 N){vec3 d=w-uPi;float a=1.;if(dot(d,d)<200.&&dot(d.xz,sL.xy)>-1.6){vec3 q=(mSh*vec4(w+N*.02,1.)).xyz;q.z-=.0008;if(all(greaterThan(q,vec3(.004)))&&all(lessThan(q,vec3(.996)))){float r=.0016+.0009*max(dot(d.xz,sL.xy),0.);a=1.-.86*(1.-.25*(texture(tSh,q+vec3(r,.4*r,0.))+texture(tSh,q+vec3(-.4*r,r,0.))+texture(tSh,q+vec3(-r,-.4*r,0.))+texture(tSh,q+vec3(.4*r,-r,0.))))*smoothstep(14.,7.,length(d));}}return a;}
float bajoPie(vec3 w){return 1.-.42*smoothstep(.62,.06,length((w-uPi)*vec3(1.,1.6,1.)));}`;
const FRAG=`varying vec3 w,nn,vC;varying vec4 k;varying vec2 R;varying float vT;
#if TIPO==1||TIPO==2
varying float vH;
#endif
uniform vec4 uCa;uniform sampler2D tRo,tQ;uniform vec4 fg[4];uniform vec4 uTa;uniform float uAb;${SOLD}
// una lectura por cada cara que cuente: casi siempre una o dos
vec3 e_,wx_,wy_;vec4 tri_(sampler2D S,float K,float o){vec4 a=vec4(0.);if(e_.x>.03)a+=e_.x*textureGrad(S,vec2(w.z,-w.y)*K+o,vec2(wx_.z,-wx_.y)*K,vec2(wy_.z,-wy_.y)*K);if(e_.y>.03)a+=e_.y*textureGrad(S,w.xz*K+.3+o,wx_.xz*K,wy_.xz*K);if(e_.z>.03)a+=e_.z*textureGrad(S,vec2(w.x,-w.y)*K+.6+o,vec2(wx_.x,-wx_.y)*K,vec2(wy_.x,-wy_.y)*K);return a;}
vec4 cae_(vec2 K,float o){float h=e_.x/(e_.x+e_.z+1e-4);vec4 a=vec4(0.);if(h<.96)a+=(1.-h)*textureGrad(tL,vec2(w.x*K.x+o,w.y*K.y),vec2(wx_.x*K.x,wx_.y*K.y),vec2(wy_.x*K.x,wy_.y*K.y));if(h>.04)a+=h*textureGrad(tL,vec2(w.z*K.x+o+.37,w.y*K.y),vec2(wx_.z*K.x,wx_.y*K.y),vec2(wy_.z*K.x,wy_.y*K.y));return a;}
vec3 pega_(vec2 v){return vec3(0.,-v.y,v.x)*e_.x+vec3(v.x,0.,v.y)*e_.y+vec3(v.x,-v.y,0.)*e_.z;}
float cap_(float y){return textureLod(tL,vec2(y*.021,.37),0.).r*.62+textureLod(tL,vec2(y*.083,.71),0.).g*.38;}
vec3 lumb(vec3 w,vec3 N){vec3 s=vec3(0.);for(int i=0;i<4;i++)if(fg[i].w>.01){vec3 d=fg[i].xyz-w;float q=dot(d,d),c=max(0.,1.-q/170.);s+=fg[i].w*c*c*3.4/(1.6+q)*(.35+.65*max(dot(N,d/sqrt(q+.01)),0.));}return s*vec3(1.,.40,.105);}
void main(){float ds=distance(w,cameraPosition);
 /* la casa en la que está, abierta como una de muñecas: se quita lo que queda entre la vista y él */if(uCa.w>.05){vec3 a=normalize(vec3(cameraPosition.x-uPi.x,0.,cameraPosition.z-uPi.z)),d=w-uPi;/* y lo que cuelga por encima, que se quedaría flotando */if(distance(w.xz,uCa.xz)<uCa.w*1.25&&w.y<uCa.y+uCa.w&&d.y>.12&&dot(d,a)>.42-/* ya en el balcón, el dintel tampoco */2.4*step(1.75,d.y)*step(2.1,distance(uPi.xz,uCa.xz)))discard;}
#if TIPO==1||TIPO==2
 /* lo que se cruza entre la cámara y él se quita entero (estorbos.js); este tramado solo dura lo que tarda en irse */if(vH>.01&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vH)discard;
#endif
#ifdef FUNDE
 {float h=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));int l=int(vT+.5);float a=l==0?1.:l==1?smoothstep(uTa.x-uTa.z,uTa.x,ds):smoothstep(uTa.y-uTa.w,uTa.y,ds),b=l==0?smoothstep(uTa.x-uTa.z,uTa.x,ds):l==1?smoothstep(uTa.y-uTa.w,uTa.y,ds):0.;/* las dos tallas se solapan a medio camino: así no quedan puntos de cielo en los bordes */if(h>=min(1.,a*2.)||h<b*2.-1.)discard;}
#endif
 wx_=dFdx(w);wy_=dFdy(w);vec3 N0=normalize(nn),vd=(w-cameraPosition)/ds;
#if TIPO==4||TIPO==0
 if(vT>.5){N0=normalize(cross(wx_,wy_));if(dot(N0,vd)>0.)N0=-N0;}else/* de lejos, cada cara plana: los puntos van soldados */
#endif
#if TIPO!=3&&TIPO!=5
 if(!gl_FrontFacing)N0=-N0;
#endif
 vec3 N=N0,c;float ce=smoothstep(40.,8.,ds),me=smoothstep(150.,30.,ds),up=smoothstep(.45,.9,N0.y),ao=k.x,al=1.;e_=pow(abs(N0),vec3(6.));e_/=dot(e_,vec3(1.));
#if TIPO==3
 // la piedra de los gigantes: la misma de los acantilados, con sillares labrados, marcas de cincel de cerca, musgo en la sombra y chorretones de lluvia
 vec3 a1=vec3(.5,.5,.5),a2=a1;if(me>.01)a1=mix(a1,tri_(tRo,.085,0.).rgb,me);float m2=smoothstep(90.,35.,ds);if(m2>.01)a2=mix(a2,tri_(tRo,.31,0.).rgb,m2);float g1=tri_(tL,.021,0.).r,g2=tri_(tL,.09,0.).g,g4=ce>.01?tri_(tL,1.7,0.).g:.5;
 {float ga=cae_(vec2(.034,.0045),0.).g,y=w.y+.045*w.x-.03*w.z+(ga-.5)*3.+(g2-.5)*.8,c0=cap_(y),c1=cap_(y+.55);c=mix(vec3(.30,.135,.090),vec3(.56,.305,.185),smoothstep(.36,.50,c0));c=mix(c,vec3(.64,.42,.285),smoothstep(.50,.60,c0));c=mix(c,vec3(.68,.49,.385),smoothstep(.62,.68,c0)*.7);
  N=normalize(N+vec3(0.,(c0-c1)*3.2*(1.-up),0.)+pega_(a1.xy*2.-1.)*.5*me+pega_(a2.xy*2.-1.)*.30*m2);c*=(.62+.55*a1.z)*(.72+.5*a2.z);
  if(ce>.01){vec3 a3=tri_(tRo,1.1,0.).rgb;c*=mix(1.,.70+.62*a3.z,ce);N=normalize(N+pega_(a3.xy*2.-1.)*.26*ce);}/* de cerca, el grano: el taller no lo tenía y se veía lisa */
  // juntas de sillar ciclópeo en las caras esculpidas del gigante (nunca en losas planas de suelo pisable)
  float vertical=1.-smoothstep(.55,.82,N0.y);
  float silVis=smoothstep(85.,16.,ds)*vertical;
  float silJ=0.;
  if(silVis>.01){
   float sy=w.y*.78+(g2-.5)*.09;float row=floor(sy),fy=fract(sy);
   float sh=((w.x*e_.z+w.z*e_.x+(w.x+w.z)*.5*e_.y)*.48)+mod(row,2.)*.5+(g1-.5)*.12;
   float fx=fract(sh),colId=floor(sh);
   float bRnd=fract(sin(row*12.9898+colId*78.233)*43758.5453);
   float jh=smoothstep(.042,.008,min(fy,1.-fy));
   float jv=smoothstep(.032,.006,min(fx,1.-fx))*smoothstep(.25,.65,g2+.22);
   silJ=max(jh,jv*.82)*silVis;
   // tono distinto por sillar + sombra honda en la junta + canto biselado en la normal
   c*=mix(1.,.90+.20*bRnd,silVis*.75);
   c*=1.-.46*silJ;
   float bvy=(smoothstep(.08,.015,fy)-smoothstep(.92,.985,fy))*silVis;
   N=normalize(N+vec3(0.,bvy*.42,0.));
   // marcas de cincel de cerca: estrías finas de labra manual por bloque, rotas por el grano
   if(ce>.01){
    float dirC=bRnd>.5?1.:-1.;
    float chU=(w.x+w.z)*27.5+w.y*19.5*dirC+g2*6.5;
    float chS=sin(chU*3.14159)*smoothstep(.38,.74,g4+.14)*(1.-silJ)*smoothstep(28.,6.,ds);
    c*=1.+.048*chS*ce;
    N=normalize(N+pega_(vec2(chS*dirC,chS))*.13*ce);
   }
  }
  c*=1.-(1.-up)*.26*smoothstep(.40,.66,cae_(vec2(.075,.0052),g1*.06).g*.6+cae_(vec2(.23,.016),g1*.2).g*.4);c=mix(c,vec3(.62,.50,.38)*(.7+.4*g4),up*.6);c*=vC;
  // misma piedra que el acantilado de la cala: rebaja el naranja sobrado en el cuerpo tallado (sin apagar la calle de arriba) y mete polvo pálido en juntas y repisas
  {float cuerpo=smoothstep(45.5,38.,w.y)*max(vertical,.58);
   float lumP=dot(c,vec3(.3,.59,.11));
   c=mix(c,vec3(lumP)*vec3(1.06,.97,.88),cuerpo*.44);
   float polvo=(smoothstep(.05,.45,up)*smoothstep(.35,.72,g1*.55+g2*.45)+silJ*smoothstep(.25,.75,g2)*.82)*smoothstep(95.,12.,ds);
   c=mix(c,vec3(.66,.59,.50)*(.78+.34*g4),polvo*.38*(1.-smoothstep(.8,.2,k.y)*.45));}
  // musgo húmedo en lo bajo y musgo seco/liquen ocre metido en las juntas y grietas en sombra (nunca sobre las losas soleadas de la calle)
  {float zonaM=smoothstep(44.5,33.,w.y)*max(vertical,smoothstep(.55,.90,silJ));
   float som=max(smoothstep(.76,.16,k.y)*smoothstep(.98,.32,ao*.55+k.y*.45),silJ*smoothstep(.90,.22,k.y)*.90);
   float rep=smoothstep(.02,.55,N0.y+.65*silJ);
   float mRu=smoothstep(.22,.60,g2*.52+g1*.48+silJ*.46+rep*.20);
   float mus=zonaM*som*mRu*smoothstep(1.2,3.4,w.y)*smoothstep(125.,14.,ds);
   float seco=smoothstep(7.,24.,w.y)*.65+smoothstep(.25,.65,k.y)*.35;
   vec3 colH=mix(vec3(.062,.112,.032),vec3(.175,.215,.065),g4*.65+g2*.35);
   vec3 colS=mix(vec3(.205,.198,.112),vec3(.315,.285,.155),g4*.6+g2*.4);
   c=mix(c,mix(colH,colS,clamp(seco,0.,1.)),mus*.84);
   N=normalize(N+pega_(vec2(g4-.5,g2-.5))*.24*mus*ce);}}
#elif TIPO==0
 // barro cocido: tinajas y tejas
 {vec3 a2=tri_(tRo,.9,0.).rgb;float g2=tri_(tL,.35,0.).g,g3=tri_(tL,1.3,0.).r;c=vC*mix(vec3(.265,.20,.165),vec3(.43,.345,.285),smoothstep(.3,.7,g2*.6+g3*.4))*(.55+.75*a2.z);c*=mix(1.,.55,smoothstep(.46,.62,cae_(vec2(.7,.05),.2).g)*(1.-up)*.7);N=normalize(N+pega_(a2.xy*2.-1.)*.28*ce);}
#elif TIPO==4
 // cal vieja sobre barro: clara, con el barro asomando por abajo y por los cantos
 {vec3 a3=ce>.01?tri_(tRo,1.1,0.).rgb:vec3(.5);float g2=tri_(tL,.09,0.).g,g3=tri_(tL,.41,0.).r,g4=ce>.01?tri_(tL,1.7,0.).g:.5;c=vC*(.80+.20*g2)*(.86+.22*g3)*(.80+.35*a3.z);/* desconchones: pocos, y donde los hay de verdad, en lo bajo y en los rincones; lo demás, cal lisa */float de=smoothstep(.612,.70,g2*.55+g3*.45+.11*smoothstep(.62,.25,k.x)-.030);vec3 ad=vec3(.60,.40,.27)*(.7+.5*g4);ad*=.80+.34*g3;float bo=smoothstep(.02,.30,de)*smoothstep(.75,.35,de);c=mix(c,ad,smoothstep(.12,.42,de)*.92);c*=1.-.22*bo*ce;c*=mix(vec3(1.),vec3(.52,.47,.44),smoothstep(.46,.64,cae_(vec2(.41,.03),g2*.2).g)*(1.-up)*.6);N=normalize(N+pega_(a3.xy*2.-1.)*.22*ce);}
#elif TIPO==1
 // madera vieja: veta, rajas y gris de sol por arriba. La soga (color por encima de 1,3), cáñamo torcido
 {vec3 a3=ce>.01?tri_(tRo,1.1,0.).rgb:vec3(.5);if(vC.r>1.3){float s_=.5+.5*sin((R.x*46.+R.y*30.)*1.4);c=vec3(.235,.190,.135)*vC*.60*mix(1.,.80+.26*s_,ce)*(.75+.5*a3.z);}
 else{float fi=texture2D(tL,vec2(R.x*.5+R.y*.1,R.y*2.6)).r,f2=texture2D(tL,vec2(R.x*.16+.4,R.y*7.3+R.x*.05)).g;c=mix(vec3(.170,.118,.080),vec3(.455,.355,.255),smoothstep(.22,.78,fi))*(.68+.56*a3.z);c*=1.-.62*ce*smoothstep(.60,.70,f2);N=normalize(N+pega_(a3.xy*2.-1.)*.4*ce);c=mix(c,vec3(.44,.385,.31)*(.7+.5*fi),up*.42)*vC;}}
#elif TIPO==2
 {float g3=tri_(tL,.41,0.).r,hi=.5+.5*sin(R.x*420.)*sin(R.y*420.);c=vC*(.76+.34*g3)*(.88+.16*hi*ce);if(vC.r<1.5&&R.x+R.y>.001){/* bajo deshilachado en hilos finos de urdimbre */float fr_=texture2D(tL,vec2(R.x*13.+w.x*.45,R.y*2.4)).r,fle=R.y-.960-.125*(fr_-.45);if(fle>0.){float hiV=sin(R.x*320.+fr_*11.);if(fle>.078||hiV<mix(-.20,.82,fle/.078))discard;}/* cenefa, costura, pespunte y pliegues hondos que caen desde el nudo */float by=min(R.y,1.1-R.y),ar=texture2D(tL,vec2(R.x*.34+R.y*.07,R.y*.12)).g,pl_=sin(R.x*9.4+R.y*.7)*.5+.5;vec3 ot=vC.b>vC.r?vec3(.66,.56,.40):vec3(.115,.20,.235);float ba=smoothstep(.012,.0,abs(by-.075)-.018)+smoothstep(.006,.0,abs(by-.125)-.004);c=mix(c,ot*(.75+.4*g3),min(1.,ba)*.72);float brd=min(min(R.x,3.-R.x),min(R.y,1.1-R.y)),punt=smoothstep(.034,.016,abs(brd-.042))*step(.15,sin((R.x+R.y)*95.));c*=1.-.34*ce*smoothstep(.016,.004,abs(fract(R.x)-.5)*.6)-.28*smoothstep(.024,.0,by)-.34*ce*punt;c*=.68+.38*ar+.28*(pl_-.5)*smoothstep(.04,.62,R.y);N=normalize(N+vec3(1.,0.,1.)*((ar-.5)*.72+(pl_-.5)*.78));}if(vC.r<1.5)c=mix(c,mix(c,vec3(dot(c,vec3(.3,.59,.11))),.3)*.7,noc);}
#endif
 float so=k.y*nube(w.xz);so*=mix(1.,smoothstep(.6,1.,k.y)*smoothstep(.2,.7,ao),noc);if(so>.01)so*=solda(w,N0);
#if TIPO==5
 {vec4 q=texture2D(tQ,R);al=clamp((q.g-.42)/max(fwidth(q.g),.08)+.5,0.,1.);if(al<.1)discard;float lu=q.r/max(q.g,.1),ed=q.b/max(q.g,.1),tr=pow(max(dot(vd,L),0.),2.5),nl=max(dot(N,L)*.75+.25,0.);c=mix(vec3(.030,.070,.028),vec3(.125,.180,.042),lu*.95+.2*k.w);c=mix(c,vec3(.36,.215,.055)*(.35+lu),smoothstep(.55,.95,ed)*.80);vec3 tl=mix(vec3(.26,.30,.035),vec3(.52,.42,.065),smoothstep(.80,1.25,k.w+.2));
  vec3 o=c*(ao*.80+.20)*(cCie*(.55+.45*N.y)*1.2+cReb*.8*max(-N.y,0.))+c*ao*cSol*so*nl*1.15+tl*cSol*so*ao*ao*(tr*.55+.10*nl)*(.2+lu)+c*lumb(w,N)*.8;gl_FragColor=vec4(aire(o,w),al);}
#else
 // mojado: al pie, la raya que deja el agua. Sube y baja con la marea
 {float y=w.y-nM,m=smoothstep(1.5,.15,y+(texture2D(tL,vec2(w.x+w.z,w.y)*.21).g-.5)*1.1);c*=1.-.52*m;c=mix(c,vec3(.10,.115,.075),m*.35*smoothstep(1.,-.5,y));}
#if TIPO==3||TIPO==1
 if(ce>.01&&w.y<3.2&&w.y>-2.){/* lo que deja el mar: verdín abajo, lapas en medio y una raya de sal */float q1=tri_(tL,.45,0.).g,q2=tri_(tL,2.7,.3).r,h=w.y+(q1-.5)*1.1,la=smoothstep(.56,.68,q2)*smoothstep(.42,.58,tri_(tL,.9,.6).r)*smoothstep(.25,.75,h)*smoothstep(2.15,1.5,h);c=mix(c,vec3(.70,.64,.54),ce*.55*smoothstep(2.0,2.2,h)*smoothstep(2.6,2.25,h)*smoothstep(.35,.6,q2));c=mix(c,mix(vec3(.050,.075,.026),vec3(.155,.185,.060),q2),ce*.80*smoothstep(1.15,.35,h));c=mix(c,vec3(.36,.33,.285)*(.5+.9*q2),ce*la*.75);}
#endif
 c*=bajoPie(w);
 // partes cerradas (pasadizo, casas, huecos hondos): penumbra legible en pizarra fría (#424856-#616C7D, nunca negro), sin tocar la calle dorada al sol
 float ab=smoothstep(.08,.84,ao),pen=mix(.62,1.,ab);
 float enc=smoothstep(.54,.10,ao)*smoothstep(.26,.02,k.y)*(1.-noc);
 float tun=smoothstep(26.5,28.5,w.y)*smoothstep(33.8,31.2,w.y)*smoothstep(272.,275.5,w.z)*smoothstep(286.5,283.,w.z)*smoothstep(.35,.04,k.y)*(1.-noc);
 float hond=max(enc,tun*.95);
 vec3 cie=mix(cCie*vec3(.56,.54,.58),cCie*vec3(.95,.97,1.03),ab)*(.54+.46*ao)*pen,reb=cReb*vec3(1.10,.98,.86)*(1.32*ao*(1.-.52*N.y)+.82*(1.-ab)*(1.-.65*noc));
 vec3 piz=vec3(.095,.108,.134)*(.72+.28*up+.22*abs(N.x));
 cie=mix(cie,cie*vec3(.72,.80,.94)*.86+piz,hond);
 reb=mix(reb,reb*vec3(.66,.74,.88)*.76+piz*.80,hond);
 cie*=1.+1.12*noc;{float cer=.14*ce*(1.-noc)*(1.-k.y)*(1.-hond*.85);cie*=1.+cer;reb*=1.+cer*1.25;}
 float ndl=max(dot(N,L),0.),solK=mix(max(ndl*.88+.28*up+.08,0.),max(ndl*.96+.04,0.),noc);
 vec3 solCol=mix(vec3(1.14,.99,.80),vec3(1.),noc);
#if TIPO==3
 // la piedra del cuerpo recibe un sol un punto menos anaranjado que la cal de la calle: así casa con el acantilado sin apagar el pueblo de los hombros
 solCol=mix(solCol,vec3(1.03,.96,.88),smoothstep(45.5,38.,w.y)*(1.-noc)*.55);
#endif
 vec3 solLuz=cSol*solCol*so*solK*(1.35-.24*noc);
 vec3 o=c*(cie*(.54+.46*N.y)+reb+solLuz);
#if TIPO==2
 o+=c*cSol*so*pow(max(dot(vd,L),0.),3.)*.38;if(vC.r>1.5)o=vC*vec3(.095,.085,.10)*(.75+.35*texture2D(tL,R*.9+.2).r)*(.92+.08*sin(t*7.+w.x*3.)*sin(t*3.1+w.y));else
#endif
 o+=c*lumb(w,N)*(.35+.65*ao);
 o+=c*cSol*so*pow(1.-max(dot(N,-vd),0.),4.)*max(dot(vd,L),0.)*.55*smoothstep(.45,.85,ao)*smoothstep(.3,.9,k.y);/* filo de luz a contraluz */
 // niebla baja de la cala pegada a los pies y tobillos del gigante (nunca en la calle ni al acercarse mucho)
 {float nH=smoothstep(13.5,1.2,w.y-max(0.,nM*.4))*smoothstep(7.,34.,ds)*smoothstep(32.,16.,cameraPosition.y)*(1.-hond*.6);
  float nR=texture2D(tL,w.xz*.028+vec2(-t*.006,t*.004)).r;
  vec3 brCol=mix(vec3(.36,.52,.56)*(cCie*.85+vec3(.24)),hor(vd)*vec3(.92,.90,.88),.45);
  o=mix(o,brCol,nH*(.22+.18*nR));}
 gl_FragColor=vec4(aire(o,w),1.);
#endif
`;
/** cx: lo que isla-bella.js da a sus piezas (T, e, cam, D, As, W, pinta, SOL, X, lee, tQ, alt, calidad). hora: la hora con la que empieza, si no es la del sitio */
export async function gigante(cx){const{e,cam,D,As,W,pinta,SOL,X,alt,calidad=1}=cx,cede=cx.cede||(()=>0),{I,G}=await abre(await cx.lee('gigante-obra.bin'),cede),bajo=calidad<.6,cosas=[],[ox,oy,oz,dx,dy,dz]=I.caja,pal=Array.from({length:48},(_,i)=>new V(...(I.pal[i]||[1,1,1])));
 const nM=W.nM||{value:0},modo={/** en lo alto del acantilado: menos llamadas */seco:false},un={uO:{value:new V(ox,oy,oz)},uD:{value:new V(dx,dy,dz)},uPal:{value:pal},uSe:{value:0},tRo:{value:X.roc_n},tQ:cx.tQ||{value:null},uPi:{value:new V(0,-99,0)},/** lo pone el capítulo: palos y telas que tapan al soldado, abiertos */uAb:{value:0},uCa:{value:new T.Vector4()},tVe:{value:null},nM,uTa:{value:new T.Vector4()},fg:{value:[0,1,2,3].map(()=>new T.Vector4())}},K=bajo?.62:1;
 const ES={},uT=[],cor=TALLAS.corte.map(c=>c.map(v=>v*K)),f1=TALLAS.funde[0]*K,f2=TALLAS.funde[1]*K,Fu=[f1,f2,0];
 const CAB=t=>`\n#define TIPO ${t}\n`,PIE=()=>FRAG,mats=[],mat=(t,uv,fu)=>{const o={side:t===3?0:2};if(t===5)o.alphaToCoverage=true;const m=pinta({...un,uTa:(uT[t]??={value:new T.Vector4()}),...(ES[t]?{tVe:{value:ES[t].tx}}:{}),uUv:{value:new T.Vector4(...uv)}},CAB(t)+VERT,(fu?'\n#define FUNDE':'')+CAB(t)+PIE(t),o);mats.push(m);return m};
 // ---- una malla por tipo, y otra para lo que se está fundiendo ----
 for(const[t,q]of G.entries()){if(!q)continue;const g=new T.BufferGeometry();
  /* three no mezcla anchos en un mismo bloque: los bytes van aparte, de ocho en ocho */const by=new Uint8Array(q.n*8);for(let i=0;i<q.n;i++)for(let j=0;j<8;j++)by[i*8+j]=q.y[i*20+8+j];const po=new Uint16Array(q.n*4),uv=new Uint16Array(q.n*2);for(let i=0;i<q.n;i++){for(let j=0;j<4;j++)po[i*4+j]=q.w[i*10+j];uv[i*2]=q.w[i*10+8];uv[i*2+1]=q.w[i*10+9]}
  const bi=new T.InterleavedBuffer(by,8);g.setAttribute('aP',new T.BufferAttribute(po,4,true));g.setAttribute('aQ',new T.InterleavedBufferAttribute(bi,4,0,true));g.setAttribute('aSo',new T.InterleavedBufferAttribute(bi,4,4,true));g.setAttribute('aU',new T.BufferAttribute(uv,2,true));g.setIndex(new T.BufferAttribute(q.J,1));if(t===1||t===2){/* las piezas que pueden quitarse de en medio: solo las de cerca */const J=[];for(const c of I.tipos[t].tro)if(!c[0])for(let i=c[1];i<c[1]+c[2];i++)J.push(q.J[i]);const E=estorbos(q.n,i=>[ox+q.w[i*10]/65535*dx,oy+q.w[i*10+1]/65535*dy,oz+q.w[i*10+2]/65535*dz],i=>q.w[i*10]+q.w[i*10+1]*65536+q.w[i*10+2]*4294967296+','+q.w[i*10+3],J),b=new Uint8Array(65536);const tx=new T.DataTexture(b,256,256,T.RedFormat);tx.needsUpdate=true;ES[t]={E,b,tx};g.setAttribute('aId',new T.BufferAttribute(E.id,1));await cede()}
  const T_=I.tipos[t],n=T_.tro.length,by4=q.n>65535?4:2,mk=fu=>{const o=trozos(g,mat(t,T_.uv,fu),n);o.name='gigante-'+t+(fu?'-funde':'');o.renderOrder=0;o.visible=false;e.add(o);return o};cosas.push({t,uT:uT[t]??={value:new T.Vector4(...cor[t],f1,f2)},g,by4,tro:T_.tro,o:mk(0),f:mk(1)});await cede()}
 // ---- el sol y el cielo que recibe quien anda por encima: se pregunta a los puntos del suelo de la obra que haya cerca de los pies ----
 const SU=new Map(),CU=.5,LL=(x,y,z)=>(floor(x/CU)*1024+floor(y*4))*1024+floor(z/CU);for(const[t,q]of G.entries()){if(!q||t===2||t===5)continue;const P=i=>[q.w[i*10]/65535*dx,q.w[i*10+1]/65535*dy,q.w[i*10+2]/65535*dz];for(const c of I.tipos[t].tro){if(c[0])continue;for(let i=c[1];i<c[1]+c[2];i+=3){const J=[q.J[i],q.J[i+1],q.J[i+2]],[a,b,d]=J.map(P),ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz);if(abs(ny)<l*.7||l<.004)continue;
   const n=min(24,Math.ceil(max(hypot(ux,uz),hypot(vx,vz),hypot(vx-ux,vz-uz))/.45));for(let j=0;j<n;j++)for(let k=0;k<n-j;k++){const u=(j+.33)/n,v=(k+.33)/n,w=1-u-v,c=LL(a[0]+ux*u+vx*v,a[1]+uy*u+vy*v,a[2]+uz*u+vz*v);let r=SU.get(c);if(!r)SU.set(c,r=[0,0,0,0]);for(let m=0;m<3;m++){const at=m<2?12+m:10;r[m]+=q.y[J[0]*20+at]*w+q.y[J[1]*20+at]*u+q.y[J[2]*20+at]*v}r[3]+=255}}}await cede()}
 /** {sol, cielo} de 0 a 1 para unos pies en (x, y, z), o null si ahí no hay obra debajo */const luzEn=(x,y,z)=>{let a=0,b=0,c=0,n=0;x-=ox;z-=oz;y-=oy;for(let i=-1;i<2;i++)for(let k=-1;k<2;k++){/* de arriba abajo, el primer suelo que aparezca */let r=null;for(let j=1;j>-4&&!r;j--)r=SU.get(LL(x+i*CU,y+j*.25,z+k*CU));if(r){const p=1/(1+2*(i*i+k*k))/r[3]*255;a+=r[0]*p;b+=r[1]*p;c+=r[2]*p;n+=r[3]*p}}return n?{sol:un.uSe.value>.5?a/n:b/n,cielo:c/n}:null};
 // ---- la sombra de los gigantes en el suelo: cada triángulo de la talla de lejos, echado por la línea del sol ----
 const NN=D.N,RES=D.RES,somb=by=>{const h=hypot(SOL.x,SOL.z),ta=SOL.y/h,ux=SOL.x/h,uz=SOL.z/h,M=new Uint8Array(NN*NN),ca=(x,y,z)=>{/* baja por el rayo hasta dar en el suelo */let s=0;for(let i=0;i<5;i++)s=max(0,(y-max(-.3,D.alt(x-ux*s,z-uz*s)))/ta)*.7+s*.3;return[(x-ux*s-D.X0)/RES,(z-uz*s-D.Z0)/RES]};let x0=NN,x1=0,z0=NN,z1=0;
  for(const c of cosas){if(c.t===5)continue;const q=G[c.t],me=new Map(),pu=i=>{let v=me.get(i);if(!v)me.set(i,v=ca(ox+q.w[i*10]/65535*dx,oy+q.w[i*10+1]/65535*dy,oz+q.w[i*10+2]/65535*dz));return v};for(const[l,ini,n]of c.tro){if(l!==2)continue;for(let i=ini;i<ini+n;i+=3){const[a,b,d]=[pu(q.J[i]),pu(q.J[i+1]),pu(q.J[i+2])],i0=max(1,floor(min(a[0],b[0],d[0]))),i1=min(NN-2,max(a[0],b[0],d[0])+1),j0=max(1,floor(min(a[1],b[1],d[1]))),j1=min(NN-2,max(a[1],b[1],d[1])+1);if(i1-i0>400||j1-j0>400)continue;const D_=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(abs(D_)<1e-6)continue;x0=min(x0,i0);x1=max(x1,i1);z0=min(z0,j0);z1=max(z1,j1);for(let y=j0;y<=j1;y++)for(let x=i0;x<=i1;x++){const u=((b[1]-d[1])*(x-d[0])+(d[0]-b[0])*(y-d[1]))/D_,v=((d[1]-a[1])*(x-d[0])+(a[0]-d[0])*(y-d[1]))/D_;if(u>-.02&&v>-.02&&u+v<1.02)M[y*NN+x]=1}}}}
  x0=max(2,floor(x0)-2);z0=max(2,floor(z0)-2);x1=min(NN-3,x1+2);z1=min(NN-3,z1+2);for(let y=z0;y<=z1;y++)for(let x=x0;x<=x1;x++){let s=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)s+=M[(y+j)*NN+x+i];if(s)by[(y*NN+x)*2]*=1-s/9}};
 As.est.encima.push(somb);
 // ---- dónde hay piedra, a bulto (casillas de 1,5 m): para que el sol no deslumbre a través de un gigante ----
 const Cv=1.5,nx_=(dx/Cv|0)+2,ny_=(dy/Cv|0)+2,nz_=(dz/Cv|0)+2,VO=new Uint8Array(nx_*ny_*nz_);for(const t of[3,4]){const q=G[t];if(q)for(let i=0;i<q.n;i++)VO[((q.w[i*10+1]/65535*dy/Cv|0)*nz_+(q.w[i*10+2]/65535*dz/Cv|0))*nx_+(q.w[i*10]/65535*dx/Cv|0)]=1}
 const dentro=(x,y,z)=>{x=(x-ox)/Cv|0;y=(y-oy)/Cv|0;z=(z-oz)/Cv|0;return x>=0&&y>=0&&z>=0&&x<nx_&&y<ny_&&z<nz_?VO[(y*nz_+z)*nx_+x]:0};As.est.tapaSol=o=>{for(let s=2.5;s<190;s+=1.2)if(dentro(o.x+SOL.x*s,o.y+SOL.y*s,o.z+SOL.z*s))return true;return false};
 // ---- la espuma: un corro alrededor de cada pie, a ras del agua ----
 const PIES=cx.pies||pies(G,I),mE=pinta({nM,fE:{value:1}},'attribute vec3 aF;varying vec3 w;varying vec2 u;void main(){w=vec3(position.x,nM+.05,position.z);u=aF.xy;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',`varying vec3 w;varying vec2 u;void main(){float n=texture2D(tL,w.xz*.11+t*.012).r,n2=texture2D(tL,w.xz*.37-t*.02).g,a=0.,r=u.x+(n-.5)*.55;a=smoothstep(.34,.04,r)*(.45+.55*smoothstep(.35,.6,n2));for(int i=0;i<2;i++){float q=fract(t*.13+float(i)*.5+n*.4);a=max(a,smoothstep(.11,.0,abs(r-q*.95))*(1.-q)*smoothstep(0.,.12,q)*smoothstep(.30,.55,n2+.12));}a*=smoothstep(1.,.75,u.x)*.9;if(a<.02)discard;float so=nube(w.xz);gl_FragColor=vec4(aire(vec3(.93,.86,.80)*(cCie*.75+cSol*so*.26),w),a);`,{transparent:true,depthWrite:false,side:2});let oE=null;
 {const P=[],F=[],J=[];for(const[x,z,r]of PIES){const n=40,o=P.length/3;for(let i=0;i<=n;i++){const g=i/n*2*PI;for(const[q,u]of[[r*.72,0],[r+3.2,1]]){P.push(x+cos(g)*q,0,z+sin(g)*q);F.push(u,i/n,0)}}for(let i=0;i<n;i++){const v=o+i*2;J.push(v,v+1,v+2,v+1,v+3,v+2)}}if(J.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aF',new T.Float32BufferAttribute(F,3));g.setIndex(J);oE=new T.Mesh(g,mE);oE.frustumCulled=false;oE.matrixAutoUpdate=false;oE.renderOrder=4;e.add(oE)}}
 // ---- en cada imagen: qué trozos y con qué talla ----
 const fr=new T.Frustum(),B=new T.Matrix4(),S=new T.Sphere(),LZ=I.luces.map(q=>({p:new V(q[0],q[1],q[2]),k:q[3]})),yo={x:0,y:-99,z:0},TOPE=bajo?90000:146000;let tri=0,kd=1;/* kd: si en un sitio se juntan demasiados triángulos, las tallas se acercan poco a poco; con el fundido no se nota */
 const orden=(a,b)=>a.mi-b.mi,elige=()=>{const p=cam.position;fr.setFromProjectionMatrix(B.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));tri=0;for(const c of cosas){let n=0,m=0;const L=[],[c1,c2]=cor[c.t],de=[0,c1*kd,c2*kd],a=[c1*kd,c2*kd,1e9];c.uT.value.set(c1*kd,c2*kd,f1,f2);for(const q of c.tro){const l=q[0],x=q[3]-p.x,y=q[4]-p.y,z=q[5]-p.z,r=q[6],d=hypot(x,y,z),mi=d-r,ma=d+r;if(mi>a[l]||(l&&ma<de[l]-Fu[l-1]))continue;/* de espaldas entera */if(q[10]<1.5&&d>r&&(x*q[7]+y*q[8]+z*q[9])>d*q[10]+r)continue;S.center.set(q[3],q[4],q[5]);S.radius=r+.4;if(!fr.intersectsSphere(S))continue;(q.o??={q}).mi=mi;/* en lo seco, telas y hiedra sin fundido */if(modo.seco&&(c.t===2||c.t===5)){if(mi<de[l]||mi>=a[l])continue;q.o.en=true}else q.o.en=(!l||mi>=de[l])&&(l===2||ma<=a[l]-Fu[l]);L.push(q.o)}
   /* primero lo cercano: lo que tapa ahorra pintar lo tapado */L.sort(orden);for(const{q,en}of L){const o=en?c.o:c.f,i=en?n++:m++;o._multiDrawStarts[i]=q[1]*c.by4;o._multiDrawCounts[i]=q[2];tri+=q[2]/3}
   c.o._multiDrawCount=n;c.f._multiDrawCount=m;c.o.visible=n>0;c.f.visible=m>0}};
 const hora=()=>{const l=hypot(SOL.x,SOL.z)||1,q=I.soles.map(s=>{const m=hypot(s[0],s[2]);return(s[0]*SOL.x+s[2]*SOL.z)/m/l});un.uSe.value=q[0]>q[1]?1:0;/* con el sol alto la arena ya brilla sola */if(W.tAre)un.uSe.value?W.tAre.value.set(1.08,1.,.92):W.tAre.value.set(1.45,1.17,.90)};hora();
 /* el soldado, encima de la obra: su sol es el de la piedra que pisa */const sitio0=As.est.sitio;As.est.sitio=f=>{if(f.y<alt(f.x,f.z)+.6)return sitio0?.(f)??null;const l=luzEn(f.x,f.y,f.z);return l?l.sol*(W.noc.value>.5?.8:1):null};
 /* la arena cálida y la roca roja del taller, y más color en la hierba: la isla y los gigantes son de la misma piedra */if(W.viva)W.viva.value=1;
 for(const[x,z,r]of PIES)As.mancha?.(x,z,r*1.5,.5);
 return{I,mats,un,modo,estorbos:ES,cosas,luzEn,pies:PIES,elige,hora,alza(){},/** triángulos de cerca */TRI:cosas.reduce((s,c)=>s+c.tro.reduce((u,q)=>u+(q[0]?0:q[2]/3),0),0),get tri(){return tri},/** ¿hay piedra a bulto en ese punto? */dentro,/** MB en la tarjeta */megas:cosas.reduce((s,c)=>s+G[c.t].n*20+G[c.t].J.byteLength,0)/1048576,
  /** el nivel del mar, en metros: mueve el agua, la orilla, la espuma y lo mojado de los pies */marea(y){nM.value=y;if(As.est.mar)As.est.mar.position.y=y},
  /** material de los gigantes para una pieza suelta (una escala que se lleva, una puerta). tipo: 0 barro, 1 madera, 2 tela, 4 cal. La malla lleva position y normal, y si quiere uv; se mueve con su matriz */suelta(tipo=1,co=[1,1,1]){const m=pinta({...un,uCo:{value:new V(...co)},uLu:{value:new T.Vector2(1,1)}},CAB(tipo)+'uniform vec3 uCo;uniform vec2 uLu;varying vec3 w,nn,vC;varying vec4 k;varying vec2 R;varying float vT;\n#if TIPO==1||TIPO==2\nvarying float vH;\n#endif\nvoid main(){mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=m*instanceMatrix;\n#endif\nw=(m*vec4(position,1.)).xyz;nn=normalize(mat3(m)*normal);vC=uCo;vT=0.;R=vec2(position.x+position.z,position.y);k=vec4(uLu.y,uLu.x,0.,0.);\n#if TIPO==1||TIPO==2\nvH=0.;\n#endif\ngl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',CAB(tipo)+PIE(tipo),{side:2});/** m.luz(l): lo que devuelve luzEn */m.luz=l=>{if(l)m.uniforms.uLu.value.set(l.sol,max(.25,l.cielo))};mats.push(m);return m},
  paso(dt,foco){const p=foco||yo;un.uPi.value.set(p.x,p.y,p.z);if(foco&&un.uAb.value>.5){const c=cam.position,a=[c.x,c.y,c.z],b=[p.x,p.y+1.05,p.z];for(const k in ES){const o=ES[k];if(o.E.paso(dt,a,b)){o.b.set(o.E.ve);o.tx.needsUpdate=true}}}{const q=tri>TOPE?max(.55,kd*TOPE/tri):tri<TOPE*.88?min(1,kd*1.12):kd;kd+=(q-kd)*(1-Math.exp(-dt*2))}elige();if(oE)oE.visible=nM.value>-6&&!modo.seco;
   if(W.noc.value>.02){const c=cam.position,q=LZ.map(l=>[l.p.distanceToSquared(c)/(l.k*l.k),l]).sort((a,b)=>a[0]-b[0]);for(let i=0;i<4;i++){const l=q[i]?.[1],v=un.fg.value[i];if(l)v.set(l.p.x,l.p.y,l.p.z,l.k*W.noc.value*(.94+.06*sin(W.t.value*(6+i)+i)));else v.w=0}}else for(const v of un.fg.value)v.w=0},
  tira(){for(const c of cosas){e.remove(c.o,c.f);c.g.dispose()}if(oE){e.remove(oE);oE.geometry.dispose()}mE.dispose();for(const m of mats)m.dispose();for(const k in ES)ES[k].tx.dispose();const i=As.est.encima.indexOf(somb);if(i>=0)As.est.encima.splice(i,1);As.est.sitio=sitio0;As.est.tapaSol=null;W.viva&&(W.viva.value=0,W.tAre.value.set(1,1,1));nM.value=0;if(As.est.mar)As.est.mar.position.y=0}}}
/** dónde toca el agua cada pie: grupos de puntos de la piedra cerca de la altura del mar → [x, z, radio] */
function pies(G,I){const q=G[3],[ox,oy,oz,dx,dy,dz]=I.caja,L=[];if(!q)return L;for(let i=0;i<q.n;i++){if((q.y[i*20+14]&3)!==0)continue;const y=oy+q.w[i*10+1]/65535*dy;if(y<-.8||y>1.6)continue;const x=ox+q.w[i*10]/65535*dx,z=oz+q.w[i*10+2]/65535*dz;let o=L.find(o=>x>o[0]-2&&x<o[1]+2&&z>o[2]-2&&z<o[3]+2);if(!o)L.push(o=[x,x,z,z]);o[0]=min(o[0],x);o[1]=max(o[1],x);o[2]=min(o[2],z);o[3]=max(o[3],z)}
 return L.filter(o=>o[1]-o[0]>.8&&o[3]-o[2]>.8).map(o=>[(o[0]+o[1])/2,(o[2]+o[3])/2,max(o[1]-o[0],o[3]-o[2])/2]).slice(0,16)}
