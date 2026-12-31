// La piedra de Nosala: una sola roca, tallada con la hoja de relieves (rel.webp: rg = normal, b = alto). Usa la luz, el aire y el ruido de loma.js.
// tipo: 0 piedra · 1 raíz · 2 tela
export const V=`attribute float qA;attribute vec2 qE;attribute vec3 qR;varying float kA,kE;varying vec3 w,nn,R,q;
void main(){w=position;nn=normal;kA=qA;kE=qE.SOL_;R=qR;q=position;
#if TIPO==2
 {float k=smoothstep(.0,1.,qR.y);vec2 f=vec2(w.x*.9+w.y*1.7,w.z*1.1);float a=.5+racha(w.xz);w+=nn*(sin(t*5.+f.x*3.+f.y*2.)*.05+sin(t*8.3+f.x*5.)*.02)*k*a;}
#endif
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
export const F=`varying float kA,kE;varying vec3 w,nn,R,q;uniform sampler2D tRo,tRe;uniform vec3 uCo;
void main(){vec3 N0=normalize(nn);if(!gl_FrontFacing)N0=-N0;vec3 N=N0;float ds=distance(w,cameraPosition),ce=smoothstep(45.,8.,ds),me=smoothstep(150.,30.,ds);
 vec3 e=pow(abs(N0),vec3(4.));e/=dot(e,vec3(1.));
#define TRI(S,K) (texture2D(S,vec2(w.z,-w.y)*(K)).rgb*e.x+texture2D(S,w.xz*(K)+.3).rgb*e.y+texture2D(S,vec2(w.x,-w.y)*(K)+.6).rgb*e.z)
 float hx=e.x/(e.x+e.z+1e-4);
#define CAE(A,B,O) mix(texture2D(tL,vec2(w.x*(A)+O,w.y*(B))),texture2D(tL,vec2(w.z*(A)+O+.37,w.y*(B))),hx)
 vec3 a1=TRI(tRo,.085),a2=TRI(tRo,.31),a3=TRI(tRo,1.1);float g1=TRI(tL,.021).r,g2=TRI(tL,.09).g,g3=TRI(tL,.41).r,g4=TRI(tL,1.7).g;
#if TIPO==0
 // la talla
 vec2 u=R.xy*.1;float s=R.z*smoothstep(170.,70.,ds);vec3 r=texture2D(tRe,u).rgb;float hm=textureLod(tRe,u,5.5).b,cav=clamp((r.b-hm)*3.2,-1.,1.)*s;
 {vec3 p1=dFdx(w),p2=dFdy(w);vec2 d1=dFdx(R.xy),d2=dFdy(R.xy);vec3 c2=cross(p2,N0),c1=cross(N0,p1);vec3 T=c2*d1.x+c1*d2.x,B=c2*d1.y+c1*d2.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));float el=length(d1)+length(d2);vec2 n=(r.xy*2.-1.)*s*step(el,1.4);N=normalize(N0+(T*n.x+B*n.y)*m*1.45);}
 // cincel y grietas, por las tres caras
 {vec3 n=vec3(0.);float al=0.;
#define CIN(P_,W_) {vec2 z=(P_)*.1;vec2 y=vec2(z.x,.75+fract(z.y*4.)*.248+.001);vec3 k=textureGrad(tRe,y,dFdx(z),dFdy(z)).rgb;W_}
 CIN(vec2(w.z,-w.y),n+=vec3(0.,-(k.y*2.-1.),k.x*2.-1.)*e.x;al+=k.b*e.x;) CIN(vec2(w.x,-w.y)+4.,n+=vec3(k.x*2.-1.,-(k.y*2.-1.),0.)*e.z;al+=k.b*e.z;) CIN(w.xz+7.,n+=vec3(k.x*2.-1.,0.,k.y*2.-1.)*e.y;al+=k.b*e.y;)
 float q_=(1.-s)*smoothstep(80.,15.,ds);N=normalize(N+n*.8*q_);cav+=clamp((al-.115)*4.,-.5,.3)*q_;}
 // roca: capas anchas, grano y picado; más lisa donde la tallaron
 vec2 b1=a1.xy*2.-1.,b2=a2.xy*2.-1.,b3=a3.xy*2.-1.;
#define PEGA(v) (vec3(v.x,0.,v.y)*e.y+vec3(0.,-v.y,v.x)*e.x+vec3(v.x,-v.y,0.)*e.z)
 N=normalize(N+PEGA(b1)*.26*me+PEGA(b2)*.30*smoothstep(90.,20.,ds)+PEGA(b3)*.24*ce);
 float cap=.5+.5*sin(w.y*1.15+g1*5.+.12*w.x),to=smoothstep(.30,.70,g1*.55+g2*.45);
 vec3 c=mix(vec3(.265,.242,.222),vec3(.430,.390,.350),to)*(.86+.18*cap)*(.62+.60*mix(a1.z,a2.z,.5))*(.82+.30*a3.z);
 c=mix(c,vec3(.36,.215,.155),smoothstep(.60,.78,g2)*.28); // vetas de hierro
 // lluvia: chorretones oscuros que bajan de cada saliente, y sal clara
 float ab=1.-smoothstep(-.1,.65,N0.y),ch=CAE(.23,.016,g1*.2).g,ch2=CAE(.71,.045,.4).r;
 c*=mix(vec3(1.),vec3(.36,.37,.40),smoothstep(.40,.60,ch*.72+ch2*.28)*ab*.90);c=mix(c,vec3(.60,.52,.42)*(.8+.3*g4),smoothstep(.60,.72,ch2)*ab*.30);
 {float G=smoothstep(.40,.60,CAE(.075,.0052,g1*.06).g*.7+CAE(.19,.011,.2).r*.3);c*=mix(vec3(1.),vec3(.50,.53,.60),G*ab*.62*smoothstep(12.,40.,ds));} // y a lo grande, para verlos de lejos
 // canto claro donde sobresale, hondo azul donde se mete
 c*=1.+(cSol.b>cSol.r?.16:.42)*max(cav,0.);c=mix(c,vec3(.085,.082,.092),clamp(-cav*1.25,0.,.82));
 float up=smoothstep(.40,.85,N0.y+(g3-.5)*.4);c=mix(c,vec3(.60,.50,.385)*(.75+.4*g4),up*.42);
 c*=uCo;float li=smoothstep(.60,.68,g2*.6+g3*.4+(g4-.5)*.22)*smoothstep(-.2,.5,N0.y);c=mix(c,mix(vec3(.43,.33,.17),vec3(.47,.47,.40),step(.5,g1)),li*.38);
