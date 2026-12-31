// La orilla de la cala: arena, olas que suben y se retiran, la poza, el cuenco, los pilares, las huellas y la sombra larga de los restos. Lo llama loma.js cuando lugar='cala'.
import * as T from 'three';import {ss,lp,fb} from './terreno.js';import {CALA,PILARES,boca,CUR,MURO,PEN,TO,lamina,agua,orilla,mar} from './cala.js';import {restos} from './restos.js';import {nunca} from './cambio.js';
const V=T.Vector3,{sin,cos,PI,hypot,max,min,floor,atan2}=Math,SEMI=666700010;
// ---- las olas, igual que en cala.js. Va dentro de COM: lo usan la arena, el agua y lo que se moje ----
export const OLAS=`uniform highp sampler2DShadow tSF;uniform mat4 mSF;uniform float sfK;
vec2 nor_(float x){return normalize(vec2(-(.0116*x+.112*cos(x*.07+.5)),1.));}
float mar_(vec2 P){float d=.0116*P.x+.112*cos(P.x*.07+.5);return (P.y-.0058*P.x*P.x-1.6*sin(P.x*.07+.5))/sqrt(1.+d*d);}
float fase_(float x){return t/${TO}+.17*sin(x*.047+1.)+.06*sin(x*.121+2.);}
float sube_(float K,float x){return .21+.065*sin(K*2.4)+.04*sin(K*5.1+x*.06)+.03*sin(x*.31+K*1.7)+.020*sin(x*1.35+K*4.)+.010*sin(x*3.1+K*2.);}
// x: altura de la lámina; y: en qué momento va (0 llega, .34 arriba, 1 se fue); z: hasta dónde sube esta ola; w: hasta dónde subió la anterior
vec4 lam(float x){float f=fase_(x),K=floor(f),q=f-K,a=(q-.34)/(q<.34?.34:.60),h=sube_(K,x);return vec4(h*max(0.,1.-a*a),q,h,sube_(K-1.,x));}
// altura del agua; ed = cuánto hace que pasó la última cresta; d = distancia a la más cercana
float agua_(vec2 P,float s,float L_,out float ed,out float d){float f=fase_(P.x)+1.05*log(1.+max(s,0.)/6.),K=floor(f+.5);d=f-K;ed=fract(f);float E=smoothstep(-.5,5.,s)*(.10+.30*exp(-pow((s-11.)/9.,2.)))*(1.-smoothstep(26.,38.,s))*(.75+.25*sin(K*2.4));float q=d/(d<0.?.055:.17);return L_*(1.-smoothstep(-1.,10.,s))+E*exp(-q*q);}
// la sombra de lo que no se mueve: restos y rocas. Se pinta una vez
float sF(vec3 w){vec3 q=(mSF*vec4(w,1.)).xyz;if(q.x<.003||q.x>.997||q.y<.005||q.y>.995||q.z>.999)return 1.;q.z-=.0006;if(distance(w,cameraPosition)>38.)return texture(tSF,q);vec2 e=vec2(.00075,.0011)*sfK;return .25*(texture(tSF,q+vec3(e.x,.4*e.y,0.))+texture(tSF,q+vec3(-.4*e.x,e.y,0.))+texture(tSF,q+vec3(-e.x,-.4*e.y,0.))+texture(tSF,q+vec3(.4*e.x,-e.y,0.)));}
`;
// ---- la arena. Va dentro del suelo (mSue), donde ya están T3, w y las luces ----
export const ARENA=`vec3 arena(vec2 P,vec3 Ng,float ds,float so,float n1,float n2,float n4){float y=w.y,s=mar_(P);vec3 v=(w-cameraPosition)/ds;bool ori=y<.62;vec4 L_=ori?lam(P.x):vec4(0.,1.,0.,0.);float n5=y<1.3?T3(vec3(.115,0.,.02),vec3(-.05,0.,.31),vec2(.6)).r:.5,yn=y+(n5-.5)*.07;
 float hu=smoothstep(.40,.10,y+(n5-.5)*.24),pel=!ori?0.:smoothstep(.012,-.02,yn-(L_.y>.34?L_.z:L_.x))*(1.-smoothstep(.45,1.05,L_.y));if(ori)pel=max(pel,smoothstep(.012,-.02,yn-L_.w)*(1.-smoothstep(-.3,.45,L_.y))*.7);float seco=1.-max(hu,pel);
 // rizos que peina el viento: solo en lo seco, y solo de cerca
 float fa=dot(P,VI)*17.+n2*34.+n1*9.,ce=smoothstep(24.,5.,ds)*seco*smoothstep(.45,1.1,y),on=smoothstep(.40,.56,n2+.10*n1);vec4 g=ds<45.?T3(vec3(.33,0.,0.),vec3(0.,0.,.33),vec2(.2)):vec4(.5,.5,0.,0.);vec3 N=normalize(Ng+vec3(VI.x,0.,VI.y)*cos(fa)*min(.20,L.y*.62)*ce*on+vec3(-g.z,0.,-g.w)*mix(.05,.30,seco)*min(1.,L.y*3.4));
 vec3 c=mix(vec3(.485,.300,.235),vec3(.70,.505,.415),smoothstep(.34,.66,n1*.45+n2*.55));c*=.88+.16*n4+.09*sin(fa+.6)*ce*on;if(ds<11.){vec3 q=T3(vec3(3.7,0.,1.3),vec3(-1.3,0.,3.7),vec2(.3)).xzw;float k=smoothstep(11.,2.5,ds);c*=mix(1.,.70+.60*q.x,k);N=normalize(N-vec3(q.y,0.,q.z)*.16*k*min(1.,L.y*3.));}if(ds<8.)c=mix(c,vec3(.90,.80,.70),smoothstep(.69,.73,T3(vec3(4.6,0.,.9),vec3(-.9,0.,4.6),vec2(.1)).g)*.45*smoothstep(8.,2.,ds)*seco);
 // con la cara en la arena se ven los granos: claros, oscuros y alguno que brilla
 float gr=0.;if(ds<7.){float k=smoothstep(7.,1.6,ds),m=k*(.40+.60*seco);vec3 a=losa_(tAr,P,.62,smoothstep(.40,.60,n1)),b=losa_(tAr,P.yx*vec2(1.,-1.),.23,smoothstep(.45,.55,n4));b.xy=vec2(-b.y,b.x);float f=smoothstep(2.6,.8,ds);c*=mix(1.,(.10+1.80*a.z)*mix(1.,.30+1.40*b.z,f),m);N=normalize(N-vec3(a.x+b.x*.7*f,0.,a.y+b.y*.7*f)*m*.75*min(1.,L.y*3.));gr=smoothstep(.70,.84,mix(a.z,b.z,f*.6))*k*seco;}
 // las algas que dejó la marea alta, en dos rayas; y la rayita de espuma de la última ola
 float y1=.60+.10*sin(P.x*.17+n2*5.),al=smoothstep(.085,.02,abs(y-y1-(n1-.5)*.12))*smoothstep(.47,.56,n5*.6+n4*.4);al=max(al,smoothstep(.05,.01,abs(y-y1-.30-(n2-.5)*.20))*smoothstep(.52,.60,n5*.5+n1*.5)*.6);c=mix(c,mix(vec3(.060,.052,.030),vec3(.16,.115,.06),n4),al*.88);
 c=mix(c,c*vec3(.40,.35,.37),max(hu,pel*.95));vec3 o=c*(cCie*(.50+.50*N.y)+cReb*(1.-N.y)*1.3+cSol*so*max(dot(N,L)*.92+.08,0.)*1.30/*lumbre*/);
 o+=cSol*so*gr*.30;if(!ori)return o;float Lm=mix(L_.z,L_.w,step(L_.y,.30)),ed=L_.y<.30?L_.y+.62:L_.y-.38;o=mix(o,vec3(.95,.92,.88)*(cCie*.75+cSol*so*.30),smoothstep(.016,.004,abs(yn-Lm+.004))*smoothstep(.42,.56,n4*.5+n1*.5)*smoothstep(1.,.2,ed)*.75*step(L_.x,Lm-.004));
 // lo mojado refleja el cielo
 float mo=max(hu*.62,pel);if(mo>.01){vec3 Nm=normalize(vec3(-g.z*.05-Ng.x*-.4,1.,-g.w*.05-Ng.z*-.4)),R=reflect(v,Nm);R.y=abs(R.y)+.02;float F=.03+.97*pow(1.-max(dot(Nm,-v),0.),5.);o=mix(o,cieloB(normalize(R))*(.55+.45*so),min(F*mo*(.35+.95*n4),1.));o+=cSol*so*pow(max(dot(R,L),0.),240.)*mo*.55*(.2+1.5*n4);}
 // el fondo, con la luz que hacen las olas
 float a_,b_,ag=agua_(P,s,L_.x,a_,b_)-y;if(ag>.0){float a=textureLod(tL,P*.105+VI*t*.016,0.).r,b=textureLod(tL,P*.125-VI.yx*t*.019+.4,0.).g,k=1.-abs(a+b-.98)*5.;o*=mix(vec3(1.),vec3(.62,.93,.92),smoothstep(0.,1.6,ag));o+=c*2.2*cSol*so*pow(max(k,0.),3.)*.75*smoothstep(.02,.22,ag)*smoothstep(3.,.4,ag);}
 return o;}`;
