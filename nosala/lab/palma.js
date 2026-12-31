// Las manos de un movimiento ya grabado: la palma se apoya de verdad, la muñeca se dobla lo que dobla una persona y cada dedo llega al suelo o descansa. No dibuja.
// Las personas grabadas no traen ni muñeca ni dedos (la mano sale tiesa, en línea con el antebrazo): aquí se deduce de lo que hace el brazo.
//   const P=palma({ind: piel.json, brazo: retocador(…).brazo, anatomia: anatomia(…)});   const N=P.haz(L)   → los mismos cuadros, con el brazo y la muñeca puestos y q.mano={L,R}: 20 números por mano (tacto.js)
//   P.apoyos(L) → [{l,a,b}] en cuadros: cuándo carga cada mano. Se ve con so.mano[l]={h,hk:1} y la muñeca fija (dedos.js)
import {J,qrot,qmul,qnor,qeje,slerp} from '../cuerpo.js';import {ejes,giros} from '../tacto.js';
const {min,max,sin,cos,asin,atan2,abs,hypot,PI,exp,round}=Math,GR=PI/180,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
const mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)};
/** de la línea de la muñeca al suelo con la palma plana, y lo gordo que es el dedo en cada juntura y en la yema */
const ALTO=.031,GORDO=[.0205,.0125,.0105,.0085],NUD=.112,/** lo más que dobla la muñeca hacia atrás antes de que se levante el talón de la mano */MUN=56;
/** posturas, en grados: [pulgar ×3, índice, corazón, anular, meñique ×3, abanico ×4, pulgar por delante] */
const g=a=>a.map(x=>x*GR),SUELTA=g([12,14,12, 18,26,14, 24,31,17, 29,35,19, 32,36,20, 3,0,-2,-5, 8]),ABIERTA=g([-8,2,0, -4,8,5, -3,7,4, -3,8,5, -5,9,6, 8,1,-5,-11, -18]),RECOGIDA=g([20,26,22, 42,58,32, 50,64,36, 55,66,38, 58,64,36, 1,0,-1,-2, 26]);
const qm=(a,b)=>{const o=[0,0,0,1];qmul(o,0,a,0,b,0);return o},qi=q=>[-q[0],-q[1],-q[2],q[3]],gi=(q,v)=>{const o=[0,0,0];qrot(o,0,q,0,...v);return o};
/** un tope que frena antes de llegar, como un ligamento */
const blanda=(x,a,b)=>{const s=.28,f=(x,t)=>{const i=t*(1-s);return x<i?x:i+t*s*Math.tanh((x-i)/(t*s))};return x<0?-f(-x,-a):f(x,b)};
/** el giro más corto que lleva la dirección a a la b */
const entre=(a,b)=>{const c=cz(a,b),q=[...c,1+pt(a,b)],l=hypot(...q)||1;return q.map(x=>x/l)};
/** el giro que lleva los ejes (a,b) a (c,d), los dos pares derechos */
const lleva=(a,b,c,d)=>{const e=cz(a,b),f=cz(c,d),M=[0,1,2].map(i=>[0,1,2].map(j=>c[i]*a[j]+d[i]*b[j]+f[i]*e[j])),t=M[0][0]+M[1][1]+M[2][2],q=[0,0,0,1];if(t>0){const s=Math.sqrt(t+1)*2;q[3]=s/4;q[0]=(M[2][1]-M[1][2])/s;q[1]=(M[0][2]-M[2][0])/s;q[2]=(M[1][0]-M[0][1])/s}else{const i=M[1][1]>M[0][0]?(M[2][2]>M[1][1]?2:1):M[2][2]>M[0][0]?2:0,j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(1+M[i][i]-M[j][j]-M[k][k])*2;q[i]=s/4;q[3]=(M[k][j]-M[j][k])/s;q[j]=(M[j][i]+M[i][j])/s;q[k]=(M[k][i]+M[i][k])/s}qnor(q,0);return q};
/** media con campana: suaviza una lista de números a lo largo del tiempo */
const suave=(v,s)=>{const n=Math.ceil(s*3);return v.map((_,k)=>{let a=0,b=0;for(let i=-n;i<=n;i++){const w=exp(-i*i/(2*s*s)),x=v[cl(k+i,0,v.length-1)];a+=x*w;b+=w}return a/b})};
export function palma({ind,brazo,anatomia:AN}){const E={L:ejes(ind,'L'),R:ejes(ind,'R')},Q=new Float64Array(60);
 for(const l of'LR'){const e=E[l],c=ind.manos[l].j;e.pun=[0,1,2,3,4].map(f=>mas(e.J[f*3+2],un(mas(c[f*3+2],c[f*3+1],-1)),f?.021:.026));e.fd=un(e.fd);e.pal=un(mas(e.pal,e.fd,-pt(e.pal,e.fd)));e.ej=cz(e.fd,e.pal)}
 /** dónde quedan las junturas y la yema de un dedo, contado desde la muñeca y ya girado con la mano (q) */
 const dedo=(e,q,f)=>{let r=[0,0,0,1],p=mas(e.J[f*3],e.w,-1);const o=[gi(q,p)];for(let i=0;i<3;i++){const k=(f*3+i)*4;r=qm(r,[Q[k],Q[k+1],Q[k+2],Q[k+3]]);p=mas(p,gi(r,mas(i<2?e.J[f*3+i+1]:e.pun[f],e.J[f*3+i],-1)));o.push(gi(q,p))}return o};
 /** lo que le falta al dedo f para tocar el suelo: el punto más bajo, menos su grueso */
 const falta=(e,q,y,h,f,solo=0)=>{giros(e,h,Q);const o=dedo(e,q,f);let m=9;for(let i=1;i<4;i++)if(!solo||i===3)m=min(m,o[i][1]+y-GORDO[i]);return m};
 /** baja o sube una juntura (k) hasta que el dedo toca; crece = al crecer h, el dedo baja */
 const ajusta=(e,q,y,h,f,k,a,b)=>{let x=a,z=b;const v=h[k];h[k]=a;const fa=falta(e,q,y,h,f);h[k]=b;const fb=falta(e,q,y,h,f);if(fa*fb>0){h[k]=abs(fa)<abs(fb)?a:b;return}const s=fa>0?1:-1;for(let n=0;n<14;n++){h[k]=(x+z)/2;if(falta(e,q,y,h,f)*s>0)x=h[k];else z=h[k]}h[k]=(x+z)/2};
 const mundo=(q,j)=>[q.X[j*3]+q.x,q.X[j*3+1]+q.ys,q.X[j*3+2]+q.z],G4=(q,j)=>[q.G[j*4],q.G[j*4+1],q.G[j*4+2],q.G[j*4+3]];
 function apoyos(L){const o=[];for(const l of'LR'){const w=J['wrist.'+l],e=E[l],p=L.map(q=>mundo(q,w)),si=p.map((a,k)=>{const b=p[max(0,k-1)],c=p[min(p.length-1,k+1)],dt=30;return a[1]<.137&&hypot(c[0]-b[0],c[2]-b[2])*dt<1.05&&abs(c[1]-b[1])*dt<1.25?(gi(G4(L[k],w),e.pal)[1]<-.12||/* con el brazo en pie basta girar el antebrazo */un(mas(a,mundo(L[k],J['lowerarm01.'+l]),-1))[1]<-.57)?1:0:0});
   const R=[];for(let k=0;k<si.length;k++)if(si[k]){const u=R[R.length-1];if(u&&k-u.b<=5)u.b=k;else R.push({l,a:k,b:k})}for(const r of R)if(r.b-r.a>=4)o.push(r)}return o}
 function haz(L){const A=apoyos(L),O=L.map(q=>({...q,G:Float32Array.from(q.G),X:Float32Array.from(q.X),mano:{}})),N=L.length;
  const Z={};for(const l of'LR'){const e=E[l],w=J['wrist.'+l],c=J['lowerarm01.'+l],mios=A.filter(r=>r.l===l),SUE=new Float64Array(N),ABR=new Float64Array(N),CAR=new Float64Array(N);
   // ---- la muñeca suelta: la mano pesa y llega tarde; al subir el brazo cae, al frenarlo se pasa un poco ----
   const W=O.map(q=>mas(mundo(q,w),gi(G4(q,w),e.fd),.085)),V=W.map((a,k)=>k?mas(a,W[k-1],-1).map(x=>x*60):[0,0,0]),AC=[0,1,2].map(i=>suave(V.map((v,k)=>k?(v[i]-V[k-1][i])*60:0),1.6));let x=[0,0,0],v=[0,0,0];const DF=[],DL=[];
   for(let k=0;k<N;k++){for(let n=0;n<4;n++)for(let i=0;i<3;i++){v[i]+=(-19*19*x[i]-2*.5*19*v[i]-cl(AC[i][k],-60,60))/240;x[i]+=v[i]/240}const q=G4(O[k],w),pa=gi(q,e.pal),tr=gi(q,e.ej);DF.push(Math.tanh((pt(x,pa)-.011*pa[1])/.05)*20);DL.push(Math.tanh((pt(x,tr)-.006*tr[1])/.06)*8)}
   const df=suave(DF,1.2),dl=suave(DL,1.2);
   for(let k=0;k<N;k++){const q=O[k],a=G4(q,w),b=qm(qm(qeje(...gi(a,e.ej),df[k]*GR),qeje(...gi(a,e.pal),dl[k]*GR)),a);q.G.set(b,w*4);qnor(q.G,w*4)}
   Z[l]={e,w,c,mios,SUE,ABR,CAR,NP:O.map(q=>mundo(q,w)),NG:O.map(q=>G4(q,w))}}
  // ---- cada apoyo. Dos vueltas, porque cargar una mano mueve un poco el cuerpo y con él la otra ----
  for(let vu=0;vu<2;vu++)for(const l of'LR'){const{e,w,c,mios,SUE,ABR,CAR,NP,NG}=Z[l];
   for(const r of mios){const{a,b}=r;let u=[0,0,0],n=[0,0,0],p=[0,0,0];for(let k=a;k<=b;k++){const m=mundo(L[k],w),d=un(mas(m,mundo(L[k],c),-1)),f=gi(G4(L[k],w),e.fd);u=mas(u,[d[0],0,d[2]]);n=mas(n,[f[0],0,f[2]]);p=mas(p,m,1/(b-a+1))}
    /* hacia dónde van los dedos: con el antebrazo, y ladeando la muñeca lo que da */const ru=atan2(u[0],u[2]),rn=atan2(n[0],n[2]),dr=atan2(sin(rn-ru),cos(rn-ru)),ab=(l==='L'?1:-1)*dr,ho=ru+cl(dr,-18*GR,18*GR)*(hypot(u[0],u[2])/(b-a+1)>.15?1:0),fw=[sin(ho),0,cos(ho)];
    const plana=lleva(e.fd,e.pal,fw,[0,-1,0]),lad=gi(plana,e.ej),K=[p[0]+fw[0]*NUD,ALTO,p[2]+fw[2]*NUD];/* los nudillos: el sitio que no se mueve */
    /** la mano levantada be grados por el talón (o por los dedos, si es menos de cero), y dónde queda la muñeca */
    const pose=be=>{const s=qeje(...lad,-be*GR),q0=qm(s,plana),f=gi(q0,e.fd);const q=f[1]*be>0?qm(qeje(...lad,be*GR),plana):q0,f2=gi(q,e.fd);if(be>=0)return{q,p:mas(K,f2,-NUD)};/* de talón: el talón es el que toca */return{q,p:[p[0],ALTO+.006*min(1,-be/12),p[2]]}};
    const i0=max(0,a-13),i1=min(N-1,b+17),be=[],wp=[],wo=[];for(let k=i0;k<=i1;k++){const llega_=ss((k-a+9)/9),sale=ss((b+13-k)/13);wp.push(min(llega_,sale));wo.push(min(ss((k-i0)/11),ss((i1-k)/16)));be.push(k<a?-14*ss((k-i0)/12):k<a+4?-14*(1-ss((k-a)/4)):58*ss((k-b+5)/13))}
    /* primero se ve cuánto pide la muñeca, y si pasa de lo que dobla, se levanta el talón */
    const pide=[];for(let k=i0;k<=i1;k++){const i=k-i0,q={...O[k],G:O[k].G.slice(),X:O[k].X.slice()},P=pose(be[i]);brazo(q,l,mas(mas(NP[k],mas(P.p,NP[k],-1),wp[i]),[q.x,q.ys,q.z],-1),.10*wp[i]*(k>b-4?lp(1,.15,cl((k-b+4)/7)):1));const d=un(mas(mundo(q,w),mundo(q,c),-1)),pa=gi(P.q,e.pal);pide.push(max(0,asin(cl(pt(d,pa),-1,1))/GR-MUN)*wo[i])}
    /* cuánto de la postura pedida cabe sin que el antebrazo ni la muñeca se retuerzan más de lo que dan: si no cabe entera, la mano se deja ir */const cabe=(q,g,P,t)=>{const v=q.G,mide=f=>{slerp(v,w*4,g,0,P,0,f);let m=[0,0];for(const x of AN.excesos(v,0))if(x.l===l){if(x.q==='codo'&&x.e==='giro')m[0]=abs(x.x);if(x.q==='muneca'&&x.e==='lado')m[1]=abs(x.x)}return m},a=mide(0),mal=f=>{const m=mide(f);return m[0]>max(a[0]+4,12)||m[1]>max(a[1]+4,8)};let f=t;if(mal(t)){let x=0,y=t;for(let n=0;n<6;n++){f=(x+y)/2;if(mal(f))y=f;else x=f}f=x}return t>1e-4?f/t:1},tw=[];
    const mm=suave(pide.map((_,i)=>max(...pide.slice(max(0,i-2),i+3))),1.6);
    for(let k=i0;k<=i1;k++){const i=k-i0,q=O[k],P=pose(be[i]+mm[i]);brazo(q,l,mas(mas(NP[k],mas(P.p,NP[k],-1),wp[i]),[q.x,q.ys,q.z],-1),.10*wp[i]*(k>b-4?lp(1,.15,cl((k-b+4)/7)):1));{/* si la palma está del revés no se le da la vuelta de golpe: espera a que el brazo gire */const n=NG[k],an=2*Math.acos(min(1,abs(n[0]*P.q[0]+n[1]*P.q[1]+n[2]*P.q[2]+n[3]*P.q[3])))/GR;tw.push(cabe(q,n,P.q,wo[i])*ss((178-an)/60))}q.P=P.q;
     const suelo=min(ss((k-a+3)/4),ss((b+8-k)/6));SUE[k]=max(SUE[k],suelo);ABR[k]=max(ABR[k],min(ss((k-i0+1)/10),ss((b+4-k)/6)));CAR[k]=max(CAR[k],/* el peso entra de golpe, cede y vuelve al empujar */min(ss((k-a+1)/4),ss((b-k)/(8+(b-a)*.35)))*(1-.35*sin(PI*cl((k-a)/(b-a+1)))**2))}
    const t2=suave(tw.map((_,i)=>min(...tw.slice(max(0,i-2),i+3))),1.6);for(let k=i0;k<=i1;k++){const q=O[k];slerp(q.G,w*4,NG[k],0,q.P,0,wo[k-i0]*t2[k-i0]);delete q.P}}
   }
  for(const l of'LR'){const{e,w,c,SUE,ABR,CAR}=Z[l];
   // ---- los dedos ----
   const H=[];for(let k=0;k<N;k++){const q=O[k],T=G4(q,3),boca=1-ss((gi(T,[0,1,0])[1]+.2)/.7),su=q.u>=0?ss(q.u/.07)*(1-ss((q.u-.16)/.30)):0,d=un(mas(mundo(q,w),mundo(q,c),-1)),do_=asin(cl(pt(d,gi(G4(q,w),e.pal)),-1,1))/GR,h=[],t=k/60;const ab=max(ABR[k],su*.75),re=boca*.62*(1-ab);
     for(let i=0;i<20;i++){let v=SUELTA[i];v=lp(v,RECOGIDA[i],re);if(i>2&&i<15){const f=(i/3|0);/* tiran los tendones: con la muñeca hacia atrás los dedos se cierran, y hacia delante se abren */v+=cl(do_,-50,50)*[.20,.30,.12][i%3]*GR*(1-SUE[k]);v+=GR*2.2*sin(t*(2.1+.37*f)+f*1.7+(l==='L'?0:2))*(1-SUE[k])}h.push(lp(v,ABIERTA[i],ab))}H.push(h)}
   /* cada dedo a su tiempo: el meñique empieza a cerrar antes, el índice después */
   const col=[...Array(20).keys()].map(i=>{const f=i<3?0:i<15?i/3|0:i<19?i-14:0,s=suave(H.map(h=>h[i]),2.2),re=[.6,1.8,1.2,.6,0][f];return s.map((_,k)=>{const x=cl(k-re,0,N-1),n=x|0;return lp(s[n],s[min(N-1,n+1)],x-n)})});
   const fin=(k,q)=>{const h=Float64Array.from(col,c=>c[k]),y=mundo(O[k],w)[1],s=SUE[k]*ss((-gi(q,e.pal)[1]-.55)/.3)*(1-ss((y-.085)/.05));h.ex=0;if(s<=.001)return h;const z=Float64Array.from(h),ca=CAR[k];h.ex=z.ex=50*GR*s;for(let f=1;f<5;f++){z[f*3+1]=(lp(21,8,ca)+(f-2)*1.5)*GR;z[f*3+2]=lp(13,4,ca)*GR;z[14+f]=lp(.6,1.3,ca)*ABIERTA[14+f];ajusta(e,q,y,z,f,f*3,-62*GR,30*GR)}
     z[0]=-10*GR;z[1]=lp(8,2,ca)*GR;z[2]=lp(4,-6,ca)*GR;ajusta(e,q,y,z,0,19,-30*GR,55*GR);for(let i=0;i<20;i++)h[i]=lp(h[i],z[i],s);return h};
   /* y ningún dedo se mete en el suelo: es la muñeca la que cede hacia atrás, como cuando la mano se despega y las yemas son lo último */
   const alza=O.map((q,k)=>{const y=mundo(q,w)[1];if(y>.27)return 0;const g=G4(q,w),h=fin(k,g),m=d=>{const q2=d?qm(qeje(...gi(g,e.ej),-d*GR),g):g;let v=9;for(let f=0;f<5;f++)v=min(v,falta(e,q2,y,h,f));return v};if(m(0)>-.004)return 0;for(let d=3;d<=100;d+=3)if(m(d)>-.001)return d;return 0}),al=suave(alza.map((_,k)=>max(...alza.slice(max(0,k-1),k+2))),1.5);
   for(let k=0;k<N;k++){const q=O[k];if(al[k]>.05){const g=G4(q,w);q.G.set(qm(qeje(...gi(g,e.ej),-al[k]*GR),g),w*4);qnor(q.G,w*4)}}
   /* la muñeca es una juntura con hueso y ligamentos: hacia atrás frena a los 66 grados, y cambia de postura a la velocidad de una mano, sin latigazos */
   {let D=O.map(q=>{const r=qm(qi(G4(q,c)),G4(q,w)),t=2*atan2(pt(r,e.fd),r[3]),tw=qeje(...e.fd,atan2(sin(t),cos(t))),d=gi(qm(qi(tw),r),e.fd);return[blanda(asin(cl(pt(d,e.pal),-1,1))/GR,-66,52),blanda(asin(cl(pt(d,e.ej),-1,1))/GR,-20,20),atan2(sin(t),cos(t))/GR]});
    for(let i=1;i<N;i++)D[i][2]+=360*round((D[i-1][2]-D[i][2])/360);
    for(let v=0;v<12;v++){const rap=D.map((d,k)=>k&&k<N-1?hypot(D[k+1][0]-D[k-1][0],D[k+1][1]-D[k-1][1],(D[k+1][2]-D[k-1][2])*.7)*30:0);if(max(...rap)<760)break;const S=[0,1,2].map(i=>suave(D.map(d=>d[i]),1.3)),m=suave(rap.map((_,k)=>ss((max(...rap.slice(max(0,k-3),k+4))-620)/200)*(1-.6*SUE[k])),1.2);D=D.map((d,k)=>d.map((x,i)=>lp(x,S[i][k],m[k])))}
    for(let k=0;k<N;k++){const q=O[k],x=sin(D[k][0]*GR),y=sin(D[k][1]*GR),z=Math.sqrt(max(0,1-x*x-y*y)),d=mas(mas([e.fd[0]*z,e.fd[1]*z,e.fd[2]*z],e.pal,x),e.ej,y),r=qm(qeje(...e.fd,D[k][2]*GR),entre(e.fd,d));q.G.set(qm(G4(q,c),r),w*4);qnor(q.G,w*4)}}
   /* lo que quede dentro, lo sube el brazo */const su=suave(O.map((q,k)=>{const y=mundo(q,w)[1];if(y>.27)return 0;const g=G4(q,w),h=fin(k,g);let v=0;for(let f=0;f<5;f++)v=min(v,falta(e,g,y,h,f)+.002);return -v}).map((x,k,a)=>max(...a.slice(max(0,k-1),k+2))),1.3);for(let k=0;k<N;k++){const q=O[k];if(su[k]>.001){const m=mundo(q,w);brazo(q,l,[m[0]-q.x,m[1]+su[k]-q.ys,m[2]-q.z],.02)}q.mano[l]=fin(k,G4(q,w))}
   const S2=[...Array(20).keys()].map(i=>suave(O.map(q=>q.mano[l][i]),.9)),X2=suave(O.map(q=>q.mano[l].ex),.9);O.forEach((q,k)=>{const h=q.mano[l];for(let i=0;i<20;i++)h[i]=S2[i][k];h.ex=max(h.ex,X2[k])});
   }
  O.fin=L.fin;O.apoyos=A;return O}
 return{haz,apoyos,dedo,E,falta}}