#elif TIPO==3
 // la roca del acantilado, con sus capas rojas y claras
 vec3 c;float cav=0.,up=smoothstep(.45,.9,N0.y);{float ga=mix(texture2D(tL,vec2(w.x*.034,w.y*.0045)).g,texture2D(tL,vec2(w.z*.034,w.y*.0045)).g,hx),y=w.y+.045*w.x-.03*w.z+(ga-.5)*3.+(g2-.5)*.8;
#define CAP(Y) (textureLod(tL,vec2((Y)*.021,.37),0.).r*.62+textureLod(tL,vec2((Y)*.083,.71),0.).g*.38)
 float c0=CAP(y),c1=CAP(y+.55);c=mix(vec3(.30,.135,.090),vec3(.56,.305,.185),smoothstep(.36,.50,c0));c=mix(c,vec3(.64,.42,.285),smoothstep(.50,.60,c0));c=mix(c,vec3(.68,.49,.385),smoothstep(.62,.68,c0)*.7);
 N=normalize(N+vec3(0.,(c0-c1)*3.2*(1.-up),0.)+(vec3(0.,-(a1.y*2.-1.),a1.x*2.-1.)*e.x+vec3(a1.x*2.-1.,-(a1.y*2.-1.),0.)*e.z)*.5*me+(a2*2.-1.)*.25*ce);c*=(.62+.55*a1.z)*(.72+.5*a2.z);c*=1.-(1.-up)*.26*smoothstep(.40,.66,CAE(.075,.0052,g1*.06).g*.6+CAE(.23,.016,g1*.2).g*.4);c=mix(c,vec3(.62,.50,.38)*(.7+.4*g4),up*.6);}c*=uCo;
#elif TIPO==4
 // cal vieja sobre barro: clara, con el barro asomando por abajo y por los cantos
 vec3 c=uCo*(.80+.20*g2)*(.86+.22*g3)*(.80+.35*a3.z);float cav=0.,up=smoothstep(.45,.9,N0.y),de=smoothstep(.50,.62,g2*.55+g3*.45+.10*(1.-kA));c=mix(c,vec3(.50,.315,.205)*(.7+.5*g4),de*.75);{float ch=CAE(.41,.03,g1*.2).g;c*=mix(vec3(1.),vec3(.52,.47,.44),smoothstep(.46,.64,ch)*(1.-up)*.6);}N=normalize(N+(a3*2.-1.)*.22*ce);
#elif TIPO==1
 float fi=texture2D(tL,vec2(R.x*.5+R.y*.1,R.y*2.6)).r;vec3 c=mix(vec3(.13,.095,.072),vec3(.34,.275,.215),fi)*(.65+.6*a3.z);N=normalize(N+(vec3(a3.x,a3.y,a3.x)*2.-1.)*.4*ce);float cav=0.,up=smoothstep(.4,.9,N0.y);c=mix(c,vec3(.40,.34,.26),up*.35);
#else
 float hi=.5+.5*sin(R.x*420.)*sin(R.y*420.);vec3 c=uCo*(.75+.35*g3)*(.88+.16*hi*ce);float cav=0.;if(cSol.b>cSol.r)c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),.3)*.7;
#endif
 float so=kE*nube(w.xz);if(cSol.b>cSol.r)so*=smoothstep(.75,1.,kE)*smoothstep(.35,.9,kA);float ao=mix(kA,1.,.0);
 vec3 cie=mix(vec3(.055,.065,.092)*2.4,cCie,smoothstep(.0,.75,ao))*(.40+.60*ao);
#ifdef LUMBRE
 cie*=1.9; // de noche la sombra sigue siendo azul y se ve dentro
#endif
 vec3 o=c*(cie*(.56+.44*N.y)+cReb*1.35*ao*(1.-.6*N.y)+cSol*so*max(dot(N,L)*.96+.04,0.)*1.12);
#ifdef LUMBRE
 o+=c*lum(w,N)*(.35+.65*ao);
#endif
#if TIPO==2
 {vec3 d=normalize(w-cameraPosition);o+=c*cSol*so*pow(max(dot(d,L),0.),3.)*.38;}
#endif
 o+=c*cSol*so*pow(1.-max(dot(N,normalize(cameraPosition-w)),0.),4.)*max(dot(normalize(w-cameraPosition),L),0.)*.55*smoothstep(.45,.85,kA)*smoothstep(.3,.9,kE); // filo de luz a contraluz
 vec3 f=aire(o,w);
#if TIPO==0
 f=mix(f,mix(o,vec3(.16,.20,.27),.22),smoothstep(40.,75.,ds)*.42*(1.-so)); // lejos y en sombra, más hueso y más azul: que el gigante pese contra el cielo
#endif
gl_FragColor=vec4(f,1.);`;
