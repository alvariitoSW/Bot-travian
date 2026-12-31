// El hierro de la lid: aspis (por fuera y por dentro), xifos, tu casco y la estela de la hoja. Contrato en DISENO-LID.md. Texturas y malla del casco: horno/lid/hierro.py → datos/lid-hierro*.
//   const H=await hierro(M,{lee});  const xi=H.xifos(), es=H.aspis({blason:0}), ca=H.casco(), hu=H.estela({color:'#aeb0b0'});  M.e.add(xi.o,es.o,ca.o)
//   xifos: mango a lo largo de +x, centro del puño en (0,0,0), filos en ±y.            xi.punta, xi.guarda · xi.sangra(0…1) · xi.ensucia(0…1)
//   aspis: cara de fuera hacia +z, arriba +y; el codo en el centro (porpax), la mano en −x (antilabe). El centro (0,0,0) queda 2 cm por delante del antebrazo; el canto está en z=−,08.
//          es.golpe(x,y,f) deja un tajo y un bollo donde da (se guardan los seis últimos) · es.sangra(k) · es.ensucia(k) · aspis({blason,color,figura,porme,giro}): colores y giro de los golpes, si se quieren otros · es.gasta(k) cuánta pintura ha perdido (,42 de fábrica)
//   casco: centro en (0,0,0), cara hacia +z.   Todo tiene o, tr (triángulos en pantalla), trS (en la sombra) y tira().
//   estela: hu.pon(guarda,punta,dt,k) en cada cuadro, en el mundo; k = cuánto se ve (0 nada, 1 un tajo entero). Con k=0 se apaga sola.
// La sombra usa una malla basta metida en el mismo índice: se cambia el trozo que se dibuja justo antes y después de pintarla.
import * as T from 'three';import {PANO} from './texturas.js';
const {sin,cos,PI,hypot,max,min,sqrt,abs,exp,atan2,pow}=Math,V3=T.Vector3,TAU=PI*2,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
// ---- medidas, las mismas que en hierro.py ----
const RI=.31,HO=.352,FU=.362,BO=.40,SM=.485,dentroZ=r=>r<RI?.022-.020*(r/RI)**2:r<HO?.002-.085*(1-sqrt(cl(1-pow((r-RI)/(HO-RI),2.2)))):-.083,
 XG=.052,XP=.565,MEL=[[.118,1,.0013],[.176,-1,.0011],[.214,1,.0020],[.262,1,.0010],[.301,-1,.0022],[.343,1,.0014],[.392,-1,.0012],[.421,1,.0026],[.468,-1,.0016],[.503,1,.0011]],
 AN=[[0,.0205],[.04,.0200],[.12,.0185],[.25,.0172],[.38,.0176],[.50,.0198],[.62,.0228],[.72,.0243],[.80,.0236],[.87,.0203],[.93,.0145],[.97,.0085],[1,.0008]],
 media=x=>{const t=cl((x-XG)/(XP-XG));for(let i=1;i<AN.length;i++)if(t<=AN[i][0]){const[a,b]=[AN[i-1],AN[i]];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])}return .0008};
// blasón: campo, figura y pormenor
const PINTA=[['#8a3a20','#cdb98f','#3a1512'],['#1d1a19','#c9b48c','#7d1f17'],['#3a4a4c','#d8ccb0','#141b20'],['#b07a2a','#231a14','#d6b264']];
// ---- cose mallas: puntos con posición, normal, tangente (y mano), dibujo y cuánto cuelga ----
class Malla{constructor(){this.p=[];this.n=[];this.t=[];this.u=[];this.c=[];this.i=[];this.k=0}
 v(p,n,t,w,u,v,c=0){const l=hypot(...n)||1;this.p.push(...p);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.t.push(...t,w);this.u.push(u,v);this.c.push(c);return this.k++}
 q(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 // tira entre dos filas de puntos; la segunda puede tener el doble
 fila(a,b,al=false){const f=al?(x,y,z)=>this.i.push(x,z,y):(x,y,z)=>this.i.push(x,y,z),n=a.length-1,m=b.length-1;let i=0,j=0;while(i<n||j<m){if(j>=m||i<n&&(i+1)*m<=(j+1)*n){f(a[i],b[j],a[i+1]);i++}else{f(a[i],b[j],b[j+1]);j++}}}
 hecha(som){const g=new T.BufferGeometry(),A=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);g.setAttribute('position',A(this.p,3));g.setAttribute('normal',A(this.n,3));g.setAttribute('aT',A(this.t,4));g.setAttribute('uv',A(this.u,2));g.setAttribute('aC',A(this.c,1));const n=this.i.length;g.setIndex(new T.BufferAttribute(new Uint16Array(som?this.i.concat(som):this.i),1));g.setDrawRange(0,n);g.userData={n,s:som?som.length:0};g.computeBoundingSphere();return g}}
