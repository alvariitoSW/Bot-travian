// Los dedos que tocan: cada falange se cierra hasta dar con la pieza y se apoya; la yema cede, no se clava. No dibuja nada ni usa three: corre igual en Node.
//   const TC=tacto(so.malla)                        malla = {ind (piel.json), p, i, w}: de ahí salen los huesos y lo gorda que es cada falange
//   TC.sitio({l,pieza,punto,modo,eje,desde,…})  → {p,q,brazo,pasa,…}  dónde va la muñeca y cómo se gira para que la palma quede pegada; pasa = grados fuera de lo que da un brazo
//   TC.agarre({l,muñeca:{p,q},piezas,modo,fuerza,…}) → h      los 20 números de la mano (abajo). muñeca: un punto x del cuerpo en reposo cae en q·(x − muñeca en reposo) + p
//   TC.toma(e,{lo mismo}) → e.h                      igual, pero solo piensa si algo ha cambiado: es el de cada cuadro. e = {} por mano
//   TC.mueve(e,h,dt,{prisa,fuerza,frio}) → e.h                el camino: un dedo detrás de otro, con pulso
//   modos: 'puño' (mango) · 'pinza' (yemas) · 'lado' (pulgar contra el lado del índice: tirar fuerte) · 'palma' (piedra) · 'gancho' (tirar) · 'suelta' (nada)
//   aire = metros de más: con aire .012 la mano va abierta un poco más que la pieza, lista para cogerla
// h, en radianes: [pulgar 0-2, índice 3-5, corazón 6-8, anular 9-11, meñique 12-14 → cuánto dobla cada hueso, 0 = recto · 15-18 → de lado, + hacia el pulgar · 19 → el pulgar, por delante de la palma]
const {sin,cos,sqrt,hypot,max,min,abs,acos,exp,PI,atan2}=Math,GR=PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x;
const de=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},sin_=(v,e)=>un(mas(v,e,-pt(v,e)));
/** topes de cada hueso, en grados: [mínimo, máximo]. La punta va atada a la de en medio (abajo) */
export const TOPES={nudillo:[-12,90],media:[-3,110],punta:[-8,80],lado:[-16,16],pulgar:[[-30,48],[-8,62],[-14,80]],opone:[-30,62],muneca:{dobla:[-70,80],lado:[-30,20]},antebrazo:[-90,90]};
export const NH_=20;
// ---------------------------------------------------------------- los huesos
/** ejes de cada articulación, sacados de piel.json. Los usa también piel.js, para que lo que se calcula sea lo que se ve */
export function ejes(ind,l){const J=ind.manos[l].j,w=ind.muñeca[l],fd=un(de(J[6],w)),tr=sin_(de(J[3],J[12]),fd);let pal=cz(fd,tr);if(pt(pal,de(J[8],J[6]))<0)pal=pal.map(x=>-x);
 const E={l,w,fd,tr,pal,J:[],ax:[],a0:[],sg:pt(cz(fd,tr),pal)<0?-1:1};for(let f=0;f<5;f++)for(let i=0;i<3;i++){const h=f*3+i;let d,b,ax;
   d=un(i<2?de(J[h+1],J[h]):de(J[h],J[h-1]));b=i?un(de(J[h],J[h-1])):un(de(J[h],w));
   if(f){ax=un(cz(d,pal));E.a0.push(i?atan2(pt(cz(b,d),ax),pt(b,d)):atan2(pt(cz(fd,d),ax),pt(fd,d)));if(i===2)E.a0[h]=5*GR}
   else{ax=un(cz(un(de(J[2],J[1])),un(de(J[6],J[1]))));E.a0.push([0,10*GR,8*GR][i])}
   E.ax.push(ax);
   // el hueso de la malla va pegado al dorso: si gira ahí, la palma del dedo se arruga y la pieza no cabe. Se baja un poco el eje, y al cerrar asoma el nudillo
   E.J.push(f?mas(J[h],pal,[.0025,.0035,.0025][i]):J[h].slice())}
 // el pulgar pasa por delante de la palma girando sobre su base
 E.op=un(mas(fd,pal,.25));if(pt(cz(E.op,tr),pal)<0)E.op=E.op.map(x=>-x);
 // de lado, + hacia el pulgar
 E.la=pal.map(x=>x*(pt(cz(pal,fd),tr)>0?1:-1));
 // lo que hay que girar cada dedo para que vaya junto al corazón
 const m=un(de(J[7],J[6]));E.junta=[1,2,3,4].map(f=>{const d=un(de(J[f*3+1],J[f*3]));return atan2(pt(cz(d,m),E.la),pt(d,m))});return E}
const qej=(o,k,e,a)=>{const s=sin(a/2);o[k]=e[0]*s;o[k+1]=e[1]*s;o[k+2]=e[2]*s;o[k+3]=cos(a/2)},qpor=(o,k,a,i,b,j)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=ax*bw+aw*bx+ay*bz-az*by;o[k+1]=ay*bw+aw*by+az*bx-ax*bz;o[k+2]=az*bw+aw*bz+ax*by-ay*bx;o[k+3]=aw*bw-ax*bx-ay*by-az*bz};
const q1=new Float64Array(4),q2=new Float64Array(4),R_=k=>TOPES[k].map(x=>x*GR),TN=R_('nudillo'),TM=R_('media'),TP=R_('punta'),TL=R_('lado'),TO=R_('opone'),TU=TOPES.pulgar.map(v=>v.map(x=>x*GR));
/** los topes de un número de la mano. ex = lo que ceden de más los nudillos hacia atrás cuando el suelo los empuja (con peso, unos 45 grados) */
export const tope=(k,v,h,ex=0)=>{if(k<3)return cl(v,TU[k][0],TU[k][1]);if(k>18)return cl(v,TO[0],TO[1]);if(k>14)return cl(v,TL[0],TL[1]);const i=k%3;if(!i)return cl(v,TN[0]-ex,TN[1]);if(i===1)return cl(v,TM[0],TM[1]);/* la punta no dobla sola: la tira el mismo tendón que a la de en medio */const m=h?h[k-1]:1;return cl(v,TP[0],min(TP[1],22*GR+m*.80))};
/** de h a un giro por hueso (15 cuaterniones seguidos) */
export function giros(E,h,Q,ex=h.ex||0){for(let f=0;f<5;f++)for(let i=0;i<3;i++){const k=f*3+i,a=tope(k,h[k],h,ex)-E.a0[k];if(i)qej(Q,k*4,E.ax[k],a);else{qej(q1,0,E.ax[k],a);if(f){qej(q2,0,E.la,tope(14+f,h[14+f]));qpor(Q,k*4,q1,0,q2,0)}else{qej(q2,0,E.op,tope(19,h[19]));qpor(Q,k*4,q2,0,q1,0)}}}return Q}
// ---------------------------------------------------------------- las piezas
const plano=(p)=>{const o=new Float64Array(p.length*3);p.forEach((v,i)=>{o[i*3]=v[0];o[i*3+1]=v[1];o[i*3+2]=v[2]});return o};
/** palo, mango, dedo ajeno o cuerda: una fila de puntos con su grueso. m = matriz (16 números, como las de three) que lo lleva a donde están las manos */
export const palo=(p,r,m=null)=>({t:'palo',p:p[0].length?plano(p):p,r:Float64Array.from(r.length?r:p.map(()=>r)),m});
export const hilo=(p,r=.0035,m=null)=>palo(p,p.map(()=>r),m);
/** canto redondo: medios ejes e, centro c */
export const bulto=(e,c=[0,0,0],m=null)=>({t:'bulto',e,c,m});
/** la envoltura de unos puntos: cualquier piedra, lasca o tiesto sin huecos. fino = su eje más delgado: por ahí se mira con más detalle */
export function casco(P,m=null,fino=null){const n=P.length/3;if(!fino){let b=9;for(const e of[[1,0,0],[0,1,0],[0,0,1]]){let a=-9,c=9;for(let i=0;i<n;i++){const x=P[i*3]*e[0]+P[i*3+1]*e[1]+P[i*3+2]*e[2];a=max(a,x);c=min(c,x)}if(a-c<b){b=a-c;fino=e}}}
 const u=un(abs(fino[0])<.8?cz(fino,[1,0,0]):cz(fino,[0,1,0])),v=cz(fino,u),D=[[...fino],fino.map(x=>-x)];for(const[el,k]of[[0,18],[32,12],[-32,12],[62,8],[-62,8]])for(let i=0;i<k;i++){const a=i/k*2*PI,c=cos(el*GR),s=sin(el*GR);D.push([0,1,2].map(j=>(u[j]*cos(a)+v[j]*sin(a))*c+fino[j]*s))}
 const N=new Float64Array(D.length*4),c=[0,0,0];D.forEach((d,j)=>{let b=-9;for(let i=0;i<n;i++)b=max(b,P[i*3]*d[0]+P[i*3+1]*d[1]+P[i*3+2]*d[2]);N[j*4]=d[0];N[j*4+1]=d[1];N[j*4+2]=d[2];N[j*4+3]=b});for(let j=0;j<3;j++){let a=-9,b=9;for(let i=0;i<n;i++){a=max(a,P[i*3+j]);b=min(b,P[i*3+j])}c[j]=(a+b)/2}return{t:'casco',N,c,fino,m}}
