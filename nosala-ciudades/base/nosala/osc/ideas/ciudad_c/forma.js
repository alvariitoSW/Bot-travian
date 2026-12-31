// LA CIUDAD DE LAS CINCO FAMILIAS · la planta, solo en números (corre en Node y en el navegador). x norte, z este, metros.
import {crudo} from '../../../nosala-isla.js';import {fb,cl,lp,ss} from '../../../terreno.js';
const {hypot:H,abs,sqrt,sin,cos,atan2,max,min,PI,floor,ceil,round}=Math;
export {crudo};
// alto del llano sin la loma vieja del Alto: baja suave hacia el mar
const PE=[[-60,11],[0,10.6],[60,11],[110,10.4],[160,8.6],[210,7],[250,6.2],[300,6]];
export const llano=(x,z)=>{let i=0;while(i<PE.length-2&&z>PE[i+1][0])i++;return lp(PE[i][1],PE[i+1][1],ss(PE[i][0],PE[i+1][0],z))};
// filo del muelle
export const ZQ=x=>262-.05*(x-580),MU=[468,694];
// ── las cinco huellas ── d<1 dentro; R pasa d a metros
export const BA=[
 {k:'caracol',n:'El Caracol',c:[486,124],R:63,d:(x,z)=>H((x-486)/63,(z-124)/71),co:'cal'},
 {k:'espiral',n:'La Espiral',c:[540,18],R:59,d:(x,z)=>H(x-540,z-20)/64,co:'ocre'},
 {k:'abanico',n:'El Abanico',c:[660,36],R:64,d:(x,z)=>H((x-660)/72,(z-32)/70),co:'turquesa'},
 {k:'herradura',n:'La Herradura',c:[664,160],R:58,d:(x,z)=>(abs((x-664)/70)**2.6+abs((z-158)/63)**2.6)**(1/2.6),co:'barro'},
 {k:'muelle',n:'El Muelle',c:[580,228],R:56,d:(x,z)=>(((x-580)/115)**4+((z-ZQ(x)+25)/30)**4)**.25,co:'anil'}];
