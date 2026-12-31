// Montar a Janto: el caballo tiene inercia y voluntad, el soldado va sentado en él, y a pie te espera y viene si le silbas.
//   const J=crea({M,b,s,cu,cam,so,mirado});   b = bicho(M,lee,'janto',…) · s = caminante (andar.js) · cu = M.soldado() ya vestido · cam = camara() · so = sonido · mirado() = segundos desde que el jugador movió la vista
//   J.pon(x,z,g)              lo deja suelto ahí
//   cada cuadro: J.paso(dt,m,niv)   m = lo que da manos.js: {ox,oz,mueve,corre:0|1|2}. Si devuelve true, el soldado lo lleva él: no se llama a s.paso ni a la cámara
//   J.toque() → true si ha servido (subirse) · J.baja() → true si va montado · J.silba() · J.puede → 'sube' cuando está a mano
// Las teclas no se miran aquí. Nada de esto conoce capítulos ni partida.
import {J as H,PA,qmul,qinv,qnor,qrot,qde,slerp} from './cuerpo.js';import {alt as suelo,cl,ss,lp} from './terreno.js';import {Vector3} from 'three';
const {sin,cos,min,max,abs,hypot,exp,sqrt,PI,atan2,random}=Math,ang=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI},N=v=>{const l=hypot(...v)||1;return v.map(a=>a/l)},R=(a,b)=>a.map((v,i)=>v-b[i]),E=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** velocidades de Janto, en m/s: paso, trote, galope y carrera */
export const AIRES={anda:1.35,trota:3.1,galopa:4.7,corre:9.6};
const LOMO=[0,1.478,-.08],ANCHO=.285,CADERA=.125;   // dónde se sienta, medio grueso del costillar y altura de la cadera sobre el lomo
// ---------- el cuerpo del soldado, sentado ----------
/** el cuerpo donde diga el gesto, sin buscar suelo */
export const suelto=(c,y)=>{c.ys=c.y=y;const L=c.L,g=L.slice(0,4),s=sin(c.g),k=cos(c.g);qmul(L,0,[0,sin(c.g/2),0,cos(c.g/2)],0,L,0);c.E.fk(L,c.ox*k+c.oz*s,c.oy,-c.ox*s+c.oz*k,c.G,c.X);for(let i=0;i<4;i++)L[i]=g[i];for(const p of c.pies){p.on=-1;p.ult=null}};
export const PU={L:[.492,1.003,.277],R:[-.491,1.003,.277]};
export const codo=(A,F,u,v,po)=>{const D=R(F,A),l=min(hypot(...D),(u+v)*.995),e=N(D),pp=N(po.map((x,i)=>x-e[i]*E(po,e))),x=(u*u-v*v+l*l)/(2*l),h=sqrt(max(0,u*u-x*x));return[A.map((z,i)=>z+e[i]*x+pp[i]*h),A.map((z,i)=>z+e[i]*l)]};
/** las manos, a su sitio (desde el asiento); fu = con cuánta fuerza cada una: 0, donde la lleve el cuerpo */
function brazos(c,manos,fu=null){const C=c.E.C,L=c.L,sn=sin(c.g),cs=cos(c.g),y=c.ys,M=([a,b,d])=>[a*cs+d*sn,b,-a*sn+d*cs],q=[0,0,0,1],t=[0,0,0,1],re=()=>suelto(c,y),X=j=>[c.X[j*3],c.X[j*3+1]+CADERA,c.X[j*3+2]],gira=(j,de,a)=>{const g=qde(N(de),N(a));qmul(t,0,g,0,c.G,j*4);qinv(q,0,c.G,PA[j]*4);qmul(L,j*4,q,0,t,0);qnor(L,j*4)};
 for(const k in manos){const f=fu?fu[k]:1;if(f<=0)continue;const m=k==='L'?1:-1,a=H['upperarm01.'+k],b=H['lowerarm01.'+k],w=H['wrist.'+k],r=[0,0,0],O=M(manos[k]),g0=fu?[a,b].map(j=>c.L.slice(j*4,j*4+4)):0;for(let it=0;it<4;it++){qrot(r,0,c.G,w*4,PU[k][0]-C[w*3],PU[k][1]-C[w*3+1],PU[k][2]-C[w*3+2]);const A=X(a),u=hypot(...R(X(b),A)),v=hypot(...R(X(w),X(b))),[B,F]=codo(A,R(O,r),u,v,M([m*.75,-1,-.55]));gira(a,R(X(b),A),R(B,A));re();gira(b,R(X(w),X(b)),R(F,X(b)));re()}if(g0&&f<1){[a,b].forEach((j,i)=>slerp(L,j*4,g0[i],0,L,j*4,f));re()}}}
