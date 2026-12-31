// Las cosas con las que se fabrica y lo que se hace con ellas, vistas a dos palmos: madera con veta, cáñamo torcido, pedernal que rompe en concha. Un solo material (pieles.js) y una llamada por objeto.
//   const pi=await pieles(M,lee),PZ=piezas(M,pi)
//   PZ.tiene(k) · PZ.haz(k,i,o?) → {o:Group,k,tr}   suelta, tumbada en x sobre y = 0, como ob.haz_. i elige cuál (hay tres ramas); o = la obra, o {q metros, gr, filo, nucleo, sombra:false}
//   PZ.monta(obra,i) → {o:Group,tr,punta,junta,filo,pinta(obra,{baila,quema}),fuera()}   eje en x, cabeza en +x, el agarre en (0,0,0); el filo del hacha mira a −y
//   PZ.palo(i,largo) · PZ.cabeza(c,{gr,i,filo}) → {o,tr}   para llevarlas en la mano, centradas
//   PZ.junta(obra) → {R:[ry,rz],x0,paso, y0,r,en(v,ti)}   por dónde va la cuerda. en(v) = dónde está su centro tras v vueltas, y hacia dónde mira: [x,y,z, 0,ny,nz]. Es el camino con el que se cuece
//   PZ.viva(at,N) → {o,pon(L,{ti,moja}),fuera()}   atadura que cambia en cada cuadro, con la misma piel. L = puntos seguidos [x,y,z,nx,ny,nz, …]; sin crear nada
//   PZ.largo(obra) → [x del talón, x de la punta] · PZ.fuera()
// Todo sale de números y de la semilla: la misma rama es siempre la misma rama, suelta o con la cabeza puesta.
import * as T from 'three';import {fb,cl,ss,lp} from './terreno.js';import {CAPA,pieles} from './pieles.js';import {bolson,lazo} from './saco.js';
const {sin,cos,PI,max,min,abs,hypot,floor,round,sqrt,atan2,exp,sign}=Math,P2=2*PI;
const {corteza:COR,madera:MAD,cuerda:CUE,lino:LIN,cuero:CUR,piedra:PIE,hueso:HUE,bronce:BRO}=CAPA;
const az=s=>{s=(s*7919+17)%2147483647||1;for(let i=0;i<3;i++)s=(s*16807)%2147483647;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
const mz=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],osc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],por=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]];
const res=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const rz=(s,x)=>{const q=sin(s*127.1+x*311.7)*43758.5453;return q-floor(q)};
// colores: multiplican a la piel, cuya media ya es la de la cosa
const U1=[1,1,1],FRE=[1.20,1.02,.74],SUC=[.62,.55,.47],ROJ=[.345,.064,.044],CRU=[1.02,.98,.90],TIZ=[.10,.095,.088],BREA=[.035,.030,.027];
const NADA=[0,0,0];
/** Un montón de caras que acaba en una sola malla. Las normales se suavizan dentro de cada grupo; entre grupos hay canto */
const masa=()=>{const P=[],U=[],C=[],A=[],G=[],I=[];let k=0,g=0;const q={P,U,C,A,G,I,
 /** cambia de piel (y de grupo) */capa(n){k=n;g++;return q},/** canto vivo a partir de aquí */canto(){g++;return q},/** una cara */t(a,b,c){I.push(a,b,c)},get n(){return P.length/3},
 /** un vértice. u = [u,v,borde]; m = [metal, brillo, luz] */
 v(p,u,c,m=NADA){P.push(p[0],p[1],p[2]);U.push(u[0],u[1],u[2]??2);C.push(c[0],c[1],c[2]);A.push(k,m[0],m[1],m[2]);G.push(g);return P.length/3-1},
 /** una red de (w+1)×(h+1): f(u,v,i,j) → [p,uv,color,m] */
 red(w,h,f){const b=q.n;for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)q.v(...f(i/w,j/h,i,j));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=b+j*(w+1)+i,d=a+w+1;I.push(a,a+1,d,a+1,d+1,d)}return b},
 /** mete otra masa movida con f(p) */
 junta(o,f=p=>p){const b=q.n;for(let i=0;i<o.P.length;i+=3)P.push(...f([o.P[i],o.P[i+1],o.P[i+2]]));U.push(...o.U);C.push(...o.C);A.push(...o.A);for(const x of o.G)G.push(x+g+1);g+=1+max(...o.G);for(const i of o.I)I.push(i+b);return b},
 /** baja la cosa hasta que pise el suelo */
 posa(h=.0012){let m=9;for(let i=1;i<P.length;i+=3)m=min(m,P[i]);for(let i=1;i<P.length;i+=3)P[i]-=m+h;return q},
 geo(){const n=q.n,N=new Float32Array(n*3),K=new Map(),S=[];for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const o of[a,b,c]){N[o]+=x;N[o+1]+=y;N[o+2]+=z}}
  for(let i=0;i<n;i++){const c=G[i]+'|'+round(P[i*3]*4e4)+'|'+round(P[i*3+1]*4e4)+'|'+round(P[i*3+2]*4e4);let s=K.get(c);if(s===undefined){K.set(c,s=S.length/3);S.push(0,0,0)}S[s*3]+=N[i*3];S[s*3+1]+=N[i*3+1];S[s*3+2]+=N[i*3+2];G[i]=s}
  for(let i=0;i<n;i++){const s=G[i]*3,l=hypot(S[s],S[s+1],S[s+2])||1;N[i*3]=S[s]/l;N[i*3+1]=S[s+1]/l;N[i*3+2]=S[s+2]/l}
  const o=new T.BufferGeometry(),pon=(k,a,m)=>o.setAttribute(k,new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),m));pon('position',P,3);pon('normal',N,3);pon('color',C,3);pon('aU',U,3);pon('aM',A,4);o.setIndex(n<65536?new T.BufferAttribute(new Uint16Array(I),1):I);o.computeBoundingSphere();o.computeBoundingBox();return o}};return q};

// ---------------------------------------------------------------- el palo
// tres ramas y ninguna igual: dónde tiene los nudos, por dónde se le partió otra rama, cuánta corteza le queda y hacia dónde
//   r = grueso en el talón y en la cabeza · cur = lo que se comba · nu = nudos [x 0…1, ángulo, bulto] · ga = la rama partida [x 0…1, ángulo, largo] · co = corteza que queda [de, a, ángulo, ancho]
const RAMAS=[{s:3,L:.66,r:[.0155,.0205],cur:[.016,.007],nu:[[.27,2.2,.45]],ga:[.60,1.05,.034],co:[.10,.66,3.9,2.35],to:1},
 {s:8,L:.63,r:[.0145,.0190],cur:[-.013,.012],nu:[[.70,3.6,.40]],ga:[.38,5.3,.046],co:[.04,.985,1.9,3.9],to:.94},
 {s:14,L:.68,r:[.0150,.0215],cur:[.011,-.012],nu:[[.33,.5,.55],[.62,4.0,.40]],ga:[.83,2.5,.018],co:[.36,.58,5.2,1.5],to:1.08}];
const VARAS=[{s:21,L:2.2,r:[.0112,.0150],cur:[.021,.012],nu:[[.31,1.2,.40],[.66,4.4,.36]],ga:[.46,2.4,.014],co:[.16,.30,4.5,1.9],to:1.04},{s:27,L:2.2,r:[.0108,.0154],cur:[-.018,.017],nu:[[.24,3.9,.42],[.58,.8,.38]],ga:[.72,5.0,.016],co:[.50,.60,.9,1.7],to:.96}];
const mod=(i,n)=>((i|0)%n+n)%n,cual=(m,i)=>m==='vara'?VARAS[mod(i,2)]:RAMAS[mod(i,3)];
/** la forma de un palo: dónde está su eje y cuánto mide en cada x. x0 = el talón; xh = de ahí en adelante va derecho por el eje (la junta) */
const forma=(V,{x0,L=V.L,xh=x0+L,pun=0,hin=null})=>{const x1=x0+L,s=V.s,xe=max(.1,xh);
 const eje=x=>{const w=1-ss(xe-.10,xe,x);return[V.cur[0]*sin(PI*x/xe)*w,V.cur[1]*sin(P2*x/xe*.8)*w]};
 const nu=V.nu.map(([u,a,k])=>[x0+u*L,a,k]);
 const R=(x,a)=>{const u=cl((x-x0)/L),qu=.35+.65*ss(xe+.02,xe-.10,x);let r=lp(V.r[0],V.r[1],u**.8)*(1+qu*(.060*sin(2*a+s+u*3)+.040*sin(3*a+u*9+s*2)+.10*(fb(x*16+s,a*.8+s,2)-.36)));for(const[xk,ak,k]of nu)r*=1+k*exp(-(((x-xk)/.017)**2))*(.30+.70*max(0,cos(a-ak))**2);if(pun)r*=lp(.10,1,ss(0,1,((x1-x)/pun)**.75));if(hin)r*=1+hin(x,a);return r};
 return{x0,x1,L,eje,R,nu,V}};
// un color de madera vieja: el sol le come la cara de arriba, la de abajo guarda la humedad, y el nudo la oscurece
const cMad=(F,{to=F.V.to,mano=0,sombra=null}={})=>(x,a)=>{const s=F.V.s;let k=to*(.84+.17*cos(a))*(.72+.60*fb(x*11+s,a*.9+s*3,3));for(const[xk,ak,q]of F.nu)k*=1-.55*exp(-(((x-xk)/.020)**2))*(.35+.65*max(0,cos(a-ak)))*min(1,q*2);const h=fb(x*7+s*2,a*.6,2);let c=mz([1.04,1,.95],[1.05,.96,.80],ss(.35,.60,h)),b=0;
 if(mano){const m=exp(-((x/.075)**2));k*=1-.20*m;b=-.13*m;c=mz(c,[1.02,.93,.80],m*.6)}if(sombra)k*=sombra(x,a);return[osc(c,k),[0,b,0]]};
