// La cabeza del que mira: dónde están los ojos, cómo cabecean al andar, cómo se sacude con cada golpe, cómo cae y cómo lo levantan. No dibuja: mueve M.cam y deja lo que los brazos necesitan saber.
//   const W=vista(M);  W.pon(yaw);  cada cuadro: W.paso(dt,J)  (J = {x,z,g,vx,vz,guar})
//   W.gira(dx,dy)        mirar con el ratón. Peleando, la vista vuelve sola al rival; con W.libre=true gira el cuerpo (W.gir, que recoge quien mande en J.g)
//   W.sube                los ojos suben tanto (radianes) a buscar una hoja en alto; lo pone la pelea
//   W.golpe({a,f,sube})  sacudida: a = rumbo de donde viene; f = .3 un roce en el escudo, 1 un golpe al cuerpo, 2,5 a la cabeza
//   W.rueda(L,{ojo,suave,mira})  la cámara la lleva el guion. L = [[segundo, {alto,pit,rol,yaw,del,lat}, curva], …]; del y lat, metros hacia delante y a la derecha de J según `yaw0`. W.suelta(s) devuelve el mando en s segundos
//   W.viene(s)            entra en los ojos desde donde esté la cámara (la de fuera)
import * as T from 'three';import {cl,ss,lp} from './terreno.js';
const {sin,cos,PI,abs,exp,hypot,max,min}=Math,ang=a=>Math.atan2(sin(a),cos(a));
export const ALTO=1.63;
/** curvas: s, suave · c, como cae un cuerpo (cada vez más deprisa) · f, frena al llegar · g, de golpe */
const CUR={s:k=>k*k*(3-2*k),c:k=>k*k,f:k=>1-(1-k)*(1-k),g:k=>k<1?0:1,l:k=>k};
export function vista(M){const cam=M.cam,E=new T.Euler(0,0,0,'YXZ'),W={p:new T.Vector3(),q:cam.quaternion,x:0,z:0,yaw:PI,pit:0,rol:0,lx:0,ly:0,v:0,fase:0,vel:[0,0],yawV:0,pitV:0,alto:ALTO,t:0,resp:.6,libre:false,gir:0,pasos:0,cojea:0,rumbo:PI,mareo:0,ex:0,ez:0,base:-.05};
 // muelles: sitio (3) y giro (3)
 const s=new Float32Array(6),u=new Float32Array(6),K=[120,120,120,95,95,80],R=[13,13,13,11,11,9];let G=null,su=null,ux=0,uz=0;
 const C={alto:ALTO,pit:0,rol:0,yaw:0,del:0,lat:0},C0={...C},Q=new T.Quaternion(),QA=new T.Quaternion(),PA=new T.Vector3();
 W.pon=yaw=>{W.yaw=yaw;W.lx=W.ly=0;s.fill(0);u.fill(0);W._y=undefined;W._jx=undefined;W.ex=W.ez=ux=uz=0};
 W.gira=(dx,dy)=>{if(W.libre&&!G){W.gir-=dx}else W.lx=cl(W.lx-dx,-1.0,1.0);W.ly=cl(W.ly-dy,-.8,.6);W.qm=0};
 W.golpe=({a=W.yaw,f=1,sube=0}={})=>{const d=ang(a-W.yaw),la=sin(d),de=cos(d),r=()=>Math.random()-.5;f*=W.quieta?.35:1;u[0]+=la*f*.9;u[1]+=-.25*f+sube;u[2]+=-de*f*1.1;u[3]+=(de*.9+r()*.5)*f;u[4]+=-la*1.6*f;u[5]+=(la*2.2+r()*1.1)*f};
 W.rueda=(L,o={})=>{G={L,t:0,o:{suave:.18,mira:.35,...o},yaw0:o.yaw0??W.yaw};su=null;QA.copy(cam.quaternion);PA.copy(W.p)};
 W.suelta=(d=.8)=>{if(!G)return;su={t:0,d};QA.copy(cam.quaternion);PA.copy(W.p);G=null;W._y=undefined};
 /** los ojos vienen de donde esté la cámara (de fuera, por detrás) y entran en la cabeza en d segundos */W.viene=(d=.6)=>{G=null;su={t:0,d};QA.copy(cam.quaternion);PA.copy(cam.position);W._y=undefined};
 Object.defineProperty(W,'guiada',{get:()=>!!G});
 const lee=(t)=>{const L=G.L;let i=0;while(i<L.length-1&&L[i+1][0]<=t)i++;const a=L[i],b=L[min(i+1,L.length-1)],k=b[0]>a[0]?CUR[b[2]||'s'](cl((t-a[0])/(b[0]-a[0]))):1;for(const n in C){const va=val(i,n),vb=b[1][n]??va;C[n]=lp(va,vb,k)}},val=(i,n)=>{for(let j=i;j>=0;j--)if(G.L[j][1][n]!==undefined)return G.L[j][1][n];return C0[n]};
 /* un empujón mueve el cuerpo de golpe; los ojos llegan un poco después */
 W.paso=(dt,J_)=>{W.t+=dt;if(W._jx===undefined){W.ex=W.ez=0;ux=uz=0}else{const a=J_.x-W._jx-(J_.vx||0)*dt,b=J_.z-W._jz-(J_.vz||0)*dt;if(hypot(a,b)>.03){W.ex-=a;W.ez-=b}/* sin tirón: arranca despacio y llega despacio */for(let n=Math.ceil(dt/.012),d=dt/n,i=0;i<n;i++){ux+=(-64*W.ex-16*ux)*d;uz+=(-64*W.ez-16*uz)*d;W.ex+=ux*d;W.ez+=uz*d}}W._jx=J_.x;W._jz=J_.z;const J={x:J_.x+W.ex,z:J_.z+W.ez,g:J_.g,vx:J_.vx,vz:J_.vz,guar:J_.guar};const p0=W.pit,y00=W._y;W.v+=(hypot(J.vx||0,J.vz||0)-W.v)*(1-exp(-dt*9));
  for(let i=0;i<6;i++){u[i]+=(-K[i]*s[i]-R[i]*u[i])*dt;s[i]+=u[i]*dt}
  W.qm=(W.qm||0)+dt;if(W.qm>.5||G){const k=exp(-dt*(G?1.2:2.2));W.lx*=k;if(!W.libre||W.v>.4||G)W.ly*=k}
  W.yaw=ang(W.yaw+ang(J.g-W.yaw)*(1-exp(-dt*(W.libre?16:7))));
  const f0=W.fase;W.fase+=dt*(W.v*1.05)*PI*1.35;if(Math.floor(f0/PI)!==Math.floor(W.fase/PI)&&W.v>.25)W.pasos++;
  const qu=W.quieta?.35:1,mr=W.mareo*(W.quieta?.2:1),an=cl(W.v/1.4)*qu,co=cl((W.v-1.6)/1.6)*qu,re=sin(W.t*2*PI*(.25+.22*W.resp))*(.35+W.resp),vt=W.t;
  const suelo=M.alt(J.x,J.z);W.ys=W.ys===undefined?suelo:lp(W.ys,suelo,1-exp(-dt*9));
  // andar: el peso cae en cada pie y se va al lado. Quieto, la cabeza flota: tres ondas que no casan
  const bx=sin(W.fase*.5)*(.013*an+.018*co)+.004*sin(vt*.61)+.003*sin(vt*1.43),by=-abs(cos(W.fase*.5))*(.024*an+.034*co)+re*.007-(W.cojea?max(0,sin(W.fase*.5))*.05*an*W.cojea:0),cy=cos(W.yaw),sy=sin(W.yaw),gu=W.gu=lp(W.gu||0,J.guar?1:0,1-exp(-dt*10));
  // derecha = (−cos yaw, sin yaw) en (x,z); delante = (sin yaw, cos yaw)
  const dx=bx+s[0],dz=s[2];W.p.set(J.x-cy*dx+sy*dz,W.ys+W.alto+by+s[1]-gu*.06,J.z+sy*dx+cy*dz);
  W.pit=W.ly+(W.sube||0)+.010*re+.004*sin(vt*.83)+s[3]*.5-gu*.02+W.base-.012*an*abs(sin(W.fase*.5));W.rol=sin(W.fase*.5)*.008*an+s[5]*.5+.004*sin(vt*.47)+mr*.07*sin(vt*1.7);
  E.set(W.pit+mr*.03*sin(vt*1.1+1),W.yaw+W.lx+s[4]*.5+PI+mr*.04*sin(vt*.9),W.rol);W.x=J.x;W.z=J.z;
  if(G){G.t+=dt;lee(G.t);const o=G.o,Y=G.yaw0,yw=Y+C.yaw+W.lx*o.mira,m=mr;
   W.p.set(J.x+sin(Y)*C.del-cos(Y)*C.lat,0,J.z+cos(Y)*C.del+sin(Y)*C.lat);W.p.y=M.alt(W.p.x,W.p.z)+C.alto+re*.008+s[1]*.35;
   W.pit=C.pit+W.ly*o.mira+re*.012+s[3]*.5+m*.03*sin(vt*1.1);W.rol=C.rol+s[5]*.5+m*.05*sin(vt*1.35);E.set(W.pit,yw+PI+s[4]*.5+m*.04*sin(vt*.9),W.rol);Q.setFromEuler(E);
   const k=o.suave?ss(0,o.suave,G.t):1;cam.position.lerpVectors(PA,W.p,k);cam.quaternion.slerpQuaternions(QA,Q,k);W.p.copy(cam.position);W._r=yw}
  else{Q.setFromEuler(E);if(su){su.t+=dt;const k=CUR.s(cl(su.t/su.d));W.p.lerpVectors(PA,W.p,k);cam.quaternion.slerpQuaternions(QA,Q,k);if(su.t>=su.d)su=null}else cam.quaternion.copy(Q);cam.position.copy(W.p);W._r=W.yaw+W.lx}
  W.vel[0]=J.vx||0;W.vel[1]=J.vz||0;W._y=W._r;W.yawV=y00===undefined?0:cl(ang(W._y-y00)/max(dt,1e-3),-9,9);W.pitV=cl((W.pit-p0)/max(dt,1e-3),-9,9);W.rumbo=W._r};
 return W}
