// Los materiales del estilo indio, con la luz, el aire y el ruido de la isla (pinta() de loma7.js). Proyección por ejes LOCALES de cada pieza.
// tipo m: muro (revoco que se cae y deja ver el ladrillo) · p: piedra arenisca, con la hoja de relieves del juego · w: madera hecha piedra · b: tierra y barro cuarteado · h: plantas
import * as T from 'three';
export const SOMBRA={tC:{value:null},mC:{value:new T.Matrix4()},kC:{value:0}};
const PCF=`uniform highp sampler2DShadow tC;uniform mat4 mC;uniform float kC;
float sCn(vec3 w,vec3 N){if(kC<.5)return 1.;vec3 q=(mC*vec4(w+N*.07,1.)).xyz;if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;q.z-=.00035;float s=0.,r=1./4096.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(tC,q+vec3(float(i),float(j),0.)*r*1.15);return s/9.;}`;
/** el terreno y la hierba de la isla también reciben la sombra de las piezas */
export const parchea=(M)=>{let n=0;M.e.traverse(o=>{for(const m of[].concat(o.material||[])){if(!m||!m.isShaderMaterial||m.userData.ind)continue;for(const s of['vertexShader','fragmentShader'])if(m[s].includes('return a;}\nfloat solEn')){m[s]=m[s].replace('// cuánto sol llega',PCF+'\n// cuánto sol llega').replace('return a;}\nfloat solEn','return a*sCn(vec3(P.x,mapa(P).r+h+.05,P.y),vec3(0.,1.,0.));}\nfloat solEn');Object.assign(m.uniforms,SOMBRA);m.needsUpdate=true;n++}}});return n};
const V=`attribute float qA;attribute vec2 qE;attribute vec3 qR;attribute vec4 iT;varying float kA,sd;varying vec3 w,lp,ln,R,ti;varying mat3 RM;
void main(){mat4 m=modelMatrix*instanceMatrix;lp=position;ln=normal;vec3 q=(m*vec4(position,1.)).xyz;RM=mat3(m)/length(m[0].xyz);kA=qA;R=qR;ti=iT.rgb;sd=iT.a;
#if TIPO==4
 {float r=racha(q.xz),f=qR.z;q.xz+=VI*f*(.05+.22*r)*(.75+.25*sin(t*1.3+q.x*.4+q.z*.3));q.y+=f*.04*sin(t*2.6+q.x)*(.2+r);}
#endif
w=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const F=`varying float kA,sd;varying vec3 w,lp,ln,R,ti;varying mat3 RM;uniform sampler2D tRo,tRe,tLc,tLn,tRc,tRn,tMc,tMn,tBc,tBn,tPl;${PCF}
vec3 e_;
#ifdef UVR
#define LADO(P) vec2(R.x,-R.y)
#else
#define LADO(P) P
#endif
vec4 S_(sampler2D S,vec2 K,vec2 o){vec4 a=vec4(0.);vec2 x=dFdx(lp.xy);
 if(e_.x>.02){vec2 p=LADO(vec2(lp.z,-lp.y))*K+o;a+=e_.x*texture2D(S,p);}
 if(e_.z>.02){vec2 p=LADO(vec2(lp.x,-lp.y))*K+o+.37*step(.5,0.);a+=e_.z*texture2D(S,p);}
 if(e_.y>.02)a+=e_.y*texture2D(S,lp.xz*K+o+.3);return a;}
#define PEGA(v) (vec3(0.,-(v).y,(v).x)*e_.x+vec3((v).x,0.,(v).y)*e_.y+vec3((v).x,-(v).y,0.)*e_.z)
#define CAE(A,B,O) mix(texture2D(tL,vec2(w.x*(A)+O,w.y*(B))),texture2D(tL,vec2(w.z*(A)+O+.37,w.y*(B))),hx)
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 n0=normalize(ln);float ds=distance(w,cameraPosition),ce=smoothstep(45.,8.,ds),me=smoothstep(170.,40.,ds);
#if TIPO==4
 vec4 tx=texture2D(tPl,R.xy);tx.a*=1.+.7*smoothstep(6.,50.,ds);float al=clamp((tx.a-.42)/max(fwidth(tx.a),.10)+.5,0.,1.);if(al<.35)discard;vec3 N=normalize(RM*n0),vd=normalize(w-cameraPosition);
 vec3 c=tx.rgb*(R.y<.75?vec3(1.14,1.02,.78):R.x<.5?vec3(1.06,.87,.82):vec3(1.))*ti*(.72+.5*fract(sd*7.31+floor(lp.x*1.3)*.37+floor(lp.z*1.1)*.71));float so=sCn(w,N*2.)*nube(w.xz),ao=kA;
 float df=max(dot(N,L)*.62+.38,0.),tr=pow(max(dot(vd,L),0.),2.)*.24;vec3 cie=mix(vec3(.055,.065,.092)*2.,cCie,ao)*(.35+.65*ao);
 vec3 sV=mix(cSol,vec3(dot(cSol,vec3(.3,.59,.11)))*vec3(1.02,1.04,.80),.55);vec3 o=c*(cie*(.62+.38*N.y)*1.45+cReb*.8*ao+sV*so*(df*.80+tr)*(.40+.60*ao));gl_FragColor=vec4(aire(o,w),1.);
