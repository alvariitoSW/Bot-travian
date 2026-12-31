// El cuerpo de un animal de cuatro patas, movido en vivo: cada casco decide dónde pisa y de ahí no se mueve; el peso va por delante del paso; de paso a trote y a galope no se cambia de grabación, se cambian los tiempos de las patas.
// Los gestos (pastar, relinchar, encabritarse…) no son posturas fijas: son números sueltos que se ponen encima de lo que las patas estén haciendo. Por eso nunca hay corte.
//   const C=cuatro(D,Mz,{alt})      D = datos de la criatura con D.ind.par (lo hornea empaca.mjs) · Mz = sus matrices, que se rellenan aquí
//   C.paso(dt,o,{clip,t,x,z,g,funde,ansia,mira})   o = su grupo, ya en su sitio y con la cuesta puesta (rotación x y z)
//   C.pisan = cascos que han tocado suelo en este cuadro: [{p,x,y,z,f}] · C.empuja(x,z,k) = le das un empujón: se aparta un paso · C.olvida() = empieza de cero donde esté
const {sin,cos,min,max,abs,hypot,exp,sqrt,PI,acos,asin,atan2,floor}=Math,RA=PI/180,cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,ang=a=>atan2(sin(a),cos(a)),vuelta=x=>x-floor(x);
export const PATAS=['DI','DD','TI','TD'];
// ---------- cuentas de matrices de 3×3, por filas ----------
const mm=(A,B)=>[A[0]*B[0]+A[1]*B[3]+A[2]*B[6],A[0]*B[1]+A[1]*B[4]+A[2]*B[7],A[0]*B[2]+A[1]*B[5]+A[2]*B[8],A[3]*B[0]+A[4]*B[3]+A[5]*B[6],A[3]*B[1]+A[4]*B[4]+A[5]*B[7],A[3]*B[2]+A[4]*B[5]+A[5]*B[8],A[6]*B[0]+A[7]*B[3]+A[8]*B[6],A[6]*B[1]+A[7]*B[4]+A[8]*B[7],A[6]*B[2]+A[7]*B[5]+A[8]*B[8]];
const mv=(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]],mt=(A,v)=>[A[0]*v[0]+A[3]*v[1]+A[6]*v[2],A[1]*v[0]+A[4]*v[1]+A[7]*v[2],A[2]*v[0]+A[5]*v[1]+A[8]*v[2]];
const Rx=g=>{const s=sin(g*RA),c=cos(g*RA);return[1,0,0,0,c,-s,0,s,c]},Ry=g=>{const s=sin(g*RA),c=cos(g*RA);return[c,0,s,0,1,0,-s,0,c]},Rz=g=>{const s=sin(g*RA),c=cos(g*RA);return[c,-s,0,s,c,0,0,0,1]};
const su=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],re=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],es=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],pu=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],la=a=>hypot(a[0],a[1],a[2]),un=a=>es(a,1/(la(a)||1));
const gira=(v,n,a)=>su(es(v,cos(a)),es(cr(n,v),sin(a))),marco=(u,n)=>{u=un(u);n=un(re(n,es(u,pu(n,u))));const w=cr(u,n);return[u[0],n[0],w[0],u[1],n[1],w[1],u[2],n[2],w[2]]},tr=A=>[A[0],A[3],A[6],A[1],A[4],A[7],A[2],A[5],A[8]];
/** curva suave que da la vuelta, por puntos [fase, valor]; devuelve una tabla */
const NT=256,tabla=k=>{k=[...k].sort((a,b)=>a[0]-b[0]);const n=k.length,x=[],y=[];for(let v=-1;v<2;v++)for(const[a,b]of k){x.push(a+v);y.push(b)}const N=x.length,h=[],d=[],m=Array(N).fill(0);for(let i=0;i<N-1;i++){h[i]=x[i+1]-x[i];d[i]=(y[i+1]-y[i])/h[i]}for(let i=1;i<N-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}const T=new Float32Array(NT+1);let j=n-1;for(let q=0;q<=NT;q++){const u=q/NT;while(j<N-2&&x[j+1]<u)j++;const s=(u-x[j])/h[j],s2=s*s,s3=s2*s;T[q]=(2*s3-3*s2+1)*y[j]+(s3-2*s2+s)*h[j]*m[j]+(3*s2-2*s3)*y[j+1]+(s3-s2)*h[j]*m[j+1]}return T},de=(T,u)=>{const q=vuelta(u)*NT,i=floor(q),f=q-i;return T[i]+(T[min(NT,i+1)]-T[i])*f};
// ---------- cómo se mueve una pata: media vuelta apoyada (0 a ½) y media en el aire (½ a 1) ----------
const fa=(...k)=>tabla(k.map(([s,a,v])=>[s==='p'?a*.5:.5+a*.5,v])),T_={
 // el casco: apoya plano, rueda sobre la punta, se dobla atrás y se estira para pisar. m = suelo + p·cuánto se dobla
 m0:fa(['p',0,-3],['p',.05,0],['p',.5,0],['p',.78,0],['p',.92,16],['a',0,42],['a',.14,18.9],['a',.36,0],['a',.62,0],['a',.86,0],['a',.96,-6]),mp:fa(['p',0,0],['p',.92,0],['a',0,0],['a',.14,.55],['a',.36,1],['a',.62,.42],['a',.86,0],['a',.96,0]),
 c0:fa(['p',0,-2],['p',.25,0],['p',.8,0],['a',0,4],['a',.2,15],['a',.45,14],['a',.8,0]),cp:fa(['p',0,0],['p',.25,-.7],['p',.5,-1],['p',.8,-.55],['a',0,0],['a',.8,0]),
 d0:fa(['p',0,1],['p',.9,1],['a',0,6],['a',.2,0],['a',.42,0],['a',.68,0],['a',.9,3]),dp:fa(['p',0,0],['p',.9,0],['a',0,0],['a',.2,.72],['a',.42,1],['a',.68,.45],['a',.9,0]),
 es:fa(['p',0,1],['p',.5,0],['a',0,-1],['a',.5,.15],['a',.86,1.08]),yd:fa(['p',0,0],['p',.999,0],['a',0,0],['a',.10,.28],['a',.42,1],['a',.72,.60],['a',.92,.10]),yt:fa(['p',0,0],['p',.999,0],['a',0,0],['a',.10,.28],['a',.40,1],['a',.72,.60],['a',.92,.10])};
