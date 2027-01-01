// La escala de mano: el soldado sube y baja por una escala de madera como una persona. Solo números: no dibuja nada, y corre igual en Node.
//   const D=await abreEscala(lee)                               una vez: lee(nombre) → ArrayBuffer de nosala/datos (escala.json y escala.bin)
//   const F=escala(E,D,e,{desde:'abajo'|'arriba',de})            E = esqueleto del banco (W.B.E) · e = {pie,alto,paso,ancho,mira,entra,sale} (ruta.js) · de = el cuerpo que anda (W.s.c), para salir de su postura sin salto
//   F.paso(dt,quiero,{cansa}) → F                                quiero de −1 (bajar) a 1 (subir); 0, se para agarrado. F.fin: null, 'abajo' o 'arriba'
//   F.vuelca(c)   deja la postura en un cuerpo de mov.js (W.s.c), listo para viste() · F.manos(so)   cierra los dedos (so.mano) · F.eventos   [{q:'mano'|'pie'|'suelo',l,p}], para el sonido; se vacía cada paso
//   travesaños(e) → alturas de cada travesaño sobre el pie · ASOMA = lo que asoman los largueros por encima del rellano, donde se agarra al salir
// Todo sale de un solo número, F.f: medios pasos subidos (uno por travesaño). −1 = de pie en el suelo · 0 = primer pie arriba · … · fin−2 = último travesaño · fin = de pie en el rellano. Por eso puede parar, seguir o darse la vuelta en cualquier momento.
// El eje de la escala es vertical; hacen falta 12 cm libres detrás (la punta del pie y los nudillos asoman).
import {J,NJ,PA,qmul,qinv,qnor,qrot,qeje,slerp} from '../cuerpo.js';
export const PASO=.30,R_TRAV=.019,R_LARG=.032,ASOMA=.95;
/** velocidades, en metros por segundo */
export const RITMO={sube:.62,baja:.60,entra:.50,sale:.42,cansado:.64};
const {hypot,sin,cos,max,min,sqrt,exp,abs,PI,atan2,floor,round,acos}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*t*(t*(6*t-15)+10)},mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],L3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n_=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
const rot=(q,v)=>{const o=[0,0,0];qrot(o,0,q,0,...v);return o},qm=(a,b)=>{const o=[0,0,0,1];qmul(o,0,a,0,b,0);return o},qi=q=>[-q[0],-q[1],-q[2],q[3]],vq=v=>{const a=hypot(...v);return a<1e-7?[0,0,0,1]:qeje(v[0]/a,v[1]/a,v[2]/a,a)},qs=(a,b,t)=>{const o=[0,0,0,1];slerp(o,0,a,0,b,0,t);return o};
/** giro que lleva la pareja de direcciones (a,h) a (b,k) */
const base=(a,h)=>{h=n_(mas(h,a,-pe(h,a)));return[a,h,X_(a,h)]},cuat=([a,b,c])=>{const t=a[0]+b[1]+c[2];let q;if(t>0){const s=sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}qnor(q,0);return q},giro=(a,h,b,k)=>qm(cuat(base(b,k)),qi(cuat(base(a,h))));
/** curva suave por unos puntos [t,v]; llega y sale parada */
const curva=P=>{const n=P.length,m=P.map((p,i)=>i&&i<n-1?(P[i+1][1]-P[i-1][1])/(P[i+1][0]-P[i-1][0]):0);return t=>{t=cl(t,P[0][0],P[n-1][0]);let i=0;while(i<n-2&&t>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],u=(t-P[i][0])/h,u2=u*u,u3=u2*u;return P[i][1]*(2*u3-3*u2+1)+m[i]*h*(u3-2*u2+u)+P[i+1][1]*(3*u2-2*u3)+m[i+1]*h*(u3-u2)}};
/* el pie y la mano por el aire: sueltan hacia atrás, suben, pasan un poco por encima y se posan */
const VP={y:curva([[0,0],[.16,.035],[.5,.55],[.82,1.075],[1,1]]),z:curva([[0,0],[.18,.10],[.5,.165],[.80,.085],[1,0]]),x:curva([[0,0],[.5,.035],[1,0]]),a:curva([[0,.10],[.28,.42],[.72,-.18],[1,-.10]])},VM={y:curva([[0,0],[.15,.03],[.5,.56],[.82,1.06],[1,1]]),z:curva([[0,0],[.2,.055],[.5,.10],[.82,.055],[1,0]]),x:curva([[0,0],[.5,.03],[1,0]])};
export const travesaños=e=>{const p=e.paso||PASO,o=[];for(let k=1;k*p<=e.alto+.03;k++)o.push(k*p);return o};
export async function abreEscala(lee){const[a,b]=await Promise.all(['escala.json','escala.bin'].map(lee));return{...JSON.parse(new TextDecoder().decode(a)),bin:new Int16Array(b)}}
const LA=['L','R'],SG={L:1,R:-1},OT={L:'R',R:'L'};
/** los miembros: largos, direcciones en reposo y por dónde toca la suela */
export function miembros(E,su){const C=E.C,en=j=>[C[j*3],C[j*3+1],C[j*3+2]],o={};for(const l of LA)for(const[s,a,b,c]of[['m','upperarm01.','lowerarm01.','wrist.'],['p','upperleg01.','lowerleg01.','foot.']]){const j=[a,b,c].map(k=>J[k+l]),A=mas(en(j[1]),en(j[0]),-1),B=mas(en(j[2]),en(j[1]),-1);o[s+l]={j,l1:hypot(...A),l2:hypot(...B),A:n_(A),B:n_(B),h:s==='m'?n_(X_(A,B)):[1,0,0]}}
 for(const l of LA){const[t,b,p]=su[l],k=.93;o['p'+l].toca=mas(L3(t,b,k),en(o['p'+l].j[2]),-1);o['p'+l].toca[1]-=.001;o['p'+l].bola=mas(b,en(o['p'+l].j[2]),-1)}return o}
