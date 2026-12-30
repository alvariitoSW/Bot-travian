// Copia de piezas/v2/piedra.js (hilo de las islas) para lo que se trepa: el sol va calculado por vértice y el soldado da sombra en la pared.
// El color de las ruinas y las estatuas: un solo material. Usa la luz, el aire, la roca (roc_n) y el ruido de loma.js.
export const PIEDRA_V='attribute vec4 aU;attribute float aLuz;varying vec3 w,nn;varying vec4 k;varying float vLuz;void main(){vec4 q=modelMatrix*vec4(position,1.);w=aU.z>6.5||aU.w>1.005?q.xyz:position;vLuz=aLuz;nn=normalize(mat3(modelMatrix)*normal);k=aU;gl_Position=projectionMatrix*viewMatrix*q;}';
export const PIEDRA_F=fuego=>`varying vec3 w,nn;varying vec4 k;varying float vLuz;uniform sampler2D tRo;
// ladrillos o piedras en hiladas: x = junta (0 dentro, 1 junta), y z = hacia dónde cae el canto, w = número de pieza
vec4 hilada(vec2 q,vec2 t,float des,float ju){float f=floor(q.y/t.y),a=fract(sin(f*17.3)*43.7);q.x+=a*des*t.x;float c=floor(q.x/t.x);vec2 r=vec2(fract(q.x/t.x)*t.x,fract(q.y/t.y)*t.y),d=min(r,t-r);float m=min(d.x,d.y);vec2 g=d.x<d.y?vec2(r.x<t.x*.5?-1.:1.,0.):vec2(0.,r.y<t.y*.5?-1.:1.);return vec4(smoothstep(ju,ju*.25,m),g*smoothstep(ju*2.2,ju*.6,m),fract(sin(c*91.7+f*47.3)*437.5));}
void main(){vec3 N=normalize(nn);if(!gl_FrontFacing)N=-N;vec3 N0=N;float ds=distance(w,cameraPosition),ce=smoothstep(60.,14.,ds),mu=smoothstep(26.,7.,ds);vec3 ta=dFdx(w)*dFdx(k.x)+dFdy(w)*dFdy(k.x);ta/=length(ta)+1e-7;vec3 bi=vec3(0.,1.,0.);vec2 q=vec2(k.x,k.y);if(k.z<.5&&N0.y>.22)q+=vec2(0.,dot(w.xz,vec2(-ta.z,ta.x)))*smoothstep(.22,.5,N0.y);if(k.z>.5&&k.z<4.5){ta=normalize(cross(bi,N0)+vec3(1e-4,0.,0.));}
 float n=texture2D(tL,q*.21+w.xz*.05).r,n2=texture2D(tL,q*.9+.3).g,n3=texture2D(tL,q*vec2(1.5,.75)+.6).r,n4=texture2D(tL,q*3.7+.1).r;vec3 e=pow(abs(N0),vec3(4.));e/=dot(e,vec3(1.));
 vec3 a=texture2D(tRo,vec2(w.z,-w.y)*.62).rgb*e.x+texture2D(tRo,w.xz*.62+.3).rgb*e.y+texture2D(tRo,vec2(w.x,-w.y)*.62+.6).rgb*e.z;vec2 gr=a.xy*2.-1.;vec3 c;float mate=1.;
 if(k.z<.5){ // el muro: zócalo de piedra, adobe encima y, donde aguanta, cal
  float lomo=smoothstep(.22,.60,N0.y),zo=smoothstep(-.05,.05,k.y-.52-(n-.5)*.5);
  vec4 p=hilada(q+vec2(0.,(n2-.5)*.05),vec2(.31,.155),1.,.022),b=hilada(q+vec2(0.,(n2-.5)*.012),vec2(.285,.078),1.,.0085);
  vec3 cp=mix(vec3(.33,.245,.19),vec3(.60,.47,.36),p.w*.75+n4*.25)*(.30+1.35*a.z);cp=mix(cp,vec3(.17,.12,.085),p.x*.85*ce);
  float co=smoothstep(.42,.62,n*.6+n3*.4+k.y*.02);vec3 cb=mix(vec3(.44,.275,.165),vec3(.66,.46,.30),b.w*.55*ce+n2*.45)*(.72+.5*n4);cb=mix(cb,vec3(.23,.145,.09),b.x*.62*(1.-co*.8)*mu);
  vec3 ba=mix(vec3(.50,.335,.215),vec3(.68,.50,.345),n3)*(.80+.34*n4);cb=mix(cb,ba,co*.8)*mix(1.,.50+1.02*a.z,ce);{float pj=smoothstep(.60,.70,texture2D(tL,q*vec2(3.1,11.)+n2).g)*mu;cb=mix(cb,vec3(.74,.60,.38),pj*.30);}
  c=mix(cp,cb,zo);vec2 g=mix(p.yz*.75*ce+gr*.55*ce,b.yz*.50*(1.-co)*mu+gr*.50*ce,zo);
  float ca=smoothstep(.585,.615,texture2D(tL,q*.13+.71).g+.10*(n2-.5))*zo*(1.-lomo);c=mix(c,vec3(.80,.70,.57)*(.80+.24*n3)*(.86+.2*n4),ca*.88);g=mix(g,vec2(0.),ca*.8);
  // chorretones, y polvo claro en el lomo
  c*=mix(1.,.66+.50*smoothstep(.30,.62,texture2D(tL,vec2(q.x*.9,q.y*.16)).g),.34*(1.-lomo));c=mix(c,vec3(.70,.54,.385)*(.72+.45*n2)*(.55+.8*a.z),lomo*.85);
  N=normalize(N+(ta*g.x+bi*g.y)*(1.-lomo)-lomo*vec3(gr.x,0.,gr.y)*.5*ce);
 }else if(k.z<1.5){ // piedra de estatua: gris cálido, lavada por arriba, con liquen
  c=mix(vec3(.30,.275,.245),vec3(.52,.475,.41),smoothstep(.30,.68,n*.45+n2*.55))*(.62+.62*a.z);float ch=smoothstep(.40,.64,texture2D(tL,vec2(q.x*2.3,q.y*.35)).g);c*=(.74+.26*ch)*vec3(.90,.88,.84);
  float up=smoothstep(.15,.8,N0.y);c=mix(c,vec3(.60,.55,.47)*(.75+.4*a.z),up*.40);float li=smoothstep(.56,.68,texture2D(tL,vec2(k.x*.55,k.y*.8+w.z*.2)).g+(n4-.5)*.22);c=mix(c,mix(vec3(.43,.315,.165),vec3(.47,.485,.42),smoothstep(.40,.56,n))*(.7+.45*n4),li*.42*smoothstep(-.3,.5,N0.y));
  c=mix(c,vec3(.135,.150,.055)*(.6+n4),smoothstep(.42,.05,k.y+(n2-.5)*.35)*.6);N=normalize(N-(vec3(gr.x,0.,gr.y)*e.y+vec3(0.,-gr.y,gr.x)*e.x+vec3(gr.x,-gr.y,0.)*e.z)*.16*ce);
 }else if(k.z<2.5){ // barro cocido, con dos bandas negras
  c=mix(vec3(.40,.165,.085),vec3(.60,.30,.165),n2)*(.75+.45*n4);float ba=smoothstep(.02,.012,abs(k.y-.72))+smoothstep(.034,.026,abs(k.y-.60));c=mix(c,vec3(.075,.05,.04),clamp(ba,0.,1.)*.8*step(.44,n4+n2*.2));c=mix(c,vec3(.62,.47,.33),smoothstep(.4,.9,N0.y)*.35);N=normalize(N+ta*(n4-.5)*.3);
 }else if(k.z<3.5){c=mix(vec3(.15,.12,.098),vec3(.36,.31,.26),texture2D(tL,vec2(k.x*.35,k.y*4.3)).r)*(.7+.5*n4);N=normalize(N+bi*(texture2D(tL,vec2(k.x*.35,k.y*4.3)).w)*.4);}
 else if(k.z<4.5){c=mix(vec3(.40,.26,.165),vec3(.66,.48,.34),n*.5+n4*.5)*(.40+1.15*a.z);N=normalize(N+(ta*gr.x+bi*gr.y)*.45*ce);}
 else if(k.z>5.5){ // donde cabe la mano: caliza clara y gastada (7); la floja (6), roja, rajada y sucia
  float fl=step(k.z,6.5);vec3 a_=mix(vec3(.60,.55,.47),vec3(.80,.75,.66),n2*.5+n4*.5)*(.62+.60*a.z),b_=mix(vec3(.36,.17,.10),vec3(.55,.29,.18),n2*.5+n4*.5)*(.50+.85*a.z);float ra=smoothstep(.055,.0,abs(texture2D(tL,vec2(k.x*1.9,k.y*1.3+w.z)).g-.5));b_=mix(b_,vec3(.05,.03,.025),ra*.9);c=mix(a_,b_,fl);N=normalize(N+(ta*gr.x+bi*gr.y)*.35*ce);}
 else{ // sillares: los bloques grandes de los antiguos, desgastados, con hollín en las juntas y chorretones
  float up=smoothstep(.5,.8,N0.y);vec4 p=hilada(q+vec2((n3-.5)*.022,(n2-.5)*.028),vec2(1.12,.52),1.,.017),l=hilada(w.xz+vec2((n2-.5)*.05),vec2(.9,.7),1.,.026);p=mix(p,l,step(.5,up));
  c=mix(vec3(.315,.262,.205),vec3(.50,.43,.345),p.w*.62+n*.38)*(.60+.68*a.z)*(.86+.28*n4);float ro=smoothstep(.60,.70,n2*.55+n3*.45);c=mix(c,vec3(.36,.27,.19)*(.6+.8*a.z),ro*.5);
  c*=mix(1.,.62+.55*smoothstep(.30,.62,texture2D(tL,vec2(q.x*.7,q.y*.10)).g),.55*(1.-up));c=mix(c,vec3(.095,.080,.066),p.x*.78*mix(.35,1.,ce));
  float li=smoothstep(.57,.70,texture2D(tL,vec2(k.x*.22,k.y*.30+w.z*.1)).g+(n4-.5)*.20);c=mix(c,mix(vec3(.40,.31,.17),vec3(.43,.45,.36),n)*(.7+.45*n4),li*.45);c=mix(c,vec3(.66,.57,.44)*(.55+.7*a.z),up*.5);
  vec2 g=p.yz*.85*mix(.3,1.,ce)+gr*.60*ce;N=normalize(N+(ta*g.x+bi*g.y)*(1.-up)-up*vec3(gr.x,0.,gr.y)*.4*ce);}
 // el pie se mancha de tierra
 c=mix(c,vec3(.46,.315,.205)*(.7+.5*n4),smoothstep(.30,.0,k.y+(n2-.5)*.22)*.7);
 float so=nube(w.xz)*vLuz;{vec3 q=(mSh*vec4(w+N0*.03,1.)).xyz;q.z-=.0015;if(q.z<1.&&q.z>0.&&min(q.x,q.y)>0.&&max(q.x,q.y)<1.){float r=.004;so*=1.-.88*(1.-.25*(texture(tSh,q+vec3(r,.4*r,0.))+texture(tSh,q+vec3(-.4*r,r,0.))+texture(tSh,q+vec3(-r,-.4*r,0.))+texture(tSh,q+vec3(.4*r,-r,0.))));}}vec3 o=c*k.w*(cCie*(.52+.48*N.y)+cReb*1.55*(1.-.65*N.y)+cSol*so*max(dot(N,L)*.94+.06,0.)*1.18${fuego?'+lum(w,N)':''});gl_FragColor=vec4(aire(o,w),1.);`;