const TU=.24,ani=(F,x,a,r)=>{const e=F.eje(x);return[x,e[0]+cos(a)*r,e[1]+sin(a)*r]};
/** El palo entero. fin = cómo acaba la cabeza: 'roto' | 'corte' | 'punta'; tal = el talón. l = caras */
const palo=(q,F,{l=10,fin='roto',tal='roto',mano=0,sombra=null,tope=9,paso=.072,ani_=[]}={})=>{const{V,x0,x1,L}=F,s=V.s,r=az(s),col=cMad(F,{mano,sombra}),X=[];
 // anillos: a pasos iguales, y tres en cada nudo
 for(const[xk]of F.nu)X.push(xk-.017,xk,xk+.017);X.push(...ani_);if(V.ga&&V.ga[3]!==0){const g=x0+V.ga[0]*L;X.push(g-.02,g+.02)}const n=max(4,round(L/paso));for(let i=0;i<=n;i++){const x=lp(x0,x1,i/n);if(!i||i===n||X.every(y=>abs(y-x)>paso*.36))X.push(x)}if(fin==='corte')X.push(x1-.005);if(fin==='punta')for(const d of[.012,.034])if(X.every(y=>abs(y-x1+d)>.006))X.push(x1-d);if(tal==='corte')X.push(x0+.005);X.sort((a,b)=>a-b);
 const b0=X.filter((x,i)=>x>=x0-1e-6&&x<=x1+1e-6&&(!i||x-X[i-1]>.0025)),m=b0.length-1,tw=V.s%2?.55:-.40;
 // el borde roto: cada cara se astilla hasta donde quiere
 const as=[Array.from({length:l},()=>-.016*r()**1.5+.006),Array.from({length:l},()=>.020*r()**1.4-.008)],Z=(x,a,i,j)=>{let y=x,k=1;if(!i&&tal==='roto')y-=-as[0][j%l];if(i===m&&fin==='roto')y+=as[1][j%l];if(!i&&tal==='corte'||i===m&&fin==='corte')k=.90;return[y,F.R(x,a)*k]};
 q.capa(MAD);q.red(l,m,(u,v,j,i)=>{const a=u*P2,x=b0[i],[y,ra]=Z(x,a,i,j),[c,mm]=col(x,a);let k=1;if(!i||i===m)k=.80;return[ani(F,y,a,ra),[y/TU+s*.37,u+(x-x0)*tw+s*.21],osc(c,k),mm]});
 // los cabos
 for(const[i,e,sg]of[[0,tal,-1],[m,fin,1]]){const x=b0[i],o=F.eje(x);if(e==='punta'){continue}
  if(e==='corte'){q.canto();const c=q.v([x+sg*.0012,o[0],o[1]],[.5,.02+s*.1],[.34,.27,.19]),b=q.n;for(let j=0;j<=l;j++){const a=j/l*P2,[y,ra]=Z(x,a,i,j);q.v(ani(F,y,a,ra),[j/l*2,.30+s*.1],osc(FRE,.52+.22*rz(s,j)),[0,.06,0])}for(let j=0;j<l;j++)sg>0?q.I.push(c,b+j,b+j+1):q.I.push(c,b+j+1,b+j)}
  else{// roto: astillas de madera clara, cada cara con su canto
   const d=Array.from({length:l},(_,j)=>sg*(.026*r()**1.6-.004)),W=j=>{const a=j/l*P2,[y]=Z(x,a,i,j);return ani(F,y,a,F.R(x,a))},T_=j=>{const a=(j+.5)/l*P2;return ani(F,x+d[mod(j,l)],a,F.R(x,a)*(.50+.22*rz(s+i,j)))},ce=[x+sg*.004,o[0],o[1]],K=osc(FRE,.95),K2=osc(FRE,.42),uv=(p,j)=>[p[0]/TU+j*.13,(p[1]+p[2])/.12+j*.07];
   for(let j=0;j<l;j++){const A=W(j),B=W((j+1)%l),t=T_(j),t0=T_(j-1);q.canto();const y=q.v(A,uv(A,j),osc(K,.8)),z=q.v(B,uv(B,j),osc(K,.8)),w=q.v(t,uv(t,j),osc(K,1.12));sg>0?q.t(y,z,w):q.t(y,w,z);q.canto();const y2=q.v(A,uv(A,j),osc(K,.7)),w1=q.v(t0,uv(t0,j),osc(K,1.05)),w2=q.v(t,uv(t,j),osc(K,1.05)),c=q.v(ce,uv(ce,j),K2);sg>0?q.I.push(y2,w2,w1,w1,w2,c):q.I.push(y2,w1,w2,w1,c,w2)}
   // dos o tres hebras que se quedaron tiesas
   for(let k=0;k<3;k++){const a=r()*P2,R=F.R(x,a)*(.55+.35*r()),l_=(.014+.026*r())*(k?.7:1),p=ani(F,x-sg*.004,a,R),t=ani(F,x+sg*l_,a+.12*(r()-.5),R*(.95+.25*r())),w=.0017+.0012*r(),e_=[0,-sin(a)*w,cos(a)*w],n_=[0,cos(a)*w*.8,sin(a)*w*.8];q.canto();const A=q.v(mas(p,e_),uv(p,k),osc(K,.85)),B=q.v(mas(p,e_,-1),uv(p,k+.02),osc(K,.85)),D=q.v(mas(p,n_),uv(p,k+.01),K),E=q.v(t,uv(t,k),osc(K,1.2));q.I.push(A,D,E,D,B,E,B,A,E)}}}
 // la rama que tuvo y ya no
 /* si cae donde va la mano, se la quitó */if(V.ga&&x0+V.ga[0]*L<tope-.022&&!(mano&&abs(x0+V.ga[0]*L)<(tal==='corte'?.21:.080)/* [obra] el hacha se coge con las dos */)){const[u,a,h]=V.ga,x=x0+u*L,R0=F.R(x,a),o=ani(F,x,a,R0*.55),d=un([.62,cos(a),sin(a)]),n1=un(cz(d,[1,0,0])),n2=cz(d,n1),g=7,ro=R0*.44,H=[0,.03,.42,1],W=j=>j/g*P2+.3;q.capa(MAD);
  // nace del palo: el primer anillo es piel del propio palo, y de ahí sube ensanchándose hacia dentro
  q.red(g,3,(w,v,j,i)=>{const b=W(j);if(!i){const xb=x-cos(b)*ro*2.3+ro*.6,ab=a+sin(b)*ro*1.75/R0,[cc,mm]=col(xb,ab);return[ani(F,xb,ab,F.R(xb,ab)*.985),[xb/TU+s*.37,ab/P2+(xb-x0)*tw+s*.21],osc(cc,.92),mm]}const t=H[i],e=R0*.74+(h+R0*.35)*t+(i===3?.007*(rz(s+4,j%g)-.4):0),rr=ro*(i===1?1.28:i===2?.92:.80)*(1+.12*sin(b*2+s)),p=mas(mas(mas(o,d,e),n1,sin(b)*rr),n2,cos(b)*rr*(pt(n2,[1,0,0])>0?-1:1)),[cc,mm]=col(x,a);return[p,[(x+e)/TU+s*.37,a/P2+(x-x0)*tw+s*.21+(w-.5)*.42],osc(cc,(i===1?.80:.98)*(.85+.3*rz(s,j))),mm]});
  q.canto();const e=mas(o,d,R0*.74+(h+R0*.35)*.90),c=q.v(e,[.3,.3],osc(FRE,.50)),b=q.n;for(let j=0;j<=g;j++){const p=c-g-1+j;q.v([q.P[p*3],q.P[p*3+1],q.P[p*3+2]],[.3+.05*cos(j),.3+.1*sin(j)],osc(FRE,.95))}for(let j=0;j<g;j++)q.I.push(c,b+j,b+j+1)}
 // la corteza que aún se agarra: una lámina con su grueso, comida por los bordes
 if(V.co&&x0+V.co[0]*L<tope-.06){const[ua,ub_,ac,an]=V.co,ub=min(ub_,(tope-x0)/L),xa=x0+ua*L,xb=x0+ub*L,w=max(4,round((xb-xa)/.045)),h=4;q.capa(COR);q.red(w,h,(u,v,i,j)=>{const x=lp(xa,xb,u),me=.5*an*(.70+.62*fb(x*13+s,s+1,2)+.10*sin(x*37))*ss(0,.10,min(u,1-u)+.045),a=ac+.35*sin(x*9+s)+(v*2-1)*me,bo=min(i,w-i)?min(j,h-j)?9:0:0,e=bo?.0030+.0018*(rz(i,j+s)-.35):.0003,le=(j===0||j===h)&&i&&i<w?.0016*rz(i+s,j):0;return[ani(F,x,a,F.R(x,a)*1.004+e+le),[x/.082+s*.3,a/P2*1.5,bo?2.2:.10],osc(mz([.80,.76,.70],[.64,.66,.66],rz(i,7)),(bo?1:.45)*(.80+.40*fb(x*15+3,a*1.2+s,2))*(.92+.10*cos(a)))]})}
 return q};

// ---------------------------------------------------------------- cortar un cuerpo con golpes
// sopa de caras: cada una lleva sus vértices sueltos {p,u,c,m} y su piel. corta() quita lo que asoma de un plano y deja la cicatriz: una concha hundida, con anillos que salen de donde se le dio
const sopa=()=>({T:[],g:0});
const cara=(S,vs,k,g)=>S.T.push({v:vs,k,g});
const mzv=(a,b,t)=>({p:mz(a.p,b.p,t),u:a.u.map((x,i)=>lp(x,b.u[i]??2,t)),c:mz(a.c,b.c,t),m:a.m.map((x,i)=>lp(x,b.m[i],t))});
/** quita lo que cae dentro de una bola de radio ra que llega hasta d en la dirección n: así la cicatriz es una concha y las aristas salen curvas. co(p,t,w) → [color,m] (t = 1 en el borde; w = si ahí tocaba piel de fuera). go = de dónde vino el golpe */
const corta=(S,n,d,{go,ra=.09,co,k=PIE,esc=.06,an=[.80]})=>{const g=++S.g,O=[],B=[],ce=osc(n,d+ra),den=p=>ra-hypot(...res(p,ce));for(const t of S.T){const h=t.v.map(v=>den(v.p)),de=h.map(x=>x<=1e-7);if(de.every(x=>x)){O.push(t);continue}if(!de.some(x=>x))continue;const V=[],Q=[];for(let i=0;i<3;i++){const j=(i+1)%3,a=t.v[i],b=t.v[j];if(de[i])V.push(a);if(de[i]!==de[j]){const c=mzv(a,b,h[i]/(h[i]-h[j]));V.push(c);Q.push({p:c.p,k:t.k})}}for(let i=1;i<V.length-1;i++)O.push({v:[V[0],V[i],V[i+1]],k:t.k,g:t.g});B.push(...Q)}S.T=O;if(B.length<3)return false;
 const e1=un(abs(n[1])<.8?cz(n,[0,1,0]):cz(n,[1,0,0])),e2=cz(n,e1);let c=[0,0,0];const L=[];for(const b of B){const i=L.findIndex(q=>hypot(...res(q.p,b.p))<2e-5);if(i<0)L.push({...b});else if(b.k!==PIE)L[i].k=b.k}for(const b of L)c=mas(c,b.p,1/L.length);for(const b of L){const v=res(b.p,c);b.a=atan2(pt(v,e2),pt(v,e1));b.r=hypot(...v)}L.sort((a,b)=>a.a-b.a);
 const Rm=L.reduce((m,b)=>m+b.r,0)/L.length,al=p=>mas(ce,un(res(p,ce)),ra),gp=go||mas(c,e1,Rm*1.5),g1=un(res(c,gp)),g2=cz(n,g1),ver=(p,t,w)=>{const v=res(p,gp),r_=hypot(pt(v,g1),pt(v,g2)),[cc,m]=co(p,t,w);return{p,u:[atan2(pt(v,g2),pt(v,g1))*.45+g*.31,r_/esc+g*.17,2],c:cc,m}},fila=t=>L.map(b=>ver(t===1?b.p:al(mas(c,res(b.p,c),t)),t,b.k!==PIE)),F=[fila(1),...an.map(fila)],cn=ver(al(c),0,false),N=L.length;
 for(let r=0;r<F.length;r++)for(let i=0;i<N;i++){const j=(i+1)%N,a=F[r][i],b=F[r][j];if(r<F.length-1){const x=F[r+1][i],y=F[r+1][j];cara(S,[a,b,y],k,g);cara(S,[a,y,x],k,g)}else cara(S,[a,b,cn],k,g)}return true};
/** de la sopa a la masa: suelda lo que es igual y mantiene los cantos */
const cuaja=(S,q,f=p=>p)=>{const K=new Map(),g0=new Map();for(const t of S.T){const x=t.k+'·'+t.g;let G=g0.get(x);if(!G){G=[];g0.set(x,G)}G.push(t)}for(const G of g0.values()){q.capa(G[0].k);K.clear();for(const t of G){const id=t.v.map(v=>{const c=v.p.map(x=>round(x*5e4)).join()+'/'+v.u.map(x=>round(x*400)).join();let i=K.get(c);if(i===undefined)K.set(c,i=q.v(f(v.p),v.u,v.c,v.m));return i});if(id[0]!==id[1]&&id[1]!==id[2]&&id[0]!==id[2])q.t(...id)}}return q};
// una bola con bultos, en caras sueltas; la piel se le pone de frente por el lado que más mira
const bola=(S,det,f,co,k,esc=.08)=>{const g=new T.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i+=3){const vs=[0,1,2].map(j=>un([p.getX(i+j),p.getY(i+j),p.getZ(i+j)])),X=vs.map(f),n=cz(res(X[1],X[0]),res(X[2],X[0])).map(abs),e=n[0]>n[1]&&n[0]>n[2]?[1,2]:n[1]>n[2]?[0,2]:[0,1];cara(S,X.map((x,j)=>({p:x,u:[x[e[0]]/esc+.3*e[0],x[e[1]]/esc,2],...co(vs[j],x)})),k,0)}g.dispose()};