/** dobla un brazo o una pierna para que la punta llegue a «meta», con el codo o la rodilla hacia polo. Cambia G y X. Devuelve cuánto le ha faltado */
export function dobla(M,G,X,meta,polo,Q){const[a,b,c]=M.j,S=[X[a*3],X[a*3+1],X[a*3+2]];let v=mas(meta,S,-1);const D=hypot(...v),R=min(D,(M.l1+M.l2)*.997);v=n_(v);const p=n_(mas(polo,v,-pe(polo,v))),k=(M.l1**2-M.l2**2+R*R)/(2*R),h=sqrt(max(1e-7,M.l1**2-k*k)),m=mas(mas(S,v,k),p,h),f=mas(S,v,R),u=n_(mas(m,S,-1)),w=n_(mas(f,m,-1)),W=n_(X_(p,v))/* la bisagra */;
 const Qa=giro(M.A,M.h,u,W),Qb=giro(M.B,M.h,w,W);
 if(Q&&M.j[2]!==J['foot.L']&&M.j[2]!==J['foot.R']){/* lo que gira la mano sobre el eje del antebrazo lo gira el antebrazo, no la muñeca */const r=qm(Q,qi(Qb));let g=2*atan2(pe(r,w),r[3]);if(g>PI)g-=2*PI;if(g<-PI)g+=2*PI;const z=qm(qeje(...w,g*.92),Qb);for(let i=0;i<4;i++)Qb[i]=z[i]}
 G.set(Qa,a*4);G.set(Qb,b*4);if(Q)G.set(Q,c*4);X.set(m,b*3);X.set(f,c*3);return D-R}