#else
 if(!gl_FrontFacing)n0=-n0;vec3 n=n0;e_=pow(abs(n0),vec3(9.));e_/=dot(e_,vec3(1.));vec3 Nw=normalize(RM*n0);float hx=abs(Nw.x)/(abs(Nw.x)+abs(Nw.z)+1e-4),up=smoothstep(.45,.9,Nw.y),alt_=w.y-mapa(w.xz).r;vec2 of=vec2(sd*7.13,floor(sd*13.)*.0);
 float g1=S_(tL,vec2(.045),of).r,g2=S_(tL,vec2(.17),of).g,g3=S_(tL,vec2(.62),of).r,g4=S_(tL,vec2(2.1),of).g;vec3 c;float cav=0.;
#if TIPO==0
 {vec2 Kb=vec2(1./2.05,1./1.5),Kp=vec2(1./3.7);vec4 bn=S_(tLn,Kb,of);vec3 bc=S_(tLc,Kb,of).rgb;vec4 pn=S_(tRn,Kp,of*.7);vec3 pc=S_(tRc,Kp,of*.7).rgb;
  float lej=smoothstep(55.,190.,ds);float W=R.z-.36*lej+(g1-.5)*1.9+(g2-.5)*1.5+(g3-.5)*.7+(.5-pn.b)*.30+(bn.b-.5)*.10,m=smoothstep(.60,.64,W),bo=smoothstep(.50,.61,W)*(1.-m);
  // ladrillo: losas largas, unas más cocidas que otras, junta comida
  bc*=mix(vec3(.82,.86,.90),vec3(1.22,1.10,.98),smoothstep(.35,.65,g3*.5+g2*.5))*1.18;bc=mix(bc,vec3(.40,.315,.225),smoothstep(.30,.08,bn.b)*.55);
  // revoco: barro encalado, manchado; más claro donde queda la cal
  pc*=ti*(.93+.16*g2)*mix(vec3(.93,.89,.84),vec3(1.12,1.10,1.05),smoothstep(.40,.60,g1*.6+g3*.4));pc=mix(pc,pc*vec3(.80,.74,.68),bo*.7);
  pc=max(mix(vec3(dot(pc,vec3(.3,.59,.11))),pc,1.+.14*lej),vec3(.02))*(1.+.16*lej);
  c=mix(pc,bc,m);vec2 nb=(bn.xy*2.-1.)*1.25,np=(pn.xy*2.-1.)*.8;n=normalize(n+PEGA(mix(np,nb,m))*me);
  // el canto del revoco proyecta su grueso
  {vec3 a=dFdx(lp),b=dFdy(lp),g=cross(b,n0)*dFdx(W)+cross(n0,b*0.+a)*dFdy(W);float k=dot(a,cross(b,n0));vec3 gr=g/(abs(k)+1e-7)*sign(k);float q=smoothstep(.54,.61,W)*smoothstep(.68,.62,W);n=normalize(n-clamp(gr*.14,-1.2,1.2)*q*ce*-1.);c*=1.-.35*smoothstep(.61,.635,W)*smoothstep(.70,.64,W);}
  cav=(m>.5?(bn.b-.55)*.8:(pn.b-.5)*.3);}
