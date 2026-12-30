// Los brazos vistos desde sus ojos, uno solo para todo: la capa (obrador.js) y la faena de pie (faena.js).
//   const br=brazos(c,so,po)   c = el cuerpo del caminante · so = el soldado · po = posesDia (de ahí salen los hombros ya colocados)
//   Se piensa en los ejes del cuerpo (x a su izquierda, y hacia arriba, z hacia delante). A cada mano se le dice qué coge: br.pide('L'|'R',modo,punto,eje,hacia,dedos,prisa)
//     modo 'puño' (el centro del puño en el punto, con el eje del meñique al pulgar) · 'pinza' (las yemas) · 'palma';  hacia = de dónde sale el antebrazo (punto − br.EL.L);  dedos = una de DE
//   luego br.mide(br.B_.L,dt) da la muñeca; dentro de po.haz, después de colocar el cuerpo, b.peso manda y br.pinta1(b,L) calcula codo, antebrazo y muñeca · br.dedos('L',dt) cierra los dedos · br.cambia('L',s) para ir de una sujeción a otra sin saltos
import * as T from 'three';import {ss,lp} from './terreno.js';import {J} from './cuerpo.js';
const {sin,PI,abs,min,max,hypot,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q_=()=>new T.Quaternion(),ex=(dt,k)=>1-exp(-dt*k);
// la mano en reposo (piel.json): g = el centro de lo que coge un puño, a = su eje, del meñique al pulgar; pz = donde se tocan las yemas del pulgar y el índice
const MANO={L:{g:V(.51387,.99376,.27241),a:V(-.5031,.58348,.63753),pz:V(.495,.976,.330)},R:{g:V(-.51487,.99376,.27241),a:V(.5031,.58348,.63753),pz:V(-.495,.976,.330)}};
// los dedos: cuánto agarra, y cada uno [índice, corazón, anular, meñique, pulgar] (más, se cierra; menos, se estira)
export const DE={palo:[1,0,0,0,0,0],suelta:[0,.25,.32,.40,.46,.12],pinza:[0,.60,.86,1.06,1.12,.62],cabo:[0,.72,.90,1.02,1.08,.80],puño:[.86,.12,.10,.10,.10,.25],piedra:[0,.40,.42,.50,.58,.22],cuenco:[0,.26,.30,.36,.42,-.12],nucleo:[0,.42,.48,.52,.56,.45],bola:[0,.16,.14,.18,.24,-.10],va:[0,.12,.16,.22,.28,-.05]};
export const EL={L:V(.40,.60,.06),R:V(-.40,.60,.06)};// por dónde anda el codo: la mano sale recta de ahí
DE.puño2=[0,.95,1.05,1.12,1.15,1.05];DE.puño2.pz=[.002,.008,-.021];DE.cabo.pz=[.002,.002,-.010];
export function brazos(c,so,po){const v1=V(),v2=V(),v3=V(),q3=Q_(),m1=new T.Matrix4(),br={EL,DE,t:0};
 const base=(q,x,y)=>{v1.copy(x).normalize();v2.copy(y).addScaledVector(v1,-v1.dot(y)).normalize();v3.crossVectors(v1,v2);return q.setFromRotationMatrix(m1.makeBasis(v1,v2,v3))};
 const C=c.E.C,pj=(j,v=V())=>v.set(C[j*3],C[j*3+1],C[j*3+2]),B_=br.B_={};for(const l of['L','R']){const sh=J['upperarm01.'+l],el=J['lowerarm01.'+l],wr=J['wrist.'+l],A=pj(el).sub(pj(sh)),D=pj(wr).sub(pj(el)),h=V().crossVectors(A,D).normalize(),w0=pj(wr),m=MANO[l],b={sh,el,wr,cla:J['clavicle.'+l],l1:A.length(),l2:D.length(),w0,qa:base(Q_(),A,h).invert(),qb:base(Q_(),D,h).invert(),eje:D.clone().normalize(),polo:V(l==='L'?.75:-.75,-.62,-.30)};
  b.puño={p:m.g.clone().sub(w0),q:base(Q_(),m.a,V().copy(m.g).sub(w0)).invert()};b.pinza={p:m.pz.clone().sub(w0),q:base(Q_(),V().copy(m.pz).sub(w0),m.a).invert()};b.pz0=b.pinza.p.clone();b.sg=l==='R'?1:-1;b.palma={p:m.g.clone().sub(w0),q:b.pinza.q};
  // lo que se le pide a la mano: que el punto p de su puño (o de sus yemas) caiga en g, con el eje x por x y lo demás hacia y
  Object.assign(b,{modo:'puño',g:V(),x:V(1,0,0),y:V(0,0,1),w:V(),Q:Q_(),wa:V(),Qa:Q_(),k:1,T:.3,peso:0,dd:[0,.2,.2,.2,.2,0],de:DE.suelta,w1:V(),Q1:Q_(),vd:14,doblez:0,giro:0});B_[l]=b}
 const cambia=(l,T_=.3)=>{const b=B_[l];b.wa.copy(b.w1);b.Qa.copy(b.Q1);b.k=0;b.T=T_};
 const Lq=Q_(),G_=Q_(),qu=Q_(),ql=Q_(),qr=Q_(),S_=V(),W_=V(),me=V(),po_=V(),hh=V();
 const saca4=(q,L,j)=>q.set(L[j*4],L[j*4+1],L[j*4+2],L[j*4+3]),mete4=(L,j,q,w)=>{saca4(Lq,L,j).slerp(q,w);L[j*4]=Lq.x;L[j*4+1]=Lq.y;L[j*4+2]=Lq.z;L[j*4+3]=Lq.w};
 const mide=(b,dt)=>{// dónde cae la muñeca. Al cerrar más los dedos, las yemas se juntan un poco más adentro
  {const z=b.de.pz,k=ex(dt,b.vd),p=b.pinza.p,o=b.pz0;p.x+=(o.x+(z?z[0]*b.sg:0)-p.x)*k;p.y+=(o.y+(z?z[1]:0)-p.y)*k;p.z+=(o.z+(z?z[2]:0)-p.z)*k}
  const r=b[b.modo];base(b.Q,b.x,b.y).multiply(r.q);b.w.copy(r.p).applyQuaternion(b.Q).negate().add(b.g);if(!b.k)b.T=max(b.T,b.wa.distanceTo(b.w)*.56);b.k=min(1,b.k+dt/b.T);const k=ss(0,1,b.k);if(k<1){b.w1.copy(b.wa).lerp(b.w,k);b.w1.y+=.035*sin(k*PI)*min(1,b.wa.distanceTo(b.w)*4);b.Q1.copy(b.Qa).slerp(b.Q,k)}else{b.w1.copy(b.w);b.Q1.copy(b.Q)}};
 const pinta1=(b,L)=>{if(b.peso<.004)return;S_.set(po.X[b.sh*3],po.X[b.sh*3+1],po.X[b.sh*3+2]);W_.copy(b.w1).sub(S_);const R=min(W_.length(),(b.l1+b.l2)*.996);W_.normalize();po_.copy(b.polo).addScaledVector(W_,-W_.dot(b.polo)).normalize();const k=(b.l1**2-b.l2**2+R*R)/(2*R),h=Math.sqrt(max(1e-6,b.l1**2-k*k));me.copy(W_).multiplyScalar(k).addScaledVector(po_,h);W_.multiplyScalar(R).sub(me);hh.crossVectors(me,W_).normalize();
  base(qu,me,hh).multiply(b.qa);base(ql,W_,hh).multiply(b.qb);
  // el retorcido se lo lleva casi todo el antebrazo hacia el lado que aguanta la muñequera; hacia el otro, la muñeca
  qr.copy(ql).invert().multiply(b.Q1);if(qr.w<0)qr.set(-qr.x,-qr.y,-qr.z,-qr.w);const tw=2*Math.atan2(qr.x*b.eje.x+qr.y*b.eje.y+qr.z*b.eje.z,qr.w);b.giro=tw;ql.multiply(q3.setFromAxisAngle(b.eje,-b.sg*lp(.15,-b.sg*tw*.86,ss(-.1,.5,-b.sg*tw))));qr.copy(ql).invert().multiply(b.Q1);b.doblez=2*Math.acos(min(1,abs(qr.w)));
  saca4(G_,po.G,b.cla).invert().multiply(qu);mete4(L,b.sh,G_,b.peso);mete4(L,b.el,G_.copy(qu).invert().multiply(ql),b.peso);mete4(L,b.wr,qr,b.peso)};
 const dedos=br.dedos=(l,dt,frio=0,tt=br.t)=>{const b=B_[l],m=so.mano?.[l];if(!m)return;const k=ex(dt,b.vd);for(let i=0;i<6;i++)b.dd[i]+=(b.de[i]-b.dd[i])*k;m.agarra=b.dd[0];m.puno=m.abierta=0;m.prisa=60;const q=m.q??=[0,0,0,0,0];const tr=frio*.10;for(let i=0;i<5;i++)q[i]=b.dd[i+1]+tr*sin(tt*(41+i*3)+i*2)+.018*sin(tt*(1.1+.2*i)+i*1.9)};
 /** dónde están de verdad las yemas o el puño */const yemas=(l,o,q='pinza')=>{const b=B_[l];return o.copy(b[q].p).applyQuaternion(b.Q1).add(b.w1)};
 const pide=(l,modo,gx,X_,Y_,de,vd=14)=>{const b=B_[l];b.modo=modo;b.g.copy(gx);b.x.copy(X_);b.y.copy(Y_);b.de=de;b.vd=vd};
 /** lo que le falta al brazo para llegar: metros */const falta=b=>{S_.set(po.X[b.sh*3],po.X[b.sh*3+1],po.X[b.sh*3+2]);return max(0,b.w1.distanceTo(S_)-(b.l1+b.l2)*.996)};
 return Object.assign(br,{base,cambia,mide,pinta1,dedos,yemas,pide,falta})}