const arco=(()=>{const n=4000,a=new Float32Array(n+1);let z=dentroZ(0);for(let i=1;i<=n;i++){const y=dentroZ(i/n*BO);a[i]=a[i-1]+hypot(BO/n,y-z);z=y}return r=>a[Math.round(cl(r/BO)*n)]})();
/** disco de revolución: anillos [r,z,s,nr,nz,N] del centro al canto. cara 1 = hacia +z, −1 = hacia −z; uv(φ,s) */
function disco(m,An,cara,uv){let ant=null;for(const[r,z,s,nr,nz,N]of An){const f=[];for(let i=0;i<=N;i++){const a=i/N*TAU,c=cos(a),q=sin(a),U=uv(c,q,s);/* tangente = +x del dibujo llevada a la chapa */const es=[nz*c*cara,nz*q*cara,-nr*cara],t=[c*es[0]+q*q,c*es[1]-q*c,c*es[2]];f.push(m.v([r*c,r*q,z],[nr*c,nr*q,nz],t,cara,U[0],U[1]))}if(ant)m.fila(ant,f,cara<0);ant=f}}
/** tubo por un camino de puntos; lados n; radio(k), uv(k,j/n), cuelga(k) */
function tubo(m,P,n,rad,uv,col=()=>0,tapa=false){const L=P.length;for(let s=0;s<L-1;s++){const dos=[];for(const e of[0,1]){const k=s+e,a=P[max(0,k-1)],b=P[min(L-1,k+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=hypot(...t);t=t.map(x=>x/l);let u=[-t[1],t[0],0];const lu=hypot(...u);if(lu<.05)u=[1,0,0];else u=u.map(x=>x/lu);const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],f=[];for(let j=0;j<=n;j++){const a2=j/n*TAU,c=cos(a2),q=sin(a2),d=[u[0]*c+w[0]*q,u[1]*c+w[1]*q,u[2]*c+w[2]*q],r=rad(k),U=uv(s,e,j/n);f.push(m.v([P[k][0]+d[0]*r,P[k][1]+d[1]*r,P[k][2]+d[2]*r],d,t,-1,U[0],U[1],col(k)))}dos.push(f)}m.fila(dos[0],dos[1],true);if(tapa&&s===L-2)for(let j=1;j<n-1;j++)m.i.push(dos[1][0],dos[1][j],dos[1][j+1])}}
function aspisGeo(){
 // fuera: cuenco, hombro que cae a pico y reborde plano con el canto romo
 const F=new Malla(),D=new Malla(),N=96,Nh=48,sR=arco(RI),sH=arco(HO),uvF=(c,q,s)=>[.5+c*s/SM*.5,.5+q*s/SM*.5],uvD=(c,q,s)=>[.5+c*s/SM*.5,1-(.5-q*s/SM*.5)*1664/2176];
 const zF=r=>r<.318?.033-.0205*(r/.318)**2:.0125-.0885*(1-sqrt(cl(1-pow((r-.318)/(FU-.318),2.2)))),nor=(f,r,h=.0006)=>{const d=(f(r+h)-f(r-h))/(2*h),l=hypot(d,1);return[-d/l,1/l]};
 const aF=[[0,zF(0),0,0,1,16]];for(const[r,n]of[[.11,16],[.215,32],[.300,Nh]]){const[a,b]=nor(zF,r);aF.push([r,zF(r),arco(r)*sR/arco(.318)*.99,a,b,n])}
 for(const t of[.36,.76,1]){const r=.318+(FU-.318)*t,q=t<1?nor(zF,r):[.94,.34];aF.push([r,zF(r),sR+(sH-sR)*(arco(RI+(HO-RI)*t)-sR)/(sH-sR),q[0],q[1],t<.8?Nh:N])}
 const rb=(r,z,a,b)=>[r,z,sH+(r-FU)/.038*.046,a,b,N];aF.push(rb(.3965,-.0765,.10,1),[.4000,-.0795,sH+.0475,.80,.60,N],[.4005,-.0832,sH+.049,1,-.1,N]);disco(F,aF,1,uvF);
 // dentro
 const nd=(r)=>{const[a,b]=nor(dentroZ,r);return[-a,-b]},aD=[[0,dentroZ(0),0,0,-1,16]];for(const[r,n]of[[.13,16],[.24,32],[RI-.002,Nh],[.332,Nh],[.3465,Nh]]){const[a,b]=nd(r);aD.push([r,dentroZ(r),arco(r),a,b,n])}
 aD.push([HO,-.0825,sH,-.80,-.6,N],[.3555,-.0845,arco(.3555),-.10,-.995,N],[.3970,-.0855,arco(.3970),.2,-1,N],[.4005,-.0832,arco(BO)+.001,1,-.1,N]);disco(D,aD,-1,uvD);
 // --- piezas sueltas, con el dibujo en la tira de abajo ---
 const alT=512/2176,tir=(x,w)=>(k,v)=>[(x+4+k*(w-8))/1664,(.012+.976*v)*alT],uP=tir(0,960),uC=tir(960,400),uK=tir(1360,304);
 {const n=12,ex=[],pt=t=>{const a=t*PI,c=cos(a),s=sin(a);return[.067*Math.sign(c)*pow(abs(c),.80),.0205-.1205*pow(s,.72)]};const Q=[];for(let i=0;i<=n;i++)Q.push(pt(i/n));for(let i=0;i<=n;i++){const a=Q[max(0,i-1)],b=Q[min(n,i+1)],ty=b[0]-a[0],tz=b[1]-a[1],l=hypot(ty,tz),T_=[0,ty/l,tz/l],N_=[0,-tz/l*-1,ty/l*-1];/* hacia fuera del arco */const y=Q[i][0],z=Q[i][1];let nn=[0,-tz/l,ty/l];if(nn[1]*y+nn[2]*(z+.03)<0)nn=[0,tz/l,-ty/l];const w=.0455-.0065*sin(i/n*PI),g=.0026,k=i/n,V=(x,d,no,mano,U)=>D.v([x,y+nn[1]*d,z+nn[2]*d],no,T_,mano,U[0],U[1]);const vv=x=>.5+x/.104;
   ex.push([V(-w,g+.0016,[-.35,nn[1],nn[2]],1,uP(k,vv(-w))),V(-w*.72,g*.6,nn,1,uP(k,vv(-w*.72))),V(w*.72,g*.6,nn,1,uP(k,vv(w*.72))),V(w,g+.0016,[.35,nn[1],nn[2]],1,uP(k,vv(w))),
    V(-w,g+.0016,[-1,0,0],1,uP(k,.045)),V(-w,-.0006,[-1,0,0],1,uP(k,.02)),V(w,-.0006,[1,0,0],1,uP(k,.98)),V(w,g+.0016,[1,0,0],1,uP(k,.955)),V(-w,-.0006,[0,-nn[1],-nn[2]],1,uC(k,.04)),V(w,-.0006,[0,-nn[1],-nn[2]],1,uC(k,.96))])}
  // qué mano lleva el dibujo: B = w·(N×T) tiene que ir hacia +x
  for(let i=0;i<=n;i++)for(const v of ex[i]){const N3=D.n.slice(v*3,v*3+3),T3=D.t.slice(v*4,v*4+3),cx=N3[1]*T3[2]-N3[2]*T3[1];D.t[v*4+3]=cx>=0?1:-1}
  const cara=(a,b,c,d)=>{const P=k=>D.p.slice(k*3,k*3+3),A=P(a),B=P(b),C=P(c),e=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],f=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];n[0]*D.n[a*3]+n[1]*D.n[a*3+1]+n[2]*D.n[a*3+2]>=0?D.q(a,b,c,d):D.q(a,d,c,b)};
  for(let i=0;i<n;i++)for(const[a,b]of[[0,1],[1,2],[2,3],[4,5],[6,7],[8,9]])cara(ex[i][a],ex[i][b],ex[i+1][b],ex[i+1][a])}
 // asa: sale de sus placas y se tensa hasta la mano
 {const y0=.300*sin(.31),x0=-.300*cos(.31),P=[[x0,y0,.004],[x0-.004,y0-.006,-.012],[x0-.016,y0-.022,-.029],[-.309,.045,-.036],[-.311,.015,-.0375],[-.311,-.015,-.0375],[-.309,-.045,-.036],[x0-.016,-y0+.022,-.029],[x0-.004,-y0+.006,-.012],[x0,-y0,.004]];tubo(D,P,6,k=>.0082+.0022*sin(k/9*PI),(s,e,v)=>uC((s+e)/9,v))}
 // cordón: ocho grapas, el tramo de la mano no lleva; borla en cada grapa
 for(let j=0;j<8;j++){const a=(j+.5)*TAU/8,b=(j+1.5)*TAU/8;if(j!==3){const n=4,P=[];for(let i=0;i<=n;i++){const t=i/n,x=a+(b-a)*t,sa=sin(t*PI);let X=.322*cos(x),Y=.322*sin(x)-.026*sa;const r=min(.330,hypot(X,Y)),g=atan2(Y,X);P.push([r*cos(g),r*sin(g),dentroZ(r)-.0062-.006*(1-sa)])}tubo(D,P,4,()=>.0044,(s,e,v)=>uK(e,v))}
  const X=.322*cos(a),Y=.322*sin(a),z=dentroZ(.322)-.0125,ba=Y<-.2;/* las de abajo descansan en la vuelta */const d=ba?[.18*X,-.42,-.90]:[0,-1,0],l=hypot(...d),lo=ba?.75:1,Q=[0,.012,.021,.062].map(h=>[X+d[0]/l*h*lo,Y+d[1]/l*h*lo,z+d[2]/l*h*lo-(ba?0:h*.02)]),R=[.0042,.0075,.0048,.0092];tubo(D,Q,4,k=>R[k],(s,e,v)=>uK(s===2?.02+e*.96:e*.3,v),k=>ba?0:[0,.012,.021,.062][k],true)}
 // sombra: un cuenco basto a media chapa
 const k0=D.k,NS=20,som=[],an=[[.16,.022],[.30,.010],[.345,-.045],[.399,-.080]];D.v([0,0,.028],[0,0,1],[1,0,0],1,0,0);for(const[r,z]of an)for(let i=0;i<NS;i++){const a=i/NS*TAU;D.v([r*cos(a),r*sin(a),z],[0,0,1],[1,0,0],1,0,0)}for(let i=0;i<NS;i++){const j=(i+1)%NS;som.push(k0,k0+1+i,k0+1+j);for(let q=0;q<an.length-1;q++){const a=k0+1+q*NS;som.push(a+i,a+NS+i,a+NS+j,a+i,a+NS+j,a+j)}}
 return[F.hecha(),D.hecha(som)]}
