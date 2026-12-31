// El ojo: la lente por la que se ve la lid y lo que le pasa a quien mira. Un lienzo con más luz de la que cabe, y de él: desenfoque, estela al girar la cabeza, resplandor, casco, párpados, golpe y barro.
//   const O=ojo(M,{nivel:2});  M.ojo=O;  y cada cuadro se le pone lo que haga falta antes de M.dibuja(dt,foco):
//    foco (metros) · hondura (0 sin desenfoque, 1 normal, 2 mareado) · borr (0…1 todo borroso, con respiración) · doble (0…1, se separa y se junta sola) · parpado (1 abierto, 0 cerrado)
//    casco (1 puesto, 0 no; entre medias, sale volando hacia arriba y a la izquierda) · gris · rojo (sangre en el borde) · negro (se cierra en túnel) · blanco (destello: quema lo que se ve) · luz (1) · estela (1)
//    brillo (1, resplandor) y fino (1, viñeta y grano): añadidos; a 0, junto con lo demás a 0, el color es el mismo que pintando directo
//   gotas(n,'barro'|'sangre') salpica la vista, siempre por los bordes: resbalan, se secan, y un parpadeo entero las barre · limpia() las quita todas.  corta() cuando la cámara salta de sitio (si salta mucho, se da cuenta sola).
//   pon(nivel): 2 entero (cuatro muestras, 37 lecturas de círculo) · 1 ligero (dos muestras, 19) · 0 sin desenfoque por distancia: la escena a un lienzo y una sola pasada encima; borroso o viendo doble, la escena se pinta a un tercio y se estira
//   await prepara() en la carga: compila las pasadas de los tres niveles, y pon() ya no compila nada · lienzo: dónde se dibuja la escena (nunca a pantalla: así los materiales valen para los tres niveles). Para compilarlos: r.setRenderTarget(O.lienzo) antes de r.compileAsync
// La escena llega al lienzo apretada, raíz de c/(1+c), y aquí se suelta: así las muestras de los bordes se promedian como las ve el ojo y una hoja contra el cielo no hace escalera. Lo que se transparenta también se mezcla ya apretado.
// Pasadas de lo suyo: media (recoge color y desenfoque) → cerca (cuánto se derrama lo de delante) → círculos (desenfoque y estela a la vez) → brillo → velo (lo que está pegado al ojo, a un cuarto) → final. Ninguna crea nada por cuadro.
import * as T from 'three';
const {min,max,exp,sin,cos,PI,abs,hypot,sqrt,random}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,NG=8;
// lo apretado, otra vez luz (tope: 16)
const ABRE='vec3 abre(vec3 e){e*=e;return e/(1.0625-e);}\n';
const VS='varying vec2 uu;void main(){uu=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
// profundidad → metros; metros → radio del círculo de confusión en puntos de media talla (menos: por delante del foco); de dónde venía ese punto en el cuadro anterior
const LENTE=`uniform highp sampler2D tZ;uniform vec4 uC;uniform vec3 uZ;uniform mat4 mRe;uniform vec3 uV;
float metros(float d){return uZ.x/(uZ.y-d*uZ.z);}
float circulo(float z){float c=uC.x*(uC.y-1./z);c=c<0.?-uC.z*(1.-exp(c*.75/uC.z)):c;float b=uC.w;/* si es el ojo el que no enfoca, la distancia deja de contar: un solo borrón, sin contornos */if(b>0.)c*=1.-smoothstep(1.,6.,b);return b>0.?(c<-b*2.5?-1.:1.)*sqrt(c*c+b*b):c;}
vec2 corre(vec2 u,float d,float z){vec4 q=mRe*vec4(u*2.-1.,d*2.-1.,1.);vec2 v=(u-(q.xy/q.w*.5+.5))*uV.xy*smoothstep(.7,1.35,z);float l=length(v);return v*min(1.,uV.z/max(l,1e-4));}
`;
const RU='float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
const MEDIA='uniform sampler2D tA;'+ABRE+LENTE+`varying vec2 uu;
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2,q=textureSize(tA,0)-1;vec4 c;vec3 s=vec3(0.);float W=0.,S=0.;
 for(int i=0;i<4;i++)c[i]=circulo(metros(texelFetch(tZ,min(p+ivec2(i&1,i>>1),q),0).r));float mi=min(min(c.x,c.y),min(c.z,c.w));bool ce=mi<-.4;
 /* donde lo de delante cubre medio punto, se apunta que cubre medio: si se guarda «todo o nada», el canto sale a escalones de dos puntos */bvec4 de=lessThanEqual(c,vec4(mi*.5));float m=dot(vec4(de),vec4(1.));bool ma=m>1.5;
 for(int i=0;i<4;i++){float k=c[i],w=ce?(de[i]==ma?1.:.001):abs(k)+.03;s+=abre(texelFetch(tA,min(p+ivec2(i&1,i>>1),q),0).rgb)*w;W+=w;S+=k*w;}
 gl_FragColor=vec4(s/W,ce?dot(min(c,vec4(0.)),vec4(.25)):S/W);}`;