/** lámina: contorno [[x,z],…] y grueso, plana en y = 0 */
export const lamina=(con,g=.006,m=null)=>{const P=[];for(const[x,z]of con)P.push(x,0,z,x*.8,g/2,z*.8,x*.8,-g/2,z*.8);return casco(P,m,[0,1,0])};
/** un palo de verdad (PZ.monta, PZ.palo), medido en su malla: se corta por xs y en cada corte se mira el centro y el grueso. Lo que le aten encima cuenta */
export function paloDe(p,I,xs,m=null){const P=[],R=[];for(const x of xs){let a=[9,9],b=[-9,-9];const S=[];for(let t=0;t<I.length;t+=3)for(let e=0;e<3;e++){const i=I[t+e]*3,j=I[t+(e+1)%3]*3,u=p[i]-x,v=p[j]-x;if(u*v>0||u===v)continue;const k=u/(u-v),y=p[i+1]+(p[j+1]-p[i+1])*k,z=p[i+2]+(p[j+2]-p[i+2])*k;S.push(y,z);a=[min(a[0],y),min(a[1],z)];b=[max(b[0],y),max(b[1],z)]}if(!S.length)continue;const cy=(a[0]+b[0])/2,cz_=(a[1]+b[1])/2;let s=0;for(let i=0;i<S.length;i+=2)s+=hypot(S[i]-cy,S[i+1]-cz_);s/=S.length/2;P.push([x,cy,cz_]);R.push(s*.65+.35*max(b[0]-a[0],b[1]-a[1])/2)}return palo(P,R,m)}
/** la cuerda ya liada engorda el palo: dr metros más entre x0 y x1 */
export const liado=(q,x0,x1,dr)=>{for(let i=0;i<q.r.length;i++){const x=q.p[i*3];if(x>x0&&x<x1)q.r[i]+=dr}return q};

// ---------------------------------------------------------------- la mano que siente
/** posturas de donde sale y a donde vuelve cada dedo cuando no toca nada: [nudillo, media, punta] del índice al meñique, y el pulgar [base, nudillo, punta, opone]. Siempre en cascada */
const KA=32;
const NAT={puño:[[52,72,38],[60,78,42],[66,80,44],[70,78,46],[-14,27,28,50]],pinza:[[48,44,16],[52,50,24],[56,62,34],[58,66,38],[4,20,18,30]],lado:[[58,84,42],[66,90,50],[72,92,52],[74,90,52],[16,18,10,4]],palma:[[30,34,18],[34,38,22],[38,42,26],[42,44,28],[-14,18,26,60]],gancho:[[14,88,40],[18,90,42],[20,90,44],[22,86,44],[2,18,16,6]],suelta:[[18,26,14],[24,34,18],[30,40,22],[34,44,26],[-4,14,14,10]]};
// lo que tira de cada falange hacia la pieza [base, media, punta], y cuánto manda la postura natural
const MOD={puño:{w:[[.5,1.1,1.1],[.5,1.1,1.1],[.5,1.1,1.1],[.45,1,1]],n:7,th:1.6},pinza:{w:[[0,0,1.6],[0,0,.9],[0,0,0],[0,0,0]],n:3.4,th:1.6},lado:{w:[[0,0,0],[0,0,.5],[0,0,.5],[0,0,.4]],n:6,th:1.6},palma:{w:[[.35,.7,1.3],[.35,.7,1.3],[.35,.7,1.3],[.3,.6,1.2]],n:5,th:2.4},gancho:{w:[[.4,1,1.2],[.4,1,1.2],[.4,1,1.2],[.3,1,1.1]],n:4.5,th:0},suelta:{w:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],n:6,th:0}};

