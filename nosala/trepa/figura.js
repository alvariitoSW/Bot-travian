// El cuerpo que trepa. Ningún actor lo grabó: es nuestro. Las posturas están dibujadas a mano en posturas.js; aquí se unen, se ajustan a la piedra que toca
// y se clavan manos y pies donde de verdad agarran. Pone los giros y los sitios de las 21 articulaciones (cuerpo.js) para que las dibuje motor.js y las siga la capa.
import {J,NJ,PA,qmul,qinv,qnor,qrot,qeje,slerp} from '../cuerpo.js';import {CANAL,BASE,JUGADA,VUELTA} from './posturas.js';
const {hypot,sin,cos,max,min,sqrt,exp,abs,PI,atan2}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],n_=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],L3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],di=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const terna=(d,h)=>{h=n_(mas(h,d,-pe(h,d)));return[d,h,X_(d,h)]};
const cuat=([a,b,c])=>{const t=a[0]+b[1]+c[2];let q;if(t>0){const s=sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}qnor(q,0);return q};
const giro=(d0,h0,d1,h1)=>{const a=cuat(terna(d0,h0)),b=cuat(terna(d1,h1)),r=[0,0,0,1],o=[0,0,0,1];qinv(r,0,a,0);qmul(o,0,b,0,r,0);return o},rot=(q,v)=>{const o=[0,0,0];qrot(o,0,q,0,...v);return o},qm=(a,b)=>{const o=[0,0,0,1];qmul(o,0,a,0,b,0);return o};
const PUNO={L:[.012,-.061,.073],R:[-.012,-.061,.073]},EJE={L:n_([-.503,.583,.637]),R:n_([.503,.583,.637])},ORIG=.95,OTRO={L:'R',R:'L'},LAT={x:1,rol:1,gir:1,lad:1,tor:1,cx:1},LUG={ka:'k',kb:'k',ha:'h',hb:'h'};
// una jugada → curvas suaves por canal, con los extremos parados
const curva=(k,c,fin)=>{const P=k.filter(e=>e[1][c]!==undefined).map(e=>[e[0],e[1][c]]);if(!P.length)return null;if(P[0][0]>0)P.unshift([0,0]);if(P.at(-1)[0]<1)P.push([1,fin?1:0]);const n=P.length,m=P.map((p,i)=>{if(!i||i===n-1)return 0;const a=(p[1]-P[i-1][1])/(p[0]-P[i-1][0]),b=(P[i+1][1]-p[1])/(P[i+1][0]-p[0]);return a*b<=0?0:2*a*b/(a+b)*.5+(a+b)*.25});
 return t=>{let i=0;while(i<n-2&&t>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],u=cl((t-P[i][0])/h),u2=u*u,u3=u2*u;return P[i][1]*(2*u3-3*u2+1)+m[i]*h*(u3-2*u2+u)+P[i+1][1]*(3*u2-2*u3)+m[i+1]*h*(u3-u2)}};