// el corte del pedernal: gris de humo, de miel o casi negro. Con el filo a contraluz se enciende
const SIL=[[.150,.138,.126],[.215,.150,.088],[.105,.102,.104]],SILF=[[.62,.54,.44],[.95,.60,.30],[.46,.45,.46]];
const ASP=[3.7,6.3,9.6];// el grano del cuero, aclarado: poro parejo y sin veta, para la creta y el canto
const pedernal=(i,{nucleo=1}={})=>{const s=mod(i,3),r=az(s*5+61),S=sopa(),q=masa(),e=lp(.72,1,nucleo**.6),A=[.067*e,.044*e,.055*e],col=SIL[s];
 // el riñón de creta: con sus chichones, y en el color la cal, la tierra pegada y algún hoyo
 bola(S,2,v=>{const k=1+.62*(fb(v[0]*1.5+s*3+9,v[2]*1.5+v[1]*1.3+4,2)-.42)+.26*(fb(v[0]*3.4+s,v[2]*3.4-v[1]*3,2)-.4);return[v[0]*A[0]*k,v[1]*A[1]*k,v[2]*A[2]*k]},(v,x)=>{const h=fb(v[0]*3+s*7,v[2]*3+v[1]*3,3),b=fb(v[0]*3.4+s,v[2]*3.4-v[1]*3,2);return{c:osc(por(mz([1.06,1.10,1.10],[.86,.64,.42],ss(.40,.66,h)),ASP),.62+.75*b+.20*(rz(x[0]*999,x[2]*999)-.5)),m:[0,.34,0]}},CUR,.060);
 const co=(p,t,piel)=>{const h=fb(p[0]*34+s*9,p[2]*34+p[1]*26,3),c=osc(col,.55+.95*h);return t>.99?[piel?mz(c,[.80,.74,.66],.70):mz(c,SILF[s],.38),[0,piel?.25:.02,.05]]:[c,[0,-.13,0]]};
 // la rotura vieja, ancha, y las lascas que le han saltado del borde, cada una mordiendo a la anterior
 const G=[[[.34,.60,.72],.42,.34],[[-.58,.52,.62],.62,.085],[[.94,.30,.14],.64,.070],[[.15,.96,-.05],.66,.080],[[-.10,-.05,1],.70,.060],[[.62,.10,.78],.78,.045]],n=G.length+round((1-nucleo)*3);for(let j=0;j<n;j++){const[w,d,ra]=G[j]||[[r()*2-1,r()*.9-.1,r()*2-1],.66,.06],v=un([w[0]+.18*(r()-.5),w[1]+.14*(r()-.5),w[2]+.18*(r()-.5)]),D=hypot(v[0]*A[0],v[1]*A[1],v[2]*A[2])*(d+.07*(r()-.5)),lado=un(cz(v,[r()-.5,1,r()-.5]));corta(S,v,D,{go:mas(osc(v,D+.01),lado,.050*e),ra:ra*e*(.85+.3*r()),co,an:j>2?[]:[j?.78:.86]})}
 return cuaja(S,q).posa(.003)};
const canto=i=>{const s=mod(i,3),S=sopa(),q=masa(),A=[[.044,.026,.034],[.041,.029,.032],[.047,.025,.031]][s],C=[[.50,.54,.62],[.72,.62,.56],[.36,.37,.42]][s];bola(S,3,v=>{const p=.72,u=v.map(x=>sign(x)*abs(x)**p),l=hypot(...u),k=(1/l)*(1+.05*(fb(v[0]*1.5+s*5,v[2]*1.5+v[1],2)-.4)),b=max(0,v[0]-.80)*.35;return[u[0]*A[0]*k*(1-b),u[1]*A[1]*k,u[2]*A[2]*k]},(v,x)=>{const h=fb(v[0]*5+s*3,v[2]*5+v[1]*6,3),g=ss(.80,.96,v[0])*(.5+.5*fb(v[1]*9,v[2]*9,2));return{c:osc(por(mz(C,osc(C,1.45),ss(.4,.62,h)),osc(ASP,.55)),(.60+.70*fb(v[0]*16,v[2]*16+v[1]*14,2))*(.85+.3*rz(x[0]*999,x[2]*999))*(1+.9*g)),m:[0,.10+.35*g,0]}},CUR,.060);return cuaja(S,q).posa(.0015)};

// ---------------------------------------------------------------- la lasca
// el filo, visto desde arriba, en centímetros: talón en x = 0, lados, un pico y un corte ancho al sesgo. De punta va el pico; cruzada, el corte. Cada tramo es de una lasca anterior
const PER=[[0,1.05],[1.3,1.75],[2.9,2.35],[4.5,2.62],[6.1,2.66],[7.8,2.42],[9.2,1.98],[10.4,1.30],[10.25,.35],[9.75,-.65],[9.0,-1.55],[8.0,-2.25],[7.1,-2.62],[5.6,-2.66],[4.0,-2.40],[2.5,-1.95],[1.1,-1.40],[0,-.95]],TR=[[0,3],[3,7],[7,12],[12,17]];
/** lasca: el talón en el origen, el largo en +x, plana en y = 0. gr 0 = una hoja, 1 = gorda y con su costra */
const lasca=(gr=.4,filo=1,i=0)=>{const s=mod(i,3),q=masa(),r=az(s*3+71),H=lp(.0050,.0135,gr),Hv=lp(.0016,.0038,gr),k0=lp(1.13,1.05,gr)*.0101,col=SIL[s],cf=SILF[s],ro=1-filo,E=[],T_=[0];
 // el filo, partido en dos por tramo, con sus mellas: cuanto más usado, más
 const n0=PER.length;const PJ=PER.map(([x,z],j)=>{const w=j===0||j===n0-1||j===7?0:j>7&&j<12?.10:.30;return[x+w*.5*(rz(j,s+4)-.5),z+w*(rz(j+20,s+4)-.5)]});for(let j=0;j<n0-1;j++){const a=PJ[j],b=PJ[j+1],d=j>=7&&j<12?2:j===0||j===n0-2?1:2;for(let k=0;k<d;k++){const t=k/d,x=lp(a[0],b[0],t),z=lp(a[1],b[1],t),nx=(b[1]-a[1]),nz=-(b[0]-a[0]),l=hypot(nx,nz),me=(k||j)&&x>.8?-(.035+.10*gr)*r()-ro*.26*r()**2*(j>=6&&j<12?1.4:.7):0;E.push([(x-nx/l*me)*k0,(rz(j*3+k,s)-.5)*.0007,(z-nz/l*me)*k0])}T_.push(E.length)}E.push([PER[n0-1][0]*k0,0,PER[n0-1][1]*k0]);
 const N=E.length,UV=(p,o,g)=>{const x=p[0]-o[0]*k0,z=p[2]-o[1]*k0;return[atan2(z,x)*.42+g*.37+s*.2,hypot(x,z)/.058+g*.23]},tin=(p,k=1)=>osc(col,k*(.62+.85*fb(p[0]*32+s*9,p[2]*32+3,3))),bor=p=>{const w=ro*(.4+.6*rz(p[0]*900,p[2]*900));return[mz(mz(tin(p,1.35),cf,(.62-.42*gr)*(.55+.9*rz(p[0]*700,p[2]*500))),[1.0,.95,.88],w),[0,-.02+.42*w,.55*(1-.55*gr)*(1-.6*w)]]};
 // cara de abajo: lisa, con el bulbo junto al talón y los anillos que salen de él. El borde va a mordiscos: cada uno, su canto
 const N1=N-1,mor=(j,k)=>{const g=rz(floor((j+k)/4)+s,k+3);return(g>.72?.17:g>.38?.09:.035)*(.55+.9*rz(j*1.7+s,k))};
 {const c=[.048,0,.001],o=[-1.4,.2],P_=(e,t)=>{const p=mz(c,e,t),b=exp(-(((p[0]-.013)/.011)**2+(p[2]/.012)**2));p[1]-=(Hv*(1-t**2.4)+(.0018+.0022*gr)*b*(1-t**3));return p},an=[0,.50];const F=j=>1-mor(j,11);q.capa(PIE);const b=q.n;for(const t of an)for(let j=0;j<N;j++){const p=P_(E[j],t||F(j));q.v(p,UV(p,o,7),tin(p,1.05),[0,-.13,t?0:.10*(1-gr)])}const ce=q.v(P_(c,0),UV(c,o,7),tin(c));for(let j=0;j<N;j++){const e=(j+1)%N;q.I.push(b+j,b+e,b+N+j,b+e,b+N+e,b+N+j,b+N+j,b+N+e,ce)}
  for(let j=0;j<N;j++){const e=(j+1)%N;q.canto();const v=[[E[j],1],[E[e],1],[P_(E[e],F(e)),0],[P_(E[j],F(j)),0]].map(([p,w])=>{const[c_,m]=w?bor(p):[osc(tin(p,1.04),.86+.26*rz(j,s)),[0,-.06,.14*(1-gr)]];return q.v(p,UV(p,[E[j][0]/k0*1.12-.5,E[j][2]/k0*1.3],j),c_,m)});q.I.push(v[0],v[1],v[2],v[0],v[2],v[3])}}
 // cara de arriba: las aristas entre las cicatrices de las que saltaron antes
 const A=(x,z,h)=>[x*k0,H*h,z*k0],K0=A(.55,.15,.92),K1=A(3.9,.55,1.0),K2=A(7.3,.25,.80),ar=[(t)=>mz(K0,K1,t),(t)=>t<.5?mz(K1,K2,t*2):K2,()=>K2,(t)=>t<.35?K2:t<.85?mz(K2,K1,(t-.35)/.5):mz(K1,K0,(t-.85)/.15*.999)],GO=[[1.2,4.4],[6.6,5.2],[12.6,-1.6],[4.2,-5.4]];
 TR.forEach(([a,b],g)=>{const cos_=g===3&&gr>.55,j0=T_[a],j1=b===n0-1?N1:T_[b],w=j1-j0,P_=(ii,t)=>{const p=mz(E[j0+ii],ar[g](ii/w),t);p[1]+=H*(.10-.34*t*t)*4*t*(1-t)*(t>.5?1:.9);return p},F=ii=>mor(j0+ii,5)*1.35;q.capa(cos_?HUE:PIE);q.red(w,2,(u,v,ii,jj)=>{const p=P_(ii,[F(ii),.55,1][jj]);if(cos_){const h=fb(p[0]*60,p[2]*60,3);return[p,[p[0]/.055,p[2]/.055],osc(mz([1.16,1.25,1.42],[.86,.68,.48],ss(.4,.65,h)),jj?.95:.8),[0,.28,0]]}return[p,UV(p,GO[g],g),mz(tin(p,jj===2?1.2:1),cf,jj===2?.12:0),[0,-.13+(jj===2?.05:0),jj?0:.20*(1-gr)]]});
  q.capa(PIE);for(let ii=0;ii<w;ii++){q.canto();const j=j0+ii,v=[[E[j],1],[E[j+1],1],[P_(ii+1,F(ii+1)),0],[P_(ii,F(ii)),0]].map(([p,w_])=>{const[c_,m]=w_?bor(p):[osc(tin(p,1.04),.84+.30*rz(j,s+2)),[0,-.06,.16*(1-gr)]];return q.v(p,UV(p,[E[j][0]/k0*1.12-.5,E[j][2]/k0*1.3],j+3),c_,m)});q.I.push(v[0],v[2],v[1],v[0],v[3],v[2])}});
 // el talón: donde se le dio
 q.canto();{const p=[E[0],K0,E[N-1]].map(p=>q.v(p,UV(p,[0,0],9),osc(cf,.85),[0,.1,0]));q.t(p[0],p[1],p[2])}
 q.dat={H,L:10.4*k0,pico:[10.4*k0,0,1.30*k0],corte:[8.75*k0,0,-.62*k0]};return q};