// ---- lo que hay que hacer una vez ----
export async function costa(M){const cede=M.cede||nunca,{pinta,e,r,W,U,azar,alt,mSue,calidad,LU,SOL,prep,sueltos,CIR,noche,ROCA}=M,az=(a,b)=>a+(b-a)*azar(),geo=(P,I,N)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);if(!N)g.computeVertexNormals();return g},fijo=(g,m,ro=1)=>{const o=new T.Mesh(g,m);o.matrixAutoUpdate=false;o.frustumCulled=false;o.renderOrder=ro;e.add(o);return o};
 const proyecta=[];
 // ---- los pilares: roca que el mar dejó suelta. Contra el sol, dan la escala de la cala ----
 for(const[x,z,R,H,f]of PILARES){if(cede.ya())await cede();const P=[],I=[],na=calidad<.6?26:40,ny=calidad<.6?18:28;for(let j=0;j<=ny;j++){const v=j/ny,y=-5+(H+5)*v**.9;for(let k=0;k<=na;k++){const a=(k%na)/na*2*PI,cu=1-ss(.86,1,v)*.55-(j===ny?.45:0),ca=(fb(y*.42+f,3.3,3)-.45)*.42;const q=R*(1.18-.42*v+.30*ss(2.5,-1,y)*1)*cu*(1+(fb(cos(a)*1.3+f,sin(a)*1.3+y*.07,4)-.47)*.75+ca);P.push(x+cos(a)*q+v*v*R*.35*cos(f),y+(j===ny?0:(fb(cos(a)*2+f,sin(a)*2,2)-.37)*1.4*v),z+sin(a)*q)}}
  for(let j=0;j<ny;j++)for(let k=0;k<na;k++){const a=j*(na+1)+k,b=a+na+1;I.push(a,b,a+1,a+1,b,b+1)}const g=geo(P,I),n=g.attributes.normal;for(let j=0;j<=ny;j++){const a=j*(na+1),b=a+na,m=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}fijo(g,mSue)}
 // ---- el agua de cerca: una malla que sigue la media luna. Se ve el fondo ----
 const uCapA={value:Array.from({length:10},()=>new T.Vector4(0,-99,0,0))},uCapB={value:Array.from({length:10},()=>new T.Vector4(0,-99,0,0))},uEst={value:Array.from({length:12},()=>new T.Vector4(0,0,-99,0))};
 const VA=`varying vec3 w;void main(){w=position;float s=mar_(w.xz),a,b;w.y=agua_(w.xz,s,lam(w.x).x,a,b)*smoothstep(70.,60.,abs(w.x));vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;q.xyz*=1.-.09/length(q.xyz);vec4 k=projectionMatrix*q;gl_Position.z=k.z/k.w*gl_Position.w;}`;
 const mAg=pinta({uCapA,uCapB,uEst},VA,`uniform vec4 uCapA[10],uCapB[10],uEst[12];varying vec3 w;
 void main(){vec2 P=w.xz;float s=mar_(P);vec4 L_=lam(P.x);float ed,dc,a0,b0,y=agua_(P,s,L_.x,ed,dc);vec4 M=mapa(P);float dep=y-M.r;if(dep<.0||distance(P,vec2(${CALA.charca.x.toFixed(2)},${CALA.charca.z.toFixed(2)}))<${(CALA.charca.r*1.3).toFixed(2)})discard;vec3 d=w-cameraPosition;float l=length(d);vec3 v=d/l;vec2 n_=nor_(P.x);
 float dy=(agua_(P+n_*.2,s+.2,L_.x,a0,b0)-agua_(P-n_*.2,s-.2,L_.x,a0,b0))/.4,f=1./(1.+l*.0035),lejos=smoothstep(2.,16.,s);
 // la lámina que sube arrastra su dibujo
 vec2 Q=P+n_*L_.x*${(1/PEN*.8).toFixed(1)}*(1.-lejos);vec4 a=texture2D(tL,P*.0075-VI*t*.0042),b=texture2D(tL,Q*vec2(.045,.038)-n_*t*-.010),c=${calidad<.6?'l>45.?vec4(.5,.5,0.,0.):textureGrad(tL,Q*vec2(.15,.12)-VI*t*.05*lejos,dFdx(Q)*vec2(.15,.12),dFdy(Q)*vec2(.15,.12))':'texture2D(tL,Q*vec2(.15,.12)-VI*t*.05*lejos)'};vec2 g=(a.zw*.30*lejos+b.zw*.45*(.6+.4*lejos)+c.zw*.75*f*(.7+.3*lejos))*f*.62;float ra=racha(P*.55);g*=.75+.6*ra*lejos;
 // contacto de cuerpos (cápsulas: tronco, brazos, piernas y cocodrilo con patas) y estela al arrastrar: ondas en la normal + espuma pegada + menisco
 vec2 onC=vec2(0.);float capMin=9.,capVel=0.,capIn=0.,estF=0.;
 if(l<28.){
  for(int i=0;i<10;i++){vec4 ca=uCapA[i];if(ca.w<.005)continue;vec4 cb=uCapB[i];
   vec3 ab=cb.xyz-ca.xyz;float ab2=max(dot(ab,ab),1e-5);
   float u_=clamp(dot(vec3(P.x,y,P.y)-ca.xyz,ab)/ab2,0.,1.);
   vec3 q_=ca.xyz+ab*u_;
   float dy_=abs(q_.y-y),rad=ca.w;
   float sum=smoothstep(rad+.14,-.04,q_.y-y)*smoothstep(rad+.52,.0,y-q_.y);
   if(sum<.01)continue;
   float rEf=rad*sqrt(max(.08,1.-min(.92,(dy_/(rad+.08))*(dy_/(rad+.08)))));
   vec2 dv=P-q_.xz;float dl=length(dv),dh=dl-rEf;
   if(dh<capMin){capMin=dh;capVel=cb.w;capIn=sum;}
   if(dh>-.06&&dh<1.75){
    vec2 dir=dv/(dl+1e-4);
    float env=exp(-max(0.,dh)*2.05)*smoothstep(-.06,.04,dh)*sum*(.40+.60*cb.w);
    onC+=dir*sin(dh*26.-t*9.2+float(i)*1.3)*env*.26;
   }
  }
  for(int i=0;i<12;i++){vec4 st=uEst[i];float age=t-st.z;if(st.w<.01||age<0.||age>2.9)continue;
   vec2 dv=P-st.xy;float dl=length(dv),rad=st.w+age*.34,fade=smoothstep(0.,.14,age)*(1.-smoothstep(.45,2.9,age));
   if(dl<rad+1.1){
    float an=smoothstep(.42,.0,abs(dl-rad))*fade;
    float in_=smoothstep(rad,.0,dl)*fade*.65;
    estF=max(estF,max(an*.85,in_));
    vec2 dir=dv/(dl+1e-4);
    onC+=dir*sin((dl-rad)*20.-age*6.)*exp(-abs(dl-rad)*3.2)*fade*.11;
   }
  }
 }
 vec3 N=normalize(vec3(-g.x-n_.x*dy-onC.x,1.,-g.y-n_.y*dy-onC.y));
 float so=nube(P)*solEm(P,max(y-M.r,0.)+.02,1.),co=max(dot(N,-v),0.),F=.02+.98*pow(1.-max(co,.06),5.);vec3 R=reflect(v,N);R.y=abs(R.y)+.10*lejos+.02;R=normalize(R);vec3 re=cieloB(R)*(.55+.45*so);
 vec3 ag=mix(vec3(.085,.43,.38),vec3(.012,.180,.215),smoothstep(.3,4.5,dep));ag*=(.42+.75*so)${noche?'*.42':''};
 // sombra sutil de contacto y menisco alrededor del cuerpo para que no parezca cristal plano
 if(capMin<.38&&capIn>.01){float men=smoothstep(.38,-.02,capMin)*capIn;ag*=1.-.36*men;}
 // el sol atraviesa la ola justo antes de romper
 float cr=exp(-pow((dc-.01)/.07,2.))*smoothstep(3.,8.,s)*smoothstep(30.,14.,s);ag+=vec3(.05,.34,.27)*cr*so*(.25+.75*pow(max(dot(v,L),0.),2.))*cSol*.32;
 float bo=smoothstep(33.,38.,s)+smoothstep(56.,62.,abs(P.x)),ba=max(1.-exp(-dep*1.15),min(bo,1.)),A=1.-(1.-ba)*(1.-F);vec3 o=(ag*ba*(1.-F)+re*F)/max(A,1e-3);
 float sp=max(dot(R,L),0.),ch=texture2D(tL,P*vec2(.42,.36)-VI*t*.12).r*texture2D(tL,P*vec2(.23,.29)-VI*t*.07).g;vec3 br=cSol*so*(pow(sp,mix(420.,90.,lejos))*mix(.16,.55,lejos)*(.2+1.5*texture2D(tL,Q*.9+.5).r)+pow(sp,700.)*4.*mix(.22,1.,lejos)*smoothstep(mix(.27,.20,lejos),.34,ch))*(.4+.6*ra);float bl=min(1.,br.g);o+=br/max(max(A,bl),.05)*min(1.,A+bl);A=max(A,bl);
 // espuma viva: arrastrada por el vaivén de la ola, con burbujas rotas, grueso y sombra propia
 vec2 qx=dFdx(Q),qy=dFdy(Q);float es=0.,esG=0.,n5=.5;
 vec2 Qf=Q+n_*(L_.y<.34?-L_.y*.55:(L_.y-.34)*.85)*(1.-lejos);
 if(s<18.5||M.b>.004||capMin<1.6||estF>.01){
  float n1=textureGrad(tL,Qf*.125,qx*.125,qy*.125).r,n2=textureGrad(tL,Qf*.34+.3,qx*.34,qy*.34).g,n3=textureGrad(tL,Qf*.055+.7,qx*.055,qy*.055).r;n5=textureGrad(tL,Qf*1.25+.2,qx*1.25,qy*1.25).r;
  float nB=textureGrad(tL,Qf*2.8+.6,qx*2.8,qy*2.8).g;
  // encaje que se abre en celdas y se rompe al retirarse el agua (nunca pegatina quieta)
  float cel=1.-abs(n1*.50+n2*.36+n5*.14-.5)*8.0;
  float roto=smoothstep(.26+L_.y*.26,.72,n5*.52+nB*.48);
  float zo=smoothstep(13.5,8.5,s+(n3-.5)*9.),fr=mix(.64*exp(-L_.y*1.65),exp(-ed*2.35),smoothstep(-1.,4.,s))*zo,th=mix(1.04,.32,fr);
  es=smoothstep(th,th+.28,cel)*(.35+.65*roto)*min(1.,.35+fr)*min(1.,fr*5.);
  // cresta que rompe: espuma espesa con grueso
  {float fo=zo*smoothstep(-.062,-.010,dc+(n2-.5)*.055)*smoothstep(.125,.0,dc+(n1-.5)*.12)*smoothstep(-1.,2.,s);
   float crE=smoothstep(.96-fo*.92,1.10-fo*.72,n5*.50+n2*.35+nB*.15+.16)*min(1.,fo*2.1);es=max(es,crE);esG=max(esG,crE);}
  // labio grueso en el frente del agua que sube sobre la arena, que se rompe al volver atrás
  {float lab=smoothstep(.042,.004,dep+(n2-.5)*.024)*(.48+.52*smoothstep(.38,.60,n1*.6+nB*.4))*(L_.y<.36?1.08:.42*roto)*smoothstep(4.2,1.,s);
   es=max(es,lab);esG=max(esG,lab*.95);}
  // lo que baten las rocas
  float ro=smoothstep(.12,.75,M.b+(n1-.5)*.7+.16*sin(ed*6.28))*mix(1.,smoothstep(0.,.10,M.b),smoothstep(13.,18.,s));es=max(es,ro*(.35+.65*smoothstep(-.1,.7,cel))*step(-2.,s));
  // contacto real con el cuerpo, los brazos, las piernas y el cocodrilo (espuma en el contorno + aros que se abren)
  if(capMin<1.65&&capIn>.01){
   float rn=capMin+(n2-.48)*.13+(n5-.5)*.05;
   float colC=smoothstep(.28,.015,abs(rn-.035))*(.64+.56*n5)*(.76+.35*nB)*capIn;
   float espIn=smoothstep(.08,-.04,rn)*(.50+.55*n5)*capIn;
   float f1=fract(t*.72),f2=fract(t*.72+.5);
   float aro1=(1.-f1)*smoothstep(.075,.0,abs(rn-.10-f1*.95))*smoothstep(.32,.64,n5*.5+n2*.5);
   float aro2=(1.-f2)*smoothstep(.075,.0,abs(rn-.10-f2*.95))*smoothstep(.32,.64,n5*.5+n2*.5);
   float cTot=max(max(colC*1.12,espIn*.88),max(aro1,aro2)*(.46+.54*capVel)*capIn);
   es=max(es,cTot);esG=max(esG,colC);
  }else{
   // respaldo clásico si solo hay alguien vadeando sin cápsulas activas
   float q=distance(P,yo.xy);if(q<1.5&&uCapA[0].w<.005){float e=smoothstep(.03,.10,agua_(yo.xy,mar_(yo.xy),L_.x,a0,b0)-mapa(yo.xy).r),r=q+(n2-.5)*.16;es=max(es,e*smoothstep(.13,.02,abs(r-.27-.03*sin(t*2.6)))*(.45+.75*n5));float f=fract(t*.55);es=max(es,e*.55*(1.-f)*smoothstep(.055,.0,abs(r-.32-f*.85))*smoothstep(.35,.6,n5*.5+n2*.5));f=fract(t*.55+.5);es=max(es,e*.55*(1.-f)*smoothstep(.055,.0,abs(r-.32-f*.85))*smoothstep(.35,.6,n5*.5+n2*.5));}
  }
  // estela rota al arrastrar por el agua
  if(estF>.01){
   float encE=estF*smoothstep(.26,.70,n5*.55+nB*.45)*(.45+.65*smoothstep(-.15,.65,cel));
   es=max(es,encE*.95);esG=max(esG,encE*.58);
  }
 }
 // grueso y sombra propia de la espuma: cara al sol iluminada, envés frío y pequeña sombra proyectada sobre el agua/arena bajo el borde
 float esDX=dFdx(es),esDY=dFdy(es);
 vec3 esN=normalize(vec3(-esDX*6.5,1.,-esDY*6.5));
 float esSol=max(dot(esN,L),0.);
 float somE=clamp(smoothstep(.02,.32,max(0.,dot(vec2(esDX,esDY),normalize(L.xz+1e-4))*4.5+esG*.22))*(1.-es*.75),0.,1.);
 o*=1.-.32*somE;
 vec3 bl_=mix(vec3(.68,.77,.82)*cCie*.88,vec3(.98,.95,.90)*(cCie*.74+cSol*so*(.24+.36*esSol)),.42+.58*esSol)*(.70+.48*n5);
 es=clamp(es*.96,0.,1.);float A2=1.-(1.-A)*(1.-es);o=(o*A*(1.-es)+bl_*es)/max(A2,1e-3);A2*=smoothstep(0.,.012,dep+(n5-.5)*.006);
 {float y=max(0.,(w.y+cameraPosition.y)*.5),k=${LU.bru||'.00095+.0034*exp(-y*.040)'};o=mix(o,hor(v)*mix(vec3(.70,.80,.98),vec3(.92,.94,1.),pow(max(dot(normalize(v.xz),normalize(L.xz)),0.),2.)),(1.-exp(-k*max(0.,l-14.)))*.94);}gl_FragColor=vec4(o,A2);`,{transparent:true,depthWrite:false});
 {const P=[],I=[],X=[],S=[-9];for(let x=-72;x<=72.01;x+=calidad<.6?2:1.5)X.push(x);for(let s=-9,q;s<38.4;){q=s<15?(calidad<.6?.6:.42):lp(.42,1.8,(s-15)/22);s=min(38.4,s+q);S.push(s)}for(const x of X){const[X0,Z0]=[x,.0058*x*x+1.6*sin(x*.07+.5)],l=hypot(1,.0116*x+.112*cos(x*.07+.5));for(const s of S)P.push(X0,0,Z0+s*l)}const n=S.length;for(let i=0;i<X.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;I.push(a,a+1,b,b,a+1,b+1)}fijo(geo(P,I),mAg,3)}
 if(cede.ya())await cede();
 // ---- la poza y el cuenco: agua quieta y clara ----
 const mPo=(y,f)=>pinta({},(f?'attribute float aD;varying float hd;':'')+'varying vec3 w;void main(){'+(f?'hd=aD;':'')+'w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',`varying vec3 w;${f?'varying float hd;':''}void main(){vec2 P=w.xz;vec3 v=normalize(w-cameraPosition);float dep=${f?'hd':'w.y-mapa(P).r'};if(dep<0.)discard;vec4 a=texture2D(tL,P*.22+VI*t*.03),b=texture2D(tL,P*.31-VI.yx*t*.026);vec2 on=vec2(0.);float bu=0.;${f?`{vec2 q=P-vec2(${f[0].toFixed(3)},${f[1].toFixed(3)});float r=length(q);on=q/(r+.02)*sin(r*46.-t*10.)*.13*exp(-r*3.2);bu=smoothstep(.17,.03,r+(texture2D(tL,P*2.3+t*.5).r-.5)*.22)*.8+.30*smoothstep(.6,1.,sin(r*46.-t*10.))*exp(-r*5.);}`:''}vec3 N=normalize(vec3(-(a.z+b.z)*.035-on.x,1.,-(a.w+b.w)*.035-on.y));float so=solEn(P,max(dep,0.)+.03),F=.02+.98*pow(1.-max(dot(N,-v),.05),5.);vec3 R=reflect(v,N);R.y=abs(R.y)+.03;R=normalize(R);vec3 ag=mix(vec3(.10,.42,.36),vec3(.03,.24,.24),smoothstep(.1,.7,dep))*(.45+.7*so)${noche?'*.4':''};float ba=1.-exp(-dep*${f?'1.7':'1.05'}),A=1.-(1.-ba)*(1.-F);vec3 o=(ag*ba*(1.-F)+cieloB(R)*(.6+.4*so)*F)/A;float s=max(dot(R,L),0.),g=min(1.,pow(s,600.)*3.*so);o+=cSol*g;A=max(A,g);o=mix(o,vec3(.95,.95,.92)*(cCie*.8+cSol*so*.32),bu);A=max(A,bu);gl_FragColor=vec4(aire(o,w),A*smoothstep(0.,.02,dep));`,{transparent:true,depthWrite:false});
 const disco=(x,y,z,R,n,m)=>{const P=[x,y,z],I=[];for(let k=0;k<n;k++){const a=k/n*2*PI;P.push(x+cos(a)*R,y,z+sin(a)*R);I.push(0,1+(k+1)%n,1+k)}return fijo(geo(P,I),m,3)};
 const C=CALA.charca;disco(C.x,C.y,C.z,C.r*1.35,28,mPo(C.y));
 // la mesa de roca de la poza, con malla fina: escalones, y el agua clara dentro
 {const p=calidad<.6?.42:.30,P=[],N=[],I=[],nx=Math.ceil(20/p),nz=Math.ceil(15/p),h=CALA.isla;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){if(!(i&15)&&cede.ya())await cede();const x=C.x-10+i*p,z=C.z-7.5+j*p,d=.16,q=CALA.mesa(x,z);P.push(x,h(x,z)+(q>1.02?-.25*ss(1.02,1.12,q):.01),z);const n=new V((h(x-d,z)-h(x+d,z))/(2*d),1,(h(x,z-d)-h(x,z+d))/(2*d)).normalize();N.push(n.x,n.y,n.z)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=C.x-10+(i+.5)*p,z=C.z-7.5+(j+.5)*p;if(CALA.mesa(x,z)>1.14)continue;const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,a+1,b,b+1)}fijo(geo(P,I,N),mSue)}
 // el cuenco: una piedra baja y gastada, con el labio roto por donde rebosa
 {const[cx,cz]=CALA.cuenco,cy=alt(cx,cz),P=[],I=[],na=48,ma=(a,q)=>1+(fb(cos(a)*1.1+3,sin(a)*1.1+7,3)-.45)*.75*ss(.2,.9,q)+(q>.95?(fb(cos(a)*3.1+q*2,sin(a)*3.1,3)-.44)*.42:0),pf=[[.0,.05],[.40,.06],[.66,.16],[.80,.35],[.90,.44],[1.04,.44],[1.18,.36],[1.32,.16],[1.44,-.20],[1.56,-1.1]];for(const[q,y]of pf)for(let k=0;k<=na;k++){const a=(k%na)/na*2*PI,m=ma(a,q),b=q>.7?(fb(cos(a)*1.7*q+9,sin(a)*1.7*q+4,3)-.42)*.42-.16*ss(.75,.98,cos(a-1.9)):0;P.push(cx+cos(a)*q*m*1.12,cy+y+b+max(0,-sin(a))*.34*ss(.6,1,q),cz+sin(a)*q*m*.92)}
  for(let j=0;j<pf.length-1;j++)for(let k=0;k<na;k++){const a=j*(na+1)+k,b=a+na+1;I.push(a,a+1,b,a+1,b+1,b)}const g=geo(P,I),n=g.attributes.normal;for(let j=0;j<pf.length;j++){const a=j*(na+1),b=a+na,m=new V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,m.x,m.y,m.z);n.setXYZ(b,m.x,m.y,m.z)}{const o=fijo(g,M.mRoca(false));o.userData.toca='piedra';/* de qué es, para cuando la tocan (toca.js) */proyecta.push(o)}// el agua, con la hondura en cada anillo; y el chorro: resbala por la pared, llega a un labio y cae dentro
  const ya=cy+.345,cae=[cx+.06,cz-.34];{const P=[],D=[],I=[],an=[0,.42,.68,.78,.86];an.forEach((q,j)=>{for(let k=0;k<=na;k++){const a=(k%na)/na*2*PI,m=q*ma(a,q);P.push(cx+cos(a)*m*1.12,ya,cz+sin(a)*m*.92);D.push(max(.004,.345-[.05,.065,.18,.32,.40][j]))}});for(let j=0;j<an.length-1;j++)for(let k=0;k<na;k++){const a=j*(na+1)+k,b=a+na+1;I.push(a,a+1,b,a+1,b+1,b)}const g=geo(P,I);g.setAttribute('aD',new T.Float32BufferAttribute(D,1));fijo(g,mPo(0,cae),3)}
  {const L=[];let z=cz-1.0;while(alt(cx,z)<cy+1.35&&z>cz-6)z-=.05;const zl=z,yl=alt(cx,z)+.05;for(let i=10;i>=0;i--){const k=i/10;L.push([lp(cae[0],cx,k)+.02*sin(k*9),lp(ya,yl,1-(1-k)**2*1),lp(cae[1],zl+.16,k**.75),1])}for(let y=yl+.3;y<yl+9;y+=.34){while(alt(cx,z)<y&&z>cz-16)z-=.04;const d=.25,nz=(alt(cx,z-d)-alt(cx,z+d))/(2*d),l=hypot(1,nz);L.push([cx+.16*sin(y*.8)+.07*sin(y*2.3),y+.12/l,z+.12*nz/l,0])}
   const P=[],U_=[],I=[];for(const lado of[0,1]){const b=P.length/3;let v=0,n=0;for(let i=0;i<L.length;i++){const[x,y,z,c]=L[i];if(lado&&!c)break;if(i)v+=hypot(y-L[i-1][1],z-L[i-1][2]);const w=c?.085+.05*(i/10):.15-.06*min(1,(i-11)/20);for(const s of[-1,1]){P.push(x+(lado?0:s*w),y,z+(lado?s*w:0));U_.push(s,v,c?1:max(0,1-(i-11)/22)*.8)}n++}for(let i=0;i<n-1;i++){const a=b+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
   const g=geo(P,I);g.setAttribute('aU',new T.Float32BufferAttribute(U_,3));fijo(g,pinta({},'attribute vec3 aU;varying vec3 w,u;void main(){w=position;u=aU;vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;q.xyz*=1.-(.05+.22*(1.-step(.99,u.z)))/length(q.xyz);vec4 k=projectionMatrix*q;gl_Position.z=k.z/k.w*gl_Position.w;}','varying vec3 w,u;void main(){float a=texture2D(tL,vec2(u.x*.055+.3,u.y*.16+t*.62)).r,b=texture2D(tL,vec2(u.x*.16,u.y*.42+t*1.25)).g,so=solEn(w.xz,.4),k=smoothstep(1.,.25,abs(u.x)+(a-.5)*1.1);k*=mix(.30+.9*smoothstep(.46,.62,b),.62+.5*smoothstep(.4,.6,b),step(.99,u.z))*u.z;vec3 o=mix(vec3(.50,.62,.60),vec3(.97,.98,.96),smoothstep(.42,.60,a*.5+b*.5))*(vec3(dot(cCie,vec3(.3,.59,.11)))*vec3(.92,1.,1.06)*.95+cSol*so*.34);gl_FragColor=vec4(aire(o,w),min(1.,k)*.86);',{transparent:true,depthWrite:false,side:2}),4)}CIR.push([cx,cz,1.18,.95])}
 if(cede.ya())await cede();
 // ---- los peces de la poza: dan vueltas, y se apartan de unas piernas. Dormidos hasta peces.ver(true), porque la pesca (pesca.js) pone los suyos ----
 const NP=6,gP=new T.BufferGeometry();gP.setAttribute('position',new T.Float32BufferAttribute([0,0,.15,.030,.012,.05,0,.040,.03,-.030,.012,.05,0,-.030,.04,.016,0,-.08,0,.018,-.08,-.016,0,-.08,0,-.014,-.08,0,.045,-.17,0,-.040,-.17],3));gP.setIndex([0,1,2,0,2,3,0,4,1,0,3,4,1,5,6,1,6,2,2,6,7,2,7,3,3,7,8,3,8,4,4,8,5,4,5,1,6,9,10,6,10,8]);gP.computeVertexNormals();const pe=new T.InstancedMesh(gP,pinta({},'varying vec3 w,nn;varying float k;void main(){vec3 p=position;k=p.y;p.x+=sin(t*9.+float(gl_InstanceID)*2.-p.z*18.)*.030*smoothstep(.10,-.17,p.z);vec4 q=instanceMatrix*vec4(p,1.);w=q.xyz;nn=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}','varying vec3 w,nn;varying float k;void main(){vec3 N=normalize(nn);vec3 c=mix(vec3(.55,.56,.50),vec3(.075,.095,.085),smoothstep(-.012,.022,k));gl_FragColor=vec4(c*(cCie*(.6+.4*N.y)+cSol*nube(w.xz)*max(dot(N,L),0.)),1.);',{side:2}),NP);pe.frustumCulled=false;pe.renderOrder=1;e.add(pe);const mP=new T.Matrix4(),qP=new T.Quaternion(),eP=new T.Euler(),peces=Array.from({length:NP},(_,i)=>({x:0,y:0,z:0,hay:false,hx:0,hz:0,g:0,i}));
 peces.ver=si=>peces.forEach(p=>p.hay=si);const nada_=(dt,t,f)=>{if(!(pe.visible=peces.some(p=>p.hay)))return;for(const p of peces){const i=p.i,a=t*(.17+.05*(i%3))*(i%2?1:-1)+i*1.7+.6*sin(t*.31+i),R=C.r*(.26+.30*((i*.618)%1)+.09*sin(t*.43+i*2)),X=C.x+cos(a)*R,Z=C.z+sin(a)*R*.85;const u=X+p.hx-f.x,v=Z+p.hz-f.z,d=hypot(u,v)||1,k=ss(1.15,.25,d)*.95,s=1-Math.exp(-dt*(k>.05?7:1.1));p.hx+=(u/d*k-p.hx)*s;p.hz+=(v/d*k-p.hz)*s;let x=X+p.hx,z=Z+p.hz;const q=hypot(x-C.x,(z-C.z)*1.15)/(C.r*.72);if(q>1){x=C.x+(x-C.x)/q;z=C.z+(z-C.z)/q}const dx=x-p.x,dz=z-p.z;if(dx*dx+dz*dz>1e-7){let g=atan2(dx,dz)-p.g;g=atan2(sin(g),cos(g));p.g+=g*(1-Math.exp(-dt*6))}p.x=x;p.z=z;p.y=max(alt(x,z)+.05,C.y-.24-.10*((i*.37)%1));pe.setMatrixAt(i,mP.compose(p1_.set(x,p.hay?p.y:-9,z),qP.setFromEuler(eP.set(0,p.g,0)),s1_.setScalar(1.05+.45*((i*.77)%1))))}pe.instanceMatrix.needsUpdate=true},p1_=new V(),s1_=new V();
 // ---- huellas y surcos de arrastre en la arena: se aprietan y el sol los dibuja; el agua va borrando los surcos ----
 const NT=140,NC=300,NS=48,NH=NT+NC+NS,gH=new T.PlaneGeometry(1,1).rotateX(-PI/2),aH=new T.InstancedBufferAttribute(new Float32Array(NH*4),4);gH.setAttribute('aH',aH);const lz=LU.cSol[1]/2.5;
 const hu=new T.InstancedMesh(gH,sueltos({...W,lz:{value:lz}},new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,vertexShader:'attribute vec4 aH;varying vec2 u;varying vec4 h;varying vec2 l;varying float ds;uniform vec3 L;void main(){u=position.xz;h=aH;vec4 q=instanceMatrix*vec4(position,1.);vec3 X=normalize(instanceMatrix[0].xyz),Z=normalize(instanceMatrix[2].xyz);l=vec2(dot(L,X),dot(L,Z));u*=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));ds=distance(q.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*q;}',
  // u en metros; la punta del pie mira a +z. h: x hondura, y tipo (0 der., 1 izq., 2 arrastrado, 3 surco de cuerpo), z azar
  fragmentShader:`varying vec2 u;varying vec4 h;varying vec2 l;varying float ds;uniform float lz;float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
 float ho(vec2 p){p.x*=h.y==1.?-1.:1.;p.x+=.012*sin(p.y*23.+h.z*20.);float k;if(h.y>2.5){float a=clamp(p.y,-.26,.26);float w=.18+.035*sin(p.y*11.+h.z*24.);k=length((p-vec2(.025*sin(p.y*7.+h.z*13.),a))/vec2(w,.16));return -smoothstep(1.18,.28,k)+.32*smoothstep(1.75,1.22,k)*smoothstep(.92,1.28,k);}else if(h.y>1.5){float a=clamp(p.y,-.30,.20);k=length((p-vec2(.02*sin(p.y*9.+h.z*9.),a))/vec2(.055+.02*sin(p.y*17.+h.z*30.),.075));k=min(k,el(p,vec2(0.,.24),vec2(.075,.075)));}else k=min(min(el(p,vec2(-.002,-.088),vec2(.040,.048)),el(p,vec2(.010,.062),vec2(.052,.068))),el(p,vec2(.012,-.02),vec2(.034,.075)));return -smoothstep(1.20,.35,k)+.22*smoothstep(1.9,1.3,k)*smoothstep(1.0,1.35,k);}
 void main(){if(h.x<.01)discard;float e=.009,a=ho(u);vec2 g=vec2(ho(u+vec2(e,0.))-a,ho(u+vec2(0.,e))-a)/e*.0085*h.x;float s=clamp(-dot(g,l)*lz,-.28,.22);float f=smoothstep(30.,14.,ds);gl_FragColor=vec4(vec3(.5)+(vec3(s)*vec3(.48,.45,.42)+min(a,0.)*h.x*vec3(.095,.105,.110))*f,1.);}`})),NH);
 hu.frustumCulled=false;hu.renderOrder=2;hu.instanceMatrix.setUsage(T.DynamicDrawUsage);aH.setUsage(T.DynamicDrawUsage);e.add(hu);const m4=new T.Matrix4(),q4=new T.Quaternion(),q5=new T.Quaternion(),e1=new V(0,1,0),n1=new V(),p1=new V(),s1=new V();
 const pon=(i,x,z,g,tipo,ho,el=1)=>{const d=.16,y=alt(x,z);n1.set((alt(x-d,z)-alt(x+d,z))/(2*d),1,(alt(x,z-d)-alt(x,z+d))/(2*d)).normalize();q4.setFromUnitVectors(e1,n1).multiply(q5.setFromAxisAngle(e1,g));hu.setMatrixAt(i,m4.compose(p1.set(x,y+.008,z),q4,s1.set(.34*el,1,(tipo===2?.92:.42)*el)));aH.setXYZW(i,ho,tipo,(i*.618)%1,0);hu.instanceMatrix.needsUpdate=aH.needsUpdate=true};
 let iT=0,iS=0;const ul=[[9e9,0],[9e9,0]],SUR=Array.from({length:NS},()=>({x:0,z:0,ho:0}));const seca=(x,z)=>ss(.02,.30,alt(x,z));
 /** surco de arrastre en la arena (lo borra el agua al pasar) */
 const surco=(x,z,g,ancho=.42,largo=.78,ho=1.1)=>{const y=alt(x,z);if(y<-.12||y>1.4)return;const idx=NT+NC+(iS++%NS),d=.16;n1.set((alt(x-d,z)-alt(x+d,z))/(2*d),1,(alt(x,z-d)-alt(x,z+d))/(2*d)).normalize();q4.setFromUnitVectors(e1,n1).multiply(q5.setFromAxisAngle(e1,g));hu.setMatrixAt(idx,m4.compose(p1.set(x,y+.009,z),q4,s1.set(ancho/.38,1,largo/.62)));const h0=ho*(.65+.35*seca(x,z));aH.setXYZW(idx,h0,3,(idx*.618)%1,0);SUR[idx-NT-NC]={x,z,ho:h0};hu.instanceMatrix.needsUpdate=aH.needsUpdate=true};
 /** una pisada tuya: x, z, rumbo, ¿izquierdo? (tal como la da caminante({huella})) */
 const pisa=(x,z,g,izq,ho=1)=>{if(alt(x,z)<.02||CALA.eje(x,z)<1&&z<-32||ul.some(q=>hypot(q[0]-x,q[1]-z)<.2))return;/* empujando contra algo no se amontonan */ul.shift();ul.push([x,z]);pon(iT,x,z,g,izq?1:0,ho*(.55+.45*seca(x,z)));iT=(iT+1)%NT};
 /** el rastro de quien cojea desde la llegada i hasta la rampa (sin i, se borra). Devuelve los puntos del rastro */
 const rastro=i=>{for(let k=NT;k<NT+NC;k++)aH.setX(k,0);aH.needsUpdate=true;if(i==null)return[];const[ax,az_]=CALA.llegadas[i%CALA.llegadas.length],L=[];const fin=[[-2.5,-21.5],[-6.8,-30],[-10.3,-38]],q=[[ax+.75*(ax>12?-1:1),az_-.25],...(ax>12?[[23.5,-13],[17.5,-19.8],[6,-20.5]]:[]),...fin];for(let k=0;k<q.length-1;k++){const[a,b]=q[k],[c,d]=q[k+1],n=Math.ceil(hypot(c-a,d-b)/.31);for(let j=0;j<n;j++)L.push([lp(a,c,j/n)+sin((k*9+j)*.21)*.22,lp(b,d,j/n)])}
  for(let v=0;v<14;v++){for(const p of L)for(const[x,z,R]of CIR){const d=hypot(p[0]-x,p[1]-z),m=R+.55;if(d<m&&d>.01){p[0]=x+(p[0]-x)/d*m;p[1]=z+(p[1]-z)/d*m}}for(let k=1;k<L.length-1;k++){L[k][0]=L[k][0]*.5+(L[k-1][0]+L[k+1][0])*.25;L[k][1]=L[k][1]*.5+(L[k-1][1]+L[k+1][1])*.25}}
  let k=NT;for(let j=1;j<L.length-1&&k<NT+NC;j++){const g=atan2(L[j+1][0]-L[j-1][0],L[j+1][1]-L[j-1][1]),iz=j%2,l=iz?.13:-.11,x=L[j][0]+cos(g)*l,z=L[j][1]-sin(g)*l;if(alt(x,z)<.1)continue;pon(k++,x,z,g+(iz?.30:-.10),iz?2:0,iz?.75:1.35,1.12)}return L};
 cede.n('orilla y poza');await cede();
 // ---- los restos del barco, el poste y la balsa ----
 const R=restos({...M,azar:(s=>()=>(s=(s*16807)%2147483647)/2147483647)(SEMI),az,proyecta,fijo,geo});
 cede.n('restos');await cede();
 // ---- la sombra fija: una foto desde el sol de todo lo que no se mueve ----
 const rt=new T.WebGLRenderTarget(1024,512,{depthBuffer:true}),dt=rt.depthTexture=new T.DepthTexture(1024,512,T.UnsignedIntType);dt.compareFunction=T.LessEqualCompare;dt.magFilter=dt.minFilter=T.LinearFilter;const el=Math.asin(SOL.y),cs=new T.OrthographicCamera(-56,56,34*sin(el)+10*cos(el),-34*sin(el)-1.5,1,260),cen=new V(0,1,-12),ses=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);cs.layers.set(3);cs.position.copy(cen).addScaledVector(SOL,120);cs.lookAt(cen);cs.updateMatrixWorld();cs.updateProjectionMatrix();const nada=W.tSF.value;
 // con un dibujante corto para todos (y otro igual para lo que va repetido), no con el de cada cosa: solo hace falta la hondura
 // (las telas cuelgan y ondean por fórmula: llevan su vértice de verdad y un color de mentira)
 const liso=new T.MeshBasicMaterial({side:2,colorWrite:false,fog:false,toneMapped:false}),tela=o=>/\bcae\(/.test(o.material?.vertexShader||''),mt=proyecta.find(tela)?.material,lisoT=mt&&new T.ShaderMaterial({side:2,colorWrite:false,uniforms:mt.uniforms,vertexShader:mt.vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
 const foto=async cede=>{if(!cede.no){const a=r.getRenderTarget(),L=[[proyecta.find(o=>!o.isInstancedMesh&&!tela(o)),liso],[proyecta.find(o=>o.isInstancedMesh),liso],[proyecta.find(tela),lisoT]].filter(q=>q[0]);r.setRenderTarget(rt);for(const[o,m]of L)r.compile({traverse:f=>f(Object.create(o,{material:{value:m}})),traverseVisible(){}},cs,e);r.setRenderTarget(a);await cede.a(new Promise(k=>{const f=()=>L.every(([,m])=>[...r.properties.get(m).programs.values()].every(p=>p.isReady()))?k():setTimeout(f,20);f()}));/* y la foto, de tres en tres cosas: la hondura se va sumando y nadie nota un parón */for(let i=0;i<proyecta.length;i+=3){tanda(proyecta.slice(i,i+3),!i);if(cede.ya())await cede()}for(const o of proyecta)o.layers.enable(3);revela();return}sombra()};
 const tanda=(L,limpia)=>{const a=r.getRenderTarget(),au=r.shadowMap.autoUpdate;W.tSF.value=nada;r.shadowMap.autoUpdate=false;r.setRenderTarget(rt);if(limpia)r.clear();r.autoClear=false;for(const[k,m,Q]of[[3,liso,L.filter(o=>!tela(o))],[4,lisoT,L.filter(tela)]]){if(!Q.length)continue;for(const o of Q)o.layers.enable(k);cs.layers.set(k);e.overrideMaterial=m;r.render(e,cs);for(const o of Q)o.layers.disable(k)}cs.layers.set(3);e.overrideMaterial=null;r.autoClear=true;r.setRenderTarget(a);r.shadowMap.autoUpdate=au},
  revela=()=>{W.mSF.value.copy(ses).multiply(cs.projectionMatrix).multiply(cs.matrixWorldInverse);W.tSF.value=dt};
 const sombra=()=>{for(const o of proyecta)o.layers.enable(3);W.tSF.value=nada;const a=r.getRenderTarget(),au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(rt);r.clear();const TL=[];e.traverse(o=>{if(o.layers.isEnabled(3)&&tela(o))TL.push(o)});for(const o of TL)o.layers.disable(3);e.overrideMaterial=liso;r.render(e,cs);if(TL.length){for(const o of TL)o.layers.enable(4);cs.layers.set(4);e.overrideMaterial=lisoT;r.autoClear=false;r.render(e,cs);r.autoClear=true;cs.layers.set(3);for(const o of TL){o.layers.disable(4);o.layers.enable(3)}}e.overrideMaterial=null;r.setRenderTarget(a);r.shadowMap.autoUpdate=au;revela()};
 // la balsa varada también echa sombra: se rehace la foto solo cuando cambia de sitio, crece o se va; además el agua va borrando los surcos de arrastre
 const paso=(dt,t,f)=>{let ya=false;for(const g of R.balsas){let q='';if(g.parent){g.updateMatrixWorld(true);if(g.varada>0)q=[g.position.x.toFixed(1),g.position.z.toFixed(1),g.rotation.y.toFixed(1),g.va].join()}if(q!==(g.fo||'')){g.fo=q;ya=true;for(const m of[g.userData.casco,g.userData.vela])q?m.layers.enable(3):m.layers.disable(3)}}if(ya)sombra();
  if(dt>0){let borra=false;for(let k=0;k<NS;k++){const q=SUR[k];if(q.ho<=.005)continue;const h=agua(q.x,q.z,t)-alt(q.x,q.z);if(h>.006){q.ho=max(0,q.ho-dt*(.24+1.35*min(.35,h)));aH.setX(NT+NC+k,q.ho);borra=true}}if(borra)aH.needsUpdate=true}
  nada_(dt,t,f)};
 await cede();await garganta(M,geo,fijo,az,cede);cede.n('garganta');await cede();conchas(M,e);
 // ¿tapa el sol un pilar? Se deshace por el canto, para que asome
 const te=SOL.y/hypot(SOL.x,SOL.z),px=SOL.x/hypot(SOL.x,SOL.z),pz=SOL.z/hypot(SOL.x,SOL.z),pilDe=(x,y,z)=>{let k=1;for(const[a,b,R,H]of PILARES){const u=a-x,v=b-z,s=u*px+v*pz;if(s<0)continue;const h=(y+s*te)/H;if(h>1.02)continue;const q=Math.abs(u*pz-v*px)/(R*(1.12-.36*max(h,0)));k*=ss(.72,1.12,q)}return k};
 return{proyecta,sombra,foto,R,paso,solDe:R.solDe,pilDe,CALA:{...['llegadas','salida','charca','cuenco','botadura','poste','proa','restos','vistas'].reduce((o,k)=>(o[k]=CALA[k],o),{}),pisa,surco,aguaContacto:{uCapA,uCapB,uEst},huellas:rastro,peces,
  /** metros hasta el agua (negativo, dentro); altura del agua; hondura */
  orilla:(x,z,t=U.t.value)=>orilla(x,z,t),agua:(x,z,t=U.t.value)=>agua(x,z,t),honda:(x,z,t=U.t.value)=>{if(hypot(x-C.x,z-C.z)<C.r*1.2&&alt(x,z)<C.y)return C.y-alt(x,z);return max(0,agua(x,z,t)-alt(x,z))},
  muescas:R.muescas,sombra/* [obra] rehace la foto de las sombras quietas */,baraja:s=>{const k=R.baraja(s);sombra();return k},pieza:R.pieza,balsa:R.balsa}}}

// ---- las paredes de la garganta: bancos de arenisca, unos salen y otros se meten, partidos en bloques. Van delante del terreno, que ahí se hunde (cala.js, muro) ----
async function garganta(M,geo,fijo,az,cede){const{mSue,mRoca,roco,calidad,e,LU}=M,h=CALA.isla,ca=(i,k)=>{const s=sin(i*127.1+k*311.7)*43758.5453;return s-floor(s)};
 // estaciones por el camino
 const E=[],pa=calidad<.6?.55:.38;{let ac=0;for(let i=0;i<CUR.length-1;i++){const[a,b]=CUR[i],[c,d]=CUR[i+1],l=hypot(c-a,d-b);while(ac<l){const k=ac/l,z=lp(b,d,k);if(z<MURO[0]&&z>MURO[1])E.push([lp(a,c,k),z,(c-a)/l,(d-b)/l]);ac+=pa}ac-=l}}
 const B=[2];for(let k=0;B.at(-1)<44;k++)B.push(B.at(-1)+(ca(k,3)<.3?.42+.3*ca(k,1):.95+.95*ca(k,1)));
 for(const sd of[1,-1]){const S=[];for(const[x,z,tx,tz]of E){if(cede.ya())await cede();const nx=-tz*sd,nz=tx*sd,H=[];for(let w=0;w<13;w+=.1)H.push(h(x+nx*w,z+nz*w));const y0=H[12];let b=12;while(b<100&&H[b]<y0+.30)b++;let t=b+4;while(t<118&&H[t+4]-H[t]>.30)t++;S.push({x,z,nx,nz,H,y0,b:b*.1,t:t*.1})}
  // se alisa a lo largo, que no tiemble
  for(let v=0;v<3;v++){const c=S.map(s=>[s.b,s.t]);S.forEach((s,i)=>{const a=c[max(0,i-1)],d=c[min(S.length-1,i+1)];s.b=(a[0]+2*c[i][0]+d[0])/4;s.t=(a[1]+2*c[i][1]+d[1])/4})}
  const P=[],I=[],n6=6,nk=B.length-1;for(let i=0;i<S.length;i++){const s=S[i];if(cede.ya())await cede();const hw=w=>{const a=min(128,w*10),j=floor(a);return lp(s.H[j],s.H[min(129,j+1)],a-j)},yT=hw(s.t),inv=y=>{let w=s.b;while(w<s.t&&hw(w)<y)w+=.05;return w},fi=ss(0,6,i)*ss(0,8,S.length-1-i),mx=s.x+s.nx*(s.b+1.5),mz=s.z+s.nz*(s.b+1.5),of=.045*mx-.03*mz+(fb(mx*.07+5,mz*.07,2)-.37)*2.4,lb=[s.t+1.1,hw(min(12.8,s.t+1.1))+.02],ba=[s.b-.05,s.y0-2];
   const cara=k=>{const a=B[k]-of,b=B[k+1]-of,m=lp(a,b,.62);if(b<=s.y0-1.8)return null;const bw=1.1+1.9*ca(k,7),j=floor((i*pa+9*ca(k,5))/bw),d=(ca(k,9)-.45)*.42+(ca(j,k)-.5)*.40+(fb(i*pa*.7+k*3,k*1.7,2)-.37)*.35;const w=max(s.b-.12+.10*ca(j,k),lp(inv(max(m,s.y0+.1)),inv(max(m,s.y0+.1))+d,fi));return a<s.y0+.75?min(w,s.b+.10*ca(j,k)):w};
   for(let k=0;k<nk;k++){const a=B[k]-of,b=B[k+1]-of,c=cara(k);let F;if(c==null)F=Array(6).fill(ba);else if(a>=yT)F=Array(6).fill(lb);else{const y1=max(a,s.y0-2),y2=min(b,yT),d=y2-y1,s2=b>=yT?lb:[cara(k+1)??c,b];const v=min(.13,d*.3),su=.05+.10*ca(k,11);F=[[c+su*.4,y1],[c-.02,y1+d*.38],[c,y2-v],[c+v*.8,y2],[c+v*.8,y2],s2]}
    for(const[w,y]of F)P.push(s.x+s.nx*w,y,s.z+s.nz*w)}}
  const fila=nk*n6,co=[0],tr=24;for(let i=0;i<S.length-1;i++){if(i&&i%tr===0)co.push(I.length);for(let k=0;k<nk;k++)for(const j of[0,1,2,4]){const a=i*fila+k*n6+j,b=a+1,c=a+fila,d=c+1,L=(p,q)=>hypot(P[p*3]-P[q*3],P[p*3+1]-P[q*3+1],P[p*3+2]-P[q*3+2]);if(L(a,b)<.004&&L(c,d)<.004)continue;sd>0?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}}
  if(cede.ya())await cede();
  // a trozos, para no dibujar los que quedan a la espalda
  co.push(I.length);const G=geo(P,I);for(let q=0;q<co.length-1;q++){const g=new T.BufferGeometry();for(const k of['position','normal'])g.setAttribute(k,G.attributes[k]);g.setIndex(I.slice(co[q],co[q+1]));const s=S[min(S.length-1,q*tr+tr/2|0)];g.boundingSphere=new T.Sphere(new V(s.x+s.nx*4,s.y0+4,s.z+s.nz*4),tr*pa/2+7);fijo(g,mSue).frustumCulled=true}}
 // piedras caídas al pie. Pequeñas: no estorban el paso
 const L=[];for(let i=0,s=0;i<90&&L.length<(calidad<.6?13:20);i++){s=(floor(ca(i,1)*E.length*.92))|0;const[x,z,tx,tz]=E[s],sd=ca(i,2)<.5?1:-1,R=.16+.46*ca(i,3)**1.6;let w=boca(x,z)-.05+.2*ca(i,4);for(let v=0;v<3;v++)w+=(boca(x-tz*sd*w,z+tx*sd*w)-.02-w)*.6;const X=x-tz*sd*w,Z=z+tx*sd*w;if(z>-37||h(X,Z)-h(X+tz*sd*.8,Z-tx*sd*.8)>.7||L.some(q=>hypot(q[0]-X,q[2]-Z)<.9))continue;L.push([X,min(h(X,Z),h(X+tz*sd*.8,Z-tx*sd*.8)+.05)+R*.18,Z,R]);L.push([X+tx*R*1.3,h(X+tz*sd*.8,Z-tx*sd*.8)+R*.08,Z+tz*R*1.3,R*.42])}
 // y cuatro que calzan el cuenco
 {const[cx,cz]=CALA.cuenco;for(const[a,q,R]of[[2.6,1.62,.34],[.35,1.68,.42],[3.6,1.5,.5],[-.45,1.55,.46],[1.05,1.75,.16]]){const X=cx+cos(a)*q*1.08,Z=cz+sin(a)*q*.92;L.push([X,h(X,Z)+R*.16,Z,R])}}
 const o=new T.InstancedMesh(roco.geometry,mRoca(true),L.length),m=new T.Matrix4();L.forEach(([x,y,z,R],i)=>o.setMatrixAt(i,m.compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(ca(i,5)*.5-.25,ca(i,6)*6.28,ca(i,7)*.5-.25)),new V(R*(.9+.5*ca(i,8)),R*(.75+.4*ca(i,9)),R))));o.frustumCulled=false;o.userData.toca='piedra';e.add(o)}
