// La anatomía del soldado: hasta dónde dobla cada articulación y qué parte del cuerpo se mete en otra. No dibuja nada: corre igual en Node.
//   const A=anatomia(E, js(piel.json), piel.bin, js(ropa.json), ropa.bin)      E = el esqueleto del cuerpo (cuerpo.js)
//   A.angulos(G) → {codo.L:{dobla,lado,giro},…} en grados · A.excesos(G) → lo que pasa del tope · A.choques(c) → lo que se atraviesa
//   A.corrige(c) → pone el cuerpo dentro de los topes y saca brazos y piernas de donde no caben. Se llama después de asienta() o de suelto()
import {J,NJ,PA,qmul,qinv,qnor,qrot,qeje,qde} from '../cuerpo.js';
const GR=180/Math.PI,{hypot,atan2,asin,max,min,abs,PI,floor,sin,cos}=Math,cl=(x,a=-1,b=1)=>max(a,min(b,x)),P=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],N=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},R=(q,v)=>{const o=[0,0,0];qrot(o,0,q,0,...v);return o},M=(a,b)=>{const o=[0,0,0,1];qmul(o,0,a,0,b,0);return o},I=q=>[-q[0],-q[1],-q[2],q[3]],sin_=(v,e)=>{const k=P(v,e);return N([v[0]-e[0]*k,v[1]-e[1]*k,v[2]-e[2]*k])};
/** ángulo de giro de q alrededor del eje e, de -180 a 180 */
const tor=(q,e)=>{let a=2*atan2(q[0]*e[0]+q[1]*e[1]+q[2]*e[2],q[3]);if(a>PI)a-=2*PI;if(a<-PI)a+=2*PI;return a};
/** Topes en grados, [mínimo, máximo]. De tablas publicadas (LEEME.md): el valor más amplio de las tres, porque es un hombre joven y entrenado.
 *  Los que llevan * no vienen en esas tablas: son criterio nuestro. */
export const TOPES={codo:{dobla:[-5,150],lado:[-15,15]/*valgo natural * */,giro:[-90,90]},muneca:{dobla:[-70,80],lado:[-30,20]},
 hombro:{atras:[-180,60],cruza:[-180,50]/* * con el brazo delante */,giro:[-90,90]},rodilla:{dobla:[-5,150],lado:[-10,10]/* * */,giro:[-40,40]/* * con la rodilla doblada */},
 tobillo:{dobla:[-60,40]/* * con el peso encima; en el aire son 20 */,lado:[-35,35]/* * */},cadera:{dobla:[-30,134],abre:[-25,45]/* * hasta 75 con el muslo levantado */,giro:[-50,50]},espalda:{dobla:[-30,90],lado:[-30,30],giro:[-45,45]/* * pecho y riñones juntos */},cuello:{dobla:[-45,45],lado:[-45,45],giro:[-80,80]}};