// ---------------------------------------------------------------- hueso y clavo
/** esquirla de caña de hueso: el talón, con medio nudillo, en x = 0 y la punta en +x. El canal de la médula mira arriba */
const hueso=(i=0,filo=1)=>{const s=mod(i,3),q=masa(),L=[.160,.150,.168][s],m=13,no=7,ni=4,n=no+ni,R=u=>lp(.0098,.0102,u)*(1+.62*exp(-((u/.075)**2)))*(1-.10*sin(PI*min(1,u*2.2)))*max(.05,1-ss(.40,1.02,u)**1.25*.97),se=(u,d)=>(d>0?lp(2.4,1.05,ss(.06,.36,u)):lp(2.3,1.30,ss(.34,.62,u)))*(1-.22*(fb(u*14+s+d*3,3,2)-.4)),gu=u=>lp(.0036,.0030,u)*(1-ss(.72,1,u)*.6);
 q.capa(HUE);const X=[0,.035,.09,.17,.27,.37,.47,.57,.67,.77,.86,.94,1];
 q.red(n,m-1,(w,v,j,ii)=>{const u=X[ii],jj=j%n,r=R(u),de=jj<no,t=de?jj/(no-1)*2-1:1-(jj-no+1)/(ni+1)*2,t1=se(u,1),t0=se(u,-1),a=PI+t*(t>0?t1:t0)*(de?1:.94),mac=ss(.46,.66,u),rr=de?r:max(r*.30,r-gu(u)),yc=lp(cos(PI-t0),cos(PI+t1),(t+1)/2)*r*.86+.30*r*(1-t*t),zc=lp(sin(PI-t0),sin(PI+t1),(t+1)/2)*r*.94,y=de?cos(a)*r*.86:lp(cos(a)*rr*.86,yc,mac),zz=de?sin(a)*r:lp(sin(a)*rr,zc,mac),mel=ii===0?-.007*rz(jj+s,3)+(de?0:.006):0,h=fb(u*9+s*4,a*1.4,3),sue=ii>10?(1-filo)*.004*rz(j,s):0;
  return[[u*L+mel-(ii===m-1?sue*2:0),y+.0035*sin(u*4+s)-.004*u*u,zz*1.06],[u*L/.105+s*.3,a/P2*.62+(de?0:.31)],de?osc(mz([1.12,1.08,1.02],[.86,.72,.54],ss(.36,.62,h)),(.86+.30*fb(u*30,a*3,2))*(ii>9?1.10:1)):osc(mz([.70,.50,.33],[1.06,.96,.80],mac),.42+.40*mac+.2*h),[0,de?(ii>9?-.20:-.05-.08*h):.22-.30*mac,0]]});
 // el nudillo roto: hueso esponjoso
 {q.canto();const b=q.n,c=[];for(let j=0;j<n;j++){const k=(b-(m)*(n+1)+j)*3;c.push([q.P[k],q.P[k+1],q.P[k+2]])}const id=c.map((p,j)=>q.v(p,[p[2]/.03,p[1]/.03],osc([.95,.74,.50],j<no?.95:.5),[0,.25,0]));for(let j=0;j<no-1;j++){const e=no+round((no-2-j)/(no-2)*(ni-1)),e1=no+round((no-2-max(0,j-1))/(no-2)*(ni-1));q.t(id[j],id[j+1],id[e]);if(j&&e!==e1)q.t(id[j],id[e],id[e1])}q.t(id[0],id[n-1],id[1]===undefined?id[0]:id[no+ni-1])}
 q.dat={L,alto:.0098};return q};
/** clavo de barco: la seta en x = 0, la espiga cuadrada hacia +x. Verde donde la sal pudo con él */
const clavo=(i=0,filo=1)=>{const s=mod(i,3),q=masa(),L=[.182,.176,.188][s],w0=.0047,X=[0,.012,.05,.10,.17,.27,.40,.55,.70,.84,.95,1].map((u,j)=>j?u:0),be=[.0038,-.0030,.0048][s];
 q.capa(BRO);q.red(8,X.length-1,(v,t,j,i_)=>{const u=X[i_],k=j%8,a=(floor(k/2)+(k%2?.5+.36:.5-.36+0))*PI/2,W=w0*(1.05-.38*u)*(1-ss(.80,1.0,u)*.93)*(1+.10*(rz(i_,k+s)-.5)),q_=.76,d=W*(1.32),p=[u*L,cos(a)*d,sin(a)*d],h=fb(u*7+s*5,k*.35,2);return[mas(p,[0,be*sin(PI*u)+.0016*sin(u*11+s),.002*sin(u*5)]),[u*L/.085+s*.4,(j)/8*.45+s*.2],osc(mz([1.0,1.0,1.0],[1.25,1.10,.85],ss(.70,1,u)),.78+.5*h+(u>.86?.35*filo:0)),[1,u>.8?-.12*filo:.03,0]]});
 // la seta, machacada a martillo
 q.canto();const PF=[[.0030,.0052],[.0024,.0100],[.0002,.0128],[-.0022,.0122],[-.0044,.0086],[-.0056,.0040],[-.0060,.0001]],l=11;q.red(l,PF.length-1,(u,v,j,i_)=>{const a=u*P2,[x,r]=PF[i_],f=1+(i_>1&&i_<5?.10*(rz(j%l,s)-.5)+.05*sin(a*2+s):0);return[[x+.0009*sin(a+s)*(r/.012),cos(a)*r*f+be*0,sin(a)*r*f],[r/.05+.3*s,u*.8+.1],osc(U1,(i_>3?1.10:.85)*(.85+.3*rz(j,i_))),[1,i_>3?-.02:.08,0]]});
 q.dat={L};return q};

// ---------------------------------------------------------------- ataduras: una cinta que sigue un camino
// perfil: [de lado, hacia fuera, v, luz, borde]. La cuerda es media caña con la piel torcida; el cuero, una tira con su canto; la tela, una venda arrugada
const RC=.0036,g_=PI/180;
const PERF={cuerda:{r:RC,L:[-104,-36,36,104].map((a,i)=>[sin(a*g_)*RC,cos(a*g_)*RC,.24+a/360*3/7,i%3?1.12:.40,2]),L2:[-100,0,100].map((a,i)=>[sin(a*g_)*RC,cos(a*g_)*RC*(i===1?1.02:1),.24+a/360*3/7,i===1?1.14:.40,2]),k:CUE,tu:.064,co:U1,m:[0,.04,0],paso:.0074},
 cuero:{r:.0012,L:[[-.0070,-.0012,.02,.40],[-.0062,.0013,.05,1.30],[.0062,.0016,.22,.80],[.0070,-.0012,.25,.36]].map(a=>[...a,2]),k:CUR,tu:.066,co:U1,m:[0,-.04,0],paso:.0104},
 tira:{r:.0015,L:[[-.0125,-.0012,.0,.72,.50],[-.0050,.0016,.085,1.02,2],[.0040,.0004,.17,.86,2],[.0125,-.0004,.27,.95,.50]],k:LIN,tu:.090,co:ROJ,m:[0,.05,.10],paso:.0100}};
/** pts = [[p,n]…] → cinta. f(u,j) → [color extra, brillo extra, ancho] */
const cinta=(q,pts,pe,{L=pe.L,co=pe.co,m=pe.m,f=null,u0=0,gir=0}={})=>{const n=pts.length,w=L.length,b=q.n;let s=0;q.capa(pe.k);for(let i=0;i<n;i++){const[p,N]=pts[i],t=un(res(pts[min(n-1,i+1)][0],pts[max(0,i-1)][0])),l=un(cz(t,N)),no=cz(l,t);if(i)s+=hypot(...res(p,pts[i-1][0]));const[c,br,an]=f?f(i/(n-1),s):[U1,0,1];for(const[a,h,v,k,bo]of L)q.v(mas(mas(p,l,a*an),no,h),[u0+s/pe.tu,v+gir,i===0||i===n-1?min(bo,pe.k===LIN?.4:2):bo],por(osc(co,k),c),[m[0],m[1]+br,m[2]])}
 for(let i=0;i<n-1;i++)for(let j=0;j<w-1;j++){const a=b+i*w+j,d=a+w;q.I.push(a,a+1,d,a+1,d+1,d)}return s};
/** un cabo suelto, redondo: l caras */
const cabo=(q,pts,{r=RC,l=5,co=U1,k=CUE,tu=.064,deshilacha=true,m:m_=0}={})=>{const C=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),m=m_||max(3,(pts.length-1)*3),f=C.computeFrenetFrames(m,false),L=C.getLength();q.capa(k);q.red(l,m,(u,v)=>{const a=u*P2,o=C.getPointAt(v),n=f.normals[round(v*m)],b=f.binormals[round(v*m)],R=r*(v>.99&&deshilacha?1.25:1)*(v<.01?.9:1);return[[o.x+(n.x*cos(a)+b.x*sin(a))*R,o.y+(n.y*cos(a)+b.y*sin(a))*R,o.z+(n.z*cos(a)+b.z*sin(a))*R],[v*L/tu,u*3/7,deshilacha?(1-v)*L/.012:2],osc(co,.72+.40*(.5+.5*n.y*cos(a)+.5*b.y*sin(a))),[0,.04,0]]});
 if(deshilacha){const p=C.getPointAt(.97),t=C.getTangentAt(1);for(let j=0;j<4;j++){const a=j*1.7+r*900,d=un([t.x+.55*cos(a),t.y+.55*sin(a),t.z+.5*sin(a*2)]),e=un(cz(d,[.3,1,.2])),P0=[p.x,p.y,p.z];q.canto();q.t(q.v(mas(P0,e,r*.5),[0,.05],osc(co,.9)),q.v(mas(P0,e,-r*.5),[0,.08],osc(co,.9)),q.v(mas(P0,d,r*(3+2*rz(j,2))),[.12,.06],osc(co,1.25)))}}};

// ---------------------------------------------------------------- dónde va todo en lo montado
const HACHA={x0:-.150,xf:.402,ta:.066},corto=(m,pos)=>m==='vara'&&pos==='cruz';
/** medidas de una obra: el palo, la junta y la cabeza */
const planta=(o,i)=>{const V=cual(o.m,i),tea=o.te>0,cr=o.c&&o.pos==='cruz',pu=o.c&&!cr;let x0,L,xh;if(cr){x0=corto(o.m,o.pos)?-.24:HACHA.x0;L=HACHA.xf+HACHA.ta-x0;xh=HACHA.xf-.10}else if(o.m==='vara'){x0=tea?-.95:-1.06;L=V.L;xh=x0+L-.10}else{x0=tea?-.17:o.c?-.24:-V.L*.44;L=V.L;xh=x0+L-(o.c||tea?.10:0)}
 const x1=x0+L,gr=o.c==='lasca'?lp(.0062,.0165,o.gr):.0092;
 // la madera se abre donde entra la cabeza, y engorda en el talón del hacha
 const hin=cr?(x,a)=>{const d=(x-HACHA.xf)/.030;return .30*gr/V.r[1]*exp(-d*d)*abs(sin(a))**1.5+.14*ss(HACHA.xf+.024,HACHA.xf+.050,x)+.10*exp(-(((x-x0-.012)/.016)**2))}:pu&&o.c==='lasca'?(x,a)=>.55*gr/V.r[1]*ss(x1-.055,x1,x)*abs(cos(a))**1.5-.10*ss(x1-.01,x1,x):null,W=corto(o.m,o.pos)?{...V,r:[.0150,.0185],nu:V.nu.map(([u,a,k])=>[u*.8,a,k])}:V,F=forma(W,{x0,L,xh,hin});
 let ry=0,rz_=0;const xm=cr?HACHA.xf-.045:x1-.040;for(let k=0;k<8;k++){const a=k/8*P2,r=F.R(xm,a);ry=max(ry,abs(cos(a))*r);rz_=max(rz_,abs(sin(a))*r)}return{V:W,F,x0,x1,L,cr,pu,tea,ry,rz:rz_,gr,i}};