export function tacto({ind,p,i:I,w:W}){const MA={},nv=p.length/3;
 /** lo gordo que es cada hueso, mirado en la malla. Todo queda medido desde la muñeca */
 function mide(l){const E=ejes(ind,l),b0=l==='L'?36:51,wr=ind.huesos.indexOf('wrist.'+l),o=E.w,H={E,l,F:[],pal:null},V=Array.from({length:15},()=>[]),pw=[];
  for(let v=0;v<nv;v++){let q=0,b=-1,mw=0;for(let k=0;k<4;k++){const h=I[v*4+k],a=W[v*4+k];if(h===wr)mw+=a;if(a>q){q=a;b=h}}const x=[p[v*3]-o[0],p[v*3+1]-o[1],p[v*3+2]-o[2]];if(b>=b0&&b<b0+15&&q>140)V[b-b0].push(x);if(mw>120&&pt(x,E.fd)>-.004)pw.push(x)}
  E.J=E.J.map(v=>de(v,o));const J0=ind.manos[l].j.map(v=>de(v,o));
  for(let f=0;f<5;f++){const B=[];let tip=null;{const d=un(de(J0[f*3+2],J0[f*3+1]));let m=-9;for(const x of V[f*3+2]){const s=pt(de(x,J0[f*3+2]),d);if(s>m){m=s;tip=x}}}
   for(let i=0;i<3;i++){const k=f*3+i,a=J0[k],e=i<2?J0[k+1]:mas(tip,un(de(tip,a)),-.001),d=un(de(e,a)),L=hypot(...de(e,a)),ax=E.ax[k],yp=un(cz(ax,d)),la=un(cz(d,yp)),S=[];// yp = hacia dónde mira la yema
    const lee=(s,fi,vs=.10)=>{const c=mas(a,d,s*L),n=[0,1,2].map(j=>yp[j]*cos(fi)+la[j]*sin(fi));let r=0,w=0;for(const x of V[k]){const q=de(x,c),t=pt(q,d);if(abs(t)>max(.0045,vs*L))continue;const u=mas(q,d,-t),R=hypot(...u);if(R<1e-4)continue;const co=pt(u,n)/R;if(co<.86)continue;const z=exp(-((acos(min(1,co))/.28)**2)-((t/.004)**2));r+=R*z;w+=z}return w>.02?{c,n,r:r/w}:null};
    // el centro de la carne no es el hueso
    const D=[.2,.5,.8].map(s=>{const A=lee(s,0),Z=lee(s,PI),P_=lee(s,PI/2),Q=lee(s,-PI/2);return A&&Z&&P_&&Q?{s,g:(A.r+Z.r)/2,off:(A.r-Z.r)/2,la:(P_.r+Q.r)/2,ol:(P_.r-Q.r)/2}:null}).filter(Boolean),m1=n=>D.reduce((s,q)=>s+q[n],0)/(D.length||1);
    const cen=mas(mas([0,0,0],yp,m1('off')),la,m1('ol')),r1=D.length?D.reduce((s,q)=>s+min(q.g,q.la),0)/D.length:.009;
    const puntos=[],est=i===2?[.14,.30,.45,.60,.75,.87,.95]:i?[.15,.33,.50,.68,.86]:f?[.25,.45,.65,.85]:[.5,.8];for(const s of est)for(const fi of f===1&&i===1?[-1.3,-.65,0,.65,1.3]:[-.75,0,.75]){const q=lee(s,fi);if(q){const x=mas(q.c,q.n,q.r);puntos.push(x[0],x[1],x[2],s,fi)}}
    B.push({P:Float64Array.from(puntos),n:puntos.length/5,a,b:e,cen,cm:mas(mas(a,d,L/2),cen),me:(i===2?[.25,.55,.78]:f||i?[.3,.7]:[.75]).map(t=>mas(mas(a,d,L*t),cen)),ca:mas(a,cen),cb:mas(i<2?e:mas(e,d,-r1*.75),cen,i<2?1:.8),r:r1,yp,la,L,d,gr:m1('g'),an:m1('la')})}
   const u=B[2],q=(()=>{let b=null,m=9;for(let j=0;j<u.n;j++){const s=abs(u.P[j*5+3]-.60)+abs(u.P[j*5+4]);if(s<m){m=s;b=[u.P[j*5],u.P[j*5+1],u.P[j*5+2]]}}return b})();H.F.push({B,tip,yema:q})}
  // la palma: lo que da a la pieza
  const U=[];{const K=new Map();for(const x of pw){const a=pt(x,E.fd),b=pt(x,E.tr),c=pt(x,E.pal),k=Math.round(a/.008)+'|'+Math.round(b/.008),q=K.get(k);if(!q||c>q[1])K.set(k,[x,c])}for(const[x,c]of K.values())if(c>-.015)U.push(...x)}H.pal=Float64Array.from(U);
  cadena(H,0,[22*GR,-16*GR,0,0]);const T0=H.F[0].B;const te=()=>[[0,.45,.0125],[0,.85,.0125],[1,.25,.0115],[1,.6,.0105]].map(([i,t,r])=>[...px(i,mas(T0[i].ca,de(T0[i].cb,T0[i].ca),t)),r]);H.ten=te();cadena(H,0,[-22*GR,-28*GR,-6*GR,-10*GR]);H.te2=[...te(),...[.3,.7].map(t=>[...px(2,mas(T0[2].ca,de(T0[2].cb,T0[2].ca),t)),.0085])];return H}

 // ---- de la mano al punto: cadena de tres huesos y sus ejes en el sitio
 const Rb=new Float64Array(27),tb=new Float64Array(9),wA=new Float64Array(12),wP=new Float64Array(12),m3=new Float64Array(9),m4=new Float64Array(9);
 const rot=(o,e,a)=>{const c=cos(a),s=sin(a),t=1-c,x=e[0],y=e[1],z=e[2];o[0]=t*x*x+c;o[1]=t*x*y-s*z;o[2]=t*x*z+s*y;o[3]=t*x*y+s*z;o[4]=t*y*y+c;o[5]=t*y*z-s*x;o[6]=t*x*z-s*y;o[7]=t*y*z+s*x;o[8]=t*z*z+c};
 const mul=(o,k,a,i,b)=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[k+r*3+c]=a[i+r*3]*b[c]+a[i+r*3+1]*b[3+c]+a[i+r*3+2]*b[6+c]};
 const ap=(o,k,R,i,v)=>{const x=v[0],y=v[1],z=v[2];o[k]=R[i]*x+R[i+1]*y+R[i+2]*z;o[k+1]=R[i+3]*x+R[i+4]*y+R[i+5]*z;o[k+2]=R[i+6]*x+R[i+7]*y+R[i+8]*z};
 function cadena(H,f,x){const E=H.E,k=f*3,J=E.J,e0=E.ax[k];rot(m3,e0,x[1]-E.a0[k]);if(f){rot(m4,E.la,x[0]);mul(Rb,0,m3,0,m4);ap(wA,0,m3,0,E.la);wA[3]=e0[0];wA[4]=e0[1];wA[5]=e0[2]}else{rot(m4,E.op,x[0]);mul(Rb,0,m4,0,m3);wA[0]=E.op[0];wA[1]=E.op[1];wA[2]=E.op[2];ap(wA,3,m4,0,e0)}
  const P0=J[k];for(let j=0;j<3;j++)wP[j]=wP[3+j]=P0[j];ap(tb,0,Rb,0,P0);tb[0]=P0[0]-tb[0];tb[1]=P0[1]-tb[1];tb[2]=P0[2]-tb[2];
  for(let i=1;i<3;i++){const h=k+i,P=J[h],r0=(i-1)*9,t0=(i-1)*3;rot(m3,E.ax[h],x[i+1]-E.a0[h]);mul(Rb,i*9,Rb,r0,m3);ap(wA,3+i*3,Rb,r0,E.ax[h]);ap(wP,3+i*3,Rb,r0,P);for(let j=0;j<3;j++)wP[3+i*3+j]+=tb[t0+j];ap(tb,i*3,Rb,i*9,P);for(let j=0;j<3;j++)tb[i*3+j]=wP[3+i*3+j]-tb[i*3+j]}}
 const px=(i,v)=>{const r=i*9,t=i*3;return[Rb[r]*v[0]+Rb[r+1]*v[1]+Rb[r+2]*v[2]+tb[t],Rb[r+3]*v[0]+Rb[r+4]*v[1]+Rb[r+5]*v[2]+tb[t+1],Rb[r+6]*v[0]+Rb[r+7]*v[1]+Rb[r+8]*v[2]+tb[t+2]]},pd=(i,v)=>{const r=i*9;return[Rb[r]*v[0]+Rb[r+1]*v[1]+Rb[r+2]*v[2],Rb[r+3]*v[0]+Rb[r+4]*v[1]+Rb[r+5]*v[2],Rb[r+6]*v[0]+Rb[r+7]*v[1]+Rb[r+8]*v[2]]};

 // ---- a qué distancia está un punto de las piezas: menos que cero es dentro. Deja en g0… hacia dónde se sale
 let g0=0,g1=0,g2=0;
 const lejos=(C,x,y,z)=>{let D=9,a=0,b=1,c=0;for(let u=0;u<C.length;u++){const q=C[u];if(q.t===0){const p=q.p,r=q.r;for(let i=0;i<r.length-1;i++){const j=i*3,ax=p[j],ay=p[j+1],az=p[j+2],dx=p[j+3]-ax,dy=p[j+4]-ay,dz=p[j+5]-az,l=dx*dx+dy*dy+dz*dz;let t=((x-ax)*dx+(y-ay)*dy+(z-az)*dz)/l;t=t<0?0:t>1?1:t;const ex=x-ax-dx*t,ey=y-ay-dy*t,ez=z-az-dz*t,R=sqrt(ex*ex+ey*ey+ez*ez)||1e-9,d=R-r[i]-(r[i+1]-r[i])*t;if(d<D){D=d;a=ex/R;b=ey/R;c=ez/R}}}
   else if(q.t===1){const R=q.R,e=q.e,X=x-q.c[0],Y=y-q.c[1],Z=z-q.c[2],u0=(R[0]*X+R[1]*Y+R[2]*Z)/e[0],u1=(R[3]*X+R[4]*Y+R[5]*Z)/e[1],u2=(R[6]*X+R[7]*Y+R[8]*Z)/e[2],k0=sqrt(u0*u0+u1*u1+u2*u2)||1e-6,v0=u0/e[0],v1=u1/e[1],v2=u2/e[2],k1=sqrt(v0*v0+v1*v1+v2*v2)||1e-6,d=k0*(k0-1)/k1;if(d<D){D=d;const n0=v0/k1,n1=v1/k1,n2=v2/k1;a=R[0]*n0+R[3]*n1+R[6]*n2;b=R[1]*n0+R[4]*n1+R[7]*n2;c=R[2]*n0+R[5]*n1+R[8]*n2}}
   else{const N=q.N;let m=-9,k=0;for(let i=0;i<N.length;i+=4){const d=N[i]*x+N[i+1]*y+N[i+2]*z-N[i+3];if(d>m){m=d;k=i}}if(m<D){D=m;a=N[k];b=N[k+1];c=N[k+2]}}}g0=a;g1=b;g2=c;return D};
 /** las piezas, vistas desde la mano (origen en la muñeca, ejes del cuerpo en reposo). aire las engorda */
 function trae(piezas,mu,aire=0,O=[]){O.length=0;const[qx,qy,qz,qw]=mu.q.toArray?mu.q.toArray():mu.q,T=mu.p.toArray?mu.p.toArray():mu.p,A=[1-2*(qy*qy+qz*qz),2*(qx*qy-qz*qw),2*(qx*qz+qy*qw),2*(qx*qy+qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz-qx*qw),2*(qx*qz-qy*qw),2*(qy*qz+qx*qw),1-2*(qx*qx+qy*qy)];
  for(const z of piezas){const m=z.m?.elements||z.m,R=new Float64Array(9);let t;if(m){for(let r=0;r<3;r++)for(let c=0;c<3;c++)R[r*3+c]=A[r]*m[c*4]+A[3+r]*m[c*4+1]+A[6+r]*m[c*4+2];const d=[m[12]-T[0],m[13]-T[1],m[14]-T[2]];t=[A[0]*d[0]+A[3]*d[1]+A[6]*d[2],A[1]*d[0]+A[4]*d[1]+A[7]*d[2],A[2]*d[0]+A[5]*d[1]+A[8]*d[2]]}else{for(let r=0;r<3;r++)for(let c=0;c<3;c++)R[r*3+c]=A[c*3+r];const d=[-T[0],-T[1],-T[2]];t=[A[0]*d[0]+A[3]*d[1]+A[6]*d[2],A[1]*d[0]+A[4]*d[1]+A[7]*d[2],A[2]*d[0]+A[5]*d[1]+A[8]*d[2]]}
   const v=(x,y,w)=>[R[0]*x+R[1]*y+R[2]*w+t[0],R[3]*x+R[4]*y+R[5]*w+t[1],R[6]*x+R[7]*y+R[8]*w+t[2]];
   if(z.t==='palo'){// solo el trozo que cae cerca de la mano
    const n=z.r.length,P=[],r=[];let a=n,b=-1;const Q=[];for(let i=0;i<n;i++)Q.push(v(z.p[i*3],z.p[i*3+1],z.p[i*3+2]));for(let i=0;i<n-1;i++){const d=de(Q[i+1],Q[i]),e=de([0,0,0],Q[i]),u=cl(pt(e,d)/pt(d,d),0,1);if(hypot(...mas(e,d,-u))<.24){a=min(a,i);b=max(b,i+1)}}if(b<0){a=0;b=min(1,n-1)}for(let i=a;i<=b;i++){P.push(...Q[i]);r.push(z.r[i]+aire)}O.push({t:0,p:Float64Array.from(P),r:Float64Array.from(r)})}
   else if(z.t==='bulto')O.push({t:1,c:v(...z.c),e:z.e.map(x=>x+aire),R:Float64Array.from([R[0],R[3],R[6],R[1],R[4],R[7],R[2],R[5],R[8]])});
   else{const N=new Float64Array(z.N.length);for(let i=0;i<N.length;i+=4){const a=z.N[i],b=z.N[i+1],c=z.N[i+2],x=R[0]*a+R[1]*b+R[2]*c,y=R[3]*a+R[4]*b+R[5]*c,w=R[6]*a+R[7]*b+R[8]*c;N[i]=x;N[i+1]=y;N[i+2]=w;N[i+3]=z.N[i+3]+x*t[0]+y*t[1]+w*t[2]+aire}O.push({t:2,N,c:v(...z.c)})}}return O}
 /** el corazón de la pieza cerca de un punto */
 const centro=(C,x)=>{let b=null,m=9;for(const q of C){if(q.t===0){for(let i=0;i<q.r.length-1;i++){const a=[q.p[i*3],q.p[i*3+1],q.p[i*3+2]],e=[q.p[i*3+3],q.p[i*3+4],q.p[i*3+5]],d=de(e,a),t=cl(pt(de(x,a),d)/pt(d,d),0,1),c=mas(a,d,t),l=hypot(...de(x,c))-q.r[i];if(l<m){m=l;b=c;ejC=un(d)}}}else{const l=hypot(...de(x,q.c))-.03;if(l<m){m=l;b=q.c.slice();ejC=null}}}return b};let ejC=null;

 // ---- un dedo busca su sitio: cuatro números (de lado, base, media, punta) y mínimos cuadrados. Todo en milímetros
 const A=new Float64Array(16),G=new Float64Array(4),fi=new Float64Array(4),dx=new Float64Array(4),X=new Float64Array(4),Y=new Float64Array(4);let co=0;
 const suma=(r,w)=>{const q=w*w;co+=q*r*r;for(let a=0;a<4;a++){const u=fi[a];if(!u)continue;G[a]+=q*r*u;for(let b=0;b<4;b++)A[a*4+b]+=q*u*fi[b]}};
 /** cómo cambia, al mover cada articulación, lo que avanza el punto (x,y,z) del hueso i hacia (a,b,c), en mm por radián */
 const deriva=(i,x,y,z,a,b,c)=>{for(let j=0;j<4;j++){if(j>i+1){fi[j]=0;continue}const k=j*3,X_=x-wP[k],Y_=y-wP[k+1],Z_=z-wP[k+2],u=wA[k],v=wA[k+1],w=wA[k+2];fi[j]=((v*Z_-w*Y_)*a+(w*X_-u*Z_)*b+(u*Y_-v*X_)*c)*1e3}};
 const SG=new Float64Array(7);
 /** lo más cerca que pasan dos huesos: deja en SG el punto del primero, hacia dónde apartarse y a cuánto están */
 const seg=(a,b,c,d)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2],wx=a[0]-c[0],wy=a[1]-c[1],wz=a[2]-c[2],A_=ux*ux+uy*uy+uz*uz,B=ux*vx+uy*vy+uz*vz,C=vx*vx+vy*vy+vz*vz,D=ux*wx+uy*wy+uz*wz,E=vx*wx+vy*wy+vz*wz,q=A_*C-B*B;let s=q>1e-12?cl((B*E-C*D)/q,0,1):0,t=(B*s+E)/C;if(t<0){t=0;s=cl(-D/A_,0,1)}else if(t>1){t=1;s=cl((B-D)/A_,0,1)}
  const x=wx+ux*s-vx*t,y=wy+uy*s-vy*t,z=wz+uz*s-vz*t,l=sqrt(x*x+y*y+z*z)||1e-6;SG[0]=a[0]+ux*s;SG[1]=a[1]+uy*s;SG[2]=a[2]+uz*s;SG[3]=x/l;SG[4]=y/l;SG[5]=z/l;SG[6]=l};
 const HU=new Float64Array(3),PU=new Float64Array(7*40),f4=new Float64Array(4);
 function mira(H,f,x,o){co=0;A.fill(0);G.fill(0);cadena(H,f,x);const B=H.F[f].B,C=o.C;let hun=0;
  for(let i=0;i<3;i++){const b=B[i],P=b.P,w=o.w[i];let m=9,np=0,s0=-1,em=9,ea=0,eb=0,ec=0,ex=0,ey=0,ez=0;const sale=()=>{if(em<9&&em<o.t){deriva(i,ex,ey,ez,ea,eb,ec);suma((em-o.t)*1e3,6);hun=min(hun,em)}em=9};
   let ve=C.length>0;if(ve&&!w){const c=px(i,b.cm);if(lejos(C,c[0],c[1],c[2])>b.L*.5+b.r+.006)ve=false}
   if(ve)for(const c of b.me){const y=px(i,c),d=lejos(C,y[0],y[1],y[2])-b.r*(w?.86:1),t=w?o.t:.0006;if(d<t){deriva(i,y[0],y[1],y[2],g0,g1,g2);suma((d-t)*1e3,4.5)}}
   if(ve)for(let j=0;j<b.n;j++){const k=j*5,s=P[k+3];if(s!==s0){sale();s0=s}const v0=P[k],v1=P[k+1],v2=P[k+2],r=i*9,X_=Rb[r]*v0+Rb[r+1]*v1+Rb[r+2]*v2+tb[i*3],Y_=Rb[r+3]*v0+Rb[r+4]*v1+Rb[r+5]*v2+tb[i*3+1],Z_=Rb[r+6]*v0+Rb[r+7]*v1+Rb[r+8]*v2+tb[i*3+2],d=lejos(C,X_,Y_,Z_);if(d<em){em=d;ea=g0;eb=g1;ec=g2;ex=X_;ey=Y_;ez=Z_}
     if(i===2&&o.yema&&(s<.35||s>.85))continue;if(d<m)m=d;const c=np++*7;PU[c]=d;PU[c+1]=X_;PU[c+2]=Y_;PU[c+3]=Z_;PU[c+4]=g0;PU[c+5]=g1;PU[c+6]=g2}sale();HU[i]=m;
   if(w&&m<9){/* manda el punto más cercano, y los que casi lo son: así no va a saltos de uno a otro */let W_=0,D_=0;f4.fill(0);for(let j=0;j<np;j++){const c=j*7,u=(PU[c]-m)*2500;if(u>3)continue;const e=exp(-u);W_+=e;D_+=e*PU[c];deriva(i,PU[c+1],PU[c+2],PU[c+3],PU[c+4],PU[c+5],PU[c+6]);for(let a=0;a<4;a++)f4[a]+=e*fi[a]}const g=(D_/W_-o.t)*1e3;if(g>0){const q=1/sqrt(1+(g/o.s)**2),z=q*q*q/W_;for(let a=0;a<4;a++)fi[a]=f4[a]*z;suma(g*q,w)}}
   // no se mete en el dedo de al lado
   if(o.V.length){const ca=px(i,b.ca),cb=px(i,b.cb);for(const v of o.V){const u=(b.r+v.r)*o.junto;if(abs(ca[0]-v.a[0])>.09||abs(ca[1]-v.a[1])>.09||abs(ca[2]-v.a[2])>.09)continue;seg(ca,cb,v.a,v.b);const h=SG[6]-u;if(h<0){deriva(i,SG[0],SG[1],SG[2],SG[3],SG[4],SG[5]);suma(h*1e3,2.4)}}}}
  // la postura a la que tira cuando nada le manda, y la punta atada a la de en medio
  const N=o.n;for(let a=0;a<4;a++){fi.fill(0);fi[a]=1;suma(x[a]-N[a],a?a===3&&!f?o.k*1.7:o.k:o.k*(o.kl||2))}
  if(f){fi.fill(0);fi[3]=1;fi[2]=-.55;suma(x[3]-.55*x[2],o.k*.9)}
  // la yema va a un sitio y mira hacia un lado
  if(o.va){const y=px(2,H.F[f].yema);for(let j=0;j<3;j++){const e=j===0?[1,0,0]:j===1?[0,1,0]:[0,0,1];deriva(2,y[0],y[1],y[2],e[0],e[1],e[2]);suma((y[j]-o.va[j])*1e3,o.kv)}}
  if(o.mi){const n=pd(2,B[2].yp),u=un(abs(o.mi[0])<.7?cz(o.mi,[1,0,0]):cz(o.mi,[0,1,0])),v=cz(o.mi,u);for(const e of[u,v]){for(let j=0;j<4;j++){const k=j*3,c=cz([wA[k],wA[k+1],wA[k+2]],n);fi[j]=pt(c,e)}suma(pt(n,e),o.km)}}
  return hun}
 const L4=new Float64Array(20),sA=new Float64Array(16),sG=new Float64Array(4);
 const LO=new Float64Array(4),HI=new Float64Array(4),fre=[0,0,0,0];
 /** lo que ya está en su tope y quiere pasarse, se queda quieto: los demás se reparten el trabajo */
 const resuelve=(la,f,x)=>{if(f){LO[0]=TL[0];HI[0]=TL[1];LO[1]=TN[0];HI[1]=TN[1];LO[2]=TM[0];HI[2]=TM[1];LO[3]=TP[0];HI[3]=min(TP[1],22*GR+x[2]*.80)}else{LO[0]=TO[0];HI[0]=TO[1];for(let i=0;i<3;i++){LO[i+1]=TU[i][0];HI[i+1]=TU[i][1]}}
  for(let i=0;i<4;i++)fre[i]=x[i]<=LO[i]+1e-6&&G[i]>0||x[i]>=HI[i]-1e-6&&G[i]<0?1:0;
  for(let i=0;i<4;i++){for(let j=0;j<4;j++)L4[i*5+j]=fre[i]||fre[j]?0:A[i*4+j];L4[i*5+i]+=fre[i]?1:la*(A[i*5]+1);L4[i*5+4]=fre[i]?0:-G[i]}for(let i=0;i<4;i++){let p=L4[i*5+i];if(abs(p)<1e-12)p=1e-12;for(let j=i+1;j<4;j++){const k=L4[j*5+i]/p;for(let c=i;c<5;c++)L4[j*5+c]-=k*L4[i*5+c]}}for(let i=3;i>=0;i--){let s=L4[i*5+4];for(let j=i+1;j<4;j++)s-=L4[i*5+j]*dx[j];dx[i]=s/L4[i*5+i]}};
 const mete=(f,x)=>{const k=f*3;x[0]=f?tope(14+f,x[0]):tope(19,x[0]);x[1]=tope(k,x[1]);x[2]=tope(k+1,x[2]);if(f)x[3]=cl(x[3],TP[0],min(TP[1],22*GR+x[2]*.80));else x[3]=tope(2,x[3])};
 function busca(H,f,x,o,vu){let la=.02;mete(f,x);mira(H,f,x,o);let c0=co;for(let it=0;it<vu;it++){resuelve(la,f,x);let mm=0;for(let a=0;a<4;a++){Y[a]=x[a]+cl(dx[a],-.30,.30)}mete(f,Y);for(let a=0;a<4;a++)mm=max(mm,abs(Y[a]-x[a]));if(mm<(it?6e-4:2.5e-3))break;sA.set(A);sG.set(G);mira(H,f,Y,o);if(co<c0){const d=c0-co;for(let a=0;a<4;a++)x[a]=Y[a];c0=co;la=max(1e-4,la*.3);if(d<1e-3)break}else{A.set(sA);G.set(sG);la=max(la*5,.01);if(la>50)break}}}
 /** se cierra desde la base sin saltarse la pieza: avanza lo que hay de hueco y nada más. Cuando una falange toca, esa y las de detrás se quedan, y sigue la siguiente */
 function cierra(H,f,x,o,a,z){let de_=0;for(let a_=0;a_<4;a_++)x[a_]=a[a_];const v=[0,z[1]-a[1],z[2]-a[2],z[3]-a[3]],hv=[.10,.066,.032];for(let n=0;n<26;n++){cadena(H,f,x);let paso=9,to=-1;for(let i=de_;i<3;i++){const b=H.F[f].B[i];let m=9;for(let j=0;j<b.n;j++){const k=j*5,s=px(i,[b.P[k],b.P[k+1],b.P[k+2]]),d=lejos(o.C,s[0],s[1],s[2]);if(d<m)m=d}if(m<.0012)to=i;let vel=0;for(let j=de_;j<=i;j++)vel+=abs(v[j+1])*(hv[j]-hv[i]+[.034,.034,.032][i]);if(vel>1e-6)paso=min(paso,max(m,.0006)/vel)}
   if(to>=0){de_=to+1;if(de_>2)break;continue}let q=0;for(let j=de_;j<3;j++){const s=paso*v[j+1],r=z[j+1]*1.25+.1;x[j+1]=min(r,x[j+1]+s);if(x[j+1]<r-1e-3)q=1}if(!q)break}mete(f,x)}

 for(const l of['L','R'])MA[l]=mide(l);
 const cuerpo=(H,f,x)=>{cadena(H,f,x);return H.F[f].B.map((b,i)=>({a:px(i,b.ca),b:px(i,b.cb),r:b.r}))};
 const CO=[],r3=v=>v.toArray?v.toArray():v;
 /** cómo se cierra la mano sobre lo que tiene. antes = la h de hace un momento (sale más barato y no salta) · punto = dónde se juntan las yemas (pinza, lado) */
 /** siguiendo a la pieza, el dedo parte de donde estaba y le cuesta irse lejos de un golpe: llega a la misma postura en unas cuantas vueltas, sin saltos */
 const pega=o=>{const a=o.k*o.k,b=KA*KA,k=o.kl||0;o.n=o.n.map((v,i)=>(a*v+b*X[i])/(a+b));o.k=sqrt(a+b)};
 function agarre({l,muñeca,piezas=[],modo='puño',fuerza=.4,aire=0,punto=null,antes=null,nat=null,h=new Float32Array(NH_)}){const H=MA[l],E=H.E,Md=MOD[modo]||MOD.suelta,N=nat||NAT[modo]||NAT.suelta,C=piezas.length?trae(piezas,muñeca,aire,CO):(CO.length=0,CO),t=aire?0:-(.0004+.0009*fuerza),S=[],hue=dice.hueco=[];
  const pun=punto?(()=>{const q=r3(muñeca.q),d=de(r3(punto),r3(muñeca.p));return gira([-q[0],-q[1],-q[2],q[3]],d)})():null;
  const nat4=f=>{const n=N[f?f-1:4];return f?[E.junta[f-1]*cl((n[0]+n[1]*.5)/70,0,1)*(modo==='palma'?.35:1),n[0]*GR,n[1]*GR,n[2]*GR]:[n[3]*GR,n[0]*GR,n[1]*GR,n[2]*GR]};
  // el corazón primero, y los demás se arriman a él; el pulgar, el último, contra lo que hayan dejado
  const arr=(f,w,x)=>{h[f*3]=x[1];h[f*3+1]=x[2];h[f*3+2]=x[3];h[f?14+f:19]=x[0];S[f]=cuerpo(H,f,x);hue[f]=[HU[0],HU[1],HU[2]]};
  const orden=modo==='pinza'||modo==='lado'?[1,2,3,4]:[2,1,3,4];
  for(const f of orden){const n=nat4(f),w=Md.w[f-1],V=[];for(const g of[f-1,f+1])if(g>0&&S[g])V.push(...S[g]);const o={C,w,t,s:modo==='pinza'?10:7,n,k:Md.n,V,junto:.93,yema:modo==='pinza'&&f===1};
   if(modo==='pinza'&&f===1&&pun){cadena(H,1,n);const m=pd(2,H.F[1].B[2].yp);/* la yema, del lado de fuera de la pieza */const g=lado(C,pun,m);o.va=mas(pun,m,-g);o.kv=.55;o.mi=null}
   if(antes){X[0]=antes[14+f];X[1]=antes[f*3];X[2]=antes[f*3+1];X[3]=antes[f*3+2];pega(o)}
   else if(C.length&&(w[0]||w[1]||w[2]))cierra(H,f,X,o,[n[0],min(n[1],-4*GR+n[1]*.12),n[2]*.30,n[3]*.35],n);else for(let a=0;a<4;a++)X[a]=n[a];
   busca(H,f,X,o,antes?3:14);mira(H,f,X,o);arr(f,w,X)}
  // el pulgar
  {const n=nat4(0),D=[...C],o={C:D,w:[0,.0,Md.th],t,s:9,n,k:Md.n*(modo==='puño'?2.4:1.6),kl:1,V:[],junto:.90,yema:1};if(C.length||modo==='lado'){
    // los dedos ya cerrados son, para él, parte de la pieza
    for(const f of[1,2,3,4])for(let i=0;i<3;i++){const b=S[f][i];if(f===1&&!i)continue;o.V.push(b);if(f<4)D.push({t:0,p:Float64Array.from([...b.a,...b.b]),r:Float64Array.from([b.r*.97,b.r*.90])})}
    if(modo==='pinza'){cadena(H,1,[h[15],h[3],h[4],h[5]]);const y=px(2,H.F[1].yema),m=pd(2,H.F[1].B[2].yp),c=pun||mas(y,m,.004),g=lado(C,c,m.map(x=>-x));o.va=mas(c,m,g);o.kv=.8;o.mi=m.map(x=>-x);o.km=3.5;o.w=[0,0,1.6]}
    else if(modo==='lado'){const b=S[1][1],y=[0,1,2].map(j=>b.a[j]*.35+b.b[j]*.65),m=un(mas(E.tr,E.pal,.55)),c=pun||mas(y,m,b.r);o.va=mas(c,m,.0035);o.kv=.6;o.mi=m.map(x=>-x);o.km=7;o.w=[0,0,1.4]}
    else if(Md.th){// enfrente de las yemas de los otros, por el otro lado de la pieza
     const Y_=[1,2].map(f=>{cadena(H,f,[h[14+f],h[f*3],h[f*3+1],h[f*3+2]]);return px(2,H.F[f].yema)}),y=mas(Y_[0],de(Y_[1],Y_[0]),.35),c=centro(C,mas(y,E.tr,.006)),u=un(de(c,y)),q0=modo==='puño'?mas(mas(u,E.pal,.80),E.fd,.35):mas(mas(mas(u.map(x=>x*.15),E.pal,.7),E.tr,.62),E.fd,-.75),q=ejC?sin_(q0,ejC):un(q0),g=lado(D,c,q);o.va=mas(c,q,g);o.kv=.22;if(modo==='puño'){const w=cl((-lejos(C,c[0],c[1],c[2])-.014)/.009,0,1);if(w<1){const b=S[1][2],y=[0,1,2].map(j=>b.a[j]*.55+b.b[j]*.45),n_=un(mas(sin_(de(y,c),E.tr),E.pal,.5)),v=mas(mas(y,n_,b.r),E.tr,.004);o.va=mas(v,de(o.va,v),w);o.kv=.40-.18*w}}o.mi=q.map(x=>-x);o.km=3.2}}
   if(antes){X[0]=antes[19];X[1]=antes[0];X[2]=antes[1];X[3]=antes[2];pega(o)}else if(modo==='puño'||modo==='palma'){// sale abierto, por delante de la palma o de lado, y baja sobre la pieza: se queda con lo que mejor le salga
     let b=null,m=1e9;for(const a of modo==='puño'?[[58,-20,-4,0]]:[[-20,-20,-6,0],[15,-20,-6,0],[50,-20,-6,0],[60,-22,18,34]]){const y=a.map(v=>v*GR);cadena(H,0,y);let d=9;for(const i of[1,2])for(const v of[H.F[0].B[i].cm,H.F[0].B[i].cb]){const s=px(i,v);d=min(d,lejos(D,s[0],s[1],s[2])-H.F[0].B[i].r)}if(d<-.004&&m<1e9)continue;cierra(H,0,X,{C:D},y,[0,34*GR,36*GR,40*GR]);busca(H,0,X,o,16);mira(H,0,X,o);if(co<m){m=co;b=[X[0],X[1],X[2],X[3]]}}for(let a=0;a<4;a++)X[a]=b[a]}
   else{X[0]=n[0]+.12;X[1]=n[1]-.25;X[2]=n[2]*.4;X[3]=n[3]*.3}
   busca(H,0,X,o,antes?3:10);mira(H,0,X,o);h[0]=X[1];h[1]=X[2];h[2]=X[3];h[19]=X[0];hue[0]=[HU[0],HU[1],HU[2]];S[0]=cuerpo(H,0,X)}
  dice.S=S;dice.C=C;return h}
 /** dónde queda la yema de un dedo: f de 0 (pulgar) a 4, x = [de lado u opone, base, media, punta] */const yema=(l,f,x)=>{cadena(MA[l],f,x);return px(2,MA[l].F[f].yema)},/** y hacia dónde mira */miraY=(l,f,x)=>{cadena(MA[l],f,x);return pd(2,MA[l].F[f].B[2].yp)};
 /** lo mismo que agarre, pero solo piensa cuando algo ha cambiado. e = un objeto vacío por mano; e.h es lo último */
 function toma(e,o){const k=e.k??=[],n=[(o.aire||0)*30,o.fuerza||0],q=r3(o.muñeca.q),qi=[-q[0],-q[1],-q[2],q[3]],p0=r3(o.muñeca.p),va=v=>{const y=gira(qi,de(v,p0));n.push(y[0],y[1],y[2])};
  for(const z of o.piezas||[]){const m=z.m?.elements||z.m,w=(x,y,c)=>va(m?[m[0]*x+m[4]*y+m[8]*c+m[12],m[1]*x+m[5]*y+m[9]*c+m[13],m[2]*x+m[6]*y+m[10]*c+m[14]]:[x,y,c]);if(z.t==='palo'){const j=z.r.length,h=j>>1;for(const i of[0,h,j-1]){w(z.p[i*3],z.p[i*3+1],z.p[i*3+2]);n.push(z.r[i]*2)}}else{w(...z.c);w(z.c[0]+.03,z.c[1],z.c[2]);w(z.c[0],z.c[1]+.03,z.c[2])}}
  let d=e.modo===o.modo&&k.length===n.length&&e.h?0:9;if(!d)for(let i=0;i<n.length;i++)d=max(d,abs(n[i]-k[i]));if(d<3e-4&&!e.anda)return e.h;const si=e.h&&d<.03,h0=e.h;e.h=agarre({...o,antes:si?h0:null,h:undefined});e.anda=0;if(si)for(let i=0;i<NH_;i++)if(abs(e.h[i]-h0[i])>.004)e.anda=1;e.k=n;e.modo=o.modo;return e.h}
 const dice={hueco:[],S:null,C:null};
 /** cuánto hay que andar desde c hacia n para salir de la pieza */
 const lado=(C,c,n)=>{let s=0;for(let i=0;i<24;i++){const x=mas(c,n,.09-s),d=lejos(C,x[0],x[1],x[2]);if(d<2e-4)break;s+=d;if(s>.09)return 0}return .09-s};
 const gira=(q,v)=>{const[x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
 // ---------------------------------------------------------------- dónde poner la muñeca
 const dq=(ax,ay,az,bx,by,bz)=>{/* giro que lleva la terna a a la terna b */const R=[0,1,2].map(i=>[0,1,2].map(j=>bx[i]*ax[j]+by[i]*ay[j]+bz[i]*az[j])),[a,b,c]=R,t=a[0]+b[1]+c[2];let x,y,z,w;if(t>0){const k=.5/sqrt(t+1);w=.25/k;x=(c[1]-b[2])*k;y=(a[2]-c[0])*k;z=(b[0]-a[1])*k}else if(a[0]>b[1]&&a[0]>c[2]){const k=2*sqrt(1+a[0]-b[1]-c[2]);w=(c[1]-b[2])/k;x=.25*k;y=(a[1]+b[0])/k;z=(a[2]+c[0])/k}else if(b[1]>c[2]){const k=2*sqrt(1+b[1]-a[0]-c[2]);w=(a[2]-c[0])/k;x=(a[1]+b[0])/k;y=.25*k;z=(b[2]+c[1])/k}else{const k=2*sqrt(1+c[2]-a[0]-b[1]);w=(b[0]-a[1])/k;x=(a[2]+c[0])/k;y=(b[2]+c[1])/k;z=.25*k}return[x,y,z,w]};
 /** cómo queda el brazo con esa muñeca, en grados: dobla (+ hacia la palma), lado (+ hacia el pulgar) y giro (+ palma arriba; hace falta el hombro). Mismas cuentas y topes que lab/anatomia.js */
 function brazo(l,p,q,desde,hombro){const E=MA[l].E,F=un(de(p,desde)),P_=gira(q,E.pal),T_=gira(q,E.tr),A=x=>Math.asin(cl(x,-1,1))/GR,o={dobla:A(-pt(F,P_)),lado:A(-pt(F,T_)),giro:null};if(pt(gira(q,E.fd),F)<0)o.dobla=o.dobla<0?-180-o.dobla:180-o.dobla;if(hombro){const U=de(desde,hombro),H_=cz(U,F);if(hypot(...H_)>1e-4){const h=un(H_),fl=cz(h,F),s=l==='L'?-1:1,T1=sin_(T_,F);o.giro=atan2(pt(T1,h)*s,pt(T1,fl))/GR}}return o}
 const pasa=(v,[a,b])=>v<a?a-v:v>b?v-b:0,TT=TOPES.muneca,VI=new Map();
 /** la palma apoyada: cuánto hay que separar un palo de radio r, que cruza por (u, eje), para que toque la carne sin meterse */
 const posa=(H,a,fw,pa,uc,r,hun=.0016)=>{let v=-9;const R=r-hun*min(1,r/.008);for(let i=0;i<H.pal.length;i+=3){const x=[H.pal[i],H.pal[i+1],H.pal[i+2]],d=pt(x,fw)-uc;if(abs(d)>=R)continue;v=max(v,pt(x,pa)+sqrt(R*R-d*d))}return v>-1?v:pt(H.E.J[6],pa)+r+.012};
 /** Dónde va la muñeca para coger la pieza en ese punto. Devuelve {p,q} (como los pide agarre), brazo (los tres ángulos), pasa (grados por encima del tope: 0 si cabe) y cruza.
  *  eje = puño y gancho: hacia dónde sale el palo por el lado del pulgar · pinza: de la yema del pulgar a la del índice (lámina), o por dónde va la cuerda si hilo = true · palma: hacia dónde mira la palma
  *  desde = el codo · hombro = si se da, cuenta también el giro del antebrazo · cruza = grados que el mango cruza la palma (de la base del índice al talón de la mano); sin decirlo, lo elige · otra = también vale el eje al revés
  *  antes = lo que devolvió hace un momento: busca solo alrededor, sale más barato y no salta */
 function sitio({l,pieza=null,punto,modo='puño',eje,desde,hombro=null,hilo=null,cruza=null,otra=false,r=null,gusto=null,antes=null}){const H=MA[l],E=H.E,PZ=[].concat(pieza||[]),G_=[...r3(punto)],Dd=r3(desde),Hm=hombro?r3(hombro):null,ej=un(r3(eje)),O_=[0,0,0],es=PZ[0]?.t==='palo';hilo??=es&&modo==='pinza';const C=PZ.length?trae(PZ,{p:G_,q:[0,0,0,1]},0,[]):[];
  let co_=O_;if(es&&(modo==='puño'||modo==='gancho'||hilo)){/* el punto se va al corazón del palo */co_=centro(C,O_);if(r===null)r=max(.002,-lejos(C,co_[0],co_[1],co_[2]));for(let j=0;j<3;j++)G_[j]+=co_[j]}else if(r===null)r=PZ.length?0:.0165;
  const F0=un(de(G_,Dd)),nu=mas(mas(E.J[3],E.J[6]),mas(E.J[9],E.J[12])).map(x=>x/4),g=gusto||{dobla:modo==='puño'?-14:modo==='palma'?-18:-8,lado:-4,giro:0},libre=cruza===null&&(modo==='puño'||modo==='gancho'),d0=modo==='gancho'?13:r>.03?12:20,[dm,dM]=modo==='gancho'?[8,18]:r>.03?[6,20]:[12,27];
  // cómo cae la pieza en la mano: a = su eje · pa = por dónde se la gira · ch = el punto que va a G
  const cae=(w,d)=>{if(modo==='puño'||modo==='gancho'){// en diagonal, no recto
    const a=un(mas(E.tr.map(x=>x*cos(d*GR)),E.fd,sin(d*GR))),pa=E.pal,f0=cz(pa,a),f_=pt(f0,E.fd)>0?f0:f0.map(x=>-x);
    if(modo==='gancho'){/* en el pliegue de los dedos, delante de la primera falange */const n=NAT.gancho[1],B=H.F[2].B[0];cadena(H,2,[0,n[0]*GR,0,0]);return{a,pa,ch:mas(px(0,mas(B.ca,de(B.cb,B.ca),.86)),pd(0,B.yp),B.gr+r)}}
    const uc=pt(nu,f_)-lp_(.028,.022,cl((r-.010)/.022,0,1))+.014*Math.tan(max(0,d-14)*GR),v=posa(H,a,f_,pa,uc,r),t=pt(nu,a);return{a,pa,ch:mas(mas(a.map(x=>x*t),f_,uc),pa,v)}}
   if(modo==='pinza'||modo==='lado'){const n=NAT[modo][0];cadena(H,1,[0,n[0]*GR,n[1]*GR,n[2]*GR]);let y,m,di;if(modo==='pinza'){y=px(2,H.F[1].yema);m=pd(2,H.F[1].B[2].yp);di=pd(2,H.F[1].B[2].d)}else{const u=H.F[1].B[1];m=un(mas(E.tr,E.pal,.55));y=mas(px(1,mas(u.ca,de(u.cb,u.ca),.65)),m,u.r);di=pd(1,u.d)}
    if(hilo)return{a:sin_(E.tr,m),pa:m,ch:mas(y,m,r)};/* el punto está en medio de la lámina */return{a:m.map(x=>-x),pa:di,ch:mas(y,m,PZ.length?min(lado(C,O_,w),.03):.003)}}
   // palma: la piedra, en el hueco de la mano
   const z_=r||(PZ.length?lado(C,O_,w.map(x=>-x)):.03),w1=un(cz(w,abs(w[1])<.8?[0,1,0]:[1,0,0])),w2=cz(w,w1),ta=PZ.length?(lado(C,O_,w1)+lado(C,O_,w2)+lado(C,O_,w1.map(x=>-x))+lado(C,O_,w2.map(x=>-x)))/4:.03,u=mas(mas(E.J[6],E.J[9]).map(x=>x/2),mas(E.fd.map(x=>x*(-.010-.017*cl((ta-.024)/.014,0,1))),E.tr,.013*cl((.040-(ta*2+z_)/3)/.014,0,1))),z=z_;let v=-9;for(let i=0;i<H.pal.length;i+=3){const x=[H.pal[i],H.pal[i+1],H.pal[i+2]],e=de(x,u),q=hypot(pt(e,E.fd),pt(e,E.tr));if(q<.024)v=max(v,pt(x,E.pal)-q*q/.05)}return{a:E.pal,pa:E.fd,ch:mas(u,E.pal,v-pt(u,E.pal)+z-.0015)}};
  let bu=null,lb=0;if(modo==='pinza'&&!hilo&&C[0]?.c){const e=mas(C[0].c,ej,-pt(C[0].c,ej)),l=hypot(...e);if(l>.004){bu=un(e);lb=5*min(1,l/.02)}}
  // f = lo que se gira alrededor de ese eje, contado desde donde viene el antebrazo
  const ve=(k,w,f,d)=>{const a0=mas(F0,w,-pt(F0,w)),u=hypot(...a0)>.05?un(a0):un(cz(w,abs(w[1])<.9?[0,1,0]:[1,0,0])),v=cz(w,u),y=mas(u.map(x=>x*cos(f)),v,sin(f)),q=dq(k.a,k.pa,cz(k.a,k.pa),w,y,cz(w,y)),p=de(G_,gira(q,k.ch)),B=brazo(l,p,q,Dd,Hm),x=pasa(B.dobla,TT.dobla)+pasa(B.lado,TT.lado)+(B.giro===null?0:pasa(B.giro,TOPES.antebrazo));
   return{p,q,brazo:B,pasa:x,f,w,cruza:d,cuesta:x*3+((B.dobla-g.dobla)/30)**2+((B.lado-g.lado)/16)**2+(B.giro===null?0:((B.giro-(g.giro||0))/60)**2)+(libre?((d-d0)/9)**2:0)+(bu?(1-pt(gira(q,k.pa),bu))*lb:0)}};
  const baja=(f,a,b,n)=>{/* el sitio más bajo entre a y b */const k=.618034;let c=b-k*(b-a),d=a+k*(b-a),u=f(c),v=f(d);for(let i=0;i<n;i++)if(u<v){b=d;d=c;v=u;c=b-k*(b-a);u=f(c)}else{a=c;c=d;u=v;d=a+k*(b-a);v=f(d)}return(a+b)/2};
  let b=null;const D0=cruza??d0;if(antes)b=ve(cae(antes.w=pt(antes.w,ej)<0?ej.map(x=>-x):ej,antes.cruza),antes.w,antes.f,antes.cruza);else for(const w of otra?[ej,ej.map(x=>-x)]:[ej])for(const d of libre?[dm,d0,dM]:[D0]){const k=cae(w,d);for(let i=0;i<18;i++){const o=ve(k,w,i/18*2*PI,d);if(!b||o.cuesta<b.cuesta)b=o}}
  for(let n=0;n<(libre?3:1);n++){const w=b.w,k=cae(w,b.cruza),s=n?.12:.36,f=baja(f=>ve(k,w,f,b.cruza).cuesta,b.f-s,b.f+s,n?7:9);b=ve(k,w,f,b.cruza);if(libre){const s=n?2:7,d=baja(d=>ve(cae(w,d),w,b.f,d).cuesta,max(dm,b.cruza-s),min(dM,b.cruza+s),6);b=ve(cae(w,d),w,b.f,d)}}
  // y se asienta contra la pieza de verdad, que no es un cilindro perfecto
  if(PZ.length&&(modo==='puño'||modo==='palma')){const pw=gira(b.q,E.pal),hu=.0015*min(1,r?r/.008:1);const fw=gira(b.q,E.fd);for(let i=0;i<8;i++){const K_=trae(PZ,b,0,C);let m=9,mt=9;if(modo==='palma'||r>.026){for(const t of modo==='palma'?H.ten:H.te2)mt=min(mt,lejos(K_,t[0],t[1],t[2])-t[3]);mt+=.001;if(modo==='puño')m=mt-hu;else if(mt<-2e-4){b.p=mas(b.p,fw,cl(mt*1.1,-.012,0));continue}}for(let j=0;j<H.pal.length;j+=3)m=min(m,lejos(K_,H.pal[j],H.pal[j+1],H.pal[j+2]));m+=hu-(modo==='puño'?.0038*cl((r-.036)/.009,0,1):0);if(abs(m)<2e-4)break;b.p=mas(b.p,pw,cl(m,-.02,.02))}}
  b.r=r;b.punto=G_;return b}
 const lp_=(a,b,t)=>a+(b-a)*t;

 // ---------------------------------------------------------------- el camino
 // al cerrar llega antes el que hace fuerza; al soltar se abre antes el índice. Segundos que espera cada dedo [pulgar, índice, corazón, anular, meñique]
 const TARDA={cierra:{puño:[.055,.030,0,.012,.026],pinza:[.018,0,.026,.040,.052],lado:[.045,0,.014,.026,.036],palma:[.030,.012,0,.018,.034],gancho:[.050,.010,0,.012,.026],suelta:[.030,0,.018,.034,.050]},abre:[.022,0,.020,.038,.056]};
 /** lleva la mano de donde está a h. e = un objeto vacío la primera vez; e.h es lo que se le da a piel.js. prisa = lo que corre (14 normal, 30 un tirón) */
 function mueve(e,h,dt,{prisa=14,fuerza=0,frio=0,modo='puño'}={}){if(!e.h){e.h=Float32Array.from(h);e.v=new Float32Array(NH_);e.t=0;e.n=0;e.H=Array.from({length:10},()=>({t:-9,h:Float32Array.from(h)}));e.f=fuerza;return e.h}
  dt=min(dt,.05);e.t+=dt;const u=e.H[e.n=(e.n+1)%10];u.t=e.t;u.h.set(h);e.f+=(fuerza-e.f)*(1-exp(-dt*16));const T1=TARDA.cierra[modo]||TARDA.cierra.puño;
  for(let f=0;f<5;f++){const c=f*3+1,ab=h[c]+h[c-1]<e.h[c]+e.h[c-1]-.02,es=ab?TARDA.abre[f]:T1[f];
   for(let i=0;i<4;i++){const k=i<3?f*3+i:f?14+f:19,t=e.t-es-(i<3?i*.006:0);/* lo que se le pedía hace un momento */let a=null,b=null;for(let j=0;j<10;j++){const q=e.H[(e.n-j+10)%10];if(q.t<=t){a=q;break}b=q}let z;if(!a)z=b.t<-8?h[k]:b.h[k];else if(!b)z=a.h[k];else z=a.h[k]+(b.h[k]-a.h[k])*cl((t-max(a.t,b.t-.05))/max(1e-4,b.t-max(a.t,b.t-.05)),0,1);
    // apretar: la punta se estira contra la pieza y la de en medio la empuja
    if(f&&i===1)z+=.045*e.f;if(i===2)z-=(f?.10:.12)*e.f;
    // muelle sin rebote, en pasos cortos
    const w=prisa*1.7,n=dt>.02?2:1,s=dt/n;for(let j=0;j<n;j++){e.v[k]+=((z-e.h[k])*w*w-2*w*e.v[k])*s/(1+2*w*s+w*w*s*s);e.h[k]+=e.v[k]*s}}
   // pulso: nadie tiene la mano quieta del todo
   const q=.0022+.0030*e.f+.020*frio,o=e.pu??=new Float32Array(NH_),b=f*3+1,z=q*(sin(e.t*(8.3+f*1.1)+f*2.1)*.5+sin(e.t*(1.3+.2*f)+f*1.7)+frio*sin(e.t*(47+f*5)+f));e.h[b]+=z-o[b];o[b]=z}
  return e.h}
 return{yema,mira:miraY,MA,agarre,toma,sitio,brazo,mueve,dice,trae,lejos:(C,x)=>lejos(C,x[0],x[1],x[2]),cuerpo,gira,centro,lado,NAT}}
