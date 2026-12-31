// Tumbarse y arrastrarse: de pie → agachado → tumbado, y vuelta. Se le pone encima al caminante (andar.js) sin tocarlo por dentro.
//   await tumba(s,{lee,alt,ob,W:M.W,roza})  → al caminante le salen: s.baja() un escalón · s.sube() uno arriba · s.tumbate() al suelo desde donde esté · s.tumba (sí/no) · s.echado 0…1
// Movimientos: datos/sigilo.* (Mesh2Motion, CC0; bajar, arrastrarse y alzarse, hechos aquí). El sitio lo mueve esto, con los metros de cada cuadro («av»): no patina.
// roza(x,z,v,izq): cada codo que se clava. El resto del juego lo ve agachado (s.agach) y, además, s.tumba.
import {NJ,J,PA,qmul,qnor,qrot,qde,slerp} from './cuerpo.js';import {ang} from './mov.js';import {cl,ss,lp} from './terreno.js';
const FPS=30,{sin,cos,atan2,hypot,min,max,abs,exp,PI}=Math;
export async function tumba(s,{lee,alt,ob={},W=null,roza=()=>{}}){
 let D,bin;try{const[a,b]=await Promise.all(['sigilo.json','sigilo.bin'].map(lee));D=JSON.parse(new TextDecoder().decode(a));bin=b}catch(e){console.warn('sin sigilo',e);s.baja=()=>{s.agach=true};s.sube=()=>s.agach?!(s.agach=false):false;s.tumbate=()=>{s.agach=true};s.tumba=false;s.echado=0;return s}
 const n=D.n,Q=new Int16Array(bin,0,n*NJ*4),A=new Int16Array(bin,n*NJ*8,n*7),c=s.c,E=c.E,Lp=new Float32Array(NJ*4),Lb=new Float32Array(NJ*4),La=new Float32Array(NJ*4),oa=[0,0,0],op=[0,0,0],nq=[0,0,0,1],v3=[0,0,0],T={act:false,fase:'',clip:'tumbado',t:0,b:1,du:.3,v:0,pie:false,tum:0,al:0,n:[0,1,0],mez:null,paso:0};
 const G_=D.g,AV=G_.arrastra.av,LA=G_.arrastra.avanza;
 // pose de un gesto en el segundo t, sobre Lp y op
 const muestra=(nom,t)=>{const g=G_[nom],vu=g.sost,N=g.n,q=vu?((t*FPS)%N+N)%N:min(N-1.001,max(0,t*FPS)),i=q|0,u=q-i,k=vu?(i+1)%N:min(N-1,i+1),a=(g.ini+i)*NJ*4,b=(g.ini+k)*NJ*4;for(let j=0;j<NJ*4;j++){Lp[j]=Q[a+j]/32767;Lb[j]=Q[b+j]/32767}for(let j=0;j<NJ;j++)slerp(Lp,j*4,Lp,j*4,Lb,j*4,u);const p=(g.ini+i)*7,r=(g.ini+k)*7;for(let j=0;j<3;j++)op[j]=lp(A[p+3+j],A[r+3+j],u)/16000};
 const guarda=()=>{La.set(c.L);oa[0]=c.ox;oa[1]=c.oy-(c.hunde||0)*0;oa[2]=c.oz},pasa=(nom,du,t=0)=>{guarda();T.clip=nom;T.t=t;T.b=0;T.du=du};
 const recorre=t=>{const q=((t*FPS)%AV.length+AV.length)%AV.length,i=q|0;return lp(AV[i],i+1<AV.length?AV[i+1]:LA,q-i)};
 const no=(x,z)=>ob.ocupa?.(x,z,.26)||ob.fuera?.(x,z);
 /** suelta el cuerpo a su dueño, sin salto: lo que se veía se va apagando en du segundos */
 const entrega=du=>{guarda();T.mez={L:La.slice(),o:[...oa],b:0,du};const ys=c.ys;c.coloca(c.x,c.z,c.g);c.ys=ys;T.act=false;T.fase='';s.tumba=false;T.v=0};
 const asienta=c.asienta;c.asienta=(dt,o={})=>{const m=T.mez;if(!m)return asienta(dt,o);m.b=min(1,m.b+dt/m.du);const k=1-ss(0,1,m.b);if(m.b>=1)T.mez=null;return asienta(dt,{...o,retoca:(P,q)=>{o.retoca?.(P,q);for(let j=0;j<NJ;j++)slerp(P,j*4,P,j*4,m.L,j*4,k);c.ox=lp(c.ox,m.o[0],k);c.oy=lp(c.oy,m.o[1],k);c.oz=lp(c.oz,m.o[2],k)}})};
 const haz=c.haz;c.haz=(nom,op={},...a)=>{if(T.act&&nom==='coge'&&op.en){/* echado, alarga la mano: ni se levanta ni se incorpora */if(T.fase==='sube')s.tumbate();const e=op.en;T.co={x:e.x,z:e.z,y:min(e.y??9e9,alt(e.x,e.z)+.10),t:0,k:0,va:false,ll:false};c.ges={nom:'coge',g:{},t:0,suelo:true};return true}if(T.co)suelta_();if(T.act)entrega(.42);return haz(nom,op,...a)};const suelta_=()=>{T.co=null;if(c.ges?.suelo)c.ges=null};/** la mano aún va de camino */s.espera=()=>!!T.co&&!T.co.va;const pon=s.pon;s.pon=(...a)=>{suelta_();T.act=false;T.mez=null;T.tum=T.al=0;s.tumba=false;s.echado=0;W?.yt?.value.set(0,0);return pon(...a)};
 const gira_=(L,q,o)=>{for(const j of L){qrot(v3,0,q,0,c.X[j*3]-o[0],c.X[j*3+1]-o[1],c.X[j*3+2]-o[2]);c.X[j*3]=v3[0]+o[0];c.X[j*3+1]=v3[1]+o[1];c.X[j*3+2]=v3[2]+o[2];qmul(c.G,j*4,q,0,c.G,j*4);qnor(c.G,j*4)}},de_=j=>[c.X[j*3],c.X[j*3+1],c.X[j*3+2]],uni=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},res=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const estira=(co,k)=>{const[h,e,w]=BRA_,S=de_(h),E0=de_(e),W0=de_(w),l1=hypot(...res(E0,S)),l2=hypot(...res(W0,E0));let M_=[co.x-c.x,co.y-c.ys+.05,co.z-c.z];{const u=uni(res(M_,S));for(let i=0;i<3;i++)M_[i]-=u[i]*.09}const al=.10*sin(k*PI);for(let i=0;i<3;i++)M_[i]=lp(W0[i],M_[i],k)+(i===1?al:0);
  let d=res(M_,S);const D=min(hypot(...d),(l1+l2)*.985);d=uni(d);const p=[-cos(c.g)*.8,.35,sin(c.g)*.8],pd=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],po=uni(p.map((v,i)=>v-pd*d[i])),a=(l1*l1-l2*l2+D*D)/(2*D),b=Math.sqrt(max(0,l1*l1-a*a)),X1=S.map((v,i)=>v+d[i]*a+po[i]*b),X2=S.map((v,i)=>v+d[i]*D),kk=ss(0,.35,k),f=(q)=>{const i=[0,0,0,1];slerp(i,0,i,0,q,0,kk);return i};
  gira_(BAJO[0],f(qde(uni(res(E0,S)),uni(res(X1,S)))),S);const E1=de_(e);gira_(BAJO[1],f(qde(uni(res(de_(w),E1)),uni(res(X2,E1)))),E1)};
 s.tumba=false;s.echado=0;s.T=T;
 s.tumbate=()=>{if(T.co)return true;if(T.act){if(T.fase==='sube'){T.fase='baja';pasa('tumba',.3,.7);T.pie=false;s.tumba=s.agach=true}return true}if(c.ges||(s.agua||0)>.12||T.mez?.b<.5)return false;const v=s.v;T.act=true;T.fase='baja';T.v=v;T.pie=false;T.ri=lp(1.2,1.62,ss(1.2,4,v));
  // lanzado, se tira: el gesto empieza ya con las manos por delante y el cuerpo sigue resbalando
  pasa('tumba',v>2?.24:s.agach?.22:.36,v>2?.16:0);T.n=[0,1,0];T.al=0;s.agach=true;s.tumba=true;if(T.pide)s.refrena=true;return true};
 s.baja=()=>{if(T.act&&T.fase!=='sube')return'tumba';if(!s.agach){s.agach=true;return'agach'}return s.tumbate()?'tumba':null};
 s.sube=()=>{if(T.co)return true;if(T.act){if(T.fase!=='sube')alza();return true}if(s.agach){s.agach=false;return true}return false};
 const alza=(pie=false,ri=1.25)=>{T.pie=T.pie||pie;T.ri=ri;if(T.fase!=='sube'){const de=T.fase==='baja'?max(0,.95-T.t*.55):0;T.fase='sube';pasa('alzase',.3,de);s.tumba=false}};
 const p0=s.paso;s.paso=(dt,ox,oz,corre,niv)=>{/* agacharse a la carrera (andar.js) vale también para tirarse al suelo: con el correr aún apretado no se levanta; hay que soltarlo y volver a pedirlo */T.pide=!!(s.quiere??corre);if(T.act){if(!T.pide)s.refrena=false;if(s.refrena&&corre===2)corre=1}
  if(!T.act){if(s.echado>0){s.echado=T.tum=max(0,T.tum-dt*3);W?.yt?.value.set(0,0)}return p0(dt,ox,oz,corre,niv)}
  // alarga la mano: se vuelve hacia la cosa, se arrastra lo que falte y estira el brazo derecho
  let co=null;if(T.co){co=T.co;co.t+=dt;c.ges&&(c.ges.t=co.t);s.agach=true;corre=false;ox=oz=0;if(T.fase==='echado'){const dx=co.x-c.x,dz=co.z-c.z,d=hypot(dx,dz),a=ang(atan2(dx,dz)-c.g+min(.34,.16/max(d,.3)));/* un poco a su derecha: es la mano que alarga */if(!co.ll){if(d>1.02||abs(a)>.5){ox=dx/d;oz=dz/d}co.gi=cl(a*3,-1.9,1.9)}if(d<1.12&&abs(a)<.62||co.t>2.6)co.va=true;if(co.va)co.k=cl(co.k+(co.ll?co.t-co.t1>.14?-dt*2.1:0:dt*1.7));if(!co.ll&&co.k>=1){co.ll=true;co.t1=co.t}if(co.ll&&co.k<=0)suelta_()}}
  let L=hypot(ox,oz);s.niv=niv;s.agua=niv-alt(c.x,c.z);
  // alguien de fuera le pide ponerse en pie (coger algo, beber…), o huye a la carrera
  if(!s.agach){alza(true,1.7);s.agach=true}if(corre===2&&L>.05&&T.fase!=='baja')alza(true,1.75);if(s.agua>.25)alza(true,1.5);
  const fx=()=>sin(c.g),fz=()=>cos(c.g);let av=0,gi=0;
  if(T.fase==='baja'){T.t+=dt*T.ri;T.v*=exp(-dt*(T.t<.45?.9:3.4));av=T.v*dt;if(T.t>=G_.tumba.fin){T.fase='echado';T.v=0;pasa('tumbado',.25)}}
  else if(T.fase==='sube'){/* empuja para irse: se levanta más vivo */if(L>.05)T.ri=max(T.ri,1.75);T.t+=dt*T.ri;if(T.t>=G_.alzase.fin-.05){const pie=T.pie;entrega(.34);s.agach=!pie;T.pie=false;return p0(dt,ox,oz,corre,niv)}}
  else{let ve=0;if(L>.05){const d=ang(atan2(ox,oz)-c.g);gi=cl(d*2.6,-1.25,1.25);ve=(corre?1.42:co?1.25:1.02)*lp(1,.55,ss(.5,1.4,abs(d)));if(T.clip!=='arrastra')pasa('arrastra',.28,T.ult||0);
     // el metro que avanza en este cuadro es el del actor; muy girado, solo se revuelve en el sitio
     const cu=(alt(c.x+fx()*.6,c.z+fz()*.6)-alt(c.x-fx()*.5,c.z-fz()*.5))/1.1;ve*=1-cl(cu>0?cu*.6:0,0,.45);const t0=T.t;T.t+=dt*ve;const a=recorre(t0),b=recorre(T.t);av=(b>=a?b-a:b+LA-a)*ss(1.75,.7,abs(d))*min(1,T.b*1.6);
     const M_=G_.arrastra.n/FPS,q0=(t0%M_)/M_,q1=(T.t%M_)/M_;for(const[p,iz]of[[.24,0],[.74,1]])if(q0<p&&q1>=p||q1<q0&&(p>q0||p<=q1))roza(c.x+fx()*.5,c.z+fz()*.5,av/dt,!!iz)}
   else{if(T.clip!=='tumbado'){T.ult=T.t;pasa('tumbado',.4)}T.t+=dt;if(co&&!co.ll)gi=co.gi||0}}
  T.w=lp(T.w||0,gi,1-exp(-dt*7));c.g=ang(c.g+(T.fase==='echado'?T.w*dt*(T.clip==='arrastra'||co?1:0):0));
  // no se mete en una roca ni se sale: mira por delante de las manos
  if(av>0){let X=fx()*av,Z=fz()*av;const bl=(x,z)=>no(x,z)||no(x+fx()*.72,z+fz()*.72)||abs(alt(x+fx()*.7,z+fz()*.7)-alt(x,z))>.75;if(!bl(c.x+X,c.z+Z)||no(c.x,c.z)){c.x+=X;c.z+=Z}else{/* resbala hacia el lado libre */let ok=0;for(const r of[.6,-.6,1.2,-1.2]){const a=c.g+r,x=c.x+sin(a)*av*.6,z=c.z+cos(a)*av*.6;if(!no(x,z)&&!no(x+sin(a)*.72,z+cos(a)*.72)){c.x=x;c.z=z;c.g=ang(c.g+cl(r,-1,1)*dt);ok=1;break}}if(!ok){av=0;T.v=0}}}
  s.lib=1;s.frena=s.pide=false;c.svx=c.svz=0;c.sx=c.x;c.sz=c.z;c.sg=c.g;const ve=av/max(dt,1e-4);T.vv=lp(T.vv||0,ve,1-exp(-dt*6));c.vx=0;c.vz=T.vv;
  // ---- la pose ----
  muestra(T.clip,T.t);T.b=min(1,T.b+dt/T.du);const k=ss(0,1,T.b);for(let j=0;j<NJ;j++)slerp(c.L,j*4,La,j*4,Lp,j*4,k);c.ox=lp(oa[0],op[0],k);c.oy=lp(oa[1],op[1],k);c.oz=lp(oa[2],op[2],k);c.con=0;
  // mira adonde mira la cámara, sin partirse el cuello
  // ---- en el suelo, con su cuesta ----
  const me=T.fase==='baja'?ss(.35,1.3,T.t):T.fase==='sube'?1-ss(.25,1.15,T.t):1;T.tum=me;s.echado=me;W?.yt?.value.set(fx()*.85*me,fz()*.85*me);
  const S=fx(),C=fz(),h=(u,v)=>alt(c.x+S*u+C*v,c.z+C*u-S*v),yF=(h(.75,.15)+h(.75,-.15)+h(.4,0))/3,yB=(h(-.8,.12)+h(-.8,-.12)+h(-.4,0))/3,yL=h(0,.32),yR=h(0,-.32),p=(yF-yB)/1.26,r=(yL-yR)/.64,q=1-exp(-dt*9);{/* la normal del plano que toca pecho y rodillas */let x=-p*S-r*C,z=-p*C+r*S,l=hypot(x,1,z);T.n[0]=lp(T.n[0],x/l,q);T.n[1]=lp(T.n[1],1/l,q);T.n[2]=lp(T.n[2],z/l,q)}
  const y0=lp(alt(c.x,c.z),(yF*.61+yB*.65)/1.26-.035,me);c.ys=lp(c.ys,y0,1-exp(-dt*14));
  const Yq=[0,sin(c.g/2),0,cos(c.g/2)],gu=c.L.slice(0,4);qmul(c.L,0,Yq,0,c.L,0);E.fk(c.L,c.ox*C+c.oz*S,c.oy,-c.ox*S+c.oz*C,c.G,c.X);for(let i=0;i<4;i++)c.L[i]=gu[i];
  {const m=[T.n[0]*me,1-me+T.n[1]*me,T.n[2]*me],l=hypot(...m),g=qde([0,1,0],m.map(v=>v/l));for(let j=0;j<NJ;j++){qrot(v3,0,g,0,c.X[j*3],c.X[j*3+1],c.X[j*3+2]);c.X[j*3]=v3[0];c.X[j*3+1]=v3[1];c.X[j*3+2]=v3[2];qmul(c.G,j*4,g,0,c.G,j*4);qnor(c.G,j*4)}}
  // nada se hunde: si un codo, una rodilla o el pecho tocan antes, sube todo un poco
  {let lo=.03;for(const[j,R]of HU){const o=c.ys+c.X[j*3+1]-alt(c.x+c.X[j*3],c.z+c.X[j*3+2])-R;if(o<lo)lo=o}T.al=lp(T.al,max(0,-lo)*me,1-exp(-dt*12));c.ys+=T.al*(1-exp(-dt*14))}
  if(co&&co.k>0)estira(co,ss(0,1,co.k));
  s.tela?.paso(dt,c);s.x=c.x;s.z=c.z;s.g=c.g;s.y=c.ys;s.v=T.vv};
 return s}
/** el brazo derecho, hasta el punto del suelo que se le pide: hombro y codo, ya en el mundo. A mitad de camino la mano va por el aire */
const BRA_=[J['upperarm01.R'],J['lowerarm01.R'],J['wrist.R']],BAJO=[[],[]];for(let j=0;j<NJ;j++)for(let p=j;p>=0;p=PA[p]){if(p===BRA_[0])BAJO[0].push(j);if(p===BRA_[1])BAJO[1].push(j)}
const HU=[['wrist.L',.02],['wrist.R',.02],['lowerarm01.L',.035],['lowerarm01.R',.035],['lowerleg01.L',.025],['lowerleg01.R',.025],['foot.L',.02],['foot.R',.02],['root',.09],['spine02',.10]].map(([k,r])=>[J[k],r]);