// ---- conchas y chinas: unas pocas delante de cada llegada, que es donde se abren los ojos, y otras en la raya de las algas ----
function conchas(M,e){const{pinta,alt,calidad}=M;let s=77;const r=(a,b)=>a+(b-a)*((s=(s*16807)%2147483647)/2147483647),P=[],K=[],I=[],na=10,nr=4;for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const q=j/nr,a=(i/na*2-1)*1.22,R=(.10+.90*q)*(1-.10*Math.abs(i/na*2-1)**3),c=cos(a*13);P.push(sin(a)*R,.34*Math.sqrt(max(0,1-q*q*.96))*(1-.35*Math.abs(i/na*2-1)**2)+.035*c*q,cos(a)*R-.45);K.push(q,c)}for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+na+1;I.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('aK',new T.Float32BufferAttribute(K,2));g.setIndex(I);g.computeVertexNormals();const L=[];
 for(const[x,z,g]of CALA.llegadas)for(const[d,l,R]of[[.60,-.24,.034],[.78,.26,.046],[1.02,-.05,.030],[1.30,-.46,.052],[1.65,.5,.042],[2.2,.08,.05]]){const D=d+r(-.05,.05),l2=l+r(-.05,.05);L.push([x+sin(g)*D-cos(g)*l2,z+cos(g)*D+sin(g)*l2,R])}
 for(let i=0;i<34*calidad;i++){const p=CALA.linea(r(-32,34),r(7.2,10.8));L.push([...p,r(.03,.055)])}
 const o=new T.InstancedMesh(g,pinta({},'attribute vec2 aK;varying vec3 w,nn;varying vec3 k;void main(){vec4 q=instanceMatrix*vec4(position,1.);w=q.xyz;nn=mat3(instanceMatrix)*normal;k=vec3(aK,fract(float(gl_InstanceID)*.618));gl_Position=projectionMatrix*viewMatrix*q;}','varying vec3 w,nn,k;void main(){vec3 N=normalize(nn);if(!gl_FrontFacing)N=-N;vec3 c=mix(vec3(.93,.80,.66),k.z<.4?vec3(.72,.33,.24):vec3(.58,.42,.33),smoothstep(.2,.9,.5+.5*sin(k.x*21.+k.z*9.))*.55+.25*k.z);c*=.72+.28*smoothstep(-.7,.4,k.y);float so=solEn(w.xz,.02);vec3 o=c*(cCie*(.55+.45*N.y)+cReb*(1.-N.y)+cSol*so*max(dot(N,L),0.)*1.15);gl_FragColor=vec4(aire(o,w),1.);',{side:2}),L.length),m=new T.Matrix4(),up=new V(0,1,0);L.forEach(([x,z,R],i)=>{const d=.1,n=new V((alt(x-d,z)-alt(x+d,z))/(2*d),1,(alt(x,z-d)-alt(x,z+d))/(2*d)).normalize();o.setMatrixAt(i,m.compose(new V(x,alt(x,z)-R*.05,z),new T.Quaternion().setFromUnitVectors(up,n).multiply(new T.Quaternion().setFromEuler(new T.Euler(r(-.25,.25),r(0,6.28),r(-.25,.25),'YXZ'))),new V(R,R*(i%3?1:.8),R)))});o.frustumCulled=false;e.add(o)}