const cose=o=>{for(const j of Object.values(o))if(j.k){j.c={};for(const c of CANAL){const f=curva(j.k,c,c==='s');if(f)j.c[c]=f}}};cose(JUGADA);cose(VUELTA);
/** E = esqueleto del banco; W = mundo (trepa.js) */
export function figura(E,W){const C=E.C,en=j=>[C[j*3],C[j*3+1],C[j*3+2]],G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),L=new Float32Array(NJ*4),dQ=new Float32Array(NJ*4),q4=[0,0,0,1],r4=[0,0,0,1],de=j=>[X[j*3],X[j*3+1],X[j*3+2]];
 const MI={};for(const[s,a,b,c]of[['mL','upperarm01.L','lowerarm01.L','wrist.L'],['mR','upperarm01.R','lowerarm01.R','wrist.R'],['pL','upperleg01.L','lowerleg01.L','foot.L'],['pR','upperleg01.R','lowerleg01.R','foot.R']]){const j=[a,b,c].map(k=>J[k]),A=mas(en(j[1]),en(j[0]),-1),B=mas(en(j[2]),en(j[1]),-1);MI[s]={j,l1:hypot(...A),l2:hypot(...B),A:n_(A),B:n_(B),h:s[0]==='m'?n_(X_(A,B)):[1,0,0]}}
 const BOLA={L:mas([.248,.004,.075],en(J['foot.L']),-1),R:mas([-.179,.004,.075],en(J['foot.R']),-1)},LA=MI.mL.l1+MI.mL.l2,LP=MI.pL.l1+MI.pL.l2;
 const quiet=()=>({p:null,de:null,ya:null,t:1,T:.16,arco:.07});
 const b={G,X,L,R:[0,0,0],v:[0,0,0],g:0,t:0,al:0,eventos:[],m:{L:quiet(),R:quiet()},p:{L:quiet(),R:quiet()},mez:0,off:[0,0,0],fa:0,co:{L:0,R:0},cp:{L:0,R:0},va:null,lado:'L',seg:0};
 const izq=g=>[cos(g),0,-sin(g)],fre=g=>[sin(g),0,cos(g)];
 const pon=(j,x,y,z,a)=>{qmul(L,j*4,qeje(x,y,z,a),0,L,j*4);qnor(L,j*4)};
 const fk=()=>{const l0=L.slice(0,4);qmul(L,0,qeje(0,1,0,b.g),0,L,0);E.fk(L,...b.R,G,X);for(let i=0;i<4;i++)L[i]=l0[i]};
 // la punta de un miembro al sitio «meta», con el codo o la rodilla hacia polo. Cambia G y X, y deja L al día
 const ult={},Gu={},antes_=s=>ult[s]?mas(ult[s],b.R):de(MI[s].j[2]);b.olvida=()=>{for(const k in ult){delete ult[k];delete Gu[k]}};
 const miembro=(s,meta,polo,Gf)=>{if(ult[s]&&b.dt){const w_=mas(ult[s],b.R),d=di(meta,w_),v=11*b.dt;if(d>v)meta=L3(w_,meta,v/d)}const D=MI[s],[a,m_,f_]=D.j,S=de(a);let v=mas(meta,S,-1);const R=min(hypot(...v),(D.l1+D.l2)*.995);v=n_(v);const p=n_(mas(polo,v,-pe(polo,v))),k=(D.l1**2-D.l2**2+R*R)/(2*R),h=sqrt(max(1e-6,D.l1**2-k*k)),m=mas(mas(S,v,k),p,h),f=mas(S,v,R),H=s[0]==='m'?n_(X_(mas(m,S,-1),mas(f,m,-1))):n_(X_(mas(f,m,-1),mas(m,S,-1)));
  const Qa=giro(D.A,D.h,n_(mas(m,S,-1)),H),Qb=giro(D.B,D.h,n_(mas(f,m,-1)),H);G.set(Qa,a*4);G.set(Qb,m_*4);if(Gf)G.set(Gf,f_*4);else{const l=L.slice(f_*4,f_*4+4);qmul(G,f_*4,Qb,0,l,0)}X.set(m,m_*3);X.set(f,f_*3);
  for(const j of[a,m_,f_]){qinv(r4,0,G,PA[j]*4);qmul(L,j*4,r4,0,G,j*4);qnor(L,j*4)}ult[s]=mas(f,b.R,-1);Gu[s]=G.slice(f_*4,f_*4+4);return f};
 // giro de la mano cogida a un filo: n hacia fuera de la pared; ele = cuánto miran los dedos hacia arriba (0: palma apoyada encima)
 const giroMano=(s,g,ele)=>{const i=izq(g),f=fre(g),o=n_([f[0]*cos(ele),sin(ele),f[2]*cos(ele)]),e=s==='L'?i.map(x=>-x):i;return giro(EJE[s],n_(PUNO[s]),e,o)};
 const muneca=(s,p,Q)=>mas(p,rot(Q,PUNO[s]),-1);
 const lleva=(o,p,T,arco,w=1)=>{if(o.p&&di(o.p,p)<.004){o.w=w;return}o.de=o.ya||o.p||p;o.p=p;o.t=0;o.T=T;o.arco=arco;o.w=w};
 const avanza=(o,dt,fuera)=>{if(!o.p)return null;if(o.t<1){o.t=min(1,o.t+dt/o.T);const k=ss(0,1,o.t),a=4*o.t*(1-o.t)*o.arco;o.ya=mas(L3(o.de,o.p,k),fuera,a);if(o.t>=1)o.toca=true}else o.ya=o.p;return o.ya};
 const pisar=(s,R,g,n,extra=0)=>{const i=izq(g),l=(s==='L'?1:-1),x=R[0]+i[0]*l*(.16+extra*.05),z=R[2]+i[2]*l*(.16+extra*.05),nf=[-n[0],0,-n[1]];let mj=null,mv=9;const yi=R[1]-.50-extra;
  for(const h of W.H){if(h.rota||h.n[0]*n[0]+h.n[1]*n[1]<.9)continue;const d=(R[0]-h.a[0])*n[0]+(R[2]-h.a[2])*n[1];if(d<.02||d>.75||h.y>R[1]-.30||h.y<R[1]-.80)continue;const u=(x-h.a[0])*h.t[0]+(z-h.a[2])*h.t[1],k=cl(u,.05,h.L-.05);if(abs(u-k)>.14)continue;const v=abs(h.y-yi)+abs(u-k);if(v<mv&&v<.30){mv=v;mj={p:[h.a[0]+h.t[0]*k-h.n[0]*.03,h.y+.012,h.a[2]+h.t[1]*k-h.n[1]*.03],a:.12}}}
  if(mj)return mj;for(const y of[yi,yi-.12,yi+.12]){const r=W.rayo([x,y,z],nf,.85,true);if(r!==null)return{p:[x+nf[0]*(r-.035),y,z+nf[2]*(r-.035)],a:-.38}}return null};
 /** guarda la diferencia con lo que se veía, para que el cambio no dé un salto */
 b.desde=(L0,R0)=>{for(let j=0;j<NJ;j++){qinv(r4,0,L,j*4);qmul(q4,0,L0,j*4,r4,0);qnor(q4,0);dQ.set(q4,j*4)}b.off=mas(R0,b.R,-1);b.mez=1};
 const suaviza=dt=>{if(b.mez<.004){b.mez=0;return}b.mez*=exp(-dt*11);for(let j=0;j<NJ;j++){slerp(q4,0,[0,0,0,1],0,dQ,j*4,b.mez);qmul(L,j*4,q4,0,L,j*4);qnor(L,j*4)}};
 b.funde=(P,c,dt)=>{if(!b.sale)return;b.sale*=exp(-dt*9);if(b.sale<.004){b.sale=0;return}for(let j=0;j<NJ;j++){slerp(q4,0,[0,0,0,1],0,dQ,j*4,b.sale);qmul(P,j*4,q4,0,P,j*4);qnor(P,j*4)}c.oy+=b.off[1]*b.sale};
 b.deja=(P,y)=>{for(let j=0;j<NJ;j++){qinv(r4,0,P,j*4);qmul(q4,0,L,j*4,r4,0);qnor(q4,0);dQ.set(q4,j*4)}b.off=[0,cl(b.R[1]-y,-.5,.3),0];b.sale=1};
 b.entra=(c)=>{for(const[s,D]of Object.entries(MI)){const j=D.j[2],r=X_r(c),l=[c.X[j*3]-r[0],c.X[j*3+1]-c.oy,c.X[j*3+2]-r[1]];ult[s]=l;Gu[s]=c.G.slice(j*4,j*4+4)}b.L0=c.L.slice();b.R0=[c.x+X_r(c)[0],c.ys+c.oy,c.z+X_r(c)[1]];b.R=[...b.R0];b.v=[0,0,0];b.g=c.g;b.pri=true;for(const c of MID){EST[c].o=EST[c].v=EST[c].u=0};for(const s of['L','R']){b.m[s]=quiet();b.p[s]=quiet()}};
 b.aterriza=k=>{b.ate={t:0,k}};b.equilibrio=(P,c,k,e,dt=1/60)=>{if(b.ate){const a=b.ate;a.t+=dt;const q=a.k*(a.t<.09?ss(0,.09,a.t):1-ss(.12,.55,a.t));if(a.t>.55)b.ate=null;c.hunde=(c.hunde||0)+q;c.oy-=q;for(const j of[1,2,3])gir(P,j,1,0,0,q*.55)}if(k>.01){for(const[s,g]of[['L',1],['R',-1]])for(const n of['upperarm01.','lowerarm01.']){const j=J[n+s];slerp(q4,0,P,j*4,[0,0,0,1],0,k*(n[0]==='u'?.80:.6));P.set(q4,j*4)}for(const j of[1,2,3])gir(P,j,0,0,1,-e*.16*k);gir(P,J['clavicle.L'],0,0,1,(.12+e*.22)*k);gir(P,J['clavicle.R'],0,0,1,(-.12+e*.22)*k)}};
 const gir=(P,j,x,y,z,a)=>{qmul(P,j*4,qeje(x,y,z,a),0,P,j*4);qnor(P,j*4)};
 const X_r=c=>{const s=sin(c.g),k=cos(c.g);return[c.ox*k+c.oz*s,-c.ox*s+c.oz*k]};
 // ---- lo que hay en cada mano: el sitio y cómo se coge
 const sobre=(h,u)=>[h.a[0]+h.d3[0]*u,h.a[1]+h.d3[1]*u,h.a[2]+h.d3[2]*u];b.sobre=sobre;
 const canto=(h,u,s,g)=>{const i=izq(g),sg=(i[0]*h.t[0]+i[2]*h.t[1])>=0?1:-1,k=cl(u+(s==='L'?1:-1)*sg*min(.19,h.L*.5-.055),.05,h.L-.05),p=sobre(h,k);return[p[0]+h.n[0]*.018,p[1]+.018,p[2]+h.n[1]*.018]};b.sitio=canto;
 const manoEn=(s,e,o)=>giro(EJE[s],n_(PUNO[s]),n_(e),n_(o));
 /* cómo mira la mano según de qué se cuelga */
 const cogida=(tipo,s,g,ele)=>{const i=izq(g),f=fre(g),sg=s==='L'?1:-1;if(tipo==='cuerda')return manoEn(s,[i[0]*-sg*.18,1,i[2]*-sg*.18],[f[0]-i[0]*sg*.35,.25,f[2]-i[2]*sg*.35]);if(tipo==='barra')return manoEn(s,[-f[0]*sg,0,-f[2]*sg].map((x,q)=>x*sg*(1)),[i[0]*-sg*.30,1,i[2]*-sg*.30]);
  if(tipo==='rendija')return manoEn(s,[i[0]*-sg*.2+f[0]*.0,.25,i[2]*-sg*.2],[f[0]*.55,.85,f[2]*.55]);if(tipo==='gatera')return manoEn(s,i.map(x=>-x*sg),[f[0],-.35,f[2]]);if(tipo==='chimenea')return manoEn(s,i.map(x=>-x*sg),[-f[0]*.7,-.7,-f[2]*.7]);return giroMano(s,g,ele)};
 const M=b.m,P=b.p,ro={L:null,R:null};
 // ---- mezcla sin saltos: al cambiar de jugada se guarda la diferencia y se va comiendo sola
 const EST={},pose={},MID=[...['x','y','z','pit','rol','gir','cur','lad','tor','cx','cy'],'kL','kR','hL','hR'];for(const c of MID){EST[c]={o:0,v:0,u:0,w:0};pose[c]=0}b.pose=pose;const RR=[0,1,2].map(()=>({o:0,v:0,u:0}));
 const junta=(e,x,dt,cor,la)=>{const vx=dt>0?(x-(e.x??x))/dt:0;if(cor){e.o=e.u-x;e.v=0}e.x=x;const j=e.v+e.o*la,ex=exp(-la*dt);e.o=(e.o+j*dt)*ex;e.v=(e.v-la*j*dt)*ex;return e.u=x+e.o};
 const eval_=(tb,t,sg,o={})=>{for(const c of MID)o[c]=o[c]||0;for(const c in tb){const x=tb[c](t);if(c==='s'||c==='gi'){o[c]=x;continue}if(LAT[c])o[c]+=x*sg;else if(LUG[c])o[LUG[c]+((c[1]==='a')===(sg>0)?'L':'R')]+=x;else o[c]+=x}return o};
 const cero=(fam,sg)=>{const o={};for(const c of MID)o[c]=0;for(const c in BASE[fam]){const x=BASE[fam][c];if(LUG[c])o[LUG[c]+((c[1]==='a')===(sg>0)?'L':'R')]+=x;else o[c]+=LAT[c]?x*sg:x}return o};
 const vuelaM=(o,A,B,k,arco,n)=>{const q=k*k*(3-2*k),a=4*k*(1-k);return[lp(A[0],B[0],q)+n[0]*a*arco,lp(A[1],B[1],q)+a*arco*.45,lp(A[2],B[2],q)+n[1]*a*arco]};
 const haz=(q,o)=>{b.va={q,...o,j:JUGADA[q],T:o.T||JUGADA[q].T,t:0,ev:{}};b.cor=true;b.fam=null};b.haz=haz;
 const paredEs=h=>h?.libre||h?.tipo==='relieve'&&false?'libre':'canto';
 /** un paso: s = trepador; c = el cuerpo de mov.js, que se deja listo para dibujar */
 b.paso=(dt,s,c)=>{b.t+=dt;b.dt=dt;b.eventos.length=0;const e=s.est,k=x=>1-exp(-dt*x),cans=ss(.35,0,s.fuerza),I_=()=>izq(b.g);let fam=null,sg=b.lado==='L'?1:-1,A0=null,A1=null,gm=b.g,n=s.h?.n||b.n||[0,1],O=null,base,manos={L:null,R:null},libreM={L:null,R:null},Q={L:null,R:null},pies={L:null,R:null},aire=false,ele=.42,t=0,la=13;
  const lado=x=>x==='a'?b.lado:OTRO[b.lado];
  // ---- qué está pasando → qué jugada
  if(b.pri){b.va=null;b.fam=null;b.vp=null}
  if(e==='pasa'&&b.vp!==s.va){const v=b.vp=s.va,dx=v.dx,dy=v.a[1]-v.de[1],en=v.modo==='enfrente',sal=v.modo==='salto';b.lado=abs(dx)>.10?(dx>0?'R':'L'):OTRO[b.lado];const q=en?'enfrente':sal?(abs(dx)>abs(dy)*.9?'saltolado':'salto'):abs(dx)>abs(dy)*1.15?'lado':dy>=0?'sube':'baja';haz(q,{h0:v.h0,u0:s.u,h1:v.h,u1:v.u,g0:v.g0,g1:atan2(-v.h.n[0],-v.h.n[1]),T:v.T})}
  else if(e==='cuelga'&&b.ve!=='cuelga'){const v=b.va;if(!(v&&v.h1===s.h&&v.t>v.T*.55)){if(b.ve==='vuela'){b.lado=b.ulado||'R';haz(b.largo?'llegauna':'llega',{h0:s.h,u0:s.u,h1:s.h,u1:s.u,g0:s.g,g1:s.g});b.eventos.push('golpe')}else b.va=null}}
  else if(e==='cuelga'){if(s.resb>1&&b.va?.q!=='resbala')haz('resbala',{h0:s.h,u0:s.u,h1:s.h,u1:s.u,g0:s.g,g1:s.g});else if(s.estira>.55&&b.va?.q!=='estira')haz('estira',{h0:s.h,u0:s.u,h1:s.h,u1:s.u,g0:s.g,g1:s.g});else if(!b.va&&!s.lado&&s.pies!==false){b.des=(b.des||0)+dt;if(b.des>4.5){b.des=-3;b.lado=OTRO[b.lado];haz('sacude',{h0:s.h,u0:s.u,h1:s.h,u1:s.u,g0:s.g,g1:s.g})}}}
  if((e==='alza'||e==='baja')&&b.ve!==e){const z=s.alz;haz(e==='alza'?'alza':'descuelga',{h0:z.h,u0:z.u??s.u,h1:z.h,u1:z.u??s.u,g0:e==='baja'?z.g0:s.g,g1:atan2(-z.h.n[0],-z.h.n[1]),T:z.T})}
  if(['cuerda','barra','rendija','gatera','chimenea'].includes(e))b.va=null;if(b.va&&(s.lado||e==='vuela'||e==='cae'||e==='mal')&&!(e==='pasa'))b.va=null;if(b.ve!==e){b.cor=true;b.des=0}b.ve=e;
  const v=b.va;sg=b.lado==='L'?1:-1;
  if(v){ // ---- una jugada dibujada
   v.t=min(v.T,v.t+dt);t=v.t/v.T;let j=v.j;if(v.q==='descuelga'){j=JUGADA.alza;t=1-t}const enc=j.encima;fam=v.h1.libre?'libre':'canto';base=v.h0.libre&&!enc?cero(t<.5?'libre':'canto',sg):cero('canto',sg);O=eval_(j.c,t,sg,base);const S=O.s??(j===JUGADA.alza?0:1);
   {const a=j.gira,q=a?ss(a[0],a[1],t):v.q==='descuelga'?ss(0,.30,1-t):ss(.1,.8,t),d=atan2(sin(v.g1-v.g0),cos(v.g1-v.g0));gm=v.g0+(a&&abs(abs(d)-PI)<.4?PI*sg*(1):d)*q}
   const p0=sobre(v.h0,v.u0),p1=sobre(v.h1,v.u1),n0=v.h0.n,n1=v.h1.n,esq=abs(n0[0]*n1[0]+n0[1]*n1[1])<.5;n=t<.5?n0:n1;const nm=v.j.gira?(q=>[lp(n0[0],n1[0],q),lp(n0[1],n1[1],q)])(cl(S)):n_([lp(n0[0],n1[0],cl(S)),0,lp(n0[1],n1[1],cl(S))]).filter((_,q)=>q!==1);A0=L3(p0,p1,S);if(esq){const q=4*cl(S)*(1-cl(S))*.20;A0[0]+=(n0[0]+n1[0])*q;A0[2]+=(n0[1]+n1[1])*q}O.nx=nm[0];O.nz=nm[1];
   aire=!!(j.suelto&&t>j.suelto[0]&&t<j.suelto[1]);
   for(const l of['L','R']){const a=l===b.lado,W_=j.manos?.filter(x=>lado(x[0])===l)||[],de=canto(v.h0,v.u0,l,v.g0),aa=canto(v.h1,v.u1,l,v.g1);let est='de',q=null;for(const w of W_)if(t>=w[1]){if(w[2]===undefined)est='aire';else if(t<w[2]){est='va';q=w}else est='a'}if(!W_.length)est='a';
    if(enc){const f=a?.90:.84;if(t<f)manos[l]=de;else libreM[l]=[.12,-.47,.04]}
    else if(est==='de')manos[l]=de;else if(est==='a'){manos[l]=aa;if(!v.ev[l]&&W_.length){v.ev[l]=1;b.eventos.push('mano')}}else if(est==='va'){const kk=(t-q[1])/(q[2]-q[1]);const A=M[l].sue||de;manos[l]=vuelaM(l,A,aa,kk,q[3]||.1,t<.5?n0:n1)}else{libreM[l]=(a?j.ma:j.mb)||[.1,.42,.12]}
    if(est==='aire'&&!enc)M[l].sue=M[l].ya;else if(est!=='va')M[l].sue=null;
    // pies
    const Z=j.pies?.filter(x=>lado(x[0])===l)||[];let pe=null,pi='pared';for(const w of Z)if(t>=w[1]){pe=w;pi=w[2]===undefined?'aire':'pared'}
    if(enc){const g1=v.g1,i=izq(g1),x=(l==='L'?1:-1)*.11,cima=d=>[p1[0]-n1[0]*d+i[0]*x,p1[1]+.012,p1[2]-n1[1]*d+i[2]*x],t0=a?.52:.70,t1=a?.70:.90,H=[p1[0]+n1[0]*.12+i[0]*x*1.2,p1[1]-(a?.55:.80)+max(0,O.y+.2)*.55,p1[2]+n1[1]*.12+i[2]*x*1.2];pies[l]=t<t0-.0&&t<.30?null:{fijo:t<t0?H:vuelaM(l,H,cima(a?.44:.60),cl((t-t0)/(t1-t0)),.16,n1),a:t<t0?.7:lp(.7,0,ss(t0,t1,t))};if(!pies[l])pies[l]={fijo:L3([p1[0]+n1[0]*.10+i[0]*x*1.5,p1[1]-1.45,p1[2]+n1[1]*.10+i[2]*x*1.5],H,ss(0,.30,t)),a:lp(-.3,.7,ss(0,.3,t))}}
    else if(pi==='aire')pies[l]={aire:(a?j.ga:j.gb)||[.06,-.74,-.05],a:(a?j.pa:j.pb)??.6};else pies[l]={mueve:!!pe&&t<(pe[2]??0)+.02,T:pe?(pe[2]-pe[1])*v.T:.2,ya:pe?.i!==0,id:pe?Z.indexOf(pe):-1};
    if(pies[l].id>=0&&!v.ev['p'+l+pies[l].id]){v.ev['p'+l+pies[l].id]=1;pies[l].pon=1}}
   if(v.t>=v.T&&e!=='pasa'&&e!=='alza'&&e!=='baja'){b.va=null;b.fin=1}}
  else if(e==='cuelga'){const h=s.h;fam=h.libre?'libre':'canto';n=h.n;gm=atan2(-n[0],-n[1]);A0=sobre(h,s.u);const an=s.lado?(s.lado>0?'R':'L'):b.lado;if(s.lado&&an!==b.lado){b.lado=an;sg=an==='L'?1:-1}
   /* seguir el canto de lado: las manos se turnan */O=cero(fam,sg);const i=izq(gm),ht=(i[0]*h.t[0]+i[2]*h.t[1])>=0?1:-1;if(s.lado){b.fa+=dt*1.75;b.ql=1}else if(b.fa%1>.02)b.fa=min(Math.ceil(b.fa),b.fa+dt*2.4);const f=b.fa%1;if(f>0&&(s.lado||f>0)){const j=JUGADA.lado;eval_(j.c,f,sg,O);O.y-=.02}
   for(const l of['L','R']){const w=canto(h,s.u+(s.lado?ht*sg*.10*(l===b.lado?1:.0):0),l,gm),a=l===b.lado,[t0,t1]=a?[.06,.42]:[.52,.90];if(b.hc!==h||!M[l].cl){M[l].cl=w}if(f>t0&&f<t1){const kk=(f-t0)/(t1-t0);M[l].cd??=M[l].cl;manos[l]=vuelaM(l,M[l].cd,w,kk,.07,n);M[l].cq=w}else{if(M[l].cd){M[l].cl=M[l].cq;M[l].cd=null;b.eventos.push('mano')}if(di(M[l].cl,w)>.34||!s.lado&&f===0&&di(M[l].cl,w)>.05)M[l].cl=L3(M[l].cl,w,k(9));manos[l]=M[l].cl}pies[l]={mueve:true,T:.22}}b.hc=h;
   const a=b.t*1.7;O.y+=.010*sin(a)-.05*cans;O.x+=.016*sin(b.t*.62);O.gir+=.05*sin(b.t*.55+1);O.cx+=s.lado?0:.35*sin(b.t*.43);if(s.racha>.02){const q=s.racha;O.x+=.10*q+.08*sin(b.t*9)*q;O.y-=.05*q;O.rol+=.10*q*sin(b.t*7);O.cy-=.4*q}}
  else if(e==='vuela'){const x=s.sal,q=cl(x.t/x.T),ag=x.q.tipo==='agarra';b.largo=ag&&x.q.d>2.2;gm=s.g;aire=true;A0=[s.p[0],s.p[1],s.p[2]];n=[-fre(gm)[0],-fre(gm)[2]];O=cero('canto',1);for(const c of MID)O[c]=0;const al=ag?ss(.12,.62,q):0;O.y=lp(.86,ag?.94:.84,ss(.2,1,q));if(q<.12)O.y-=.10*(1-q/.12);O.pit=ag?lp(.30,-.06,al):.10+.26*sin(q*PI);O.cur=ag?lp(.16,-.10,al):.10+.10*q;O.cy=ag?.35:-.22*q;const zi=ag?ss(.5,1,q):ss(.55,1,q);O.gir=-.20*sin(q*PI);
   libreM.R=ag?[lp(.20,.05,al),lp(-.20,.50,al),lp(.26,.16,al)]:[.36,lp(-.30,.10,sin(q*PI)),.20];libreM.L=ag?[lp(.24,.09,al),lp(-.34,b.largo?.22:.47,al),lp(-.20,.18,al)]:[.40,lp(-.30,.02,sin(q*PI)),-.12];b.ulado='R';
   pies.R={aire:[.05,lp(-.56,ag?-.70:-.78,zi),lp(.44,ag?.10:.24,zi)],a:-.15};pies.L={aire:[.05,lp(-.66,ag?-.76:-.66,zi),lp(-.46,ag?-.10:.06,zi)],a:lp(.95,.4,zi)};if(ag&&q>.84){const h=x.q.h;for(const l of b.largo?['R']:['L','R'])manos[l]=canto(h,x.q.u,l,atan2(-h.n[0],-h.n[1]))}la=16}
  else if(e==='cae'||e==='mal'){gm=s.g;aire=true;A0=[...s.p];n=[-fre(gm)[0],-fre(gm)[2]];O=cero('canto',1);for(const c of MID)O[c]=0;const w=b.t*11;O.y=.93;O.pit=-.18;O.cur=.16;O.cy=-.35;O.rol=.08*sin(w*.5);for(const l of['L','R']){const z=l==='L'?0:2;libreM[l]=[.38,.16+.15*sin(w*1.1+z),.16+.14*cos(w*1.1+z)];pies[l]={aire:[.10,-.62+.09*cos(w+z*1.6),.16+.17*sin(w+z*1.6)],a:.4}}}
  else if(VUELTA[e]){ // ---- caminos seguidos: cuerda, viga, grieta, gatera, chimenea. s.via={h,u,v,dir}
   const V_=s.via,h=V_.h,j=VUELTA[e];fam=e;const nu=b.vh!==h||b.vfam!==e;b.vh=h;b.vfam=e;if(e==='rendija'){b.lado=V_.dir>0===(V_.der>0)?'R':'L';sg=b.lado==='L'?1:-1}else{sg=1;b.lado='L'}
   gm=s.g;A0=W.via(h,V_.u);const f=fre(gm),i=izq(gm);n=[-f[0],-f[2]];const mv=abs(V_.v)>.02;if(mv)b.fa+=dt*abs(V_.v)/j.paso;else{const r=b.fa*2,q=Math.ceil(r-.02)/2;if(b.fa<q)b.fa=min(q,b.fa+dt*1.3)}const F=((b.fa%1)+1)%1,ba=V_.v<-.02&&e!=='rendija'&&e!=='gatera'&&e!=='barra';
   O=eval_(j.c,F,sg,cero(e,sg));if(e==='cuerda'){/* el cuerpo sigue la cuerda inclinada *//* bajando, el cuerpo cae seguido; el tirón es solo de subir */if(ba){b.oM??=O.y;b.oM+=(O.y-b.oM)*min(1,dt*1.1);O.y=b.oM}else b.oM=O.y;const u=V_.u+O.y,w=W.via(h,max(0,u));A0=w;O.y=0;const d=W.tang(h,V_.u),f_=fre(gm),i_=izq(gm);O.pit+=(d[0]*f_[0]+d[2]*f_[2])*.95;O.rol+=(d[0]*i_[0]+d[2]*i_[2])*.95}
   const T3=W.tang(h,V_.u),av=e==='rendija'?V_.dir:e==='barra'||e==='gatera'?V_.dir:1;
   const pon_=(l,u,mano,off)=>{/* se guarda a qué altura del camino está cogido, no el sitio: la cuerda se mueve */const S_=l==='L'?1:-1,p=W.via(h,u);if(e==='cuerda')return mano?mas(p,i,S_*.008):mas(mas(p,i,S_*.045),f,.02);if(e==='barra')return p;const an=h.ancho||.5;if(e==='rendija')return mano?mas([p[0],p[1]+(off>0?1.34:.98),p[2]],f,an/2-.03):[p[0],p[1]+.012,p[2]];if(e==='gatera')return[p[0]+i[0]*S_*(mano?.17:.12),p[1]+(mano?.05:.05),p[2]+i[2]*S_*(mano?.17:.12)];/* chimenea */return mano?mas(mas([p[0],p[1]+off*0,p[2]],i,S_*.27),f,-.12):mas(mas(p,i,S_*.14),f,an-.16)};
   for(const l of['L','R'])for(const[es,ar,o]of[[true,j.manos,M[l]],[false,j.pies,P[l]]]){const w=ar.find(x=>lado(x[0])===l);if(!w){if(!es)pies[l]={aire:[.05,-.80+(l==='L'?.05:0),-.04+.07*sin(b.t*1.5+(l==='L'?.7:0))-(V_.v||0)*.10*av],a:.8};continue}let[,t0,t1,off]=w;if(ba&&e!=='cuerda')off-=.30;let D=(F-t0+1)%1,L_=t1-t0;const p1=V_.u+off*av;if(nu||o.vp==null){o.vp=p1;o.vd=null}let q;if(ba&&e==='cuerda'){/* abajo se va resbalando: manos y pies corren por la soga sin soltarla */const z=V_.u+off-(es?(l==='L'?.06:.26):0);o.vd=null;o.vp=V_.u+lp(o.vp-(o.uA??V_.u),z-V_.u,k(9));q=pon_(l,o.vp,es,off)}else if(D<L_&&(mv||o.vd)){o.vd??=o.vp;const kk=D/L_,a_=4*kk*(1-kk),qq=kk*kk*(3-2*kk);q=pon_(l,lp(o.vd,p1,qq),es,off);if(e==='cuerda')q=mas(q,f,-a_*(es?.07:.03));else if(e==='barra')q=mas(mas(q,i,(l==='L'?1:-1)*a_*.10),[0,-1,0],a_*.12);else if(e==='rendija')q=mas(q,es?f:[0,1,0],a_*(es?-.04:.05));else if(e==='gatera')q=mas(q,[0,1,0],a_*(es?.09:.03));else q=mas(q,es?f:f,a_*(es?.05:-.10));o.vq=p1}else{if(o.vd){o.vp=o.vq;o.vd=null;b.eventos.push(es?'mano':'pie')}const lim=e==='gatera'?.62:e==='rendija'?.62:.75;if(abs(o.vp-p1)>lim)o.vp=lp(o.vp,p1,k(10));q=pon_(l,o.vp,es,off)}
     o.uA=V_.u;if(es)manos[l]=q;else pies[l]={fijo:q,a:e==='cuerda'?.35:e==='gatera'?1.35:e==='chimenea'?-1.15:0,lado:e==='rendija'?1:0}}
   if(e==='barra'){O.y+=0;O.pit+=-(V_.v||0)*.05}if(e==='rendija')b.gr=gm}
  // ---- la cadera, con lo que quede de la jugada anterior comiéndose solo
  const cor=b.cor||b.pri;b.cor=false;{const d=atan2(sin(gm-b.g),cos(gm-b.g));if(cor)b.dg=-d;b.dg=(b.dg||0)*exp(-dt*12);b.g=gm+b.dg}
  if(fam!=='rendija')sg=1;for(const q of MID)pose[q]=junta(EST[q],O[q],dt,cor,la);const f=fre(b.g),I=izq(b.g),nx=O.nx??n[0],nz=O.nz??n[1];const meta=[A0[0]+I[0]*O.x+nx*O.z,A0[1]+O.y,A0[2]+I[2]*O.x+nz*O.z];b.n=n;for(let q=0;q<3;q++){if(b.pri)RR[q].u=b.R0[q];b.R[q]=junta(RR[q],meta[q],dt,cor,la)}
  // ---- tronco y cabeza
  const p=pose;for(let j=0;j<NJ;j++)L.set([0,0,0,1],j*4);b.al+=dt*lp(1.8,5.2,cans);const res=sin(b.al)*lp(.014,.045,cans),tie=cans>.3?(sin(b.t*61)+sin(b.t*83+1))*.005*cans:0;b.tem=cans;
  L.set(qm(qeje(0,1,0,p.gir),qm(qeje(0,0,1,-p.rol),qeje(1,0,0,p.pit))),0);for(const[j,w]of[[1,.28],[2,.36],[3,.36]]){pon(j,1,0,0,p.cur*w);pon(j,0,0,1,-p.lad*w);pon(j,0,1,0,p.tor*w)}pon(2,1,0,0,-res);pon(3,1,0,0,-res*.8);
  {const Y=cl(p.cx-(p.gir+p.tor)*.75,-1.15,1.15),X_=-p.cy-(p.pit+p.cur)*.80,Z=p.rol*.55+p.lad*.45;for(const[j,w]of[[4,.3],[5,.3],[6,.4]]){pon(j,0,1,0,Y*w);pon(j,1,0,0,cl(X_,-1.25,.75)*w);pon(j,0,0,1,Z*w)}}
  pon(J['clavicle.L'],0,0,1,p.hL+res);pon(J['clavicle.R'],0,0,1,-p.hR-res);
  if(b.pri){b.pri=false;b.desde(b.L0,b.R0);b.mez=1;b.off=[0,0,0]}suaviza(dt);fk();
  // ---- las manos mandan: si no llegan, el cuerpo va hacia ellas
  const mu={},tipo=VUELTA[e]?e:'canto';for(const l of['L','R']){const o=M[l];if(!manos[l]){o.ya=o.ya?mas(antes_('m'+l),rot(Gu['m'+l]||G.slice(0,4),PUNO[l])):null;o.on=0;continue}let y=manos[l];if(cor||!o.on){const ya=o.ya||mas(antes_('m'+l),rot(Gu['m'+l]||[0,0,0,1],PUNO[l]));o.df=mas(ya,y,-1);o.on=1}if(o.df){const q=exp(-dt*15);o.df=o.df.map(x=>x*q);if(hypot(...o.df)<.002)o.df=null;else y=mas(y,o.df)}o.ya=y;
   const Q1=cogida(tipo,l,b.g,ele);o.Q=o.Q?(slerp(q4,0,o.Q,0,Q1,0,k(16)),[...q4]):Gu['m'+l]?[...Gu['m'+l]]:Q1;mu[l]=muneca(l,[y[0],y[1]+tie,y[2]],o.Q)}
  for(let it=0;it<4;it++){let mov=0;for(const l of['L','R'])if(mu[l]){const S=de(MI['m'+l].j[0]),x=mas(mu[l],S,-1),d=hypot(...x),t_=LA*.985;if(d>t_){const q=(d-t_)/d*(mu.L&&mu.R?.6:1);if(d-t_>.5)continue;for(let i=0;i<3;i++){const y=x[i]*q;b.R[i]+=y;for(let j=0;j<NJ;j++)X[j*3+i]+=y}mov=1}}if(!mov)break}
  for(const l of['L','R']){const S_=l==='L'?1:-1,o=M[l];if(mu[l]){o.li=null;const S=de(MI['m'+l].j[0]),alto=ss(-.1,.35,mu[l][1]-S[1]);let po=mas(mas([I[0]*S_*.75,lp(.15,-.75,alto),I[2]*S_*.75],f,lp(-.75,-.25,alto)),[0,0,0]);if(tipo==='cuerda')po=mas([I[0]*S_*.9,-.8,I[2]*S_*.9],f,-.1);if(tipo==='barra')po=mas([I[0]*S_,-.3,I[2]*S_],f,.35);if(tipo==='rendija')po=[I[0]*S_*.6,-1,I[2]*S_*.6];if(tipo==='gatera')po=mas([I[0]*S_*.8,.2,I[2]*S_*.8],f,-.6);miembro('m'+l,mu[l],po,o.Q)}
   else{const S=de(MI['m'+l].j[0]),q=libreM[l]||[.12,-.47,.04],m=mas(mas([S[0],S[1]+q[1],S[2]],I,S_*q[0]),f,q[2]);o.li=o.li?L3(o.li,mas(m,b.R,-1),k(14)):mas(antes_('m'+l),b.R,-1);L.set(qeje(1,0,0,-.15),MI['m'+l].j[2]*4);miembro('m'+l,mas(o.li,b.R),[I[0]*S_*.8-f[0]*.5,-.6,I[2]*S_*.8-f[2]*.5]);o.Q=null}}
  // ---- los pies
  let tocan=0;for(const l of['L','R']){const o=P[l],S_=l==='L'?1:-1,H=de(MI['p'+l].j[0]);let q=pies[l]||{mueve:true,T:.2},obj=null,a=o.a??0,kn=p['k'+l];
   if(!q.fijo&&!q.aire){const w=v?(q.pon||!o.p)&&v?pisar(l,mas(sobre(v.h1,v.u1),[v.h1.n[0]*.34,-.93,v.h1.n[1]*.34]),v.g1,v.h1.n,l===b.lado?-.02:.24):null:pisar(l,meta,gm,n,l===b.lado?-.02:.24);
     const lejos=o.p&&di(o.p,H)>LP*1.0;if(q.mueve&&w&&(!o.p||(v?q.pon:o.t>=1&&di(o.p,w.p)>.17&&P[OTRO[l]].t>.7)||lejos&&o.t>=1)){if(!o.p){const F=antes_('p'+l);o.ya=mas(F,rot(Gu['p'+l]||[0,0,0,1],BOLA[l]))}lleva(o,w.p,q.T||.22,.08);o.sube=.04;o.a1=w.a}
     if(!o.p){q={aire:[.05,-.80,.04+.05*sin(b.t*1.6+S_)+(l==='R'?.10:0)],a:.75}}else{o.a=lp(o.a??o.a1,o.a1,k(14));avanza(o,dt,[n[0],0,n[1]]);if(o.t<1)o.ya=mas(o.ya,[0,1,0],4*o.t*(1-o.t)*.04);if(o.toca){o.toca=false;b.eventos.push('pie')}obj=o.ya;a=o.a;tocan++}}
   if(q.fijo){let y=q.fijo;if(cor||!o.fx){const ya=mas(antes_('p'+l),rot(Gu['p'+l]||[0,0,0,1],BOLA[l]));o.df=mas(ya,y,-1);o.fx=1}if(o.df){const z=exp(-dt*13);o.df=o.df.map(x=>x*z);y=mas(y,o.df)}obj=y;o.a=a=lp(o.a??q.a,q.a,k(14));o.p=null;o.ya=y;tocan++}else o.fx=0;
   if(q.aire){o.p=null;const m=mas(mas(mas(H,I,S_*q.aire[0]),[0,1,0],q.aire[1]),f,q.aire[2]),an=mas(m,b.R,-1);o.li=o.li?L3(o.li,an,k(15)):mas(antes_('p'+l),b.R,-1);o.a=lp(o.a??0,q.a,k(12));const Gf=qm(qeje(0,1,0,b.g+p.gir*.8),qeje(1,0,0,o.a));miembro('p'+l,mas(o.li,b.R),mas(mas([0,.25,0],fre(b.g+p.gir*.7),1),I,S_*.18),Gf);continue}
   o.li=null;const suelo=fam==='gatera'||fam==='rendija'||v?.j?.encima||v?.q==='descuelga',Gf=qm(qeje(0,1,0,b.g+S_*(suelo?.10:.18+kn*.35)),qeje(1,0,0,a)),tob=mas(obj,rot(Gf,BOLA[l]),-1);miembro('p'+l,tob,fam==='gatera'?mas([0,-1,0],f,.4):suelo?mas([0,.35,0],f,1):mas(mas([0,.45,0],I,S_*(.25+kn)),f,.62),Gf)}
  s.pies=tocan>0;
  // ---- al cuerpo de siempre
  c.x=b.R[0];c.z=b.R[2];c.ys=c.y=b.R[1]-ORIG;c.g=b.g;c.ox=c.oz=0;c.oy=ORIG;c.L.set(L);for(let j=0;j<NJ;j++){c.X[j*3]=X[j*3]-c.x;c.X[j*3+1]=X[j*3+1]-c.ys;c.X[j*3+2]=X[j*3+2]-c.z}c.G.set(G);c.vx=c.vz=0;for(const q of c.pies){q.on=-1;q.ult=null}};
 return b}