#elif TIPO==1
 {vec3 a2=S_(tRo,vec2(.33),of).rgb,a3=S_(tRo,vec2(1.15),of).rgb;c=mix(vec3(.40,.315,.240),vec3(.585,.465,.355),smoothstep(.36,.64,g1*.6+g2*.4))*(.62+.55*a2.z)*(.80+.34*a3.z)*ti;n=normalize(n+PEGA(a2.xy*2.-1.)*.34*me+PEGA(a3.xy*2.-1.)*.26*ce);
  if(R.z>.05){vec2 u=R.xy*.1;vec3 r=texture2D(tRe,u).rgb;float hm=textureLod(tRe,u,5.5).b;cav=clamp((r.b-hm)*3.2,-1.,1.)*R.z;vec3 p1=dFdx(lp),p2=dFdy(lp);vec2 d1=dFdx(R.xy),d2=dFdy(R.xy);vec3 k2=cross(p2,n0),k1=cross(n0,p1),T_=k2*d1.x+k1*d2.x,B_=k2*d1.y+k1*d2.y;float q=inversesqrt(max(max(dot(T_,T_),dot(B_,B_)),1e-12));vec2 v=(r.xy*2.-1.)*R.z*me;n=normalize(n+(T_*v.x+B_*v.y)*q*1.3);c*=1.+.35*max(cav,0.);c=mix(c,vec3(.10,.088,.085),clamp(-cav*1.1,0.,.75));}
#ifdef UVR
  if(R.z<-1.5){/* bordillo: sillares sueltos, cada uno a su aire */float q=R.x/1.35;q+=.28*sin(floor(q)*2.4);float i=floor(q),k=(.5-abs(fract(q)-.5))*1.35+(g4-.5)*.05;c*=.80+.40*h21(vec2(i,3.));n=normalize(n+vec3(h21(vec2(i,1.))-.5,0.,h21(vec2(i,2.))-.5)*.14*up);c=mix(c,vec3(.15,.12,.092)*(.7+.6*g3),smoothstep(.045,.012,k)*.9);c*=1.-.25*smoothstep(.14,.03,k)*g3;}
  else if(R.z<-.5){float f=floor(R.y/.62);vec2 q=vec2(R.x/1.15+h21(vec2(f,3.))*3.,R.y/.62);vec2 i=vec2(floor(q.x),f);vec2 k=abs(fract(q)-.5)*vec2(1.15,.62);float j=min(.575-k.x,.31-k.y)+(g4-.5)*.05;c*=.78+.42*h21(i+7.);c=mix(c,vec3(.17,.135,.10)*(.7+.6*g3),smoothstep(.045,.012,j));float z=h21(i+31.);n=normalize(n+vec3(h21(i+1.)-.5,0.,h21(i+2.)-.5)*.10*up);if(z<.10)c=mix(c,vec3(.27,.20,.14)*(.6+.8*g3),.9);}
#endif
 }
#elif TIPO==2
 {vec2 K=vec2(.62,1.5);vec4 k;vec2 v;if(R.x>.5){e_=vec3(e_.x,0.,e_.z)/(e_.x+e_.z+1e-4);vec2 pa=vec2(-lp.y,lp.z)*K+of,pb=vec2(-lp.y,lp.x)*K+of;c=(e_.x*texture2D(tMc,pa)+e_.z*texture2D(tMc,pb)).rgb;k=e_.x*texture2D(tMn,pa)+e_.z*texture2D(tMn,pb);v=k.xy*2.-1.;n=normalize(n+(vec3(0.,-v.x,v.y)*e_.x+vec3(v.y,-v.x,0.)*e_.z)*.75*me);}
  else{c=S_(tMc,K,of).rgb;k=S_(tMn,K,of);v=k.xy*2.-1.;n=normalize(n+PEGA(v)*.75*me);}
  if(R.z>.5){c=mix(vec3(dot(c,vec3(.33))),c,.75)*vec3(1.22,1.10,.96)*(.72+.5*g2)*ti;c=mix(c,c*vec3(.62,.60,.60),smoothstep(.45,.65,g3)*.6);}else{float v0=dot(c,vec3(.33))/.31,b1,b2;{vec2 Ka=vec2(.10,.75),Kb=vec2(.32,3.4);if(R.x>.5){vec2 p=vec2(-lp.y,mix(lp.x,lp.z,step(.5,e_.x)));b1=texture2D(tL,p*Ka+of+.6).g;b2=texture2D(tL,p*Kb+of+.2).r;}else{b1=S_(tL,Ka,of+.6).g;b2=S_(tL,Kb,of+.2).r;}}vec3 q=mix(vec3(.225,.150,.102),vec3(.43,.300,.180),smoothstep(.36,.64,b1*.65+b2*.35));q=mix(q,vec3(.56,.455,.33),smoothstep(.50,.72,b2*.7+b1*.3)*.55);q*=.86+.28*g3;q=mix(q,vec3(.58,.49,.38),up*.50);q=mix(q,vec3(.150,.104,.078)*(.8+.5*b2),R.y*.80);c=q*mix(.62,1.38,clamp(v0*.62,0.,1.))*ti;}cav=(k.b-.5)*.35;}
#else
 {vec3 bc=S_(tBc,vec2(1./2.3),of).rgb;vec4 bn=S_(tBn,vec2(1./2.3),of);vec3 a2=S_(tRo,vec2(.8),of).rgb;float K=smoothstep(.25,.6,R.z+(g2-.5)*1.2);vec3 s=mix(vec3(.275,.200,.140),vec3(.41,.315,.222),smoothstep(.34,.66,g1*.4+g3*.6))*(.62+.62*a2.z);c=mix(s,bc*mix(vec3(.82),vec3(1.12),g1),K)*ti;n=normalize(n+PEGA(a2.xy*2.-1.)*.30*(1.-K)*ce+PEGA(bn.xy*2.-1.)*1.1*K*me);
  c=mix(c,vec3(.30,.255,.125)*(.6+.8*g4),smoothstep(.52,.66,g2*.6+g4*.4)*.5*(1.-K));cav=(bn.b-.6)*.6*K;}
