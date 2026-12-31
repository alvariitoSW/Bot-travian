// Lo que salta en la lid: barro en terrones y gotas, agua en corona, sangre oscura y poca, chispas cortas y el vaho de la boca. Como en una foto a contraluz: bultos oscuros con el borde encendido.
//   const P=salpica(M);  P.barro(p,d,f)  P.agua(p,f)  P.sangre(p,d,f)  P.chispas(p,d,f)  P.vaho(p,d,f)   y una vez por cuadro P.paso(dt)
//   p, d: Vector3 del mundo (de dónde sale y hacia dónde; d puede ser null: hacia arriba). f: fuerza. Barro: .25 un paso, .6 un tajo que da en el suelo, 1 una carga, 2 un cuerpo que cae. Agua: .3 un pie, 1 un pisotón, 2 un cuerpo.
// Todo sale en dos dibujos: lo macizo (barro, gotas, sangre, chispas), que escribe su profundidad para que la lente lo desenfoque bien, y lo que se transparenta (láminas de agua, vaho). Sin nada en el aire, ninguno.
// La luz es la del sitio: cada punto mira el cielo de verdad (U.tCie) en su reflejo, y el agua, además, a través (la gota enseña el cielo del revés). Ningún color puesto a mano salvo el del barro y el de la sangre.
import * as T from 'three';
import {NIEBLA,PANO} from './texturas.js';
const {sin,cos,PI,abs,exp,hypot,max,min,floor,pow,sqrt,random}=Math,az=(a,b)=>a+random()*(b-a),pot=(a,b,k)=>min(b,a*pow(1-random()*.985,-1/k)); // muchas chicas y alguna grande
const NM=560,NT=340,LADO=512,C=128,OBT=.0045; // cuántas caben; lado del pliego y de cada estampa; lo que tarda en cerrarse el obturador (de ahí la estela)
// ---------- el pliego: 16 estampas pintadas con fórmulas. Rojo, el grueso; verde, la distancia al borde (.5 = el borde) ----------
function pliego(){
 const D=new Uint8Array(LADO*LADO*2);let s=7;const r=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},
  h=(x,y,k)=>{let n=(x*374761393+y*668265263+k*69069)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296},
  ru=(x,y,k)=>{const a=floor(x),b=floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h(a,b,k)*(1-u)+h(a+1,b,k)*u)*(1-v)+(h(a,b+1,k)*(1-u)+h(a+1,b+1,k)*u)*v},
  fb=(x,y,k)=>ru(x,y,k)*.55+ru(x*2.1,y*2.1,k+1)*.28+ru(x*4.3,y*4.3,k+2)*.17,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
 const pinta=(n,f)=>{const X=(n%4)*C,Y=floor(n/4)*C;for(let j=0;j<C;j++)for(let i=0;i<C;i++){const u=(i+.5)/C*2-1,v=(j+.5)/C*2-1,[g,d]=f(u,v),m=1-ss(.90,.99,max(abs(u),abs(v))),k=((Y+j)*LADO+X+i)*2;D[k]=cl(g)*255;D[k+1]=cl(d<1?.5+d*1.6*1:1)*255*m}};
 // terrones: un canto roto por planos, con mordiscos y grumos pegados
 for(let n=0;n<4;n++){const P=[],B=[],G=[];let a=r()*6;const q=6+n%3;for(let i=0;i<q;i++){a+=6.283/q*(.6+.8*r());P.push([cos(a),sin(a),.40+.30*r(),.45+1.1*r()])}for(let i=0;i<3;i++){const b=r()*6.28;B.push([cos(b)*.72,sin(b)*.62,.16+.16*r()])}for(let i=0;i<2;i++){const b=r()*6.28;G.push([cos(b)*.46,sin(b)*.42,.14+.12*r()])}
  pinta(n,(u,v)=>{const w=.16*(fb(u*3+9*n,v*3,n)-.5),x=u+w,y=v*1.12+w*.7;let d=9,z=9;for(const[c,s,l,k]of P){const e=l-(x*c+y*s);d=min(d,e);z=min(z,e*k)}for(const[c,s,l]of B)d=min(d,hypot(x-c,y-s)-l);for(const[c,s,l]of G){const e=l-hypot(x-c,y-s);d=max(d,e);z=max(z,e*.9)}d+=(fb(u*7,v*7,n+20)-.5)*.10;
   return[cl(z*1.55)*.74+(fb(u*5,v*5,n+40)-.5)*.30*cl(d*8)+.12,d]})}
 // gotas: cabeza redonda hacia +u y cola que se afila; la segunda, más corta; la tercera, un hilo que se rompe en cuentas; la cuarta, tres sueltas
 const husos=(L,q=0)=>(u,v)=>{const g=fb(u*6+q,v*9,130+q)-.5,g2=fb(u*17,v*21+q,140+q)-.5;let d=-9,z=0;for(const[x,y,rx,ry,co=2.4,to=0]of L){let a=(u-x)/rx,b=(v-y-to*(u-x))/ry;if(a<0){const k=cl(-a/co);a/=co;b/=.12+.88*pow(1-k,1.3)}const l=hypot(a,b),e=(1-l+g*.75+g2*.35)*.32;if(e>d)d=e;z=max(z,sqrt(max(0,1-l*l))*(.55+.9*(g+.5)))}return[z,d]};
 const cola=(x0,R,ex)=>(u,v)=>{const t=(u+.88)/(x0+.88),w=t<0?0:u<x0?R*pow(t,ex):0,b=v+.05*sin(u*4)*(1-cl(t)),d0=R-hypot(u-x0,v),d1=u<x0&&t>0?w-abs(b):-1,d=max(d0/R,w>.01?d1/w:-1);return[sqrt(max(0,1-pow(1-cl(d),2))),d*.32]};
 pinta(4,cola(.42,.42,1.7));pinta(5,cola(.18,.55,1.1));
 {const L=[];for(let i=0,x=-.80;i<6;i++){const q=.035+.11*pow(r(),2.2);x+=q*1.5+.05+.14*r();if(x<.8)L.push([x,.13*sin(i*1.9)+(r()-.5)*.08,q*(1.+1.2*r()),q*(.45+.5*r()),1.2+2.2*r(),(r()-.5)*.5])}const f=husos(L,3);pinta(6,(u,v)=>{const[z,d]=f(u,v),h=.030*(1-ss(.35,.8,abs(u+.1)))*(.4+1.2*fb(u*5,2,150))-abs(v-.10*sin((u+.78)/.255*1.9));return[max(z,h>0?.35:0),max(d,h/.045*.32)]})}
 {const L=[];for(let i=0;i<19;i++){const a=(r()-.5)*1.5,l=-.62+1.45*pow(r(),.75),q=.013+.085*pow(r(),3.4);L.push([l,a*(l+1)*.55,q*(1.1+1.6*r()),q*(.7+.5*r()),1.5+4*r(),a*.35])}pinta(7,husos(L,8))} // rociada: diecinueve en una sola estampa, casi todas motas y cada una con su cola
 // láminas de agua: un paño fino, estriado, con el borde como un cordón; de él salen dedos cortos con su cuenta en la punta
 for(let n=0;n<4;n++){const bor=ab=>-.22+.62*fb(ab*1.9+n*7,1,n)+.16*sin(ab*5+n*2)-1.7*max(0,abs(ab)-.52),L=[];for(let i=0;i<5+n%3;i++){const y=-.80+(i+r()*.9)*1.6/(5+n%3);L.push([y,bor(y)+.10+.50*pow(r(),1.6),.014+.016*r(),(r()-.5)*.25])}
  pinta(8+n,(u,v)=>{const a=(u+1)/2,ab=v/(.46+.58*a),te=bor(ab)-u,la=te,ag=fb(ab*4.6,a*3.4+n*3,n+60)-.60+.22*a,ho=ag>0?.05-ag:.3;let d=min(la*1.5,ho),z=d>0?.10+.22*fb(ab*8,a*1.1,n+30)+.55*exp(-abs(la)*22)+.35*exp(-abs(ho)*30):0;
   for(const[y,x,w,c]of L){const b0=bor(y)-.12,t=(u-b0)/(x-b0),yy=y+c*max(0,t)*.5,e=max(t<0||t>1?-1:w*(1.7-t*.9)-abs(ab-yy),w*1.9-hypot((u-x)*.62,ab-yy))/w*.30;if(e>d)d=e;if(e>0)z=max(z,.35+.6*sqrt(cl(e*2.6)))}return[z,d]})}
 // barro en hebras: un pegote del que tiran hilos
 for(let n=0;n<2;n++){const L=[];for(let i=0;i<7;i++)L.push([(r()-.5)*1.1,.1+.8*r(),.03+.05*r(),(r()-.5)*.5]);pinta(12+n,(u,v)=>{let d=.26-hypot((u+.52)*.85,v*1.05)+(fb(u*5,v*5,n+80)-.5)*.30,z=d>0?sqrt(cl(d*4)):0;for(const[y,x,w,c]of L){const t=(u+.5)/(x+.5),yy=y*t*.75+c*t*(1-t),e=t<0||t>1.02?-1:max(w*(1.15-t*.8)-abs(v-yy),w*1.5-hypot(u-x,v-y*.75))/w*.32;if(e>d)d=e;if(e>0)z=max(z,sqrt(cl(e*3.)))}return[z*.8+(fb(u*8,v*8,n+90)-.5)*.2,d+(fb(u*11,v*11,n)-.5)*.05]})}
 // humo de aliento: hebras que se tuercen a lo largo, deshechas por las puntas. Rojo, lo espeso; verde, lo mismo más blando
 for(let n=0;n<2;n++)pinta(14+n,(u,v)=>{const w=fb(u*1.5+n*5,v*1.2+3,n+100)-.5,y=v+w*.9*(.4+.6*abs(u))+.16*sin(u*3.1+n*2),l=hypot(u*1.05+w*.25,y*1.45),g=max(0,1-l*1.06),h=1-abs(2*fb(u*1.7+n*3,y*5.2,n+110)-1),k=fb(u*3.1+w*2,y*3.6,n+120);return[pow(g,1.35)*(.16+1.05*pow(h,3))*(.45+1.1*max(0,k-.22)),g*.6-.31]});
 const t=new T.DataTexture(D,LADO,LADO,T.RGFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t}