export const PLAZA=[[552,96],[566,82],[592,92],[600,112],[594,140],[600,168],[584,190],[566,188],[560,168],[550,150],[556,124]];
// la cicatriz: la muralla de la primera ciudad
const suave=(P,n=8)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}o.push(P[P.length-1]);return o};
export const paso=(P,e=1)=>{const o=[P[0]];let r=e;for(let i=0;i<P.length-1;i++){let a=P[i],b=P[i+1],l=H(b[0]-a[0],b[1]-a[1]),t=r;while(t<=l){o.push([lp(a[0],b[0],t/l),lp(a[1],b[1],t/l)]);t+=e}r=t-l}return o};
export const CIC=paso(suave([[424,44],[452,46],[486,48],[522,62],[549,88],[566,120],[571,152],[563,186],[545,216],[528,238],[518,256]]));
export const CORTES=[[34,44],[186,198],[262,269]]; // brechas de la muralla, en metros a lo largo (la del medio, la Puerta de Todos)
export const dCic=(x,z)=>{let m=1e9,k=0;for(let i=0;i<CIC.length;i+=2){const q=(CIC[i][0]-x)**2+(CIC[i][1]-z)**2;if(q<m){m=q;k=i}}return[sqrt(m),k]};
// nada es redondo del todo: un mismo empujón tuerce a la vez casas, calles y lindes (menos junto al agua)
const onda=(x,z)=>{const k=ss(258,222,z),a=k*52,b=k*17;return[x+(fb(x*.0135+5.3,z*.0135+1,2)-.375)*a+(fb(x*.04+5,z*.04,2)-.375)*b,z+(fb(x*.0135+2,z*.0135+9.7,2)-.375)*a+(fb(x*.04,z*.04+9,2)-.375)*b]};
export const tuerce=([u,v])=>{let x=u,z=v;for(let i=0;i<9;i++){const[a,b]=onda(x,z);x+=(u-a)*.8;z+=(v-b)*.8}return[x,z]};
/** de quién es el sitio: {i, d, m} m = metros hasta el vecino que empuja */
export const deQuien=(x,z)=>{const[a,b]=onda(x,z);let i=-1,p=9,s=9;BA.forEach((B,k)=>{const d=B.d(a,b);if(d<p){s=p;p=d;i=k}else if(d<s)s=d});return{i,d:p,m:(s-p)*31,o:(1-p)*BA[i].R}};
export const dPol=(x,z,V)=>{let d=1e9,s=1;for(let i=0,j=V.length-1;i<V.length;j=i++){const ex=V[j][0]-V[i][0],ey=V[j][1]-V[i][1],wx=x-V[i][0],wy=z-V[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*t,by=wy-ey*t;d=min(d,bx*bx+by*by);const a=z>=V[i][1],b=z<V[j][1],c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s}return s*sqrt(d)};
export const CONTORNO=paso(suave([[423,66],[424,120],[430,176],[446,212],[450,262],[466,291],[552,298],[640,291],[694,279],[716,240],[729,190],[732,140],[720,104],[731,50],[722,2],[690,-32],[640,-34],[604,-22],[574,-40],[528,-44],[488,-22],[472,24],[440,40],[423,66]]),6);
// ── escalones ── cuánto sube el suelo de cada huella
const AB={h:[606,84],a:atan2(-50,56)};export const ABA=AB;
export const polar=(x,z)=>{const u=x-AB.h[0],v=z-AB.h[1];let f=atan2(v,u)-AB.a;f=atan2(sin(f),cos(f));return[H(u,v),f]};
// las dos calles que cortan los corros en diagonal hasta la plaza: una por la Espiral sin tocar el corazón, otra trepa al Caracol por la cara de la peña y baja a la Puerta de Todos
export const DIAG=[paso(suave([[488,-40],[509,-8],[520,28],[543,58],[566,86]])),paso(suave([[424,98],[450,101],[473,98],[498,99],[522,112],[546,128],[572,139]]))];
export const dDiag=(x,z,k)=>{let m=1e9;for(const P of k===undefined?DIAG:[DIAG[k]])for(let i=0;i<P.length;i+=2){const q=(P[i][0]-x)**2+(P[i][1]-z)**2;if(q<m)m=q}return sqrt(m)};
export const SENDAS=[(x,z)=>dDiag(x,z)<1.9];
export const TERR=[[50.6,6],[32.4,6.5],[14.6,5.5]]; // terrazas del Caracol: [radio, cuánto sube]
export const rCar=(x,z)=>H((x-486)/63,(z-124)/71)*67;
const sube=[(x,z,k=0)=>{const r=rCar(x,z);let y=0;for(const[R,h]of TERR)y+=h*lp(ss(R+.6,R-.8,r),ss(R+6.5,R-6.5,r),k);return y},()=>0,(x,z)=>{const[r]=polar(x,z);return 2.4*(ss(42,45,r)+ss(62,65,r)+ss(83,86,r))},(x,z)=>{const r=x<672?abs(z-160):H(x-672,z-160);return 2.6*ss(39,42.5,r)+3*ss(58,61,r)},(x,z)=>{const f=ZQ(x)-z;return 1.8*ss(27,30,f)}];
export const suelo_=(x,z)=>{const q=deQuien(x,z);const[a,b]=onda(x,z);let y=llano(x,z)+sube[q.i](a,b,q.i?0:ss(5.5,2.6,dDiag(x,z,1)))*ss(q.i===2?-24:-13,3,q.o+3*sin(x*.13+z*.09))*ss(0,4,q.m);return y};
export const yAgua=1.3;
export const G=(x,z)=>{const c=dPol(x,z,CONTORNO),n=crudo(x,z);if(c>16)return n;const f=ZQ(x);let y;if(z>f&&x>MU[0]-14&&x<MU[1]+14)y=min(yAgua+.5*(fb(x*.08,z*.08,3)-.4),max(n,yAgua-.5));else y=suelo_(x,z);const k=ss(16,-1,c+(fb(x*.07,z*.07,2)-.4)*8);return lp(n,y,k)};
// ── filas de casas: cada cresta de la huella ──
export const FILAS=[];const fila=(b,P,o)=>FILAS.push({b,P:paso(o.recto?P:P.map(tuerce),1),...o});
const ar=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
// Caracol: cuatro anillos con el hueco siempre en otro lado: para subir hay que dar la vuelta
[[21.5,11.5,-1.9,4.6,0],[40,12.5,.35,4.4,1],[58.5,12,2.75,4,2],[76,11,-.6,3.6,3]].forEach(([r,f,g,h,k])=>{const n=k?6:4.5;const o=n/r;fila(0,ar(120,t=>{const a=g+o/2+t*(2*PI-o),w=r/67;return[486+cos(a)*63*w,124+sin(a)*71*w]}),{f,h:[h-.6,h+1.2],k,callejon:k?[g+2.4,g+4.3]:[]})});
// Espiral: una sola casa larguísima enroscada; las azoteas suben hacia el centro
fila(1,ar(300,t=>{const a=.9+t*2*PI*3.3,r=14+17.5*(a-.9)/(2*PI);return[540+cos(a)*r,20+sin(a)*r]}),{f:11.6,h:[12,3],k:0,rampa:true});
// Abanico: gajos de ancho distinto, en escalones que suben alejándose
for(const t0 of[-1.02,-.36,.30,.96]){const ra=(t,r0,r1,f)=>fila(2,ar(20,u=>{const r=lp(r0,r1,u),g=AB.a+t;return[AB.h[0]+cos(g)*r,AB.h[1]+sin(g)*r]}),{f,h:[4.6,7.4],k:0,recto:1});ra(t0,25,61,10.5);ra(t0-.16,65,114,13);ra(t0+.16,65,114,13)}
// Herradura: una sola fila en U, y detrás un resto de otra; lo demás es patio y hornos
const U=(r,k,a0=0,a1=1)=>{const P=[...ar(30,t=>[lp(602,672,t),160-r-2*sin(t*5+k)]),...ar(50,t=>{const a=-PI/2+PI*t;return[672+cos(a)*r*.86,160+sin(a)*r]}).slice(1),...ar(30,t=>[lp(672,602,t),160+r+2*sin(t*4+k)]).slice(1)];return P.slice(floor(P.length*a0),ceil(P.length*a1))};
fila(3,U(46.5,1),{f:12.5,h:[4,6.4],k:1});fila(3,U(63,2,.08,.72),{f:10,h:[3.2,5],k:2});
// Muelle: un frente recto y alto de almacenes; detrás, casitas de estibadores
fila(4,ar(80,t=>{const x=lp(472,690,t);return[x,ZQ(x)-17]}),{f:16,h:[11,15],k:0,largo:true,recto:1});
fila(4,ar(80,t=>{const x=lp(462,684,t);return[x,ZQ(x)-41+2.5*sin(x*.05)]}),{f:11,h:[3.2,5.4],k:1});
/** metros hacia dentro de lo construido: fuera de aquí manda el pasto de la isla */
export const dentro=(x,z)=>{const q=deQuien(x,z),f=ZQ(x);return max(q.o,-dPol(x,z,PLAZA)+1,z>f-9?min(z-f+9,x-MU[0]+8,MU[1]+8-x,-dPol(x,z,CONTORNO)):-99)};
