// LOS COLORES. Todo lo que decide el aspecto de la isla está aquí y solo aquí: quien ponga el arte de verdad cambia estas funciones (o pasa las suyas: isla({pinta:{suelo,hierba,casa,…}})) y no toca el motor.
// Cada una recibe lo que hay en el punto y devuelve el color de la materia, sin luz: la luz, el aire y las hogueras se ponen después, iguales para todo.
//   w: el punto en el mundo · n: la inclinación (se puede torcer: es «inout») · m = mapa(P) = (altura, hierba −1…1, camino 0…1, sol 0…1), igual que en loma.js · c = (_, arena, piedra, hondura)
//   Hay a mano: tL (losa de ruido que se repite), t (segundos), racha(P) (el viento), ola(P) y frente(P) (la ciudad que se descubre), noc (0 día, 1 noche).
export const GRIS={
suelo:`vec3 pintaSuelo(vec3 w,inout vec3 n,vec4 m,vec4 c){vec2 P=w.xz;float n1=texture2D(tL,P*.31).r,n2=texture2D(tL,P*.05+.3).g,n4=texture2D(tL,P*2.3+.6).r,g=m.g,pa=smoothstep(.62,.78,n.y+(n1-.5)*.12);n=normalize(n+vec3(n1-.5,0.,n4-.5)*.16);
 vec3 o=mix(vec3(.225,.245,.175),vec3(.33,.31,.175),smoothstep(.0,.55,g))*(.80+.4*n2);o=mix(o,vec3(.30,.285,.23),smoothstep(-.12,-.5,g)*.7);
 o=mix(o,vec3(.50,.43,.335)*(.86+.28*n1),max(smoothstep(.35,.65,c.g),smoothstep(2.6,1.9,w.y)));o=mix(o,vec3(.42,.41,.41)*(.62+.7*n4),c.b*.85);o=mix(o,vec3(.45,.35,.255)*(.84+.3*n4),clamp(m.b+(n1-.5)*.25*step(.05,m.b),0.,1.)*step(1.5,w.y));
 vec3 ro=vec3(.36,.325,.30)*(.66+.42*texture2D(tL,vec2(dot(P,vec2(.7))*.021,w.y*.12)).r+.30*texture2D(tL,vec2(dot(P,vec2(.7,-.7))*.09,w.y*.42)).g);o=mix(ro,o,pa);
 /* la racha que destapa la ciudad: una cresta clara, y detrás la hierba tumbada. De lejos no hay briznas: el golpe va pintado aquí */float f=frente(P);o=mix(o,vec3(.66,.62,.46),max(f,0.)*.8*pa)*(1.-.30*max(-f,0.));o=mix(o,vec3(.60,.58,.42),racha(P)*smoothstep(0.,.5,g)*.16*pa);
 return o*mix(.62,1.,smoothstep(.0,.75,w.y+(n2-.5)*.3));}`,
/* v: 0 la raíz, 1 la punta · al: 0 baja, 1 alta · az: el azar de la mata · ra: la racha */
hierba:`vec3 pintaHierba(float v,float al,float az,float ra){vec3 b=mix(mix(vec3(.17,.19,.13),vec3(.40,.42,.29),v),mix(vec3(.13,.13,.085),vec3(.62,.56,.36),v),al);b=mix(b,vec3(.66,.63,.52),ra*smoothstep(.4,1.,v)*.35);return b*(.72+.4*az)*mix(1.,.35+.65*v,al);}`,
/* y: metros sobre el suelo · es: 0 ruina, 1 levantada · te: 1 si es techo */
casa:`vec3 pintaCasa(vec3 w,vec3 n,float y,float es,float te){float q=texture2D(tL,w.xz*.35+w.y*.2).r,p=texture2D(tL,vec2(w.x+w.z,w.y*1.3)*.09).g;vec3 o=mix(vec3(.40,.345,.28),vec3(.56,.48,.375),es)*(.72+.36*q+.22*p);o=mix(o,vec3(.36,.29,.21)*(.75+.5*q),te*step(.6,n.y));return o*mix(.62,1.,smoothstep(-.05,.7,y));}`,
bulto:`vec3 pintaBulto(vec3 w,vec3 n,float y){float q=texture2D(tL,w.xz*.35+w.y*.2).r;return vec3(.47,.44,.415)*(.75+.5*q)*mix(.55,1.,smoothstep(0.,.5,y));}`,
lejos:`vec3 pintaLejos(vec3 w,vec3 n){float a=texture2D(tL,vec2(dot(w.xz,vec2(.7))*.012,w.y*.05)).r;return mix(vec3(.40,.375,.36),vec3(.33,.345,.27),smoothstep(.6,.8,n.y))*(.7+.6*a);}`,
/* el agua: hondura en metros, n su piel, v desde dónde se mira, R el reflejo, es la espuma. Aquí sí va la luz dentro */
agua:`vec3 pintaAgua(vec3 w,vec3 n,vec3 v,float dep,float es){vec3 R=reflect(v,n);R.y=abs(R.y)+.08;R=normalize(R);float F=.02+.98*pow(1.-max(dot(n,-v),.07),5.),d=dot(cCie,vec3(1.1))+dot(cSol,vec3(.12));vec3 a=mix(vec3(.24,.47,.46),vec3(.05,.26,.33),smoothstep(.2,4.,dep));a=mix(a,vec3(.028,.125,.20),smoothstep(3.,13.,dep))*min(d,1.25)*.85;vec3 o=mix(a,cieloB(R),clamp(F*.9,0.,1.));o+=cSol*pow(max(dot(R,L),0.),mix(420.,160.,noc))*mix(1.6,.9,noc);return mix(o,vec3(.9)*min(d,1.1)+fuegos(w,n)*.5,es*.8);}`,
cielo:`vec3 pintaCielo(vec3 d){vec3 c=cieloB(d);vec2 p=d.xz/(max(d.y,0.)+.16)+VI*t*.004;float n=textureLod(tL,p*vec2(.05,.09),0.).r*.62+textureLod(tL,p*vec2(.17,.23)+.3,0.).g*.38,k=smoothstep(.50,.72,n)*smoothstep(.03,.22,d.y);
 if(noc>.02){vec3 q=floor(d*190.);float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);c+=vec3(.8,.9,1.)*step(.9965,h)*fract(h*913.)*noc*smoothstep(.02,.25,d.y)*(1.-k)*smoothstep(.75,.2,length(fract(d*190.)-.5));}
 c=mix(c,mix(hS,hA,.35)*1.05+cSol*.05,k*.62);float s=dot(d,L);c+=mix(cSol*3.2*smoothstep(.9990,.99965,s),vec3(1.5,1.6,1.8)*smoothstep(.99975,.99985,s),noc);return c;}`};