// el camino en ocho del hacha: en cada media vuelta (arriba, abajo, arriba…) está a un lado u otro de la hoja, en tal surco y en tal capa. Ninguna pasada comparte surco, así que todas tocan la madera; donde cambia de lado, cruza: dos vueltas de asiento, un aspa doble en cada cara, y el resto aprieta a los lados
const OCHO='L3 0,L3 0,L2 0,L2 0,L1 0,H0 0,L0 0,H1 0,H0 0,L1 0,H1 0,L0 0,H2 0,H2 0,H3 0,H3 0,H2.5 1,H1.5 1,L1.5 1,L2.5 1,L4 0,L4 0,L5 0,L5 0,L6 0,L6 0,L7 0,L7 0,L8 0,L8 0'.split(',').map(t=>[t[0]==='H'?1:-1,...t.slice(1).split(' ').map(Number)]),CRUCE=[0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,.9];
/** el camino de la atadura. ti = tirón, ju = lo que se ha aflojado. en(v) → [x,y,z,nx,ny,nz] del centro tras v vueltas */
const camino=(o,Q,at=o.at||'cuerda')=>{const pe=PERF[at],r=pe.r,al_=at==='cuerda'?-.14*r:.0012,{F}=Q,flo=ti=>1-ti;let x0,paso,y0=0,sg=1;const lib=(v,ti,k=0)=>flo(ti)*(.0020+.0016*sin(v*P2*2.3+k)+.0012*sin(v*P2*.37+1))+flo(ti)*.0042*max(0,-cos(v*P2))**2;
 if(Q.cr){const wb=.0285,sur=at==='cuerda'?.0083:.0100,P=OCHO.map(([z,c,h])=>[min(HACHA.xf+HACHA.ta-r*1.3-.002,HACHA.xf+z*(wb+sur*(.5+c))),h*r*1.7]);x0=P[0][0];paso=.0055;const en=(v,ti=1)=>{const t=max(0,v)*2,j=min(P.length-2,floor(t)),f=t-j,cr=OCHO[j][0]!==OCHO[j+1][0],s=cr?ss(.14,.86,f):f,a=t*PI,X=lp(P[j][0],P[j+1][0],s)+flo(ti)*.0030*sin(v*9.1),R=F.R(X,a)+r+al_+lp(P[j][1],P[j+1][1],f)+(cr?(CRUCE[j]||0)*r*1.42*ss(.17,.36,min(f,1-f)):0)+lib(v,ti)*1.4,e=F.eje(X);return[X,e[0]+cos(a)*R,e[1]+sin(a)*R,0,cos(a),sin(a)]};return{x0,paso,y0,r,en}}
 // de punta: vueltas juntas hasta la boca de la hendidura. El hueso y el clavo van encima del palo: la atadura los abraza a los dos
 const enc=o.c==='hueso'||o.c==='clavo',nu=at==='cuerda'?9.5:at==='cuero'?6:6,al=o.c==='hueso'?.0125:.0062;x0=Q.x1-.004-min(.072,pe.paso*nu);paso=pe.paso;if(enc)y0=al*.42;const vm=(Q.x1-.004-x0)/paso;
 const en=(v,ti=1)=>{const a=v*P2;let k=v,h=0;/* si no caben, vuelven por encima */if(v>vm){k=vm*2-v;h=r*1.7*ss(0,.5,v-vm)}const X=x0+k*paso+flo(ti)*.0022*sin(v*5.7+1),up=max(0,cos(a)),R=F.R(X,a),e=F.eje(X),la=o.c==='lasca'?max(0,(X-Q.x1+.022)/.022)*.0035*abs(sin(a)):0,q=r+max(0,al_)+h+la+lib(v,ti),y=cos(a)*(R+q)+(enc?al*2*up**.8*(.55+.45*up):0),z=sin(a)*(R+q)*(enc?1+.10*up:1);const n=un([0,cos(a),sin(a)]);return[X,e[0]+y,e[1]+z,n[0],n[1],n[2]]};return{x0,paso,y0,r,en}};
const HEC=(p,t)=>{const c=cos(t),s=sin(t);return[p[0]*c-p[2]*s,p[1],p[0]*s+p[2]*c]};
/** pone la cabeza en su sitio. → {va:p=>p, piv, punta, filo} */
const sitio=(o,Q)=>{const{x1}=Q;if(Q.cr){const y=Q.F.R(HACHA.xf,0)+.0075,t=.42,f=p=>{const q=HEC([p[0]-.034,p[1],p[2]],t);return[HACHA.xf-q[2]+.002,y-.032-q[0],-q[1]]};return{va:f,piv:[HACHA.xf,0,0],eje:[0,0,1]}}
 if(o.c==='lasca'){const t=atan2(1.30,10.4-2.4)*.96;return{va:p=>{const q=HEC([p[0]-.024,p[1],p[2]],-t);return[x1-.006+q[0],q[1]-.0,q[2]]},piv:[x1-.03,0,0],eje:[0,0,1]}}
 const R=Q.F.R(x1-.05,0);if(o.c==='hueso')return{va:p=>[x1-.070+p[0],R*.92+.0070-p[1]*1-.05*(p[0]-.02)*ss(.02,.16,p[0])*1.0,-p[2]],piv:[x1-.03,R*.8,0],eje:[0,0,1]};
 return{va:p=>[x1-.080+p[0],R*.93+.0040+p[1]-.040*max(0,p[0]-.08),p[2]],piv:[x1-.03,R*.8,0],eje:[0,0,1]}};
const raja=(q,F,xa,xb,a,w,al=.0005)=>{q.capa(MAD);q.red(4,2,(u,v,i,j)=>{const x=lp(xa,xb,u),W=w*sin(PI*min(1,u*.86+.07))**.7*(1+.25*sin(u*17+a)),b=a+(j-1)*W/F.R(x,a);return[ani(F,x,b,F.R(x,b)+al-(j===1?.0012:0)),[x/TU,v*.02],osc([.30,.24,.18],j===1?.10:.55),[0,.1,0]]})};
/** La cabeza sola, en su sitio, para poder moverla después */
const cabezaDe=o=>o.c==='lasca'?lasca(o.gr,o.filo,o.ic||0):o.c==='hueso'?hueso(o.ic||0,o.filo):clavo(o.ic||0,o.filo);
const TOP={cuerda:14,cuero:8,tira:8};
/** cuece la obra entera: una malla */
const cuece=(o,i,{quema=0}={})=>{const q=masa(),Q=planta(o,i),{F}=Q,ju=o.juego||0,ti=cl((o.ti??.6)*(1-.55*ju)),at=o.at,vu=at?min(TOP[at],o.vu):0,x1=Q.x1;const D={Q,cab:null,punta:[x1,0,0],junta:[x1-.04,0,0],filo:[x1,0,0]};
 const xs=Q.cr?HACHA.xf:x1-.038,wS=Q.cr?.060:.040,so=o.c&&vu>=1?(x,a)=>1-.42*ss(wS+.012,wS-.008,abs(x-xs)):o.te>0?(x,a)=>1-.80*ss(x1-.19-.05*(o.br||0),x1-.11,x)*max(quema,.45*(o.br||0)):null;
 palo(q,F,{l:o.m==='vara'&&!Q.cr?8:10,fin:o.c||o.te>0?'corte':'roto',tal:Q.cr?'corte':'roto',mano:.9,sombra:so,tope:Q.cr?xs-.066:o.te>0?telaDe(o,x1)[0]-.004:o.c?camino({...o,at:o.at||'cuerda'},Q).x0-.012:9,ani_:Q.cr?[xs-.028,xs,xs+.028]:o.c?[x1-.055,x1-.028]:[],paso:o.m==='vara'&&!Q.cr?.155:Q.cr?.078:.072});
 if(o.c){const S=sitio(o,Q),c=cabezaDe(o),b=q.junta(c,S.va);D.cab=[b,q.n];D.piv=S.piv;D.ejeB=S.eje;D.punta=S.va(o.c==='lasca'?(Q.cr?c.dat.corte:c.dat.pico):[c.dat.L,o.c==='hueso'?-.004:0,0]);D.filo=o.c==='lasca'?S.va(Q.cr?c.dat.corte:c.dat.pico):D.punta;D.junta=S.piv;
  if(Q.cr){const g=Q.gr*.62;raja(q,F,HACHA.xf-.052,HACHA.xf+.044,PI,g);raja(q,F,HACHA.xf-.046,HACHA.xf+.040,0,g)}else if(o.c==='lasca'){const g=Q.gr*.36;raja(q,F,x1-.095,x1-.001,PI/2,g);raja(q,F,x1-.088,x1-.001,-PI/2,g)}else raja(q,F,x1-.082,x1-.001,0,.0058)}
 if(vu>.03){const C=camino(o,Q,at),pe=PERF[at],fi=at==='cuerda'&&vu>9.1?pe.L2:pe.L,sg=at==='cuerda'&&vu>8.1?(vu>12?10:11):12,n=max(2,round(vu*sg)),P=[];for(let k=0;k<=n;k++){const e=C.en(vu*k/n,ti);P.push([[e[0],e[1],e[2]],[e[3],e[4],e[5]]])}
  const moja=at==='cuero'?o.moja||0:0,F_=(u,s)=>{const h=fb(s*22+i,3,2),a=.82+.40*h;if(at==='cuero')return[osc(mz([1.05,1,.95],[.42,.38,.36],moja),a),-.26*moja,lp(1,1.06,moja)];if(at==='tira')return[osc([1,1,1],a*(.85+.25*sin(s*95))),0,lp(1.12,.80,ti)*(.88+.24*sin(s*61+i))];return[osc([1,1,1],a),0,1]};cinta(q,P,pe,{L:fi,f:F_,gir:i*.13});
  // el remate: un cabo que se mete por debajo y asoma
  const e=C.en(vu,ti),e0=C.en(vu-.10,ti),d=un([e[0]-e0[0],e[1]-e0[1],e[2]-e0[2]]),N=[0,e[4],e[5]],lat=[sign(Q.cr?(e[0]-HACHA.xf):-1)||-1,0,0],p=[e[0],e[1],e[2]],lar=lp(.052,.026,ti);
  // el cabo sale de debajo de la última vuelta, sigue pegado al palo y, donde se le acaba, cuelga
  const ax=F.eje(e[0]),r0=hypot(e[1]-ax[0],e[2]-ax[1]),a0=vu*P2,la=lat[0],xl=la<0&&!Q.cr?C.x0-.006:1e9,ro_=at==='cuerda'?RC*.9:.0016,ra_=(t,k=1)=>{const x=e[0]+la*(.0045*min(1,t*4)+t*(lar+.012)*k),a=a0+.16+.62*ss(0,.7,t),E=F.eje(min(x,x1)),R=lp(r0+(Q.cr?0:ro_*1.6*min(1,t*4)),F.R(min(x,x1),a)+ro_,Q.cr?1:ss(xl+.008,xl-.008,x))+.0040*t*t,fu=max(0,x-x1+.004);return[x-.25*fu,E[0]+cos(a)*R-fu*.95*(.4+fu*18),E[1]+sin(a)*R]};
  if(at==='cuerda'){
   cabo(q,[mas(p,d,-.007),mas(p,d,.004),ra_(.28),ra_(.62),ra_(1)],{r:RC*.92,m:9});
   // el nudo: una lazada corta que muerde las vueltas
   cinta(q,[-1,-.5,0,.5,1].map(t=>{const c=mas(mas(p,d,t*.0022+.002),lat,-.0060*t);return[mas(c,N,.0052*(1-t*t)+.0008),N]}),pe,{f:()=>[U1,0,1.05]})}
  else{const w=at==='cuero'?.74:.66,T_=[0,.2,.45,.72,1].map(t=>{const a=a0+.16+.62*ss(0,.7,t),P_=ra_(t,.9),fu=cl((P_[0]-x1+.004)/.02);return[t?P_:mas(p,N,.0009),un([.8*fu,cos(a),sin(a)])]});cinta(q,T_,pe,{f:u=>[U1,-.2*moja,w*(1-.35*u*u)]});cinta(q,[-1,-.4,.4,1].map(t=>[mas(mas(mas(p,d,.001),lat,-.009*t),N,.0042*(1-t*t)+.0014),N]),pe,{f:()=>[[.92,.92,.92],-.2*moja,.62]})}}
 if(o.te>.05)tea(q,o,Q,F,D,quema);else if(o.te>0)D.punta=D.filo=D.junta=[Q.x1,0,0];/* [obra] te de .01: el palo ya cogido como antorcha, aún sin tela */
 return{q,D}};