// ---------- los aires: v de estudio, pasos por segundo, cuánto apoya, cuándo pisa cada una, cuánto levanta, dobla y cede; lo más que se alarga el apoyo ----------
const co=(u,n=1,f=0)=>cos(2*PI*(n*u-f)),AI={
 anda:{v:1.35,f:.893,e:.42,dd:.60,dt:.61,of:{TI:0,DI:.235,TD:.5,DD:.735},al:[.095,.078],pm:[76,62],do:50,ce:[13,11],x:[-.062,-.105],am:.47,c:u=>({y:-.034+.012*co(u,2,.3),z:.012*co(u,2,.1),rueda:1.5*co(u,1,.3),cad:-2.6*co(u,1,.22),gui:2.1*co(u,1,.05),x:.026*co(u,1,.3),mete:2.4*co(u,2,.05),T0:-1.9*co(u,1,.05),T1:-1.5*co(u,1,.07),T2:-.9*co(u,1,.12),L0:.8*co(u,2,.12),L1:.5*co(u,2,.2),L2:.4*co(u,2,.3),C0:5+4*co(u,2,.4),C1:3+2.6*co(u,2,.45),C2:1+.8*co(u,2,.5),S0:1.4*co(u,1,.22),S1:1.6*co(u,1,.27),S2:1.4*co(u,1,.32),cabx:-4-4.2*co(u,2,.45),caby:.8*co(u,1,.36),cabr:co(u,1,.4),oreL:-3+6*co(u,2,.53),oreR:-3+6*co(u,2,.58),oyL:3*co(u,1,.1),oyR:3*co(u,1,.6),co0:5,co1:11,co2:15,cy0:6*co(u,1,.22),cy1:9*co(u,1,.32),cy2:11*co(u,1,.42),infla:.4*co(u,1)})},
 solemne:{v:.82,f:.625,e:.4,dd:.64,dt:.65,of:{TI:0,DI:.25,TD:.5,DD:.75},al:[.27,.12],pm:[104,62],do:92,ce:[10,9],x:[-.05,-.09],am:.46,c:u=>({y:-.028+.012*co(u,2,.3),rueda:1.3*co(u,1,.3),cad:-1.8*co(u,1,.22),gui:1.2*co(u,1,.05),x:.022*co(u,1,.3),mete:4+1.4*co(u,2,.05),cab:-2,T0:-1.2*co(u,1,.05),T1:-.8*co(u,1,.05),L1:-1,L2:-2,C0:-12+1.6*co(u,2,.42),C1:1+co(u,2,.45),C2:22,cabx:17-1.6*co(u,2,.47),oreL:9+2*co(u,2,.5),oreR:9+2*co(u,2,.55),oyL:-5,oyR:-5,co0:-20,co1:2,co2:12,cy0:3*co(u,1,.2),cy1:5*co(u,1,.28),cy2:6*co(u,1,.36),infla:.3*co(u,1)})},
 trota:{v:3.1,f:1.43,e:.3,dd:.385,dt:.385,of:{TI:0,DI:.5,TD:.5,DD:0},al:[.17,.13],pm:[100,78],do:74,ce:[22,17],x:[-.075,-.13],am:.45,c:u=>({y:-.012-.038*co(u,2,.195),cab:.8,rueda:.9*co(u,1,.2),cad:-1.6*co(u,1,.1),gui:.8*co(u,1),mete:2*co(u,2,.9),L0:co(u,2,.2),L1:.6*co(u,2,.2),C0:-6+1.8*co(u,2,.25),C1:-4+1.2*co(u,2,.3),C2:2,S0:.8*co(u,1,.3),S1:.9*co(u,1,.35),S2:.8*co(u,1,.4),cabx:9-2*co(u,2,.3),oreL:3+3*co(u,2,.3),oreR:3+3*co(u,2,.35),co0:-22,co1:-8,co2:8,cy0:4*co(u,1,.2),cy1:6*co(u,1,.3),cy2:6*co(u,1,.4),infla:.5*co(u,1)})},
 galopa:{v:4.7,f:1.667,e:.22,dd:.315,dt:.33,of:{TI:0,DI:.24,TD:.20,DD:.44},al:[.21,.16],pm:[108,84],do:82,ce:[27,20],x:[-.09,-.14],am:.48,c:u=>({y:-.02+.045*co(u,1,.87),cab:4.6*co(u,1,.56),rueda:1.6*co(u,1,.1),mete:9*co(u,1,.97)+1,L0:2.4*co(u,1,.97),L1:2*co(u,1,.97),gui:-1.5,C0:-5+6*co(u,1,.6),C1:-3+4*co(u,1,.63),C2:1+co(u,1,.63),cabx:8-5.5*co(u,1,.66),oreL:-8+4*co(u,1,.6),oreR:-8+4*co(u,1,.65),co0:-26+8*co(u,1,.1),co1:-6,co2:6,cy0:2*co(u,1,.2),cy1:4*co(u,1,.3),cy2:5*co(u,1,.4),infla:.8*co(u,1,.4)})},
 corre:{v:9.6,f:2.174,e:.42,dd:.215,dt:.222,of:{TI:0,DI:.345,TD:.115,DD:.50},al:[.27,.20],pm:[118,92],do:92,ce:[34,26],x:[-.105,-.15],am:.5,c:u=>({y:-.02+.045*co(u,1,.88),cab:5.2*co(u,1,.56),rueda:1.2*co(u,1,.1),mete:14*co(u,1,.95)+2,L0:3.4*co(u,1,.95),L1:3*co(u,1,.95),L2:.8*co(u,1,.95),C0:15+7*co(u,1,.6),C1:7+4*co(u,1,.62),cabx:-19-6*co(u,1,.66),oreL:-32+4*co(u,1,.6),oreR:-34+4*co(u,1,.65),oyL:-8,oyR:-8,co0:-34+9*co(u,1,.1),co1:-10,co2:4,cy0:2*co(u,1,.2),cy1:3*co(u,1,.3),cy2:4*co(u,1,.4),infla:co(u,1,.4),boca:1.5})}},NA=Object.keys(AI);
