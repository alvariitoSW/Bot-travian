// Las muertes de la lid: el cuerpo, su escudo y su hierro caen con su peso, ya cocidos los tres juntos (horno/lid/caida.py y peso.c). Aquí se ponen sobre este suelo, se sangra y se le da voz a cada parte que llega al barro.
//   const C=caida(M,banco,escala,un)   un: los uniformes del hombre (her_, san_, bar_)
//   C.empieza('muere_1',x,z,g) y luego hace de cuerpo para lid-rival.js: C.paso(dt), C.asienta(), C.G, C.X, C.ges.t    C.armas(esc,hie,suelto) después de ponerlas en las manos
//   salta(R.golpes,{P,M,suena,W,vibra}) una vez por cuadro: el barro, el agua y el ruido de cada golpe contra el suelo, cuando y donde da
import * as T from 'three';import {PA,NJ,qmul,qnor,qrot,qeje} from './cuerpo.js';
const {sin,cos,min,max,abs,exp,atan2,sqrt,hypot,PI}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
/** dónde le entra la hoja y por dónde llega la sangre al suelo, en el cuerpo en reposo (metros), y con qué hueso va */
export const MUERTE={muere_1:{her:[-.095,1.00,.125],sue:[-.19,.99,.12],b:1},muere_2:{her:[-.03,1.155,.130],sue:[-.36,1.02,.0],b:2,man:[.10,.24]}/* man: cuánto antes y cuánto más ancha sale la mancha: este cae a contraluz y con la ropa oscura, y debajo de él no se veía */,muere_3:{her:[.03,1.10,.130],sue:[.02,1.08,.12],b:2}};
const lee16=b=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Int16Array(a.buffer)};
// ---- la mancha: crece despacio debajo de la herida ----
const LA=1.5,NM=12;
const mancha=RUIDO=>{const g=new T.PlaneGeometry(LA,LA,NM,NM).rotateX(-PI/2),u={r_:{value:0},se_:{value:0}},m=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vMa;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMa=position.xz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMa;uniform float r_,se_;\n'+RUIDO).replace('#include <lights_physical_fragment>',`{float d=length(vMa),a=rui(vec3(vMa*7.,se_)),b=rui(vec3(vMa*23.,se_+3.)),c=rui(vec3(vMa*90.,se_+5.));/* la orilla se mete por los surcos del barro */float o=r_*(1.+.95*(a-.5)+.38*(b-.5))+.022*(c-.5),k=smoothstep(o,o-.018,d),h=smoothstep(o+.040,o-.01,d)*.30,s=smoothstep(o*.95,o*.35,d);
   diffuseColor.rgb=mix(vec3(.105,.0062,.0030),vec3(.052,.0028,.0014),s*.8+.2*c);diffuseColor.a=max(k*mix(.80,.97,s),h)*step(.012,r_);roughnessFactor=mix(.70,.30+.25*c,k*(.35+.65*s));}\n#include <lights_physical_fragment>\nmaterial.specularColor*=.45;material.specularF90=.30;/* a contraluz se volvía un espejo blanco y no se leía como sangre */`)};
 m.customProgramCacheKey=()=>'mancha';const o=new T.Mesh(g,m);o.name='mancha';o.receiveShadow=true;o.visible=false;o.renderOrder=1;return{o,u,tira(){g.dispose();m.dispose()}}};