// ---------- dibujo ----------
const VS=`attribute vec4 iA,iB,iC;uniform vec3 vC;uniform float obt;varying vec2 u;flat varying vec2 qs;flat varying vec4 k;flat varying vec3 eU,eV;varying vec3 vX;flat varying float vA;
void main(){vec4 c=viewMatrix*vec4(iA.xyz,1.);vec3 v=mat3(viewMatrix)*(iB.xyz-vC);float z=max(-c.z,.02),ti=floor(iC.w);
 vec2 w=(v.xy*z+c.xy*v.z)/z;float sp=length(w),es=ti==3.?min(sp*obt*2.6,.32):min(sp*obt*(ti!=1.&&iC.z>3.5?2.:1.),.16);vec2 dd=sp>.05?w/sp:vec2(cos(iC.x),sin(iC.x));
 /* cada cosa, a lo largo de su vuelo; los terrones giran por dentro de la estela y el vaho no tiene punta */
 if(ti>=4.)dd=vec2(cos(iC.x),sin(iC.x));if(ti==4.){/* el aliento se tiende hacia donde lo lleva el aire */vec2 a=(mat3(viewMatrix)*iB.xyz).xy+vec2(1e-3,0.);dd=normalize(normalize(a)+.35*dd);}vec2 h=vec2(iA.w*(ti<1.&&iC.z<4.?1.:iC.y)+es*.5,iA.w);
 if(ti==3.){/* nunca más fina que un píxel y medio: si no, a dos pasos no se ve */float an=max(iA.w*.5,z*.0024);h=vec2(an+es,an);}qs=vec2(iA.w/h.x,1.);
 u=uv*2.-1.;vA=ti>=4.?1.:mix(1.,clamp((iA.w*1.7)/(iA.w*1.7+es*.55),0.,1.),ti<3.?.40:.8);k=vec4(ti,iC.z,iB.w,iC.x);
 eU=vec3(dd,0.);eV=vec3(-dd.y,dd.x,0.);
 if(ti==1.&&iC.z>7.5){/* la corona no mira al ojo: cada paño está de pie en su sitio del corro, echado hacia fuera */vec2 ra=vec2(cos(iC.x),sin(iC.x));vec3 up=normalize(vec3(ra.x*.62,1.,ra.y*.62));eU=mat3(viewMatrix)*up;eV=mat3(viewMatrix)*vec3(-ra.y,0.,ra.x);h=vec2(iA.w,iC.y);c.xyz+=eU*h.x;vA=1.;}
 c.xyz+=eU*position.x*2.*h.x+eV*position.y*2.*h.y;vX=c.xyz;gl_Position=projectionMatrix*c;}`;