// ---------------------------------------------------------------- la antorcha: tela liada, con brea o sin ella, entera o comida por el fuego
/** cuánto palo tapa la tela: [de, a] */
const TE={p:.0190,n:5.5},telaDe=(o,x1)=>[x1-.004-TE.p*(min(TE.n,o.te)+1),x1+.012];
const tea=(q,o,Q,F,D,quema)=>{const te=min(8,o.te),br=cl(o.br||0),x1=Q.x1,s=Q.V.s,{p,n:n1}=TE,v1=min(te,n1),v2=te-v1,xt=x1-.004,[xa,xb]=telaDe(o,x1),lle=v1/n1;
 // lo que abulta la tela en cada sitio: panzuda por el medio y ceñida abajo
 const Rm=x=>F.R(min(x,x1-.004),1),env=(x,a)=>Rm(x)+(.0022+.0085*lle*sin(PI*min(1,.20+.77*cl((xt-x)/(p*(n1+1)))))**.8)*(1-.22*quema)+.0008*sin(a*2+x*60+s);
 const tin=(x,a)=>{const g=fb(x*34+s,a*1.5,3),u=cl((x-xa)/(xb-xa)),pe=ss(.62-.62*br,.70-.42*br,g+.10)*ss(0,.2,br),qe=quema*ss(1.10-1.25*quema,.55-.35*quema,1-u+.55*(g-.5));let c=osc(ROJ,.70+.75*g);c=mz(c,osc(BREA,.8+1.2*g),pe*.96);c=mz(c,osc(TIZ,.45+.9*g),qe);{const z=fb(x*70+s*2,a*2.6,2);if(qe>.35)c=mz(c,[.50,.485,.46],.62*ss(.50,.66,z)*quema)};return[c,[0,.05-.62*pe*(1-qe)+.1*qe,.06*(1-pe)*(1-qe)],qe]};
 // la punta: tela remetida, en pliegues de estrella
 q.capa(LIN);{const X=[[xt-p-.004,-.0012,1],[xt-.001,-.0004,1],[x1+.003,0,.86],[x1+.0085,0,.58],[x1+.0112,0,.26],[xb,0,.004]],l=10;q.red(l,5,(u,v,j,i)=>{const a=u*P2,[x,h,k]=X[i],pl=i>1?1+.11*sin(a*4+s)*(i<5?1:0):1,R=(env(min(x,xt),a)+h)*k*pl,e=F.eje(min(x,x1)),[c,m]=tin(x,a);return[[x+(i>1&&i<5?.0016*sin(a*4+s+1):0),e[0]+cos(a)*R,e[1]+sin(a)*R],[x/.09+(1-k)*.25,a/P2*1.5],osc(c,(i===0?.6:1)*(i>1&&i<5?.80+.30*sin(a*4+s):.9)),m]})}
 // la tira va y viene: de la punta a la mano y, si sobra, otra vez arriba. Cada vuelta pisa a la anterior, así que solo se ve su canto alto y lo que deja libre la siguiente
 const pasa=(v0,n,x0,dx,h0,fin)=>{const m=max(2,round(n*12)),ex=fin?4:0,b=q.n;let ar=0,pr=null;q.capa(LIN);for(let k=0;k<=m+ex;k++){const v=n*min(k,m)/m,t=max(0,k-m)/4,a=(v0+v)*P2+t*1.05,sg=sign(dx),xe=x0+dx*v+.0017*sin(a*1.3+s)+.0012*sin(a*3.1)-sg*t*.004,w=p*1.24*(1-.30*t*t),su=t?.0010+.0095*t*t:0;const ln=[[0,-.0006,.30,2],[0,.0032,1.10,.60],[.45,.0027,1,2],[1.0,.0003,.62,2]];const c0=[xe,cos(a),sin(a)];const R0=env(xe,a);if(pr)ar+=hypot(xe-pr[0],R0*1.05*hypot(c0[1]-pr[1],c0[2]-pr[2]));pr=c0;
   for(const[d,h,l,bo]of ln){const x=xe+sg*w*d*(1-.12*t),R=env(x,a)+h0+su+(d===0&&h<0&&t?.0022:h)*(1+.30*sin(a*5.3+d*3+s))+(d===.45?.0007*sin(a*9+v*2):0),e=F.eje(min(x,x1)),[c,m_]=tin(x,a);q.v([x,e[0]+cos(a)*R,e[1]+sin(a)*R],[ar/.09+s*.1,(h<0?-.004:d*w)/.09+.13*floor(v+v0),k===m+ex?.42:bo],osc(c,l*(.90+.16*sin(a*5.3+d*2+s))),m_)}}
  for(let k=0;k<m+ex;k++)for(let j=0;j<3;j++){const a=b+k*4+j,d=a+4;q.I.push(a,a+1,d,a+1,d+1,d)}};
 pasa(0,v1,xt,-p,0,v2<.04);if(v2>=.04)pasa(v1,v2,xa+.002,p*1.35,.0030,true);
 // brea que se escurrió por el palo
 if(br>.25){const r=az(s+5);for(let j=0;j<3;j++){q.capa(PIE);const a0=j*2.1+r()*1.2,h=.022+.026*r(),w=.0052+.0026*r();q.red(4,5,(u,v_,i_,f_)=>{const v=[0,.38,.68,.84,.95,1][f_],x=xa+.010-(h+.010)*v,k=[1.25,.72,.62,.95,.86,.34][f_],b=a0+.25*v+(u-.5)*2*w*k/Rm(x),e=F.eje(x),g=(1-(2*u-1)**2)*(.0018+.0014*exp(-(((v-.84)/.16)**2)))*(v>.99?.3:1),R=F.R(x,b)+.0003+g;return[[x,e[0]+cos(b)*R,e[1]+sin(b)*R],[u*.06,v*.12],osc(BREA,1),[0,-.16+.5*quema,0]]})}}
 D.punta=[xb,0,0];D.filo=[xb,0,0];D.junta=[xa,0,0];D.tela=[xa,xb]};

// ---------------------------------------------------------------- lo que no tiene mango
/** el rollo de cuerda: tantas vueltas como metros quedan. Entero, seis; con uno, un aro flaco */
const cuerda=(i,{q:me=6}={})=>{const q=masa(),s=mod(i,3)*2+5,pe=PERF.cuerda,R=lp(.074,.094,cl(me/6)),n=max(1.3,me/(P2*R)),ve=min(6,max(1,round(n*.62))),r=.0040,L=[-100,0,100].map((a,k)=>[sin(a*g_)*r,cos(a*g_)*r,.24+a/360*3/7,k===1?1.14:.36,2]);
 // en montón: las de abajo, tapadas, no se dibujan
 const PO=(ve>5?[[1.05,0],[-1.05,0],[.55,.95],[-.55,.95],[.05,1.75]]:[[0,0],[1,0],[-1,0],[.5,1],[-.5,1]].slice(0,ve)),f2=.0077,m=ve>4?19:26;PO.forEach(([a,h],k)=>{const fa=k*1.9+s,P=[],full=n<2&&k===0?P2*min(1.6,n):P2;for(let j=0;j<=m;j++){const t=j/m*full+fa,R_=R+a*f2+.0030*sin(t*2+k)+.0022*sin(t*3+s+k*2),y=r+h*f2*.86+.0016*(1+sin(t*3+k*2.2))*(h>0?1:.25),x=cos(t)*R_*1.04,z=sin(t)*R_*.97,no=un([cos(t)*(a*.5),1.05,sin(t)*(a*.5)]);P.push([[x,y,z],no])}cinta(q,P,pe,{L,f:(u,s_)=>[osc(U1,(h<.5?.78:1)*(.80+.42*fb(s_*20+k*3,s,2))),0,1],u0:k*.37})});
 // el cabo que las ata, y el que sale
 const t0=.9,c=[cos(t0)*R,0,sin(t0)*R],ra=[cos(t0),0,sin(t0)],w=(ve>2?1.55:ve>1?.9:.55)*f2+r,h=(ve>5?2.1:ve>3?1.35:.55)*f2+r*1.6;if(ve>1){const P=[];for(let j=0;j<=11;j++){const a=-.35+j/11*(P2*1.42),y=max(.0035,h*.52+cos(a)*h*.62),k=.0045*(j/11*2-1);P.push([mas(mas([0,y,0],c),mas(osc(ra,sin(a)*(w+.002)),[-ra[2]*k,0,ra[0]*k])),un([ra[0]*sin(a),cos(a),ra[2]*sin(a)])])}cinta(q,P,pe,{L})}
 const e=[-ra[2],0,ra[0]];cabo(q,[mas(mas(c,ra,w*.8),[0,h*.7,0]),mas(mas(c,ra,w+.012),e,.012),mas(mas(c,ra,w+.022),e,.040),mas(mas(c,ra,w+.012),e,.070)].map((p,k)=>[p[0],k?.0042:p[1],p[2]]),{r:.0038,l:4,m:7});
 return q.posa(.0004)};
// un camino con curvas por el suelo, para lo que es cinta: correa y tira
const enrosca=(q,{L,w,t,f,k,tu,tv,co,m=[0,.03,0],n=34,bo=2,lado=[1.7,.55]})=>{const P=Array.from({length:n+1},(_,i)=>f(i/n));let s=0;const D=[];for(let i=0;i<=n;i++){const a=P[max(0,i-1)],b=P[min(n,i+1)],T_=un(res(b[0],a[0])),N=un(P[i][1]),l=un(cz(T_,N)),no=cz(l,T_);if(i)s+=hypot(...res(P[i][0],P[i-1][0]));D.push([P[i][0],l,no,s,P[i][2]??1])}
 // dos caras y dos cantos
 const h=t/2,Ca=[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]];for(let c=0;c<4;c++){const[a,b,d,e]=Ca[c],can=c%2;q.capa(k);const W=can?1:2;q.red(W,n,(u,v,j,i)=>{const[p,l,no,s_,an]=D[i],x=can?a:lp(a,d,u),y=can?lp(b,e,u):b,wi=w/2*an*(1+.05*sin(s_*70+a)),ab=!can&&j===1?.12*t*sin(s_*40):0,fin=i===0||i===n;return[mas(mas(p,l,x*wi),no,y*h+ab),[s_/tu,(can?.4+u*t/w*.5:.05+u)*tv,!can&&(j!==1)||fin?bo:2],osc(co,can?lado[0]:(b<0?.80:1)*(.80+.38*fb(s_*17+c,u*3,2))),can?[m[0],m[1]+.12,m[2]]:m]})}return s};
const correa=(i,{q:me=1.2}={})=>{const q=masa(),s=mod(i,2),v=lp(.8,1.75,cl(me/1.2));enrosca(q,{w:.0135,t:.0026,k:CUR,tu:.066,tv:.22,co:U1,n:round(lp(22,38,cl(me/1.2))),lado:[1.75],f:u=>{// de canto y en espiral, como se queda un cuero que se deja caer, con el cabo tendido
  const a=(1-u)*v*P2+.4,e=ss(.84,1,u),R=lp(.018,.052,ss(0,.86,u)**.9)+e*.018,x=cos(a)*R*1.12+e*.030,z=sin(a)*R+e*.004*s,in_=1-ss(.78,.98,u);return[[x,.0068*in_+.0016+.0028*sin(a*2+s)*in_*0+.0016*in_*u,z],[-cos(a)*in_,.16+.84*(1-in_),-sin(a)*in_]]}});return q.posa(.0004)};
const tira=(i,{q:me=1.2}={})=>{const q=masa(),s=mod(i,2),k=cl(me/1.2);enrosca(q,{w:.047,t:.0011,k:LIN,tu:.090,tv:.50,co:ROJ,m:[0,.05,.16],n:round(lp(26,38,k)),lado:[1.35],bo:.42,f:u=>{// liada floja, como se guarda una venda, y el cabo por el suelo
  const v=lp(1.6,3.1,k),e=.64,R1=lp(.0125,.0185,k),z=.0022*sin(u*9+s*2);if(u<e){const t=u/e,a=-PI/2-(1-t)*v*P2,R=lp(.0052,R1,t)*(1+.07*sin(a*2+s+t*3));return[[cos(a)*R*1.12,R1+sin(a)*R*(t>.9?1:.95),z+.004*(1-t)],[cos(a),sin(a),0],1-.05*sin(u*31)**2]}const t=(u-e)/(1-e),x=t*lp(.055,.115,k);return[[x,.0006+.0052*sin(PI*min(1,t*1.02))**2*(.35+fb(u*15+s*3,2,2))+.0030*max(0,sin(t*17+s))*(1-t*.4)+.0050*ss(.86,1,t),z+.016*t*t*(s?-1:1)],[.35*cos(t*17+s)*ss(0,.15,t),-1,.12*sin(t*9)],1-.08*sin(t*9+s)**2]}});return q.posa(.0004)};