/** la tela del que yace: al tumbarse, la falda deja de ser un tubo tieso y se echa sobre las piernas y el barro. pos_ = (altura del suelo bajo él, lo que sube con x y con z, 0…1 de rodillas y 1…2 tumbado), en el marco del cuerpo. Solo cuesta en los puntos de la malla, y nada mientras está de pie */
const POSA=`uniform vec4 pos_;vec3 enH(int i,vec3 c){vec4 q=vec4(c,1.);return vec3(dot(texelFetch(tH,ivec2(i*3,0),0),q),dot(texelFetch(tH,ivec2(i*3+1,0),0),q),dot(texelFetch(tH,ivec2(i*3+2,0),0),q));}
/* un muslo bajo la tela: t, hasta dónde sube por encima (el muslo, y a los lados cae en cuesta, no a plomo); u, lo que cuelga por debajo si está en alto; o, si este punto va por encima */
void echa(vec3 p,vec3 a,vec3 b,float R0,float R1,float s,inout float t,inout float u,inout float o){vec2 e=b.xz-a.xz,d=p.xz-a.xz;float k=clamp(dot(d,e)/max(dot(e,e),1e-5),-.1,1.05),R=mix(R0,R1,k),l=length(d-e*k),c=mix(a.y,b.y,k)-s,q=.87*R;
 t=max(t,l<q?c+sqrt(R*R-l*l):c+.49*R-1.73*(l-q));if(l<2.4*R)o=max(o,smoothstep(c-.45*R,c-.05*R,p.y-s));u=max(u,c-.27-1.2*max(0.,l-R));}
/* con la rodilla en alto: la tela que va por encima de ese muslo se posa en él; si no, un pico tieso quedaba al aire */
float alza(inout vec3 p,vec3 a,vec3 b){vec2 e=b.xz-a.xz,d=p.xz-a.xz;float n=dot(e,e),k=clamp(dot(d,e)/max(n,1e-5),-.1,1.1),R=mix(.122,.090,k),l=length(d-e*k),c=mix(a.y,b.y,k),q=.87*R,y=l<q?c+sqrt(R*R-l*l):c+.49*R-1.73*(l-q),w=smoothstep(.24,.34,sqrt(n))*(1.-smoothstep(1.7*R,2.7*R,l))*smoothstep(-.02,.06,p.y-y)*smoothstep(1.02,.86,position.y);p.y=mix(p.y,y+.006,w);return w;}
float posa(inout vec3 p){float r=0.,w=clamp(pos_.w-1.,0.,1.)*smoothstep(1.00,.78,position.y);if(pos_.w<=0.||position.y>1.02)return 0.;
 vec3 a=enH(2,vec3(.106,.88,.022)),b=enH(2,vec3(.155,.495,.012)),c=enH(8,vec3(-.066,.88,.022)),d=enH(8,vec3(-.098,.495,.012));{vec3 g=p;r=max(alza(g,a,b),alza(g,c,d))*min(1.,pos_.w);p=mix(p,g,min(1.,pos_.w));}if(w<=0.)return r;float s=pos_.x+pos_.y*p.x+pos_.z*p.z,h=p.y-s,t=.010,u=.008,o=0.;
 echa(p,a,b,.120,.090,s,t,u,o);echa(p,c,d,.120,.090,s,t,u,o);t=mix(min(u,t),t,o);
 /* pliegues pequeños: aplastada, no planchada */t+=.007*(.5+.5*sin(position.x*95.+position.z*71.));p.y=s+mix(h,t,w);return max(w,r);}
`;
/* la luz va con la tela como ha quedado: la normal de cuando colgaba encendía de rosa los paños caídos */
export const conPosa=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.vertexShader=s.vertexShader.replace('void main() {','varying float vPo;\n'+POSA+'void main() {').replace('#include <project_vertex>','vPo=posa(transformed);\n#include <project_vertex>');
 s.fragmentShader=s.fragmentShader.replace('void main() {','varying float vPo;\nvoid main() {').replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 if(vPo>.01){vec3 nP=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(nP,vViewPosition)<0.)nP=-nP;normal=normalize(mix(normal,nP,.85*vPo));
 #ifdef USE_NORMALMAP_TANGENTSPACE
 tbn[2]=normal;
 #endif
 }`)}};
export function caida(M,B,Kt,un,RUIDO/* el ruido de los sombreadores llega de fuera: esta hoja la carga también la prueba, que no dibuja */){const E=B.E,CR=E.C,L=new Float32Array(NJ*4),Lb=new Float32Array(NJ*4),Yq=[0,0,0,1],o={},ob={},v=[0,0,0],TR={},ma=mancha(RUIDO);M.e.add(ma.o);un.man_=ma.u.r_;un.mas_=ma.u.se_;/* con lo suyo: el muestrario graba esos números */
 const S={G:new Float32Array(NJ*4),X:new Float32Array(NJ*3),x:0,z:0,ys:0,g:0,ges:null,vx:0,vz:0,mancha:ma.o,/** golpes contra el suelo que faltan por contar: {g:parte,p,v} */golpes:[]};let A=null,iD=0,tH=0,qi=[0,0,0,1],pi=[0,0],hi=0,wi=0;
 const q1=new T.Quaternion(),q2=new T.Quaternion(),p1=new T.Vector3(),Y=new T.Vector3(0,1,0),n_=new T.Vector3();
 /** el suelo alrededor de un punto: altura y hacia dónde se inclina */const llano=(x,z,r)=>{const a=M.alt(x+r,z),b=M.alt(x-r,z),c=M.alt(x,z+r),d=M.alt(x,z-r);n_.set((b-a)/(2*r),1,(d-c)/(2*r)).normalize();return(a+b+c+d)/4};
 S.hay=n=>!!B.g[n]?.es;S.coloca=(x,z,g)=>{S.x=x;S.z=z;S.g=g};S.haz=n=>{};
 /** otra: 0 la primera, 1 la otra, sin poner, la que toque según dónde le pille. La otra de muere_2 no sale en el juego hasta que se arregle: ya tumbado, la pierna derecha le da una patada (1,45 a 1,80 s) */S.otra=undefined;S.empieza=(n,x,z,g)=>{const s_=sin(x*127.1+z*311.7)*43758.5,nb=B.g[n+'b']&&(S.otra??(n!=='muere_2'&&s_-Math.floor(s_)>.5))?n+'b':n,q=B.g[nb];S.cual=nb;A=TR[nb]??={es:lee16(q.es),xi:lee16(q.xi),da:q.da,q,...MUERTE[n]};S.coloca(x,z,g);S.ys=M.alt(x,z);S.ges={nom:n,g:q,ritmo:1,t:0,alto:true};S.golpes.length=0;iD=0;tH=0;const h=un.her_.value[0];h.set(...A.her,.045);un.her_.value[1].w=min(un.her_.value[1].w,.07);ma.u.r_.value=0;ma.o.visible=false;ma.puesta=false;return q};
 /** de su sitio en el gesto al mundo */const mundo=(x,z)=>[S.x+(x*cos(S.g)+z*sin(S.g))*Kt,S.z+(-x*sin(S.g)+z*cos(S.g))*Kt];
 S.paso=dt=>{const g=S.ges;if(!g)return;g.t+=dt;const t=g.t;for(;iD<A.da.length&&A.da[iD][0]<=t;iD++){const[,k,x,z,v_]=A.da[iD],[X,Z]=mundo(x,z);S.golpes.push({g:k,p:new T.Vector3(X,M.alt(X,Z),Z),v:v_});if(k<4)un.bar_.value=min(.80,un.bar_.value+.07)}
  // la herida se abre y empapa la ropa; y cuando ya está en el suelo, la mancha
  {const h=un.her_.value[0],u=t;h.w=.05+.075*ss(0,.5,u)+.085*(1-exp(-max(0,u-.4)/3.2));un.san_.value=max(un.san_.value,min(.62,.30*ss(0,.4,u)+.32*(1-exp(-max(0,u-.6)/3))))}
  const[an,mc]=A.man||[0,0],tm=g.g.golpe+.35-an;if(t>tm){if(!ma.puesta){ma.puesta=true;sitio(A.sue,v);const x=v[0],z=v[2],p=ma.o.geometry.attributes.position;ma.o.position.set(x,0,z);ma.o.rotation.y=0;for(let i=0;i<p.count;i++)p.setY(i,M.alt(x+p.getX(i),z+p.getZ(i))+.004);p.needsUpdate=true;ma.o.geometry.computeVertexNormals();ma.o.geometry.computeBoundingSphere();ma.u.se_.value=(x*3.1+z*1.7)%9;ma.o.visible=true}const u=t-tm;ma.u.r_.value=(.15+mc*.5)*ss(0,.8,u)+(.32-mc*.3)*(1-exp(-u/5))}};
 /** un punto de su piel (en reposo) → el mundo */const sitio=(r,s)=>{const b=A.b;qrot(s,0,S.G,b*4,r[0]-CR[b*3],r[1]-CR[b*3+1],r[2]-CR[b*3+2]);s[0]=S.x+(s[0]+S.X[b*3])*Kt;s[1]=S.ys+(s[1]+S.X[b*3+1])*Kt;s[2]=S.z+(s[2]+S.X[b*3+2])*Kt;return s};
 /** por dónde entra la hoja en el que lleva la postura s (también antes de caer) */S.donde=(n,s,p)=>{const{her:r,b}=MUERTE[n];qrot(v,0,s.G,b*4,r[0]-CR[b*3],r[1]-CR[b*3+1],r[2]-CR[b*3+2]);return p.set(s.x+(v[0]+s.X[b*3])*Kt,s.ys+(v[1]+s.X[b*3+1])*Kt,s.z+(v[2]+s.X[b*3+2])*Kt)};
 const cuadro=()=>{const f=cl(S.ges.t*30,0,A.q.n-1.001),i=f|0;return[i,f-i]};
 S.asienta=()=>{const[i,k]=cuadro(),f=A.q.ini+i,co=cos(S.g),si=sin(S.g);B.lee(f,0,L);B.lee(f+1,0,Lb);B.av(f,0,o);B.av(f+1,0,ob);for(let j=0;j<NJ;j++){const a=j*4,d=L[a]*Lb[a]+L[a+1]*Lb[a+1]+L[a+2]*Lb[a+2]+L[a+3]*Lb[a+3]<0?-1:1;for(let c=0;c<4;c++)L[a+c]=L[a+c]*(1-k)+Lb[a+c]*d*k;qnor(L,a)}
  Yq[1]=sin(S.g/2);Yq[3]=cos(S.g/2);qmul(L,0,Yq,0,L,0);const x=lp(o.x,ob.x,k),y=lp(o.y,ob.y,k),z=lp(o.z,ob.z,k),X0=x*co+z*si,Z0=-x*si+z*co;E.fk(L,X0,y,Z0,S.G,S.X);
  // de pie, cada uno sobre lo que pisa; tumbado, el cuerpo entero se echa sobre la cuesta
  const w=ss(.62,.24,y),X=S.X,mx=(X[0]+X[9])/2,mz=(X[2]+X[11])/2;let h=llano(S.x+mx*Kt,S.z+mz*Kt,.34);wi=w;{const l=hypot(n_.x,n_.z),a=atan2(l,n_.y)*w;qi=l>1e-5?qeje(n_.z/l,0,-n_.x/l,a):[0,0,0,1]}
  let su_=0;/* de rodillas: lo que haga falta para que ni la rodilla ni la espinilla se metan en el barro */for(const j of[16,19]){const a=j*3,b=a+3;for(const[k,r]of[[0,.072],[.5,.060]]){const x=lp(X[a],X[b],k),y_=lp(X[a+1],X[b+1],k),z=lp(X[a+2],X[b+2],k);su_=max(su_,(M.alt(S.x+x*Kt,S.z+z*Kt)-S.ys)/Kt+r-y_)}}
  if(w<1){let p=0;for(const j of[17,20])p+=M.alt(S.x+X[j*3]*Kt,S.z+X[j*3+2]*Kt)/2;h=lp(p,h,w)}h=(h-S.ys)/Kt;h+=max(0,su_-h)*(1-w);pi=[mx,mz];hi=h;/* y la tela con él */{const e=ss(.80,.62,y)+ss(.40,.20,y);un.pos_.value.set(h+(n_.x*mx+n_.z*mz)/n_.y,-n_.x/n_.y,-n_.z/n_.y,e)}for(let j=0;j<NJ;j++){qrot(v,0,qi,0,X[j*3]-mx,X[j*3+1],X[j*3+2]-mz);X[j*3]=v[0]+mx;X[j*3+1]=v[1]+h;X[j*3+2]=v[2]+mz;qmul(S.G,j*4,qi,0,S.G,j*4);qnor(S.G,j*4)}};
 /** el escudo y el hierro: de la mano a su propia caída */
 const pieza=(D,O,r,k)=>{if(k<=0)return;const[i,u]=cuadro(),a=i*7,b=a+7,P=j=>lp(D[a+j],D[b+j],u)/8000;p1.set(P(0),P(1),P(2));q1.set(D[a+3],D[a+4],D[a+5],D[a+6]).normalize();q2.set(D[b+3],D[b+4],D[b+5],D[b+6]).normalize();q1.slerp(q2,u);const y=p1.y,[x,z]=mundo(p1.x,p1.z),w=ss(.42,.12,y),h=llano(x,z,r);
  q2.setFromAxisAngle(Y,S.g);q1.premultiply(q2);q2.setFromUnitVectors(Y,n_);if(w<1)q2.slerp(new T.Quaternion(),1-w);q1.premultiply(q2);p1.set(x,lp(S.ys+hi*Kt,h,w)+y*Kt,z);if(k>=1){O.position.copy(p1);O.quaternion.copy(q1)}else{O.position.lerp(p1,k);O.quaternion.slerp(q1,k)}};
 S.armas=(es,xi,suelto)=>{if(!S.ges)return;const t=S.ges.t,[se,sx]=A.q.suelta;pieza(A.es,es,.33,ss(.10,.32,t));pieza(A.xi,xi,.24,ss(sx-.02,sx+.09,t));if(t>se&&!suelto.es)suelto.es={o:es,hecho:true};if(t>sx&&!suelto.xi)suelto.xi={o:xi,hecho:true}};
 /** la boca: suelta el aire del golpe, y luego la mandíbula queda floja, casi cerrada */S.boca=()=>{const t=S.ges?.t||0;return .46*ss(0,.07,t)*ss(.75,.22,t)+.30*ss(.30,.6,t)*ss(1.5,1.0,t)+.07};
 /** al soltar el hierro la mano se abre de verdad; luego se queda floja */S.mano=()=>{const t=S.ges?.t||0,x=A?.q.suelta[1]||0;return .55*ss(x-.05,x+.03,t)*ss(x+.55,x+.15,t)};
 S.deja=()=>{un.pos_.value.w=0;ma.o.visible=false;ma.u.r_.value=0;S.golpes.length=0};S.tira=()=>{ma.o.removeFromParent();ma.tira()};return S}
/** lo que levanta y suena cada parte al dar en el barro. 0 cadera 1 tronco 2 hombro 3 cabeza 4-7 brazos y manos 8, 11 rodillas 9 muslo 10, 13 pies 14 escudo 15 hierro */
const d_=new T.Vector3(),q_=new T.Vector3();
export function salta(L,{P,M,suena,W,vibra}){while(L.length){const{g,p,v}=L.shift(),h=atan2(p.x-W.p.x,p.z-W.p.z),c=cos(h),s=sin(h),barro=(l,f,al=1)=>{q_.set(p.x+c*l,p.y+.03,p.z-s*l);P.barro(q_,d_.set(c*l*3,al,-s*l*3),f)},k=cl(v/2.2,.35,1.5);
 if(g<3){for(const l of[-.20,.20])barro(l,1.5*k);barro(0,.7*k,1.3);P.agua(q_.set(p.x,p.y+.03,p.z),1.1*k);if(g<2)M.pisa?.(p.x,p.z,1.6);/* tres huellas de cuerpo juntas hacían un charco liso con la orilla brillante */suena('cuerpo_barro',cl(.5+.35*k,0,1),p);W.golpe({f:.14*k});if(g===1)vibra(16)}
 else if(g===3){for(const l of[-.10,.10])barro(l,.9*k);P.agua(q_.set(p.x,p.y+.03,p.z),.5);suena('cuerpo_barro',.42,p)}
 else if(g===8||g===11){for(const l of[-.08,.08])barro(l,.85*k);P.agua(q_.set(p.x,p.y+.03,p.z),.55*k);M.pisa?.(p.x,p.z,1);suena('cuerpo_barro',.46,p)}
 else if(g===14){for(const l of[-.22,0,.22])barro(l,.75*k);P.agua(q_.set(p.x,p.y+.03,p.z),.7*k);suena('escudo',cl(.30+.22*k,0,.7),p);suena('barro',.5,p)}
 else if(g===15){barro(0,.5*k);suena('hierro',.34,p);suena('barro',.35,p)}
 else barro(0,.32*k)}}
