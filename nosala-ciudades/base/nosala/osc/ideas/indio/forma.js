// LA CIUDAD QUE DIBUJÓ EL AGUA. La planta en números: una hoja de pipal. u = del depósito a la punta, v = a lo ancho (+v, hacia el río seco)
import {crudo} from '../../../nosala-isla.js';
const {hypot:H,sin,cos,max,min,abs,sqrt,PI,floor,round}=Math;export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hs=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
export const ru2=(x,y)=>{const i=floor(x),j=floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lp(lp(hs(i,j),hs(i+1,j),a),lp(hs(i,j+1),hs(i+1,j+1),a),b)-.5};
export const D=[664,220],P=[464,64],L=H(P[0]-D[0],P[1]-D[1]),d=[(P[0]-D[0])/L,(P[1]-D[1])/L],p=[-d[1],d[0]];
export const xz=(u,v)=>[D[0]+u*d[0]+v*p[0],D[1]+u*d[1]+v*p[1]],uv=(x,z)=>{x-=D[0];z-=D[1];return[x*d[0]+z*d[1],x*p[0]+z*p[1]]};
// medio ancho de la hoja a cada altura t = u/L; un lado no es igual que el otro
const W=[[-.075,0],[-.06,24],[-.02,50],[.05,74],[.14,92],[.25,100],[.37,97],[.49,85],[.61,63],[.72,41],[.81,25],[.89,15.5],[1,13],[1.10,11],[1.14,0]];
export const ancho=(t,s)=>{let i=0;while(i<W.length-2&&t>W[i+1][0])i++;const[a,b]=W[i],[c,e]=W[i+1],w=t<W[0][0]||t>W.at(-1)[0]?0:lp(b,e,(q=>q*q*(3-2*q)*.4+q*.6)((t-a)/(c-a)));return w*(s>0?1:.93)*(1+.10*ss(.85,.6,t)*sin(t*9+(s>0?0:2.1)))};
// el nervio central no es recto: el agua nunca lo es
export const eje=t=>9*sin(t*5.2+.3)*ss(1.0,.75,t)*ss(0,.15,t)-2;
// curva suave por puntos [t, fracción de ancho o v]
const suave=(K,paso=1.5)=>{const o=[];for(let i=0;i<K.length-1;i++){const a=K[max(0,i-1)],b=K[i],c=K[i+1],e=K[min(K.length-1,i+2)],n=max(2,Math.ceil(H(c[0]-b[0],c[1]-b[1])/paso));for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-e[j])*t*t+(3*b[j]-a[j]-3*c[j]+e[j])*t*t*t);o.push([f(0),f(1)])}}o.push(K.at(-1));return o};
const VE={};export const VENAS=[];
const vena=(k,o)=>{const C=suave(o.K.map(([u,v])=>xz(u,v)));let l=0;const Q=C.map((c,i)=>{if(i)l+=H(c[0]-C[i-1][0],c[1]-C[i-1][1]);return[c[0],c[1],l]});Q.forEach((q,i)=>{const a=Q[max(0,i-1)],b=Q[min(Q.length-1,i+1)],m=H(b[0]-a[0],b[1]-a[1]);q.push(lp(o.h0,o.h1,q[2]/l)+(o.vaiven||0)*ru2(q[2]*.08+o.s*9,o.s),(b[0]-a[0])/m,(b[1]-a[1])/m)});VENAS.push(VE[k]={k,...o,Q,l});return VE[k]};
// Q: x, z, metros, medio ancho del agua, y hacia dónde corre
const mid=(t,m=0)=>[t*L,eje(t)+m];
vena('madre',{K:[-.02,.08,.18,.28,.38,.48,.58,.68,.78,.88].map(t=>mid(t)),h0:4.2,h1:5.6,vaiven:2.2,dep:2.3,pre:3.2,charca:22,s:1});
// los nervios: t de salida, lado, t de llegada, cuánto se comba
const NE=[['fuente_s',.03,1,.07],['fuente_n',.045,-1,.10],['r1',.085,1,.335],['l1',.135,-1,.41],['r2',.215,1,.52],['l2',.29,-1,.585],['r3',.375,1,.665],['l3',.45,-1,.725],['r4',.54,1,.775],['l4',.61,-1,.82]];
NE.forEach(([k,a,s,b],i)=>{const A=mid(a),w=t=>ancho(t,s)*.90,e=[b*L,s*w(b)],n=4,K=[A];for(let q=1;q<=n;q++){const f=q/n,t=lp(a,b,k[0]==='f'?f**1.6:f**1.22),v=lp(A[1],e[1],k[0]==='f'?f:f**.86);K.push([t*L+(q<n?9*ru2(i*3.3,q*2.1):0),v+(q<n?9*ru2(i*2.3+5,q*1.7):0)])}K[n]=e;vena(k,{K,h0:3.2,h1:2.2,vaiven:1.0,dep:1.7,pre:1.5,charca:15+3*ru2(i,3),s:i+2,lado:s,seco:k==='r2'})});
// el nervio del borde: une las puntas de todos y cierra la vuelta
for(const s of[1,-1]){const K=[];for(const t of[.07,.13,.2,.27,.335,.41,.47,.52,.585,.64,.69,.74,.79,.83,.87])K.push([t*L,s*ancho(t,s)*.90*(t>.8?lp(.95,.4,(t-.8)/.07):1)]);if(s<0)K[0]=[.10*L,-ancho(.10,-1)*.9],K[1]=[.15*L,-ancho(.15,-1)*.9];K[K.length-1]=mid(.873,s*5);vena(s>0?'borde_s':'borde_n',{K,h0:1.5,h1:2.0,vaiven:.7,dep:1.3,pre:1.1,charca:17,s:s>0?20:21,lado:s,borde:1})}
// callejones secos entre nervio y nervio; plazas: [u,v,radio]
export const CALLES=[];const pun=(k,f)=>{const V=VE[k],q=V.Q[round(f*(V.Q.length-1))];return uv(q[0],q[1])};
for(const[a,f,b,g,j,an]of[['fuente_s',.42,'r1',.36,3,1.5],['fuente_s',.8,'r1',.74,-6,1.1],['r1',.33,'r2',.40,-5,1.7],['r1',.66,'r2',.72,6,1.2],['r2',.36,'r3',.42,6,1.5],['r2',.74,'r3',.66,-4,1.1],['r3',.52,'r4',.5,4,1.3],['fuente_n',.4,'l1',.44,-5,1.6],['fuente_n',.76,'l1',.7,6,1.1],['l1',.3,'l2',.38,5,1.3],['l1',.68,'l2',.62,-6,1.6],['l2',.48,'l3',.5,5,1.4],['l3',.5,'l4',.55,-3,1.2]]){const A=pun(a,f),B=pun(b,g),m=[(A[0]+B[0])/2-j*.4,(A[1]+B[1])/2+j];CALLES.push({K:suave([A,[lp(A[0],m[0],.5)+j*.5,lp(A[1],m[1],.5)-j*.4],m,[lp(B[0],m[0],.5)+j*.4,lp(B[1],m[1],.5)+j*.2],B].map(q=>xz(...q)),2),an})}
// el rayo del ocaso que cruza el ojo del agua: a k metros del muro, en la plaza alta
export const SOL_OJO=k=>{const o=xz(-8,eje(0));return[o[0]-.4795*k,o[1]-.8775*k]};export const rayo=(x,z)=>{const o=SOL_OJO(0),a=-(x-o[0])*.4795-(z-o[1])*.8775;return a<2||a>42?99:abs((z-o[1])*.4795-(x-o[0])*.8775)};
export const PLAZAS=[{k:'mercado',q:[.36*L,-22],r:14,e:1.35},{k:'hornos',q:[.17*L,62],r:11,e:1.2},{k:'tintes',q:[.205*L,-52],r:11,e:1.3},{k:'puerto',q:[.815*L,-13],r:6.5,e:1.5},{k:'higuera',q:[.55*L,-46],r:7.5,e:1.1},{k:'alta_s',q:[.10*L,27],r:9,e:1.2}].map((o,i)=>({...o,c:xz(...o.q),g:i*1.1}));
export const plaza=(x,z)=>{let m=99;for(const o of PLAZAS){const a=x-o.c[0],b=z-o.c[1],c=cos(o.g),s=sin(o.g),q=H((a*c+b*s)/o.e,(b*c-a*s)*o.e),r=o.r*(1+.35*ru2(Math.atan2(b,a)*1.3+o.g*7,o.g*3));m=min(m,q-r)}return m};
// el depósito, detrás de la hoja: un botón de agua en lo alto
export const DEP={u:-25,v:-2,a:14.5,b:22,agua:25.4,alto:26.6};export const MURO={u:-8,e:2.2,y0:19,ojo:28.1};
export const dep=(u,v)=>(H((u-DEP.u)/DEP.a,(v-DEP.v)/DEP.b)*(1+.42*ru2(Math.atan2(v,u-DEP.u)*1.5+3,2)*ss(-13,-19,u)+.05*sin(Math.atan2(v,u-DEP.u)*9)*ss(-13,-19,u))-1)*17;
// el puerto seco: la punta de la hoja
export const DAR={u0:.885*L,u1:1.115*L,h:t=>lp(8.5,6.2,t)*sqrt(cl((1-t)*7+.05))};
export const dar=(u,v)=>{const t=(u-DAR.u0)/(DAR.u1-DAR.u0);return max(DAR.u0-u,u-DAR.u1,abs(v-eje(.9)-2*sin(t*3))-DAR.h(cl(t)))};
// ── alturas ── el lomo de la hoja va alto y de él baja el agua a los dos lados
const tramo=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const[a,b]=K[i],[c,e]=K[i+1];return lp(b,e,cl((t-a)/(c-a)))};
export const LOMO=t=>tramo([[-.05,21],[.25,20],[.5,17.2],[.72,12.8],[.9,8.6],[1,8.2]],t),FALDA=(t,s)=>tramo(s>0?[[0,13],[.3,11.6],[.6,9],[.9,8],[1,7.8]]:[[0,11.5],[.3,10.6],[.6,10],[.9,8.2],[1,7.8]],t);
// cuatro bancales del lomo al borde: rellano y escalón, rellano y escalón
const N4=4,banc=e=>{const q=cl(e)*N4-.35,i=floor(q);return cl((i+ss(.30,.70,q-i))/(N4-1))};
const llano=(u,v)=>{const t=u/L,s=v>eje(cl(t))?1:-1,w=max(6,ancho(cl(t,.12),s)*.93),e=abs(v-eje(cl(t)))/w;return lp(LOMO(t),FALDA(t,s),lp(banc(e),cl(e),.25))};
export const fuera=(u,v)=>{const t=u/L,w=ancho(t,v);if(!w)return H(t<0?-(t+.075)*L:(t-1.14)*L,max(0,abs(v)-20)*.9)+2;return(abs(v)-w)*.9}; // >0 fuera de la hoja
export const nivel=(x,z)=>{const[u,v]=uv(x,z),y=crudo(x,z),f=fuera(u,v);return lp(llano(u,v),y,ss(0,30,f))};
// ── el agua, a saltos: cada charca es llana ──
export const mira=(x,z)=>{const a=x-330,b=z+37,l=H(a,b);return[a/l,b/l,l]};
for(const V of[...VENAS].sort((a,b)=>(b.k==='madre')-(a.k==='madre')||(b.borde|0)-(a.borde|0))){const Q=V.Q,co=[0];for(let i=0;co.at(-1)<V.l;i++)co.push(co.at(-1)+V.charca*(1+.5*ru2(i*2.7,V.s*3.1)));let k=0;for(const q of Q){while(q[2]>=co[k+1]-.01&&k<co.length-2)k++;q.c=k}let y=99;
 if(V.k!=='madre'&&!V.borde){let m=99;for(const q of VENAS[0].Q){const e=H(q[0]-Q[0][0],q[1]-Q[0][1]);if(e<m){m=e;y=q.y}}}
 for(let c=0;c<co.length;c++){const g=Q.filter(q=>q.c===c);if(!g.length)continue;const f=g.at(-1),w=min(nivel(f[0],f[1]),nivel(g[0][0],g[0][1]))-V.dep;y=V.borde?w:min(y,w);for(const q of g)q.y=y}}