const CU='x y z cab gui rueda mete L0 L1 L2 C0 C1 C2 S0 S1 S2 T0 T1 T2 cabx caby cabr boca oreL oreR oyL oyR co0 co1 co2 cy0 cy1 cy2 infla hunde cad'.split(' '),IC=Object.fromEntries(CU.map((n,i)=>[n,i])),NC=CU.length,CAP='x y z m gi cede dob esc aire'.split(' ');
// lo que tarda en irse de una postura a la siguiente, si no se dice: agachar el cuello es lento
const FU={pasta:1.15,lapida:1.3,huele:.75,mimo:.85,planta:.5,quieta:.8,asusta:.13,encabrita:.2,relincha:.3,frente:.4},CARGA={quieta:1,huele:.45,mimo:.8,pasta:.7,comemano:.5,resopla:.7,planta:.2};
export function cuatro(D,Mz,{alt=()=>0,az=Math.random}={}){
 const I=D.ind,H=I.huesos,nh=H.length,ix=n=>H.indexOf(n),JP=I.junta,PAD=I.padres.map(p=>p?ix(p):-1),PUN=I.par.puntas,dif=JP.map((j,i)=>PAD[i]<0?[...j]:re(j,JP[PAD[i]])),EJE=[0,1.25,-.05];
 const LAD={DI:1,TI:1,DD:-1,TD:-1},PZ=p=>(p[0]==='D'?['humero','radio','cana','cuartilla','casco']:['femur','tibia','tarso','menudillo','casco2']).map(n=>ix(n+(p[1]==='I'?'_L':'_R'))),esPata=new Set(PATAS.flatMap(PZ));
 // ---- lo que no cambia de cada pata ----
 const L={};for(const p of PATAS){const h=PZ(p),[a,e,w,q,c]=h,l=(i,j)=>la(re(JP[j],JP[i])),X=[1,0,0],m0=(i,j)=>tr(marco(re(JP[j],JP[i]),X)),t=p[0]==='T',o={p,h,t,s:LAD[p],l1:l(a,e),l2:l(e,w),l3:l(w,q),m:[m0(a,e),m0(e,w),m0(w,q)],hc:re(JP[c],PUN[p]),qc:re(JP[q],JP[c]),pa:PAD[a],esc:t?-1:PAD[a]};
  if(t){/* el corvejón y la babilla se doblan a la vez: tabla por distancia */const an=(A,B,C)=>acos(cl(pu(un(re(A,B)),un(re(C,B))),-1,1)),s0=an(JP[a],JP[e],JP[w]),h0=an(JP[e],JP[w],JP[q]),F=[];for(let i=0;i<400;i++){const U=lp(-.5,1.75,i/399),s=cl(s0-U*.95,.3,3.1),k=cl(h0-U,.3,3.09),kx=o.l1-o.l2*cos(s),ky=o.l2*sin(s),dx=(o.l1-kx)/o.l2,dy=-ky/o.l2,fx=kx+o.l3*(dx*cos(k)-dy*sin(k)),fy=ky+o.l3*(dx*sin(k)+dy*cos(k));F.push([hypot(fx,fy),kx,ky,atan2(fy,fx)])}F.sort((x,y)=>x[0]-y[0]);o.F=F;o.r0=F[0][0]+.005;o.r1=F[399][0]-.001}
  L[p]=o}
 const busca=(F,r)=>{let a=0,b=F.length-1;while(b-a>1){const m=a+b>>1;F[m][0]<=r?a=m:b=m}const f=cl((r-F[a][0])/(F[b][0]-F[a][0]||1));return[1,2,3].map(i=>lp(F[a][i],F[b][i],f))};
 const R=Array(nh),J=Array(nh);let falta={};
 /** de los números a las matrices. c = postura (NC números) · P[pata] = {l:[x,y,z] del casco, contado desde él; gi: rumbo del casco; m,cede,dob,esc; aire, a:[x,y,z]} */
 const resuelve=(c,P)=>{const v=n=>c[IC[n]],lo={};lo.raiz=mm(mm(Ry(v('gui')),Rx(v('cab'))),Rz(v('rueda')));lo.pelvis=mm(Rx(-v('mete')),Rz(v('cad')));lo.lumbar=mm(Rz(-v('cad')*.6),mm(Ry(v('T0')),Rx(v('L0')+v('mete'))));lo.torax1=mm(Rz(-v('cad')*.4),mm(Ry(v('T1')),Rx(v('L1'))));lo.torax2=mm(Ry(v('T2')),Rx(v('L2')));for(let i=0;i<3;i++){lo['cuello'+(i+1)]=mm(Ry(v('S'+i)),Rx(v('C'+i)));lo['cola'+(i+1)]=mm(Ry(v('cy'+i)),Rx(v('co'+i)))}lo.cabeza=mm(mm(Ry(v('caby')),Rx(v('cabx'))),Rz(v('cabr')));lo.quijada=Rx(v('boca'));lo.oreja_L=mm(Ry(v('oyL')),Rx(v('oreL')));lo.oreja_R=mm(Ry(-v('oyR')),Rx(v('oreR')));for(const p of['DI','DD'])lo[H[L[p].esc]]=Rx(P[p].esc||0);
  for(let i=0;i<nh;i++){if(esPata.has(i))continue;const p=PAD[i],q=lo[H[i]];if(p<0){R[i]=q;J[i]=su([v('x'),v('y'),v('z')],re(EJE,mv(q,EJE)));continue}R[i]=q?mm(R[p],q):R[p];const d=H[i]==='cuello1'?su(dif[i],[0,-v('hunde'),.45*v('hunde')]):dif[i];J[i]=su(J[p],mv(R[p],d))}
  for(const p of PATAS){const o=L[p],d=P[p],[a,e,w,q,hh]=o.h,pa=o.pa;let P0=su(J[pa],mv(R[pa],re(JP[a],JP[pa])));const G=Ry(d.gi/RA),Rh=mm(G,Rx(d.m));let pun=d.l;
   if(d.aire>0){const b=su(J[pa],mv(R[pa],su(re(PUN[p],JP[pa]),d.a)));pun=su(es(pun,1-d.aire),es(b,d.aire))}
   const K=su(pun,mv(Rh,o.hc)),Rq=mm(Rh,Rx(d.cede)),T3=su(K,mv(Rq,o.qc));let Dd=re(T3,P0),r=la(Dd),nn=mv(G,[1,0,0]);nn=un(re(nn,es(Dd,pu(nn,Dd)/(r*r))));let E,C,T,u;
   if(!o.t){const ga=max(d.dob,1)*RA,LL=sqrt(o.l2**2+o.l3**2+2*o.l2*o.l3*cos(ga)),r0=abs(o.l1-LL)+.02,r1=(o.l1+LL)*.999;/* si no llega, el hombro baja con ella */const x=r-r1*.968,fal=x>0?min(.075,x*x/(x+.028)):0;if(fal>0){P0=su(P0,es(Dd,fal/r));Dd=re(T3,P0);r=la(Dd)}const rm=cl(r,r0,r1);u=es(Dd,1/r);E=su(P0,es(gira(u,nn,acos(cl((o.l1**2+rm*rm-LL*LL)/(2*o.l1*rm),-1,1))),o.l1));T=su(P0,es(u,rm));C=su(E,es(gira(un(re(T,E)),nn,-asin(cl(o.l3*sin(ga)/LL,-1,1))),o.l2));falta[p]=r-rm}
   else{const rm=cl(r,o.r0,o.r1),[kx,ky,A]=busca(o.F,rm);u=es(Dd,1/r);const bx=gira(u,nn,-A),by=cr(nn,bx);E=su(P0,es(bx,o.l1));C=su(P0,su(es(bx,kx),es(by,ky)));T=su(P0,es(u,rm));falta[p]=r-rm}
   J[a]=P0;J[e]=E;J[w]=C;J[q]=T;J[hh]=su(K,re(T,T3));R[a]=mm(marco(re(E,P0),nn),o.m[0]);R[e]=mm(marco(re(C,E),nn),o.m[1]);R[w]=mm(marco(re(T,C),nn),o.m[2]);R[q]=Rq;R[hh]=Rh;o.fin=re(J[hh],mv(Rh,o.hc))}
  const inf=v('infla');for(let i=0;i<nh;i++){let A=R[i];if(H[i]==='lumbar'||H[i]==='torax1'){const x=1+.035*inf,y=1+.012*inf;A=[A[0]*x,A[1]*y,A[2],A[3]*x,A[4]*y,A[5],A[6]*x,A[7]*y,A[8]]}const t=mv(A,JP[i]),k=i*12;for(let f=0;f<3;f++){Mz[k+f*4]=A[f*3];Mz[k+f*4+1]=A[f*3+1];Mz[k+f*4+2]=A[f*3+2];Mz[k+f*4+3]=J[i][f]-t[f]}}};

 // ================= lo que decide: dónde pisa cada casco y qué hace el cuerpo =================
 // los gestos, como números que se suman a lo que haya debajo
 const cam=I.par.campos,W=cam.length,ge={};for(const[k,a]of Object.entries(I.a)){const Q=D.clips[k]?.par;if(!Q)continue;const n=a.n,g=ge[k]={n,fps:a.fps,bu:a.bucle,sale:a.sale,c:new Float32Array(n*NC),p:{},casa:null};for(let f=0;f<n;f++)for(let i=0;i<35;i++)g.c[f*NC+IC[cam[i]]]=Q[f*W+i];
  /* la pata de atrás que descansa la lleva quien vigila el peso, no el gesto */const TDm=35+3*9+3,des=Q[TDm]>30;g.desc=new Float32Array(n);PATAS.forEach((p,j)=>{const o=35+j*9,q=g.p[p]=new Float32Array(n*9);let mue=0;for(let f=0;f<n;f++)for(let i=0;i<9;i++){let v=Q[f*W+o+i]-(i<3||i===4?Q[o+i]:0);if(p==='TD'&&des&&i===3){g.desc[f]=k==='asusta'?0:cl(v/34);v=k==='asusta'?max(0,v-34*(1-ss(0,3,f))):0}q[f*9+i]=v;if(i===1||i===8)mue=max(mue,abs(v))}q.vive=mue>.012});
  /* en los que se repiten, los cascos cambian de sitio andando: es una casa nueva, no un gesto */if(a.bucle){g.casa={};const B={DI:[-.03,0],DD:[-.03,.05],TI:[-.05,0],TD:[-.05,.10]};PATAS.forEach((p,j)=>{const o=35+j*9;g.casa[p]=[Q[o]-B[p][0],des&&p==='TD'?0:Q[o+2]-B[p][1]];g.p[p].vive=false})}}
 // de pie, dónde le gusta tener cada casco [hacia fuera, adelante]
 const DE_PIE={DI:[-.025,.0],DD:[-.025,.05],TI:[-.05,-.02],TD:[-.05,.08]};
 const E={ya:false,x:0,z:0,g:0,v:0,w:0,al:0,la:0,t:0,fase:0,ai:NA.map(()=>0),am:0,manda:'anda',mano:1,ru:[0,0,0,0],rq:[0,0,0,0],fat:0,sus:0},pi={};for(const p of PATAS)pi[p]={u:.3,aire:false,x:0,z:0,y:0,g:0,x0:0,z0:0,y0:0,g0:0,tx:0,tz:0,tg:0,d:.6,suel:0,T:.4,alt:.05,ofx:0,ofz:0,mb:0};
 const sal=new Float32Array(NC),ant=new Float32Array(NC),pre=new Float32Array(NC),off=new Float32Array(NC),vel=new Float32Array(NC),cue=new Float32Array(NC);let ome=8,clip=null,gt=0,sinAnt=true,pisan=[];
 /** la postura nueva empieza donde estaba la vieja, con la velocidad que llevaba, y se va apagando */
 const enlaza=T=>{ome=5.2/max(.08,T);for(let i=0;i<NC;i++){off[i]=ant[i];vel[i]=0}pend=true};let pend=false;
 // ---- la vida de un caballo parado ----
 const q={lado:1,s:0,sq:1,ts:0,dk:0,dq:1,td:3,oj:0,tm:4,mi:0,mq:0,mt:0,my:0,mp:0,co:0,tc:2,cl:0,es:0,te:9,ez:0,tr:12,pt:18,ma:0,an:.5,anq:.5,ca:0,ne:0,nq:0,tn:3,jit:{}};for(const p of PATAS)q.jit[p]=[0,0];
 const mundoDe=(p,x,z)=>{const P=PUN[p],s=L[p].s,a=P[0]+x*s,d=P[2]+z,S=sin(E.g),K=cos(E.g);return[E.x+a*K+d*S,E.z-a*S+d*K]};
 const suelta=(p,T,h)=>{const c=pi[p];c.suel=1e-3;c.T=T;c.alt=h;c.x0=c.x;c.z0=c.z;c.y0=c.y||0;c.g0=c.g;c.y=0;c.enl=true},pisa=(p,f)=>{const c=pi[p];c.enl=true;pisan.push({p,x:c.x,z:c.z,y:alt(c.x,c.z),f})};
 const olvida=()=>{E.ya=false};
 const paso=(dt,o,{clip:cn='quieta',t=null,x,z,g,funde,ansia=0,mira=false}={})=>{pisan=api.pisan=[];if(dt<=0)dt=1e-4;const P=o.position;
  const salto=!E.ya||hypot(x-E.x,z-E.z)>1.4&&!ge[clip]?.sale;const an=AI[cn]?cn:null;
  // el gesto que acaba en otro sitio: el cuerpo ya se ha movido; se le quita al número y los cascos se quedan donde están
  if(!salto&&clip&&ge[clip]?.sale&&cn!==clip&&gt>.75*ge[clip].n/ge[clip].fps){const s=ge[clip].sale,dz=(x-E.x)*sin(g)+(z-E.z)*cos(g);if(abs(dz-s[1])<.12){ant[IC.z]-=s[1];E.x=x;E.z=z}}
  if(salto){Object.assign(E,{ya:true,x,z,g,v:0,w:0,al:0,la:0,am:0});clip=null;sinAnt=true;for(const p of PATAS){const c=pi[p];c.aire=false;c.suel=0;[c.x,c.z]=mundoDe(p,...DE_PIE[p]);c.g=g+(L[p].t?-4:-1)*RA*L[p].s;c.y=0;c.an_=c.of_=c.vf_=null}off.fill(0);vel.fill(0)}
  const vx=(x-E.x)/dt,vz=(z-E.z)/dt,S=sin(g),K=cos(g),wn=cl(ang(g-E.g)/dt,-5,5),k8=1-exp(-dt*14),av=vx*S+vz*K,lv=vx*K-vz*S,a0=E.v;E.x=x;E.z=z;E.g=g;E.v+=(av-E.v)*k8;E.la+=(lv-E.la)*k8;E.w+=(wn-E.w)*k8;E.al+=((E.v-a0)/dt-E.al)*(1-exp(-dt*7));E.t+=dt;const v=max(0,abs(E.v)),mu=hypot(E.v,E.la,E.w*.55);
  E.fat=cl(E.fat+dt*(v>6?.05:v>2.4?.018:v>.3?-.012:-.035));
  // ---- cambia el movimiento que se le pide ----
  if(cn!==clip){const G=ge[clip],N=ge[cn];/* un gesto a medias: los cascos que estaban en el aire bajan por su cuenta */if(G&&!an_(clip))for(const p of PATAS){const c=pi[p];if(G.p[p].vive&&c.wx!==undefined&&(hypot(c.gx||0,c.gy||0,c.gz||0)>.02||c.ga>.01)){c.x=c.wx;c.z=c.wz;const y=c.wy-alt(c.x,c.z);if(y>.012){c.y=y;suelta(p,.26+.4*min(.4,y),.02);c.sitio=mundoDe(p,...DE_PIE[p])}else c.y=0;c.gx=c.gy=c.gz=c.ga=0}c.enl=true}
   if(!sinAnt&&!(AI[cn]&&AI[clip]))enlaza(funde??(AI[cn]?.55:N?.sale||!N?.bu?(FU[cn]??.45):max(FU[cn]??.6,FU[clip]?FU[clip]*.8:0)));clip=cn;gt=0}
  gt=t??gt+dt;
  // ---- los aires: cuánto manda cada uno. Cambian los tiempos de las patas, no la postura ----
  if(an&&an!==E.manda){const de_=E.manda;E.manda=an;if(an==='galopa'&&de_!=='corre')E.mano=E.w>.12?-1:E.w<-.12?1:E.mano;
   if(E.am>.3){/* la vuelta empieza donde menos tenga que correr cada pata */let me=9,mf=E.fase;for(let i=0;i<48;i++){const f=i/48;let e=0;for(const p of PATAS){const d=vuelta(f-des_(an,p)-pi[p].u+.5)-.5;e+=d*d}if(e<me){me=e;mf=f}}E.fase=mf;for(let i=0;i<NC;i++){off[i]=ant[i];vel[i]=0}ome=9;pend=true}}
  // en el galope, si la curva dura, cambia de mano
  if((an==='galopa'||an==='corre')&&abs(E.w)>.35&&(E.w>0?-1:1)!==E.mano){E.cm=(E.cm||0)+dt;if(E.cm>.45){E.mano=-E.mano;E.cm=0}}else E.cm=0;
  NA.forEach((n,i)=>{const q_=n===E.manda?1:0;E.ai[i]+=(q_-E.ai[i])*(1-exp(-dt*(E.am<.2?30:6.5)))});const mez=f=>{let s=0,w=0;NA.forEach((n,i)=>{if(E.ai[i]>.004){s+=E.ai[i]*f(AI[n]);w+=E.ai[i]}});return s/w};
  const anda=mu>.05;E.am+=((anda?ss(.03,.75,mu):0)-E.am)*(1-exp(-dt*(anda?7:5)));
  const ve=max(v,abs(E.la),abs(E.w)*.55),lento=1-ss(.5,1.2,ve),dd=min(.74,mez(a=>a.dd)+.10*lento),dt_=min(.75,mez(a=>a.dt)+.10*lento);let fr=mez(a=>a.f*(max(ve,.25)/a.v)**a.e);fr=max(fr,ve*mez(a=>a.dd)/(2*mez(a=>a.am)));if(ve<.5)fr=max(fr,.62);
  // ---- la vuelta y las patas ----
  const f0=E.fase;if(anda)E.fase=vuelta(E.fase+fr*dt);if(E.fase<f0)for(let i=0;i<4;i++)E.rq[i]=az()*2-1;for(let i=0;i<4;i++)E.ru[i]+=(E.rq[i]-E.ru[i])*(1-exp(-dt*3));
  if(anda&&!E.iba){/* arranca: levanta primero la que más atrás se quedó, y las demás hacen sitio */let m=-9,mp='TI';for(const p of['TI','TD','DI','DD']){const c=pi[p],[hx,hz]=mundoDe(p,0,0),r=((hx-c.x)*vx+(hz-c.z)*vz)/(hypot(vx,vz)||1)+(p[0]==='T'?.03:0);if(!c.suel&&r>m){m=r;mp=p}}const d=(L[mp].t?dt_:dd)-.03;E.fase=vuelta(d+des_(E.manda,mp));for(const p of PATAS){const c=pi[p],u=vuelta(E.fase-des_(E.manda,p)),D_=L[p].t?dt_:dd;if(!c.aire)c.u=u<D_-.02?u:.02}}E.iba=anda;
  const pose=T=>{const vv=E.v+cl(E.al,-4,3)*T*.5,v_=E.v>0?max(0,vv):min(0,vv),w=E.w*(anda?1:0),a=g+w*T*.5;return[x+(sin(a)*v_+cos(a)*E.la)*T,z+(cos(a)*v_-sin(a)*E.la)*T,g+w*T]};
  const Gc=ge[clip],casa=Gc?.casa,ang_=mez(a=>a.x[0]),anT=mez(a=>a.x[1]);let enAire=0;for(const p of PATAS)if(pi[p].aire||pi[p].suel)enAire++;
  for(const p of PATAS){const c=pi[p],o_=L[p],D_=o_.t?dt_:dd,s=o_.s;c.d=D_;
   if(c.suel){/* un paso suelto, para colocarse o espantar una mosca */c.suel+=dt/c.T;const w=min(1,c.suel),e=w*w*(3-2*w);const[hx,hz]=c.sitio||[c.x0,c.z0];c.x=lp(c.x0,hx,e);c.z=lp(c.z0,hz,e);c.g=c.g0+ang(g+(o_.t?-4:-1)*RA*s-c.g0)*e;c.y=c.y0*(1-e)+c.alt*sin(PI*min(1,w*1.02))**1.2;c.sm=w;if(w>=1){c.suel=0;c.y=0;c.sitio=null;pisa(p,c.fu||.25);c.fu=0;c.u=.05}if(!anda||c.suel)continue}
   if(anda||c.aire){const obj=vuelta(E.fase-des_(E.manda,p)),err=vuelta(obj-c.u+.5)-.5,r=anda?cl(1+3.2*err,.55,1.8):1.15;c.u+=max(fr,.8*!anda)*r*dt;
    if(!c.aire&&c.u>=D_){if(anda){c.aire=c.enl=true;c.x0=c.x;c.z0=c.z;c.g0=c.g;c.jx=(az()-.5)*.025;c.jz=(az()-.5)*.03;c.u=max(c.u,D_)}else c.u=D_-.01}
    // si el cuerpo se le va demasiado, la suelta ya
    if(!c.aire&&anda&&c.u>.12){const[hx,hz]=mundoDe(p,0,0),l=hypot(hx-c.x,hz-c.z);if(l>mez(a=>a.am)*1.22+.03||falta[p]>.004){c.aire=c.enl=true;c.x0=c.x;c.z0=c.z;c.g0=c.g;c.jx=c.jz=0;c.u=D_}}
    if(c.aire){const w=cl((c.u-D_)/(1-D_)),q_=(1-w)*(1-D_)/fr;if(w<.88||!c.ob){const T=q_+D_/fr*.5,[px,pz,pg]=pose(anda?T:q_),mu_=E.am,X=PUN[p][0]+s*(lp(DE_PIE[p][0],o_.t?anT:ang_,mu_)+c.jx),Z=PUN[p][2]+lp(DE_PIE[p][1],o_.t?.05:-.065,mu_)+c.jz,S_=sin(pg),K_=cos(pg),tx=px+X*K_+Z*S_,tz=pz-X*S_+Z*K_,k=c.ob?1-exp(-dt*22):1;if(!c.ob){c.tx=tx;c.tz=tz;c.tg=pg}c.tx+=(tx-c.tx)*k;c.tz+=(tz-c.tz)*k;c.tg+=ang(pg-c.tg)*k;c.ob=true}
     const e=w*w*w*(w*(6*w-15)+10)*.45+w*w*(3-2*w)*.55;c.x=lp(c.x0,c.tx,e);c.z=lp(c.z0,c.tz,e);c.g=c.g0+ang(c.tg+(o_.t?-7:-3)*RA*s-c.g0)*e;const al=mez(a=>a.al[o_.t?1:0])*(1+.14*E.ru[o_.t?1:2])*lp(.5,1,ss(.15,1,ve/mez(a=>a.v)));c.y=al*de(o_.t?T_.yt:T_.yd,.5+w*.4999);
     if(c.u>=1){c.u-=1;if(!anda)c.u=.05;c.aire=false;c.ob=false;c.x=c.tx;c.z=c.tz;c.y=0;pisa(p,cl(.3+v*.09,.25,1.1))}}}
   else if(!enAire){/* parado: si el casco se ha quedado lejos de su sitio, da un paso y se coloca */const ca=casa?casa[p]:[0,0],de2=q.dq&&p===(q.lado>0?'TD':'TI')?[-.01,.09]:[0,0],j=q.jit[p],s_=mundoDe(p,DE_PIE[p][0]+ca[0]+de2[0]+j[0],(p[1]==='I'?0:1)*0+DE_PIE[p][1]+ca[1]+de2[1]+j[1]),l=hypot(s_[0]-c.x,s_[1]-c.z);c.lej=(c.lej||0)+dt;const lib=!Gc||casa;if(lib&&l>(casa&&clip!=='quieta'?.07:.10)&&c.lej>.12){c.sitio=s_;suelta(p,lp(.34,.52,cl(l/.35)),.03+.13*min(.35,l));enAire++}else if(l<.1)c.lej=0}}
  // ---- el cuerpo ----
  cue.fill(0);const A=E.am;
  if(A>.002){NA.forEach((n,i)=>{const w=E.ai[i];if(w<.004)return;const c=AI[n].c(E.fase);if(E.mano<0&&(n==='galopa'||n==='corre'))for(const k of['gui','rueda','cy0','cy1','cy2'])if(c[k])c[k]=-c[k];const kk=n==='anda'||n==='solemne'?lp(.55,1,ss(.3,1.3,v)):1;for(const k in c)cue[IC[k]]+=w*c[k]*(k==='y'||k[0]==='c'&&k[1]==='o'?1:kk)});let sw=0;for(const w of E.ai)sw+=w>=.004?w:0;for(let i=0;i<NC;i++)cue[i]*=A/sw;const r=E.ru;cue[IC.C0]+=A*2.2*r[0];cue[IC.C1]+=A*1.3*r[0];cue[IC.cabx]-=A*2*r[0];cue[IC.S1]+=A*2*r[3];cue[IC.S0]+=A*1.5*r[3];cue[IC.caby]+=A*1.6*r[3]}
  // al arrancar se estira y empuja de atrás; al frenar se sienta y sube la cara
  {const a=cl(E.al,-6,4),f=max(0,-a),e=max(0,a),k=ss(0,.6,v);cue[IC.cab]+=-e*1.0-f*.75*k;cue[IC.mete]+=f*2.4*k+e*.8;cue[IC.y]-=(f*.011+e*.006)*k;cue[IC.C0]+=e*2.3-f*2.6*k;cue[IC.C1]+=e*1.4-f*1.8*k;cue[IC.cabx]+=-e*1.6+f*2.8*k;cue[IC.z]+=e*.010-f*.008*k}
  // en la curva se dobla entero, y la cara va antes que el cuerpo
  {const wv=E.w,dw=cl((wn-E.w0||0)*0+(E.w-(E.wl??E.w))*1,-1,1);E.wl=(E.wl??E.w)+(E.w-(E.wl??E.w))*(1-exp(-dt*4));const th=cl(wv/max(v,.95)*1.05+dw*.5,-.62,.62)/RA;cue[IC.gui]-=th*.20;cue[IC.T0]+=th*.13;cue[IC.T1]+=th*.13;cue[IC.T2]+=th*.10;cue[IC.S0]+=th*.20;cue[IC.S1]+=th*.20;cue[IC.S2]+=th*.14;cue[IC.caby]+=th*.12;cue[IC.cy0]-=th*.35;cue[IC.cy1]-=th*.3}
  // ---- parado: nunca dos veces igual ----
  const Q=Gc&&!an?(CARGA[clip]??0):(1-A);if(Q>0||q.dk>0)vive(dt,Q,ansia,mira,anda,enAire);
  if(!an||A<.98){const b=1-A;let c=null;if(Gc&&!an){const f=Gc.bu?gt*Gc.fps%Gc.n:min(Gc.n-1,gt*Gc.fps),i=floor(f),j=Gc.bu?(i+1)%Gc.n:min(Gc.n-1,i+1),u=f-i;if(clip==='quieta')c=null;else{c=1;const w=1;for(let n=0;n<NC;n++)cue[n]=cue[n]*(A>.02?A:0)+w*lp(Gc.c[i*NC+n],Gc.c[j*NC+n],u);q.gd=lp(Gc.desc[i],Gc.desc[j],u);for(const p of PATAS){const G=Gc.p[p],ci=pi[p];if(!G.vive){ci.gx=ci.gy=ci.gz=0;ci.gm=ci.gi=ci.gc=ci.gd=ci.ge=ci.ga=0;continue}const z=n=>lp(G[i*9+n],G[j*9+n],u);ci.gx=z(0);ci.gy=max(0,z(1));ci.gz=z(2);ci.gm=z(3);ci.gi=z(4);ci.gc=z(5);ci.gd=z(6);ci.ge=z(7);ci.ga=z(8)}}}
   if(!c){/* de pie, a su aire */q.gd=1;const y=q;const B={y:-.014,cuello:2};cue[IC.y]+=b*-.012;cue[IC.C0]+=b*(3-9*(y.an-.5)*2*.55);cue[IC.C1]+=b*(2-5*(y.an-.5)*2*.55);cue[IC.cabx]+=b*(-3+7*(y.an-.5));cue[IC.co0]+=b*8;cue[IC.co1]+=b*14;cue[IC.co2]+=b*16;cue[IC.oreL]+=b*(-8+16*y.an);cue[IC.oreR]+=b*(-8+16*y.an);cue[IC.oyL]+=b*(12-16*y.an);cue[IC.oyR]+=b*(12-16*y.an)}
   if(!c||c)for(const p of PATAS)if(!c){const ci=pi[p];ci.gx=ci.gy=ci.gz=ci.gm=ci.gi=ci.gc=ci.gd=ci.ge=ci.ga=0}}else for(const p of PATAS){const ci=pi[p];ci.gx=ci.gy=ci.gz=ci.gm=ci.gi=ci.gc=ci.gd=ci.ge=ci.ga=0}
  sumaVida(Q,dt,anda);
  // ---- enlazar sin corte ----
  if(pend){for(let i=0;i<NC;i++){off[i]-=cue[i];vel[i]=sinAnt?0:cl(pre[i],-400,400)}pend=false}
  for(let i=0;i<NC;i++){const a=off[i],b=vel[i]+ome*a,e=exp(-ome*dt);if(a||vel[i]){off[i]=(a+b*dt)*e;vel[i]=(vel[i]-ome*b*dt)*e;if(abs(off[i])<1e-6&&abs(vel[i])<1e-6)off[i]=vel[i]=0}sal[i]=cue[i]+off[i];pre[i]=sinAnt?0:(sal[i]-ant[i])/dt;ant[i]=sal[i]}
  sinAnt=false;
  // ---- cada casco, contado desde él (con la cuesta) ----
  const rx=o.rotation.x,rz=o.rotation.z,Ri=mm(Rx(rx/RA),Rz(rz/RA)),PT={};const alt0=P.y;
  for(const p of PATAS){const c=pi[p],s=L[p].s,o_=L[p],gx=c.gx||0,gz=c.gz||0,wx=c.x+gx*s*K+gz*S,wz=c.z-gx*s*S+gz*K;let wy=alt(wx,wz);if(c.aire||c.suel){const w=c.suel?c.sm||0:cl((c.u-c.d)/(1-c.d)),tx=c.suel?(c.sitio?.[0]??c.x):c.tx,tz=c.suel?(c.sitio?.[1]??c.z):c.tz;wy=max(wy,lp(alt(c.x0,c.z0),alt(tx,tz),w))}wy+=(c.y||0)+(c.gy||0);
   const dx=wx-x,dz=wz-z,l=mt(Ri,[dx*K-dz*S,wy-alt0,dx*S+dz*K]);let m=0,ce=0,dob=1,esc=0;
   if(c.suel){const w=c.sm||0,h=c.alt/.09;m=44*sin(PI*w)**1.1*(1-w*.5)*min(1.3,h+.25);ce=12*sin(PI*w)*min(1,h);dob=o_.t?0:44*sin(PI*w)*min(1.5,h+.15);esc=o_.t?0:-7*sin(PI*w)*h}
   else if(c.aire||A>.01){const u=c.aire?.5+.5*cl((c.u-c.d)/(1-c.d)):.5*cl(c.u/c.d)*.9999,k=c.aire?1:A,i=o_.t?1:0,pm=mez(a=>a.pm[i]),kl=lp(.6,1,ss(.2,1,ve/mez(a=>a.v)));m=k*(de(T_.m0,u)*(c.aire?1:1)+de(T_.mp,u)*(pm-0)*kl);ce=k*(de(T_.c0,u)+de(T_.cp,u)*mez(a=>a.ce[i])*kl);dob=1+k*(de(T_.d0,u)-1+de(T_.dp,u)*mez(a=>a.do)*kl);if(!o_.t)esc=-17*k*kl*de(T_.es,u)}
   /* el casco no se levanta solo si no anda */const r=p===(q.lado>0?'TD':'TI')&&!c.aire&&!c.suel?q.dk*(q.gd??1):0;m=m*(1-r)+33*r;ce*=1-r;c.r=r;
   m+=c.gm||0;ce+=c.gc||0;dob+=c.gd||0;esc+=c.ge||0;/* cada ángulo sigue desde donde iba */{const N=[m,ce,dob,esc],A_=c.an_||N,O=c.of_??=[0,0,0,0],V_=c.vf_??=[0,0,0,0],Z_=c.vp_||[0,0,0,0];if(c.enl&&c.an_){for(let i=0;i<4;i++){O[i]=A_[i]-N[i];V_[i]=cl(Z_[i],-500,500)}}c.enl=false;const om=c.aire?20:15,e=exp(-om*dt);for(let i=0;i<4;i++){const b=V_[i]+om*O[i];O[i]=(O[i]+b*dt)*e;V_[i]=(V_[i]-om*b*dt)*e;N[i]+=O[i]}c.vp_=c.an_?N.map((n,i)=>(n-A_[i])/dt):[0,0,0,0];c.an_=N;[m,ce,dob,esc]=N}PT[p]={l,gi:cl(ang(c.g-g),-.9,.9)+(c.gi||0)*s*RA,m,cede:ce,dob,esc,aire:c.ga||0,a:[gx*s,c.gy||0,gz]}}
  resuelve(sal,PT);for(const p of PATAS){const f=mv(Ri,L[p].fin),c=pi[p];c.wx=x+f[0]*K+f[2]*S;c.wy=alt0+f[1];c.wz=z-f[0]*S+f[2]*K}api.PT=PT};
 const an_=n=>!!AI[n],des_=(a,p)=>AI[a].of[E.mano<0&&(a==='galopa'||a==='corre')?p[0]+(p[1]==='I'?'D':'I'):p];
 // cambia el peso de lado, descansa una pata, mira a lo lejos, espanta moscas, tiembla la piel, se recoloca
 const vive=(dt,Q,ansia,mira,anda,enAire)=>{const y=q,k=(a,b,r)=>a+(b-a)*(1-exp(-dt*r)),rr=(a,b)=>a+(b-a)*az();
  y.anq=cl(.5+ansia*.6+(mira?.12:-.10)+y.ez);y.ez=k(y.ez,0,.25);y.an=k(y.an,y.anq,1.6);
  // el peso: pasa a la otra pata de atrás de cuando en cuando
  if(anda||ansia>.5){y.dq=0;y.td=rr(2.5,5)}else if(Q>.3&&(y.td-=dt)<0){if(y.dq){y.dq=0;y.td=rr(.7,1.4);y.cam=1}else{if(y.cam){y.lado=-y.lado;y.cam=0}y.dq=1;y.td=rr(9,19)}}
  const re_=y.lado>0?'TD':'TI',c=pi[re_],pu_=y.dq&&!anda&&!c.aire&&!c.suel&&enAire===0;y.dk=k(y.dk,pu_?1:0,pu_?2.6:9);if(y.dk<.002)y.dk=0;y.sq=y.dq?y.lado:0;y.vs=(y.vs||0)+((y.sq-y.s)*9-(y.vs||0)*5.4)*dt;y.s+=y.vs*dt;
  if(Q>.25&&!anda){// mira algo a lo lejos: sube la cara, orejas adelante, y se queda
   if(y.mt>0){y.mt-=dt;if(y.mt<=0){y.mq=0;y.mpq=0;y.tm=rr(5,13)}}else if(!mira&&(y.tm-=dt)<0){y.mt=rr(1.8,4.2);y.mq=rr(12,38)*(az()<.5?-1:1);y.mpq=1;y.ez=.32}
   if((y.tc-=dt)<0){y.tc=rr(2.5,8);y.cl=0;y.cf=rr(.6,1)*(az()<.5?-1:1);y.cT=rr(.8,1.3)}if((y.te-=dt)<0){y.te=rr(9,24);y.es=.42}
   if((y.pt-=dt)<0&&!enAire){/* una mosca: patea el suelo */y.pt=rr(22,50);const p=az()<.6?(y.lado>0?'TI':'TD'):(az()<.5?'DI':'DD');if(!(y.dq&&p===re_)&&!(y.dq&&p[0]==='T')){suelta(p,.36,.13);pi[p].sitio=[pi[p].x,pi[p].z];pi[p].fu=.6}}
   if((y.tr-=dt)<0){y.tr=rr(14,32);const p=PATAS[floor(az()*4)];y.jit[p]=[(az()-.5)*.05,(az()-.5)*.26]}if((y.tn-=dt)<0){y.tn=rr(2,5);y.nq=az()*2-1}if((y.rl=(y.rl??9)-dt)<0){y.rl=rr(11,26);y.ma=1.5}}else{y.mq=0;y.mpq=0;y.mt=0}
  y.my=k(y.my,y.mq||0,2.6);y.mp=k(y.mp,y.mpq||0,2.6);y.ne=k(y.ne,y.nq,.9);y.es=max(0,y.es-dt);y.ma=max(0,y.ma-dt)};
 const sumaVida=(Q,dt,anda)=>{const y=q,t=E.t,s=y.s*(1-E.am),a=(n,x)=>cue[IC[n]]+=x;
  // respira: hondo y seguido si viene de correr
  E.re=(E.re||0)+dt*(1.35+5.2*E.fat);const re_=sin(E.re),pr=(.55+1.6*E.fat)*(1-E.am*.7);a('infla',re_*pr*(Q>.3?1:.4));a('y',re_*.0016*pr);a('C0',-re_*.35*pr);
  const dk=y.dk*(y.gd??1);a('x',Q*.026*s);a('cad',Q*-(3.4*dk*y.lado+.8*s));a('rueda',Q*.8*s);a('y',-.006*dk*Q);a('T1',Q*-.9*s);
  if(Q<=0)return;const n=y.ne,m=y.mp;a('S0',Q*(y.my*.30+1.6*n));a('S1',Q*(y.my*.34+1.6*n));a('S2',Q*(y.my*.2+n));a('caby',Q*(y.my*.18+1.2*n));a('C0',Q*(-7*m+1.3*sin(t*.31)));a('C1',Q*(-4*m+.9*sin(t*.43+1)));a('cabx',Q*(4*m-1.2*sin(t*.37)));a('cabr',Q*(1.2*sin(t*.23)+1.4*n*(1-m)));a('oreL',Q*8*m);a('oreR',Q*8*m);a('oyL',Q*-9*m);a('oyR',Q*-9*m);
  if(y.cf){y.cl+=dt/y.cT;if(y.cl>=1)y.cf=0;else{const w=d=>{const x=cl(y.cl*1.25-d);return sin(2*PI*x*1.25)*sin(PI*x)};a('cy0',Q*20*y.cf*w(0));a('cy1',Q*30*y.cf*w(.08));a('cy2',Q*34*y.cf*w(.16));a('co0',-Q*8*sin(PI*y.cl))}}
  if(y.es>0){const e=sin(PI*(1-y.es/.42));a('T2',Q*.8*e*sin(t*70));a('infla',Q*.5*e*sin(t*82))}
  if(y.ma>0)a('boca',Q*3.2*abs(sin((1.5-y.ma)*PI*1.7))*ss(0,.2,y.ma))};
 const api={paso,resuelve,olvida,pisan,E,pi,q,falta,L,PUN,JP,AI,IC,NC,sal,/** le has dado un empujón o te has echado encima: cambia el peso y da un paso */empuja(k=1){q.dq=0;q.td=1.5;for(const p of PATAS)q.jit[p]=[(az()-.5)*.04,.12*k*(az()-.3)]},alerta(k=.5){q.ez=max(q.ez,k)},/** segundos hasta que descanse la pata */descansa(){q.td=0;q.cam=0;q.dq=0}};
 return api}