// el mayor derrame de lo cercano en los alrededores: así lo borroso de delante tapa de verdad lo nítido de detrás
const CERCA='uniform sampler2D tB;uniform float uP;varying vec2 uu;void main(){vec2 e=uP/vec2(textureSize(tB,0));float m=0.;for(int y=0;y<9;y++)for(int x=0;x<9;x++)m=min(m,textureLod(tB,uu+(vec2(float(x),float(y))-4.)*e,1.).a);gl_FragColor=vec4(-m,0.,0.,1.);}';
const aro=(n,f,j)=>{let s='';for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*2*PI+j*.37;s+=`P(${cos(a).toFixed(4)},${sin(a).toFixed(4)},${f},${((((i+(j>1?6:0)+(j>2?12:0)+.5)*.618034)%1)-.5).toFixed(4)});`}return s};
// círculos: dos capas a la vez, lo de atrás (sin lo cercano, para que por los bordes de lo de delante se vea lo que tapa) y lo de delante, ya multiplicado por lo que cubre
const CIRC=mucho=>'layout(location=0) out highp vec4 oF;layout(location=1) out highp vec4 oN;uniform sampler2D tB,tM;uniform vec2 uE;'+LENTE+`in vec2 uu;vec3 F,N;float wF,wN,aN,R,rc,c0,rF,lod,um,bs,bF,ig;vec2 v;bool quie,junto,ca;vec3 prieta(vec3 c){return c/(1.+.5*max(c.r,max(c.g,c.b)));}
/* una muestra pesa en lo de delante según cuánto de su punto cubre; lo que está solo un poco por delante del foco, al lado de algo pegado al ojo, es fondo y no se derrama */
void L(vec4 s,float r){float b=clamp((-s.a/rc-.25)*1.333,0.,1.)*clamp((R-r)*bs+.6,0.,1.);N+=s.rgb*b;wN+=b;aN+=b;}
void Q(float x,float y,float f,float t){float r=f*R;L(textureLod(tB,uu+vec2(x,y)*r*uE,lod),r);}
void P(float x,float y,float f,float t){float r=f*(quie?R:rF);vec2 o=vec2(x,y)*r,w=v*t;vec2 e=uu+(o+w)*uE;if(junto)e=(floor(e/uE)+.5)*uE;vec4 s=textureLod(tB,e,lod);float k=s.a;
 float a=k<um?0.:clamp((min(abs(k),c0)-r)*bF+1.,0.,1.);a=max(a,k<um?0.:ig);if(ca)a*=clamp((k-um)/(.3*c0),0.,1.);F+=s.rgb*a;wF+=a;if(quie)L(s,r);}
void main(){vec4 s=textureLod(tB,uu,0.);float d=textureLod(tZ,uu,0.).r;v=corre(uu,d,metros(d))*.5;c0=abs(s.a);float cer=texture(tM,uu).r;R=max(c0,cer);float V=length(v);
 oF=vec4(prieta(s.rgb),1.);oN=vec4(0.);if(R<.35&&V<.5)return;
 R=max(R,.5);ca=s.a<-.3&&-s.a>.45*R;/* esto es de lo de delante; lo que no lo es se desenfoca con su propio radio, no con el del vecino */
 um=ca?.85*s.a:min(s.a*1.5,0.)-.3;rF=ca?R:max(c0,.5);rc=R;if(ca){float k=-circulo(metros(d));if(k>.9*c0)rc=min(R,k);}/* su radio de verdad, por la profundidad: así no se confunde estar menos cerca con cubrir medio punto */quie=cer<.3||(ca||c0<.8||R<1.7*c0)&&V<.7;junto=cer>.3&&V>.7;F=N=vec3(0.);wF=wN=aN=0.;float n=7.,r1=.75,r2=.88,r3=.97;float x=quie?R:rF;
 bool g=${mucho?'x>3.2||V>9.':'false'},m=g||x>1.3||V>1.5;if(m){r1=.42;n=19.;}${mucho?'if(g){r1=.34;r2=.67;n=37.;}':''}
 lod=max(0.,log2(x/(g?3.6:m?2.4:1.4))+.5*smoothstep(5.,11.,x));bs=1./max(1.,R/(g?4.5:m?3.:2.));bF=1./max(1.,rF/(g?4.5:m?3.:2.));ig=ca?1.:smoothstep(.35,.75,uC.w/R);// si es el ojo el que no enfoca, todo se deshace igual

 if(ca)L(s,0.);else{F=s.rgb;wF=1.;}
 ${aro(6,'r1',1)}
 if(m){${aro(12,'r2',2)}}
 ${mucho?`if(g){${aro(18,'r3',3)}}`:''}
 if(!quie){r1=.42;r2=.88;n=19.;bs=1./max(1.,R/3.);lod=max(0.,log2(R/2.4));${aro(6,'r1',1).replace(/P\(/g,'Q(')}${aro(12,'r2',2).replace(/P\(/g,'Q(')}}
 float q=clamp(aN/n*1.15,0.,1.);vec3 ne=wN>.001?N/wN:s.rgb;oF=vec4(prieta(wF>.01?F/wF:ne),1.);oN=vec4(prieta(ne)*q,q);}`;
