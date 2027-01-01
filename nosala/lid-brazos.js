// Tus brazos, vistos desde tus ojos: manos y brazos del cuerpo (piel.js), con venas, uñas sucias, barro y sangre; muñequeras de cuero, el borde de la manga, el escudo en el antebrazo y la espada en el puño.
//   const BR=await brazos(M,{lee,H}); cada cuadro: BR.paso(dt,V,S)   (V = lid-vista.js; S y los demás contratos, en DISENO-LID.md) · BR.suceso(q) con cada suceso de filo.js · BR.tira()
//   BR.o (grupo, en los ojos) · BR.xi, BR.es (espada y escudo de H) · BR.puño(l,p,d) punto y dirección del puño en el mundo · BR.palma(l,p,n) palma y hacia dónde mira
// Para fabricar (tallar, atar): BR.so.mano[l] = {agarra,abierta,puno,nervio,prisa} de 0 a 1, como en piel.js, y además  dedos:[índice, corazón, anular, meñique, pulgar] (más, se cierran; menos, se estiran) con  suelta (0…1)
//   y BR.lleva(l,{p,f,n,codo}) pone la palma de una mano donde se diga (en el mundo): p palma, f hacia dónde van los dedos, n hacia dónde mira la palma. BR.lleva(l,null) la devuelve
//   BR.enBarro({x,z,g}) deja la espada tirada en el barro (null, vuelve al puño): de ahí la coge el gesto 'coge'
// Cómo va: una postura son 15 números (puño, hoja, giro y empuje del pecho, escudo). El reposo y la guardia respiran; cada golpe es un camino de seis posturas; los brazos salen de ahí por huesos.
// La hoja manda, y la muñeca se acomoda: el filo va siempre en el plano del antebrazo, y si el ángulo no le cabe a una muñeca de verdad, la espada bascula dentro del puño.
import * as T from 'three';import {abre} from './datos.js';import {armario} from './lid-ropa.js';import {RUIDO,LUCES,LUZ_PIEL} from './lid-piel.js';import {dedos} from './dedos.js';import {mios} from './lid-vivo.js';
const V3=T.Vector3,Q4=T.Quaternion,{sin,cos,abs,min,max,exp,hypot,PI,atan2,acos,sign,round,floor}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const NH=36,DED=15,LA=['L','R'];
// juntas del cuerpo en reposo (datos/mov.json): hombro, codo y muñeca. El cuerpo mira a +z y su izquierda es +x
const JU={L:{h:[.196,1.378,-.012],c:[.353,1.193,.016],m:[.478,1.064,.204]},R:{h:[-.168,1.378,-.012],c:[-.334,1.173,.014],m:[-.479,1.064,.204]}};
const azar=n=>()=>(n=(n*16807)%2147483647)/2147483647;
// ---------- pintura ----------
const textura=(d,w,h,rep)=>{const t=new T.DataTexture(d,w,h);t.wrapS=t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,w,h);x.lineCap=x.lineJoin='round';return x},rojo=x=>{const{width:w,height:h}=x.canvas,d=x.getImageData(0,0,w,h).data,f=new Float32Array(w*h);for(let i=0;i<f.length;i++)f[i]=d[i*4]/255;return f};
const alisa=(f,w,h,r)=>{const g=new Float32Array(f.length);for(let n=0;n<2;n++){for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++)s+=f[y*w+cl(x+k,0,w-1)];g[y*w+x]=s/(2*r+1)}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++)s+=g[cl(y+k,0,h-1)*w+x];f[y*w+x]=s/(2*r+1)}}return f};
/** venas, tendones y vello del dorso y el antebrazo, vistos en plano. u: hacia el pulgar, ±7 cm · v: de −28 cm (codo) a +21 (dedos). RG pendiente · B azul de la vena · A vello */
const DU=.07,DV=[-.28,.21];
function dorso(nud){const W=512,H=768,X=u=>(u+DU)/(2*DU)*W,Y=v=>(v-DV[0])/(DV[1]-DV[0])*H,R=azar(911),x=lienzo(W,H),te=lienzo(W,H),pe=lienzo(W,H);
 const linea=(c,P,g,col)=>{c.strokeStyle=col;c.lineWidth=g;c.beginPath();c.moveTo(X(P[0][0]),Y(P[0][1]));for(let i=1;i<P.length-1;i++){const a=P[i],b=P[i+1];c.quadraticCurveTo(X(a[0]),Y(a[1]),X((a[0]+b[0])/2),Y((a[1]+b[1])/2))}const z=P[P.length-1];c.lineTo(X(z[0]),Y(z[1]));c.stroke()};
 const vena=(P,g,k=1)=>{const Q=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<4;j++){const t=j/4;Q.push([lp(P[i][0],P[i+1][0],t)+(R()-.5)*.0042,lp(P[i][1],P[i+1][1],t)+(R()-.5)*.003])}Q.push(P[P.length-1]);x.globalCompositeOperation='lighten';for(const[e,c]of[[1.9,.16],[1.45,.36],[1.05,.62],[.68,.84],[.36,1]]){const q=round(255*c*k);linea(x,Q,g*e*W/.14*.001,`rgb(${q},0,0)`)}};
 const n=nud;// nudillos [u,v]: índice, corazón, anular, meñique
 const en=(i,j,t,b=0)=>[lp(n[i][0],n[j][0],t),lp(n[i][1],n[j][1],t)-b];
 const a=en(0,1,.5,.012),b=en(1,2,.5,.010),c=en(2,3,.5,.012);
 vena([a,[a[0]+.001,.066],[.010,.040],[.018,.014],[.026,-.02],[.030,-.07],[.026,-.13],[.014,-.19],[.016,-.27]],3.5);
 vena([b,[b[0]+.002,.064],[-.004,.050],[.004,.036],[.012,.030]],3);vena([c,[c[0]+.003,.070],[-.016,.048],[-.019,.020],[-.024,-.01],[-.030,-.05],[-.026,-.11],[-.034,-.18],[-.030,-.27]],3.4);
 vena([[-.004,.050],[-.012,.054],[-.017,.050]],2.4,.8);vena([[-.019,.020],[-.008,.012],[.004,.000],[.018,-.018]],2.7,.85);vena([[.026,-.13],[.008,-.112],[-.006,-.085],[-.028,-.06]],3,.9);vena([[.002,.004],[-.002,-.03],[.004,-.06],[-.004,-.084]],2.3,.7);vena([[.030,-.07],[.044,-.10],[.050,-.15],[.046,-.22]],2.8,.8);vena([[-.026,-.11],[-.012,-.15],[.004,-.17],[.014,-.19]],2.4,.75);vena([[.034,.030],[.026,.016],[.022,-.004]],2.5,.75);
 for(let i=0;i<4;i++){const q=n[i];vena([[q[0]+.004,q[1]-.012],[q[0]+.007,q[1]+.006],[q[0]+.006,q[1]+.022]],1.8,.5)}
 // tendones: del nudillo a la muñeca
 te.globalCompositeOperation='lighten';for(let i=0;i<4;i++){const P=[[n[i][0],n[i][1]-.004],[lp(n[i][0],(1.5-i)*.007,.5),.055],[(1.5-i)*.0055,.012],[(1.5-i)*.004,-.02]];for(const[g,q]of[[7,60],[5,120],[3,190],[1.4,255]])linea(te,P,g*W/.14*.001,`rgb(${q},0,0)`)}
 // vello: hacia el meñique y hacia la mano, ralo en el dorso
 const pelo=(u,v,k)=>{const l=.006+R()*.010,an=-.9+R()*.9,q=round(70+150*R()*k);pe.strokeStyle=`rgb(${q},0,0)`;pe.lineWidth=.8+R()*.5;pe.beginPath();pe.moveTo(X(u),Y(v));const du=sin(an)*l,dv=cos(an)*l*.9;pe.quadraticCurveTo(X(u+du*.4+.001),Y(v+dv*.6),X(u+du),Y(v+dv));pe.stroke()};
 for(let i=0;i<3600;i++){const v=lp(-.28,.02,R());pelo((R()-.5)*.13,v,ss(.03,-.08,v))}for(let i=0;i<260;i++)pelo((R()-.62)*.06,lp(.005,.075,R()),.5);for(let i=0;i<4;i++)for(let k=0;k<26;k++)pelo(n[i][0]+(R()-.5)*.012,n[i][1]+.008+R()*.018,.45);
 const ve=alisa(rojo(x),W,H,2),tn=alisa(rojo(te),W,H,4),pl=rojo(pe),D=new Uint8Array(W*H*4),h=(i,j)=>{const k=cl(j,0,H-1)*W+cl(i,0,W-1);return ve[k]*.00125+tn[k]*.0009+pl[k]*.00005},eu=2*.14/W,ev=2*(DV[1]-DV[0])/H;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;D[k*4]=cl(.5+.7*(h(i+1,j)-h(i-1,j))/eu)*255;D[k*4+1]=cl(.5+.7*(h(i,j+1)-h(i,j-1))/ev)*255;D[k*4+2]=ve[k]*255;D[k*4+3]=pl[k]*255}
 return textura(D,W,H)}
/** cuero de la muñequera, dada la vuelta entera (u) y del puño al codo (v). RG relieve · B tono · A brillo (rugosidad) */
const CU=[768,384],REM=9;
function cuero(){const[W,H]=CU,R=azar(4242),g=lienzo(W,H),b=lienzo(W,H),z=(i,j)=>[i*W,j*H];
 // g: lo que se hunde (dibujo grabado, grietas, rayas) · b: lo que sobresale (puntadas, cordón)
 const tr=(c,P,w,q)=>{c.strokeStyle=`rgb(${q},0,0)`;c.lineWidth=w;c.beginPath();P.forEach((p,i)=>i?c.lineTo(...z(...p)):c.moveTo(...z(...p)));c.stroke()};
 g.globalCompositeOperation='lighten';
 for(const v of[.085,.915,.225,.775])tr(g,[[0,v],[1,v]],2.6,190);
 // olas corridas entre las dos rayas de cada borde, y una fila de palmas en medio
 for(const[v0,s]of[[.155,1],[.845,-1]])for(let k=0;k<22;k++){const u=(k+.5)/22;g.strokeStyle='rgb(170,0,0)';g.lineWidth=2.4;g.beginPath();for(let i=0;i<=16;i++){const a=i/16*PI*2.6,r=9*(1-i/20),x=u*W+cos(a)*r,y=v0*H+s*sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.lineTo((u+.5/22)*W,(v0+.045*s)*H);g.stroke()}
 // arrugas de doblar la muñeca y rayas de uso
 for(let i=0;i<150;i++){const u=R(),v=R(),l=.02+R()*.07,q=round(40+R()*90);let P=[[u,v]];for(let k=0;k<4;k++)P.push([P[k][0]+l*.35*(R()-.2),P[k][1]+(R()-.5)*.05]);tr(g,P,.8+R()*1.4,q)}
 for(let i=0;i<26;i++){const u=R(),v=.2+R()*.6,a=R()*3;tr(g,[[u,v],[u+cos(a)*.04*R(),v+sin(a)*.14*R()]],1+R()*1.6,150+R()*100)}
 b.globalCompositeOperation='lighten';
 // puntadas dobles en los bordes
 for(const v of[.038,.962])for(let u=0;u<1;u+=.0165)tr(b,[[u,v-.004],[u+.0095,v+.004]],4,230);
 // por dentro del brazo, abierto y atado con un cordón en zigzag
 const xz=.5,an=.045;const hue=(u,v)=>{for(let j=round((v-.03)*H);j<(v+.03)*H;j++)for(let i=round((u-.014)*W);i<(u+.014)*W;i++);};
 g.fillStyle='rgb(255,0,0)';g.beginPath();for(let k=0;k<=20;k++){const v=k/20;g.lineTo((xz-.012-.006*sin(v*9))*W,v*H)}for(let k=20;k>=0;k--){const v=k/20;g.lineTo((xz+.012+.006*sin(v*7+1))*W,v*H)}g.fill();
 for(let k=0;k<6;k++){const v=.10+k*.16;tr(b,[[xz-an,v],[xz+an,v+.08]],7,255);tr(b,[[xz+an,v+.005],[xz-an,v+.085]],7,215)}
 const G=alisa(rojo(g),W,H,1),B=alisa(rojo(b),W,H,1),ru=(()=>{const q=[];for(const n of[24,64,170]){const m=round(n*H/W),f=new Float32Array(n*m).map(()=>R());q.push((x,y)=>{x=x/W*n;y=y/H*m;const i=floor(x),j=floor(y),a=x-i,c=y-j,s=a*a*(3-2*a),t=c*c*(3-2*c),k=(i,j)=>f[((j%m+m)%m)*n+(i%n+n)%n];return lp(lp(k(i,j),k(i+1,j),s),lp(k(i,j+1),k(i+1,j+1),s),t)})}return q})();
 const D=new Uint8Array(W*H*4),A=new Float32Array(W*H),N=[0,1,2].map(q=>{const f=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)f[j*W+i]=ru[q](i,j);return f});
 const rem=(i,j)=>{const u=i/W,v=j/H,x=(u*REM%1-.5)/REM*W;let r=0;for(const w of[.30,.70]){const d=hypot(x,(v-w)*H)/8.5;r=max(r,d<1?Math.sqrt(1-d*d):0)}return r};
 for(let k=0;k<A.length;k++)A[k]=-G[k]*.55+B[k]*.75+N[0][k]*.7+N[1][k]*.28+N[2][k]*.20+rem(k%W,floor(k/W))*1.5;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,q=(a,c)=>A[cl(j+c,0,H-1)*W+(i+a+W)%W],dx=(q(1,0)-q(-1,0))*.9,dy=(q(0,1)-q(0,-1))*.9,r=rem(i,j),bo=ss(.10,0,min(j/H,1-j/H)),hu=G[k];
  D[k*4]=cl(.5+.32*dx)*255;D[k*4+1]=cl(.5+.32*dy)*255;D[k*4+2]=cl(.30+.34*N[0][k]+.20*N[1][k]+.12*N[2][k]-.30*hu+.24*B[k]+.16*bo*N[1][k])*255;D[k*4+3]=cl(lp(.62-.16*N[0][k]+.22*hu-.10*bo,.34+.3*N[2][k],r>0?1:0))*255}
 return textura(D,W,H,true)}