#endif
 // siglos: chorretones, polvo que se posa, pie mojado y manchado, liquen escaso
 float ab=1.-smoothstep(-.1,.6,Nw.y),ch=CAE(.31,.022,g1*.2).g,ch2=CAE(.95,.06,.4).r;
#if TIPO!=3
 c*=mix(vec3(1.),vec3(.46,.44,.44),smoothstep(.47,.64,ch*.66+ch2*.34)*ab*(.50-.25*smoothstep(55.,190.,ds)));
 c=mix(c,vec3(.47,.385,.285)*(.72+.5*g4),up*.50*smoothstep(.35,.6,g2+.1));
 {float p=smoothstep(1.1,.0,alt_+(g2-.5)*1.6)*ab;c=mix(c,c*vec3(.62,.58,.50),p*.75);c=mix(c,vec3(.20,.205,.105)*(.6+.8*g4),p*smoothstep(.50,.62,g3)*.42);}
 c=mix(c,vec3(.42,.335,.175),smoothstep(.61,.68,g2*.5+g3*.3+g4*.2)*smoothstep(-.1,.6,Nw.y)*.40);
#endif
 c*=1.+.5*clamp(cav,-1.,.6);
 float hue=clamp(1.-kA,0.,1.);c=mix(c,c*vec3(.70,.66,.66),hue*.5);
 vec3 N=normalize(RM*n);float so=nube(w.xz);if(dot(Nw,L)>-.05)so*=sCn(w,Nw);else so=0.;float ao=kA*(1.+min(cav,0.)*.5);
 vec3 cS=mix(cCie,vec3(dot(cCie,vec3(.3,.59,.11))),.35);vec3 cie=mix(vec3(.055,.065,.092)*2.3,cS,smoothstep(.0,.8,ao))*(.34+.66*ao);
 vec3 o=c*(cie*1.14*(.60+.40*N.y)+cReb*1.75*ao*(1.-.6*N.y)+cSol*so*max(dot(N,L)*.97+.03,0.)*1.14);
#ifdef LUMBRE
 o=c*(cie*1.9*(.60+.40*N.y)+cSol*so*max(dot(N,L),0.)+lum(w,N)*(.35+.65*ao));
#endif
 o+=c*cSol*so*pow(1.-max(dot(N,normalize(cameraPosition-w)),0.),4.)*max(dot(normalize(w-cameraPosition),L),0.)*.5;
 gl_FragColor=vec4(aire(o,w),1.);
#endif
`;
const hoja=async(n,srgb)=>{const im=await createImageBitmap(await(await fetch('/nosala/'+n)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
/** los cinco materiales. uv: la pieza trae su propio despliegue (muros curvos del canal) */
export async function materiales({pinta,X,noche}){const d='osc/ideas/indio/tex/',[Lc,Ln,Rc,Rn,Mc,Mn,Bc,Bn,Pl,Re]=await Promise.all([hoja(d+'lad_c.webp',1),hoja(d+'lad_n.webp'),hoja(d+'rev_c.webp',1),hoja(d+'rev_n.webp'),hoja(d+'mad_c.webp',1),hoja(d+'mad_n.webp'),hoja(d+'bar_c.webp',1),hoja(d+'bar_n.webp'),hoja(d+'pla_c.webp',1),hoja('osc/hoja/rel.webp')]);Pl.wrapS=Pl.wrapT=T.ClampToEdgeWrapping;
 const U={0:{tLc:{value:Lc},tLn:{value:Ln},tRc:{value:Rc},tRn:{value:Rn}},1:{tRo:{value:X.roc_n},tRe:{value:Re}},2:{tMc:{value:Mc},tMn:{value:Mn}},3:{tBc:{value:Bc},tBn:{value:Bn},tRo:{value:X.roc_n}},4:{tPl:{value:Pl}}},M={},K={m:0,p:1,w:2,b:3,h:4};
 const m=(k,uv)=>M[k+(uv?1:0)]??=(()=>{const t=K[k],h=`\n#define TIPO ${t}\n${uv?'#define UVR\n':''}${noche?'#define LUMBRE\n':''}`,q=pinta({...U[t],...SOMBRA},h+V,h+F,{side:2});q.uniforms.tC=SOMBRA.tC;q.uniforms.mC=SOMBRA.mC;q.uniforms.kC=SOMBRA.kC;q.userData.ind=1;return q})();m.plantas=Pl;return m}