/** jirón de vela roja, doblado en tres y echado sobre la capa */
const tela=(i,{q:me=1.6}={})=>{const q=masa(),s=mod(i,2)*7+2,A=.232,B=.176,k=lp(.62,1,cl(me/1.6)),PL=[[0,-.5,0],[0,-.22,.1],[0,.08,0],[0,.36,.1],[.25,.5,0],[.75,.505,0],[1,.38,0],[1.06,.12,.4],[1,-.14,.2],[1.02,-.38,.2],[1.25,-.485,0],[1.75,-.48,0],[2,-.36,0],[2.12,-.20,.7],[2.05,-.06,.3],[2.0,.06,.6],[1.62,.115,0]],w=12;
 q.capa(LIN);q.red(w,PL.length-1,(u,v,x_,j)=>{const[ca,z,ar]=PL[j],x=u-.5,pl=sin(x*12+z*7+s)*.60+sin(x*25-z*11+s*2)*.32,h=fb(u*5+s,j*.55+s,2)-.40,bo=(x_===0||x_===w)?0:(j===0||j===PL.length-1)?0:1,lev=j>=PL.length-3?ss(.55,1,u)*.012*(j-PL.length+4)/3:0,y=.0012+ca*.0062+(.0032+.0042*ca)*(1+pl)*(.45+.55*bo)+.020*max(0,h)*min(1,ca+.4)+lev,xx=x*A*(1-.035*ca+.26*h+.05*sin(z*9+ca*2+s))+(ca>1?.010-.045*(z+.5):0)-.004*ca,zz=(z*B+.006*sin(u*7+ca*2)+.007*sin(u*14+j*.4+s))*k,so=(.58+.30*(1+pl)*.8)*(ca%1>.1?1.12:1)*(j<4?.70:1);return[[xx,y,zz],[u*A/.090,(j<5?j*.045:j*.055)*B/.045+s*.1,bo?2.4:.36],osc(mz(ROJ,[.62,.16,.11],.5*fb(u*4+s,j*.4,3)),so*(.86+.32*fb(u*11,j*.9+s,2))),[0,.05,.14]]});return q.posa(.0004)};
/** manga de remo: un tubo de cuero de buey, cosido a lo largo y aplastado */
const cuero=i=>{const q=masa(),s=mod(i,2)*3+1,L=.205,t=.0030,l=16,PX=[0,.10,.25,.42,.58,.75,.90,1];
 const sec=(u,a,e=0)=>{const W=lp(.074,.052,u)*(1+.05*sin(u*6+s)),h=(.0125+.0075*sin(u*4+s)**2+.007*exp(-((u/.12)**2))+.0035*exp(-(((1-u)/.12)**2))),c=cos(a),z=sin(a),k=sign(c)*abs(c)**.80,y=k*h*(1+.30*sin(z*6+u*7+s)*(c>0?1:0))-(c>0?.0060*exp(-(((z-.15)/.38)**2))*sin(PI*u):0);return[(u-.5)*L+.006*sin(a*2+s)*(u<.02||u>.98?1:0),max(-h*.92,y)*(1-e*t/h*1.0),z*(W/2*1.0-e*t)]},co=(u,a,d)=>osc(mz([1.15,1.10,1.02],[.70,.66,.64],ss(.38,.62,fb(u*6+s,sin(a)*2+cos(a),3))),d);
 // por fuera, el canto de las dos bocas y un trozo por dentro
 q.capa(CUR);q.red(l,PX.length-1,(v,w,j,k)=>{const a=v*P2,u=PX[k],x=sec(u,a);return[x,[u*L/.085,v*1.55+.2],osc(co(u,a,1),(.86+.24*cos(a))*(k===0||k===PX.length-1?1.3:1)*(1+.45*abs(sin(a))**8)),[0,-.02,0]]});
 for(const[u,u2]of[[0,.16],[1,.86]]){q.capa(CUR);q.red(l,1,(v,w)=>{const a=v*P2;return[sec(u,a,w),[w*.03,v*1.5],osc([2.3,2.1,1.75],.85+.3*rz(round(v*l),s)),[0,.22,0]]});q.canto();q.red(l,1,(v,w)=>{const a=v*P2,u_=w?u2:u;return[sec(u_,a,1),[u_*L/.085,v*1.5+.4],osc([1.5,1.45,1.35],w?.10:.62),[0,.2,0]]})}
 // la costura, con hilo de cáñamo, y sus agujeros
 for(let k=0;k<7;k++){const u=.08+k*.14,a=.55,p=sec(u,a-.10),p2=sec(u+.045,a+.12),n=[0,.95,.3];cinta(q,[[mas(p,n,-.0004),n],[mas(mz(p,p2,.5),n,.0016),n],[mas(p2,n,-.0004),n]],PERF.cuerda,{L:PERF.cuerda.L2.map(b=>[b[0]*.52,b[1]*.5,b[2],b[3],2]),f:()=>[[1.1,1.05,1],0,1]})}
 return q.posa(.0004)};
/** una pella de brea en el culo de un cacharro roto */
const brea=(i,{q:me=1}={})=>{const q=masa(),s=mod(i,2)*4+3,n=15,r=az(s),bo=Array.from({length:n},(_,j)=>.86+.26*rz(j,s)+.05*sin(j*2.1)),R=.054,t=.0082,al=x=>.0250*x*x,B=(j,k)=>{const a=j/n*P2,e=bo[j%n]*k*R;return[cos(a)*e*1.08,al(e/R),sin(a)*e*.92]},BA=[1.30,.60,.36];
 q.capa(PIE);const ba=(j,k,d)=>osc(BA,d*(.75+.5*fb(j*.7+s,k*3,2)));
 q.red(n,2,(u,v,j,k)=>{const p=B(j,[.22,.66,1][k]);return[mas(p,[0,t,0]),[p[0]/.15,p[2]/.15],ba(j,k,.86),[0,.55,0]]});q.canto();q.red(n,1,(u,v,j,k)=>{const p=B(j,1);return[mas(p,[0,k?-.0002:t,0]),[u*1.4,k*.05],ba(j,k,1.22),[0,.6,0]]});q.canto();q.red(n,2,(u,v,j,k)=>{const p=B(j,[1,.66,.02][k]);return[mas(p,[0,k===2?0:-.0004,0]),[p[0]/.15,p[2]/.15],ba(j,k,.62),[0,.55,0]]});
 // la pella: brillante, con un pegote estirado y la marca del palo
 q.capa(PIE);const e=lp(.45,1,cl(me)),H=.0185*e,m=15;q.red(m,5,(u,v,j,k)=>{const a=u*P2,x=[1,.90,.68,.42,.18,0][k],ra=.036*sqrt(e)*(1+.14*sin(a*2+s)+.08*sin(a*3+s*2)),y=t-.001+al(ra*x/R)*(x>.8?1:.6)+H*[.0,.46,.82,.98,1.0,.94][k]*(1+.14*sin(a*2+x*4+s))-.0065*exp(-(((x*cos(a)-.15)/.20)**2+((x*sin(a)+.1)/.55)**2));return[[cos(a)*ra*x*1.04-.004,y,sin(a)*ra*x*.94],[u*.9+.1*s,x*.3],osc(BREA,.85+.5*rz(j,k)),[0,-.13+.10*fb(a*2,x*4,2),0]]});
 return q.posa(.0008)};
const sueltoPalo=(m,i,{fin='roto',L=null,pun=.075}={})=>{const V=cual(m,i),q=masa(),l=L||V.L,F=forma(V,{x0:-l/2,L:l,xh:l*.62,pun:fin==='punta'?pun:0});palo(q,F,{l:m==='vara'?8:10,fin,paso:m==='vara'?.150:.072,sombra:fin==='punta'?(x)=>1+.55*ss(l/2-.085,l/2-.06,x):null});return q};

/** la capa enrollada y atada con dos vueltas de cuerda a cada lado, con espiral de tela en las dos puntas */
const rollo=()=>{const q=masa(),L=.44,R=.058,s=5,cin=x=>1-.14*exp(-(((abs(x)-.11)/.017)**2)),rad=(x,a)=>{const pl=1+.042*sin(x*38+a*2+s)+.020*cos(a*3-x*19),sol=.0035*ss(.15,.22,a)*ss(.55,.26,a);return R*cin(x)*pl+sol},co=(x,a,k=1)=>{const h=fb(x*24+s,a*2.1,3),so=.78+.22*sin(x*38+a*2+s)-.26*exp(-(((abs(x)-.11)/.018)**2));return osc(mz(ROJ,[.22,.038,.032],.35+.35*h),k*so*(.84+.32*h))};
 // cuerpo del rollo (eje en x, centrado en 0)
 q.capa(LIN);const W_=28,N_=16;q.red(W_,N_,(u,v)=>{const a=u*P2,x=(v-.5)*L,r=rad(x,a);return[[x,cos(a)*r,sin(a)*r],[x/.11,u*1.85,2],co(x,a),[0,.06,.06]]});
 // las dos puntas: espiral real de la tela (4 vueltas con relieve y surco oscuro entre capas)
 for(const sg of[-1,1]){q.canto();q.capa(LIN);const x0=sg*L/2,WA=36,VR=14;q.red(WA,VR,(u,v)=>{const a=u*P2,rr=v*rad(x0,a)*.99,sp=v*4.2+u*sg,fr=sp-floor(sp),sur=sin(PI*fr),ce=ss(.06,.20,v),rel=sg*(.0036*(sur-.45)*ce-.0042*(1-v)),k=(v<.08?.20:.22+1.08*sur**1.4)*(.88+.22*fb(cos(a)*v*8+sg,sin(a)*v*8,2));return[[x0+rel,cos(a)*rr,sin(a)*rr],[v*.35+sg*.2,u*1.5,2],osc(ROJ,k),[0,.08,.05]]});
  if(sg>0){/* invierte las caras de la punta +x para que mire hacia fuera */const n=WA*VR*6,o=q.I.length-n;for(let i=o;i<q.I.length;i+=3){const t=q.I[i+1];q.I[i+1]=q.I[i+2];q.I[i+2]=t}}}
 // dos ataduras dobles de cuerda en x = ±0,11 con nudo discreto arriba
 const pe=PERF.cuerda;for(const x0 of[-.11,.11])for(const dx of[-.0055,.0055]){const x=x0+dx,P=[],m=24;for(let j=0;j<=m;j++){const a=j/m*P2,r=rad(x,a)+RC*.72;P.push([[x,cos(a)*r,sin(a)*r],[0,cos(a),sin(a)]])}cinta(q,P,pe,{L:pe.L2,f:(u,s_)=>[osc(U1,.86+.26*fb(s_*20+x0*50,3,2)),0,1],u0:x0*7+dx*30})}
 return q};
const HACE={rama:(i)=>sueltoPalo('rama',i).posa(),vara:i=>sueltoPalo('vara',i).posa(),arpon:i=>sueltoPalo('rama',i,{fin:'punta'}).posa(),pedernal,canto,lasca:(i,o)=>{const q=lasca(o.gr??.4,o.filo??1,i),m=masa();m.junta(q,p=>[p[0]-.052,p[1],p[2]]);return m.posa(.0004)},
 hueso:(i,o)=>{const q=hueso(i,o.filo??1),m=masa(),L=q.dat.L;m.junta(q,p=>[p[0]-L*.5,p[1],p[2]]);return m.posa(.0006)},clavo:(i,o)=>{const q=clavo(i,o.filo??1),m=masa(),L=q.dat.L,t=.055;m.junta(q,p=>[(p[0]-L*.5),p[1]-(p[0]-.02)*t,p[2]]);return m.posa(.0006)},
 cuerda,cuero,correa,tira,tela,brea,rollo,zurron:(i,o)=>{const a={ll:o.ll??.5,bo:o.bo||0},q=bolson(masa(),{...a,k:CUR});if(a.bo<.6)for(const L of lazo(a))cabo(q,L,{r:.0042,l:5,m:46});return q},
 /** las dos correas: aquí solo la red; por dónde van lo dice mochila.js en cada cuadro */correaje:()=>{const q=masa();for(const s of[0,1]){q.capa(CUR);q.red(6,26,(u,v)=>[[u+s*3,0,v],[v*9.5,u*.36+s*.5],osc([1,.84,.66],(.86+.24*rz(round(v*26),s))*(u>.2&&u<.3?1.25:1)),[0,.03,0]])}return q}};