const FS=`#include <common>
varying vec2 u;flat varying vec2 qs;flat varying vec4 k;flat varying vec3 eU,eV;varying vec3 vX;flat varying float vA;uniform sampler2D tP,tCie;uniform vec3 L,sL,sA;uniform float fogDensity;${NIEBLA}${PANO}
vec3 cie(vec3 d,float l){d.y=abs(d.y)*.98+.015;return min(textureLod(tCie,pano(normalize(d)),l).rgb,vec3(9.));}
/* lo que ve un reflejo: cielo si sube; si baja, el barro de alrededor, que es oscuro. Sin esto todo llevaría un contorno claro */vec3 alre(vec3 d,float l){return mix(vec3(.050,.040,.030)*sL*.14+vec3(.012),cie(d,l),smoothstep(-.10,.09,d.y));}
void main(){float ti=k.x,ce=k.y,vi=k.z;vec3 V=normalize(vX),Vw=normalize((vec4(V,0.)*viewMatrix).xyz),c;float a;vec2 q=u;
 if(ti==3.){/* chispa: un hilo que se enfría de amarillo a rojo. Color ya revelado (el revelado la volvería blanca) y con profundidad propia: contra el cielo claro solo se ve si es naranja, tapa y la lente la enfoca a ella */
  float g=exp(-u.y*u.y*4.)*smoothstep(-1.,.55,u.x)*smoothstep(1.,.75,u.x);a=min(1.,g*smoothstep(0.,.45,vi)*1.6);if(a<.22)discard;gl_FragColor=vec4(mix(vec3(.80,.17,.03),vec3(1.,.72,.32),smoothstep(.15,.95,vi)*g),a);
#ifndef TONE_MAPPING
  gl_FragColor.rgb=sqrt(gl_FragColor.rgb*1.0625/(1.+gl_FragColor.rgb));/* el lienzo del ojo guarda la luz apretada */
#endif
  return;}
 {
  if(ti<1.&&ce<4.){float s=sin(k.w),o=cos(k.w);q=mat2(o,s,-s,o)*q;if(dot(q,q)>1.9)discard;}
  vec2 b=vec2(mod(ce,4.),floor(ce*.25+.001)),t=(b+q*.496+.5)*.25;if(max(abs(q.x),abs(q.y))>1.)discard;
  vec4 m=texture2D(tP,t);float w=clamp(fwidth(m.g)*1.1,.035,.40);
#ifdef CLARO
  if(ti>=5.||ti==4.){/* vaho y salpicadura fina: se enciende a contraluz */float n=m.r,f=max(dot(Vw,L),0.),fa=.10+.55*pow(f,5.)+1.1*pow(f,40.);a=ti<4.5?min(n*vi*2.4,.22):min(n*vi,.8);c=(sA*.75*cie(vec3(Vw.x,.35,Vw.z),7.)+sL*.10*fa)*a;}
  else{
#endif
  a=smoothstep(.5-w,.5+w,m.g);if(a<.06)discard;
  float e=1.4/${LADO}.;vec2 dh=vec2(texture2D(tP,t+vec2(e,0.)).r-m.r,texture2D(tP,t+vec2(0.,e)).r-m.r);
  if(ti<1.&&ce<4.){float s=sin(k.w),o=cos(k.w);dh=mat2(o,-s,s,o)*dh;}
  /* de lejos la estampa cabe en cuatro píxeles: ahí el brillo del borde se queda en puntos sueltos que titilan. Se apaga */float fi_=1.-smoothstep(1.2,4.5,length(fwidth(t))*${LADO}.);
  float bo=(.25+.75*fi_)*(1.-smoothstep(.5,ti<1.&&ce<4.?.70:ti<2.&&ce>7.5?.62:.74,m.g));/* 1 en el mismo borde: ahí la cosa se da la vuelta y mira al sol */
  vec2 fu=-dh*(ti<1.?9.:ti<2.&&ce>7.5?3.2:12.)*(.35+.65*fi_)*vec2(qs.x,1.);vec2 ha=u*vec2(qs.x,1.)*.9;fu=mix(fu,fu+ha*bo*1.5,.8);vec3 nv=normalize(eU*fu.x+eV*fu.y+vec3(0.,0.,.75-.45*bo));
  float mi=ti<2.&&ce>7.5?.24:ti<1.?.05:.09;if(dot(nv,V)>-mi)nv=normalize(nv-V*(dot(nv,V)+mi));
  vec3 N=normalize((vec4(nv,0.)*viewMatrix).xyz),R=reflect(Vw,N);float co=max(-dot(nv,V),0.),F=.02+.98*pow(1.-co,5.),nl=dot(N,L),pa=max(dot(R,L),0.),ad=max(dot(Vw,L),0.);
  float mo=ti<1.&&ce<4.?1.:(.30+.9*pow(fract(vi*13.7),2.))*smoothstep(.15,.95,.5+.5*sin(u.x*8.+k.w*3.)*sin(u.y*9.+vi*23.));/* una gota de barro no es una cuenta de vidrio: brilla en un sitio o en ninguno, y no todas */
  vec3 am=sA*mix(vec3(.030,.024,.018),cie(N,7.),clamp(N.y*.5+.5,0.,1.));
  if(ti<1.){/* barro mojado: casi negro, mate por el medio, con el brillo largo del agua que lleva encima */
   vec3 al=mix(vec3(.048,.030,.018),vec3(.105,.070,.042),fract(vi*7.31))*(.6+.7*m.r);
   c=al*(am*1.15+sL*(max(nl,0.)*.318+.09*max(nl+.45,0.)*bo))+alre(R,4.5)*sA*(F*(ce>3.5?.22*mo:.33)+.012)+sL*(pow(pa,5.)*.22*bo*bo+pow(pa,40.)*.5*(.10+F)*fi_)*mo+sL*(ce>3.5?.035*pow(ad,3.)*bo*smoothstep(-.3,.5,N.y):0.);}
  else if(ti<2.){/* agua: cristal. El cielo del revés por dentro y el de verdad en el borde */
   vec3 T_=refract(Vw,N,.75);T_=normalize(mix(T_,refract(T_,normalize(N*.35+Vw),.9),.5));vec3 de=T_.y>0.?cie(T_,3.):mix(cie(vec3(T_.x,.04,T_.z),4.)*.34,vec3(.045,.036,.027)*sA,smoothstep(0.,-.30,T_.y));
   c=mix(vec3(dot(de,vec3(.3,.59,.11))),de,.7)*sA*(1.-F)*.80+alre(R,2.5)*sA*F+sL*(pow(pa,220.)*1.1+pow(max(dot(T_,L),0.),90.)*.35+.12*pow(ad,4.)*(.25+bo));
#ifdef CLARO
   /* la lámina es tan fina que se ve lo de detrás: solo pesan los bordes y lo grueso */c+=sL*.13*pow(ad,5.)*(1.-m.r*.4);float g=clamp(F*.9+pow(m.r,1.4)*.95+.06,.05,.94),er=max(0.,.62-vi)*1.5;a*=g*smoothstep(er-.30,er+.10,m.r)*smoothstep(0.,.2,vi)*smoothstep(-1.,-.72,u.x);
#endif
  }else{/* sangre: oscura; solo en lo delgado, y con el sol detrás, se ve que es roja */
   float fi=(1.-m.r)*.6+bo*.4;c=vec3(.150,.0075,.0050)*(am+sL*max(nl,0.)*.318)+vec3(.80,.022,.012)*sL*.085*(fi+.12)*pow(ad,3.)+alre(R,3.)*sA*(F*.6*mo+.015)+sL*pow(pa,240.)*.35*mo;}
  c*=a;
#ifdef CLARO
  }
#endif
  a*=vA;c*=vA;gl_FragColor=vec4(c,a);}
 float ds=dot(vX,vX);gl_FragColor.rgb=mix(gl_FragColor.rgb,niebla(Vw)*gl_FragColor.a,1.-exp(-fogDensity*fogDensity*ds));
#ifndef CLARO
 gl_FragColor.rgb/=max(gl_FragColor.a,.001);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#else
 {/* se revela como si estuviera entero y luego se aclara: así pesa lo mismo encima del cielo que del barro */float q_=gl_FragColor.a;vec3 z_=gl_FragColor.rgb;gl_FragColor.rgb/=max(q_,.001);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor.rgb*=q_;}
#endif
}`;
export function salpica(M){
 const tP=pliego(),un={tP:{value:tP},vC:{value:new T.Vector3()},obt:{value:OBT},sL:{value:new T.Vector3()},sA:{value:new T.Vector3(1,1,1)},fogDensity:{value:.03}};
 const crea=(n,claro)=>{const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;for(const a of['position','uv'])g.setAttribute(a,q.attributes[a]);
  const D=['iA','iB','iC'].map(a=>{const b=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute(a,b);return b});g.instanceCount=0;
  const m=M.sueltos(un,new T.ShaderMaterial({defines:claro?{CLARO:1}:{},transparent:true,depthWrite:!claro,vertexShader:VS,fragmentShader:FS,...(claro?{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{})}));
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=claro?7:6;o.name=claro?'salpica-claro':'salpica-macizo';M.e.add(o);
  // por partícula: p3 v3 | tamaño, ancho, giro, vueltas | edad, vida, tipo, estampa, roce, semilla, suelo, posada
  return{o,g,m,D,n:0,N:n,X:new Float32Array(n*18)}};
 const S=crea(NM,0),Q=crea(NT,1),W=18,ca=M.cam,pa=new T.Vector3(),ah=new T.Vector3();let pr=1;
 const echa=(H,x,y,z,vx,vy,vz,ta,an,vi,ti,es,ro,gi=az(-9,9))=>{let i=H.n<H.N?H.n++:floor(random()*H.N);const X=H.X,o=i*W;X[o]=x;X[o+1]=y;X[o+2]=z;X[o+3]=vx;X[o+4]=vy;X[o+5]=vz;X[o+6]=ta;X[o+7]=an;X[o+8]=az(0,6.28);X[o+9]=gi;X[o+10]=0;X[o+11]=vi;X[o+12]=ti;X[o+13]=es;X[o+14]=ro;X[o+15]=random();X[o+16]=M.alt(x,z);X[o+17]=0};
 // hacia dónde: una dirección con abanico. a = cuánto se abre; sube = empuje hacia arriba
 let dx=0,dy=1,dz=0;const guia=d=>{if(d){const l=hypot(d.x,d.y,d.z)||1;dx=d.x/l;dy=d.y/l;dz=d.z/l}else{dx=0;dy=1;dz=0}};
 let tope=9;/* lo más deprisa que sube: el barro no llega a la cara de nadie */const suelta=(H,p,v,a,sube,r,...q)=>{const g=random()*6.283,b=sqrt(random())*a,c=az(-1,1)*a*.7;echa(H,p.x+cos(g)*r*random(),p.y+az(0,r*.5),p.z+sin(g)*r*random(),(dx+cos(g)*b)*v,min((dy+c)*v+sube,tope*(.55+.45*random())),(dz+sin(g)*b)*v,...q)};
 const P={
  barro(p,d,f=1){guia(d);tope=4.3;const v=1.3+1.5*sqrt(f),s=.75+.35*min(f,2),n=k=>floor(k*f+random()),le=()=>.22+1.05*random()**2; // casi todo sale despacio; unas pocas, lejos
   for(let i=n(6);i--;)suelta(S,p,v*az(.45,1.15),.7,az(.5,2.2)*sqrt(f),.11*s,pot(.007,.030,1.5)*s,1,6,0,floor(az(0,4)),.10); // terrones: pocos y con peso
   for(let i=n(26);i--;)suelta(S,p,v*le(),.85,az(.4,2.6)*sqrt(f),.10*s,pot(.0022,.008,1.6),1,6,0,floor(az(0,4)),.5);         // migas
   for(let i=n(13);i--;)suelta(S,p,v*le()*1.3,.8,az(.5,2.6)*sqrt(f),.07*s,pot(.0018,.006,1.7),az(1.,1.35),4,0,4+floor(az(0,1.99)),.55); // gotas de barro
   for(let i=n(5);i--;)suelta(S,p,v*az(.35,1.2),.5,az(.5,2.)*sqrt(f),.05*s,az(.020,.042)*s,az(1.1,1.9),az(.25,.5),0,7,.9);           // rociadas: se abren al volar
   for(let i=n(6);i--;)suelta(S,p,v*az(.35,.9),.55,az(.6,1.7)*sqrt(f),.05*s,az(.016,.036)*s,az(1.,1.6),az(.20,.40),0,12+floor(az(0,2)),.4);tope=9}, // hebras: duran un suspiro
  agua(p,f=1){const s=sqrt(f),y=max(p.y,M.AGUA??p.y),n=floor(8+5*min(f,2)),g0=random()*6,R=.045+.05*s,q={x:p.x,y,z:p.z};
   for(let i=0;i<n;i++){const g=g0+(i+az(-.3,.3))/n*6.283,c=cos(g),z=sin(g),v=az(.62,1.)*s;echa(Q,p.x+c*R,y-.004,p.z+z*R,c*v,0,z*v,.105*s*az(.45,1.35),PI/n*2.1,az(.28,.48)*(.7+.3*s),1,8+floor(az(0,4)),3.2,R);const o=(Q.n-1)*W;Q.X[o+8]=g} // la corona, paño a paño
   for(let i=floor(34*min(f,2.2));i--;){const g=random()*6.283,c=cos(g),z=sin(g),h=random()**1.6;echa(S,p.x+c*R*1.2,y+.03,p.z+z*R*1.2,c*(.35+1.6*h)*s,az(.7,3.)*s,z*(.35+1.6*h)*s,pot(.0016,.0068,1.6),az(1.,1.3),4,1,4+floor(az(0,1.99)),.45,0)} // las perlas que suelta
   for(let i=floor(12*min(f,2));i--;){const g=random()*6.283,c=cos(g),z=sin(g),h=az(.3,1.1);echa(S,p.x+c*R*1.2,y+.03,p.z+z*R*1.2,c*1.2*h*s,az(.9,2.3)*s,z*1.2*h*s,az(.018,.034)*s,az(1.,1.4),az(.3,.6),1,7,.9,0)}
   for(let i=floor(4*min(f,2));i--;)echa(S,p.x+az(-R,R)*.4,y,p.z+az(-R,R)*.4,az(-.2,.2),az(1.7,2.8)*s,az(-.2,.2),az(.006,.012),az(1.2,2.),4,1,4+floor(az(0,2.99)),.2,0); // el chorro del centro
   guia(null);for(let i=floor(5*min(f,1.6));i--;)suelta(Q,q,.5*s,1.1,.25,R,az(.05,.10)*s,1,az(.35,.7),5,14+floor(az(0,2)),2.6,az(-.6,.6))},   // la nube fina
  /* nace junta en la herida, en un chorro corto que cae enseguida; muy pocas gotas llegan lejos: repartidas por el cielo parecían ceniza */sangre(p,d,f=1){guia(d);const v=1.0+.9*f;for(let i=floor(30*f+random());i--;)suelta(S,p,v*az(.15,.85),.34,az(.0,.45),.05,pot(.0032,.012,1.6),az(1.,1.5),4,2,4+floor(az(0,1.99)),.9);for(let i=floor(7*f+random());i--;)suelta(S,p,v*az(.7,1.25),.30,az(.2,.6),.02,pot(.0028,.007,1.5),az(1.,1.4),4,2,4+floor(az(0,1.99)),.5);for(let i=floor(6*f+random());i--;)suelta(S,p,v*az(.25,.9),.24,az(.05,.45),.03,az(.018,.042),az(1.2,1.9),az(.14,.30),2,az(0,1)<.5?6:7,.8)},
  chispas(p,d,f=1){guia(d);for(let i=floor(9*f+random());i--;)suelta(S,p,az(1.8,5.5),.75,az(0,1.2),.008,pot(.0022,.0050,2),1,az(.07,.26),3,0,1.8,0)},
  // nace un palmo por delante de la boca y algo más abajo; con poca fuerza, un hilo o nada
  vaho(p,d,f=1){guia(d);const q={x:p.x+dx*.20,y:p.y+dy*.20-.06,z:p.z+dz*.20};for(let i=min(3,floor(3.2*f+random()));i--;)suelta(Q,q,az(.30,.65),.16,-.03,.012,az(.026,.042),1.6,az(.9,1.5),4,14+floor(az(0,2)),2.0,az(-.3,.3))},
  /** cuántas hay en el aire: [macizas, claras] */
  get hay(){return[S.n,Q.n]},
  paso(dt){dt=min(dt,.05);if(!S.n&&!Q.n){S.o.visible=Q.o.visible=false;pr=1;return}
   // lo que se mueve el ojo cuenta para la estela; un salto de cámara, no
   ca.getWorldPosition(ah);const v=un.vC.value;if(pr||dt<=0||ah.distanceToSquared(pa)>.25)v.set(0,0,0);else v.subVectors(ah,pa).multiplyScalar(.7/dt);pa.copy(ah);pr=0;
   const so=M.sol;if(so)un.sL.value.set(so.color.r,so.color.g,so.color.b).multiplyScalar(so.intensity);const k=M.e.environmentIntensity??1;un.sA.value.setScalar(.55+.45*k);un.fogDensity.value=M.e.fog?.density??0;
   const ag=M.AGUA??-1e9,vx=.55*(M.VIE?.[0]??.8),vz=.55*(M.VIE?.[1]??.5);
   for(const H of[S,Q]){const X=H.X;for(let i=0;i<H.n;i++){let o=i*W;const ti=X[o+12];X[o+10]+=dt;let fin=X[o+10]>=X[o+11];
     if(!X[o+17]){const ro=exp(-X[o+14]*dt);X[o+3]*=ro;X[o+5]*=ro;X[o+4]=X[o+4]*ro-(ti>=4?-.10:ti===3?5:9.8)*dt;const pa_=ti===1&&X[o+13]>7.5;if(pa_){X[o+4]=0;X[o+9]+=hypot(X[o+3],X[o+5])*dt}else X[o+8]+=X[o+9]*dt;if(ti===4){X[o+3]+=vx*dt;X[o+5]+=vz*dt;X[o+6]+=dt*.062;X[o+7]+=dt*1.5}else if(ti===5){X[o+3]+=.16*dt;X[o+6]+=dt*.16}
      const x=X[o]+=X[o+3]*dt,y=X[o+1]+=X[o+4]*dt,z=X[o+2]+=X[o+5]*dt;
      if(ti<4&&!pa_&&X[o+4]<0&&y<X[o+16]+.35){const al=X[o+16]=M.alt(x,z),su=max(al,ag);if(y<su+X[o+6]*.4){
        if(ti===3){X[o+4]*=-.35;X[o+1]=su+.004}
        else if(al<ag-.004){fin=true;if(X[o+6]>.011&&S.n<NM-12)for(let j=0;j<5;j++){const g=random()*6.28;echa(S,x,ag+.01,z,cos(g)*.5,az(.5,1.3),sin(g)*.5,pot(.0012,.003,2),1.5,2,1,4+floor(az(0,3)),.4,0)}}
        else if(ti===0&&X[o+13]<4&&X[o+6]>.004){/* el terrón cae, da un bote corto y se queda; luego el barro se lo traga */if(X[o+4]<-1.4){X[o+4]*=-.16;X[o+3]*=.35;X[o+5]*=.35;X[o+1]=su+X[o+6]*.4}else{X[o+17]=1;X[o+10]=0;X[o+11]=az(2.5,5);X[o+3]=X[o+4]=X[o+5]=0;if(X[o+6]>.009)M.terron?.(x,z,X[o+6]*.8)}}
        else{fin=true;/* la sangre deja su gota donde cae, tendida hacia donde iba */if(ti===2){const v=hypot(X[o+3],X[o+5]);M.mancha?.(x,z,X[o+6]*az(1.1,2.2),.5,Math.atan2(X[o+3],X[o+5]),1+min(1.2,v*.5))}}}}}
     else if(X[o+11]-X[o+10]<.8)X[o+1]-=X[o+6]*1.4*dt/.8;
     if(fin){H.n--;if(i<H.n)X.copyWithin(o,H.n*W,H.n*W+W);i--}}
    const[A,B,C_]=H.D,a=A.array,b=B.array,c=C_.array;for(let i=0;i<H.n;i++){const o=i*W,j=i*4,ti=X[o+12],e=X[o+10]/X[o+11];a[j]=X[o];a[j+1]=X[o+1];a[j+2]=X[o+2];
     // las láminas y las hebras se estiran y se rompen; el vaho nace fino, se abre y se va
     const pn=ti===1&&X[o+13]>7.5,cr=pn?min(1,sqrt(e)*1.75)*(1-max(0,e-.45)**1.5*1.6):X[o+13]===7?.45+1.9*sqrt(e):X[o+13]>=12&&ti===0?1-.35*e:1;a[j+3]=X[o+6]*cr;b[j]=X[o+3];b[j+1]=X[o+4];b[j+2]=X[o+5];b[j+3]=ti===3?1-e:ti===4?.75*min(1,e*5)*pow(1-e,1.3):ti===5?.34*pow(1-e,1.5):ti===1?1-e:X[o+15];c[j]=X[o+8];c[j+1]=pn?X[o+7]*X[o+9]:X[o+7];c[j+2]=X[o+13];c[j+3]=ti}
    for(const t of H.D){t.clearUpdateRanges();t.addUpdateRange(0,H.n*4);t.needsUpdate=H.n>0}H.g.instanceCount=H.n;H.o.visible=H.n>0}},
  tira(){for(const H of[S,Q]){M.e.remove(H.o);H.g.dispose();H.m.dispose()}tP.dispose()}};
 return P}