/** cuántas manos ocupa cada útil de escena.js */
export const mangos=u=>/hacha|azada/.test(u||'')?'dos':/maza|espada|lanza/.test(u||'')?'uno':null;
export const PUNTA={hacha:.68,azada:.83};
/** si es un gesto que se apoya en el suelo, y no va por una pared, una cornisa o un palo. Andar y correr ya pisan bien, y en el aire tienen que volar */
export const APOYA=j=>!!j.haz&&!j.pies/* a esos ya les busca el suelo asienta() */&&!/pared|borde|palo/.test(j.util||'');
export const DICE={codo:'El codo',muneca:'La muñeca',hombro:'El hombro',rodilla:'La rodilla',tobillo:'El tobillo',cadera:'La cadera',espalda:'La espalda',cuello:'El cuello'};
export function anatomia(E,pj,pb,rj,rb){const C=E.C,V=(a,b)=>N([0,1,2].map(i=>C[b*3+i]-C[a*3+i])),pt=j=>[C[j*3],C[j*3+1],C[j*3+2]],m=(a,b)=>a.map((x,i)=>x-b[i]);
 // ---- marcos de cada articulación, sacados de la postura en que está modelado ----
 const LA=[];for(const l of['L','R']){const s=l==='L'?1:-1,k=n=>J[n+'.'+l],b={l,s,c:k('clavicle'),h:k('upperarm01'),e:k('lowerarm01'),w:k('wrist'),u:k('upperleg01'),r:k('lowerleg01'),f:k('foot')};
  b.U=V(b.h,b.e);b.F=V(b.e,b.w);b.H=N(X_(b.U,b.F));b.e0=atan2(P(X_(b.U,b.F),b.H),P(b.U,b.F));const mj=pj.manos[l].j,W=pt(b.w);b.nud=mj[6];b.D=N(m(mj[6],W));/* hacia el pulgar, y hacia la palma */b.T=sin_(m(mj[3],mj[12]),b.F);b.P_=N(X_(b.F,b.T));if(P(b.P_,m(mj[0],W))<0)b.P_=b.P_.map(x=>-x);
  b.fl=N(X_(b.H,b.F));/* lado de fuera del antebrazo */b.fu=b.H.map(x=>x*(b.H[0]*s>0?1:-1));b.gz=0;
  b.Hu=sin_(X_(b.H,b.U),b.U);/* hacia dónde dobla el codo, visto desde el hombro */{const z=sin_([0,0,1],b.U),q=X_(z,b.Hu);b.rh=atan2(P(q,b.U),P(z,b.Hu))}
  b.Tm=V(b.u,b.r);b.S=V(b.r,b.f);b.K=sin_([1,0,0],b.Tm);b.k0=atan2(P(X_(b.Tm,b.S),b.K),P(b.Tm,b.S));const su=pj.suela?.[l];b.Z=N(l==='L'?[.051,0,.25]:[-.066,0,.245]);LA.push(b)}
 const loc=(G,j)=>{const p=PA[j]*4,q=[0,0,0,1];qmul(q,0,I([G[p],G[p+1],G[p+2],G[p+3]]),0,G,j*4);return q},rel=(G,a,b)=>M(I([...G.slice(a*4,a*4+4)]),[...G.slice(b*4,b*4+4)]);
 const tronco=(q,o)=>{const y=R(q,[0,1,0]);o.dobla=atan2(y[2],y[1])*GR;o.lado=asin(cl(y[0]))*GR;o.giro=tor(q,[0,1,0])*GR;return o};
 // el codo y la rodilla son bisagras: q = bisagra · lo que sobra
 const bis=(q,A,B,H,a0,o)=>{const d=R(q,B),f=atan2(P(X_(A,d),H),P(A,d)),z=M(I(qeje(...H,f-a0)),q);o.dobla=f*GR;o.lado=asin(cl(P(d,H)))*GR;o.z=z;o.f=f;return o};
 /* el giro de la cadera, como lo define la norma de biomecánica (ISB, Wu 2002): alrededor del muslo, desde el eje de lado a lado de la pelvis. Medido de otra forma, abrir la rodilla con el muslo levantado salía como si fuera un giro de más */
 const gcad=(q,d,b)=>{const r=v=>sin_(R(v,b.K),d),k0=sin_([1,0,0],d),k=r(q);return atan2(P(X_(k0,k),d),P(k0,k))};
 function angulos(G){const o={espalda:tronco(rel(G,0,3),{}),cuello:tronco(rel(G,3,6),{})};for(const b of LA){const c=bis(loc(G,b.e),b.U,b.F,b.H,b.e0,{}),qw=loc(G,b.w),tw=tor(qw,b.F),t=R(M(c.z,qeje(...b.F,tw)),b.T),tt=sin_(t,b.F);c.giro=atan2(P(tt,b.fu),P(tt,b.fl))*GR;o['codo.'+b.l]=c;
   {const s=M(qeje(...b.F,-tw),qw),d=R(s,b.F);o['muneca.'+b.l]={dobla:asin(cl(P(d,b.P_)))*GR,lado:asin(cl(P(d,b.T)))*GR}}
   {const q=rel(G,3,b.h),d=R(q,b.U),el=Math.acos(cl(-d[1]))*GR,at=asin(cl(-d[2]))*GR,cr=asin(cl(-d[0]*b.s))*GR,sw=qde(b.U,d),z=M(I(sw),q);let g=(tor(z,b.U)+b.rh)*GR*-b.s;o['hombro.'+b.l]={sube:el,atras:at,cruza:cr,giro:((g+540)%360)-180}}
   {const q=loc(G,b.u),d=R(q,b.Tm);o['cadera.'+b.l]={dobla:atan2(d[2],-d[1])*GR,abre:asin(cl(d[0]*b.s))*GR,giro:gcad(q,d,b)*GR*-b.s}}
   {const r=bis(loc(G,b.r),b.Tm,b.S,b.K,b.k0,{});r.giro=tor(r.z,b.S)*GR;o['rodilla.'+b.l]=r}
   {const d=R(loc(G,b.f),b.Z),y=R(loc(G,b.f),[1,0,0]);o['tobillo.'+b.l]={dobla:asin(cl(-P(d,b.S)))*GR,lado:asin(cl(-P(y,b.S)))*GR}}}return o}
 function excesos(G,tol=5){const a=angulos(G),r=[];for(const k in a){const[n,l]=k.split('.'),t=TOPES[n];for(const e in t){let v=a[k][e];if(v===undefined)continue;if(n==='hombro'&&e==='giro'&&a[k].sube>80/* con el brazo alto (lanzar), el giro es del hombro y del omóplato juntos */)continue;const M_=n==='cadera'&&e==='abre'?45+30*cl(a[k].dobla/60,0,1):t[e][1],x=v<t[e][0]-tol?v-t[e][0]:v>M_+tol?v-M_:0;if(x)r.push({q:n,l,e,v,x})}}return r}
 // ---- el molde: lo gordo que es cada trozo, medido sobre la piel y la túnica ----
 const HU=pj.huesos,deHu=n=>{const s=n.slice(-2);if(/^finger|^wrist/.test(n))return J['wrist'+s];if(/^upperarm/.test(n))return J['upperarm01'+s];if(/^lowerarm/.test(n))return J['lowerarm01'+s];if(/^upperleg/.test(n))return J['upperleg01'+s];if(/^lowerleg/.test(n))return J['lowerleg01'+s];if(/^foot/.test(n))return J['foot'+s];if(/^(clavicle|shoulder)/.test(n))return J['clavicle'+s];if(/^pelvis|^root/.test(n))return 0;if(/spine0[45]/.test(n))return 1;if(n==='spine03')return 2;if(/spine0[12]/.test(n))return 3;if(/^neck/.test(n))return 5;return 6};
 const VE=Array.from({length:NJ},()=>[]);{const lee=(j,b,g,vale,hu)=>{const p=new Uint16Array(b,g.p,g.n*4),si=new Uint8Array(b,g.si,g.n*4),sw=new Uint8Array(b,g.sw,g.n*4),d=hu.map(deHu),t=g.t*3,ix=g.n<65536?new Uint16Array(b,g.i,t):new Uint32Array(b,g.i,t),ya=new Set();for(const[n,a,c]of j.grupos)if(vale(n))for(let i=a;i<a+c;i++){const v=ix[i];if(ya.has(v))continue;ya.add(v);const w=new Map();for(let k=0;k<4;k++){const q=d[si[v*4+k]];w.set(q,(w.get(q)||0)+sw[v*4+k])}let mj=-1,mw=0;for(const[q,x]of w)if(x>mw){mw=x;mj=q}VE[mj].push([0,1,2].map(c=>p[v*4+c]*g.e[c]+g.mi[c]))}};lee(pj,pb,pj.g.piel,()=>true,pj.huesos);lee(rj,rb,rj.g.ropa,n=>/camisa|cinto/.test(n),rj.huesos)}
 const NT=14,NA=20,punta=j=>({[J['wrist.L']]:LA[0].nud,[J['wrist.R']]:LA[1].nud})[j]||null,EJ={0:[0,1,0],1:[0,1,0],2:[0,1,0],3:[0,1,0],6:[0,1,0]};const MO=[];
 const tramo=(j,B)=>{const A=pt(j),y=EJ[j]||N(m(B||punta(j),A)),u=sin_([0,0,1],y),w=X_(y,u),Q=VE[j].map(p=>{const d=m(p,A);return[P(d,y),P(d,u),P(d,w)]});if(!Q.length)return;const t0=Q.reduce((a,q)=>min(a,q[0]),9),t1=Q.reduce((a,q)=>max(a,q[0]),-9);/* el centro de cada rodaja, y el radio en cada dirección */const ce=[],r=new Float32Array(NT*NA);for(let i=0;i<NT;i++){const S=Q.filter(q=>abs((q[0]-t0)/(t1-t0)*(NT-1)-i)<.75);let a=[9,-9,9,-9];for(const q of S)a=[min(a[0],q[1]),max(a[1],q[1]),min(a[2],q[2]),max(a[3],q[2])];const c=S.length>3?[(a[0]+a[1])/2,(a[2]+a[3])/2]:ce[i-1]||[0,0];ce.push(c);for(const q of S){const x=q[1]-c[0],z=q[2]-c[1],k=(floor((atan2(z,x)/(2*PI)+1)*NA+.5))%NA;r[i*NA+k]=max(r[i*NA+k],hypot(x,z))}
    if(j<4)for(let k=0;k<NA;k++)r[i*NA+k]=min(j>1?.165:.2,/* sin las mangas */max(0,r[i*NA+k]-.015));for(let v=0;v<3;v++)for(let k=0;k<NA;k++)if(!r[i*NA+k]){const a=r[i*NA+(k+1)%NA],b=r[i*NA+(k+NA-1)%NA];if(a&&b)r[i*NA+k]=(a+b)/2;else if(v===2)r[i*NA+k]=max(a,b)||.6*max(...r.slice(i*NA,i*NA+NA))}}
  const paso=max(1,floor(VE[j].length/70));MO[j]={j,A,y,u,w,t0,t1,ce,r,pu:VE[j].filter((_,i)=>i%paso===0).map(p=>m(p,A))}};
 for(const j of[0,1,2,3,6])tramo(j);for(const b of LA){tramo(b.h,pt(b.e));tramo(b.e,pt(b.w));tramo(b.w);tramo(b.u,pt(b.r));tramo(b.r,pt(b.f));EJ[b.f]=N(b.Z);tramo(b.f)}
 const D_=[0,0,0];
 /** cuánto se mete en el tramo b el punto q (contado desde c.x, c.ys, c.z). dir: por dónde sale, en el mundo */
 const hondo=(G,X,b,q,dir)=>{const j=b.j,d=[q[0]-X[j*3],q[1]-X[j*3+1],q[2]-X[j*3+2]];qrot(D_,0,I([G[j*4],G[j*4+1],G[j*4+2],G[j*4+3]]),0,...d);const t=P(D_,b.y);if(t<b.t0||t>b.t1)return 0;const f=(t-b.t0)/(b.t1-b.t0)*(NT-1),i=min(NT-2,floor(f)),h=f-i,cx=b.ce[i][0]*(1-h)+b.ce[i+1][0]*h,cz=b.ce[i][1]*(1-h)+b.ce[i+1][1]*h,x=P(D_,b.u)-cx,z=P(D_,b.w)-cz,l=hypot(x,z),a=(atan2(z,x)/(2*PI)+1)*NA,k=floor(a),g=a-k,re=n=>b.r[n*NA+k%NA]*(1-g)+b.r[n*NA+(k+1)%NA]*g,ra=re(i)*(1-h)+re(i+1)*h;if(l>=ra)return 0;const o=ra-l;if(dir){const e=l||1e-6,v=[0,1,2].map(n=>(b.u[n]*x+b.w[n]*z)/e);qrot(dir,0,G,j*4,...v)}return o};
 const pun=(G,X,b,k)=>{const o=[0,0,0],p=b.pu[k];qrot(o,0,G,b.j*4,...p);o[0]+=X[b.j*3];o[1]+=X[b.j*3+1];o[2]+=X[b.j*3+2];return o};
 // qué puede tocar a qué. Lo que está unido por una articulación no cuenta: ahí la carne se aprieta
 const PAR=[];for(const[b,o]of[[LA[0],LA[1]],[LA[1],LA[0]]]){const T=[[0,'la cadera'],[1,'la barriga'],[2,'el pecho'],[3,'el pecho'],[6,'la cabeza'],[b.u,'el muslo'],[o.u,'el muslo'],[b.r,'la pierna'],[o.r,'la pierna']];for(const[t,n]of T){PAR.push([b.w,t,'La mano',n,b]);PAR.push([b.e,t,'El antebrazo',n,b])}PAR.push([b.w,o.h,'La mano','el otro brazo',b],[b.w,o.e,'La mano','el otro antebrazo',b],[b.e,o.e,'El antebrazo','el otro antebrazo',b],[b.h,1,'El brazo','la barriga',b],[b.h,2,'El brazo','el pecho',b],[b.w,b.h,'La mano','su brazo',b]);
   if(b.l==='L')PAR.push([b.w,o.w,'La mano','la otra mano',b],[b.r,o.r,'La pierna','la otra pierna',b],[b.u,o.u,'El muslo','el otro muslo',b]);PAR.push([b.f,o.r,'El pie','la otra pierna',b],[b.f,o.f,'El pie','el otro pie',b],[b.r,o.u,'La pierna','el otro muslo',b])}
 function choques(c,tol=.012){const r=[];for(const[a,b,na,nb,l]of PAR){/* los muslos se aprietan uno contra otro */const tl=na==='El muslo'?.03:tol;const A=MO[a],B=MO[b];if(!A||!B||c.mango&&nb==='la otra mano')continue;let h=0;for(let k=0;k<A.pu.length;k++){/* el muslo, cerca de la ingle, siempre roza */if(a===l.u&&P(A.pu[k],A.y)<.15)continue;if(a===l.h&&P(A.pu[k],A.y)<.12)continue;h=max(h,hondo(c.G,c.X,B,pun(c.G,c.X,A,k)))}if(h>tl)r.push({a:na,b:nb,l:l.l,h,ja:a,jb:b})}return r}

 // ---------- corregir ----------
 const QB=(a,b)=>{/* giro que lleva los ejes de casa a (a, b ⟂ a) */const c=X_(a,b),m00=a[0],m10=a[1],m20=a[2],m01=b[0],m11=b[1],m21=b[2],m02=c[0],m12=c[1],m22=c[2],tr=m00+m11+m22;let q;if(tr>0){const s=sqrt(tr+1)*2;q=[(m21-m12)/s,(m02-m20)/s,(m10-m01)/s,s/4]}else if(m00>m11&&m00>m22){const s=sqrt(1+m00-m11-m22)*2;q=[s/4,(m01+m10)/s,(m02+m20)/s,(m21-m12)/s]}else if(m11>m22){const s=sqrt(1+m11-m00-m22)*2;q=[(m01+m10)/s,s/4,(m12+m21)/s,(m02-m20)/s]}else{const s=sqrt(1+m22-m00-m11)*2;q=[(m02+m20)/s,(m12+m21)/s,s/4,(m10-m01)/s]}qnor(q,0);return q};
 const sqrt=Math.sqrt,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},g4=(G,j)=>[G[j*4],G[j*4+1],G[j*4+2],G[j*4+3]],s4=(G,j,q)=>{for(let i=0;i<4;i++)G[j*4+i]=q[i]},x3=(X,j)=>[X[j*3],X[j*3+1],X[j*3+2]],p3=(X,j,p)=>{for(let i=0;i<3;i++)X[j*3+i]=p[i]},mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 // un tope blando: cerca del límite va frenando, y nunca lo pasa
 const blando=(v,a,b,s=6)=>{const f=(x,m)=>x<m-s?x:m-s*Math.exp(-(x-m+s)/s);return v>(a+b)/2?f(v,b):-f(-v,-a)};
 for(const b of LA){b.L1=hypot(...m(pt(b.e),pt(b.h)));b.L2=hypot(...m(pt(b.w),pt(b.e)));b.M1=hypot(...m(pt(b.r),pt(b.u)));b.M2=hypot(...m(pt(b.f),pt(b.r)));b.qU=I(QB(b.U,b.H));b.qF=I(QB(b.F,b.H));b.qT=I(QB(b.Tm,b.K));b.qS=I(QB(b.S,sin_(b.K,b.S)));b.KS=sin_(b.K,b.S);
  const g=w=>{const t=sin_(R(qeje(...b.F,w),b.T),b.F);return atan2(P(t,b.fu),P(t,b.fl))};b.g0=g(0);b.gs=Math.sign(g(.1)-g(0));const a=pj.manos[b.l].agarre;b.gr=m(a.slice(0,3),pt(b.w));b.gd=N(a.slice(3,6))}
 /** el suelo: cuánto se hunde lo que apoya (pies, espinillas, muslos y cadera) y, si no apoya nada, a cuánto flota */
 const piso=(c,suelo=0)=>{let r=9,p=9;const ro=[9,9];for(const b of LA)for(const j of[b.f,b.r,b.u,0]){const B=MO[j];if(!B||j===0&&b.s<0)continue;for(let k=0;k<B.pu.length;k++){const y=pun(c.G,c.X,B,k)[1]+c.ys-suelo;if(j===b.f)p=min(p,y);else{r=min(r,y);if(j)ro[+(b.s<0)]=min(ro[+(b.s<0)],y)}}}return{resto:r,ro,pie:p,hunde:max(0,-min(r,p)),flota:max(0,min(r,p))}};
 const est=new WeakMap();
 /** el brazo, rehecho desde sus tres puntos: el codo dobla solo por su bisagra y la mano gira solo lo que deja el antebrazo */
 const brazo=(G,b,S,Ee,W,Gw,Ho,mira)=>{const u=N(m(Ee,S)),f=N(m(W,Ee)),n=X_(u,f),l=hypot(...n),k=ss(.10,.32,l);let h=sin_(Ho,u);if(k>0)h=N(mas(h.map(x=>x*(1-k)),n,k/(l||1)));h=sin_(h,u);const qh=M(QB(u,h),b.qU);const hf=sin_(h,f),qe=M(QB(f,hf),b.qF);
  let q=M(I(qe),Gw),tw=tor(q,b.F);const g=b.g0+b.gs*tw;let gg=((g*GR+540)%360)-180;const g2=mira?gg:blando(gg,TOPES.codo.giro[0],TOPES.codo.giro[1]);const t2=tw+(g2-gg)/GR*b.gs;const s=M(qeje(...b.F,-tw),q),d=R(s,b.F);let do_=asin(cl(P(d,b.P_)))*GR,la=asin(cl(P(d,b.T)))*GR;
  if(mira){const G3=g4(G,3),dl=R(I(G3),u),at=asin(cl(-dl[2]))*GR,cr=asin(cl(-dl[0]*b.s))*GR,el=Math.acos(cl(-dl[1]))*GR,z=M(I(qde(b.U,dl)),M(I(G3),qh));let gi=((tor(z,b.U)+b.rh)*GR*-b.s+540)%360-180;const e=(v,t)=>max(0,v-t[1],t[0]-v);return e(at,TOPES.hombro.atras)**2+e(cr,TOPES.hombro.cruza)**2+(el>80?.2:1)*e(gi,TOPES.hombro.giro)**2+e(gg,[-80,80])**2+(e(do_,[-60,70])**2+e(la,[-22,14])**2)*1.5}
  do_=blando(do_,...TOPES.muneca.dobla);la=blando(la,...TOPES.muneca.lado,5);let sd=sin(do_/GR),sl=sin(la/GR);const m2=hypot(sd,sl);if(m2>.94){sd*=.94/m2;sl*=.94/m2}const k2=sqrt(max(0,1-sd*sd-sl*sl)),d2=N([0,1,2].map(i=>b.F[i]*k2+b.P_[i]*sd+b.T[i]*sl));const qf=M(qe,qeje(...b.F,t2));s4(G,b.h,qh);s4(G,b.e,qf);/* el giro va en el antebrazo, y la muñeca solo dobla */s4(G,b.w,M(qf,qde(b.F,d2)));return h};
 const dos=(S,W,po,L1,L2)=>{let v=m(W,S),d=hypot(...v)||1e-6;const D=cl(d,abs(L1-L2)+.02,(L1+L2)*.9985);v=v.map(x=>x/d);const a=(L1*L1-L2*L2+D*D)/(2*D),h=sqrt(max(1e-8,L1*L1-a*a)),o=sin_(m(po,S),v);return[mas(mas(S,v,a),o,h),mas(S,v,D)]};
 const vuel=(p,S,e,a)=>mas(S,R(qeje(...e,a),m(p,S)));
 /** repone a los que cuelgan: mueve el sitio de los hijos de j después de girarlo */
 const HI=Array.from({length:NJ},(_,j)=>{const r=[];for(let k=1;k<NJ;k++){let p=k;while(p>0&&p!==j)p=PA[p];if(p===j&&k!==j)r.push(k)}return r});
 const giraTodo=(G,X,j,q)=>{const p=x3(X,j);s4(G,j,M(q,g4(G,j)));for(const k of HI[j]){s4(G,k,M(q,g4(G,k)));p3(X,k,mas(p,R(q,m(x3(X,k),p))))}};
 // la espalda y el cuello: lo que sobra se quita por igual entre sus vértebras
 const columna=(G,X,a,JS,t)=>{for(let v=0;v<2;v++){const o=tronco(rel(G,a,JS[JS.length-1]),{}),d=blando(o.dobla,...t.dobla),l=blando(o.lado,...t.lado),g=blando(o.giro,...t.giro);const ex=abs(d-o.dobla)+abs(l-o.lado)+abs(g-o.giro);if(ex<.5)return;for(const j of JS){const A=g4(G,a);const q=M(qeje(...R(A,[1,0,0]),(d-o.dobla)/GR/JS.length),M(qeje(...R(A,[0,0,1]),-(l-o.lado)/GR/JS.length),qeje(...R(A,[0,1,0]),(g-o.giro)/GR/JS.length)));giraTodo(G,X,j,q)}}};
 /** la pierna, desde la ingle y el tobillo: la rodilla dobla hacia delante, por su bisagra */
 const pierna=(G,b,S,Kn,F_)=>{const T=N(m(Kn,S)),s=N(m(F_,Kn)),n=X_(T,s),l=hypot(...n),Ko=R(g4(G,b.u),b.K);const k=ss(.06,.25,l);let h=sin_(Ko,T);if(k>0)h=N(mas(h.map(x=>x*(1-k)),n,k/l));h=sin_(h,T);s4(G,b.u,M(QB(T,h),b.qT));s4(G,b.r,M(QB(s,sin_(h,s)),b.qS))};
 function corrige(c,dt=1/60,{manos=true,pies=true,util=null/* 'uno' o 'dos': lleva una herramienta en una mano o en las dos */,suelo=null/* a qué altura está el suelo, si se apoya en él */,punta:punta_=.7/* dónde trabaja: metros desde la mano izquierda, o 'suelo' */}={}){const{G,X}=c;let e=est.get(c);if(!e)est.set(c,e={a:[0,0],d:[[0,0,0],[0,0,0]],r:[0,0],t:[0,0]});
  // el suelo: si se hunde una rodilla, sube el cuerpo y el otro pie se queda; si flota, baja entero
  // nadie se tiene de puntillas sobre las uñas: si los dos pies caen en punta y es lo que apoya, se posan
  if(suelo!==null){const Z=LA.map(b=>R(g4(G,b.f),b.Z)),pu=Z.map(z=>-asin(cl(z[1]))),q0=piso(c,suelo),o=min(q0.ro[0],q0.ro[1])>.12?ss(.45,.8,min(pu[0],pu[1])):0;e.pu??=o;e.pu+=cl(o-e.pu,-5*dt,5*dt);if(e.pu>.01)LA.forEach((b,i)=>{const x=max(0,pu[i]-.2)*e.pu;if(x>.01)s4(G,b.f,M(qeje(...N(X_(Z[i],[0,1,0])),x),g4(G,b.f)))})}
  if(suelo!==null){const q=piso(c,suelo),su=!pies&&q.resto<-.005?-q.resto:0,ba=!su&&q.flota>.01?-q.flota:0,v=(k,o)=>{const d=o-(e[k]??=o),M_=1.2*dt;return e[k]+=cl(d,-M_,M_)};const a=v('su',su),b_=v('ba',ba);if(abs(a+b_)>.001){c.ys+=a+b_;LA.forEach((b,i)=>{const k='r'+i,o=q.ro[i]>.05?1:0;e[k]??=o;e[k]+=cl(o-e[k],-4*dt,4*dt);if(a*e[k]>.001){const S=x3(X,b.u),F=x3(X,b.f),F2=[F[0],F[1]-a*e[k],F[2]],q=qde(N(m(F,S)),N(m(F2,S)));p3(X,b.r,mas(S,R(q,m(x3(X,b.r),S))));p3(X,b.f,F2);s4(G,b.u,M(q,g4(G,b.u)));s4(G,b.r,M(q,g4(G,b.r)))}})}}else e.su=e.ba=undefined;
const ks=1-Math.exp(-dt*14),W_=LA.map(b=>[x3(X,b.e),x3(X,b.w),x3(X,b.r)]),gy=qeje(0,1,0,c.g||0),gi_=I(gy),/* lo corregido entra y sale sin tirones: como mucho, metro y medio por segundo */poco=(i,k,p)=>{e.o??=[{},{}];const o=e.o[i],n=R(gi_,m(p,W_[i][k])),v=o[k];if(!v){o[k]=n;return p}const d=m(n,v),l=hypot(...d),M_=1.5*dt+1e-5;o[k]=l>M_?mas(v,d,M_/l):n;return mas(W_[i][k],R(gy,o[k]))};
  const MA=LA.map(b=>{const w=x3(X,b.w);if(suelo!==null)w[1]=max(w[1],suelo+.03-c.ys);return[w,g4(G,b.w)]}),/* con herramienta manda el puño: la herramienta se queda donde estaba, y si una mano no cabe corre por el mango */PU=LA.map((b,i)=>mas(MA[i][0],R(MA[i][1],b.gr))),eje=util==='dos'?(()=>{const v=m(PU[1],PU[0]),l=hypot(...v),w=ss(.05,.22,l);let g=R(MA[1][1],LA[1].gd);if(P(g,v)<0&&w>0)g=g.map(x=>-x);return N(mas(g.map(x=>x*(1-w)),v,w/(l||1)))})():null;c.mango=null;c.puno=util==='uno'?R(MA[1][1],LA[1].gd):null;
  // el muslo no sube más: la pelvis se echa atrás y la espalda se redondea, como al sentarse en el suelo. Los pies no se mueven
  {let x=0;for(const b of LA){const d=R(loc(G,b.u),b.Tm),v=Math.acos(cl(-d[1]))*GR;if(d[2]>0)x=max(x,v-blando(v,-30,TOPES.cadera.dobla[1]))}e.p??=0;e.p+=(min(x,45)-e.p)*ks;const y=max(x*.6,0)+e.p*.4;if(y>.3){const pi=LA.map(b=>[b.u,b.r,b.f].map(j=>g4(G,j)).concat([x3(X,b.r),x3(X,b.f)])),ej=R(g4(G,0),[1,0,0]);giraTodo(G,X,0,qeje(...ej,-y/GR));for(const j of[1,2,3])giraTodo(G,X,j,qeje(...ej,y/GR/3));LA.forEach((b,i)=>{[b.u,b.r,b.f].forEach((j,k)=>s4(G,j,pi[i][k]));p3(X,b.r,pi[i][3]);p3(X,b.f,pi[i][4])})}}
  // las manos se quedan donde estaban aunque la espalda se corrija
  columna(G,X,0,[1,2,3],TOPES.espalda);columna(G,X,3,[4,5,6],TOPES.cuello);
  LA.forEach((b,i)=>{ // ---- piernas ----
   const S=x3(X,b.u);let F_=x3(X,b.f),Kn=x3(X,b.r);const Gf=g4(G,b.f);
   // la rodilla no dobla hacia atrás ni de lado: mira hacia donde mira el muslo y la punta del pie
   const ej=N(m(F_,S)),de=sin_(R(g4(G,b.u),X_(b.K,b.Tm).map(x=>-x)),ej),pr=sin_(m(Kn,S),ej),an=atan2(P(X_(de,pr),ej),P(de,pr))*GR,fl=hypot(...X_(N(m(Kn,S)),N(m(F_,Kn))));const an_=abs(an),lim=Math.sign(an)*(an_<50?an_:50*(180-an_)/130);if(abs(lim-an)>.5&&fl>.02)Kn=vuel(Kn,S,ej,(lim-an)/GR);
   let r=dos(S,F_,Kn,b.M1,b.M2);
   // el tobillo no da más: se levanta el talón, apoyado en la bola del pie
   {const Z=R(Gf,b.Z),s=N(m(r[1],r[0])),do_=asin(cl(-P(Z,s)))*GR,x=max(0,do_-blando(do_,-60,TOPES.tobillo.dobla[1],5));e.t[i]+=(x-e.t[i])*ks;const x_=max(x,0)*.5+e.t[i]*.5;if(x_>.3){const ax=N(X_(Z,s)),q=qeje(...ax,x_*1.25/GR),bo=[0,0,0];const S1=E.bola?.[i]||[b.l==='L'?.248:-.179,.004,.075];const v=R(Gf,m(S1,pt(b.f))),v2=R(q,v);F_=mas(F_,m(v,v2));s4(G,b.f,M(q,Gf));r=dos(S,F_,Kn,b.M1,b.M2)}}
   // los dedos no entran en el suelo
   if(suelo!==null){let y=0;const B=MO[b.f];p3(X,b.f,r[1]);for(let k=0;k<B.pu.length;k++)y=min(y,pun(G,X,B,k)[1]+c.ys-suelo);y=max(y,-.06)*(pies?ss(.32,.45,hypot(...m(r[1],S))):1);if(y<-.004){F_=[r[1][0],r[1][1]-y-.004,r[1][2]];r=dos(S,F_,Kn,b.M1,b.M2)}}
   if(!pies)F_=r[1];p3(X,b.r,r[0]);p3(X,b.f,r[1]);pierna(G,b,S,r[0],r[1]);
   const dl=R(I(g4(G,b.r)),R(g4(G,b.f),[1,0,0])),la=asin(cl(-P(dl,b.S)))*GR,l2=blando(la,...TOPES.tobillo.lado);if(abs(l2-la)>.5)s4(G,b.f,M(qeje(...R(g4(G,b.f),b.Z),(l2-la)/GR),g4(G,b.f)))});
  if(!pies)for(let v=0;v<4;v++){const[a,o]=LA,D=[[0,0,0],[0,0,0]],K=[[0,0,0],[0,0,0]];let n=0;const dir=[0,0,0];for(const[x,y,i]of[[a.r,o.r,0],[o.r,a.r,1],[a.r,o.u,0],[o.r,a.u,1],[a.f,o.f,0],[a.f,o.r,0],[o.f,a.r,1],[a.u,o.u,0]]){const A=MO[x],B=MO[y];let h=0,d=null,s=0;for(let k=0;k<A.pu.length;k+=2){const ax=P(A.pu[k],A.y);if((x===a.u||x===o.u)&&ax<.15)continue;const q=hondo(G,X,B,pun(G,X,A,k),dir);if(q>h){h=q;d=[...dir];s=ax}}if(h<.012)continue;h=(h-.01)*.6;n++;const t=x===a.u||x===o.u?0:x===a.f||x===o.f?1:cl(s/.41,0,1);D[i]=mas(D[i],d,h*t);K[i]=mas(K[i],d,h*(1-t));D[1-i]=mas(D[1-i],d,-h*t);K[1-i]=mas(K[1-i],d,-h*(1-t))}if(!n)break;
   LA.forEach((b,i)=>{const S=x3(X,b.u),r=dos(S,mas(x3(X,b.f),D[i]),mas(x3(X,b.r),K[i]),b.M1,b.M2);p3(X,b.r,r[0]);p3(X,b.f,r[1]);pierna(G,b,S,r[0],r[1])})}
  // los brazos entre las piernas: se abren las rodillas para hacerles sitio
  if(manos)LA.forEach((b,i)=>{const S=x3(X,b.u),F_=x3(X,b.f),ej=N(m(F_,S)),dir=[0,0,0];let w=0;/* con el talón pegado al culo no hay por dónde girar la rodilla; y no se abre más de lo que da la cadera */const o_=loc(G,b.u),dv=R(o_,b.Tm),gi=abs(gcad(o_,dv,b))*GR,ma=.5*ss(.22,.45,hypot(...m(F_,S)))*(1-ss(35,60,gi));if(ma>.01)for(const v of[0,1,2]){let h=0,d=null;for(const a of LA)for(const j of[a.w,a.e])for(const t of[b.u,b.r])for(let k=0;k<MO[j].pu.length;k+=2){const q=hondo(G,X,MO[t],pun(G,X,MO[j],k),dir);if(q>h){h=q;d=[...dir]}}if(h<.01)break;const K=x3(X,b.r),q=sin_(m(K,S),ej),la=X_(ej,q),ra=abs(P(m(K,S),q));if(ra<.06)break;w+=cl(-P(d,la)*h/ra,-.25,.25);const p=vuel(K,S,ej,cl(-P(d,la)*h/ra,-.25,.25));p3(X,b.r,p);pierna(G,b,S,p,F_)}
   e.t2??=[0,0];const s=e.t2[i]+(cl(w,-ma,ma)-e.t2[i])*(1-Math.exp(-dt*8)),K=x3(X,b.r);e.t2[i]=s;if(abs(s-w)>.002){const p=vuel(K,S,ej,s-w);p3(X,b.r,p);pierna(G,b,S,p,F_)}});
  LA.forEach((b,i)=>{const K=x3(X,b.r),n=poco(i,2,K);if(hypot(...m(n,K))>.001){const S=x3(X,b.u),r=dos(S,x3(X,b.f),n,b.M1,b.M2);p3(X,b.r,r[0]);pierna(G,b,S,r[0],x3(X,b.f))}});
  if(manos){ // ---- brazos ----
   const H=LA.map((b,i)=>({b,i,S:x3(X,b.h),Gw:MA[i][1],Ho:R(g4(G,b.h),b.H),E:x3(X,b.e),W:x3(X,b.w),D:[0,0,0]}));
   const pinta=(h,r)=>{h.E=r[0];h.W=r[1];p3(X,h.b.e,h.E);p3(X,h.b.w,h.W);h.Ho=brazo(G,h.b,h.S,h.E,h.W,h.Gw,h.Ho)},
    // el codo no da la vuelta al brazo: como mucho, un cuarto de vuelta
    codo=(h,W)=>{const ej=N(m(W,h.S)),a=sin_(h.po,ej),p=sin_(m(h.E,h.S),ej),an=atan2(P(X_(a,p),ej),P(a,p)),l=cl(an,-1.5,1.5);return dos(h.S,W,an===l?h.E:vuel(h.E,h.S,ej,l-an),h.b.L1,h.b.L2)},
    // la mano, o el puño si lleva algo, en su sitio
    lleva=(h,p)=>{if(!util){pinta(h,codo(h,p));return}for(let v=0;v<2;v++)pinta(h,codo(h,mas(p,R(g4(G,h.b.w),h.b.gr),-1)))},
    // lo que sobra de cada brazo: hacia dónde hay que apartar el codo y la mano
    choque=h=>{const b=h.b,O=LA[1-h.i];let mE=[0,0,0],mW=[0,0,0],hE=0,hW=0,n=0;const dir=[0,0,0],mira=(a,t,f)=>{const A=MO[a],B=MO[t];if(!A||!B)return;let h=0,d=null,s=0;for(let k=0;k<A.pu.length;k++){const ax=P(A.pu[k],A.y);if(a===b.h&&ax<.12)continue;const o=hondo(G,X,B,pun(G,X,A,k),dir);if(o>h){h=o;d=[...dir];s=ax}}if(h<.006)return;f(h-.004,d,s);n++};
     for(const t of[0,1,2,3,6,b.u,O.u,b.r,O.r]){mira(b.w,t,(h,d)=>{if(h>hW){hW=h;mW=d.map(x=>x*h)}});mira(b.e,t,(h,d,s)=>{const k=cl(s/b.L2,0,1);if(h*(1-k)>hE){hE=h*(1-k);mE=d.map(x=>x*h*(1-k))}if(h*k>hW){hW=h*k;mW=d.map(x=>x*h*k)}})}for(const t of[1,2])mira(b.h,t,(h,d,s)=>{const k=cl(s/b.L1,0,1);if(h*k>hE){hE=h*k;mE=d.map(x=>x*h*k)}});if(h.i&&!eje)for(const t of[O.w,O.e,O.h])mira(b.w,t,(h,d)=>{if(h>hW){hW=h;mW=d.map(x=>x*h)}});return n?[mE,mW]:null};
   for(const h of H){if(hypot(...m(h.W,MA[h.i][0]))>1e-4){const r=dos(h.S,MA[h.i][0],h.E,h.b.L1,h.b.L2);h.E=r[0];h.W=r[1]}
    // primero, el codo busca el sitio donde nada va forzado, sin mover la mano
    const{b,i,S,Gw}=h,ej=N(m(h.W,S)),co=a=>{const p=vuel(h.E,S,ej,a);let q=0;for(const j of[1,2])q=max(q,hondo(G,X,MO[j],p));return brazo(G,b,S,p,h.W,Gw,R(qeje(...ej,a),h.Ho),true)+(q*100)**2*12+(a*GR)**2*.02};let mj=0,mc=co(0);if(mc>8)for(let a=-1.4;a<=1.41;a+=.2){const v=co(a);if(v<mc){mc=v;mj=a}}e.a[i]+=(mj-e.a[i])*(1-Math.exp(-dt*9));if(abs(e.a[i])>.004){h.Ho=R(qeje(...ej,e.a[i]),h.Ho);h.E=vuel(h.E,S,ej,e.a[i])}
    h.po=sin_(m(h.E,S),ej);pinta(h,[h.E,h.W])}
   const blanco=util?PU:MA.map(x=>x[0]);
   if(eje){ // una herramienta en las dos manos: gira alrededor de la punta que trabaja, que no se mueve, y las manos van con ella
    const a=PU[0],sep=P(m(PU[1],a),eje),y0=a[1]+c.y-c.ys,la=punta_==='suelo'?cl(-y0/(abs(eje[1])>.3?eje[1]:-.3),-3,3):punta_,F_=mas(a,eje,la);let D=R(gy,e.m||[0,0,0]);
    const sit=()=>{const A=mas(a,D),q=N(m(F_,A).map(x=>x*Math.sign(la)));c.mango={a:A,d:q,b:mas(A,q,sep)};return[A,mas(m(PU[1],mas(a,eje,sep)),c.mango.b)]};
    let q=sit();for(const h of H)lleva(h,q[h.i]);const ini=D;for(let v=0;v<6;v++){let n=0,M2=[0,0,0];for(const h of H){const r=choque(h);if(!r)continue;n++;h.E=mas(h.E,r[0]);const k=h.i?cl(la/(la-sep||.01),.3,2.5):1;M2=mas(M2,mas(r[1],r[0],.5),k*.8)}if(!n)break;D=mas(D,M2);const l=hypot(...D);if(l>.25)D=D.map(x=>x*.25/l);q=sit();for(const h of H)lleva(h,q[h.i])}
    {let d=m(D,ini);const l=hypot(...d),t=hypot(...D)<hypot(...ini)?.5*dt:1.2*dt;if(l>t){D=mas(ini,d,t/l);q=sit();for(const h of H)lleva(h,q[h.i])}}
    if(hypot(...ini)>0&&hypot(...m(D,ini))<1e-6)D=D.map(x=>x*Math.exp(-dt*2.5));e.m=R(gi_,D)}
   else{e.m=null;for(const h of H){const i=h.i;let D=R(gy,e.d[i]);lleva(h,mas(blanco[i],D));
     for(let v=0;v<6;v++){const r=choque(h);if(!r)break;h.E=mas(h.E,r[0]);D=mas(mas(D,r[1]),r[0],.8);const l=hypot(...D);if(l>.3)D=D.map(x=>x*.3/l);lleva(h,mas(blanco[i],D))}
     // lo apartado se guarda y se suelta despacio, para que no tiemble
     const nu=R(gi_,D),kk=hypot(...nu)>hypot(...e.d[i])?1-Math.exp(-dt*30):1-Math.exp(-dt*6);e.d[i]=e.d[i].map((x,k)=>(x+(nu[k]-x)*kk)*(1-.6*dt*6))}}
   // que no dé tirones: ni la mano corre más de metro y medio por segundo sobre su movimiento, ni el codo gira más deprisa que un brazo
   for(const h of H){const i=h.i,Wn=poco(i,1,h.W),ej=N(m(Wn,h.S)),q0=e.q?.[i]?R(gy,e.q[i]):m(h.E,h.S)/* hacia dónde miraba el codo hace un cuadro */,a=sin_(q0,ej),p=sin_(m(h.E,h.S),ej),an=atan2(P(X_(a,p),ej),P(a,p));const M_=9*dt,v=cl(an,-M_,M_);if(hypot(...m(Wn,h.W))>.001||abs(v-an)>.001)pinta(h,dos(h.S,Wn,mas(h.S,R(qeje(...ej,v),a),1),h.b.L1,h.b.L2));(e.q??=[])[i]=R(gi_,m(h.E,h.S))}
   // y la herramienta, por donde de verdad están los dos puños
   if(eje&&c.mango){const g=H.map(h=>mas(h.W,R(g4(G,h.b.w),h.b.gr))),q=m(g[1],g[0]),l=hypot(...q),w=ss(.06,.2,l),s=P(q,c.mango.d)<0?-1:1,d=N(mas(c.mango.d.map(x=>x*(1-w)),q,s*w/(l||1))),me=mas(g[0],q,.5);c.mango={a:mas(me,d,-s*l/2),b:mas(me,d,s*l/2),d}}}
  return c}
 /** con armadura, el cuerpo es más gordo: metros de más en el tronco y en la cabeza */
 const viste=({tronco=0,cabeza=0}={})=>{for(const j of[0,1,2,3,6]){const B=MO[j];B.r0??=B.r.slice();const k=j===6?cabeza:tronco;for(let i=0;i<B.r.length;i++)B.r[i]=B.r0[i]+k}};
 /** cuánto se mete en el cuerpo un punto de fuera (la hoja de una espada), y por dónde sale */
 const fuera=(c,p,dir,sin_mano)=>{let h=0;const d=[0,0,0],q=[p[0]-c.x,p[1]-c.ys,p[2]-c.z];for(let j=0;j<NJ;j++){if(!MO[j]||sin_mano?.includes(j))continue;const o=hondo(c.G,c.X,MO[j],q,d);if(o>h){h=o;if(dir)for(let i=0;i<3;i++)dir[i]=d[i]}}return h};
 return{piso,angulos,excesos,choques,corrige,viste,fuera,LA,MO,hondo,pun,loc}}