const MONT=/^(hacha|lanza|antorcha)$/;
// lo que cambia la forma, a escalones: así no se vuelve a cocer por nada
const ra=(x,n)=>round((x||0)*n)/n,seña=(o,i,qe)=>[o.m,o.c,ra(o.gr,20),o.pos,o.at,ra(o.vu,24),ra(o.ti,16),ra(o.moja,5),ra(o.filo,8),ra(o.juego,10),ra(o.te,2)+(o.te>0?'t':''),ra(o.br,5),ra(qe,6),i].join();
const DEF={m:'rama',c:null,gr:.4,pos:null,at:null,vu:0,ti:0,moja:0,filo:1,juego:0,te:0,br:0,luz:0};
export function piezas(M,pi){const G=new Map(),VI=new Set(),gS=new T.PlaneGeometry(1,1).rotateX(-PI/2),gA=new T.RingGeometry(.4,1.6,24,1).rotateX(-PI/2);{const u=gA.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,i<25?0:1,.5)}
 const malla=g=>{const a=new T.Mesh(g,pi.mat);a.castShadow=a.receiveShadow=true;return a},tri=g=>g.index.count/3,guarda=(k,f)=>{let g=G.get(k);if(!g)G.set(k,g=f().geo());return g};
 const som=(g,k,q)=>{if(k==='cuerda'||k==='correa'){/* lo que es un aro pesa en aro */const a=new T.Mesh(gA,pi.sombra),r=k==='cuerda'?lp(.074,.094,cl((q??6)/6)):.043;a.scale.set(r*1.03,1,r);a.position.y=.0014;return a}const b=g.boundingBox,a=new T.Mesh(gS,pi.sombra),w=b.max.x-b.min.x,d=b.max.z-b.min.z;a.scale.set(w*1.18+.03,1,d*1.35+.05);a.position.set((b.min.x+b.max.x)/2,.0014,(b.min.z+b.max.z)/2);return a};
 const PZ={mat:pi.mat,tiene:k=>k in HACE||MONT.test(k),
  haz(k,i=0,o=null){o=o||{};i=o.vi??i;/* vi = cuál es: la misma rama, suelta o montada */const g_=new T.Group();g_.userData.k=k;let a,tr,s=o.sombra!==false;
   if(MONT.test(k)||o.m&&(o.c||o.te>0)){const ob=o.m?o:{...DEF,...(k==='antorcha'?{te:8,luz:120}:{c:'lasca',gr:.5,pos:k==='hacha'?'cruz':'punta',at:'cuerda',vu:6,ti:.6})},h=PZ.monta(ob,i);// tumbada: el hacha cae de lado, con la hoja plana en el suelo
    const e=h.o,cr=ob.c&&ob.pos==='cruz';if(cr)e.rotation.x=-PI/2;/* con la hoja hacia él: la mano que la deja, o la coge, queda encima del mango */const b=new T.Box3().setFromObject(e);e.position.set(-(b.min.x+b.max.x)/2,-b.min.y-.001,-(b.min.z+b.max.z)/2);g_.add(e);tr=h.tr;g_.userData.monta=h;if(s){b.translate(e.position);const x=som({boundingBox:b});g_.add(x);g_.userData.som=x}return{o:g_,k,tr,pinta:h.pinta,fuera:h.fuera}}
   if(!(k in HACE))return null;const q=o.q===undefined?null:ra(o.q,k==='cuerda'?4:5),op={...(q===null?{}:{q}),...(o.gr===undefined?{}:{gr:ra(o.gr,12)}),...(o.filo===undefined?{}:{filo:ra(o.filo,6)}),...(o.nucleo===undefined?{}:{nucleo:ra(o.nucleo,4)}),...(o.ll===undefined?{}:{ll:ra(o.ll,6)}),...(o.bo===undefined?{}:{bo:ra(o.bo,4)})},n=/rama|arpon|pedernal|canto|lasca|hueso|clavo|cuerda/.test(k)?mod(i,3):mod(i,2),g=guarda(k+n+JSON.stringify(op),()=>HACE[k](n,op));a=malla(g);g_.add(a);tr=tri(g);if(s){const x=som(g,k,op.q);g_.add(x);g_.userData.som=x}return{o:g_,k,tr}},
  monta(obra,i=0){i=obra.vi??i;const o=new T.Group(),a=malla(new T.BufferGeometry()),H={o,tr:0,punta:[0,0,0],junta:[0,0,0],filo:[0,0,0],malla:a};let se=null,D=null,P0,N0,ba=0;o.add(a);o.userData.k='obra';const R=new T.Matrix4(),v=new T.Vector3(),E=new T.Euler();
   // la cabeza que baila: se mueven sus vértices, no se crea nada
   const mueve=(b,ju)=>{if(!D.cab)return;const A=a.geometry.attributes,[i0,i1]=D.cab,cr=D.Q.cr,x=D.piv,am=.035+.16*ju;E.set(cr?.35*b*am:0,cr?0:b*am*.8,cr?b*am-.05*ju:-.10*ju+b*am*.5);R.makeRotationFromEuler(E);const P=A.position.array,N=A.normal.array;for(let k=i0;k<i1;k++){const q=k*3,e=(k-i0)*3;v.set(P0[e]-x[0],P0[e+1]-x[1],P0[e+2]-x[2]).applyMatrix4(R);P[q]=v.x+x[0];P[q+1]=v.y+x[1];P[q+2]=v.z+x[2];v.set(N0[e],N0[e+1],N0[e+2]).applyMatrix4(R);N[q]=v.x;N[q+1]=v.y;N[q+2]=v.z}for(const t of[A.position,A.normal]){t.clearUpdateRanges();t.addUpdateRange(i0*3,(i1-i0)*3);t.needsUpdate=true}ba=b};
   H.pinta=(ob,{baila=0,quema}={})=>{const q={...DEF,...ob},qe=quema??ob.quema??0,s=seña(q,i,qe);let nu=false;if(s!==se){se=s;const c=cuece(q,i,{quema:qe}),g=c.q.geo();a.geometry.dispose();a.geometry=g;D=c.D;H.tr=tri(g);H.punta=D.punta;H.junta=D.junta;H.filo=D.filo;if(D.cab){const[i0,i1]=D.cab;P0=g.attributes.position.array.slice(i0*3,i1*3);N0=g.attributes.normal.array.slice(i0*3,i1*3);g.boundingSphere.radius+=.02}nu=true}
    const b=baila*(q.juego>0?1:.15);if(D.cab&&(nu&&(b||q.juego)||abs(b-ba)>.004))mueve(b,q.juego);return H};
   H.fuera=()=>{VI.delete(H);o.removeFromParent();a.geometry.dispose()};VI.add(H);return H.pinta(obra)},
  palo(i=0,largo=null){const m=largo>1?'vara':'rama',L=largo||undefined,g=guarda('p'+m+mod(i,m==='vara'?2:3)+(L||''),()=>sueltoPalo(m,i,{L}));const o=new T.Group();o.add(malla(g));return{o,tr:tri(g)}},
  cabeza(c,{gr=.4,i=0,filo=1}={}){const g=guarda('c'+c+mod(i,3)+ra(gr,12)+ra(filo,6),()=>{const q=cabezaDe({c,gr,filo,ic:i}),m=masa(),L=q.dat.L;m.junta(q,p=>[p[0]-L/2,p[1],p[2]]);return m}),o=new T.Group();o.add(malla(g));return{o,tr:tri(g)}},
  junta(obra,i=0){i=obra.vi??i;const q={...DEF,...obra},Q=planta(q,i),C=camino(q,Q,q.at||'cuerda');return{R:[Q.ry,Q.rz],x0:C.x0,paso:C.paso,y0:C.y0,r:C.r,en:C.en}},
  largo(obra,i=0){i=obra.vi??i;const Q=planta({...DEF,...obra},i);return[Q.x0,Q.x1]},
  /** dónde se asienta la cabeza suelta de PZ.cabeza en esa obra (con su c y su pos): una matriz, en los ejes del mango */asiento(obra,i=0){i=obra.vi??i;const q={...DEF,...obra},S=sitio(q,planta(q,i)),l=cabezaDe(q).dat.L/2,f=(x,y,z)=>new T.Vector3(...S.va([x+l,y,z])),o=f(0,0,0),e=.01,X=f(e,0,0).sub(o).normalize(),Z=f(0,0,e).sub(o).normalize();return new T.Matrix4().makeBasis(X,new T.Vector3().crossVectors(Z,X),Z).setPosition(o)},
  /** un palo a medio afilar, centrado: p de 0 a 1. Y dónde le acaba la punta */punta(m,i,p){const n=round(cl(p)*6),L=cual(m,i).L,g=guarda('af'+m+mod(i,m==='vara'?2:3)+n,()=>sueltoPalo(m,i,n?{fin:'punta',pun:.012+.063*n/6}:{}));const o=new T.Group();o.add(malla(g));return{o,tr:tri(g),L,n}},
  viva(at='cuerda',N=240){const pe=PERF[at],L=pe.L,w=L.length,n=(N+1)*w,g=new T.BufferGeometry(),A={};for(const[k,m]of[['position',3],['normal',3],['color',3],['aU',3],['aM',4]]){A[k]=new Float32Array(n*m);g.setAttribute(k,new T.BufferAttribute(A[k],m).setUsage(T.DynamicDrawUsage))}const I=[];for(let i=0;i<N;i++)for(let j=0;j<w-1;j++){const a=i*w+j,d=a+w;I.push(a,a+1,d,a+1,d+1,d)}g.setIndex(I);const o=malla(g);o.frustumCulled=false;g.setDrawRange(0,0);
   // la normal de cada raya de la cinta, una vez: hacia fuera y hacia el lado
   const NP=L.map(([a,h],j)=>{const p=L[max(0,j-1)],s=L[min(w-1,j+1)],x=-(s[1]-p[1]),y=s[0]-p[0],l=hypot(x,y)||1;return at==='cuerda'?[a/pe.r,h/pe.r]:[x/l,y/l]});for(let i=0;i<=N;i++)for(let j=0;j<w;j++){const k=i*w+j;A.aM.set([pe.k,...pe.m],k*4)}
   const V_={o,/** L = [x,y,z,nx,ny,nz, …] · n = cuántos puntos valen · ti afina la venda · moja oscurece el cuero */pon(X,{n:np=X.length/6|0,moja=0,ti=.5}={}){const m=min(N+1,np);if(m<2){g.setDrawRange(0,0);return V_}let s=0;const an=at==='tira'?lp(1.12,.80,ti):1,os=1-.6*(at==='cuero'?moja:0);for(let i=0;i<m;i++){const a=max(0,i-1)*6,b=min(m-1,i+1)*6,k=i*6;let tx=X[b]-X[a],ty=X[b+1]-X[a+1],tz=X[b+2]-X[a+2],l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const nx=X[k+3],ny=X[k+4],nz=X[k+5];let lx=ty*nz-tz*ny,ly=tz*nx-tx*nz,lz=tx*ny-ty*nx;l=hypot(lx,ly,lz)||1;lx/=l;ly/=l;lz/=l;const ox=ly*tz-lz*ty,oy=lz*tx-lx*tz,oz=lx*ty-ly*tx;if(i)s+=hypot(X[k]-X[k-6],X[k+1]-X[k-5],X[k+2]-X[k-4]);
      for(let j=0;j<w;j++){const[e,h,v,c]=L[j],[p,q]=NP[j],z=(i*w+j)*3,E=e*an;A.position[z]=X[k]+lx*E+ox*h;A.position[z+1]=X[k+1]+ly*E+oy*h;A.position[z+2]=X[k+2]+lz*E+oz*h;A.normal[z]=lx*p+ox*q;A.normal[z+1]=ly*p+oy*q;A.normal[z+2]=lz*p+oz*q;for(let d=0;d<3;d++)A.color[z+d]=pe.co[d]*c*os;A.aU[z]=s/pe.tu;A.aU[z+1]=v;A.aU[z+2]=L[j][4]}}
     for(const d of['position','normal','color','aU'])g.attributes[d].needsUpdate=true;g.setDrawRange(0,(m-1)*(w-1)*6);return V_},fuera(){VI.delete(V_);o.removeFromParent();g.dispose()}};VI.add(V_);return V_},
  fuera(){for(const h of[...VI])h.fuera();for(const g of G.values())g.dispose();G.clear();gS.dispose();gA.dispose()}};return PZ}
/** las de este sitio: se hacen una vez y se guardan en M.piezas. cede = el de cambio.js, si se hacen mientras se juega (atrezo.js) */
export const piezasDe=async(M,lee,cede)=>M.piezas??=piezas(M,await pieles(M,lee,cede));