// ---------- barro y sangre, los mismos en la piel, el cuero, la tela y todo lo que lleve ----------
const SUCIO=`uniform vec2 suc;varying vec3 vCu;varying vec4 vAr;float bar_=0.,alt_=0.,sec_=0.,san_=0.,pel_=0.,gor_=0.;
void sucia(vec3 p,float junta){vec3 ej=vec3(p.x>0.?.48:-.48,-.5,.72);vec3 q=p-ej*dot(p,ej)*.62;/* corrido a lo largo del brazo */float a=rui(q*24.+3.),b=rui(q*71.),c=rui(p*190.),d=rui(p*480.),e=rui(p*31.+20.);float n=a*.48+b*.29+c*.15+d*.08;
 float pun=smoothstep(-.03,.17,vAr.y),k=suc.x*(.50+.62*pun)+junta*.42*suc.x-.10;
 float grano=smoothstep(.70-.20*suc.x,.80-.16*suc.x,rui(p*330.+5.)*.60+rui(p*800.)*.40)*smoothstep(.30,.62,a*.4+e*.6)*smoothstep(0.,.12,suc.x);
 bar_=max(smoothstep(-.08,.17,k-n+.16*(d-.5)+.10*(c-.5)),grano*.75);gor_=grano;alt_=smoothstep(-.14,.24,k-a*.52-b*.33-.08)*(.0005+.0011*c);pel_=suc.x*(.30+.55*smoothstep(.25,.75,e*.55+b*.45)+.5*junta);
 sec_=smoothstep(.30,.70,a*.35+e*.45+.20*c+.22*(1.-suc.x));
 float g=rui(q*vec3(27.)+41.),h=rui(p*98.+13.),i=rui(p*300.+3.);san_=smoothstep(.0,.10,suc.y*(p.x<0.?1.:.62)*(.62+.5*pun)-(.60*g+.28*h+.12*i)*.98-.02);san_=max(san_,smoothstep(.76-.10*suc.y,.82-.10*suc.y,rui(p*vec3(210.)+7.)*.7+.3*i)*smoothstep(.3,.6,h)*smoothstep(.02,.2,suc.y));}
vec3 tinta(vec3 c,vec3 p){float f=rui(p*330.);vec3 sucio=mix(vec3(.026,.019,.014),vec3(.115,.086,.060),sec_)*(.70+.55*f);c=mix(c,c*.45+vec3(.030,.022,.015),min(.85,pel_*.80));c=mix(c,sucio,bar_*.93);return mix(c,mix(vec3(.110,.007,.004),vec3(.035,.004,.003),smoothstep(.3,.9,rui(p*140.)*.6+.4*san_)),san_*.92);}
mat3 marco(vec3 p,vec3 n,vec2 uv){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,n),b=cross(n,q0),X=a*s0.x+b*s1.x,Y=a*s0.y+b*s1.y;float d=max(dot(X,X),dot(Y,Y)),k=d==0.?0.:inversesqrt(d);return mat3(X*k,Y*k,n);}
float basto(float r){r=mix(r,mix(.36,.93,max(sec_,gor_)),bar_);return mix(r,.24,san_);}
/* el bulto sale solo de lo gordo: lo menudo, con derivadas de pantalla, chispea */float grueso(vec3 p){vec3 w=fwidth(p);return alt_*smoothstep(.0026,.0007,max(w.x,max(w.y,w.z)));}
vec3 empuja(vec3 n,vec3 p,float h){vec3 X_=dFdx(p),Y_=dFdy(p),A_=cross(Y_,n),B_=cross(n,X_);float d_=dot(X_,A_);vec3 g=dFdx(h)*A_+dFdy(h)*B_;float l=length(g),m=abs(d_)*.62;if(l>m)g*=m/l;return normalize(abs(d_)*n-sign(d_)*g);}`;
export async function brazos(M,{lee,H}={}){
 const AR=await armario(M,lee),PI_=AR.piel,D=await abre(lee,'lid-piel'),G0=D.geo('piel'),{conPiel,fondo,tHue}=M.piel,ma=D.ind.manos,mu=D.ind.muñeca,hu=D.ind.huesos,h_=n=>hu.indexOf(n),v3=a=>new V3().fromArray(a);
 // las dos hojas de la piel ya están en la tarjeta: se piden prestadas
 const pre=PI_.suelto(),mapa=pre.o.material.map,mapaN=pre.o.material.normalMap;pre.tira();const vivas=dedos(ma,mu,hu,D.ind),tex2=tHue((NH+2*DED)*3),Z=tex2.image.data,Mz=new Float32Array(NH*12);
 // ---------- lo que no cambia de cada brazo ----------
 const A={};for(const l of LA){const j=JU[l],h=v3(j.h),c=v3(j.c),m=v3(mu[l]),a=c.clone().sub(h),b=m.clone().sub(c),q=vivas.H[l],ag=v3(ma[l].agarre),ad=v3(ma[l].agarre.slice(3)).normalize();
  A[l]={l,s:l==='L'?-1:1,h,c,m,l1:a.length(),l2:b.length(),da:a.normalize().clone(),db:b.normalize().clone(),fd:v3(q.fd),pal:v3(q.pal),tr:v3(q.tr),ag,ad,ia:[h_('upperarm01.'+l),h_('upperarm02.'+l)],ib:[h_('lowerarm01.'+l),h_('lowerarm02.'+l)],iw:h_('wrist.'+l),is:h_('shoulder01.'+l),
   // estado
   S:new V3(),E:new V3(),W:new V3(),Q:new Q4(),Qf:new Q4(),Qa:new Q4(),dp:new V3(),dv:new V3(),dq:new Q4(),libre:0,modo:''}}
 const mat=new T.Matrix4(),bx=new V3(),by=new V3(),bz=new V3();
 /** giro que lleva la terna (d, h casi perpendicular) */
 const terna=(o,d,h)=>{bx.copy(d).normalize();by.copy(h).addScaledVector(bx,-h.dot(bx)).normalize();bz.crossVectors(bx,by);return o.setFromRotationMatrix(mat.makeBasis(bx,by,bz))};
 for(const l of LA){const a=A[l],H0=new V3().crossVectors(a.da,a.db);a.qa=terna(new Q4(),a.da,H0).invert();a.qb=terna(new Q4(),a.db,H0).invert();a.qg=terna(new Q4(),a.ad,a.db).invert();a.qm=terna(new Q4(),a.fd,a.pal).invert();a.gr=a.ag.clone().sub(a.m)}
 // ---------- la malla de la piel: solo brazos, sin vértices de más; detrás, los triángulos de la sombra ----------
 const G=new T.BufferGeometry(),todo=G0.index.array,tr={};{const de=(L,f)=>{const o=[];for(const[k,a,c]of L)if(f(k))for(let i=0;i<c;i++)o.push(todo[a+i]);return o},si=k=>k==='hombros'||k==='brazos'||k==='manos';const ce=de(D.ind.grupos,si),so=de(D.ind.sombra,si),mp=new Map(),vs=[];const ix=[...ce,...so].map(v=>{let k=mp.get(v);if(k===undefined){mp.set(v,k=vs.length);vs.push(v)}return k});tr.cerca=[0,ce.length];tr.sombra=[ce.length,so.length];
  for(const k of['position','normal','uv','aQ','aI','aW']){const a=G0.attributes[k],n=a.itemSize,z=new a.array.constructor(vs.length*n);vs.forEach((v,i)=>{for(let c=0;c<n;c++)z[i*n+c]=a.array[v*n+c]});G.setAttribute(k,new T.BufferAttribute(z,n,a.normalized))}
  // aR: u y v del dorso, cuánto es dorso, y por dónde va del último hueso del dedo (0 en la juntura, 1 en la punta; −1 si no es dedo)
  const P=G.attributes.position,N=G.attributes.normal,I=G.attributes.aI.array,W=G.attributes.aW.array,aR=new Float32Array(vs.length*4),p=new V3(),n=new V3(),q=new V3();
  for(let i=0;i<vs.length;i++){p.fromBufferAttribute(P,i);n.fromBufferAttribute(N,i);const a=A[p.x>0?'L':'R'],l=a.l,d=q.subVectors(p,a.m),fv=d.dot(a.fd),bv=d.dot(a.db);aR[i*4]=d.dot(a.tr);aR[i*4+1]=fv>0?fv:bv;aR[i*4+2]=-n.dot(a.pal);let k=0;for(let c=1;c<4;c++)if(W[i*4+c]>W[i*4+k])k=c;const e=I[i*4+k]-NH-(l==='R'?DED:0);aR[i*4+3]=-1;if(e>=0&&e%3===2){const j=ma[l].j,b=v3(j[e]).sub(v3(j[e-1])),L=b.length();aR[i*4+3]=p.sub(v3(j[e])).dot(b)/L/.024}}
  /* de ti solo se ven los brazos: la carne del hombro va con el brazo, no con un pecho que no está */for(let i=0;i<vs.length;i++){const a=A[P.getX(i)>0?'L':'R'],t=p.fromBufferAttribute(P,i).sub(a.h).dot(a.da);if(t>.10)continue;const m=round(255*(1-ss(.0,.075,t)));I.set([a.ia[0],a.is,0,0],i*4);W.set([255-m,m,0,0],i*4);/* y bajo la manga se recoge: no asoma al alargarse */p.addScaledVector(a.da,-t);const k=lp(min(1,.034/p.length()),1,ss(.055,.105,t));p.multiplyScalar(k).addScaledVector(a.da,t).add(a.h);P.setXYZ(i,p.x,p.y,p.z)}
  G.setAttribute('aR',new T.BufferAttribute(aR,4));G.setIndex(ix)}
 const nud=[3,6,9,12].map(k=>{const q=v3(ma.L.j[k]).sub(A.L.m);return[q.dot(A.L.tr),q.dot(A.L.fd)]});
 const un={/** luz de relleno: el cielo y el agua, al mirarse las manos de espaldas al sol */rell:{value:0},suc:{value:new T.Vector2(.4,0)},tDo:{value:dorso(nud)},tCu:{value:cuero()},porN:PI_.un.por},V_=`#include <common>\nattribute vec4 aR;varying vec3 vCu;varying vec4 vAr;`;
 const mPiel=conPiel(new T.MeshStandardMaterial({map:mapa,normalMap:mapaN,normalScale:new T.Vector2(1.15,1.15),metalness:0,roughness:1,envMapIntensity:1.1,side:2}),'lid-brazos-piel',tex2,{f:s=>{Object.assign(s.uniforms,un);
  s.vertexShader=s.vertexShader.replace('#include <common>',V_+'attribute vec4 aQ;varying vec4 vTe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCu=position;vTe=aQ*vec4(6.375,255.,1.,1.);vAr=aR;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n#define PIEL_ 1.\nvarying vec4 vTe;uniform sampler2D porN,tDo;uniform float rell;float fino_=0.,ven_=0.,una_=0.;vec3 nBla=vec3(0.);vec4 dor_;'+RUIDO+SUCIO)
   .replace('#include <lights_physical_pars_fragment>',LUZ_PIEL).replace('#include <lights_fragment_begin>',LUCES)
   .replace('#include <map_fragment>',`#include <map_fragment>
vec4 rel=texture2D(normalMap,vNormalMapUv);float r1=rui(vCu*17.),r2=rui(vCu*61.);
{float dd=smoothstep(.05,.55,vAr.z),pp=smoothstep(.15,.7,-vAr.z)*smoothstep(-.02,-.06,vAr.y);vec2 uv=vec2(vAr.x/${(2*DU).toFixed(3)}+.5,(vAr.y+${(-DV[0]).toFixed(3)})/${(DV[1]-DV[0]).toFixed(3)});dor_=texture2D(tDo,pp>.0?vec2(1.-uv.x,uv.y):uv);ven_=max(dd,pp*.7);dor_.a*=max(dd,.35*smoothstep(-.35,.1,vAr.z));}
// carne: más roja en nudillos y yemas, algo curtida en el dorso; la vena, azulada
vec3 pi_=diffuseColor.rgb*(.90+.16*r1+.08*r2);pi_*=mix(vec3(.96,.80,.72),vec3(.78,.66,.55),smoothstep(-.3,.4,vAr.z));pi_=mix(pi_,pi_*vec3(.80,.86,.94),dor_.b*ven_*.75);
if(vAr.w>-.5){float y=smoothstep(.2,.8,vAr.w);pi_*=mix(vec3(1.),vec3(1.10,.86,.80),y*.7);una_=smoothstep(.30,.42,vAr.w)*smoothstep(.72,.86,vAr.z);fino_=.10;}
pi_*=1.-.62*dor_.a;pi_=mix(vec3(dot(pi_,vec3(.3,.59,.11))),pi_,.84);
float hon=1.-smoothstep(.55,1.,rel.b);
sucia(vCu,(vAr.w>-.5?.35*smoothstep(.5,.2,abs(vAr.w-.62)):0.)+1.6*length(rel.xy-.5)+.5*(1.-vTe.w));bar_*=1.-.75*una_;san_*=1.-.5*una_;
diffuseColor.rgb=tinta(pi_,vCu);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=basto(clamp(mix(rel.b,.42,.35)+.12*(r2-.5)-.10*una_,.26,.85));')
   .replace('#include <normal_fragment_maps>',`{vec3 mN=vec3(rel.xy*2.-1.,0.),n0=normal;mN.xy*=normalScale*(1.-.6*bar_);vec4 pN=texture2D(porN,vNormalMapUv*vTe.y);mN.xy+=(pN.xy*2.-1.)*.42*(1.-bar_)*(1.-una_);diffuseColor.rgb*=.94+.12*pN.a;mN.z=sqrt(max(.05,1.-dot(mN.xy,mN.xy)));normal=normalize(tbn*mN);
 mat3 tg=marco(-vViewPosition,normal,vAr.xy);vec2 gr=(dor_.rg-.5)/.7*ven_*(1.-.7*bar_);normal=normalize(normal-(tg[0]*gr.x+tg[1]*gr.y)*faceDirection);normal=empuja(normal,-vViewPosition,grueso(vCu)*faceDirection);nBla=(n0-normal)*.45;}`)
   // el vello y la pelusa se encienden a contraluz por el borde
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{reflectedLight.indirectSpecular*=vTe.w*vTe.w*.9;reflectedLight.indirectDiffuse*=mix(vec3(.60,.46,.42),vec3(1.),vTe.w)*(1.+rell);
#if NUM_DIR_LIGHTS>0
 vec3 Vv=normalize(vViewPosition),Ls=directionalLights[0].direction;float bo=pow(1.-saturate(dot(normalize(vNormal)*faceDirection,Vv)),3.5),co=pow(saturate(-dot(Vv,Ls)*.5+.5),3.);reflectedLight.directDiffuse+=directionalLights[0].color*vec3(.55,.36,.22)*bo*co*(1.-.7*bar_)*.16*smoothstep(-.25,.25,dot(normalize(vNormal)*faceDirection,Ls));
#endif
}`)}});
 const mP=new T.Mesh(G,mPiel);mP.name='brazos';mP.frustumCulled=false;mP.castShadow=mP.receiveShadow=true;mP.customDepthMaterial=fondo(tex2);mP.onBeforeRender=()=>G.setDrawRange(...tr.cerca);mP.onBeforeShadow=()=>G.setDrawRange(...tr.sombra);G.setDrawRange(...tr.cerca);
 // ---------- lo que lleva puesto: muñequeras de cuero y manga corta de lino. Se hacen sobre la piel que tienen debajo ----------
 const GA=new T.BufferGeometry();{const P=G.attributes.position,I=G.index.array,W=G.attributes.aW.array,B=G.attributes.aI.array,ps=[],uv=[],ar=[],ai=[],aw=[],ix=[],a=new V3(),b=new V3(),c=new V3(),e1=new V3(),e2=new V3(),q=new V3(),t_=new V3(),o=new V3(),r=new V3();
  for(const l of LA){const br=A[l],T_=[];for(let i=0;i<tr.cerca[1];i+=3)if(P.getX(I[i])*(l==='L'?1:-1)>.14)T_.push(I[i],I[i+1],I[i+2]);
   const cae=()=>{let m=1e9,w=-1;for(let i=0;i<T_.length;i+=3){a.fromBufferAttribute(P,T_[i]);if(a.distanceToSquared(o)>.012)continue;b.fromBufferAttribute(P,T_[i+1]);c.fromBufferAttribute(P,T_[i+2]);e1.subVectors(b,a);e2.subVectors(c,a);q.crossVectors(r,e2);const d=e1.dot(q);if(abs(d)<1e-14)continue;t_.subVectors(o,a);const u=t_.dot(q)/d;if(u<-.001||u>1.001)continue;t_.cross(e1);const v=r.dot(t_)/d;if(v<-.001||u+v>1.001)continue;const k=e2.dot(t_)/d;if(k>.004&&k<m){m=k;w=T_[i+(u>.5?1:v>.5?2:0)]}}return[m,w]};
   /** un tubo sobre la piel: p0 y eje, corte x (hacia el dorso), filas [t, cuánto sale, v] y vueltas */
   const tubo=(p0,eje,dor,F,n,tipo,{lisa=2,extra=null}={})=>{const X=dor.clone().addScaledVector(eje,-dor.dot(eje)).normalize(),Y=new V3().crossVectors(eje,X),b0=ps.length/3;let ult=null;const R_=[];
    for(const[t,s,v]of F){const k=t.toFixed(4);if(!ult||ult[0]!==k){const f=[];for(let i=0;i<n;i++){const g=i/n*2*PI;o.copy(p0).addScaledVector(eje,t);r.copy(X).multiplyScalar(cos(g)).addScaledVector(Y,sin(g));f.push(cae())}for(let i=0;i<n;i++)if(f[i][0]>.075){const z=f.filter(x=>x[0]<.075).map(x=>x[0]);f[i][0]=z.length?z.reduce((a,b)=>a+b)/z.length:.045;if(f[i][1]<0)f[i][1]=f.find(x=>x[1]>=0)?.[1]??T_[0]}let h=f.map(x=>x[0]);const h0=h;for(let k=0;k<lisa;k++)h=h.map((x,i)=>(h[(i+n-1)%n]+2*x+h[(i+1)%n])/4);h=h.map((x,i)=>max(x,h0[i]));ult=[k,h,f.map(x=>x[1])]}R_.push([t,s,v,ult[1],ult[2]])}
    R_.forEach(([t,s,v,h,w])=>{for(let i=0;i<=n;i++){const k=i%n,g=i/n*2*PI,rr=h[k]+s+(extra?extra(t,g):0);o.copy(p0).addScaledVector(eje,t).addScaledVector(X,cos(g)*rr).addScaledVector(Y,sin(g)*rr);ps.push(o.x,o.y,o.z);uv.push(i/n,v);const d=q.subVectors(o,br.m);ar.push(d.dot(br.tr),d.dot(br.db),1,tipo);if(tipo){/* la manga va entera con el brazo, y la sisa se alarga hacia atrás, hasta tu hombro (huesos): con los pesos de la piel, los del pecho se quedaban atrás y al estirarte salían picos */const m_=round(255*(1-ss(.02,.075,t)));ai.push(br.ia[0],br.is,0,0);aw.push(255-m_,m_,0,0)}else for(let c=0;c<4;c++){ai.push(B[w[k]*4+c]);aw.push(W[w[k]*4+c])}}});
    for(let j=0;j<R_.length-1;j++)for(let i=0;i<n;i++){const x=b0+j*(n+1)+i,y=x+n+1;ix.push(x,x+1,y,x+1,y+1,y)}};
   // muñequera: del hueso de la muñeca a media caña
   const ej=br.db.clone().negate(),dr=br.pal.clone().negate(),t0=.020,t1=.112,F=[[t0+.002,.0002,0],[t0,.0020,.0],[t0,.0046,.012],[t0+.0015,.0058,.03]];for(let k=1;k<9;k++){const t=lp(t0+.004,t1-.004,k/9);F.push([t,.0044+.0006*sin(k*2.1),lp(.05,.95,k/9)])}F.push([t1-.0015,.0060,.97],[t1,.0046,.988],[t1,.0020,1],[t1-.002,.0002,1]);
   tubo(br.m,ej,dr,F,36,0,{lisa:3});
   // la manga: del hombro a medio brazo, ancha, con pliegues y el dobladillo cosido
   const em=br.da.clone(),pl=(t,g)=>{const k=ss(.02,.13,t);return k*(.010+.0055*sin(g*5+(l==='L'?.6:2.1)+t*9)+.0035*sin(g*9+1.3-t*14)+.004*sin(g*2+3.))},Fm=[];const LM=.026/* llega casi al codo: más corta, el brazo parecía un tubo */;for(let k=0;k<=9;k++)Fm.push([lp(.015,.128+LM,k/9),.0055,lp(.015,.128,k/9)]);Fm.push([.1285+LM,.0075,.1285],[.133+LM,.0082,.133],[.1365+LM,.0065,.1365],[.1365+LM,.0035,.1365],[.120+LM,.0030,.120]);
   tubo(br.h,em,new V3(0,.4,1),Fm,40,1,{lisa:2,extra:pl})}
  GA.setAttribute('position',new T.BufferAttribute(new Float32Array(ps),3));GA.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));GA.setAttribute('aR',new T.BufferAttribute(new Float32Array(ar),4));GA.setAttribute('aI',new T.BufferAttribute(new Uint8Array(ai),4));GA.setAttribute('aW',new T.BufferAttribute(new Uint8Array(aw),4,true));GA.setIndex(ix);GA.computeVertexNormals();
  // la costura del tubo, sin raya: las dos orillas comparten normal
  const N=GA.attributes.normal,m=new Map();for(let i=0;i<N.count;i++){const k=ps.slice(i*3,i*3+3).map(x=>x.toFixed(6)).join();if(m.has(k)){const j=m.get(k);a.fromBufferAttribute(N,i).add(b.fromBufferAttribute(N,j)).normalize();N.setXYZ(i,a.x,a.y,a.z);N.setXYZ(j,a.x,a.y,a.z)}else m.set(k,i)}}
 const mAta=conPiel(new T.MeshStandardMaterial({color:'#fff',roughness:1,metalness:0,envMapIntensity:1.25,side:2}),'lid-brazos-cuero',tex2,{f:s=>{Object.assign(s.uniforms,un);
  s.vertexShader=s.vertexShader.replace('#include <common>',V_+'varying vec2 vHi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvCu=position;vAr=aR;vHi=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vHi;uniform sampler2D tCu;vec4 cu_;float me_=0.,hil=0.;'+RUIDO+SUCIO).replace('#include <lights_fragment_begin>',LUCES)
   .replace('#include <color_fragment>',`#include <color_fragment>
float r1=rui(vCu*21.),r2=rui(vCu*90.);cu_=texture2D(tCu,vHi);vec3 co;
if(vAr.w<.5){co=mix(vec3(.030,.013,.007),vec3(.175,.082,.040),cu_.b*cu_.b*1.35)*(.75+.5*r1);
 vec2 q=vec2((fract(vHi.x*${REM}.)-.5)/${REM}.*${CU[0]}.,(min(abs(vHi.y-.30),abs(vHi.y-.70)))*${CU[1]}.);me_=smoothstep(8.8,7.8,length(q));co=mix(co,mix(vec3(.30,.17,.07),vec3(.62,.40,.17),r2),me_);
 float ce=smoothstep(.055,.030,abs(vHi.x-.5))*smoothstep(.62,.80,cu_.b);co=mix(co,vec3(.20,.135,.080)*(.6+.6*r2),ce);}
else{vec2 u=vec2(vHi.x*.24,vHi.y)/.0011,w=fwidth(u);float cr=mod(floor(u.x)+floor(u.y),2.);hil=(mix(abs(sin(3.1416*u.x)),abs(sin(3.1416*u.y)),cr)-.6)*smoothstep(.8,.3,max(w.x,w.y));float nu=rui(vec3(vHi.x*90.,vHi.y*60.,3.))*.5+rui(vec3(vHi.x*12.,vHi.y*700.,9.))*.5;
 co=vec3(.30,.255,.195)*(.66+.5*nu)*(1.+.4*hil)*(.8+.35*r1);float ra=smoothstep(.0045,.0035,abs(vHi.y-.112));co=mix(co,vec3(.155,.035,.026)*(.7+.6*nu)*(1.+.4*hil),ra);co*=1.-.45*smoothstep(.0012,.0004,abs(vHi.y-.1285));if(!gl_FrontFacing)co*=.5;}
sucia(vCu,vAr.w<.5?.5*(1.-cu_.b):.25);bar_*=1.-.55*me_;diffuseColor.rgb=tinta(co,vCu);me_*=1.-bar_;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=basto(vAr.w<.5?mix(cu_.a,.36+.2*r2,me_):.94);').replace('#include <metalnessmap_fragment>','float metalnessFactor=me_;')
   .replace('#include <normal_fragment_maps>',`if(vAr.w<.5){mat3 tg=marco(-vViewPosition,normal,vHi);vec2 g=(cu_.rg-.5)*2.6*(1.-.5*bar_);normal=normalize(normal-(tg[0]*g.x+tg[1]*g.y)*faceDirection);}
normal=empuja(normal,-vViewPosition,(grueso(vCu)+(vAr.w>.5?hil*.00025+rui(vCu*150.)*.0007:0.))*faceDirection);`)
   // el lino deja pasar la luz del sol
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
if(vAr.w>.5)reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*.10*saturate(-dot(normal,directionalLights[0].direction))*(1.-bar_);
#endif`)}});
 const mA=new T.Mesh(GA,mAta);mA.name='muñequeras y manga';mA.frustumCulled=false;mA.receiveShadow=true;mA.castShadow=true;mA.customDepthMaterial=fondo(tex2);
 // ---------- a escena ----------
 const o=new T.Group(),xi=H.xifos(),es=H.aspis(),hu_=H.estela?.({});o.name='brazos';o.add(mP,mA,xi.o,es.o);M.e.add(o);
 const so={mano:{L:{agarra:1},R:{agarra:1}}},porp=v3(es.porpax||[0,0,-.045]).setZ((es.porpax?.[2]??-.045)*.84),anti=v3(es.antilabe||[-.31,0,-.035]),MED=.52,PUN=(xi.punta?.[0]??.6)-.02;
 // ---------- posturas: [puño x y z · hoja x y z · giro del pecho (＋ el hombro derecho se adelanta) · empuje · escudo x y z · su guiñada, cabeceo y vuelco · muñeca] ----------
 // en los ojos: x a la derecha, y arriba, −z delante
 const N_=15,ID=[.225,-.205,-.43, .05,.90,-.42, -.10,0, -.365,-.430,-.38, .42,-.50,.66, 0],GU=[.25,-.17,-.35, -.02,.90,-.42, -.42,.02, -.085,-.500,-.45, .06,.10,.80, 0],
  // cada golpe: recogida, viaje, impacto, frenada. d = a qué distancia del puño corta la hoja
  G_={tajo:{d:MED,K:[[.225,.01,-.37,.36,.84,.42,-.45,-.02,-.36,-.42,-.38,.38,-.48,.62,0],[.17,-.025,-.52,.13,.98,-.08,.1,.03,-.38,-.46,-.35,.5,-.5,.62,0],[.065,-.145,-.72,-.62,.55,-.57,.5,.09,-.39,-.5,-.32,.6,-.55,.6,0],[-.08,-.22,-.635,-.965,-.14,-.24,.62,.06,-.4,-.53,-.29,.65,-.55,.6,0]]},
   reves:{d:MED,/* se arma bajo: por el centro, el brazo te tapaba al otro */K:[[-.06,-.185,-.50,-.71,.67,.22,.5,.02,-.4,-.52,-.3,.6,-.5,.6,0],[.01,-.155,-.61,-.48,.87,-.1,.3,.06,-.4,-.52,-.3,.6,-.5,.6,0],[.147,-.165,-.667,.31,.745,-.59,-.02,.09,-.39,-.5,-.32,.55,-.5,.6,0],[.33,-.167,-.5,.82,.52,-.18,-.35,.03,-.36,-.44,-.35,.45,-.5,.6,0]]},
   punta:{d:PUN,K:[[.275,-.215,-.29,-.22,.24,-.945,-.66,-.03,-.29,-.37,-.42,.25,-.42,.55,0],[.215,-.245,-.42,-.14,.20,-.97,-.10,.05,-.34,-.43,-.38,.4,-.48,.6,0],[.12,-.262,-.60,-.08,.185,-.98,.66,.14,-.38,-.50,-.32,.6,-.55,.6,0],[.115,-.264,-.62,-.08,.17,-.98,.68,.15,-.39,-.51,-.31,.62,-.55,.6,0]]},
   alto:{d:MED,K:[[.17,.065,-.325,.27,.67,.69,-.35,-.04,-.34,-.4,-.4,.35,-.46,.6,0],[.13,.03,-.49,.16,.975,.13,.05,.05,-.36,-.45,-.37,.5,-.5,.6,0],[.028,-.127,-.737,.12,.8,-.59,.45,.12,-.39,-.5,-.32,.6,-.55,.6,0],[.032,-.318,-.676,-.81,-.12,-.56,.5,.12,-.4,-.53,-.3,.65,-.55,.6,0]]},
   pierna:{d:MED+.03,K:[[.27,-.07,-.38,.52,.76,.37,-.45,0,-.31,-.38,-.42,.25,-.42,.55,0],[.27,-.214,-.575,.61,.71,-.32,.05,.05,-.35,-.43,-.38,.4,-.48,.6,0],[.206,-.165,-.606,-.375,-.44,-.81,.5,.14,-.38,-.47,-.33,.6,-.5,.6,0],[-.075,-.27,-.636,-.985,-.03,-.15,.6,.1,-.4,-.5,-.3,.65,-.5,.6,0]]},
   piernar:{d:MED+.03,K:[[-.03,-.176,-.488,-.75,.6,.23,.55,.04,-.42,-.54,-.29,.65,-.5,.6,0],[-.014,-.206,-.656,-.9,.25,-.34,.4,.08,-.42,-.54,-.3,.62,-.5,.6,0],[.195,-.135,-.626,-.28,-.39,-.87,.05,.13,-.4,-.5,-.32,.55,-.5,.6,0],[.35,-.25,-.506,.88,.38,-.27,-.25,.05,-.36,-.43,-.36,.45,-.5,.6,0]]},
   mano:{d:MED-.02,K:[[.22,-.06,-.39,.22,.96,.18,-.25,-.03,-.31,-.38,-.4,.3,-.46,.6,0],[.2,-.066,-.5,.13,.985,-.08,.02,.01,-.33,-.42,-.38,.4,-.5,.62,0],[.134,-.146,-.676,.04,.82,-.56,.28,.06,-.35,-.44,-.35,.45,-.5,.6,0],[.165,-.19,-.668,-.57,.46,-.66,.3,.05,-.36,-.44,-.35,.45,-.5,.6,0]]},
   peso:{d:MED,K:[[.175,.09,-.31,.08,.40,.91,-.55,-.05,-.32,-.40,-.42,.3,-.46,.6,0],[.15,.12,-.46,.04,.99,-.08,.05,.06,-.36,-.46,-.37,.5,-.5,.6,0],[.05,-.08,-.63,-.06,.40,-.92,.60,.16,-.40,-.52,-.31,.6,-.55,.6,0],[-.01,-.165,-.57,-.28,.12,-.95,.68,.16,-.42,-.54,-.29,.65,-.55,.6,0]]},
   escudazo:{esc:1,/* la espada, abajo y lejos de la cara: pegada al pecho, la muñeca no daba y la hoja te cruzaba los ojos */K:[[.32,-.23,-.35,.16,.86,-.48,.25,-.05,-.10,-.50,-.33,.22,.02,.20,0],[.33,-.25,-.36,.24,.82,-.52,-.25,.06,-.05,-.46,-.48,.06,.10,.15,0],[.35,-.27,-.36,.34,.78,-.52,-.75,.20,.005,-.405,-.66,-.12,.24,.10,0],[.34,-.26,-.37,.30,.80,-.52,-.70,.20,.02,-.415,-.65,-.16,.20,.10,0]]},
   remata:{d:PUN,K:[[.28,-.22,-.30,-.12,.14,-.98,-.55,-.04,-.14,-.34,-.56,-.08,.18,.18,0],[.17,-.21,-.52,-.08,.08,-.99,.12,.06,-.36,-.44,-.36,.52,-.48,.56,0],[.06,-.22,-.66,-.04,.02,-.99,.62,.16,-.40,-.50,-.30,.64,-.52,.58,0],[.12,-.24,-.54,-.06,.08,-.99,.45,.10,-.38,-.48,-.32,.60,-.52,.58,0]]}},
  // cuál toca: por arma, pie y número del combo
  CUAL={escudo:{quieto:['tajo','reves','alto'],adelante:['escudazo'],entra:['alto','reves','alto'],lado:['pierna','piernar','alto'],atras:['mano','reves','mano'],peso:['escudazo'],cerca:['escudazo']},espada:{quieto:['tajo','reves','punta'],adelante:['alto','reves','punta'],lado:['pierna','piernar','alto'],atras:['mano','reves','mano'],peso:['peso'],entra:['punta','alto','punta'],cerca:['escudazo']}};
 for(const k in G_)for(const p of G_[k].K){const l=hypot(p[3],p[4],p[5]);p[3]/=l;p[4]/=l;p[5]/=l}
 const act=ID.slice(),ant=ID.slice(),vel=new Float32Array(N_),dif=new Float32Array(N_),dve=new Float32Array(N_),base=ID.slice(),K0=ID.slice(),K1=ID.slice(),K2=ID.slice(),K3=ID.slice(),K4=ID.slice(),KS=[K0,K1,K2,K3,K4,base];
 const e=new T.Euler(0,0,0,'YXZ'),q0=new Q4(),q1=new Q4(),q2=new Q4(),q3=new Q4(),a_=new V3(),b_=new V3(),c_=new V3(),d_=new V3(),f_=new V3(),g_=new V3(),bl=new V3(),pol=new V3(),qs=new Q4(),YP=new Q4().setFromAxisAngle(new V3(0,1,0),PI),EY=new V3(0,1,0),inv=new T.Matrix4(),s0={L:new V3(),R:new V3()},cent=new V3(),qc=new Q4(),qv=new Q4();
 // muelles: arrastre del giro de la cabeza (guiñada, cabeceo), escudo (6) y espada (6)
 const la=[0,0],lv=[0,0],eX=new Float32Array(6),eV=new Float32Array(6),sX=new Float32Array(6),sV=new Float32Array(6);
 let t=0,g=0,gv=0,al=0,jad=0,ten=0,tenT=0,fase=0,acA=null,acN=null,gol=null,fre=0,cho=0,car=0,blOK=false,ges=null,gt=0,vib=0,v0=0,hazB=0,barroEsp=null,cog=false,fatB=1,fatA=1,/* lo que sube del suelo: cuándo se ha cogido, y cómo estaba tirado respecto al puño */tc=0,tl=-1,nueva=false;const rq=new Q4(),gq=new Q4(),gp=new V3();const lib={L:null,R:null},anc={};
 const catm=(o,s)=>{const i=min(4,floor(s)),u=s-i,a=KS[max(0,i-1)],b=KS[i],c=KS[i+1],d=KS[min(5,i+2)],u2=u*u,u3=u2*u;for(let k=0;k<N_;k++){let m0=(c[k]-a[k])*.5,m1=(d[k]-b[k])*.5;if(i===0)m0=0;if(i===1&&0)m0=0;if(i===4)m1=0;o[k]=(2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1}};
 /** cambia de cosa sin salto: lo que faltaba y lo deprisa que iba se apagan solos */
 const relevo=()=>{for(let k=0;k<N_;k++){dif[k]=act[k]-base[k];dve[k]=cl(vel[k],-9,9)}};
 const releM=l=>{A[l].rel=1};
 // ---------- los golpes ----------
 let paG=0,faG=0;const empieza=(Ac,S)=>{VI.ok=false;VI.I=VI.F=null;paG=0;acA=Ac;acN=Ac.n;fre=0;cho=0;car=0;for(let k=0;k<N_;k++)K0[k]=act[k];const c=CUAL[S.arma==='espada'?'espada':'escudo'],L=Ac.n==='remata'?['remata']:Ac.n==='golpe'?S.mortal&&Ac.G?.zona!=='escudazo'?['punta']/* el último entra de punta */:c[Ac.k]||c.quieto:null;BR.diag.va=L?L[(max(1,Ac.i||1)-1)%L.length]:'';gol=L?G_[BR.diag.va]:null;if(gol)gol.K.forEach((p,i)=>{for(let k=0;k<N_;k++)KS[i+1][k]=p[k]})};
 /** lleva el impacto adonde está el blanco, girando el golpe desde el hombro */
 const apunta=(S)=>{const p=gol.K[2];blOK=!!S.blanco;if(!blOK)return;bl.copy(S.blanco).applyMatrix4(inv);bl.y=max(bl.y,.44*bl.z);if(gol.esc){const x=cl(bl.x,-.35,.35)*.35;K3[8]=p[8]+x;K4[8]=gol.K[3][8]+x;return}
  const h=a_.set(.17,-.25,-.02),v=b_.set(p[0]+p[3]*gol.d,p[1]+p[4]*gol.d,p[2]+p[5]*gol.d).sub(h),w=c_.copy(bl).sub(h),lv_=v.length(),lw=w.length();v.normalize();w.normalize();q0.setFromUnitVectors(v,w);const an=2*acos(min(1,abs(q0.w)));q1.identity();const f=an>1e-4?min(1,.62/an):1,di=cl(lw-lv_,-.34,.07);BR.diag.di=[lw,lv_];
  for(const[Kd,Ks,k]of[[K2,gol.K[1],.55],[K3,p,1],[K4,gol.K[3],.7]]){q2.copy(q1).slerp(q0,f*k);d_.set(Ks[0],Ks[1],Ks[2]).sub(h).applyQuaternion(q2).add(h).addScaledVector(w,di*k-(Kd===K4?.085:0)/* al frenar, la hoja resbala por fuera de lo que ha tocado */);Kd[0]=d_.x;Kd[1]=max(d_.y,.44*d_.z);Kd[2]=d_.z;d_.set(Ks[3],Ks[4],Ks[5]).applyQuaternion(q2);Kd[3]=d_.x;Kd[4]=gol===G_.remata?d_.y:max(d_.y,-.10);Kd[5]=d_.z}};
 const golpe=(Ac,S)=>{const rem=Ac.n==='remata',pre=rem?(Ac.dura||1.1)*.55:Ac.pre,post=rem?(Ac.dura||1.1)*.45:Ac.post,at=Ac.at;if(at<=pre)apunta(S);const a=pre*(rem?.62:gol.esc&&pre<.15?.25:.50);
  let s;if(at<a){const x=at/a;s=1-(1-x)**2.4*(1-x*.0)}else if(at<pre){const x=(at-a)/(pre-a);s=1+2*x**1.75}else{const q=max(0,at-pre-fre),fi=car&&gol!==G_.punta&&!gol.esc&&!rem/* en la carne la hoja se frena, pero no se para: va tirando, y sale */,tf=cho?.10:gol===G_.punta||gol.esc?.07:fi?.15:.13,fin=max(tf+.10,post*.92),y=fi?.30:0;s=q<=0&&fi?3+y*min(1,max(0,at-pre)/fre)**.5:q<tf?3+y+(1-y)*(1-(1-q/tf)**(fi?1.6:2.2)):4+ss(tf+.015,fin,q)}
  if(cho&&s>3)for(let k=0;k<8;k++)K4[k]=lp(K3[k],K1[k],.34)+(k===1?.05:0);
  catm(act,min(5,s));return s};
 // ---------- los huesos ----------
 const pon=(b,q,piv,X)=>{const x=q.x,y=q.y,z=q.z,w=q.w,m=b*12;Mz[m]=1-2*(y*y+z*z);Mz[m+1]=2*(x*y-z*w);Mz[m+2]=2*(x*z+y*w);Mz[m+4]=2*(x*y+z*w);Mz[m+5]=1-2*(x*x+z*z);Mz[m+6]=2*(y*z-x*w);Mz[m+8]=2*(x*z-y*w);Mz[m+9]=2*(y*z+x*w);Mz[m+10]=1-2*(x*x+y*y);Mz[m+3]=X.x-(Mz[m]*piv.x+Mz[m+1]*piv.y+Mz[m+2]*piv.z);Mz[m+7]=X.y-(Mz[m+4]*piv.x+Mz[m+5]*piv.y+Mz[m+6]*piv.z);Mz[m+11]=X.z-(Mz[m+8]*piv.x+Mz[m+9]*piv.y+Mz[m+10]*piv.z)};
 /** codo entre S y W; mueve el hombro si no llega */
 const codo=(a,po)=>{const m=(a.l1+a.l2)*.985;a_.subVectors(a.W,a.S);let d=a_.length();if(d>m){a.S.addScaledVector(a_,(d-m)/d);a.sube=d-m;d=m}else a.sube=0;a_.subVectors(a.W,a.S).normalize();b_.copy(po).addScaledVector(a_,-po.dot(a_)).normalize();const k=(a.l1*a.l1-a.l2*a.l2+d*d)/(2*d),h=Math.sqrt(max(1e-6,a.l1*a.l1-k*k));a.E.copy(a.S).addScaledVector(a_,k).addScaledVector(b_,h)};
 /** giros de brazo, antebrazo (con su retorcido repartido: lo mismo que cuerpo.js, y los pesos de horno/cuerpo/antebrazo.py) y muñeca */
 const huesos=a=>{f_.subVectors(a.E,a.S);g_.subVectors(a.W,a.E);d_.crossVectors(f_,g_);if(d_.lengthSq()<1e-7)d_.set(1,0,0);terna(a.Qa,f_,d_).multiply(a.qa);terna(a.Qf,g_,d_).multiply(a.qb);q0.copy(a.Qf).invert().multiply(a.Q);let an=2*atan2(q0.x*a.db.x+q0.y*a.db.y+q0.z*a.db.z,q0.w);if(an>PI)an-=2*PI;if(an<-PI)an+=2*PI;a.gira=an;q1.setFromAxisAngle(a.db,an);a.dobla=2*acos(min(1,abs(q1.clone?q2.copy(q1).invert().premultiply(q0).w:1)));
  /* si el hombro se te va detrás de la mano, no se ve cortado: la sisa se queda atrás *//* y desde donde está tu hombro de verdad: contada desde el que se ha ido, con el escudo bajo la manga te pasaba por delante del ojo */p2.subVectors(a.S,a.E).normalize().multiplyScalar(.13).add(a.S0);pon(a.is,a.Qa,a.h,p2);pon(a.ia[0],a.Qa,a.h,a.S);pon(a.ia[1],a.Qa,a.h,a.S);pon(a.ib[0],q2.copy(a.Qf).multiply(q1.setFromAxisAngle(a.db,an*.18)),a.c,a.E);pon(a.ib[1],q2.copy(a.Qf).multiply(q1.setFromAxisAngle(a.db,an*.62)),a.c,a.E);pon(a.iw,a.Q,a.m,a.W)};
 // ---------- una muñeca de verdad ----------
 // Con la hoja y el puño puestos quedan tres cosas libres: cómo gira la mano en torno al palo, cuánto bascula el palo dentro del puño y si el codo sube o baja. Se buscan las que menos fuerzan
 // el antebrazo (±80° de giro), la muñeca (de −40° a 24° de lado, ±55° de frente) y el codo (ni en el pecho ni delante de los ojos), sin alejarse de las del cuadro anterior.
 const NU0=new V3(),qt2=new Q4(),RAD=PI/180,PRO={L:3.3*RAD,R:-11.5*RAD},p2=new V3(),qw=new Q4(),qt=new Q4(),pasa=(x,lo,hi)=>{const e=x<lo?lo-x:x>hi?x-hi:0;return e*e*33};for(const l of LA){const a=A[l];a.ej=a.ad.clone().addScaledVector(a.db,-a.ad.dot(a.db)).normalize();a.ek=new V3().crossVectors(a.db,a.ej);if(a.ek.dot(a.pal)<0)a.ek.negate();a.S0=new V3();a.nu=null;a.fi=0;a.ba=0}
 /** la izquierda no coge el cordón cruzada del todo: la muñeca se queda a su aire */const LAD=new Q4().setFromAxisAngle(A.L.ek,12*RAD),LAI=LAD.clone().invert();
 const fuerza=(a,P,b,ro,ba,fi,po,fijo)=>{if(!fijo){NN.copy(a.nu).applyAxisAngle(b,ro);c_.crossVectors(b,NN).normalize();d_.copy(b).applyAxisAngle(c_,ba);terna(a.Q,d_,NN).multiply(a.qg);a.W.copy(P).sub(g_.copy(a.gr).applyQuaternion(a.Q))}
  a.S.copy(a.S0);g_.subVectors(a.W,a.S).normalize();codo(a,p2.copy(po).applyAxisAngle(g_,fi));f_.subVectors(a.E,a.S);g_.subVectors(a.W,a.E);c_.crossVectors(f_,g_);if(c_.lengthSq()<1e-7)c_.set(1,0,0);terna(qw,g_,c_).multiply(a.qb).invert().multiply(a.Q);let an=2*atan2(qw.x*a.db.x+qw.y*a.db.y+qw.z*a.db.z,qw.w);an+=PRO[a.l];an=atan2(sin(an),cos(an));f_.copy(a.db).applyQuaternion(qw);const la_=Math.asin(cl(f_.dot(a.ej),-1,1)),fr=Math.asin(cl(f_.dot(a.ek),-1,1));/* y cuánto dobla de lado visto desde la mano (hacia el pulgar, más): vale lo mismo esté el antebrazo como esté */f_.copy(g_).normalize().applyQuaternion(qt.copy(a.Q).invert());const lv=-Math.asin(cl(f_.dot(a.ej),-1,1)),E=a.E,xc=E.x*a.s;a.pro=an;a.lad=la_;a.fre=fr;const gu=fijo?0:.55*(1-NN.dot(e_.copy(NAT).addScaledVector(b,-NAT.dot(b)).normalize()));
  let c=gu+2*pasa(lv,-.74,.42)+.035*an*an+pasa(an,-1.40,1.40)+.40*(la_+.20)*(la_+.20)+pasa(la_,-.72,.40)+1.5*fr*fr+pasa(fr,-.52,.60)+.30*ba*ba+pasa(ba,-.70,.15)+(fijo?.45:.10)*fi*fi+pasa(fi,-1.7,1.7);
  /* el codo: hacia fuera, lejos del pecho, y por debajo de la vista */const lej=E.z>-.26?.31:.31+(E.z+.26)*1.1;if(xc<lej)c+=(lej-xc)*(lej-xc)*70;if(E.z<-.10&&E.y>-.24)c+=(E.y+.24)*(E.y+.24)*120*(xc<.45?1:.35);return c};
 /** el camino de la mano en un golpe: antes de salir ya se sabe cómo va a llegar, y gira hacia allí mientras viaja. Buscándolo cuadro a cuadro, la muñeca se quedaba a medio camino y la hoja acababa mirando al cielo */
 const VI={ok:false,I:null,F:null,bI:new V3(),bF:new V3(),p:new V3(),n:new V3(),b:new V3()},hombro=(a,q)=>a.S0.set(a.s*.182,0,-.02).applyAxisAngle(EY,q[6]).add(e_.set(.004,-.275-.25*q[7],.045-q[7]*1.1));
 /* una cuenta en cada cuadro, para no dar un tirón */const ensaya=(a,po)=>{{const[k,bk,q]=VI.I?['F','bF',K4]:['I','bI',K3];VI.p.set(q[0],q[1],q[2]);VI[bk].set(q[3],q[4],q[5]).normalize();hombro(a,q);const c=k==='F'?VI.n.copy(VI.I.nu).applyQuaternion(qt2.setFromUnitVectors(VI.bI,VI.bF)):null;VI[k]=mejor(a,VI.p,VI[bk],po,c)}VI.ok=!!VI.F};
 const viaja=(a,P,b,po,dt,s,falta)=>{const f=s<3?cl(dt*1.25/max(falta,dt)):1,I=VI.I,F=VI.F||I,w=s<3||!VI.F?0:ss(3,4,s);VI.n.copy(I.nu).applyQuaternion(qt2.setFromUnitVectors(VI.bI,b));if(w>0)VI.n.lerp(VI.b.copy(F.nu).applyQuaternion(qt2.setFromUnitVectors(VI.bF,b)),w);const pr=v=>{v.addScaledVector(b,-v.dot(b));if(v.lengthSq()<1e-5)v.set(0,-1,.1).addScaledVector(b,b.y-.1*b.z);return v.normalize()};pr(VI.n);pr(a.nu);const an=atan2(NU0.crossVectors(a.nu,VI.n).dot(b),a.nu.dot(VI.n));a.nu.applyAxisAngle(b,an*f);a.ba=lp(a.ba,lp(I.ba,F.ba,w),f);a.fi=lp(a.fi,lp(I.fi,F.fi,w),f);a.S0.copy(a.S);
  /* y si el sitio de verdad no es el que se pensó (choca, se queda corto), se acomoda alrededor */const f0=a.fi,b0=a.ba,g=(r,x,y)=>{let c=fuerza(a,P,b,r,x,y,po);g_.subVectors(a.W,a.E).normalize();const an=Math.acos(cl(c_.copy(a.db).applyQuaternion(a.Q).dot(g_),-1,1));return c+pasa(an,0,.80)*2+codoAlto(a)+.5*(r*r+(x-b0)*(x-b0)+(y-f0)*(y-f0))};let ro=0,ba=b0,fi=f0,m=g(ro,ba,fi),h=.26;for(let k=0;k<5;k++){let c;if((c=g(ro+h,ba,fi))<m){m=c;ro+=h}else if((c=g(ro-h,ba,fi))<m){m=c;ro-=h}if((c=g(ro,ba+h*.5,fi))<m){m=c;ba+=h*.5}else if((c=g(ro,ba-h*.5,fi))<m){m=c;ba-=h*.5}if((c=g(ro,ba,fi+h))<m){m=c;fi+=h}else if((c=g(ro,ba,fi-h))<m){m=c;fi-=h}h*=.62}
  a.coste=fuerza(a,P,b,ro,ba,fi,po);a.nu.applyAxisAngle(b,ro);a.ba=a.bas=ba;a.fi=fi;a.vuel=false};
 const empuña=(a,P,b,ex,po,dt)=>{/* con la hoja tumbada, los nudillos van hacia delante */NAT.set(-.42*(1-.6*abs(b.x)),-.55+.45*abs(b.x),-.72).normalize();a.S0.copy(a.S);let nuevo=false;if(!a.nu){nuevo=true;a.nu=new V3().copy(NAT)}a.nu.addScaledVector(b,-a.nu.dot(b));if(a.nu.lengthSq()<1e-4)a.nu.set(0,-1,0).addScaledVector(b,b.y);a.nu.normalize();
  const qu=.5*cl(.0167/max(dt,.004),.2,2),f=(r,b_,i)=>fuerza(a,P,b,r,b_,i,po)+(nuevo?0:qu*(r*r*.6+(i-fi0)*(i-fi0)+(b_-ba0)*(b_-ba0))),fi0=a.fi,ba0=a.ba;let ro=0,ba=a.ba,fi=a.fi,m=f(ro,ba,fi);if(!nuevo){/* la otra candidata: nudillos en el plano del antebrazo de ahora */g_.subVectors(a.W,a.E);g_.addScaledVector(b,-g_.dot(b));if(g_.lengthSq()>.003){g_.normalize();const r=atan2(c_.crossVectors(a.nu,g_).dot(b),a.nu.dot(g_));for(const k of[.5,1]){const c=f(r*k,ba,fi);if(c<m){m=c;ro=r*k}}}}
  if(nuevo)for(let i=0;i<12;i++)for(let j=-2;j<3;j++){const c=f(i*PI/6,-.2,j*.4);if(c<m){m=c;ro=i*PI/6;ba=-.2;fi=j*.4}}
  // si se ha quedado en una postura mala y la natural es mucho mejor, vuelve a ella, deprisa y sin salto
  if(!nuevo){const c0=fuerza(a,P,b,0,ba0,fi0,po);if(c0>.95||a.vuel){e_.copy(NAT).addScaledVector(b,-NAT.dot(b)).normalize();const r0=atan2(c_.crossVectors(a.nu,e_).dot(b),a.nu.dot(e_));let c1=1e9,r=0,f1=0,b1=0;for(let u=-3;u<4;u++)for(let v=-1;v<2;v++)for(let w=0;w<2;w++){const c=fuerza(a,P,b,r0+u*.4,-.55+w*.4,v*.45,po);if(c<c1){c1=c;r=r0+u*.4;f1=v*.45;b1=-.55+w*.4}}
   if(c1<c0-(a.vuel?.04:.30)){a.vuel=true;r=atan2(sin(r),cos(r));const x=dt*12;ro=cl(r,-x,x);fi=fi0+cl(f1-fi0,-x*.8,x*.8);ba=ba0+cl(b1-ba0,-x*.5,x*.5);m=fuerza(a,P,b,ro,ba,fi,po);a.nu.applyAxisAngle(b,ro);a.fi=fi;a.ba=a.bas=ba;a.coste=m;return}}a.vuel=false}
  let h=.34;for(let k=0;k<7;k++){let c;if((c=f(ro+h,ba,fi))<m){m=c;ro+=h}else if((c=f(ro-h,ba,fi))<m){m=c;ro-=h}if((c=f(ro,ba+h*.5,fi))<m){m=c;ba+=h*.5}else if((c=f(ro,ba-h*.5,fi))<m){m=c;ba-=h*.5}if((c=f(ro,ba,fi+h))<m){m=c;fi+=h}else if((c=f(ro,ba,fi-h))<m){m=c;fi-=h}h*=.62}
  f(ro,ba,fi);a.nu.applyAxisAngle(b,ro);a.fi=fi;a.ba=ba;a.bas=ba;a.coste=m};
 /** de todas las maneras de llevar esa hoja en ese sitio, la que menos fuerza: se busca entera, y solo una vez por golpe, para el momento en que da */
 const codoAlto=a=>{/* el codo no va por encima de la mano: parecía un ala */const e=a.E.y-a.W.y+.11;return e>0?e*e*150:0};
 const mejor=(a,P,b,po,cerca)=>{const n0=NU0.copy(a.nu||NAT);NAT.set(-.42*(1-.6*abs(b.x)),-.55+.45*abs(b.x),-.72).normalize();a.nu=(a.nu||new V3()).copy(NAT).addScaledVector(b,-NAT.dot(b)).normalize();let m=1e9,r=0,ba=0,fi=0;const f=(r_,b_,f_)=>{let c=fuerza(a,P,b,r_,b_,f_,po);g_.subVectors(a.W,a.E).normalize();const an=Math.acos(cl(c_.copy(a.db).applyQuaternion(a.Q).dot(g_),-1,1));c+=pasa(an,0,.80)*2;c+=codoAlto(a);if(cerca)c+=3*(1-NN.dot(cerca));if(c<m){m=c;r=r_;ba=b_;fi=f_}};
  for(let u=-8;u<8;u++)for(let w=0;w<5;w++)for(let v=-2;v<3;v++)f(u*PI/8,-.66+w*.2,v*.45);for(let h=.2;h>.03;h*=.6){const R0=r,B0=ba,F0=fi;for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])f(R0+x*h,B0+y*h*.6,F0+z*h)}
  const q={nu:a.nu.clone().applyAxisAngle(b,r),ba,fi,c:m};a.nu.copy(n0);return q};
 /** la muñeca tiene tope: de ahí en adelante, es la hoja la que cede. En el golpe se le deja más, que es cuando empuja */
 const dobla=(a,m)=>{g_.subVectors(a.W,a.E).normalize();f_.copy(a.db).applyQuaternion(a.Q);const an=Math.acos(cl(f_.dot(g_),-1,1)),x=an-m;if(x>0){f_.cross(g_);if(f_.lengthSq()>1e-8)a.Q.premultiply(q0.setFromAxisAngle(f_.normalize(),x*x/(x+.12)))}
  /* y de lado, hacia el meñique o el pulgar, la muñeca da mucho menos: 38 grados */f_.copy(g_).applyQuaternion(q0.copy(a.Q).invert());const l=f_.dot(a.ej),e=Math.abs(l)-.57;if(e>0){f_.addScaledVector(a.ej,-Math.sign(l)*e*e/(e+.05)).normalize().applyQuaternion(a.Q);a.Q.premultiply(q0.setFromUnitVectors(f_,g_))}};
 /** lo mismo cuando la mano va suelta y ya se sabe cómo está: solo se elige el codo */
 const acoda=(a,po)=>{a.S0.copy(a.S);let fi=a.fi,m=fuerza(a,null,null,0,0,fi,po,1),h=.4;for(let k=0;k<6;k++){let c;if((c=fuerza(a,null,null,0,0,fi+h,po,1))<m){m=c;fi+=h}else if((c=fuerza(a,null,null,0,0,fi-h,po,1))<m){m=c;fi-=h}h*=.6}fuerza(a,null,null,0,0,fi,po,1);a.fi=fi};
 const suelta=(a,m)=>{// palma en m.p, dedos hacia m.f, palma hacia m.n
  terna(a.Q,m.f,m.n).multiply(a.qm);a.W.copy(m.p).sub(g_.copy(a.fd).multiplyScalar(.085).applyQuaternion(a.Q))};
 const libL={p:new V3(),f:new V3(),n:new V3(),po:new V3()},libR={p:new V3(),f:new V3(),n:new V3(),po:new V3()},LI={L:libL,R:libR};
 const pone=(m,p,f,n,po)=>{m.p.set(...p);m.f.set(...f).normalize();m.n.set(...n).normalize();m.po.set(...po)};const mez=(_,a,b,k)=>a.map((x,i)=>lp(x,b[i],k));
 const mundo=(m,P,f,n)=>{m.p.copy(P).applyMatrix4(inv);m.f.copy(f).transformDirection(inv);m.n.copy(n).transformDirection(inv)};
 const temb=(k,w=1)=>[sin(t*31*w)*.0016*k+sin(t*7.3)*.004*k,sin(t*27*w+1)*.0018*k+sin(t*5.1+2)*.005*k,sin(t*23*w+2)*.0012*k];
 /** si no llega, la mano se queda en la misma línea de la mirada, a donde alcanza el brazo: tapa la cosa igual */
 const alcanza=(p,R_=.62)=>{let k=1;for(let i=0;i<24&&hypot(p.x*k-.182,p.y*k+.275,p.z*k+.02)>R_;i++)k*=.955;return p.multiplyScalar(k)};
 /** los gestos del guion. Devuelve qué manos van sueltas; dedos en so.mano */
 const mL=so.mano.L,mR=so.mano.R,manos=(m,ag,ab,pu,ne)=>{m.agarra=ag;m.abierta=ab;m.puno=pu;m.nervio=ne};
 const QQ=new Q4(),WW=new V3();
 /** agachado se llega más lejos: el hombro va detrás de la mano */
 const estira=a=>{const m=a.l1+a.l2-.012,h=a.S.distanceTo(a.W);if(h>m)a.S.lerp(a.W,1-m/h)};
 /** cómo va la izquierda en el escudo: giro (QQ) y muñeca (WW) para que el asa caiga en la palma y el antebrazo pase por la abrazadera. q, C: giro y sitio del escudo. asaD: hacia el codo */let asa_=0;const asaD=new V3(),ancR=new V3();
 const sujeta=(q,C)=>{const as=a_.copy(anti).applyQuaternion(q).add(C),ho=HO.copy(porp).applyQuaternion(q).add(C);f_.subVectors(as,ho).normalize();b_.set(0,1,0).applyQuaternion(q);terna(QQ,b_,g_.copy(f_)).multiply(A.L.qg).multiply(LAD);WW.copy(as).sub(g_.copy(A.L.gr).applyQuaternion(QQ));asaD.subVectors(ho,WW).normalize();return ho};
 /** el apretón, en el marco de su antebrazo: palma (x hacia su codo, y hacia los pulsos, z), hacia dónde los dedos, hacia dónde la palma, y cuánto cierra cada dedo (índice … meñique, pulgar) */
 /* suyo.gi: cuánto gira la mano sobre la cara de dentro de su muñeca (lid-alza.js) */const am_=[];
 const AM=[-.007,.040,.019, .232,-.036,.972, .149,-.986,-.072, .068,.646,.664,1.336,-.268];
 const gesto=(n,u,S,V)=>{const e=ss(0,1,u);
  if(n==='cae'){// se le van los brazos: arriba y afuera, y luego caen
   const k=ss(0,.45,u),b=ss(.45,1,u);pone(libL,mez(0,mez(0,[-.28,-.26,-.40],[-.42,.06,-.46],k),[-.40,-.42,-.30],b).map((x,i)=>x+temb(1)[i]),[-.35,.55,-.7],[.2,-.5,-.8],[-.7,-.6,.3]);pone(libR,mez(0,mez(0,[.26,-.24,-.42],[.44,.10,-.44],k),[.42,-.40,-.32],b).map((x,i)=>x+temb(1)[i]),[.35,.60,-.7],[-.2,-.5,-.8],[.7,-.6,.3]);manos(mL,0,.7,0,.4);manos(mR,0,.7,0,.4);return 3}
  if(n==='suelo'){// plantadas en el barro, delante de la cara. Se quedan clavadas al sitio
   if(!anc.ok||anc.p.distanceToSquared(V.p)>.16){anc.ok=true;(anc.p||=new V3()).copy(V.p);const y=V.rumbo??PI,d=[sin(y),cos(y)],r=[-cos(y),sin(y)];for(const[l,lx,lz,gi]of[['L',-.09,.43,.42],['R',.15,.50,-.34]]){const x=V.p.x+d[0]*lz+r[0]*lx,z=V.p.z+d[1]*lz+r[1]*lx,s=.05,nn=new V3((M.alt(x-s,z)-M.alt(x+s,z))/(2*s),1,(M.alt(x,z-s)-M.alt(x,z+s))/(2*s)).normalize(),ff=new V3(d[0]*cos(gi)+r[0]*sin(gi),0,d[1]*cos(gi)+r[1]*sin(gi));ff.addScaledVector(nn,-ff.dot(nn)).normalize();anc[l]={p:new V3(x,M.alt(x,z)+.036,z),n:nn.negate(),f:ff}}}
   for(const l of LA){const q=anc[l],m=LI[l];d_.copy(q.p);d_.y+=.010*sin(t*1.7+(l==='L'?0:1.4))*.4-.004;mundo(m,d_,q.f,q.n);m.po.set(l==='L'?-1:1,.35,.5)}const a=.5+.5*sin(t*.9);manos(mL,0,.55,.10,.5);manos(mR,0,.40,.16+.12*a,.5);return 3}
  if(n==='alza'){// la izquierda, abierta, entre el sol y él
   const k=ss(0,.75,u);pone(libL,mez(0,[-.22,-.42,-.26],[-.215,-.045,-.40],k).map((x,i)=>x+temb(1.6)[i]),mez(0,[.1,.5,-.8],[.34,.86,-.34],k),mez(0,[.2,-.2,-.9],[.30,.12,-.94],k),[-.9,-.5,.1]);manos(mL,0,.80,0,.8);
   pone(libR,[.34,-.44,-.30],[.1,.1,-1],[0,-1,0],[1,-.3,.4]);manos(mR,0,.3,.1,.5);return 3}
  if(n==='mano'){// la derecha busca la que le tienden, la coge y tira
   const k=ss(0,.42,u),c=ss(.40,.52,u),ti=ss(.55,1,u);let p=mez(0,[.24,-.40,-.26],[.075,-.055,-.52],k);if(S.blanco){bl.copy(S.blanco).applyMatrix4(inv);{const z=min(bl.z,-.35);bl.set(cl(bl.x,.42*z,-.42*z),cl(bl.y,.36*z,-.36*z),z)}alcanza(bl);p=mez(0,p,[bl.x,bl.y,bl.z],k)}else p=mez(0,p,[.055,-.02,-.40],ti);pone(libR,p.map((x,i)=>x+temb(1.2*(1-c))[i]),mez(0,[-.1,.3,-.95],[-.22,.42,-.88],k),mez(0,[-.6,-.7,-.2],[-.95,-.10,.22],k),[.8,-.6,.2]);manos(mR,.80*c,.65*(1-c),0,.6*(1-c));
   if(S.suyo){/* cogidos: tu mano va donde su antebrazo, siempre igual, y los dedos lo rodean por fuera. AM salió de medir el contacto dedo a dedo */const q=S.suyo,w=ss(.12,.42,u),gc=cos(q.gi||0),gs_=sin(q.gi||0),D=(v,i)=>(am_[i]=AM[i]*gc-AM[i+2]*gs_,am_[i+1]=AM[i+1],am_[i+2]=AM[i]*gs_+AM[i+2]*gc,v).set(q.x.x*am_[i]+q.y.x*am_[i+1]+q.z.x*am_[i+2],q.x.y*am_[i]+q.y.y*am_[i+1]+q.z.y*am_[i+2],q.x.z*am_[i]+q.y.z*am_[i+1]+q.z.z*am_[i+2]);D(bl,0).add(q.p).applyMatrix4(inv);libR.p.lerp(bl,w);D(d_,3).transformDirection(inv);libR.f.lerp(d_,w).normalize();D(d_,6).transformDirection(inv);libR.n.lerp(d_,w).normalize();mR.dedos=AM.slice(9);mR.suelta=c}else mR.dedos=null;
   pone(libL,[-.30,-.46,-.26],[-.1,.1,-1],[0,-1,0],[-1,-.3,.4]);manos(mL,0,.3,.1,.4);return 3}
  if(n==='mira'){un.rell.value=1.5*ss(0,.2,u)*ss(1,.92,u);// se mira las manos: las palmas, y luego les da la vuelta
   const k=ss(0,.18,u),v=ss(.30,.50,u),w=ss(.38,.60,u),fi=ss(.68,.80,u)/* y las cierra: siguen siendo suyas */,fu=ss(.93,1,u),T1=temb(1.4),T2=temb(1.2,1.1),y=lp(-.46,-.055,k)-.015*fi-.40*fu;
   // de palmas: los dedos, arriba y adelante, y la palma hacia la cara. Se da la vuelta sobre su propio eje, por el pulgar
   for(const[l,s,h]of[['L',-1,v],['R',1,w]]){const m=LI[l];m.f.set(-s*lp(.34,.10,h),lp(.66,.90,h),lp(-.68,-.42,h)).normalize();d_.set(s*.10,.62,.78);d_.addScaledVector(m.f,-d_.dot(m.f)).normalize();m.n.copy(d_).applyAxisAngle(m.f,-s*h*2.55);const T=l==='L'?T1:T2;m.p.set(s*(S.estrecho?.086:.112)+T[0],y+(l==='L'?0:-.014)+.03*sin(PI*h)+T[1],-.375+T[2]);/* el antebrazo no da toda la vuelta: el codo se abre y pone lo que falta */m.po.set(s*lp(.75,1.3,h),lp(-1,-.60,h),.15)}const m=.5+.5*sin(t*1.1);/* al ver el dorso, los dedos se estiran */{const ab=ss(.15,.22,u)*ss(.33,.25,u)*.30;/* las palmas: los dedos se encogen y se vuelven a abrir */manos(mL,0,lp(.36,.92,v)*(1-fi)*(1-ab),max((.05+.10*m)*(1-v)+ab,.86*fi),.9);manos(mR,0,lp(.32,.86,w)*(1-fi)*(1-ab*.8),max((.06+.10*(1-m))*(1-w)+ab*.8,.90*fi),.9)}return 3}
  if(n==='coge'){// se agacha a por la espada, cierra el puño y la levanta
   const k=ss(0,.32,u),c=ss(.30,.40,u);
   // y la izquierda se mete debajo del escudo, y lo levanta con el antebrazo
   {const E_=S.tirado,w=ss(.34,.55,u),en=ss(.52,.67,u);let q=E_?[-.38,-.24-.10*(1-ss(.28,.36,u)),-.14]:[-.30,-.46,-.26]/* de más arriba: si no, subía a través del escudo */,F=[-.1,.1,-1],N_=[0,-1,0];asa_=0;
    if(E_&&w>0){/* el escudo está boca arriba: la mano entra plana por la abrazadera de bronce, desde el codo, y resbala hasta el cordón del borde; ahí lo cierra dentro de la palma */gq.copy(o.quaternion).invert().multiply(E_.quaternion);gp.copy(E_.position).applyMatrix4(inv);sujeta(gq,gp);const f=c_.copy(A.L.fd).applyQuaternion(QQ),n=d_.copy(A.L.pal).applyQuaternion(QQ),a=1-en;bl.copy(WW).addScaledVector(f,.085).addScaledVector(asaD,.37*a).addScaledVector(g_.set(0,0,-1).applyQuaternion(gq),.030*sin(PI*min(1,a*1.5))+.05*(1-w)-.004*a);q=mez(0,q,[bl.x,bl.y,bl.z],w);F=mez(0,F,[f.x,f.y,f.z],w);N_=mez(0,N_,[n.x,n.y,n.z],w);asa_=ss(.44,.60,u)}
    pone(libL,q,F,N_,[-1,-.45,.3]);manos(mL,ss(.655,.695,u),.30*(1-en),.10*en*(1-ss(.655,.695,u)),.2)}
   if(S.tirado&&S.escudo!==false){cog=true;manos(mR,1,0,0,.3);if(tl<0){tl=gt;releM('L')}return 0}
   if(u>=.40&&S.espada!==false){cog=true;manos(mR,1,0,0,.3);return 1}
   let q=[.05,-.05,-.61];if(barroEsp)alcanza(bl.copy(xi.o.position).applyMatrix4(inv));else if(S.blanco)alcanza(bl.copy(S.blanco).applyMatrix4(inv));if(barroEsp||S.blanco&&bl.z<-.2&&abs(bl.x)<.35&&bl.y<.15)q=[bl.x,bl.y+.02,bl.z+.02];pone(libR,mez(0,[.24,-.38,-.30],q,k),[-.12,.42,-.90],[-.30,-.70,-.62],[1,-.6,.3]);manos(mR,c,.5*(1-c),0,.3);return 3}
  return 0};
 /** la hoja no entra en un escudo: si la punta o el medio pasan de su plano (p, n hacia mí) dentro del redondel, el puño retrocede lo que falta */
 const Mi=mios();let tp_=0;const tn_=new V3(),tc_=new V3(),frena=(q,P,b,dt)=>{tc_.copy(q.p).applyMatrix4(inv);tn_.copy(q.n).transformDirection(inv);let f=0;for(const l of[PUN+.02,.46,.32]){const x=P.x+b.x*l-tc_.x,y=P.y+b.y*l-tc_.y,z=P.z+b.z*l-tc_.z,h=x*tn_.x+y*tn_.y+z*tn_.z,r=x*x+y*y+z*z-h*h;if(h<.012&&h>-.45&&r<.21)f=max(f,.012-h)}tp_=max(min(f,.30),tp_*exp(-dt*10));if(tp_>.001)P.addScaledVector(tn_,tp_)};
 /** la hoja corta por encima: resbala por el cuerpo de él sin hundirse, con la punta siempre a la vista. Hundida se veía partida a ras de la ropa. q = {c: el eje de su tronco, n: hacia mí, r} */
 /** la hoja dentro de la herida: q.p, por dónde entra · q.h, metros que lleva dentro · q.k, cuánto manda */const hP=new V3(),hD=new V3(),hunde=(q,P,b)=>{hP.copy(q.p).applyMatrix4(inv);hD.set(hP.x-.27,hP.y+.40,hP.z+.22).normalize();b.lerp(hD,q.k).normalize();P.lerp(hP.addScaledVector(hD,q.h-PUN),q.k);/* el brazo no da más de sí: si él se va para atrás, la hoja le sale resbalando */hP.copy(P).sub(hD.set(.19,-.27,-.06));const l=hP.length();if(l>.65)P.copy(hD).addScaledVector(hP,(.65+(l-.65)*.18)/l)};
 let cp_=0;const cn_=new V3(),cc_=new V3(),roza=(q,P,b,dt,hondo)=>{cc_.copy(q.c).applyMatrix4(inv);cn_.copy(q.n).transformDirection(inv);let f=0;for(let l=.16;l<=PUN+.03;l+=.045){const x=P.x+b.x*l-cc_.x,y=P.y+b.y*l-cc_.y,z=P.z+b.z*l-cc_.z,h=x*cn_.x+y*cn_.y+z*cn_.z,la=x*x+y*y+z*z-h*h-y*y;if(abs(y)>.40||la>q.r*q.r||h<-.30)continue;f=max(f,Math.sqrt(q.r*q.r-max(0,la))-hondo-h)}cp_=max(min(f,.34),cp_*exp(-dt*9));if(cp_>.001)P.addScaledVector(cn_,cp_)};
 const mue=(X,U,k,c,dt)=>{for(let i=0;i<6;i++){const n=max(1,Math.ceil(dt/.012)),d=dt/n;for(let y=0;y<n;y++){U[i]+=(-k*X[i]-c*U[i])*d;X[i]+=U[i]*d}}};
 /** el barro se queda con la punta: sube el puño y la hoja hace palanca, hasta que suelta (lid-alza.js pone el chupetón a la misma hora). p, q: puño y giro, de tu cabeza; t: la del suelo */
 const despega=(p,q,t,k)=>{if(!(k>0))return;const l=.56,x=e_.set(1,0,0).applyQuaternion(q).applyQuaternion(o.quaternion),y=NN.copy(p).applyMatrix4(o.matrixWorld).y,y0=t.position.y+f_.set(1,0,0).applyQuaternion(t.quaternion).y*l;if(y+x.y*l<=y0)return;const g=(Math.asin(cl(x.y,-1,1))-Math.asin(cl((y0-y)/l,-1,1)))*k;f_.set(0,1,0).cross(x).normalize().transformDirection(inv);q.premultiply(q2.setFromAxisAngle(f_,g))};
 const PRI=[1.3,1.35,1.35,1.35,1.1],PRF=[.10,.28,.40,.46,.50];const BR={o,xi,es,so,tr:0,un,tx:[tex2],/** cuánto aprietan de más sobre la pose de agarrar, 0…1 */prieta:{L:1,R:1},diag:{A,G_,act,AM,mejor:(P,b,S)=>{const a=A.R,q=[a.W.clone(),a.E.clone(),a.S.clone(),a.Q.clone()];a.S0.set(...S);const r=mejor(a,new V3(...P),new V3(...b).normalize(),new V3(.85,-.5,.2));r.W=a.W.toArray();a.W.copy(q[0]);a.E.copy(q[1]);a.S.copy(q[2]);a.Q.copy(q[3]);return r},/** dónde están los dedos de la derecha: 5 × [nudillo, medio, último, punta], en el mundo */dedos(){const j=vivas.H.R.j,O=[];for(let f=0;f<5;f++){const P=[];for(let i=0;i<4;i++){const k=f*3+min(i,2),o=(NH+DED+k)*12,q=i<3?j[k]:j[k].map((x,n)=>x+(x-j[k-1][n])*(f?.95:.85));P.push(new V3(Z[o]*q[0]+Z[o+1]*q[1]+Z[o+2]*q[2]+Z[o+3],Z[o+4]*q[0]+Z[o+5]*q[1]+Z[o+6]*q[2]+Z[o+7],Z[o+8]*q[0]+Z[o+9]*q[1]+Z[o+10]*q[2]+Z[o+11]).applyMatrix4(BR.o.matrixWorld))}O.push(P)}return O}},huella:hu_,
  enBarro(b){barroEsp=b;if(b){const y=M.alt(b.x,b.z);o.remove(xi.o);M.e.add(xi.o);xi.o.position.set(b.x,y+.016,b.z);const n=new V3((M.alt(b.x-.2,b.z)-M.alt(b.x+.2,b.z))/.4,1,(M.alt(b.x,b.z-.2)-M.alt(b.x,b.z+.2))/.4).normalize(),x=new V3(sin(b.g||0),0,cos(b.g||0));x.addScaledVector(n,-x.dot(n)).normalize();const y_=new V3().crossVectors(n,x);xi.o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y_,n)).multiply(new Q4().setFromAxisAngle(new V3(1,0,0),.12));xi.o.visible=true}else if(xi.o.parent!==o){xi.o.removeFromParent();o.add(xi.o)}},
  lleva(l,m){if(!m){if(lib[l])releM(l);lib[l]=null;return}if(!lib[l])releM(l);lib[l]=m},
  suceso(q){Mi.suceso(q);const r=()=>Math.random()-.5;
   if(q.t==='para_tu'){const f=q.e?.n==='carga'?1.7:1,x=r();eV[2]+=2.3*f;eV[1]-=.55*f;eV[0]+=x*1.1*f;eV[3]+=x*5*f;eV[4]+=(2.6+r()*2)*f;eV[5]+=r()*5*f;sV[2]+=.5*f;sV[1]-=.3*f;es.golpe?.(-x*.30,.08+Math.random()*.20,f)}
   else if(q.t==='hiere'){fre=.05;car=1;vib=.5;sV[3]+=r()*3}else if(q.t==='para_el'){cho=1;fre=.02;vib=1;sV[2]+=1.1;sV[4]+=4;sV[3]+=r()*5}
   else if(q.t==='escudazo'){fre=.05;eV[2]+=2.0;eV[4]+=2.5;eV[5]+=r()*3}else if(q.t==='herida'){for(const X of[eV,sV]){X[0]+=r()*2.4;X[1]-=.9;X[2]+=.9;X[3]+=r()*7;X[4]-=3;X[5]+=r()*6}}
   else if(q.t==='avisa'){ten=q.n==='carga'?1:.7;tenT=q.pre||.7}else if(q.t==='sin_aliento')jad=1;else if(q.t==='vencido'){eV[1]-=1.6;eV[4]-=4}else if(q.t==='falla'){ten=0}},
  puño(l,p,d){const a=A[l];o.updateMatrixWorld();if(p)p.copy(a.gr).applyQuaternion(a.Q).add(a.W).applyMatrix4(o.matrixWorld);if(d)d.copy(a.ad).applyQuaternion(a.Q).transformDirection(o.matrixWorld);return p},
  /** la cara de fuera de tu escudo, ahora mismo: un punto y la normal */
  planoEscudo(p,n){o.updateMatrixWorld();p.set(0,0,.06).applyMatrix4(es.o.matrixWorld);n.set(0,0,1).transformDirection(es.o.matrixWorld);return p},
  palma(l,p,n){const a=A[l];o.updateMatrixWorld();if(p)p.copy(a.fd).multiplyScalar(.085).applyQuaternion(a.Q).add(a.W).applyMatrix4(o.matrixWorld);if(n)n.copy(a.pal).applyQuaternion(a.Q).transformDirection(o.matrixWorld);return p},
  paso(dt,V,S){dt=min(dt,.1);t+=dt;const K=k=>1-exp(-dt*k),Ac=S.acto||null,gu=S.guar>0&&S.escudo!==false,gs=S.gesto||null,mz=V.v||0,an=cl(mz/1.3),co=cl((mz-1.6)/1.4);
   // ---- estado lento ----
   {const o_=gu?16:10,z=gu?.72:.95,n=Math.ceil(dt/.012),d=dt/n;for(let i=0;i<n;i++){gv+=((gu?1:0)-g)*o_*o_*d-2*z*o_*gv*d;g+=gv*d}}
   tenT-=dt;if(tenT<0)ten*=exp(-dt*5);jad*=exp(-dt*.35);fatB+=(cl(S.brazo??1)-fatB)*K(5);fatA+=(cl(S.aire??1)-fatA)*K(5);const ag=ss(.35,0,fatA),re=(V.resp??.6)+jad*.8+ag*.55,W_=2*PI*(.27+.2*re);al+=dt*W_;fase=V.fase!==undefined?V.fase*.5:fase+dt*(2.2+mz*3.2)*an;
   // ---- la raíz: en los ojos. Los brazos cuelgan del cuerpo, no de la cabeza: siguen su cabeceo a medias y llegan tarde a su giro ----
   {const om=12.5,z=.58,n=Math.ceil(dt/.012),d=dt/n,yv=cl(V.yawV||0,-7,7),pv=cl(V.pitV||0,-5,5);for(let i=0;i<n;i++){la[0]+=yv*d*.55;la[1]+=pv*d*.35;for(let k=0;k<2;k++){lv[k]+=(-om*om*la[k]-2*z*om*lv[k])*d;la[k]+=lv[k]*d}}la[0]=cl(la[0],-.30,.30);la[1]=cl(la[1],-.20,.20)}
   e.setFromQuaternion(V.q,'YXZ');v0+=((gs?1:0)-v0)*K(6);e.x*=lp(.70,1,v0);e.z*=lp(.55,1,v0);const gir=1-v0*.8;e.y-=la[0]*.55*gir;e.x-=la[1]*.6*gir;o.position.copy(V.p);o.quaternion.setFromEuler(e);o.updateMatrixWorld(true);inv.copy(o.matrixWorld).invert();
   // ---- reposo y guardia, vivos ----
   const r_=sin(al),pb=sin(fase*2)*an,pl=sin(fase)*an,G=cl(g,-.08,1.12),tn=ten*(1-cl(g))*.22;for(let k=0;k<N_;k++)base[k]=lp(ID[k],GU[k],G+tn);
   {const w=1-.55*cl(g),k=1-fatB;base[0]+=(.010*sin(t*.83)+.006*sin(t*1.9+1))*w+pl*.012*(1+co)+ag*.004*sin(t*29);base[1]+=(.009*sin(t*1.13+.6)+.008*r_*re)*w-abs(pb)*.012*(1+co)-.042*ag+ag*.004*sin(t*23+1.1);base[2]+=.012*sin(t*.71+2)*w+pb*.008-co*.03;base[3]+=.05*sin(t*.63+1)*w+pl*.05;base[4]+=.03*sin(t*.93)-.12*ag;base[5]+=.06*sin(t*.77+2)*w+pb*.05;base[6]+=.03*sin(t*.5)*w+pl*.10*(1-.5*cl(g));
    base[8]+=(.006*sin(t*.67+3)+.004*sin(t*1.6))-pl*.010*(1+co);base[9]+=.007*sin(t*1.01+1)+.009*r_*re-abs(sin(fase*2+.6))*an*.010*(1+co)-.05*k*k*cl(g)+k*.004*sin(t*37)*cl(g)-.028*ag;base[10]+=.006*sin(t*.8);base[11]+=.03*sin(t*.55)+pl*.04;base[12]+=.03*sin(t*.72+1)+.02*r_*re-.10*k*k*cl(g)-.06*ag;base[13]+=.03*sin(t*.6+2)+pl*.03+k*.02*sin(t*31)*cl(g)}
   Mi.paso(dt,base,{g,an,fase,re,yv:V.yawV||0,pv:V.pitV||0,sV,eV,acto:Ac,quieto:!!gs});
   // ---- el acto ----
   let hoja=0;const vale=Ac&&(Ac.n==='golpe'||Ac.n==='remata')&&!gs;if(vale){if(Ac!==acA)empieza(Ac,S);if(gol){const s=golpe(Ac,S);paG=s;faG=(Ac.pre||.3)-Ac.at;hoja=gol.esc?0:ss(1.25,2.2,s)*ss(4.35,3.7,s)}}else{if(acA&&acN&&gol){relevo();gol=null}if(Ac!==acA){acA=Ac;acN=null;
     if(Ac?.n==='duele'||Ac?.n==='al_suelo')relevo()}
    for(let k=0;k<N_;k++){const om=k>7&&k<14?13:11.5,x=dif[k],v=dve[k],q=exp(-om*dt),c=(v+om*x)*dt;dif[k]=(x+c)*q;dve[k]=(v-om*c)*q;act[k]=base[k]+dif[k]}
    if(Ac){const u=cl(Ac.at/(Ac.dura||.6)),k=sin(PI*min(1,u*1.15))*(u<.87?1:0);if(Ac.n==='quita'){act[1]-=.05*k;act[2]+=.10*k;act[8]+=.05*k;act[9]+=.06*k;act[10]+=.06*k}else if(Ac.n==='vencido'){act[1]-=.10*k;act[4]-=.5*k;act[9]-=.14*k;act[12]-=.25*k}else if(Ac.n==='duele'){/* el golpe te descoloca los dos brazos */const k=ss(0,.16,u)*(1-ss(.45,1,u));act[0]+=.05*k;act[1]-=.14*k;act[2]+=.07*k;act[3]+=.42*k;act[4]-=.30*k;act[8]-=.06*k;act[9]-=.13*k;act[10]+=.06*k;act[13]-=.30*k}else if(Ac.n==='al_suelo'){act[0]+=.08*k;act[1]-=.10*k;act[4]-=.7*k;act[8]-=.08*k;act[9]-=.08*k;act[13]-=.4*k}else if(Ac.n==='saca'){act[1]-=.22*k;act[4]-=.6*k}}}
   for(let k=0;k<N_;k++){if(dt>0)vel[k]=(act[k]-ant[k])/dt;ant[k]=act[k]}
   mue(eX,eV,210,19,dt);mue(sX,sV,240,20,dt);vib*=exp(-dt*11);
   // ---- el pecho y los hombros ----
   const tw=act[6],le=act[7];qc.setFromAxisAngle(EY,tw).multiply(YP);cent.set(.004,-.275-.25*le,.045-le*1.1);for(const l of LA){const a=A[l];a.S.set(a.s*.182,0,-.02-(l==='L'?.03:0)).applyAxisAngle(EY,tw).add(cent);a.S0.copy(a.S)}
   // ---- quién lleva qué ----
   for(const l of LA)for(const k of['agarra','abierta','puno','nervio'])if(gs||BR.manda)so.mano[l][k]??=0;
   let ml=0;if(gs){if(ges!==gs){for(const l of LA)releM(l);anc.ok=false;cog=false;tl=-1;mR.dedos=null}gt+=dt;const c0=cog;ml=gesto(gs,cl(S.u||0),S,V);if(cog&&!c0){if(barroEsp)BR.enBarro(null);releM('R');A.R.len=.92;tc=gt;nueva=!!S.tirada;ancR.copy(A.R.W).applyMatrix4(o.matrixWorld)}}else if(ges){mR.dedos=null;for(const l of LA)releM(l);manos(mL,1,0,0,0);manos(mR,1,0,0,0)}if(ges!==gs){ges=gs;if(!gs){tl=-1;tc=0}gt=0}
   const sinE=S.escudo===false,sinX=S.espada===false||barroEsp&&!cog&&!!barroEsp;
   if(!gs){if(!BR.manda){manos(mL,sinE?0:1,0,sinE?.45:0,0);manos(mR,sinX?0:1,0,sinX?.45:0,0)}}
   const L=A.L,R=A.R,desde=(a)=>{if(a.rel){a.rel=0;a.qant&&(a.dp.copy(a.want).sub(a.W),a.dq.copy(a.Q).invert().premultiply(a.qant));a.k=1;a.tk=0;a.le=a.len||0;a.len=0}/* lo que pesa y está pegado al barro arranca despacio */if(a.le){a.tk+=dt;a.k=1-ss(0,a.le,a.tk);if(a.tk>=a.le)a.le=0}else a.k=(a.k||0)*exp(-dt*9);if(a.k>.002){a.W.addScaledVector(a.dp,a.k);q3.identity().slerp(a.dq,a.k);a.Q.premultiply(q3)}(a.want||=new V3()).copy(a.W);(a.qant||=new Q4()).copy(a.Q)};
   // ---- la izquierda: el escudo ----
   {const m=lib.L?(mundo(libL,lib.L.p,lib.L.f,lib.L.n),libL.po.copy(lib.L.codo||d_.set(-.8,-.7,.2)),libL):ml&2||ml&1&&gs==='coge'?libL:null;
    if(m){suelta(L,m);desde(L);if(gs==='coge')estira(L);acoda(L,m.po);if(gs==='coge'&&asa_>0){/* y el codo, en línea con la abrazadera */const S0=e_.copy(L.S0);L.E.lerp(b_.copy(L.W).addScaledVector(asaD,L.l2),asa_).sub(L.W).setLength(L.l2).add(L.W);L.S.copy(S0).sub(L.E).setLength(L.l1).add(L.E)}}
    else{e.set(act[12]+eX[4],act[11]+eX[3],act[13]+eX[5],'YXZ');qs.setFromEuler(e).multiply(YP);const C=c_.set(act[8]+eX[0],act[9]+eX[1],act[10]+eX[2]+le*-.3);if(sinE){const w=S.vaE??1;/* recién soltado, la mano se queda abierta un momento donde estaba */C.x-=.05*w;C.y-=.30*w}if(S.bajo){C.x-=.14*S.bajo;C.y-=.20*S.bajo}
     /* si no llegas a taparte, el golpe entra por encima del bronce, no a través; si te tapas, el borde sube a buscarlo */if(S.cede){C.y-=.23*S.cede;C.x-=.05*S.cede;C.z+=.04*S.cede}if(S.sube){C.y+=.085*S.sube;C.z-=.015*S.sube}
     const de=gs==='coge'&&tl>=0&&S.tirado?1-ss(.04,.80,gt-tl):0;if(de>0){gp.copy(S.tirado.position).applyMatrix4(inv);gq.copy(o.quaternion).invert().multiply(S.tirado.quaternion);const e_=1-ss(.02,.80,gt-tl);C.lerp(gp,de);qs.slerp(gq,e_)}
     const ho=sujeta(qs,C);L.Q.copy(QQ);L.W.copy(WW);if(de>0){es.o.quaternion.copy(qs);es.o.position.copy(C)}
     {desde(L);
     // el codo cae en el porpax: es el hombro el que se acomoda
     f_.subVectors(L.W,ho).normalize();L.E.copy(L.W).addScaledVector(f_,-L.l2);a_.subVectors(L.S,L.E);L.sube=a_.length()-L.l1;L.S.copy(L.E).addScaledVector(a_.normalize(),L.l1)}
     if(!(de>0)){es.o.quaternion.copy(L.Q).multiply(LAI).multiply(q3.copy(L.qg).invert()).multiply(q2.copy(QSI));es.o.position.copy(L.gr).applyQuaternion(L.Q).add(L.W).sub(a_.copy(anti).applyQuaternion(es.o.quaternion))}}
    es.o.visible=!sinE&&!m;huesos(L)}
   // ---- la derecha: la espada ----
   {const m=lib.R?(mundo(libR,lib.R.p,lib.R.f,lib.R.n),libR.po.copy(lib.R.codo||d_.set(.8,-.7,.2)),libR):ml&2?libR:null;
    if(m){R.modo='';suelta(R,m);desde(R);if(S.tenso>0&&gs==='mano'){/* te tiran: el brazo se estira del todo, y el hombro se va detrás o se queda atrás */const h=R.S.distanceTo(R.W),M_=(R.l1+R.l2)*.972;R.S.lerp(R.W,(1-M_/h)*S.tenso*(h<M_?1:0))}acoda(R,m.po)}
    else{const P=c_.set(act[0]+sX[0],act[1]+sX[1],act[2]+sX[2]),b=bz.set(act[3],act[4],act[5]).normalize();const Pc=P.clone?PP.copy(P):P,bb=BB.copy(b);e.set(sX[4]*.6-la[1]*.7+vib*.05*sin(t*150),sX[3]*.6-la[0]*.75*gir,0,'YXZ');bb.applyQuaternion(q3.setFromEuler(e));if(sinX){const w=S.vaX??1;Pc.x+=.04*w;Pc.y-=.28*w}Pc.y-=.10*(S.bajo||0);if(S.cede){/* y si su golpe te pilla volviendo del tuyo, el brazo se quita de en medio: hacia abajo y a la derecha */const w=S.cede*(1-hoja);Pc.y-=.17*w;Pc.x+=(max(.20,Pc.x)-Pc.x+.03)*w}if(S.estrecho)Pc.x-=.115*(1-.6*hoja);/* el que entra pasa por dentro de su escudo, no a través */if(S.entra){const w=S.entra*max(hoja,.4)*cl(Pc.x/.12);Pc.x-=.13*w;Pc.y+=.03*w}if(S.tope&&!sinX&&!gol?.esc/* al dar con el escudo, la espada va aparte: empujada hacia atrás te cruzaba por delante de los ojos */)frena(S.tope,Pc,bb,dt);else tp_*=exp(-dt*10);if(tp_>.001&&(!S.tope||gol?.esc))Pc.addScaledVector(tn_,tp_);if(S.clava&&!sinX&&gol!==G_.tajo){hunde(S.clava,Pc,bb);cp_=0}else if(S.carne&&!sinX)roza(S.carne,Pc,bb,dt,gol===G_.punta?.075:.010);else if((cp_*=exp(-dt*9))>.001)Pc.addScaledVector(cn_,cp_);{/* a la altura de los ojos, el puño no se viene encima de la lente: lo que le falta de sitio lo gana bajando */const li=lp(-.17,-.40,ss(-.36,-.14,Pc.y)),so_=max(0,Pc.z-li);Pc.z-=so_;Pc.y-=so_*.5}
     const al_=ss(-.16,.10,Pc.y);pol.set(lp(.75,.95,al_),lp(-.70,-.35,al_),.20);if(Pc.x<.05)pol.x=lp(pol.x,.35,ss(.05,-.15,Pc.x));if(R.modo!=='palo'){R.modo='palo';R.nu=null}if(gol&&!gol.esc&&paG>1&&paG<4.05&&R.nu){if(!VI.ok){const S_=PP.clone();ensaya(R,pol);Pc.copy(S_)}viaja(R,Pc,bb,pol,dt,paG,faG)}else empuña(R,Pc,bb,act[14],pol,dt);dobla(R,lp(.62,.84,hoja));desde(R);/* recién cogida, el barro no la suelta: la mano se queda donde está, y no la hunde al agacharte */const cl_=gs==='coge'&&cog&&S.tirada?1-ss(.16,.34,gt-tc):0;if(cl_>0)R.W.lerp(b_.copy(ancR).applyMatrix4(inv),cl_);if(R.k>.002||cl_>0){R.S.copy(R.S0);acoda(R,pol)}}
    huesos(R);if(!barroEsp){// la espada, de la mano: nunca se despega
     xi.o.position.copy(R.gr).applyQuaternion(R.Q).add(R.W);q3.copy(R.Q).multiply(q2.copy(R.qg).invert());/* x del puño, y hacia los nudillos */if(!m&&R.bas){q3.multiply(q2.setFromAxisAngle(bz.set(0,0,1),-R.bas))}/* recién cogida sigue como estaba en el barro; la muñeca la endereza al levantarla */if(gs==='coge'&&cog&&S.tirada){if(nueva){nueva=false;rq.copy(q3).invert().multiply(q2.copy(o.quaternion).invert()).multiply(S.tirada.quaternion)}const w=1-ss(.24,1.02,gt-tc);if(w>0)q3.multiply(q2.identity().slerp(rq,w));despega(xi.o.position,q3,S.tirada,1-ss(.27,.56,gt-tc))}xi.o.quaternion.copy(q3);xi.o.visible=!sinX&&(!m||gs==='coge'&&cog||mR.agarra>.5&&gs==='cae')}}
   // ---- lo demás del cuerpo, que no se ve, va con el pecho ----
   a_.set(.014,1.378,-.012);for(let i=0;i<NH;i++)if(!OTR.has(i))pon(i,qc,a_,cent);
   // ---- dedos ----
   vivas.paso(so,null,Mz,Z,NH*12,dt);for(const l of LA){const m=so.mano[l];/* la pose de agarrar es de palo gordo: aquí se cierra lo que le falta */const ap=(m.agarra||0)*(m.dedos&&(m.suelta??1)>.001?0:BR.prieta[l]);if(ap>.01){const i0=(NH+(l==='L'?0:DED))*12;TMP.set(Z.subarray(i0,i0+DED*12));vivas.fija(l,PRI,0,Mz,Z,NH*12);for(let i=0;i<DED*12;i++)Z[i0+i]=lp(TMP[i],Z[i0+i],ap*PRF[i/36|0])}if(m.dedos&&(m.suelta??1)>.001){const k=m.suelta??1,i0=(NH+(l==='L'?0:DED))*12;if(k<.999){TMP.set(Z.subarray(i0,i0+DED*12));vivas.fija(l,m.dedos,t,Mz,Z,NH*12);for(let i=0;i<DED*12;i++)Z[i0+i]=lp(TMP[i],Z[i0+i],k)}else vivas.fija(l,m.dedos,t,Mz,Z,NH*12)}}
   Z.set(Mz);tex2.needsUpdate=true;
   const s_=un.suc.value;s_.x=cl(S.barro??.4);s_.y=cl(S.sangre||0);xi.sangra?.(s_.y);
   if(hu_){o.updateMatrixWorld(true);const gx=xi.guarda||[.06,0,0],px=xi.punta||[.6,0,0];hu_.pon(a_.fromArray(gx).applyMatrix4(xi.o.matrixWorld),b_.fromArray(px).applyMatrix4(xi.o.matrixWorld),dt,xi.o.visible?min(1,hoja*(Ac?.i===3||Ac?.n==='remata'?1.45:1))*(S.carne?.25:1):0)}},
  tira(){o.removeFromParent();xi.o.removeFromParent();for(const x of[xi,es,hu_])x?.tira?.();G.dispose();GA.dispose();G0.dispose();for(const m of[mP,mA]){m.material.dispose();m.customDepthMaterial.dispose()}tex2.dispose();un.tDo.value.dispose();un.tCu.value.dispose()}};
 const OTR=new Set(LA.flatMap(l=>[A[l].is,...A[l].ia,...A[l].ib,A[l].iw])),e_=new V3(),NN=new V3(),/* hacia dónde caen los nudillos de una derecha que empuña: abajo, delante y algo a la izquierda */NAT=new V3(-.42,-.55,-.72).normalize(),FF=new V3(),PP=new V3(),HO=new V3(),BB=new V3(),TMP=new Float32Array(DED*12);
 // del puño izquierdo al escudo: el eje del puño es su +y, y el antebrazo va hacia −x
 const QSI=new Q4().setFromRotationMatrix(new T.Matrix4().makeBasis(new V3(0,1,0),new V3(-1,0,0),new V3(0,0,1))).invert();
 BR.tr=(tr.cerca[1]+tr.sombra[1]+GA.index.count*2)/3;
 return BR}
