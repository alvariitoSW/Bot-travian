// El cuerpo del cocodrilo, movido en vivo. No reproduce posturas: el pecho va donde se le manda y lo demás lo sigue como en un animal que se arrastra.
//   · La grupa y la cola pasan por donde pasó el pecho (el agua y la arena no las dejan ir de lado) y las mueve el músculo, con retraso y con peso: por eso serpentea, coletea y se dobla al girar.
//   · Cada pata decide dónde pisa, contando desde su cadera o su hombro, y de ahí no se mueve hasta el paso siguiente. Donde no hace pie, se pliega contra el costado.
//   · La cabeza va por delante en la curva y se queda quieta aunque el cuerpo se balancee.
//   · Los gestos (morder, sacudir, soltar…) son números que se suman a lo que el cuerpo esté haciendo.
// Tiempos y apoyos: Hutchinson y otros, 2019 (doi.org/10.1038/s41598-019-55768-6), 15 especies, hasta 4,35 m/s; los grandes, menos exagerados. Nadar: Fish y otros, 2021 (doi.org/10.1093/icb/icab021), la onda crece hacia la punta de la cola.
//   const C=reptil(D,Mz,{alt}) · C.paso(dt,o,{clip,t,x,z,g,funde,flota,baja})   flota = a qué altura lo sostiene el agua · baja = metros que se agacha donde hace pie · C.pisan = patas que han pisado en este cuadro
const {sin,cos,min,max,abs,hypot,exp,sqrt,PI,atan2,asin}=Math,RA=PI/180,cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,ang=a=>atan2(sin(a),cos(a)),vu=x=>x-Math.floor(x);
const mm=(A,B)=>{const C=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)C[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return C},mv=(A,v)=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]],tr=A=>[A[0],A[3],A[6],A[1],A[4],A[7],A[2],A[5],A[8]];
const Rx=a=>{const s=sin(a),c=cos(a);return[1,0,0,0,c,-s,0,s,c]},Ry=a=>{const s=sin(a),c=cos(a);return[c,0,s,0,1,0,-s,0,c]},Rz=a=>{const s=sin(a),c=cos(a);return[c,-s,0,s,c,0,0,0,1]};
const su=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],re=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],es=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],pu=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>es(a,1/(hypot(...a)||1)),mez=(A,B,k)=>A.map((v,i)=>v+(B[i]-v)*k);
const marco=(u,n)=>{u=un(u);n=un(re(n,es(u,pu(n,u))));const w=cr(u,n);return[u[0],n[0],w[0],u[1],n[1],w[1],u[2],n[2],w[2]]},orto=A=>{const a=un([A[0],A[3],A[6]]),b0=[A[1],A[4],A[7]],b=un(re(b0,es(a,pu(a,b0)))),c=cr(a,b);return[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]]};
/** de punto a punto, suave: (t, [t0,v0], [t1,v1]…) */
const pc=(t,...p)=>{let r=p[0][1];for(let i=1;i<p.length;i++)if(t>=p[i-1][0])r=lp(p[i-1][1],p[i][1],ss(p[i-1][0],p[i][0],t));return r};
export const PRE=6.8;   // grados de boca, cerrada sobre una pantorrilla
// y altura · z empuje · cab cabeceo · rueda balanceo · caby cabx cabr cara · cu0 cu1 tor lo que se tuercen cuello y pecho · ar cuello arriba (−) o abajo (+) · lom lomo de lado · boca · c0..c5 cola · abre patas · infla
const CU='y z cab rueda caby cabx cabr cu0 cu1 tor ar lom boca c0 c1 c2 c3 c4 c5 abre infla yp'.split(' '),NC=CU.length,IC=Object.fromEntries(CU.map((n,i)=>[n,i]));
const cola=(k,...a)=>Object.fromEntries(a.map((v,i)=>['c'+i,v*k]));
/** los gestos: t en segundos → números. En grados, salvo y, z (metros) */
const GE={
 quieta:t=>({y:-.07,boca:4+1.5*sin(t*.9),caby:3*sin(t*.5)+2*sin(t*.83),cabx:1.2*sin(t*.7)}),
 echado:t=>({y:-.19,yp:-.02,boca:pc(t%8,[0,6],[2.2,28],[5.6,29],[7.6,6],[8,6]),cabx:-3,abre:1}),
 anda:t=>({y:-.02,boca:3,ar:-3}),corre:t=>({y:-.075,yp:-.01,boca:9,ar:-7,cabx:5}),nada:t=>({y:-.07,boca:1,ar:-9,cabx:7}),flota:t=>({y:-.08,boca:1,ar:-9,cabx:8}),
 // se encoge hacia un lado con el cuello en S, y sale disparado de lado: así muerden
 muerde:t=>{const co=pc(t,[0,0],[.20,1],[.30,1],[.44,0]),la=pc(t,[.26,0],[.44,1],[.62,1],[1.4,0]);return{y:pc(t,[0,-.02],[.22,-.13],[.42,-.02],[.60,-.12],[1.6,-.07]),z:pc(t,[0,0],[.24,-.15],[.46,.10],[.8,.04],[1.4,0]),yp:pc(t,[0,0],[.22,-.05],[.42,.05],[.7,0]),tor:7*co-3*la,cu0:16*co-8*la,cu1:13*co-7*la,caby:-22*co+6*la,ar:-2*co+13*la,cabx:-6*co+pc(t,[.24,0],[.42,-17],[.50,-15],[.58,6],[1.3,0]),boca:pc(t,[0,5],[.16,10],[.40,43],[.50,41],[.565,1],[1.5,2]),lom:-6*co+4*la,rueda:4*co-5*la,abre:.4,...cola(pc(t,[0,0],[.22,1],[.46,-.9],[1,0]),-8,-10,-11,-10,-8,-7)}},
 // con la pierna en la boca, de culo hacia lo hondo: la cabeza baja, tirones de lado
 tira:t=>({y:-.11,yp:-.05,ar:5,cabx:3+2*sin(t*7.4),caby:7*sin(t*3.7),cu0:4*sin(t*3.7+.5),cu1:4*sin(t*3.7+.3),cabr:6*sin(t*3.7-.4),boca:PRE+.8*sin(t*8),abre:.35}),
 // recién cerrada: tira hacia sí, afloja un instante y vuelve a apretar, y se recoloca de patas
 prende:t=>({y:pc(t,[0,-.12],[.3,-.09],[.62,-.13],[1.2,-.11]),yp:-.04,z:pc(t,[0,.05],[.26,-.07],[.6,-.01],[.85,-.07],[1.2,-.04]),ar:pc(t,[0,11],[.24,0],[.52,8],[.76,2],[1.15,5]),cabx:2,caby:pc(t,[0,0],[.24,-9],[.54,6],[.80,-5],[1.15,0]),cu0:pc(t,[0,-5],[.26,5],[.6,-3],[1.1,0]),cabr:pc(t,[0,0],[.26,12],[.58,-9],[.9,4],[1.2,0]),tor:pc(t,[0,-3],[.3,5],[.7,-3],[1.1,0]),boca:PRE+pc(t,[0,0],[.46,0],[.53,6],[.60,-1.5],[1.1,0]),abre:.6,infla:1.5*sin(t*5.2),...cola(pc(t,[0,-.8],[.36,.9],[.8,-.5],[1.2,.1]),9,11,12,12,10,9)}),
 // la sacudida sale de las patas y del lomo y llega a la cara la última; la cola va al revés
 zarandea:t=>{const s=pc(t,[0,0],[.16,1],[1.02,1],[1.45,0]),w=2*PI*1.75,/* cada golpe, distinto */de=1+.22*sin(t*5.1+.6),o=f=>sin(w*(t-f))*s*de;return{y:-.12-.03*s+.045*abs(o(.02)),yp:-.05*s,z:-.05*abs(o(.05)),tor:13*o(-.03),cu0:9*o(.01),cu1:9*o(.04),caby:14*o(.07),cabr:21*o(.07),rueda:15*o(.0),lom:-11*o(-.05),ar:6-9*abs(o(.06)),cabx:3-7*s*abs(o(.10)),boca:PRE-3*s,abre:.35+.65*s,...cola(o(-.06),-12,-14,-16,-17,-16,-14)}},
 aguanta:t=>({y:-.125+.010*sin(t*5.2),yp:-.03,infla:1.7*sin(t*5.2),ar:6,cabx:3+1.*sin(t*2.6),caby:2*sin(t*2.1),cabr:3*sin(t*1.7),boca:PRE+1.1*sin(t*5.2+.5),abre:.7}),
 recibe:t=>{const k=pc(t,[0,0],[.07,1],[.30,.62],[.44,.85],[.95,0]),o=sin(2*PI*t*3.4)*k;return{y:-.11-.04*k,z:-.07*k,ar:6-15*k,cabx:3-9*k,caby:-9*k+10*o,cu0:-5*k,cu1:-6*k,cabr:-15*k+8*o,tor:-6*k,rueda:-7*k,boca:PRE+3*k,abre:.7,infla:2*k,...cola(pc(t,[0,0],[.10,1.3],[.36,-1.2],[.66,.8],[1,0]),12,15,16,15,13,12)}},
 // suelta: la boca primero, el cuello atrás y de lado, sacude la cara por el dolor
 abre:t=>{const k=pc(t,[0,0],[.12,1],[.5,.75],[1,.25],[1.5,0]),o=sin(2*PI*(t-.18)*3.1)*pc(t,[0,0],[.24,1],[.9,.5],[1.4,0]);return{y:-.10+.04*k,yp:-.05*k,z:-.10*k,ar:5-24*k,cabx:2-9*k,caby:-17*k+11*o,cu0:-9*k+3*o,cu1:-10*k+4*o,tor:-8*k+2*o,cabr:-22*k+15*o,rueda:-8*k,lom:6*k,boca:pc(t,[0,PRE],[.10,41],[.55,33],[.8,7],[1,24],[1.5,6]),abre:.5,...cola(k,14,16,16,15,13,12)}},
 gira:t=>({boca:1.5,...cola(1,...[0,1,2,3,4,5].map(i=>(7+2*i)*sin(4.19*t-.7*i)))}),
 herida:t=>{const k=pc(t,[0,0],[.1,1],[.5,.2],[1,0]);return{y:-.07-.03*k,z:-.10*k,boca:5+24*k,caby:16*k,cu0:7*k,cu1:7*k,ar:-9*k,rueda:5*k,...cola(-k,12,13,13,12,10,9)}},
 cae:t=>{const k=ss(.6,1.4,t);return{y:pc(t,[0,-.07],[.35,.0],[.9,-.11],[1.35,-.20],[1.5,-.185],[1.65,-.20],[3,-.20]),yp:-.02*k,boca:pc(t,[0,5],[.3,34],[1.3,22],[1.5,8],[1.9,16],[3,11]),ar:pc(t,[0,0],[.3,-15],[1.4,7],[3,6]),caby:pc(t,[0,0],[.4,12],[1.4,-8],[3,-9]),cabr:pc(t,[0,0],[1,4],[1.6,9],[3,10]),abre:k,rueda:pc(t,[0,0],[.5,-5],[1.4,3],[3,3]),...cola(pc(t,[0,0],[.4,1],[.9,-1],[1.5,.6],[3,.7]),7,9,9,8,7,7)}}
};GE.embosca=GE.muerde;
const FU={muerde:.10,prende:.07,zarandea:.12,recibe:.08,abre:.12,herida:.08,tira:.3,aguanta:.35,nada:.6,flota:.9,corre:.22};
export function reptil(D,Mz,{alt=()=>0,az=Math.random}={}){
 const I=D.ind,H=I.huesos,nh=H.length,ix=n=>H.indexOf(n),JP=I.junta,n_=n=>JP[ix(n)],i_=Object.fromEntries(H.map((n,i)=>[n,i]));
 // ---- las patas ----
 const PT={D:['humero','radio','mano','dedos'],T:['femur','tibia','pie','garra']},PATAS=['DI','DD','TI','TD'],L={};
 for(const t of'DT'){const[a,b]=['L','R'].map(l=>n_(PT[t][2]+'_'+l)),x=(a[0]-b[0])/2,z=(a[2]+b[2])/2,d=(n_(PT[t][0]+'_L')[2]-n_(PT[t][0]+'_R')[2])/2;for(const l of'ID'){const s=l==='I'?1:-1,h=PT[t].map(n=>i_[n+(s>0?'_L':'_R')]),[A,B,W,E]=h.map(i=>JP[i]),n0=cr(re(B,A),re(W,B)),gi=i_[t==='D'?'torax2':'pelvis'];L[t+l]={h,s,t:t==='T',gi,l1:hypot(...re(B,A)),l2:hypot(...re(W,B)),de:re(E,W),d0:re(A,JP[gi]),fa:tr(marco(re(B,A),n0)),fb:tr(marco(re(W,B),n0)),ne:[s*x,a[1],z+s*d]}}}
 // ---- la columna: de cada hueso, hacia dónde mira en reposo, para poder ponerlo recto ----
 const PE=['torax1','lumbar1','pelvis','cola1','cola2','cola3','cola4','cola5','cola6'].map(n=>i_[n]),FR=['torax2','cuello1','cuello2','cabeza'].map(n=>i_[n]),PUN=I.par?.punta||[.25,.05,-2.24];
 const NB=8,LB=[],Y0=[],V0=[];/* tramos hacia atrás: lomo, grupa, cola1…6 */const PB=[['lumbar1','torax1'],['pelvis','lumbar1'],...[1,2,3,4,5].map(i=>['cola'+(i+1),'cola'+i]),[null,'cola6']].map(([a,b])=>[a?n_(a):PUN,n_(b)]);for(const[a,b]of PB){const d=re(b,a);LB.push(hypot(d[0],d[2]));Y0.push(atan2(d[0],d[2]));V0.push(asin(d[1]/hypot(...d)))}
 const RC=[.27,.21,.175,.125,.075,.035],LIM=[.24,.26,.42,.42,.46,.5,.55,.6];/* lo que levanta la cola del suelo, y lo que dobla cada tramo */
 const E={ya:false,x:0,z:0,g:0,v:0,la:0,w:0,al:0,t:az()*50,fa:0,am:0,yc:0,vc:0,yp:0,vp:0,li:{},cq:0,cd:0},th=new Float64Array(NB),om=new Float64Array(NB),te=new Float64Array(NB),tv=new Float64Array(NB),ha=new Float64Array(4),hv=new Float64Array(4),pi={};for(const p of PATAS)pi[p]={x:0,z:0,g:0,u:.3,aire:false,li:0};
 const off=new Float64Array(NC),vel=new Float64Array(NC),ant=new Float64Array(NC),pre=new Float64Array(NC),cue=new Float64Array(NC),sal=new Float64Array(NC);let clip=null,gt=0,ome=12,pend=false,sin_=true,R=[],J=[],falta={};
 const casa=(p,cx,cz,gg,ab)=>{const o=L[p],P=JP[o.gi],a=o.ne[0]+o.s*((o.t?.05:.03)+.11*ab)-P[0]+.034*0,b=o.ne[2]-P[2]+(o.t?(E.v<-.05?-.05:.05):.0),S=sin(gg),K=cos(gg);return[cx+a*K+b*S,cz-a*S+b*K]};
 const paso=(dt,o,{clip:cn='quieta',t=null,x,z,g,funde,flota=-9,baja=0}={})=>{api.pisan=[];dt=max(dt,1e-4);const S=sin(g),K=cos(g),N=max(1,Math.ceil(dt/.012));
  if(!E.ya||hypot(x-E.x,z-E.z)>1.2){Object.assign(E,{ya:true,x,z,g,v:0,la:0,w:0,al:0,am:0,vc:0,vp:0,nuevo:true});th.fill(g);om.fill(0);te.fill(0);tv.fill(0);ha.fill(g);hv.fill(0);off.fill(0);vel.fill(0);sin_=true;clip=null}
  const vx=(x-E.x)/dt,vz=(z-E.z)/dt,av=vx*S+vz*K,lv=vx*K-vz*S,wn=cl(ang(g-E.g)/dt,-6,6),k8=1-exp(-dt*13),v0=E.v,x0=E.x,z0=E.z,g0=E.g;E.v+=(av-E.v)*k8;E.la+=(lv-E.la)*k8;E.w+=(wn-E.w)*k8;E.al+=((E.v-v0)/dt-E.al)*(1-exp(-dt*7));E.x=x;E.z=z;E.g=g;E.t+=dt;const v=E.v,sp=abs(v);
  if(cn!==clip){if(!sin_){ome=5.2/max(.06,funde??FU[cn]??.35);if(FU[cn])ome=max(ome,5.2/FU[cn]);for(let i=0;i<NC;i++){off[i]=ant[i];vel[i]=0}pend=true}clip=cn;gt=0}gt=t??gt+dt;
  // ---- cuánto lo sostiene el agua: se mide en el pecho y en la grupa por separado ----
  const pe=[x+S*.43,z+K*.43],gr=J.length?[E.gx,E.gz]:[x-S*.27,z-K*.27],hc=alt(...pe),hg=alt(...gr),nc=ss(.02,.30,flota-hc),ng=ss(.02,.30,flota-hg),nad=max(0,min(1,(nc+ng)/2)),bog=nc*ng;
  // ---- el reloj de las patas y el de la cola ----
  const giro=abs(E.w)*.62,ve=max(sp,abs(E.la),giro),pasea=ve>.06&&bog<.98,zan=.74+.225*min(ve,5),fr=max(ve/zan,pasea?.55:0),dd=cl(.75-.082*ve,.40,.76),oD=lp(.29,.5,ss(.7,2,ve)),of={TI:0,TD:.5,DI:oD,DD:vu(oD+.5)};E.am+=((pasea?ss(.04,.5,ve):0)*(1-bog)-E.am)*(1-exp(-dt*6));const dir=v<-.05?-1:1;if(pasea)E.fa=vu(E.fa+dir*fr*dt);
  const fn=.42+.50*sp+.22*abs(E.w)+.25*ss(1,5,abs(E.al));E.cq=vu(E.cq+fn*dt);const an=bog*cl(.16+.55*sp+.35*max(0,E.al)*.3,0,1.05);E.an=(E.an||0)+(an-(E.an||0))*(1-exp(-dt*3));
  // ---- los números de este gesto, enlazados con los de antes ----
  const c=(GE[cn]||GE.quieta)(gt);for(let i=0;i<NC;i++)cue[i]=c[CU[i]]||0;if(pend){for(let i=0;i<NC;i++){off[i]-=cue[i];vel[i]=cl(pre[i],-500,500)}pend=false}
  for(let i=0;i<NC;i++){const a=off[i],b=vel[i]+ome*a,e=exp(-ome*dt);off[i]=(a+b*dt)*e;vel[i]=(vel[i]-ome*b*dt)*e;sal[i]=cue[i]+off[i];pre[i]=sin_?0:(sal[i]-ant[i])/dt;ant[i]=sal[i]}sin_=false;const q=n=>sal[IC[n]];
  // ---- alturas: el pecho y la grupa, cada uno sobre su suelo, con muelle ----
  const u=E.fa,A=E.am,b2=A*(.016+.010*ss(1,3,ve)),yh=.632+q('y')+E.am*.03*ss(.6,3,ve),ob1=max(hc,flota)+yh-baja*(1-nc)+b2*cos(4*PI*(u-of.DI)-1.2)*(1-nc)+nc*.012*sin(E.t*1.3)-.03*nc*0,ob2=max(hg,flota)+.614-baja*(1-ng)+q('y')+q('yp')+E.am*.02+b2*cos(4*PI*u-1.2)*(1-ng)-.10*ng*(1-ss(.2,1.4,sp))-.03*ng+ng*.010*sin(E.t*1.3-1);
  if(E.nuevo){E.yc=ob1;E.yp=ob2}const mu=(y,vy,ob,w,ze)=>{const n=4,h=dt/n;for(let i=0;i<n;i++){vy+=((ob-y)*w*w-2*ze*w*vy)*h;y+=vy*h}return[y,vy]};[E.yc,E.vc]=mu(E.yc,E.vc,ob1,lp(17,6,nc),.62);[E.yp,E.vp]=mu(E.yp,E.vp,ob2,lp(15,5,ng),.62);
  // ---- la fila de atrás: lomo, grupa y cola van por donde pasó el pecho ----
  const o1=f=>cos(2*PI*(u-f)),onA=(lp(8,12.5,ss(.5,2.5,ve)))*A*RA,yaT=-onA*.55*o1(of.DI)+q('tor')*.45*RA+E.an*.035*sin(2*PI*E.cq),fic=[onA*.95*(o1(of.DI)*.5-o1(0)*.62)+q('lom')*RA,-onA*.62*o1(0)+q('lom')*.7*RA];
  const ca=E.t,vago=i=>(.012+.007*i)*(sin(ca*.61-.75*i)+.6*sin(ca*1.07-.5*i+2));
  for(let s=0;s<N;s++){const f=(s+1)/N,h=dt/N,f0=s/N,gi=g0+ang(g-g0)*f,gj=g0+ang(g-g0)*f0,X=lp(x0,x,f)+sin(gi)*.43,Z=lp(z0,z,f)+cos(gi)*.43,Xa=lp(x0,x,f0)+sin(gj)*.43,Za=lp(z0,z,f0)+cos(gj)*.43;let px=X,pz=Z,ax=Xa,az_=Za,pa=gi+yaT;
   for(let i=0;i<NB;i++){const l=LB[i],bx=ax-sin(th[i])*l,bz=az_-cos(th[i])*l,ag=i<2?(i?ng:nc):ng;/* agarre de lado: el agua y la arena no la dejan ir de costado */let sj=i<2?.55:lp(.80,.86,ag);if(v<-.05)sj*=i<2?.2:.35;
    const tf=atan2(px-bx,pz-bz);let q0=th[i]+ang(tf-th[i])*sj;
    let fi=i<2?fic[i]+E.an*.05*sin(2*PI*(E.cq-.06-.07*i)):q('c'+(i-2))*RA+vago(i-2)*(1-.5*A)+E.an*(.085+.062*(i-2))*sin(2*PI*(E.cq-.20-.112*(i-2)))+A*.05*sin(2*PI*(u-.32-.10*(i-2)));
    fi-=cl(E.w,-3,3)*(i<2?.02:.012);
    const w=i<2?lp(13,10,ag):lp(15-1.1*(i-2),12.5-.8*(i-2),ag),ze=i<2?.8:lp(.42,.5,ag),e=ang(pa+fi-q0);om[i]+=(e*w*w-2*ze*w*om[i])*h;om[i]=cl(om[i],-14,14);q0+=om[i]*h;
    const d=ang(q0-pa);if(abs(d)>LIM[i]){q0=pa+LIM[i]*Math.sign(d);om[i]*=.6}th[i]=q0;ax=bx;az_=bz;px-=sin(q0)*l;pz-=cos(q0)*l;pa=q0}}
  // ---- pecho, cuello y cara: van por delante en la curva y no heredan el balanceo ----
  const yT1=g+yaT,ade=cl(E.w*.16,-.34,.34),mira=g+ade,nf=[-onA*.42*o1(of.DI)+q('tor')*.55*RA+ade*.25,0,0,0],t2=yT1+nf[0],res=mira-t2;const yo=[t2,t2+res*.38+q('cu0')*RA,t2+res*.72+(q('cu0')+q('cu1'))*RA,t2+res+(q('cu0')+q('cu1')+q('caby'))*RA-E.an*.03*sin(2*PI*(E.cq+.1))];
  for(let i=0;i<4;i++){const w=[26,30,34,40][i];for(let s=0;s<N;s++){const h=dt/N;hv[i]+=(ang(yo[i]-ha[i])*w*w-1.5*w*hv[i])*h;ha[i]+=hv[i]*h}}
  // ---- a matrices ----
  const lo=[x,0,z],Li=p=>{const a=p[0]-x,b=p[2]-z;return[a*K-b*S,p[1]-o.position.y,a*S+b*K]};R=Array(nh);J=Array(nh);const cb=q('cab')*RA,ro=(q('rueda')+A*lp(2.6,1.5,ss(1,3,ve))*sin(2*PI*(u-.08))+cl(E.w*sp,-6,6)*-.9)*RA+(cn==='gira'?gt*2*PI/1.5:0);
  const pit=asin(cl((E.yp-E.yc+.018)/.70,-.75,.75)),Yo=n=>JP[n];/* pit > 0: la grupa más alta, morro abajo */
  const pB=pit+cb;R[i_.torax1]=mm(mm(Ry(yT1-g),Rx(pB)),Rz(ro));const zz=q('z');J[i_.torax1]=[Yo(i_.torax1)[0]*0,E.yc-o.position.y-(cb*.0),.43+zz];
  R[i_.lumbar1]=mm(mm(Ry(ang(th[0]-g)-Y0[0]),Rx(pB)),Rz(ro*.9));J[i_.lumbar1]=re(J[i_.torax1],mv(R[i_.lumbar1],re(n_('torax1'),n_('lumbar1'))));R[i_.pelvis]=mm(mm(Ry(ang(th[1]-g)-Y0[1]),Rx(pB)),Rz(ro*.75-A*3*RA*o1(.02)));J[i_.pelvis]=re(J[i_.lumbar1],mv(R[i_.pelvis],re(n_('lumbar1'),n_('pelvis'))));R[i_.raiz]=R[i_.pelvis];J[i_.raiz]=re(J[i_.pelvis],mv(R[i_.raiz],n_('pelvis')));
  // la cola: descansa en el suelo, o cuelga bajo el agua
  {let p=su(J[i_.pelvis],mv(R[i_.pelvis],re(n_('cola1'),n_('pelvis')))),rr=ro*.55;for(let i=0;i<6;i++){const j=i_['cola'+(i+1)],fin=i<5?n_('cola'+(i+2)):PUN,d=re(n_('cola'+(i+1)),fin),l=hypot(...d),wx=x+p[0]*K+p[2]*S-sin(th[i+2])*LB[i+2],wz=z-p[0]*S+p[2]*K-cos(th[i+2])*LB[i+2],su_=alt(wx,wz)+[.21,.175,.125,.075,.04,.02][i],ag=-.10-.05*i-.10*(1-ss(.2,1.2,sp)),ob=max(su_,lp(su_,ag,ng))-o.position.y+(cn==='gira'?0:0),a=asin(cl((p[1]-ob)/l,-.7,.55));/* a > 0: la punta más baja */for(let s=0;s<N;s++){const h=dt/N,w=lp(16,8,ng);tv[i]+=((a-te[i])*w*w-1.5*w*tv[i])*h;te[i]+=tv[i]*h}if(E.nuevo){te[i]=a;tv[i]=0}
     const lim_=asin(cl((p[1]-(su_-.012-o.position.y))/l,-.7,.7));if(te[i]>lim_){te[i]=lim_;tv[i]=min(0,tv[i])}
     R[j]=mm(mm(Ry(ang(th[i+2]-g)-Y0[i+2]),mm(Ry(Y0[i+2]),mm(Rx(-te[i]-0+V0[i+2]),Ry(-Y0[i+2])))),Rz(rr));rr*=.7;J[j]=p;p=re(p,mv(R[j],d))}}
  // el cuello y la cabeza
  {const ar=q('ar')*RA,cx=q('cabx')*RA,niv=lp(pB,0,.75),A_=[pB*.6+ar*.35,lp(pB*.35,niv*.3,.5)+ar*.75,ar+niv*.12,ar+cx+niv*.06-nc*.04];let p=su(J[i_.torax1],mv(R[i_.torax1],re(n_('torax2'),n_('torax1'))));const rl=[ro*.85,ro*.6+q('cabr')*.2*RA,ro*.35+q('cabr')*.45*RA,ro*(cn==='gira'?1:.12)+q('cabr')*RA];if(cn==='gira')rl[0]=rl[1]=rl[2]=ro;
   FR.forEach((j,i)=>{R[j]=mm(mm(Ry(ang(ha[i]-g)),Rx(A_[i])),Rz(rl[i]));J[j]=p;if(i<3)p=su(p,mv(R[j],re(JP[FR[i+1]],JP[j])))});
   // la barbilla no se hunde en el suelo
   const cz=i_.cabeza,qj=i_.quijada,RQ=Rx((q('boca')-8.5+.7*sin(E.t*2.1)*(1-nc))*RA);let sube=0;for(let n=0;n<6;n++){const Rc=mm(R[cz],Rx(-sube)),jq=su(J[cz],mv(Rc,re(JP[qj],JP[cz]))),pb=su(jq,mv(mm(Rc,RQ),re([-.034,.42,2.12],JP[qj]))),wx=x+pb[0]*K+pb[2]*S,wz=z-pb[0]*S+pb[2]*K,fal=alt(wx,wz)+.02-(pb[1]+o.position.y);if(fal<.002)break;sube+=cl(fal/.7,0,.16)}E.sb=(E.sb||0)+(max(sube,0)-(E.sb||0))*(sube>(E.sb||0)?1:1-exp(-dt*8));if(E.sb>1e-3)R[cz]=mm(R[cz],Rx(-E.sb));R[qj]=mm(R[cz],RQ);J[qj]=su(J[cz],mv(R[cz],re(JP[qj],JP[cz])))}
  // ---- dónde pisa cada pata ----
  const MU=p=>[x+p[0]*K+p[2]*S,p[1]+o.position.y,z-p[0]*S+p[2]*K],gp=MU(J[i_.pelvis]),gh=MU(J[i_.torax2]);E.gx=gp[0];E.gz=gp[2];const cin={T:{x:gp[0],z:gp[2],g:th[1]},D:{x:gh[0],z:gh[2],g:ha[0]}};for(const k in cin){const c_=cin[k],a=E[k]||c_;c_.vx=E[k]?(c_.x-a.x)/dt:0;c_.vz=E[k]?(c_.z-a.z)/dt:0;c_.vx=lp(a.vx||0,c_.vx,k8);c_.vz=lp(a.vz||0,c_.vz,k8);if(hypot(c_.vx,c_.vz)>9)c_.vx=c_.vz=0;E[k]=c_}
  let aires=0;for(const p of PATAS)if(pi[p].aire)aires++;const ab=q('abre');
  for(const p of PATAS){const f=pi[p],o_=L[p],ci=E[p[0]],yaw=p[0]==='T'?ci.g:ci.g+ang(g-ci.g)*.4,[hx,hz]=casa(p,ci.x,ci.z,yaw,ab),dif=hypot(hx-f.x,hz-f.z);if(E.nuevo){f.x=hx;f.z=hz;f.g=yaw;f.aire=false;f.u=.3}
   const hon=flota-alt(hx,hz),ob=ss(.10,.42,hon);f.li+=(ob-f.li)*(1-exp(-dt*(ob>f.li?3.2:9)));if(f.li>.97){f.x=hx;f.z=hz;f.g=yaw;f.aire=false;f.u=.2;continue}
   const meta=(T)=>{/* a mitad del apoyo siguiente, debajo de su cadera */const vm=[ci.vx,ci.vz],w=E.w*T*.8,sx=hx-ci.x,sz=hz-ci.z;return[ci.x+vm[0]*T+sx*cos(w)+sz*sin(w),ci.z+vm[1]*T-sx*sin(w)+sz*cos(w)]};
   if(!f.aire){f.u=min(dd,f.u+(pasea?fr*dt:0));const uo=vu((dir>0?E.fa:1-E.fa)-of[p]),le=dif>(v<-.05?.33:o_.t?.50:.46)+.03*sp||falta[p]>.03,toca=pasea&&(uo>=dd||f.u>=dd&&dif>.12),solo=!pasea&&dif>.13&&aires<1&&(f.esp=(f.esp||0)+dt)>.10;
    if(toca||le&&(aires<2||sp>2)||solo){f.aire=true;f.w=0;f.x0=f.x;f.z0=f.z;f.g0=f.g;f.T=pasea?cl((1-dd)/fr,.15,.55):.42;f.al=(pasea?.085+.03*ss(1,3,ve):.065);f.so=!pasea;f.esp=0;aires++;f.j=(az()-.5)*.05}else if(dif<.1)f.esp=0}
   if(f.aire){f.w+=dt/f.T;const w=min(1,f.w),q_=(1-w)*f.T,[tx,tz]=meta(f.so?0:q_+dd/max(fr,.5)*.46);f.tx=w>.85&&f.tx!==undefined?f.tx:tx;f.tz=w>.85&&f.tz!==undefined?f.tz:tz;const e=w*w*(3-2*w)*.6+w*w*w*(w*(6*w-15)+10)*.4,ar=(.055+f.j)*sin(PI*w)*o_.s;f.x=lp(f.x0,f.tx,e)+ar*cos(yaw);f.z=lp(f.z0,f.tz,e)-ar*sin(yaw);f.g=f.g0+ang(yaw-f.g0)*e;if(w>=1){f.aire=false;f.x=f.tx;f.z=f.tz;f.u=0;f.w=0;aires--;api.pisan.push({p,x:f.x,z:f.z,y:alt(f.x,f.z),f:cl(.3+ve*.2,.3,1.2)})}}
  }
  // ---- cada pata, de la cadera al dedo ----
  falta={};for(const p of PATAS){const o_=L[p],f=pi[p],[a,b,w,e]=o_.h,Rg=R[o_.gi],s=o_.s,P0=su(J[o_.gi],mv(Rg,o_.d0)),ga=E[p[0]].g,r_=ang(ga-g);let m=0,mu_=0,h=0;
   if(f.aire){const w_=min(1,f.w);h=f.al*sin(PI*w_)**.9*(1+.25*(1-w_));/* marcha atrás no rueda sobre los dedos: solo levanta */m=pc(w_,[0,34],[.30,40],[.62,-10],[.86,-13],[1,0])*(f.so?.6:v<-.05?.3:1);mu_=pc(w_,[0,-34],[.30,8],[.6,6],[1,0])*(f.so?.6:v<-.05?.3:1)}else if(pasea){const z_=ss(dd-.24,dd,f.u);m=(v<-.05?10:34)*z_*A;mu_=-m}
   const sy=f.aire?max(alt(f.x,f.z),lp(alt(f.x0,f.z0),alt(f.tx,f.tz),min(1,f.w))):alt(f.x,f.z),gf=ang(f.g-g)+s*(o_.t?14:10)*RA+s*ab*.22,pl=mm(Ry(gf),Rx(m*RA)),l=Li([f.x,sy+h+o_.ne[1],f.z]),T0=re(su(l,mv(Ry(gf),o_.de)),mv(pl,o_.de));
   // recogida contra el costado, o remando un poco
   const re_=.10*sin(2*PI*(E.t*.55)+(s>0?0:2.4)+(o_.t?1:0))*(1-ss(.2,.9,sp)),abp=.16*(1-ss(.3,1.1,sp)),bo=su(P0,mv(Rg,o_.t?[s*(.08+abp*.6),-.27-abp*.4,-.42+abp+re_]:[s*(.10+abp),-.16-abp*.6,-.39+abp+re_])),li=ss(0,1,f.li),ob=mez(T0,bo,li);
   let Dd=re(ob,P0),r=hypot(...Dd);const rm=cl(r,abs(o_.l1-o_.l2)+.02,(o_.l1+o_.l2)*.995);falta[p]=li>.5?0:r-rm;Dd=es(Dd,1/r);const T=su(P0,es(Dd,rm)),cod=.5*ab;let po=su(mv(Rg,o_.t?[s*.8,.25,.65]:[s*.75,.15,-.75]),[0,cod,0]);po=un(re(po,es(Dd,pu(po,Dd))));const co=cl((o_.l1**2+rm*rm-o_.l2**2)/(2*o_.l1*rm),-1,1),C_=su(P0,su(es(Dd,o_.l1*co),es(po,o_.l1*sqrt(1-co*co)))),n1=cr(re(C_,P0),re(T,C_));
   R[a]=mm(marco(re(C_,P0),n1),o_.fa);R[b]=mm(marco(re(T,C_),n1),o_.fb);J[a]=P0;J[b]=C_;J[w]=T;const lig=mm(R[b],Rx(38*RA));R[w]=li<.01?pl:orto(mez(pl,lig,li));R[e]=mm(R[w],Rx(mu_*RA*(1-li)));J[e]=su(T,mv(R[w],o_.de))}
  const inf=q('infla')+.55*sin(E.t*1.9);for(let i=0;i<nh;i++){let A=R[i];if(i===i_.lumbar1||i===i_.torax1){const x_=1+.045*inf*.6,y_=1+.016*inf*.6;A=[A[0]*x_,A[1]*y_,A[2],A[3]*x_,A[4]*y_,A[5],A[6]*x_,A[7]*y_,A[8]]}const t=mv(A,JP[i]),k=i*12;for(let f=0;f<3;f++){Mz[k+f*4]=A[f*3];Mz[k+f*4+1]=A[f*3+1];Mz[k+f*4+2]=A[f*3+2];Mz[k+f*4+3]=J[i][f]-t[f]}}
  E.nuevo=false};
 const api={E,pi,th,paso,pisan:[],reptil:true,olvida(){E.ya=false},get falta(){return falta},get R(){return R},get J(){return J}};return api}