/** los giros de cada articulación, desde los del mundo */
export const locales=(G,L,q0)=>{const r=[0,0,0,1];for(let j=1;j<NJ;j++){qinv(r,0,G,PA[j]*4);qmul(L,j*4,r,0,G,j*4);qnor(L,j*4)}};
export function escala(E,D,e,{desde='abajo',de=null}={}){const pa=e.paso||PASO,N=floor((e.alto+.03)/pa),gap=e.alto-N*pa,FE=N-1,FI=FE+2,anc=(e.ancho||.5)/2,g=e.mira,M=miembros(E,D.suela),sg=sin(g),cg=cos(g),al=v=>[e.pie[0]+v[0]*cg+v[2]*sg,e.pie[1]+v[1],e.pie[2]-v[0]*sg+v[2]*cg],del=v=>{const x=v[0]-e.pie[0],z=v[2]-e.pie[2];return[x*cg-z*sg,v[1]-e.pie[1],x*sg+z*cg]};
 const L=new Float32Array(NJ*4),G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),PIE=Float32Array.from(D.pie.L),TJ=D.tronco.map(n=>J[n]),dL=new Float32Array(NJ*4),ID=[0,0,0,1];
 const TOMAS=D.tomas?.length?D.tomas:[{id:'13_34',sube:D.sube,baja:D.baja}];
 // cada escala del gigante elige su pareja de tomas CMU y con el cansancio pasa suavemente de una a otra
 const idxEsc=e.id==='pie'?0:e.id==='rodilla'?1:e.id==='muslo'?2:e.id==='faldon'?3:e.id==='larga'?4:Math.abs(round((e.pie[0]+e.pie[1]*3+e.pie[2]*7)))%TOMAS.length;
 const F={f:desde==='arriba'?FI:-1,v:0,b:desde==='arriba'?1:0,q:0,/** 0…1: manos cogidas y cuerpo en postura de escala */c:0,t:0,fin:null,eventos:[],G,X,L,R:[0,0,0],g,min:-1,max:FI,N,pies:LA.map(()=>({de:0})),agarre:{L:0,R:0},toca:{},falta:0,quieto:0,mez:0,toma:TOMAS[idxEsc%TOMAS.length].id};let va=0,yw=0,pt_=0,vy_=0,vp_=0,off=[0,0,0],dg=0,ya={},cans=0,pauT=0,pauF=-99,enPausa=false;
 const suelo=(l,k)=>k<=0?[SG[l]*.125,0,-.375]:k<=N?[SG[l]*.105,k*pa+R_TRAV,0]:[SG[l]*.125,e.alto,k===N+1?.27:.40];
 // cambio de mano: con cansancio o en tramos altos, en peldaños concretos la mano pasa al larguero lateral para tirar distinto y descansar los dedos (siempre clavada a la madera)
 const mano=(l,k)=>{k=max(k,4);if(k>=N)return{p:[SG[l]*anc,min(k*pa-.04,e.alto+.76),0],t:'larg'};const usaLarg=(cans>.30||idxEsc===1||idxEsc===3)&&k>=6&&k<=N-3&&((l==='L'&&((k+idxEsc)%6===2))||(l==='R'&&((k+idxEsc)%6===5)));if(usaLarg)return{p:[SG[l]*anc,k*pa-.02,0],t:'larg'};return{p:[SG[l]*(.150+.016*sin(k*2.4+idxEsc)),k*pa,0],t:'trav'}};
 // la altura y la distancia de la cadera al salir arriba y al arrancar abajo, enlazadas con la subida
 const HR=.853,A_=.36,her=(p0,p1,m0,m1,u)=>{const a=u*u,b=a*u;return p0*(2*b-3*a+1)+m0*(b-2*a+u)+p1*(3*a-2*b)+m1*(b-a)},Z0=-.44,HP=.925;
 const yT=[pa*FE+HR,e.alto+.735,e.alto+HP],zT=[Z0,-.055,.355],m1y=.20,m1z=.40;
 const altura=f=>{if(f<0)return her(HP,HR,0,pa*(1-A_),f+1);if(f>=FE){const t=f-FE;return t<1?her(yT[0],yT[1],pa*(1-A_),m1y,t):her(yT[1],yT[2],m1y,0,t-1)}const n=floor(f),u=f-n;return pa*(n+u-A_*sin(2*PI*u)/(2*PI))+HR},lejos=f=>{if(f<=FE)return Z0;const t=f-FE;return t<1?her(zT[0],zT[1],0,m1z,t):her(zT[1],zT[2],m1z,0,t-1)};
 const onda=(T,f)=>{const c=T.c,o=new Array(c[0].length).fill(0);for(let i=1;i<c.length;i++){const h=(i+1)>>1,w=(i&1?cos:sin)(h*PI*f);for(let j=0;j<o.length;j++)o[j]+=c[i][j]*w}if(T.media)for(let j=0;j<o.length-3;j++)o[j]+=c[0][j];return o};
 // mezcla continua entre las tomas CMU según el tramo, el avance por la escala y el cansancio
 const ondaMix=(modo,f)=>{if(TOMAS.length<2)return onda(D[modo],f);const tramo=e.id==='larga'?floor(max(0,f)/7):0;const i0=(idxEsc+tramo)%TOMAS.length,i1=(i0+1)%TOMAS.length;const wMix=cl(.20+.58*cans+.22*(.5+.5*sin(f*.38+idxEsc)),0,1);const a=onda(TOMAS[i0][modo],f),b=onda(TOMAS[i1][modo],f);return a.map((x,j)=>lp(x,b[j],wMix))};
 /** la postura entera en f: b, cuánto baja · q, cuánto cuelga descansando · c, manos cogidas */
 const pose=()=>{const{f,b,q,c}=F,n=floor(f+1e-9),u=cl(f-n),par=((n%2)+2)%2===0,mp=par?'R':'L',mm=OT[mp],t=f-FE,sal=ss(.9,2,t),esc=c*(1-sal),lado=sin(PI*f),des=par?-1:1/* pierna de abajo, la que descansa */;
  // ventanas de cada miembro: subiendo se adelanta la mano; bajando, el pie
  const wm=cl((u-lp(.02,.12,b))/.62),wp=cl((u-lp(.17,.05,b))/.68),mov={['p'+mp]:wp,['m'+mm]:wm};F.mov=mov;
  // ---- tronco: mezcla de tomas reales de la CMU, a los dos lados igual, sobre una postura de escala
  const S=ondaMix('sube',f),B=ondaMix('baja',f),kc=esc*(1-.8*q)*(1-ss(-.3,.9,t)),prop=!D.sube.media,re=sin(F.t*lp(1.7,3.1,cans))*lp(.5,1.25,max(q,cans)),empuja=t>0?ss(0,.8,t)*(1-ss(1.1,2,t)):0;
  for(let j=0;j<NJ;j++)L.set(PIE.subarray(j*4,j*4+4),j*4);
  TJ.forEach((j,i)=>{const v=[0,1,2].map(a=>lp(S[i*3+a],B[i*3+a],b)*kc),b0=[...PIE.subarray(j*4,j*4+4)],w=qm(vq(v),prop?qs(b0,ID,esc*.6):qs(b0,ID,esc));L.set(w,j*4)});
  const gir=(n,x,y,z)=>{const j=J[n]*4;L.set(qm(vq([x,y,z]),[...L.subarray(j,j+4)]),j)};
  /* cadera: sube del lado de la pierna que va por el aire y se vuelve un poco hacia ella; los hombros, al revés; con cansancio se carga más peso */const sw=sin(PI*cl(u))*(par?-1:1)*kc*(D.sube.real?.45:1);const pes=cans*esc;
  gir('root',esc*lp(.10,.02,b)+empuja*.14-q*.05*c+.025*pes,sw*.10,-sw*.10+des*.085*q*c);gir('spine05',empuja*.10+esc*.03+.035*pes,-sw*.07,sw*.07-des*.05*q*c);gir('spine03',empuja*.06+esc*(.04+.03*q)+re*.009+.03*pes,-sw*.09,sw*.06-des*.05*q*c);gir('spine02',-esc*.01+re*.018,-sw*.07,sw*.02);
  // ---- la mirada: a la mano que viene; bajando, por encima del hombro, al pie
  gir('neck01',pt_*.22,yw*.25,0);gir('neck03',pt_*.28,yw*.30,0);gir('head',pt_*.50,yw*.45,-yw*.10);
  // ---- la cadera
  const ox=(lp(S[TJ.length*3],B[TJ.length*3],b)*(D.sube.real?1:.5)*kc+lado*(D.sube.real?.006:.040)*kc)+des*.045*q*c*(1-sal),R=F.R=[ox,altura(f)-(.035*b+.030*q+.014*pes)*esc,lejos(f)+(cos(2*PI*f)*-.012-.030*b-.045*q-.012*pes)*esc+re*.003];
  // hombros: el del brazo que alcanza sube
  for(const l of LA){const k=mov['m'+l],h=k===undefined?.35:lp(-.1,.75,ss(.2,.75,k))*(1-ss(.9,1,k)*.0);gir('clavicle.'+l,0,0,SG[l]*(.16*h*esc+re*.015))}
  for(const l of LA)gir('upperarm01.'+l,-empuja*.25,0,SG[l]*(.05+.36*empuja));
  if(F.mez>0){/* lo que quedaba de cómo venía andando se va comiendo; pies y manos van cada uno a su sitio */const k=ss(0,1,F.mez);for(const j of[...TJ,...M.mL.j,...M.mR.j])L.set(qm(qs(ID,[...dL.subarray(j*4,j*4+4)],k),[...L.subarray(j*4,j*4+4)]),j*4);F.R=mas(R,off,k)}
  E.fk(L,...F.R,G,X);const de_=j=>[X[j*3],X[j*3+1],X[j*3+2]];F.falta=0;
  // ---- piernas
  LA.forEach((l,i)=>{const m=M['p'+l],w=mov['p'+l],s=SG[l],k0=w===undefined?n+1:n,A=suelo(l,k0),en=k0>=1&&k0<=N;let p=A,a,pol=.42,av=0;/* apoyado: el talón baja al cargar y sube al empujar */const carga=k=>k<1||k>N?0:lp(-.10,.10,ss(0,1,(f-k+1.12)/1.3));
   if(w===undefined)a=carga(k0);else{const Bp=suelo(l,n+2),sb=Bp[1]-A[1],dz=Bp[2]-A[2],vz=k0<=0||n+2>N?lp(.45,1,k0<=0?ss(.35,.8,w):1-ss(.3,.8,w)*.75):1;av=sin(PI*w);p=[lp(A[0],Bp[0],ss(.1,.9,w))+s*VP.x(w),A[1]+sb*VP.y(w)+(sb<.12?.10*av*av:0),A[2]+dz*(k0<=0?ss(.35,1,w):ss(.12,.86,w))-VP.z(w)*vz-(n+2>N&&k0<N?.13*sin(PI*cl(w/.75))**2:0)];const a0=carga(k0),a1=carga(n+2);a=lp(a0,a1,ss(0,1,w))+(VP.a(w)-lp(.10,-.10,ss(0,1,w)))*(1-.2*b);pol=.42+.20*av}
   /* recolocarse al llegar andando */const r=F.mez>0&&ya['p'+l];if(r){const k=ss(i?.42:.0,i?.95:.55,1-F.mez);p=mas(L3(r,p,k),[0,.045*sin(PI*k),0])}
   const Q=vq([a,s*-.02*esc,0]),tob=mas(p,rot(Q,m.toca),-1);/* la rodilla no entra en la escala: se abre hacia fuera lo justo. Al salir arriba pasa por dentro, entre los largueros */const I=k=>k>=N?1:0,den=w===undefined?I(k0):lp(I(k0),I(n+2),ss(.14,.50,w));
   F.falta=max(F.falta,dobla(m,G,X,tob,rodilla(m,tob,s,lp(.10,pol,esc),den,k0<1&&w===undefined?0:1),Q));F.toca['p'+l]=w===undefined||w<=0||w>=1?p:null;F.pies[i].de=k0<1||k0>N?cl(a,0,.6):-.10*esc;F['s'+l]=p});
  // ---- brazos: sueltos, como de pie; cogidos, clavados al palo
  for(const l of LA){const m=M['m'+l],w=mov['m'+l],k0=w===undefined?n+5:n+4,A=mano(l,k0),s=SG[l],GR=D.mano[l];let p=A.p,H=[[A.t,1]],o=0;if(w!==undefined){const Bp=mano(l,n+6),d=hypot(...mas(Bp.p,A.p,-1));if(d>.02){const sb=Bp.p[1]-A.p[1],kz=cl(d/.4,.35,1);p=[lp(A.p[0],Bp.p[0],ss(.1,.8,w))+s*VM.x(w)*kz,A.p[1]+sb*VM.y(w),-VM.z(w)*kz];o=ss(0,.16,w)*(1-ss(.86,1,w));if(A.t!==Bp.t)H=[[A.t,1-ss(.2,.75,w)],[Bp.t,ss(.2,.75,w)]]}}
   const suel=c<1?1-ss(l==='L'?.05:.30,l==='L'?.70:1,c):0,fu=max(suel,t>0?ss(l===mano0?.42:.72,l===mano0?1.20:1.62,t):0),hj=m.j[2],w0=de_(hj),Q0=[...G.subarray(hj*4,hj*4+4)],codoL=de_(m.j[1]);
   // la mano rueda sobre el palo lo que pide el antebrazo: primero con una idea del codo, luego con el de verdad
   let Q=null,P=null;const S_=de_(m.j[0]);const kt=t>-1?ss(-.9,.7,t):0;let co=n_([s*lp(.40,.22,kt),lp(-.95,-.75,kt),lp(-.30,-.85,kt)]);for(let v=0;v<2;v++){let C_;if(!v){const x=mas(p,[0,0,-.06]),d=mas(x,S_,-1),r=min(hypot(...d),.50),u_=n_(d),pp=n_(mas(co,u_,-pe(co,u_))),k=(m.l1**2-m.l2**2+r*r)/(2*r);C_=mas(mas(S_,u_,k),pp,sqrt(max(1e-6,m.l1**2-k*k)))}else C_=de_(m.j[1]);
    Q=null;P=[0,0,0];for(const[ti,pe_]of H){const g_=GR[ti],d=mas(C_,p,-1),c0=g_.codo;let r;if(ti==='trav'){let a=atan2(d[1],-d[2])-atan2(c0[1],-c0[2]);r=qeje(1,0,0,cl(a,-1.0,1.0)*.92)}else{let a=atan2(d[0],-d[2])-atan2(c0[0],-c0[2]);r=qeje(0,1,0,-cl(a,-.9,.9)*.92);/* el puño se ladea en el palo cuando el brazo viene de arriba o de abajo */const h_=n_([d[0],0,d[2]]),ti_=atan2(d[1],hypot(d[0],d[2]))-atan2(c0[1],hypot(c0[0],c0[2]));r=qm(vq([h_[2]*-cl(ti_,-.9,.9)*.8,0,h_[0]*cl(ti_,-.9,.9)*.8]),r)}const q_=qm(r,g_.q),pp=rot(r,g_.p);Q=Q?qs(Q,q_,pe_):q_;P=mas(P,pp,pe_)}
    /* abierta, la muñeca se echa un poco atrás */const meta=mas(mas(p,P),[0,.006*o,-.016*o]);let mt=meta,Qf=Q,plo=co;if(fu>0){const k=1-fu;mt=mas(L3(w0,meta,k),t>0?[-s*.05*sin(PI*k),.25*sin(PI*k),.03*sin(PI*k)]:[0,.02*sin(PI*k),-.05*sin(PI*k)]);Qf=qs(Q0,Q,k);plo=n_(L3(n_(mas(codoL,L3(S_,w0,.5),-1)),co,k))}
    const fa=dobla(m,G,X,mt,plo,Qf);if(v&&fu<.01&&o<.01)F.falta=max(F.falta,fa)}
   const ag=(1-ss(.10,.75,fu));F.agarre[l]=ag*(1-o);F.abre=F.abre||{};F.abre[l]=max(o,fu>0?sin(PI*fu)*.6:0);F.tipo=F.tipo||{};F.tipo[l]=H.length>1&&H[1][1]>.5?H[1][0]:H[0][0];F.obra=F.obra||{};F.obra[l]=1-ss(.3,1,fu);F.toca['m'+l]=fu<=0&&o<=0?{p,t:F.tipo[l]}:null}
  locales(G,L);for(let i=0;i<4;i++)L[i]=G[i]};
 const RZ=-.092;/** hacia dónde sale la rodilla: th, lo que se abre de por sí; no pasa de RZ hacia la escala */const rodilla=(m,tob,s,th,den,pon)=>{const a=m.j[0]*3,S=[X[a],X[a+1],X[a+2]];let v=mas(tob,S,-1);const R=min(hypot(...v),(m.l1+m.l2)*.997);v=n_(v);const k=(m.l1**2-m.l2**2+R*R)/(2*R),h=sqrt(max(1e-7,m.l1**2-k*k)),pf=n_(mas([0,0,1],v,-v[2])),po=X_(v,pf).map(x=>x*(X_(v,pf)[0]*s>0?1:-1)),cz=S[2]+v[2]*k,c=(RZ-cz)/(h*pf[2]),t0=pon?acos(cl(c,.12,1)):0,x=th-t0,tq=t0+(x+sqrt(x*x+.006))/2/* el mayor de los dos, sin esquina */,t=lp(tq,.04,den);return mas(pf.map(x=>x*cos(t)),po,sin(t))};
 const mano0=((FE%2)+2)%2===0?'L':'R';
 const mundo=()=>{/* de la escala al mundo */const y=qeje(0,1,0,g);const Gw=F.Gw??=new Float32Array(NJ*4),Xw=F.Xw??=new Float32Array(NJ*3),q=[0,0,0,1];for(let j=0;j<NJ;j++){qmul(Gw,j*4,y,0,G,j*4);const v=al([X[j*3],X[j*3+1],X[j*3+2]]);Xw.set(v,j*3)}};
 F.sitio=al;F.dentro=del;
 F.manos=so=>{for(const l of LA){const m=so.mano?.[l];if(!m)continue;const g_=D.mano[l][F.tipo[l]],k=F.abre[l],h=m.hE??=new Float32Array(20);for(let i=0;i<20;i++)h[i]=lp(g_.h[i],g_.a[i],k);m.h=h;m.hk=F.obra[l];m.prisa=22}};
 F.sueltaManos=so=>{for(const l of LA)if(so.mano?.[l]){so.mano[l].h=null;so.mano[l].hk=0}};
 F.vuelca=c=>{const r=al(F.R),y0=r[1]-.95;c.x=r[0];c.z=r[2];c.ys=c.y=y0;c.g=g;c.ox=c.oz=0;c.oy=.95;c.L.set(L);c.G.set(F.Gw);for(let j=0;j<NJ;j++){c.X[j*3]=F.Xw[j*3]-c.x;c.X[j*3+1]=F.Xw[j*3+1]-y0;c.X[j*3+2]=F.Xw[j*3+2]-c.z}c.vx=c.vz=0;c.pies?.forEach((q,i)=>{q.on=-1;q.ult=null;q.de=F.pies[i].de});return c};
 F.paso=(dt,quiero=0,{cansa=0,prisa=1}={})=>{F.eventos.length=0;F.t+=dt;cans=cansa;const f0=F.f;if(F.mez>0)F.mez=max(0,F.mez-dt/.62);
  if(F.c<1){/* coger la escala: una mano, luego la otra */F.c=min(1,F.c+dt/(desde==='arriba'?.01:.78));if(desde!=='arriba'&&F.c<.72){pose();mundo();return F}}
  const zi=F.f<-.001,zs=F.f>FE+.001,q=abs(quiero)<.12?0:quiero;if(q)F.sent=q>0?1:-1;F.sent??=desde==='arriba'?-1:1;
  /* pausa corta para tomar aire cuando va cansado subiendo (se detiene clavado en un peldaño entero y vuelve a arrancar suave) */
  if(pauT>0){pauT=max(0,pauT-dt);if(q<=0)pauT=0}
  else if(cans>.42&&q>0&&!zi&&!zs&&F.f>3.5&&F.f<FE-2.2&&F.f-pauF>6.5&&abs(F.f-round(F.f))<.09){pauF=round(F.f);pauT=.52+.32*cans}
  enPausa=pauT>0;F.pausa=enPausa;
  /* arrancar y salir se hacen de una vez: nadie se queda a medias en el borde */let s=enPausa?0:q;if(!q&&!enPausa&&(zi||zs))s=F.sent;if(!s&&abs(F.f-round(F.f))>.004)s=0;
  /* cadencia con peso: más lento arriba y con ligero tirón en el medio paso cuando va cansado */
  const cad=1-.13*cans*sin(PI*cl(F.f-floor(F.f)));
  const pr=(zi?RITMO.entra:zs?RITMO.sale:(q||F.sent)>0?RITMO.sube*prisa:RITMO.baja*prisa)/pa*(1-(1-RITMO.cansado)*cansa)*cad,en=cl(abs(F.f-(zs?FI:zi?-1:F.f+9))/.35,.12,1);let vo;
  if(s)vo=s*pr*((zs&&s>0)||(zi&&s<0)?en:1);else{/* se para en el travesaño que viene, no a medio aire */if(F.meta==null){const d=F.sent,x=max(0,F.v*d);F.meta=d>0?Math.ceil(F.f+x/8-.02):floor(F.f-x/8+.02);F.kp=cl(x/max(.05,abs(F.meta-F.f))*1.05,6.5,8.4)}/* frena justo: ni se pasa ni vuelve */vo=0}if(s)F.meta=null;
  /* la velocidad, con peso: arranca y para sin tirón */if(s){const w=7.5;va+=(w*w*(vo-F.v)-2*w*va)*dt;F.v+=va*dt}else{const k=F.kp;va=k*k*(F.meta-F.f)-2*k*F.v;F.v+=va*dt;va=0}F.f=cl(F.f+F.v*dt,-1,FI);if(!s&&F.meta!=null&&abs(F.f-F.meta)<.003&&abs(F.v)<.03){F.f=F.meta;F.v=va=0}
  F.b+=((F.v<-.15?1:F.v>.15?0:F.b)-F.b)*(1-exp(-dt*4.5));F.quieto=!s&&abs(F.v)<.25?F.quieto+dt:0;const qo=F.quieto>.12?1:0;F.q0=(F.q0??0)+(qo-(F.q0??0))*(1-exp(-dt*(qo?3.0:7)));F.q+=(F.q0-F.q)*(1-exp(-dt*(qo?3.4:9)));
  // la mirada, con muelle
  const n=floor(F.f+1e-6),par=((n%2)+2)%2===0,sm=par?1:-1/* mano que va a volar */,des=F.f>FE-.6?ss(FE-.6,FE+.4,F.f):0,ar=lp(-.42,.05,des)*F.c,ab=.62*(1-ss(FE+1.4,FI,F.f)*.55),oc=F.q*sin(F.t*.45)*.16,yo=lp(sm*.13*(1-des),-sm*.42,F.b)*(F.f<=-1?0:1)*F.c+oc,po=lp(ar,ab,F.b)*lp(1,.35,F.q);
  {const k=6.5,ay=k*k*(yo-yw)-2*k*vy_,ap=k*k*(po-pt_)-2*k*vp_;vy_+=ay*dt;yw+=vy_*dt;vp_+=ap*dt;pt_+=vp_*dt}
  const ta=F.antes_||{};pose();mundo();for(const k of['mL','mR','pL','pR']){const x=F.mov[k],o=x===undefined||x<=0||x>=1;if(ta[k]===false&&o){const m=k[0]==='m',p=m?F.toca[k]?.p:F.toca[k];if(p)F.eventos.push({q:m?'mano':p[1]<.01||F.f>FE+.9?'suelo':'pie',l:k[1],p:al(p)})}ta[k]=o}F.antes_=ta;
  if(F.f<=-1&&F.v<=0&&f0>-1||F.f<=-1&&F.sent<0&&F.c>=1)F.fin='abajo';else if(F.f>=FI-.002&&F.sent>0)F.fin='arriba';return F};
 // al empezar: la diferencia con cómo venía andando
 if(desde==='arriba')F.c=1;pose();if(de){const r=del([de.x+0,de.ys,de.z]),da=atan2(sin(de.g-g),cos(de.g-g)),qy=qeje(0,1,0,da),s_=sin(da),c_=cos(da),Xd=j=>[r[0]+de.X[j*3]*cg-de.X[j*3+2]*sg,r[1]+de.X[j*3+1],r[2]+de.X[j*3]*sg+de.X[j*3+2]*cg];const Lw=de.L.slice();Lw.set(qm(qy,[...de.L.subarray(0,4)]),0);for(let j=0;j<NJ;j++)dL.set(qm([...Lw.subarray(j*4,j*4+4)],qi([...L.subarray(j*4,j*4+4)])),j*4);for(let j=0;j<NJ;j++)if(dL[j*4+3]<0)for(let k=0;k<4;k++)dL[j*4+k]*=-1;off=mas(Xd(0),F.R,-1);const qw=qeje(0,1,0,-g);for(const l of LA){const m=M['p'+l],j=m.j[2];ya['p'+l]=mas(Xd(j),rot(qm(qw,[...de.G.subarray(j*4,j*4+4)]),m.toca));ya['p'+l][1]=max(ya['p'+l][1],desde==='arriba'?e.alto:0)}F.mez=1;pose()}
 mundo();return F}