function xifosGeo(){const m=new Malla(),W=2048,uB=x=>(x-XG+.004)/(XP-XG+.007)*1600/W;
 const base=[0,.06,.14,.25,.38,.50,.60,.70,.79,.86,.915,.955,.985,1].map(t=>XG+(XP-XG)*t),gr=x=>1-.42*cl((x-XG)/(XP-XG));
 for(const c of[1,-1])for(const l of[1,-1]){const vB=y=>1-((c>0?0:200)+(.0265-y)/.053*200)/512,V=(x,y,z,n,f=1)=>m.v([x,y*l,z*c],[n[0],n[1]*l,n[2]*c],[1,0,0],c*f,uB(x),vB(y*l));/* f 2: es filo */
  const cen=[],co=[],pl=[],bi=[],b2=[],fi=[],mm=x=>media(x);
  for(const x of base){const w=mm(x),r=min(.0034,w*.32),b=max(w*.62,w-.0056),k=gr(x),zc=.0043*k,zr=.0027*k,zb=.0022*k*(w<.012?w/.012:1);cen.push(V(x,0,zc,[0,.10,1]));co.push(V(x,r,zr,[0,.33,1]));pl.push(V(x,r,zr,[0,.13,1]))}
  // el filo va más fino: ahí están las mellas
  const xs=[...base];for(const[x,q,d]of MEL)if(q===l)xs.push(x-d*1.1,x-.0002,x+d*.9);xs.sort((a,b)=>a-b);
  for(const x of xs){let w=mm(x);const b=max(w*.62,w-.0056),k=gr(x),zb=min(.0027*k,.0022*k*(w<.012?w/.012:1));for(const[y,q,d]of MEL)if(q===l&&abs(x-y)<.0003)w-=d;bi.push(V(x,b,zb,[0,-.02,1]));b2.push(V(x,b,zb,[0,.36,1],2));fi.push(V(x,w,.00015,[0,.42,1],2))}
  const al=c*l>0;m.fila(cen,co,al);m.fila(pl,bi,al);m.fila(b2,fi,al)}
 // empuñadura: pomo, puño con su tira y guarda, de una sola vuelta. [x, medio alto, medio grueso, cuadratura]
 const E=[[-.0685,.0095,.0085,2],[-.0660,.0150,.0125,2],[-.0600,.0172,.0138,2],[-.0545,.0158,.0128,2],[-.0520,.0112,.0098,2],[-.0430,.0122,.0100,2],[-.0200,.0142,.0112,2],[.0050,.0152,.0118,2],[.0260,.0136,.0110,2],[.0375,.0132,.0112,2.2],[.0425,.0165,.0122,2.4],[.0455,.0360,.0122,3],[.0485,.0440,.0118,3.4],[.0625,.0455,.0112,3.6],[.0665,.0400,.0088,3],[.0680,.0220,.0050,2.6]],n=12,F=[];
 for(let k=0;k<E.length;k++){const[x,a,b,p]=E[k],A=E[max(0,k-1)],B=E[min(E.length-1,k+1)],f=[],dx=B[0]-A[0];for(let j=0;j<=n;j++){const t=j/n*TAU,c=cos(t),s=sin(t),g=pow(pow(abs(c),p)+pow(abs(s),p),-1/p),y=a*c*g,z=b*s*g,ny=Math.sign(c)*pow(abs(c),p-1)/a,nz=Math.sign(s)*pow(abs(s),p-1)/b,ln=hypot(ny,nz)||1,sl=((B[1]-A[1])*c*c+(B[2]-A[2])*s*s)/dx;f.push(m.v([x,y,z],[-cl(sl,-3,3),ny/ln,nz/ln],[1,0,0],1,(1600+(x+.070)/.148*448)/W,j/n*.996+.002))}F.push(f)}
 for(let k=0;k<E.length-1;k++)m.fila(F[k],F[k+1],true);for(let j=1;j<n-1;j++){m.i.push(F[0][0],F[0][j+1],F[0][j]);m.i.push(F[15][0],F[15][j],F[15][j+1])}
 const k0=m.k,som=[],S=[[-.068,.014],[.040,.013],[.044,.044],[.066,.044],[.0665,.020],[.18,.0178],[.30,.020],[.42,.0243],[.50,.0205],[.565,.001]];for(const[x,y]of S){m.v([x,y,0],[0,0,1],[1,0,0],1,0,0);m.v([x,-y,0],[0,0,1],[1,0,0],1,0,0)}for(let i=0;i<S.length-1;i++){const a=k0+i*2;som.push(a,a+1,a+3,a,a+3,a+2)}
 return m.hecha(som)}