const BRI='uniform sampler2D tB;varying vec2 uu;void main(){vec2 e=1./vec2(textureSize(tB,0));vec3 s=vec3(0.);float W=0.;for(int j=0;j<4;j++){float l=2.2+1.15*float(j),r=exp2(l)*1.25,w=j==0?.9:j==1?1.:j==2?.8:.7;for(int i=0;i<9;i++){float a=float(i)*.7854+float(j)*.4;vec2 o=i==8?vec2(0.):vec2(cos(a),sin(a))*r;vec3 c=textureLod(tB,uu+o*e,l).rgb;float y=dot(c,vec3(.3,.59,.11));float k=w*(i==8?1.6:1.);s+=c*(y*y/(y*y+1.6))*k;W+=k;}}gl_FragColor=vec4(s/W,1.);}';
// lo que está pegado al ojo, tan cerca que solo son manchas: casco, párpados, pestañas, gotas, sangre. Sale ya multiplicado por su opacidad
const VELO=`#include <common>
uniform sampler2D tB;uniform vec4 uK,uK2,uO;uniform vec3 uS,uSc,uAm;uniform vec4 G[${NG}],Ge[${NG}];uniform int uN;uniform float t;varying vec2 uu;
${RU}
#ifdef LLANO
 #define ALREDEDOR(l) uAm
#else
 #define ALREDEDOR(l) textureLod(tB,uu,l).rgb
#endif
vec4 o;void pon(vec3 c,float a){o=vec4(o.rgb*(1.-a)+c*a,1.-(1.-o.a)*(1.-a));}
float ga(float x){return exp(-x*x);}
float frente(float x){return .745-.060*x*x-.022*ga(x*2.6);}
float carr(float y){float k=clamp((.42-y)/1.10,0.,1.);k=k*k*(3.-2.*k);return 1.74-.46*k+.07*smoothstep(-.75,-1.3,y);}
void main(){o=vec4(0.);vec2 s=(uu*2.-1.)*vec2(uK2.w,1.);vec3 am=ALREDEDOR(5.);float lam=dot(am,vec3(.3,.59,.11));
 // sangre y golpe: entra por los bordes, a coágulos
 if(uO.y>.002){float r=length(s*vec2(.60,.92)),n=rn(s*1.7+3.)*.74+rn(s*4.3)*.22+rn(s*11.)*.04;float a=smoothstep(1.34-.60*uO.y,1.58-.5*uO.y,r+n*.62-.1);pon(vec3(.150,.0085,.0045)*(.25+lam)*(.6+.5*n),a*(.62+.36*uO.y));}
 // gotas: redondas y algo torcidas, más largas que anchas, con el rastro por encima; tan cerca del ojo que no tienen borde
 for(int i=0;i<${NG};i++){if(i>=uN)break;vec4 g=G[i],e=Ge[i];vec2 q=s-g.xy;float R=g.z;if(abs(q.x)>R*2.||q.y<-R*2.3||q.y>R*2.3+e.x)continue;
  float f=e.z*40.;vec2 p=vec2(q.x+.10*R*sin(q.y/R*1.3+f),q.y*(q.y>0.?.66:.80));float an=atan(p.y,p.x),l=length(p)/(R*(1.+.04*sin(an*2.+f)+.03*sin(an*3.-f*1.7)+.02*sin(an*5.+f*2.3)));
  float c=1.-smoothstep(.15,1.75,l);c*=c*(3.-2.*c)*(.82+.30*rn(s*5.+f));float ch=exp(-q.x*q.x/(R*R*.10))*smoothstep(0.,R,q.y)*(1.-smoothstep(e.x*.3,e.x+R*.6,q.y))*.35;/* al irse se abre en jirones, no se apaga de golpe */float ji=(1.-e.w)*(.55+1.5*rn(s*7.+f)+.5*rn(s*19.+f));c*=clamp(1.-ji,0.,1.);ch*=clamp(1.-ji*1.3,0.,1.);
  vec3 co=e.y>.5?vec3(.15,.0075,.004):vec3(.085,.056,.034);pon(co*(.22+lam*.42),max(c,ch)*(e.y>.5?.42:.36));}
 // casco: el hueco de la cara visto desde dentro, con el tiento de cada lado
 if(uO.x>.001){vec2 p=s*uK2.z-uK.xy;float cz=cos(uK.z),sz=sin(uK.z);p=vec2(cz*p.x+sz*p.y,-sz*p.x+cz*p.y);float ax=abs(p.x),sg=p.x<0.?-1.:1.;
  float yb=frente(p.x),xb=carr(p.y),d1=(yb-p.y)/sqrt(1.+.0625*p.x*p.x),dy=(carr(p.y+.02)-xb)/.02,d2=(xb-ax+.02*sg)/sqrt(1.+dy*dy);float h=clamp(.5+.5*(d2-d1)/.24,0.,1.),d=mix(d2,d1,h)-.24*h*(1.-h);
  d+=.012*(rn(p*3.)-.5);vec2 n=normalize(mix(vec2(-sg,sg*0.+dy*.8),vec2(-.25*p.x,-1.),h)*vec2(1.));n=vec2(cz*n.x-sz*n.y,sz*n.x+cz*n.y);
  float bl=mix(.21,.15,h),m=1.-smoothstep(-bl,bl*.85,d);m*=1.-smoothstep(1.35,1.6,-d);
  // por dentro: fieltro sudado y chapa, casi nada de luz; la que entra por el hueco lame el borde
  float fi=.75+.5*rn(p*vec2(9.,7.));vec3 c=vec3(.0075,.0108,.0175)*fi*(.45+lam)+am*vec3(.046,.036,.027)*exp(min(d,0.)/.13)*fi;/* azul de noche, no un agujero negro: es sombra con cielo dentro */
  c+=am*vec3(.030,.018,.009)*ga((d+.42+.05*sin(ax*5.+p.y*3.))/.07)*(.5+.5*rn(p*2.+9.));
  float al=h>.5?p.x:p.y*1.3+4.*sg,fr=max(-uS.z,0.);float lit=clamp(dot(n,uS.xy)*1.35+.10,0.,1.)*smoothstep(-.1,.5,-uS.z);
  float hi=ga((d+.085)/.050)*(.30+.70*smoothstep(.30,.75,rn(vec2(al*3.1,2.))));
  c+=uSc*vec3(1.,.68,.38)*(lit*hi*.10)+am*vec3(1.,.66,.34)*hi*.030;
  pon(c,m);}
 // párpados: el de arriba baja mucho, el de abajo sube poco; pestañas desenfocadas y la sangre de la piel cuando hay sol detrás
 if(uO.z<.995){float a=uO.z,x=s.x-.06,x2=x*x,cu=1.-.105*x2*(1.-.35*a),up=-.20+(pow(a,.85)*2.35-.10)*cu+.02*sin(x*3.+1.),lo=-.20-(pow(a,1.25)*1.85-.02)*(1.-.085*x2);
  float bl=.10+.10*a,A=smoothstep(up-bl,up+bl*.8,s.y),B=1.-smoothstep(lo-bl*.9,lo+bl*.7,s.y);
  // pocas, gruesas y casi disueltas: a un dedo del ojo no hay pelo que se dibuje
  float pe=0.;for(int j=0;j<2;j++){float fj=float(j),L=(.46-.14*fj)*(1.-.10*abs(x)),tt=(up+bl-s.y)/(L+bl);if(tt>0.&&tt<1.){float xx=(x*(1.-.16*tt)-.07*tt*tt*(x<0.?-1.:1.))/(.25+.12*fj)+fj*.41+.05*sin(x*7.+fj*2.),i=floor(xx),u1=h1(i+fj*31.),wi=.16+.14*u1;pe+=step(.22,h1(i*1.7+fj*9.+3.))*(1.-smoothstep(0.,wi+.28,abs(fract(xx)-.5+(u1-.5)*(.12+.30*tt))))*smoothstep(1.,.25+.35*u1,tt)*(.45+.55*u1);}}
  float ce=smoothstep(.97,.55,a);pon(vec3(.006,.0035,.0025)*(.4+lam),min(pe*.34+.30*ga(max(up-s.y,0.)/.16),.8)*ce);
  float hu=ga((s.y-lo-.05)/.035)*ce;o.rgb+=am*vec3(.10,.085,.07)*hu*(1.-A);
  float se=max(A,B);vec3 pi=vec3(.0040,.0020,.0014)+am*vec3(.030,.0058,.0026)*(.55+.45*rn(s*1.7+4.))*(1.-.5*ga((s.y-up)/.2));pon(pi,se);}
 // túnel
 if(uO.w>0.){float r=length(s*vec2(.62,.95)),k=uO.w;pon(vec3(0.),clamp(k*k*1.02+smoothstep(1.5-1.75*k,2.1-1.5*k,r)*min(1.,k*2.5),0.,1.));}
 gl_FragColor=o;
}`;
// lo que se le hace al color al final, igual en los tres niveles
const GRADO=`vec2 s=(uu-.5)*vec2(1.25,1.);float r2=dot(s,s);
 c*=mix(vec3(1.),vec3(1.05,.30,.22),uQ.y*smoothstep(.04,.50,r2+.12*uQ.y));
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.,.97),uQ.x);
 if(uB.x>0.){vec4 o=texture2D(tO,uu);c=c*(1.-o.a)+o.rgb;}
 c=c*(1.+uQ.z*2.6)+vec3(1.45,1.27,1.02)*uQ.z*uQ.z*(1.+g*.8+r2*1.7);
 c*=uQ.w*(1.-uF.y*(1.-uQ.z)*r2*r2*2.4);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 if(uF.z>0.){float y=dot(gl_FragColor.rgb,vec3(.33));vec2 q=gl_FragCoord.xy+fract(uF.w*vec2(7.13,3.71))*97.;float n=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(q,vec2(39.346,11.135)))*24634.6345)-1.;gl_FragColor.rgb+=n*uF.z*(.35+1.3*y*(1.-y)*2.);}
}`;
const UF='#include <common>\nuniform sampler2D tA,tC,tN,tG,tO;uniform vec4 uD,uF,uQ,uX;uniform vec2 uB;uniform float t;varying vec2 uu;\n'+ABRE;
// bordes con pocas muestras (niveles 0 y 1): se busca hacia dónde va el borde y se mezcla a lo largo
const NITIDO=`float lu(vec3 e){return dot(e,vec3(.3,.59,.11));}
vec3 nitido(vec2 u){vec2 e=uRes;vec3 m=textureLod(tA,u,0.).rgb;if(uF.z<=0.)return m;vec4 q;for(int i=0;i<4;i++)q[i]=lu(textureLod(tA,u+e*(vec2(float(i&1),float(i>>1))-.5)*1.4,0.).rgb);
 float M=lu(m),mi=min(M,min(min(q.x,q.y),min(q.z,q.w))),ma=max(M,max(max(q.x,q.y),max(q.z,q.w)));if(ma-mi<.10)return m;
 vec2 g=vec2(q.z+q.w-q.x-q.y,q.x+q.z-q.y-q.w);float r=max((q.x+q.y+q.z+q.w)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-7.,7.)*e;
 vec3 a=.5*(textureLod(tA,u-g*.166,0.).rgb+textureLod(tA,u+g*.166,0.).rgb),b=a*.5+.25*(textureLod(tA,u-g*.5,0.).rgb+textureLod(tA,u+g*.5,0.).rgb);float l=lu(b);return l<mi||l>ma?a:b;}
`;
const FINAL=ligero=>UF+LENTE+(ligero?NITIDO:'#define nitido(u) textureLod(tA,u,0.).rgb\n')+`// los círculos se guardan apretados: así al agrandarlos los brillos no hacen escalera
vec3 suelta(vec3 c){return c/max(1.-.5*max(c.r,max(c.g,c.b)),.02);}
float toca(float d){return smoothstep(.5,1.7,abs(circulo(metros(d)))*2.);}float pega(float d){return smoothstep(.5,1.7,circulo(metros(d))*-2.);}
vec3 mira(vec2 u){float d=textureLod(tZ,u,0.).r;vec2 v=corre(u,d,metros(d));vec4 b=textureLod(tC,u,0.),n=textureLod(tN,u,0.);
 if(uB.y>0.){vec2 c=(u-.5)*uB.y;b.r=textureLod(tC,u+c,0.).r;b.b=textureLod(tC,u-c,0.).b;}
 b.rgb=suelta(b.rgb);n.rgb=n.a>.002?suelta(n.rgb/n.a)*n.a:vec3(0.);
 // la profundidad no tiene medias tintas: donde lo nítido acaba contra lo borroso se promedia con los vecinos, o el canto sale a escalones
 float k=toca(d),w=smoothstep(.02,.3,n.a);if(uD.w<=0.){vec2 e=uRes*.8;w=0.;float s=k,j=pega(d);for(int i=0;i<4;i++){float z=textureLod(tZ,u+e*(vec2(float(i&1),float(i>>1))*2.-1.),0.).r;s+=toca(z);j=max(j,pega(z));}k=s*.2;
  // junto al contorno de algo pegado al ojo, su color ya está en el derrame; más allá, lo de detrás sigue nítido hasta el borde mismo del borrón
  w=j*step(.004,n.a);}
 w=max(max(k,smoothstep(.8,2.6,length(v))),w);return max(vec3(0.),(w>=.999?b.rgb:mix(abre(nitido(u)),b.rgb,w))*(1.-n.a)+n.rgb);}
void main(){vec3 c;
 if(uD.w>0.){vec2 a=uu-.5;float g=uD.z;a=vec2(a.x+g*a.y*.56,a.y-g*a.x*1.78)+.5;c=mix(sqrt(mira(a+uD.xy)),sqrt(mira(uu-uD.xy*.8)),.5-.07*uD.w);c*=c;}else c=mira(uu);
 vec3 g=texture2D(tG,uu).rgb;c+=g*uF.x;
 `+GRADO;