/** Sienta al soldado como manda Jenofonte (De equitatione 7.5-7): «no como en una silla, sino como de pie con las piernas abiertas»; el muslo aprieta y la pierna cuelga suelta.
 *  p = asiento [x,y,z]; c.g = rumbo; todo lo demás en metros desde el asiento: [lado izquierdo, alto, delante]. */
function sienta(c,p,{cad=[0,0,0],pies=null,rod=null,manos,echa=0,ladea=0,mira=0,cabe=0,rodilla=[.045,-.20,.33],pie=[.02,-.60,.10],gan=null}){const C=c.E.C,sn=sin(c.g),cs=cos(c.g),L=c.L,y=p[1]+CADERA;c.x=p[0];c.z=p[2];c.ox=cad[0];c.oy=cad[1];c.oz=cad[2];const M=([a,b,d])=>[a*cs+d*sn,b,-a*sn+d*cs],q=[0,0,0,1],t=[0,0,0,1],re=()=>suelto(c,y);re();
 const X=j=>[c.X[j*3],c.X[j*3+1]+CADERA,c.X[j*3+2]],gira=(j,de,a)=>{const g=qde(N(de),N(a));qmul(t,0,g,0,c.G,j*4);qinv(q,0,c.G,PA[j]*4);qmul(L,j*4,q,0,t,0);qnor(L,j*4)};
 const dobla=(n,x,yy,z)=>{const l=hypot(x,yy,z);if(l<1e-4)return;const k=sin(l/2)/l,j=H[n]*4;qmul(t,0,[x*k,yy*k,z*k,cos(l/2)],0,L,j);for(let i=0;i<4;i++)L[j+i]=t[i]};
 dobla('spine05',echa*.5,mira*.10,-ladea*.5);dobla('spine03',echa*.5,mira*.16,-ladea*.4);dobla('neck01',-echa*.35+cabe*.4,mira*.24,ladea*.4);dobla('head',-echa*.45+cabe*.6,mira*.42,ladea*.35);re();
 // dos huesos: el punto medio a la distancia justa, hacia donde apunta «po»
 const dos=codo;
 for(const[k,m]of[['L',1],['R',-1]]){const a=H['upperleg01.'+k],b=H['lowerleg01.'+k],f=H['foot.'+k],A=X(a),u=hypot(...R(X(b),A)),v=hypot(...R(X(f),X(b)));let F=M(pies?pies[k]:gan?gan[k][1]:[m*(ANCHO+pie[0]),pie[1],pie[2]]),B;if(pies)[B,F]=dos(A,F,u,v,M(rod[k]));else{const d=N(R(M(gan?gan[k][0]:[m*(ANCHO+rodilla[0]),rodilla[1],rodilla[2]]),A));B=A.map((z,i)=>z+d[i]*u)}
  gira(a,R(X(b),A),R(B,A));re();gira(b,R(X(f),X(b)),R(F,X(b)));re();const w=[0,0,0];qrot(w,0,c.G,f*4,0,0,1);gira(f,w,M(pies&&pies[k][1]<-1.2?[m*.2,-.1,1]:[m*.28,-.40,1]));re()}   // la punta del pie cae: no hay estribo que la sujete
 brazos(c,manos);
 return y}
/** las piernas de la toma, llevadas por fuera del costillar: f[k] = cuánto */
function piernas(c,gan,f){const C=c.E.C,L=c.L,sn=sin(c.g),cs=cos(c.g),y=c.ys,M=([a,b,d])=>[a*cs+d*sn,b,-a*sn+d*cs],q=[0,0,0,1],t=[0,0,0,1],re=()=>suelto(c,y),X=j=>[c.X[j*3],c.X[j*3+1]+CADERA,c.X[j*3+2]],gira=(j,de,a)=>{const g=qde(N(de),N(a));qmul(t,0,g,0,c.G,j*4);qinv(q,0,c.G,PA[j]*4);qmul(L,j*4,q,0,t,0);qnor(L,j*4)};
 for(const k of['L','R']){if(f[k]<=0)continue;const J_=['upperleg01.','lowerleg01.','foot.'].map(n=>H[n+k]),[a,b,e]=J_,g0=J_.map(j=>L.slice(j*4,j*4+4)),A=X(a),u=hypot(...R(X(b),A)),d=N(R(M(gan[k][0]),A)),B=A.map((z,i)=>z+d[i]*u);gira(a,R(X(b),A),R(B,A));re();gira(b,R(X(e),X(b)),R(M(gan[k][1]),X(b)));re();const w=[0,0,0],m=k==='L'?1:-1;qrot(w,0,c.G,e*4,0,0,1);gira(e,w,M([m*.28,-.40,1]));if(f[k]<1)J_.forEach((j,i)=>slerp(L,j*4,g0[i],0,L,j*4,f[k]));re()}}