function cascoGeo(b){const d=new DataView(b),nV=d.getUint32(0,true),nI=d.getUint32(4,true),nS=d.getUint32(8,true);let o=16;const P=new Int16Array(b,o,nV*3);o+=(nV*6+3)&~3;const Q=new Int8Array(b,o,nV*7);o+=(nV*7+3)&~3;const U=new Uint16Array(b,o,nV*2);o+=nV*4;const I=new Uint16Array(b.slice(o,o+(nI+nS)*6)),p=Float32Array.from(P,x=>x/2e5),n=new Float32Array(nV*3),t=new Float32Array(nV*4);for(let i=0;i<nV;i++){for(let c=0;c<3;c++){n[i*3+c]=Q[i*7+c]/127;t[i*4+c]=Q[i*7+3+c]/127}t[i*4+3]=Q[i*7+6]<0?-1:1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('aT',new T.BufferAttribute(t,4));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(U,x=>x/65535),2));g.setIndex(new T.BufferAttribute(I,1));g.setDrawRange(0,nI*3);g.userData={n:nI*3,s:nS*3};g.computeBoundingSphere();return g}
const V0=`#include <common>
attribute vec4 aT;varying vec4 vT;varying vec2 vU;varying vec3 vO;
#ifdef CUELGA
attribute float aC;uniform vec3 uPe,L;varying float vS;
#endif`,V1=`#include <begin_vertex>
vU=uv;vO=position;
#ifdef CUELGA
transformed+=aC*(uPe+vec3(0.,1.,0.));
{vec3 l=normalize(L*mat3(modelMatrix));vS=l.z<.03?1.:smoothstep(.36,.40,length(transformed.xy+l.xy/l.z*max(.02-transformed.z,0.)));}
#endif`,V2=`#include <defaultnormal_vertex>
vT=vec4(normalize((modelViewMatrix*vec4(aT.xyz,0.)).xyz),aT.w);`;
const F0=`#include <common>
varying vec4 vT;varying vec2 vU;varying vec3 vO;uniform sampler2D tA,tB,tM,tCie;uniform vec3 uK;
#ifdef DENTRO
uniform sampler2D tN;varying float vS;
#endif
/* sangre, barro, desgaste */
uniform float uE;
#ifdef FUERA
uniform sampler2D tG;uniform vec2 uG,uV;uniform vec3 c1,c2,c3;uniform vec4 uM[6];
#endif
vec3 hN;float hR,hM,hO;${PANO}
vec3 mira_(vec3 R,float ru){float l=clamp(log2(max(ru*ru*700.,1.))+.4,0.,8.2);vec3 a=textureLod(tCie,pano(R),l).rgb,b=textureLod(tCie,pano(vec3(R.x,abs(R.y)*.6+.04,R.z)),max(l,6.4)).rgb*mix(vec3(.50,.43,.36),vec3(.17,.145,.12),smoothstep(0.,.55,-R.y));a=mix(vec3(dot(a,vec3(.3,.55,.15))),a,a.b>a.r?.38:.9);float s=.05+ru*.5;return mix(b,min(a,vec3(9.)),smoothstep(-s,s*.4,R.y));}`;
const F1=`vec4 qa=texture2D(tA,vU),qb=texture2D(tB,vU);vec2 mU=
#ifdef HOJA
vO.xy*vec2(4.,7.)+vO.z*20.;
#else
vU*uE;
#endif
vec4 qm=texture2D(tM,mU),qf=texture2D(tM,mU*4.7+.31);
float aY=0.;
#ifdef DENTRO
aY=vO.y;
#endif
vec3 co=qa.rgb*qa.rgb;float lu=qa.a;vec2 nn=qb.xy*2.-1.;nn*=abs(nn);
#ifdef FUERA
vec3 fr=vec3(0.);{float pi=qb.z,som=qb.w,ex=0.;for(int i=0;i<6;i++){vec4 m=uM[i];if(m.w<=0.)continue;vec2 p=vO.xy-m.xy;float c=cos(m.z),s=sin(m.z);p=mat2(c,-s,s,c)*p;float l=.016+.030*m.w,w=(.0011+.0011*m.w)*(1.-.75*smoothstep(.1,1.,abs(p.x)/l))+1e-5,d=abs(p.y+p.x*p.x*2.)/w,t=smoothstep(l,l*.8,abs(p.x)),g=exp(-dot(p,p)/(.00022+.00030*m.w));
  nn+=t*vec2(s,c)*clamp(p.y/w,-1.,1.)*exp(-d*d*.35)*.75;nn+=-vec2(p.x*c+p.y*s,-p.x*s+p.y*c)*g*-14.*min(m.w,1.5);float e=t*smoothstep(1.5,.7,d);ex=max(ex,e);pi-=e*1.3+(1.-smoothstep(.2,1.,length(p)/(.020+.012*m.w)))*.55*qf.y*step(.45,qm.y+qf.x*.3);fr.x=max(fr.x,e);}
 pi+=(qf.x-.5)*.07;float pg=uK.z,pp=smoothstep(pg-.035,pg+.035,pi),im=smoothstep(pg+.085,pg+.045,pi)*pp;
 vec2 e=vec2(uV.x*vO.x-uV.y*vO.y,uV.y*vO.x+uV.x*vO.y)/.590;aY=e.y*.59;e+=.5+(qm.xy-.5)*.007;vec2 g=vec2(0.);if(e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.)g=texture2D(tG,(e+uG)*.5).rg;vec2 an=max(fwidth(vO.xy).x*vec2(26.),vec2(.035));vec2 k=smoothstep(.5-an,.5+an,g+(qf.xx-.5)*.10);
 float ra=length(vO.xy),li=smoothstep(.0045,.0030,abs(ra-.304)+(qf.x-.5)*.002);vec3 pc=mix(c1,c2,max(k.x,li));pc=mix(pc,c3,k.y);pc*=.34+1.06*som;pc=mix(pc,vec3(.42,.36,.27)*(.4+.8*som),im*.55);
 co=mix(co,pc,pp);co=mix(co,vec3(.80,.52,.22),fr.x*.75);lu=mix(lu,mix(.24,.10,qf.y)+.10*som,pp);lu=mix(lu,.90,fr.x*.8);}
#endif
float me=smoothstep(.44,.56,lu),ru=mix(mix(.95,.45,clamp(lu/.45,0.,1.)),mix(.72,.12,clamp((lu-.55)/.45,0.,1.)),me);hO=1.;
vec2 fi=qf.zw*2.-1.;fi*=abs(fi);nn+=fi*mix(.30,.16,me);
#ifdef DENTRO
{vec2 q=abs(vO.xy)/vec2(.225,.262);float cu=vU.y<.235?1.:smoothstep(1.03,.97,pow(q.x,2.6)+pow(q.y,2.6)),no=1.-me;vec4 g=texture2D(tN,vU*vec2(18.,23.5)),w=texture2D(tN,vU*vec2(9.,19.)+.13);vec2 gn=g.xy*2.-1.;gn*=abs(gn);nn+=gn*cu*no*.75;co*=mix(1.,mix(1.+(w.a-.5)*(length(vO.xy)>.312?.35:.85),.52+.72*g.z,cu),no);ru=mix(ru,clamp(ru+(.5-g.z)*.22,.2,1.),cu*no);nn.y+=(w.a-.5)*.35*(1.-cu)*no;}
#endif
#ifdef HOJA
{ // hierro forjado: gris sin color, vetas solo a lo largo y cada mesa algo combada, para que lleve un brillo largo y uno solo, que corre al girarla
 float hj=step(vU.x,.781),bi=step(1.5,abs(vT.w)),sy=clamp(vO.y/max(.0011,1.3*fwidth(vO.y)),-1.,1.),ay=abs(vO.y);/* el lomo se redondea: con un cambio en seco salía una fila de puntos claros a lo largo de la hoja */vec4 v1=texture2D(tM,vec2(vO.x*.9+.3+vO.z*9.,vO.y*21.)),v2=texture2D(tM,vec2(vO.x*2.3+.7,vO.y*67.+vO.z*30.));float ve=(v1.y-.5)*.65+(v2.y-.5)*.5,pc=clamp(1.-lu/.62,0.,1.);
 vec3 ac=mix(vec3(.265,.262,.256)*(1.+.55*ve)*(1.-.45*pc),vec3(.40,.395,.385)*(1.+.2*ve),bi);co=mix(co,ac,hj);ru=mix(ru,mix(.30-.12*ve+.25*pc,.25,bi),hj);
 nn=mix(nn,vec2(nn.x*.12,nn.y*.16+(v2.w-.5)*.05+(1.-bi)*sy*(.12+.26*(ay-.0085)/.0085)),hj);
 /* vista de punta, las mesas y los filos se amontonan en cuatro puntos y brillan como un cristal roto: ahí el hierro va apagado, liso y oscuro */float pu=hj*smoothstep(.60,.93,abs(dot(normalize(vT.xyz),normalize(vViewPosition))));co*=1.-.62*pu;ru=mix(ru,.55,pu*.8);nn*=1.-.8*pu;}
#endif
{ // barro y sangre, por encima de todo
 float b=qm.y*.72+qf.y*.28+.10*(1.-me)
#ifdef HOJA
 -.10*smoothstep(.1,.5,vO.x)
#endif
 ,u=1.02-uK.y*(.35+.60*uK.y)+aY*.55*(1.-uK.y),k=smoothstep(u-.03,u+.16,b)*step(.001,uK.y);k*=.62+.38*smoothstep(u+.05,u+.30,b);co=mix(co,mix(vec3(.105,.078,.055),vec3(.036,.026,.019),qf.x),k*.93);me*=1.-k*.95;ru=mix(ru,mix(.42,.85,smoothstep(u+.02,u+.30,b)),k);nn=mix(nn,fi*.9,k*.7);
 float a=qm.x*.80+qf.x*.20
#ifdef HOJA
 +.55*smoothstep(.12,.50,vO.x)-.42
#endif
 ,v=1.02-uK.x*(.45+.57*uK.x),s=smoothstep(v,v+.05,a)*step(.001,uK.x),h=smoothstep(v+.02,v+.35,a);co=mix(co,mix(vec3(.095,.0075,.005),vec3(.030,.0032,.003),h),s*.94);me*=1.-s*.93;ru=mix(ru,.16+.22*qf.y,s);nn=mix(nn,vec2(0.),s*.6);}
hN=vec3(nn,sqrt(max(1.-dot(nn,nn),.05)));hR=ru;hM=me;diffuseColor.rgb=co;`;
const F2=`{vec3 Tt=normalize(vT.xyz-normal*dot(normal,vT.xyz)),Bt=cross(normal,Tt)*sign(vT.w);
#ifdef DOUBLE_SIDED
Tt*=1.;
#endif
normal=normalize(Tt*hN.x+Bt*hN.y+normal*hN.z);}`;
// el reflejo sale del cielo de la escena, no de una foto de otra parte: arriba, nubes y sol; abajo, barro que lo devuelve apagado
const F3=`irradiance+=getIBLIrradiance(geometryNormal);
{vec3 Rw=inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix);float al=material.roughness;float cu=smoothstep(.15,.95,dot(reflect(-geometryViewDir,geometryNormal),geometryViewDir))*smoothstep(1.5,.55,length(vViewPosition));radiance=(1.-.66*cu)*mira_(normalize(mix(Rw,inverseTransformDirection(geometryNormal,viewMatrix),al*al)),al)*uRe;
#ifdef HOJA
radiance=mix(vec3(dot(radiance,vec3(.3,.55,.15))),radiance,.35);
#endif
#ifdef DENTRO
radiance*=.62+.38*smoothstep(.0,.9,length(vO.xy)*2.);
#endif
}`;
// el propio escudo tapa el sol a lo que lleva pegado por dentro: el mapa de sombras, con su holgura de 5 cm, no lo ve
const F4=T.ShaderChunk.lights_fragment_begin.replaceAll('directLight.color *= ( directLight.visible && receiveShadow ) ?','directLight.color *= vS;directLight.color *= ( directLight.visible && receiveShadow ) ?');
const X3=new V3(),Y3=new V3(),Q3=new T.Quaternion(),GR=new V3(0,-1,0);
export async function hierro(M,{lee}={}){const{r,U}=M,prep=M.prep,bas=[],vivos=new Set();
 const foto=async f=>{const im=await createImageBitmap(new Blob([await lee(f)],{type:'image/webp'}),{imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t};
 const N=['d','f','x','k'],im={};await Promise.all([...N.flatMap(n=>[n+'_c',n+'_n']),'b','m','g'].map(async n=>{im[n]=await foto('lid-hierro-'+n+'.webp')}));const bin=await lee('lid-hierro.bin');
 // --- junta cada pareja de fotos en dos texturas de la tarjeta (color+lustre y pendientes), con sus reducciones ---
 const es=new T.Scene(),ca=new T.OrthographicCamera(-1,1,1,-1,0,1),qu=new T.Mesh(new T.PlaneGeometry(2,2));qu.frustumCulled=false;es.add(qu);let mem=0;
 const pinta=(fs,w,h,un,f=T.RGBAFormat,rep=false)=>{const rt=new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,format:f,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:rep?T.RepeatWrapping:T.ClampToEdgeWrapping,wrapT:rep?T.RepeatWrapping:T.ClampToEdgeWrapping});rt.texture.anisotropy=min(4,r.capabilities.getMaxAnisotropy());
  qu.material=new T.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a,b;float P(float i,float n){return texture2D(b,vec2(u.x,(u.y+n-1.-i)/n)).g;}void main(){'+fs+'}',toneMapped:false,depthTest:false});const an=r.getRenderTarget();r.setRenderTarget(rt);r.render(es,ca);r.setRenderTarget(an);qu.material.dispose();bas.push(rt);mem+=w*h*(f===T.RGFormat?2:4)*4/3;return rt.texture};
 const X={};for(const n of N){const c=im[n+'_c'],k=im[n+'_n'],w=c.image.width,h=c.image.height,un={a:{value:c},b:{value:k}},p=(n==='f'?'5.':'3.');X[n]=[pinta(`gl_FragColor=vec4(texture2D(a,u).rgb,P(2.,${p}));`,w,h,un),n==='f'?pinta('gl_FragColor=vec4(P(0.,5.),P(1.,5.),P(3.,5.),P(4.,5.));',w,h,un):pinta(`gl_FragColor=vec4(P(0.,${p}),P(1.,${p}),0.,1.);`,w,h,un,T.RGFormat)]}
 X.b=pinta('gl_FragColor=vec4(texture2D(b,vec2(u.x*.5,u.y)).g,texture2D(b,vec2(u.x*.5+.5,u.y)).g,0.,1.);',512,512,{b:{value:im.b}},T.RGFormat);X.m=pinta('gl_FragColor=vec4(P(0.,4.),P(1.,4.),P(2.,4.),P(3.,4.));',256,256,{b:{value:im.m}},T.RGBAFormat,true);
 X.g=pinta('gl_FragColor=vec4(P(0.,4.),P(1.,4.),P(2.,4.),P(3.,4.));',256,256,{b:{value:im.g}},T.RGBAFormat,true);
 for(const k in im){im[k].image.close?.();im[k].dispose()}qu.geometry.dispose();
 // --- material: uno por pieza (cada una con su sangre y su barro), un programa por clase ---
 const mat=(k,def,un,{lado=T.FrontSide,re=1}={})=>{const u={tA:{value:X[k][0]},tB:{value:X[k][1]},tM:{value:X.m},uK:{value:new V3(0,0,.46)},uE:{value:1},...un},m=prep(new T.MeshStandardMaterial({color:'#fff',roughness:1,metalness:1,side:lado}),'lid-hierro-'+k,s=>{Object.assign(s.uniforms,u);const D=def.map(d=>'#define '+d+'\n').join('');
   s.vertexShader=D+s.vertexShader.replace('#include <common>',V0).replace('#include <begin_vertex>',V1).replace('#include <defaultnormal_vertex>',V2);
   s.fragmentShader=D+s.fragmentShader.replace('#include <common>',F0+'\n#define uRe '+re.toFixed(2)).replace('#include <map_fragment>',F1).replace('#include <roughnessmap_fragment>','float roughnessFactor=hR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=hM;').replace('#include <normal_fragment_maps>',F2).replace('#include <lights_fragment_maps>',F3).replace('#include <lights_fragment_begin>',def.includes('DENTRO')?F4:'#include <lights_fragment_begin>').replace('#include <opaque_fragment>',def.includes('HOJA')?/* de cara al sol, el hierro brilla, pero no se vuelve un tubo de luz */'{float L=dot(outgoingLight,vec3(.3,.6,.1)),e=max(0.,L-.34);outgoingLight*=(min(L,.34)+e/(1.+e/.36))/max(L,1e-4);}\n#include <opaque_fragment>':'#include <opaque_fragment>')});m.shadowSide=T.DoubleSide;m.userData.u=u;return m};
 const sombra=(m)=>{const g=m.geometry,{n,s}=g.userData;m.castShadow=!!s;m.receiveShadow=true;if(s){m.onBeforeShadow=()=>g.setDrawRange(n,s);m.onAfterShadow=()=>g.setDrawRange(0,n)}return m};
 const gA=aspisGeo(),gX=xifosGeo(),gK=cascoGeo(bin),tri=(...g)=>g.reduce((a,x)=>a+x.userData.n/3,0),trs=(...g)=>g.reduce((a,x)=>a+x.userData.s/3,0);
 const pieza=(ms,gs,mas={})=>{const o=new T.Group();for(const m of ms)o.add(m);const P={o,tr:tri(...gs),trS:trs(...gs),sangra(k){for(const m of ms)m.material.userData.u.uK.value.x=cl(k)},ensucia(k){for(const m of ms)m.material.userData.u.uK.value.y=cl(k)},...mas,tira(){o.removeFromParent();for(const m of ms)m.material.dispose();vivos.delete(P)}};vivos.add(P);return P};
 return{mem,
  xifos(){return pieza([sombra(new T.Mesh(gX,mat('x',['HOJA'])))],[gX],{punta:[XP,0,0],guarda:[.058,0,0]})},
  casco(){const m=mat('k',[],{uE:{value:2.2}},{lado:T.DoubleSide});m.userData.u.uK.value.y=.12;return pieza([sombra(new T.Mesh(gK,m))],[gK],{R:.13})},
  aspis({blason=0,color,figura,porme,giro}={}){const b=((blason|0)%4+4)%4,C=PINTA[b],c=x=>({value:new T.Color(x)}),uM={value:Array.from({length:6},()=>new T.Vector4(0,0,0,0))},uPe={value:new V3(0,-1,0)},gi=giro??b*1.9+.4;
   const f=sombra(new T.Mesh(gA[0],mat('f',['FUERA'],{tG:{value:X.b},uG:{value:new T.Vector2(b%2,b<2?1:0)},uV:{value:new T.Vector2(cos(gi),sin(gi))},c1:c(color||C[0]),c2:c(figura||C[1]),c3:c(porme||C[2]),uM,uE:{value:3.1}}))),d=sombra(new T.Mesh(gA[1],mat('d',['DENTRO','CUELGA'],{uPe,tN:{value:X.g},uE:{value:3.7}},{re:1.05})));
   f.rotation.z=gi;   // la chapa se gira para que no lleven todos los mismos golpes; el blasón, no
   // las borlas cuelgan: un péndulo para todas, que se entera de cómo se mueve el escudo
   const p=new V3(),v=new V3(),a0=new V3();let t=-9,L=.13;d.onBeforeRender=()=>{const n=U.t.value,dt=min(.05,n-t);X3.setFromMatrixPosition(d.matrixWorld);if(dt<=0&&t>=0)return;if(t<0||n-t>.5||X3.distanceToSquared(a0)>1){p.copy(X3).addScaledVector(GR,L);v.set(0,0,0);a0.copy(X3)}t=n;const k=2,h=dt/k;for(let i=1;i<=k&&dt>0;i++){Y3.lerpVectors(a0,X3,i/k);v.y-=9.8*h;v.multiplyScalar(exp(-3.2*h));const x=p.x,y=p.y,z=p.z;p.addScaledVector(v,h).sub(Y3).setLength(L).add(Y3);const qx=p.x-Y3.x,qz=p.z-Y3.z;const l=hypot(qx,qz);v.set((p.x-x)/h,(p.y-y)/h,(p.z-z)/h);if(p.y-Y3.y>-.70*L){/* nunca más de 45° */const e=l>1e-5?.714*L/l:0;p.set(Y3.x+qx*e,Y3.y-.70*L,Y3.z+qz*e);v.multiplyScalar(.4)}}a0.copy(X3);d.getWorldQuaternion(Q3).invert();uPe.value.copy(p).sub(X3).multiplyScalar(1/L).applyQuaternion(Q3);uPe.value.z=min(uPe.value.z,.05);uPe.value.x=cl(uPe.value.x,-.8,.8)};
   let n=0;return pieza([f,d],gA,{R:.40,porpax:[0,0,-.045],antilabe:[-.31,0,-.035],blason:b,
    golpe(x,y,f=1){const l=hypot(x,y),k=l>.37?.37/l:1;uM.value[n%6].set((x*cos(gi)+y*sin(gi))*k,(y*cos(gi)-x*sin(gi))*k,(n*2.4+x*9)%PI,cl(f,.15,2));n++},gasta(k){f.material.userData.u.uK.value.z=k}})},
  /** la hoja movida: guarda los últimos sitios de la hoja y tiende entre ellos una mancha que toma la luz del cielo como la tomaría el hierro */
  estela({color='#a9abab',dura=.075}={}){const N=10,S=4,A=(N-1)*S+1,g=new T.BufferGeometry(),P=new Float32Array(A*4*3),Q=new Float32Array(A*4*4),I=[];for(let i=0;i<A-1;i++)for(let j=0;j<3;j++){const a=i*4+j;I.push(a,a+4,a+5,a,a+5,a+1)}for(let i=0;i<A;i++)for(let j=0;j<4;j++)Q[(i*4+j)*4]=j/3;
   const aP=new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),aQ=new T.BufferAttribute(Q,4).setUsage(T.DynamicDrawUsage);g.setAttribute('position',aP);g.setAttribute('aQ',aQ);g.setIndex(I);
   const m=M.sueltos({c:{value:new T.Color(color)}},new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'attribute vec4 aQ;varying vec4 q;varying vec3 w;void main(){q=aQ;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:'#include <common>\nvarying vec4 q;varying vec3 w;uniform sampler2D tCie;uniform vec3 c,L;'+PANO+`void main(){float a=q.y*smoothstep(0.,.10,q.x)*smoothstep(1.,.90,q.x);if(a<.004)discard;vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);n*=sign(dot(n,v)+1e-4);vec3 R=reflect(-v,n);vec3 s=textureLod(tCie,pano(normalize(vec3(R.x,abs(R.y)*.7+.03,R.z))),6.2).rgb;s=mix(vec3(dot(s,vec3(.3,.55,.15))),s,.4);s*=mix(vec3(.30,.24,.19),vec3(1.),smoothstep(-.35,.25,R.y));
 float br=pow(max(dot(normalize(n+vec3(0.,.15,0.)),normalize(v+L)),0.),24.);vec3 k=c*(s*.62+.03)+c*vec3(1.,.80,.58)*br*1.6;float ve=.82+.18*sin(q.x*61.+sin(q.x*23.)*2.);gl_FragColor=vec4(k*ve,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
   const o=new T.Mesh(g,m);o.name='estela';o.frustumCulled=false;o.visible=false;o.renderOrder=6;M.e.add(o);
   // cada sitio guardado, en nueve cifras seguidas: guarda (3), punta (3), edad, cuánto se ve, cuánto corrió la punta. ce es el más nuevo de la rueda
   const K=9,D=new Float32Array(N*K);let n=0,ce=0;
   const E={o,tr:I.length/3,pon(a,b,dt,k=0){let vi=k>.01;for(let i=0;i<n;i++){const h=((ce+i)%N)*K;D[h+6]+=dt;if(D[h+7]>.01&&D[h+6]<dura*1.6)vi=true}
     const pa=ce*K;ce=(ce+N-1)%N;const z=ce*K;D[z]=a.x;D[z+1]=a.y;D[z+2]=a.z;D[z+3]=b.x;D[z+4]=b.y;D[z+5]=b.z;D[z+6]=0;D[z+7]=k;let l=0;if(n){const x=b.x-D[pa+3],y=b.y-D[pa+4],w=b.z-D[pa+5];l=sqrt(x*x+y*y+w*w);if(l>1.4){n=0;l=0}}D[z+8]=l;if(n<N)n++;
     o.visible=vi&&n>1;if(!o.visible)return;
     // cobertura: cuanto más corre la punta, más fina se ve la mancha. Curva de Catmull-Rom entre sitios
     const id=1/max(dt,.004),fin=1/(dura*1.6);for(let s=0,c=0,q=1;s<A;s++){const i=min(n-1,(s/S)|0),f=i>=n-1?0:s/S-i,h=((ce+i)%N)*K,w=((ce+min(n-1,i+1))%N)*K,e=((ce+max(0,i-1))%N)*K,g2=((ce+min(n-1,i+2))%N)*K,ti=D[h+6]+(D[w+6]-D[h+6])*f,ve=(D[h+8]+(D[w+8]-D[h+8])*f)*id;
      let al=0;if(s>0&&(i<n-1||f>0)&&ti*fin<1)al=(D[h+7]+(D[w+7]-D[h+7])*f)*pow(1-ti*fin,1.4)*cl((ve-1.4)/3.2)*cl(5.2/max(ve,1),.28,.62);
      const f2=f*f,f3=f2*f,ce_=.5*(-f+2*f2-f3),ch=.5*(2-5*f2+3*f3),cw=.5*(f+4*f2-3*f3),cq=.5*(f3-f2);
      for(let j=0;j<4;j++,q+=4){const u=j/3,v=1-u;for(let x=0;x<3;x++)P[c++]=ce_*(D[e+x]*v+D[e+3+x]*u)+ch*(D[h+x]*v+D[h+3+x]*u)+cw*(D[w+x]*v+D[w+3+x]*u)+cq*(D[g2+x]*v+D[g2+3+x]*u);Q[q]=al*(.45+.55*u)}}aP.needsUpdate=aQ.needsUpdate=true},
    tira(){o.removeFromParent();g.dispose();m.dispose();vivos.delete(E)}};vivos.add(E);return E},
  tira(){for(const v of[...vivos])v.tira();for(const g of[...gA,gX,gK])g.dispose();for(const b of bas)b.dispose()}}}