/** la luz común: viento, sol con la sombra de las paredes y la del soldado, cielo, aire y hogueras. mapa: el GLSL de suelo.js */
export const LUZ=(mapa,VI)=>`uniform float t,nie,noc;uniform vec3 L,yo,cSol,cCie,hA,hS,z1,z2;uniform sampler2D tL;uniform highp sampler2DShadow tSh;uniform mat4 mSh;uniform vec4 uF[3];const vec2 VI=vec2(${VI.map(v=>v.toFixed(5)).join()});${mapa}
float racha(vec2 P){vec2 q=vec2(dot(P,VI),dot(P,vec2(-VI.y,VI.x)));return smoothstep(.40,.66,textureLod(tL,vec2(q.x*.0135-t*.095,q.y*.0062),0.).r*.68+textureLod(tL,vec2(q.x*.041-t*.19,q.y*.024+.4),0.).g*.32);}
float frente(vec2 P){float d=kC.z-distance(P,kC.xy);return exp(-pow((d-5.)/5.,2.))-exp(-pow((d-26.)/14.,2.))*step(0.,kC.z);}
/* sol que llega a un punto a h metros del suelo */
float solEn(vec2 P,float h){vec2 s=-normalize(L.xz);float ta=min(h*uS.y/L.y,9.);vec2 Q=P-s*ta;float a=solM(Q);vec2 d=Q-yo.xy;float u=dot(d,s),v=abs(dot(d,vec2(s.y,-s.x)));if(u>-1.5&&u<7.&&v<1.6){vec3 q=(mSh*vec4(P.x,altF(P)+h+.02,P.y,1.)).xyz;q.z-=.0006;if(q.z<1.&&q.z>0.){float r=.0016+.0011*max(u,0.);a*=1.-.8*(1.-.25*(texture(tSh,q+vec3(r,.4*r,0.))+texture(tSh,q+vec3(-.4*r,r,0.))+texture(tSh,q+vec3(-r,-.4*r,0.))+texture(tSh,q+vec3(.4*r,-r,0.))))*smoothstep(7.,5.,u);}}return a;}
vec3 hor(vec3 d){float s=max(dot(normalize(d.xz+1e-5),normalize(L.xz)),0.);return mix(hA,hS,.10+.90*pow(s,3.));}
vec3 cieloB(vec3 d){float h=max(d.y,0.),s=max(dot(d,L),0.);return mix(mix(hor(d),z1,smoothstep(0.,.32,h)),z2,smoothstep(.15,.85,h))+cSol*vec3(.46,.45,.44)*(pow(s,8.)*.14+pow(s,60.)*.3);}
vec3 aire(vec3 c,vec3 w){vec3 d=w-cameraPosition;float l=length(d),y=max(0.,(w.y+cameraPosition.y)*.5);return mix(c,hor(d)*.96,(1.-exp(-nie*(.0005+.0014*exp(-y*.035))*max(0.,l-20.)))*.94);}
vec3 fuegos(vec3 w,vec3 n){vec3 o=vec3(0.);for(int i=0;i<3;i++){if(uF[i].w<=0.)continue;vec3 d=uF[i].xyz-w;float r=dot(d,d);o+=vec3(1.,.40,.11)*uF[i].w*(max(dot(n,d)/sqrt(r+.01),0.)*.8+.2)/(1.+r*.32)*smoothstep(230.,110.,r);}return o;}
vec3 luz(vec3 c,vec3 n,float so,vec3 w){return c*(cCie*(.55+.45*n.y)+(cSol*.13+cCie*.2)*(1.-n.y)*.5+cSol*so*max(dot(n,L)*.94+.06,0.)+fuegos(w,n));}
`;