// Subir y bajar, con trozos de personas grabadas (horno/cuerpo/sube.py): el salto, echarse de vientre en el lomo y la caída. La pierna que pasa por la grupa la ponemos nosotros.
// sube.json lleva el cuerpo entero desde el asiento, a 30 por segundo y escrito para la izquierda; por la derecha, en espejo. Las manos no van en la toma: se cogen aquí a la crin de verdad.
import SUBE from './sube.js';
const ESP=[0,1,2,3,4,5,6,11,12,13,14,7,8,9,10,18,19,20,15,16,17],TO={};for(const k of['sube','baja']){const b=Uint8Array.from(atob(SUBE[k].q),x=>x.charCodeAt(0));TO[k]={n:SUBE[k].n,q:new Int16Array(b.buffer),r:SUBE[k].r}}
const GIRO=-1.83;   // se sube de cara a la grupa: la mano de la crin queda delante
export const T_SUBE=(TO.sube.n-1)/30,T_BAJA=(TO.baja.n-1)/30;
const qa=new Float32Array(84),qb=new Float32Array(84),carga=(T,i,l,o)=>{for(let j=0;j<21;j++){const k=(i*21+(l>0?j:ESP[j]))*4;for(let e=0;e<4;e++)o[j*4+e]=T.q[k+e]/32767*(l<0&&(e===1||e===2)?-1:1)}};
/** el cuerpo en el segundo t de la toma */
const toma=(c,p,T,t,l,dy=0)=>{const x=cl(t*30,0,T.n-1),i=min(T.n-2,x|0),f=x-i;carga(T,i,l,qa);carga(T,i+1,l,qb);for(let j=0;j<84;j+=4)slerp(c.L,j,qa,j,qb,j,f);const r=k=>lp(T.r[i*3+k],T.r[i*3+3+k],f);c.x=p[0];c.z=p[2];c.ox=r(0)*l;c.oy=r(1)+dy*(T===TO.sube?1-ss(.72,1.1,t):ss(.67,1.12,t));/* en cuesta, los pies van al suelo de su lado, no al del caballo */c.oz=r(2);/* mira al frente mientras se echa sobre el lomo: si no, desde atrás la capa le tapa la cabeza */{const S=T===TO.sube,m=S?.40*ss(.85,1.1,t)*(1-ss(1.3,1.6,t)):.30*ss(.12,.3,t)*(1-ss(.5,.7,t)),e=[-sin(m/2),0,0,cos(m/2)];for(const n of['neck01','head']){const j=H[n]*4;qmul(c.L,j,e,0,c.L,j)}}suelto(c,p[1]+CADERA)};
export function crea({M,b,s,cu,cam,so=null,mirado=()=>9,ob=M.ob,al=M.alt||suelo}){
 const c=s.c,A=b.D.ind.a,h={x:0,z:0,g:0,v:0,w:0,ac:0,clip:'quieta',est:'suelto',t:0,fr:null,ges:null,q:4,fase:0},v1=new Vector3(),v2=new Vector3(),ojo=new Vector3();let yo='pie',ty=0,lado=1,niv=-99,pide=0,frenaYa=false,mez=0,TM=.24,La=new Float32Array(c.L.length),Pa=[0,0,0],yl=null,vyl=0,ec=0,ecv=0,man=0,mir=0,ta=0,cw=0,plan=0;
 // ---- por dónde puede ir un caballo ----
 const cuesta=(x,z)=>hypot(al(x+.7,z)-al(x-.7,z),al(x,z+.7)-al(x,z-.7))/1.4,o0=ob.ocupa,libre=(x,z)=>!o0.call(ob,x,z,.42)&&!ob.fuera?.(x,z)&&cuesta(x,z)<.85&&niv-al(x,z)<.75;
 const loc=(x,z)=>{const dx=x-h.x,dz=z-h.z,S=sin(h.g),C=cos(h.g);return[dx*C-dz*S,dx*S+dz*C]},mun=(a,d)=>[h.x+a*cos(h.g)+d*sin(h.g),h.z-a*sin(h.g)+d*cos(h.g)];
 // el caballo estorba al que va a pie: una cápsula de grupa a pechos
 const cuerpoEn=(x,z,r)=>{if(yo!=='pie')return false;const[a,d]=loc(x,z),q=cl(d,-.62,.62);return a*a+(d-q)**2<(.36+r)**2};ob.ocupa=(x,z,r=.28)=>o0.call(ob,x,z,r)||cuerpoEn(x,z,r);
 // su lomo, para que la capa caiga encima de él y no por dentro
 s.encima=(x,z)=>{if(yo==='pie'||yo==='acerca'||yo==='sube'&&ty<T_SUBE*.6||yo==='baja'&&ty>T_BAJA*.4)return-99;const[a,d]=loc(x,z);if(abs(a)>.36||d<-.92||d>.5)return-99;const e=b.o.rotation;return b.o.position.y+1.475+.055*ss(-.25,-.5,d)-1.05*a*a-.6*max(0,-d-.72)-d*sin(e.x)+.012};
 const lomo=()=>{b.donde('torax1',LOMO,v1);b.donde('lumbar',LOMO,v2);v1.lerp(v2,.5);return[v1.x,v1.y,v1.z]},rel=(p,h_,q)=>{b.donde(h_,q,v2);const dx=v2.x-p[0],dz=v2.z-p[2],S=sin(h.g),C=cos(h.g);return[dx*C-dz*S,v2.y-p[1],dx*S+dz*C]};
 // ---- el caballo ----
 const gesto=(n,x={})=>{h.ges={n,t:0,T:A[n].n/A[n].fps,...x}};
 /** quiere ir a vo m/s hacia el rumbo ru (o seguir recto si es null) */
 function anda(dt,vo,ru,brusco=false){
  if(h.ges){h.ges.t+=dt;if(h.ges.t>=h.ges.T-.02){const q=A[h.ges.n].sale;if(q){h.x+=sin(h.g)*q[1];h.z+=cos(h.g)*q[1];b.pistas.length=0;b.clip=null}h.ges=null;h.clip='quieta'}else{h.v=h.w=0;h.clip=h.ges.n;return}}
  if(h.fr!==null){h.fr+=dt;if(vo>.3&&h.fr<.12)h.fr=null;else if(h.fr>=A.frena.n/A.frena.fps-.02){const q=A.frena.sale[1];h.x+=sin(h.g)*q;h.z+=cos(h.g)*q;b.pistas.length=0;b.clip=null;h.fr=null;h.v=0;h.clip='quieta'}else{h.v=0;h.w=0;h.clip='frena';return}}
  let d=ru===null?0:ang(ru-h.g);const v0=h.v;
  if(vo>0){// mira por delante, y rodea lo que haya
   const L=1.25+v0*.55,k=[0,.28,-.28,.56,-.56,.9,-.9,1.3,-1.3];let ok=null;const g0=h.g+cl(d,-.7,.7);for(const e of k){const a=g0+e*(plan||1);let bien=true;for(let q=1.1;q<=L&&bien;q+=.45)bien=libre(h.x+sin(a)*q,h.z+cos(a)*q);if(bien){ok=e*(plan||1);break}}
   if(ok===null){h.nego=(h.nego||0)+dt;vo=0;brusco=true;if(ru!==null&&abs(d)>.5&&v0<.4)vo=.45}else{if(ok){plan=Math.sign(ok);d=cl(ang(g0+ok-h.g),-1.6,1.6);vo=min(vo,4.7)}else{plan=0;h.nego=0}}
   // cuesta arriba le cuesta; cuesta abajo se guarda
   const cu_=(al(h.x+sin(h.g)*1.2,h.z+cos(h.g)*1.2)-al(h.x-sin(h.g)*.8,h.z-cos(h.g)*.8))/2;vo*=1-cl(cu_>0?cu_*.85:-cu_*.7,0,.5);
   // para girar mucho hay que ir despacio
   vo*=1-.60*ss(.6,2.3,abs(d));if(abs(d)>2.2&&v0>2.6)vo=min(vo,1.3)}
  // para volverse no hace falta avanzar: da la vuelta sobre los pies, paso a paso
  if(vo>0&&v0<1&&abs(d)>1.05)vo=min(vo,.32);
  const wm=min(lp(.95,1.55,ss(.5,1.6,v0)),7.2/max(v0,1)),wo=cl(d*2.4,-wm,wm)*(vo>0?1:ss(.2,1,v0));h.wa=(h.wa||0)+((wo-h.w)*(v0>4?18:15)-(h.wa||0)*(v0>4?7.5:6.5))*dt;h.w+=h.wa*dt;
  const sube=v0<1.3?1.7:v0<4.6?2.7:2.2,baja_=brusco?6:v0>5?4.6:v0>1.6?3.4:1.55,aq=cl((vo-v0)*3.2,-baja_,sube);/* la fuerza no llega de golpe: primero se inclina, luego anda */h.fz=(h.fz||0)+(aq-(h.fz||0))*(1-exp(-dt*(aq*(h.fz||0)<0?16:brusco?14:6.5)));h.v=max(0,v0+h.fz*dt);if(vo===0&&h.v<.06&&h.fz<=0)h.v=h.fz=0;h.ac+=((h.v-v0)/max(dt,1e-3)-h.ac)*(1-exp(-dt*6));
  if(!b.cuatro){// pararse: llega al paso, espera la pisada buena y se planta sin resbalar
  if(vo<.05&&h.v<AIRES.anda&&v0>.9){h.v=AIRES.anda;const f=b.fase??0,q=A.anda.frena/A.anda.n;if((f-q+1)%1<.25&&(h.f0-q+1)%1>.75||brusco&&!libre(h.x+sin(h.g)*1.35,h.z+cos(h.g)*1.35)){if(libre(h.x+sin(h.g)*1.5,h.z+cos(h.g)*1.5))h.fr=0;else h.v=0}}h.f0=b.fase??0}
  h.g=ang(h.g+h.w*dt);const nx=h.x+sin(h.g)*h.v*dt,nz=h.z+cos(h.g)*h.v*dt;if(libre(nx+sin(h.g)*.95,nz+cos(h.g)*.95)||!libre(h.x+sin(h.g)*.95,h.z+cos(h.g)*.95)&&vo>0&&!brusco){h.x=nx;h.z=nz}else h.v=0;
  // el aire que toca, con un poco de pereza para no ir y venir
  const v=h.v,a=h.clip;h.clip=v<.12?'quieta':a==='corre'?v>5.9?'corre':v>3.5?'galopa':'trota':a==='galopa'?v>6.7?'corre':v>3.6?'galopa':v>1.9?'trota':'anda':a==='trota'?v>4.1?'galopa':v>1.75?'trota':'anda':v>2.05?'trota':'anda'}
 // ---- pisadas ----
 const CAS={DI:'casco_L',DD:'casco_R',TI:'casco2_L',TD:'casco2_R'};let fa=0;const pisa=()=>{if(b.cuatro){if(so)for(const q of b.pisan)so.pon('patas',{x:q.x,y:q.y,z:q.z,vol:.24+.52*q.f,tono:lp(1.12,.95,q.f)*(q.p[0]==='T'?.95:1.04)});return}const a=A[h.clip],f=b.fase??0;if(so&&a.pisa&&h.v>.1&&!h.ges)for(const k in CAS)for(const n of a.pisa[k]||[]){const q=n/a.n,e=(f-fa+1)%1;if((q-fa+1)%1<=e&&e<.5){b.donde(CAS[k],null,v2);so.pon('patas',{x:v2.x,y:v2.y,z:v2.z,vol:lp(.28,.8,ss(1,8,h.v)),tono:lp(1.12,.95,ss(1,8,h.v))*(k[0]==='T'?.95:1.04)})}}fa=f};
 // ---- a su aire: te mira, pasta, se sacude; si le silbas, viene ----
 const solo=dt=>{h.t+=dt;if(h.manda&&h.manda(dt,anda))return;const dx=s.x-h.x,dz=s.z-h.z,d=hypot(dx,dz);
  if(h.est==='viene'){if(h.t<h.oye){anda(dt,0,null);return}const e=max(0,d-2.1);if(d<2.5||h.t>40){h.est='suelto';h.t=0;h.q=9;h.llega?.();anda(dt,0,null);return}// llega de lado, no de cara
   const a=atan2(dx,dz),l=min(1,.9/d)*(ang(h.g-a)>0?1:-1);anda(dt,e>20?9.2:e>8?4.7:e>3?3.1:1.35,a+l*(d>4?1:.6));return}
  if(h.genio){h.genio(dt,anda);return}
  if(h.v>.05||h.fr!==null||h.ges){anda(dt,0,null);if(!h.ges)h.t=0;return}
  h.clip=h.pas?'pasta':'quieta';if(h.pas&&d<3.2){h.pas=false;h.t=0;h.q=8}if(h.t>h.q){h.t=0;if(h.pas||d<4){h.pas=false;h.q=6+5*Math.random();if(Math.random()<.35)gesto('sacude')}else{h.pas=true;h.q=11+9*Math.random()}}};
 // ---- lo que ve el que mira: la cabeza de Janto va a donde vas, o a ti ----
 const dibuja=dt=>{if(b.vi){if(yo==='monta'){const a=h.g+cl(h.w*.9,-.8,.8);ojo.set(h.x+sin(a)*9,al(h.x,h.z)+1.7,h.z+cos(a)*9);b.vi.mira=abs(h.w)>.12?ojo:null}else if(h.ojo!==undefined)b.vi.mira=h.ojo;else{const d=hypot(s.x-h.x,s.z-h.z);b.vi.mira=!h.pas&&d<16&&d>.9&&yo==='pie'?ojo.set(s.x,s.y+1.55,s.z):null}}
  b.pon(dt,h.clip,{x:h.x,z:h.z,y:al(h.x,h.z),g:h.g,v:h.v,funde:h.funde??(b.cuatro?undefined:h.clip==='frena'?.12:h.ges?.2:h.v>3?.34:.28)});pisa()};
 // pasa de una postura a otra sin salto: guarda la de antes y la deja apagarse
 const guarda=(T=.24)=>{La.set(c.L);Pa=[c.x,c.ys+c.oy,c.z,c.ox,c.oz,c.g];mez=1;TM=T},mezcla=dt=>{if(mez<=0)return;mez=max(0,mez-dt/TM);const k=mez*mez*(3-2*mez);for(let j=0;j<La.length;j+=4)slerp(c.L,j,c.L,j,La,j,k);const y=c.ys+c.oy,ny=lp(y,Pa[1],k);c.x=lp(c.x,Pa[0],k);c.z=lp(c.z,Pa[2],k);c.ox=lp(c.ox,Pa[3],k);c.oz=lp(c.oz,Pa[4],k);c.g=c.g+ang(Pa[5]-c.g)*k;suelto(c,c.ys+ny-y)};
 const viste=(dt,p)=>{c.g=c.sg=h.g;mezcla(dt);s.x=c.x;s.z=c.z;s.g=h.g;s.y=p[1]-1.0;s.v=h.v;/* de bruces en el lomo, la capa se queda en la espalda y él le quita el viento */const sa=yo==='sube'||yo==='baja';c.echado=sa?1:0;c.sinEscudo=true;/* al galope la lana pesa y ondea; sin esto se queda tiesa como una tabla */{const k=ss(3,7.5,h.v);c.aire=1-.78*k;c.ondea=k}if(sa&&c.vie)c.vie=[c.vie[0]*.15,c.vie[1]*.15];s.tela?.paso(dt,c);cu.viste(c,s.tela)};
 // ---- montado: el cuerpo va con el lomo, y lo que sobra lo amortigua ----
 const jinete=(dt,u=null)=>{c.paso(dt,0,0,h.g);c.g=h.g;const p=lomo();if(yl===null||abs(p[1]-yl)>.4){yl=p[1];vyl=0}const y0=yl;yl+=(p[1]-yl)*(1-exp(-dt*9));const vy=(p[1]-y0)/max(dt,1e-3),ay=cl((vy-vyl)/max(dt,1e-3),-30,30);vyl=vy;
  // el tronco: adelante al arrancar y al correr, atrás al frenar y cuesta abajo
  const eo=.02+.05*ss(2.4,4,h.v)+.27*ss(4,9,h.v)+cl(h.ac*.050,-.34,.14)-b.o.rotation.x*-.35-ay*.0018;ecv+=((eo-ec)*70-ecv*12)*dt;ec=cl(ec+ecv*dt,-.35,.5);const mo=yo==='monta'?ss(2.2,5,h.v)*.999+(h.ac>.8?.5:0):1;man+=(cl(mo)-man)*(1-exp(-dt*4));cw+=(h.w-cw)*(1-exp(-dt*5));mir+=(cl(cl(ang(cam.yaw-h.g),-1.1,1.1)*.55+h.w*.75,-1.15,1.15)-mir)*(1-exp(-dt*4));
  const gan=Object.fromEntries([['L',1],['R',-1]].map(([k,m])=>[k,[rel(p,'torax1',[m*.350,1.27,.25]),rel(p,'torax1',[m*.352,.885,.02])]])),fg=b.cuatro?b.cuatro.E.fase*2*PI:0,vg=ss(3.4,6,h.v);const I=rel(p,'cuello1',[.055,1.695,.36]),D=rel(p,'cuello1',[-.055,1.69,.30]),mu=[-.20,.045,.25],rest={manos:{L:I,R:D.map((v,i)=>lp(mu[i],v,man))},gan,echa:ec+vg*.095*sin(fg+.6),ladea:cl(cw*(.12+.024*h.v),-.30,.30),mira:mir,cabe:-vg*.085*sin(fg+.1),cad:[0,cl(yl-p[1],0,.045)*ss(1.8,3,h.v),vg*.050*sin(fg-.5)]};
  if(u===null)sienta(c,p,rest);else{const S=yo==='sube',t=ty,K=lado>0?['L','R']:['R','L'],cr=rel(p,'cuello1',[.05*lado,1.69,.35]),k=S?ss(1.36,1.66,t):1-ss(.0,.2,t);toma(c,p,S?TO.sube:TO.baja,t,lado,al(...mun(.62*lado,0))-al(h.x,h.z));{const ce=S?ss(1.42,1.68,t):1-ss(.0,.16,t),le=S?ss(1.56,1.80,t):1-ss(.0,.12,t);piernas(c,gan,lado>0?{L:ce,R:le}:{R:ce,L:le})}
   // la mano de la crin va con la crin; la otra se apoya en la cruz, y al caer se sueltan las dos
   brazos(c,{[K[0]]:cr,[K[1]]:[.05*lado,.035,.19].map((v,i)=>lp(v,rest.manos[K[1]][i],k))},{[K[0]]:S?ss(.05,.36,t):1-ss(1.0,1.24,t),[K[1]]:S?ss(.14,.46,t):1-ss(.80,1.04,t)})}
  if(cu.mano||u!==null||yo==='monta'){const m=cu.mano=cu.mano||{};m.L={agarra:1,abierta:0};m.R={agarra:u===null?man:1,abierta:u===null?1-man:0};/* al subir y al bajar, el puño cerrado en la crin y la otra palma apoyada */if(u!==null){const K=lado>0?'L':'R',O=K==='L'?'R':'L',f=yo==='sube'?ss(.18,.4,ty):1-ss(1.0,1.2,ty);m[K]={agarra:0,abierta:0,puno:.85*f};m[O]={agarra:0,abierta:.5*f}}}viste(dt,p)};
 const camara=dt=>{const q=yo==='monta'?1:yo==='baja'?1-ty/T_BAJA:ty/T_SUBE,k=ss(0,1,cl(q)),co=ss(4.5,9.5,h.v);api.k+=(k-api.k)*(1-exp(-dt*5));api.co+=(co-api.co)*(1-exp(-dt*1.6));if(yo==='monta'&&h.v>.5&&mirado()>1.4){const d=ang(h.g-cam.yaw);cam.lleva(h.g,null,dt,{top:abs(sin(d))*(abs(d)>2.6?.25:1)*lp(.7,1.5,co),ac:4})}
  const d0=api.d0,D=cam.dist;cam.dist=lp(d0,d0+1.35+1.0*api.co,api.k);const yy=al(h.x,h.z);api.y=api.y===null?yy:api.y+(yy-api.y)*(1-exp(-dt*7));cam.deja?.();cam.pon(dt,{x:h.x+sin(h.g)*.1,z:h.z+cos(h.g)*.1,y:api.y,v:0},niv,lp(1.42,2.08,api.k));cam.dist=D;const f=api.fov??=M.cam.fov,fo=f+9*api.co*api.k;if(abs(M.cam.fov-fo)>.02){M.cam.fov=fo;M.cam.updateProjectionMatrix()}};
 const cerca=()=>{if(yo!=='pie'||h.v>.3||h.ges&&h.ges.n==='asusta')return false;const[a,d]=loc(s.x,s.z),q=cl(d,-.7,.75);return hypot(a,d-q)<2.1};
 const api={h,k:0,co:0,d0:cam.dist,y:null,fov:null,/** 'pie', 'acerca', 'sube', 'monta', 'baja' */get yo(){return yo},get montado(){return yo==='monta'},get puede(){return cerca()?'sube':null},get lado(){return lado},lomo,gesto,libre,loc,mun,/** solo el caballo, cuando del soldado se encarga trato.js */solo(dt){solo(dt);dibuja(dt)},
  pon(x,z,g){Object.assign(h,{x,z,g,v:0,w:0,ac:0,clip:'quieta',est:'suelto',t:0,fr:null,ges:null,pas:false});b.pistas.length=0;b.clip=null;yo='pie';dibuja(1/60)},
  toque(){if(yo==='monta'){return false}if(!cerca())return false;lado=loc(s.x,s.z)[0]>=0?1:-1;yo='acerca';ty=0;ta=0;h.est='suelto';h.pas=false;h.ges=null;api.d0=cam.dist;api.y=null;return true},
  baja(){if(yo!=='monta')return false;frenaYa=true;return true},
  silba(){so?.pon('silbo',{x:s.x,y:s.y+1.6,z:s.z});if(yo!=='pie')return false;const d=hypot(s.x-h.x,s.z-h.z);h.est='viene';h.pas=false;h.t=0;h.oye=d>14?1.5:.45;if(h.v<.1){if(d>14){h.ges=null;gesto('relincha',{T:1.5})}else h.ges=null}return true},
  /** true = del soldado y de la cámara se encarga esto */
  paso(dt,m={},nivel=-99){niv=nivel;const v=m.mueve??hypot(m.ox||0,m.oz||0)>.05;
   if(yo==='pie'){solo(dt);dibuja(dt);if(mez>0){/* recién bajado: la postura del salto se apaga encima de la de andar */api.pos?.()}return false}
   if(yo==='acerca'){ty+=dt;anda(dt,0,null);if(!h.ges&&h.v<.05)h.clip='quieta';h.ojo=undefined;dibuja(dt);const[a,d]=loc(s.x,s.z);let q=[.68*lado,.0];if(abs(d)>.8&&a*lado<.62)q=[.98*lado,cl(d,-1.3,1.3)*.6];const[x,z]=mun(...q),L=hypot(x-s.x,z-s.z),fin=hypot(a-.68*lado,d);
    // un paso entero no cabe en el último palmo: deja de andar antes, se vuelve hacia la cruz, y lo que falte lo pone el salto
    if(!ta&&(fin<.26+.24*s.v||ty>2.6))ta=ty;const an_=ta?0:1/max(L,.05);s.encara=ta?h.g+GIRO*lado:undefined;for(let n=max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,(x-s.x)*an_,(z-s.z)*an_,false,niv);cu.viste(s.c,s.tela);
    if(ta&&(ty-ta>.55||ty-ta>.2&&s.v<.25&&abs(ang(s.g-h.g-GIRO*lado))<.5)){s.encara=undefined;guarda(.36);yo='sube';ty=0;yl=null;ec=0;ecv=0;man=1}asoma(dt);camS(dt);return true}
   if(yo==='sube'){const t0=ty;ty+=dt;if(b.cuatro){if(t0<.78&&ty>=.78)b.cuatro.peso(1.6,lado);if(t0<1.52&&ty>=1.52){b.cuatro.peso(1.9,-lado);b.cuatro.empuja(1.4)}}h.v=0;h.clip='quieta';dibuja(dt);jinete(dt,min(1,ty/T_SUBE));if(ty>=T_SUBE){guarda(.22);yo='monta';ty=0;pide=0;frenaYa=false}if(yo==='monta'||ty<1.5)asoma(dt);camara(dt);return true}
   if(yo==='monta'){let vo=0,ru=null,br=false;const g=v?atan2(m.ox,m.oz):0;
    if(v&&!frenaYa){pide+=dt;const d=ang(g-h.g),c_=+m.corre||0;ru=g;vo=c_===2?AIRES.corre:c_?lp(AIRES.galopa,7.4,ss(1.6,4,pide)):(pide>1.5||h.v>2)&&!m.lento?AIRES.trota:AIRES.anda;if(abs(d)>2.35&&h.v>1.5){vo=0;ru=null;br=true}}else pide=0;
    // si le pides ir donde no se puede, clava las manos y te lo dice; y si te quedas mirando el paisaje, él come
    if((h.nego||0)>.45&&h.v<.3&&!(h.nego_>0)){h.nego_=5;h.nego=0;gesto(random()<.5?'resopla':'sacude');so?.pon('resopla',{x:h.x,y:al(h.x,h.z)+1.6,z:h.z,vol:.7})}h.nego_=max(0,(h.nego_||0)-dt);
    if(h.ges&&v&&h.ges.t>.5&&!(h.nego_>4.2))h.ges=null;h.ocio=v||frenaYa?0:(h.ocio||0)+dt;
    anda(dt,vo,ru,br||frenaYa);if(h.ocio>9&&h.v<.05&&!h.ges)h.clip=h.ocio%26<17?'pasta':'quieta';dibuja(dt);jinete(dt);if(frenaYa&&h.v<.05&&h.fr===null){frenaYa=false;for(const l of[1,-1]){const[x,z]=mun(.75*l,0);lado=l;if(!o0.call(ob,x,z,.3)&&!ob.fuera?.(x,z))break}yo='baja';ty=0}camara(dt);return true}
   // bajar: lo mismo al revés, más deprisa, y cae con las rodillas
   {const t0=ty;ty+=dt;if(b.cuatro){/* carga en las manos y tira de su lado; al soltarlo, el lomo sube */if(t0<.42&&ty>=.42)b.cuatro.peso(1.3,lado);if(t0<1.14&&ty>=1.14)b.cuatro.peso(-1.1,lado)}}h.v=0;h.clip='quieta';dibuja(dt);jinete(dt,1-min(1,ty/T_BAJA));asoma(dt);camara(dt);if(ty>=T_BAJA){const L=c.L.slice(),q=[c.x+c.ox*cos(h.g)+c.oz*sin(h.g),c.ys+c.oy,c.z-c.ox*sin(h.g)+c.oz*cos(h.g)];const te=s.tela?.olvida;if(s.tela)s.tela.olvida=()=>{};s.pon(q[0],q[2],h.g);if(s.tela)s.tela.olvida=te;yo='pie';h.t=0;h.q=7;h.est='suelto';La.set(L);Pa=[q[0],q[1],q[2],0,0,h.g];mez=1;TM=.30;if(cu.mano)cu.mano.L=cu.mano.R={agarra:0,abierta:.4};M.cam.fov=api.fov??M.cam.fov;M.cam.updateProjectionMatrix();cam.y=api.y+lp(1.42,2.08,api.k)}return true},
  /** justo después de s.paso y antes de vestir al soldado, los primeros tres décimos tras bajarse */
  remata(dt){if(yo==='pie'&&mez>0){mez=max(0,mez-dt/TM);const k=mez*mez*(3-2*mez);for(let j=0;j<La.length;j+=4)slerp(c.L,j,c.L,j,La,j,k);const y=c.ys+c.oy;const ys=c.ys;suelto(c,ys+(Pa[1]-y)*k);c.ys=ys+(Pa[1]-y)*k;return true}return false}};
 // al subir y al bajar, si no estás moviendo la vista, la cámara se asoma por tu lado: desde atrás el caballo te taparía
 const asoma=dt=>{if(mirado()>1){const y=h.g-.62*lado;cam.lleva(y,null,dt,{top:abs(ang(y-cam.yaw))*2.4,ac:8})}};
 const camS=dt=>{cam.deja?.();cam.pon(dt,s,niv,1.42)};
 return api}