/** la orilla de acá (hacia la peña) es ribera baja: 1; la de allá, muro con casas: 0. s = lado */
export const baja=(q,s)=>{const m=mira(q[0],q[1]);return ss(.02,-.30,-s*q[5]*m[0]+s*q[4]*m[1])};
// ── rejilla: distancia al borde del agua (−dentro), qué nervio, a la calle ──
const GX=410,GZ=-20,N=370,M=330;const BO=new Float32Array(N*M).fill(99),SE=new Float32Array(N*M).fill(99),QU=new Int8Array(N*M).fill(-1),YA=new Float32Array(N*M),LA=new Float32Array(N*M);
const pinta=(Q,h,A,k)=>{for(const q of Q){const r=20;for(let i=max(0,floor(q[0]-GX-r));i<=min(N-1,q[0]-GX+r);i++)for(let j=max(0,floor(q[1]-GZ-r));j<=min(M-1,q[1]-GZ+r);j++){const e=H(i+GX-q[0],j+GZ-q[1])-(h??q[3]),n=j*N+i;if(e<A[n]){A[n]=e;if(k!==undefined){QU[n]=k;YA[n]=q[6];const m=mira(q[0],q[1]),a=i+GX-q[0],b=j+GZ-q[1],l=H(a,b)||1;LA[n]=ss(.02,-.30,(a*m[0]+b*m[1])/l)}}}}};
const densa=Q=>{const o=[];for(let i=0;i<Q.length-1;i++)for(let k=0;k<3;k++)o.push(Q[i].map((v,j)=>lp(v,Q[i+1][j],k/3)));o.push(Q.at(-1));return o};
VENAS.forEach((V,k)=>pinta(densa(V.Q.map(q=>[...q,q.y])),undefined,BO,k));for(const c of CALLES)pinta(densa(c.K),c.an,SE);
const lee=(A,x,z)=>{x-=GX;z-=GZ;const i=x|0,j=z|0;if(x<0||z<0||i>=N-1||j>=M-1)return 99;const f=x-i,g=z-j,k=j*N+i;return lp(lp(A[k],A[k+1],f),lp(A[k+N],A[k+N+1],f),g)};
export const agua=(x,z)=>lee(BO,x,z),calle=(x,z)=>lee(SE,x,z),cual=(x,z)=>VENAS[QU[round(z-GZ)*N+round(x-GX)]];
export const suelo=(x,z,y0)=>{if(x<382||x>775||z<-30||z>325)return y0;const[u,v]=uv(x,z);if(fuera(u,v)>32&&u>-75&&dep(u,v)>40)return y0;let y=nivel(x,z);
 const q=dep(u,v);if(q<42){const lad=u>MURO.u-1?-9:max(0,y+(DEP.alto-y)*ss(31,1.5,q+6*ru2(x*.07,z*.07)));y=max(y,lad);if(u<MURO.u&&q<1.5)y=lp(DEP.alto,DEP.agua-2,ss(1.2,-1.5,q));if(u>=MURO.u-1&&u<MURO.u+3&&q<10)y=min(y,nivel(x,z))}
 const e=agua(x,z);if(e<17&&u>MURO.u-1){const V=cual(x,z),n=round(z-GZ)*N+round(x-GX),w=lee(LA,x,z),ya=lee(YA,x,z),pr=V?V.pre:1.5;if(w>.01)y=lp(y,min(y,ya+.42+max(0,e-pr)*.15),w);if(e<2.2)y=lp(YA[n]-1.4,y-.14,ss(.3,1.2,e))}
 const w=dar(u,v);if(w<2)y=lp(4.6,y-.14,ss(.2,1.3,w));return y};
export const alto=(x,z)=>suelo(x,z,crudo(x,z));
// los de la derecha se reparten por el nervio que tienen al lado
const eV=(k,u,v)=>{const q=VE[k].Q;let m=1e9,o=0;for(const a of q){const[A,B]=uv(a[0],a[1]),e=abs(B-v);if(e<m){m=e;o=u-A}}return o};const cual_=(u,v)=>eV('r1',u,v)<0?'hornos':eV('r2',u,v)<0?'hornos':eV('r3',u,v)<0?'muerto':'mercado';
// lo que se ve desde la peña: hacia dónde se mira en cada punto, y si algo de alto h taparía el agua de detrás
export const taparia=(x,z,r,h,q=1,solo)=>{const[a,b,l]=mira(x,z),n=h/(40/l)*q;for(let k=r;k<r+n;k+=1.2)if(agua(x+a*k,z+b*k)<-.6&&(!solo||cual(x+a*k,z+b*k)?.k===solo))return true;return false};
// barrio de cada punto
export const barrio=(u,v)=>{const t=u/L;return t<.13&&abs(v)<60&&(t<.075||abs(v)<34)?'fuente':t>.68?'puerto':v>0?(cual_(u,v)):(t<.42?'tintes':'mercado')};