/** Subirse a un bordillo a pulso (de 1,15 a 1,30 m): colgarse, codos arriba, rodilla y de pie. Movimiento de Mesh2Motion (CC0), con las palmas clavadas en el filo.
 *  b = {filo:[x,y,z] (el canto, delante de él), suelo (altura de donde sale), mira (rumbo, hacia dentro)}. Se usa igual que escala(): paso(dt) · vuelca(c) · manos(so) · fin 'arriba'. Hay que estar a B.lejos metros del canto, de cara */
export function bordillo(E,D,b,{ritmo=1.45,de=null}={}){const A=D.alza,W=NJ*4+3,T=D.bin,M=miembros(E,D.suela),L=new Float32Array(NJ*4),G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),Gw=new Float32Array(NJ*4),Xw=new Float32Array(NJ*3),g=b.mira,sg=sin(g),cg=cos(g),[,FY,FZ]=A.filo.slice(-3),H=b.filo[1]-b.suelo,alF=v=>[b.filo[0]+v[0]*cg+(v[2]-FZ)*sg,b.filo[1]+v[1],b.filo[2]-v[0]*sg+(v[2]-FZ)*cg],dL=new Float32Array(NJ*4),ID=[0,0,0,1];let off=[0,0,0],mez=0;
 const F={f:12/* antes solo se agacha */,fin:null,eventos:[],L,G,X,Gw,Xw,R:[0,0,0],g,lejos:FZ-T[12*W+NJ*4+2]/8000,toca:{},pies:LA.map(()=>({de:0})),v:0,falta:0};
 /* cuándo está puesta cada mano, del propio movimiento: [desde, hasta], con su entrada y su salida */const puesta=(l,f)=>{let w=0;for(const[n,a,z]of A.fijo)if(n==='m'+l)w=max(w,ss(a-9,a,f)*(1-ss(z,z+9,f)));/* entre un apoyo y otro no suelta */return f>28&&f<92?1:w};
 const pose=()=>{const f=cl(F.f,0,A.n-1.001),i=floor(f),u=f-i,o=i*W;for(let j=0;j<NJ;j++){const q=[0,1,2,3].map(k=>lp(T[o+j*4+k],T[o+W+j*4+k],u));qnor(q,0);L.set(mez>0?qm(qs(ID,[...dL.subarray(j*4,j*4+4)],ss(0,1,mez)),q):q,j*4)}
  const c=[0,1,2].map(k=>lp(T[o+NJ*4+k],T[o+W+NJ*4+k],u)/8000);c[1]+=(1.28-H)*(1-ss(12,28,f));F.R=mez>0?mas(c,off,ss(0,1,mez)):c;E.fk(L,...F.R,G,X);const de_=j=>[X[j*3],X[j*3+1],X[j*3+2]];F.falta=0;
  for(const l of LA){const m=M['m'+l],w=puesta(l,f),hj=m.j[2],p=de_(hj),Q=[...G.subarray(hj*4,hj*4+4)];F.toca['m'+l]=null;if(w>0){/* el talón de la mano en el canto y los dedos por encima */const x=SG[l]*.27,t=[x,FY+.045,lp(FZ-.02,max(p[2],FZ+.02),ss(50,80,f))],q=mas(L3(p,t,w),[0,0,0]);const S_=de_(m.j[0]),C_=de_(m.j[1]);F.falta=max(F.falta,w>=1?dobla(m,G,X,q,[SG[l]*.75,-.25,-.70],Q):(dobla(m,G,X,q,[SG[l]*.75,.10,-.75],Q),0));if(w>=1)F.toca['m'+l]={p:t}}}
  /* ningún pie por debajo de lo que pisa */for(const l of LA){const m=M['p'+l],j=m.j[2],p=de_(j),Q=[...G.subarray(j*4,j*4+4)],b0=mas(p,rot(Q,m.bola)),t0=mas(p,rot(Q,mas(m.bola,[0,.012,-.175]))),y=min(b0[1],t0[1]),dentro=b0[2]>FZ+.02,s=dentro?.0:-H,d=s-y;if(d>0&&(dentro?f>70:f<40)||f>126&&abs(d)<.12){const S_=de_(m.j[0]),K=de_(m.j[1]);dobla(m,G,X,mas(p,[0,f>126?d*lp(d>0?1:0,1,ss(126,140,f)):d,0]),mas(K,L3(S_,p,.5),-1),Q)}}
  locales(G,L);for(let k=0;k<4;k++)L[k]=G[k];const y=qeje(0,1,0,g);for(let j=0;j<NJ;j++){qmul(Gw,j*4,y,0,G,j*4);Xw.set(alF(de_(j)),j*3)}};
 F.sitio=alF;F.manos=so=>{for(const l of LA){const m=so.mano?.[l];if(m){m.agarra=0;m.abierta=puesta(l,F.f)*.8}}};F.sueltaManos=so=>{for(const l of LA)if(so.mano?.[l])so.mano[l].abierta=0};
 F.vuelca=c=>{const r=alF(F.R),y0=r[1]-.95;c.x=r[0];c.z=r[2];c.ys=c.y=y0;c.g=g;c.ox=c.oz=0;c.oy=.95;c.L.set(L);c.G.set(Gw);for(let j=0;j<NJ;j++){c.X[j*3]=Xw[j*3]-c.x;c.X[j*3+1]=Xw[j*3+1]-y0;c.X[j*3+2]=Xw[j*3+2]-c.z}c.vx=c.vz=0;c.pies?.forEach(q=>{q.on=-1;q.ult=null;q.de=0});return c};
 const ev=[[15,'mano','R'],[28,'mano','L'],[94,'pie','R'],[124,'pie','L']];F.paso=dt=>{F.eventos.length=0;const a=F.f;if(mez>0)mez=max(0,mez-dt/.4);F.f=min(A.n-1.001,F.f+dt*A.fps*ritmo*(F.f>28&&F.f<60?.85:1));for(const[t,q,l]of ev)if(a<t&&F.f>=t)F.eventos.push({q,l,p:alF([SG[l]*.27,FY,FZ])});pose();if(F.f>=A.n-1.01)F.fin='arriba';return F};
 pose();if(de){const p=alF(F.R);const da=atan2(sin(de.g-g),cos(de.g-g)),q0=qm(qeje(0,1,0,da),[...de.L.subarray(0,4)]);for(let j=0;j<NJ;j++){const q=qm(j?[...de.L.subarray(j*4,j*4+4)]:q0,qi([...L.subarray(j*4,j*4+4)]));if(q[3]<0)for(let k=0;k<4;k++)q[k]*=-1;dL.set(q,j*4)}const d=[de.x+de.X[0]-p[0],de.ys+de.X[1]-p[1],de.z+de.X[2]-p[2]];off=[d[0]*cg-d[2]*sg,d[1],d[0]*sg+d[2]*cg];mez=1;pose()}
 return F}