// nivel 0: un solo repaso. uX: radio del borrón (en partes de pantalla) y qué reducción se lee
const LLANA=UF+NITIDO+`vec3 blando(vec2 u){vec3 s=textureLod(tA,u,uX.z).rgb*1.2;for(int i=0;i<10;i++){float a=float(i)*2.4,r=sqrt((float(i)+.6)/10.);s+=textureLod(tA,u+vec2(cos(a),sin(a))*r*uX.xy,uX.z).rgb;}return s/11.2;}
void main(){vec3 c,g=vec3(0.);if(uX.x>0.){c=blando(uu+uD.xy);if(uD.w>0.)c=mix(c,blando(uu-uD.xy*.8),.5+.07*uD.w);}else c=nitido(uu);c=abre(c);
 `+GRADO;
// La niebla se mezclaba después del revelado (así viene three.js); en un lienzo se mezcla antes, que es lo cierto: el horizonte se deshace en el cielo. Mientras hay ojo, se mezcla antes en los dos casos y el color es el mismo con lienzos o sin ellos
/* puesto o no, lo dice el propio trozo: cada sitio lleva el suyo (cambio.js) */let deAntes=null;const Ch=T.ShaderChunk,puesta=()=>Ch.fog_fragment.includes('NIEBLA_YA'),nieblaAntes=()=>{if(puesta())return;deAntes=[Ch.tonemapping_fragment,Ch.fog_fragment];const F='\n#ifndef NIEBLA_YA\n#define NIEBLA_YA\n'+Ch.fog_fragment+'\n#endif\n';Ch.fog_fragment=F;Ch.tonemapping_fragment=F+Ch.tonemapping_fragment+'\n#ifndef TONE_MAPPING\n{vec3 a_=max(gl_FragColor.rgb,vec3(0.));gl_FragColor.rgb=sqrt(a_*1.0625/(1.+a_));}\n#endif\n'},nieblaComoEstaba=()=>{if(!puesta())return;[Ch.tonemapping_fragment,Ch.fog_fragment]=deAntes};
export function ojo(M,{nivel=2}={}){const{r,e,cam}=M,O={nivel:-1,foco:1.6,hondura:1,borr:0,doble:0,parpado:1,casco:1,gris:0,rojo:0,negro:0,blanco:0,luz:1,estela:1,brillo:1,fino:1};
 const v2=()=>new T.Vector2(),v3=()=>new T.Vector3(),v4=()=>new T.Vector4(),u=x=>({value:x}),tam=r.getDrawingBufferSize(v2());let W=tam.x,H=tam.y;
 const un={tA:u(null),tZ:u(null),tB:u(null),tM:u(null),tC:u(null),tN:u(null),tG:u(null),tO:u(null),uC:u(v4()),uZ:u(v3()),mRe:u(new T.Matrix4()),uV:u(v3()),uE:u(v2()),uP:u(2),uB:u(v2()),uD:u(v4()),uX:u(v4()),uF:u(v4()),uQ:u(v4()),
  uK:u(v4()),uK2:u(v4()),uO:u(v4()),uS:u(v3()),uSc:u(v3()),uAm:u(v3()),G:u([...Array(NG)].map(v4)),Ge:u([...Array(NG)].map(v4)),uN:u(0)};
 nieblaAntes();
 // quien oscurece multiplicando lo hace ahora sobre una raíz: que multiplique por la raíz
 e.traverse?.(o=>{const m=o.material;if(m?.isShaderMaterial&&m.blendDst===T.SrcColorFactor&&!m.userData.raiz){m.userData.raiz=1;m.fragmentShader=m.fragmentShader.replace(/}\s*$/,'gl_FragColor.rgb=sqrt(max(gl_FragColor.rgb,0.));}');m.needsUpdate=true}});
 const mat=(fs,o={})=>M.sueltos(un,new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,...o}));
 const mm={},geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const ma=new T.Mesh(geo),es=new T.Scene(),co=new T.OrthographicCamera(-1,1,1,-1,0,1);ma.frustumCulled=false;es.add(ma);es.matrixWorldAutoUpdate=false;
 const pasa=(m,rt)=>{ma.material=m;r.setRenderTarget(rt);r.render(es,co)};
 let A=null,B=null,Ce=null,Ci=null,Br=null,Ve=null,An=null;const suelta=()=>{for(const x of[A,B,Ce,Ci,Br,Ve,An])if(x){x.depthTexture?.dispose();x.dispose()}A=B=Ce=Ci=Br=Ve=An=null;for(const k of['tA','tZ','tB','tM','tC','tN','tG','tO'])un[k].value=null};
 const li=(w,h,o={})=>new T.WebGLRenderTarget(max(1,w|0),max(1,h|0),{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o}),
  // diez bits por color: con la luz apretada bastan, y ocupan la mitad que la coma flotante
  escena=(w,h,o={})=>li(w,h,{type:'UNSIGNED_INT_2_10_10_10_REV',internalFormat:'RGB10_A2',depthBuffer:true,...o});
 const monta=()=>{suelta();Ve=li(W/4,H/4);un.tO.value=Ve.texture;if(O.nivel<1){A=escena(W,H);An=escena(W/3,H/3,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});un.tA.value=A.texture;return}
  const w2=(W+1)>>1,h2=(H+1)>>1,z=new T.DepthTexture(W,H,T.UnsignedInt248Type);z.format=T.DepthStencilFormat;z.minFilter=z.magFilter=T.NearestFilter;A=escena(W,H,{stencilBuffer:true,depthTexture:z,samples:O.nivel>1?4:2});
  B=li(w2,h2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});Ci=li(w2,h2,{count:2});Ce=li(w2/8,h2/8,{format:T.RedFormat});Br=li(w2/4,h2/4,{type:T.UnsignedInt101111Type,format:T.RGBFormat});
  un.tA.value=A.texture;un.tZ.value=z;un.tB.value=B.texture;un.tM.value=Ce.texture;un.tC.value=Ci.textures[0];un.tN.value=Ci.textures[1];un.tG.value=Br.texture;un.uE.value.set(1/w2,1/h2)};
 // las pasadas, por su nombre: v y v0, el velo; f0 f1 f2, el final de cada nivel
 const HAZ={m:()=>mat(MEDIA),z:()=>mat(CERCA),b:()=>mat(BRI),v:()=>mat(VELO),v0:()=>mat(VELO,{defines:{LLANO:1}}),f0:()=>mat(LLANA,{toneMapped:true}),f1:()=>mat(FINAL(true),{toneMapped:true}),f2:()=>mat(FINAL(false),{toneMapped:true})};
 for(const k of[1,2])HAZ['c'+k]=()=>mat(CIRC(k>1),{glslVersion:T.GLSL3,vertexShader:VS.replace('varying','out')});
 const P=n=>mm[n]??=HAZ[n]();
 /** compila las pasadas de los tres niveles sin parar la página. Una vez, en la carga */
 O.prepara=async()=>{const a=r.getRenderTarget(),uno=li(1,1),dos=li(1,1,{count:2}),K=Object.keys(HAZ),en=k=>k[0]==='f'?null:k[0]==='c'?dos:uno,L=[];for(const k of K){ma.material=P(k);r.setRenderTarget(en(k));L.push(r.compileAsync(es,co))}r.setRenderTarget(a);await Promise.all(L);
  // y se dibuja un punto con cada una: hay tarjetas que no acaban de compilar hasta que se usan
  if(vivo){const b=r.getRenderTarget(),st=r.getScissorTest();r.setScissorTest(true);r.setScissor(0,0,1,1);for(const k of K)pasa(P(k),en(k));r.setScissorTest(st);r.setRenderTarget(b)}uno.dispose();dos.dispose()};
 Object.defineProperty(O,'lienzo',{get:()=>A,enumerable:true});
 O.pon=n=>{n=n|0;if(n===O.nivel)return;O.nivel=n;monta()};O.mide=()=>{r.getDrawingBufferSize(tam);if(tam.x===W&&tam.y===H)return;W=tam.x;H=tam.y;monta()};
 // ---- gotas ----
 // nunca en el 60 % del centro: a los lados, y alguna abajo (en vertical, arriba y abajo). Pocas a la vez
 const GO=[];O.limpia=()=>{GO.length=0};O.gotas=(n=3,que='barro')=>{const as=W/H,s=que==='sangre';for(let i=min(5,Math.ceil(n*.6));i--;){while(GO.length>=6)GO.shift();
  const R=(.045+.075*random()**1.6)*(s?.85:1);let lado,x,y;for(let v=0;v<8;v++){const L=random()<.5?-1:1;lado=as>1&&random()<.75;x=lado?L*as*(.70+.28*random()):as*(random()*2-1)*.95;y=lado?.95-1.75*random():(as>1||random()<.6?-1:1)*(.74+.22*random());if(!GO.some(g=>hypot(g.x-x,g.y-y)<.42))break}
  GO.push({x,y,y0:y,r:lado?min(R,(abs(x)-.6*as)/1.5):R,v:0,s:s?1:0,k:random(),t:0,d:1.2+.7*random(),a:1})}};
 // ---- el casco, que llega tarde ----
 const h=[0,0,0],hv=[0,0,0],qa=new T.Quaternion(),qb=new T.Quaternion(),pa=v3(),pb=v3(),q=new T.Quaternion(),VP=new T.Matrix4(),VA=new T.Matrix4(),IV=new T.Matrix4(),L=v3(),e3=v3();let ya=false,tt=0,sal=0;O.corta=()=>{ya=false};
 O.dibuja=(dt=1/60)=>{tt+=dt;const rt0=r.getRenderTarget(),ac=r.autoClear;cam.updateMatrixWorld();cam.matrixWorld.decompose(pb,qb,e3);
  VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);let sigue=ya;if(ya){const an=2*Math.acos(min(1,abs(qa.dot(qb))));if(pa.distanceTo(pb)>.8||an>.7)sigue=false}
  const dd=min(dt,.05);if(sigue){q.copy(qa).invert().multiply(qb);const s=q.w<0?-1:1,dx=2*q.x*s,dy=2*q.y*s,dz=2*q.z*s;h[0]+=dy*.55;h[1]-=dx*.5;h[2]-=dz*.5+dy*.16;hv[1]-=(pb.y-pa.y)*7}
  for(let i=0;i<3;i++){for(let k=0;k<2;k++){hv[i]+=(-150*h[i]-13*hv[i])*dd*.5;h[i]+=hv[i]*dd*.5}h[i]=cl(h[i],-.30,.30)}
  // de cerca a lejos, sin saltos: la vista anterior, puesta en la de ahora
  if(sigue)un.mRe.value.multiplyMatrices(VA,IV.copy(VP).invert());else un.mRe.value.identity();VA.copy(VP);qa.copy(qb);pa.copy(pb);ya=true;
  const n=cam.near,f=cam.far,al=H,tf=Math.tan(cam.fov*PI/360),re=.5+.5*sin(tt*1.7),lid=cl(1-O.parpado);un.uZ.value.set(n*f,f,f-n);
  const ho=max(0,O.hondura),ap=al*.0033*ho*(1+max(0,ho-1)*2.6)*.554/tf,dv=cl(O.doble),bo=max(cl(O.borr)*(.82+.18*re)+.10*lid*lid,/* ver doble es no enfocar: el borrón siempre llega de una copia a la otra */dv>0?.46*dv**.62:0);un.uC.value.set(ap,1/max(.12,O.foco),max(.01,al*.0042*(1+max(0,ho-1)*3.6)),bo>0?al*.030*bo**1.35:0);
  const ob=O.estela*min(1.6,(1/42)/max(dt,1/240));un.uV.value.set(W*ob,H*ob,al*.045);
  const go=O.casco,sa=1-cl(go);for(let i=GO.length;i--;){const g=GO[i];g.t+=dt;if(O.parpado<.12)g.a-=dt*7;if(g.t>g.d)g.a-=dt*.95;/* aguanta un momento y se escurre a tirones */{const p=max(.12,sin(g.t*2.6+g.k*3-.6));g.v+=(p*(.04+g.r*(g.s?1.9:1.4))*min(1,g.t*1.6)-g.v)*min(1,dt*5);g.y-=g.v*dt}if(g.a<=0||g.y<-1.4)GO.splice(i,1)}
  un.uN.value=GO.length;for(let i=0;i<GO.length;i++){const g=GO[i];un.G.value[i].set(g.x,g.y,g.r,0);un.Ge.value[i].set(g.y0-g.y,g.s,g.k,cl(g.a)*min(1,g.t*20+.3))}
  un.uK.value.set(h[0]/tf*.8-sa*sa*1.0,h[1]/tf*.8+.0+sa*2.9*sa+sa*.35,h[2]*1.0-.022-sa*1.05,cl(O.blanco));un.uK2.value.set(0,0,W<H?min(tf/.554,1.02)/* de pie, la ventana es alta y el borde se comía un quinto por arriba */:tf/.554,W/H);un.uO.value.set(go,cl(O.rojo),cl(O.parpado),cl(O.negro));
  const so=M.sol;if(M.SOL){L.copy(M.SOL).transformDirection(cam.matrixWorldInverse);un.uS.value.copy(L);const c=so?so.intensity:3;un.uSc.value.set(...(M.luz?.gotas||[1,.86,.68])).multiplyScalar(c/3.4)}
  const S=M.U?.nS?.value,Bn=M.U?.nB?.value;if(S)un.uAm.value.set(S.x+Bn.x,S.y+Bn.y,S.z+Bn.z).multiplyScalar(.42);
  const li2=O.nivel<2,velo=go>0||O.rojo>.002||O.negro>0||O.parpado<.995||GO.length>0,se=dv*(.6+.4*sin(tt*.9+.6))*.012;
  un.uD.value.set(se,se*.22*sin(tt*.61),dv*.006*sin(tt*.53+1.),dv);un.uB.value.set(velo?1:0,O.nivel<1?0:.010*max(cl(O.borr),dv*.5,max(0,ho-1)*.6));
  un.uF.value.set(O.brillo*.085,O.fino*.55,O.fino*.016,tt%61);un.uQ.value.set(cl(O.gris),cl(O.rojo),cl(O.blanco),O.luz);
  if(O.nivel<1){/* borroso: a un tercio y estirado, que además cuesta menos */const R=bo>.02?2*al*.030*bo**1.35:0,ch=R>2.5,rt=ch?An:A;un.tA.value=rt.texture;un.uX.value.set(R/W,R/H,ch?max(0,Math.log2(R/3*.95)):0,0);
   r.setRenderTarget(rt);r.render(e,cam);r.autoClear=false;if(velo)pasa(P('v0'),Ve);pasa(P('f0'),null);r.setRenderTarget(rt0);r.autoClear=ac;return}
  r.setRenderTarget(A);r.render(e,cam);r.autoClear=false;
  pasa(P('m'),B);un.uP.value=max(1.5,min(8,un.uC.value.z*1.6/4));pasa(P('z'),Ce);pasa(P(li2?'c1':'c2'),Ci);if(O.brillo>0||O.blanco>0)pasa(P('b'),Br);if(velo)pasa(P('v'),Ve);
  pasa(P(li2?'f1':'f2'),null);r.setRenderTarget(rt0);r.autoClear=ac};
 /** bytes de los lienzos, para el que lleve la cuenta */
 O.pesa=()=>{const p=x=>x?x.width*x.height:0,s=A?.samples||0;return p(A)*8*(s?s+1:1)+p(An)*(4*4/3+4)+p(B)*8*4/3+p(Ci)*16+p(Ce)*2+p(Br)*4+p(Ve)*8};
 let vivo=true;O.tira=()=>{if(!vivo)return;vivo=false;nieblaComoEstaba();suelta();for(const k in mm){mm[k].dispose();delete mm[k]}geo.dispose();GO.length=0;if(M.ojo===O)M.ojo=null};
 O.pon(nivel);return O}
