// Copia del plano v2 (mundo/isla-nosala) con cinco añadidos, marcados «+»: la salida de la garganta, la subida provisional a la peña, las puertas de las casas, las colinas de lejos y los bultos en gris.
// NOSALA ENTERA: la loma y la cala de siempre, sin tocarlas, unidas en una sola isla. Solo números: corre también en Node.
// Ejes de la loma: +x norte, −x sur, +z este (sale el sol, está la cala), −z oeste (se pone, está el árbol). Metros.
import {cl,ss,lp,fb} from './terreno.js';import * as L from './isla.js';import * as C from './cala.js';
const {hypot,sin,exp,min,max,abs,sqrt}=Math;
export const CALA=[95,262]; // dónde cae el cero de cala.js
const c=(x,z)=>[x-CALA[0],z-CALA[1]];
export const CAJA={x0:-72,x1:384,z0:-148,z1:340};
// ---------- sitios. k: id · n: nombre · r: radio que ocupa ----------
export const SITIOS=[
 {k:'cala',n:'La cala',x:97,z:246,r:22},{k:'cuenco',n:'El agua que gotea',x:CALA[0]+C.CUENCO[0],z:CALA[1]+C.CUENCO[1]+2.4,r:3},
 {k:'poza',n:'La poza de las lapas',x:CALA[0]+C.CHARCA.x+3,z:CALA[1]+C.CHARCA.z-5,r:4},{k:'cruce',n:'Los dos montones de piedra',x:66,z:150,r:4},
 {k:'corro',n:'El corro de piedras',x:L.HOGUERA[0],z:L.HOGUERA[1],r:5},{k:'arbol',n:'El árbol, y el que duerme',x:L.ARB[0]-4,z:L.ARB[1]+8,r:14},
 {k:'pozo',n:'El pozo de otro',x:138,z:98,r:6},{k:'vigia',n:'La peña alta',x:206,z:20,r:12,pie:24},
 {k:'majada',n:'El redil',x:232,z:212,r:14},{k:'playa',n:'La playa larga',x:322,z:172,r:20},{k:'remos',n:'Los remos de pie',x:312,z:262,r:9},
 {k:'ciudad',n:'La ciudad sin nombre',x:262,z:86,r:8},{k:'torre',n:'La torre de ladrillo',x:234.5,z:86.5,r:4},{k:'muelle',n:'El muelle seco',x:300,z:86,r:5}];
export const S=Object.fromEntries(SITIOS.map(s=>[s.k,s]));
// ---------- caminos: por ellos no hay hierba y tus pasos suenan a tierra ----------
const CV=C.CUR.map(([a,b])=>[a+CALA[0],b+CALA[1]]);
export const CAMINOS={sube:[...CV,[66,150]],loma:[[66,150],[54,122],[44,98],[34,72]],arbol:L.CUR.map(p=>[...p]),pozo:[[66,150],[92,136],[118,116],[138,98]],
 vigia:[[138,98],[158,74],[180,54],[194,40]],cauce:[[138,98],[172,112],[214,122],[262,142],[322,172]],redil:[[214,122],[226,160],[232,196]],remos:[[232,226],[262,244],[306,262]],nada:[[214,122],[221,106],[224,87]]};
// + la subida provisional a la peña: una cornisa que da media vuelta larga a la roca. Cuando se trepe de verdad (repisas), se quita
const PENA=[206,16];export const TREPA=(()=>{const o=[[194,40]],a0=Math.atan2(24,-12),n=30;for(let i=0;i<=n;i++){const t=i/n,a=a0+4.0*t,r=lp(17,10.6,t);o.push([PENA[0]+Math.cos(a)*r,PENA[1]+Math.sin(a)*r])}const e=o.at(-1);for(const k of[.75,.5,.2])o.push([lp(PENA[0],e[0],k),lp(PENA[1],e[1],k)]);return o})();CAMINOS.trepa=TREPA;
const seg=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[e,f]=P[i+1],u=e-a,v=f-b,k=cl(((x-a)*u+(z-b)*v)/(u*u+v*v)),q=(x-a-u*k)**2+(z-b-v*k)**2;if(q<m)m=q}return sqrt(m)};
export const camino=(x,z)=>{let m=1e9;for(const k in CAMINOS)m=min(m,seg(x,z,CAMINOS[k]));return m};
const CAUCE=[[118,92],[150,104],[182,118],[222,130],[262,150],[300,166],[352,180]];export const cauce=(x,z)=>seg(x,z,CAUCE)+(fb(x*.05,z*.05,3)-.45)*9;
// ---------- alturas ----------
const costaN=z=>338+12*sin(z*.027+1)+7*sin(z*.071)-max(0,z-235)*.35;
/** metros tierra adentro desde la playa larga */
export const largo=(x,z)=>costaN(z)-x+(fb(x*.03+5,z*.03,3)-.45)*14;
const bajo=(x,z)=>{const d=largo(x,z);return d<0?max(-14,d*.09):d<26?d*.075:1.95+7*ss(26,95,d)+15*ss(80,200,d)+(fb(x*.035+2,z*.035,4)-.46)*5*ss(20,60,d)+1.5*exp(-(((d-33)/7)**2))*fb(x*.06,z*.06,2)*2*ss(26,32,d)/* + sin esto la duna nacía con un escalón de medio metro a lo largo de toda la playa */};
const pena=(x,z)=>{const q=hypot((x-PENA[0])/1.05,z-PENA[1])+(fb(x*.09,z*.09,3)-.45)*7;return 19*ss(15,8.5,q)+4*ss(6.5,4,q)};
const TL=(()=>{const o=[0];for(let i=1;i<TREPA.length;i++)o.push(o[i-1]+hypot(TREPA[i][0]-TREPA[i-1][0],TREPA[i][1]-TREPA[i-1][1]));return o})();let tY=null;
const sube_=(x,z,h)=>{let m=1e9,l=0;for(let i=1;i<TREPA.length;i++){const[a,b]=TREPA[i-1],[e,f]=TREPA[i],u=e-a,v=f-b,k=cl(((x-a)*u+(z-b)*v)/(u*u+v*v)),q=hypot(x-a-u*k,z-b-v*k);if(q<m){m=q;l=lp(TL[i-1],TL[i],k)}}if(m>3.6)return h;tY??=[crudo_(...TREPA[0]),crudo_(...PENA)];return lp(h,lp(tY[0],tY[1],l/TL.at(-1)),ss(3.6,2.1,m)*ss(0,6,l))};
/** metros hasta la subida de la peña */
export const trepa=(x,z)=>hypot(x-PENA[0],z-PENA[1])>32?99:seg(x,z,TREPA);
// + la garganta acababa en un escalón de dos metros (z≈155) que cortaba la única salida de la cala: aquí se vuelve cuesta
const SAL=[[69.3,161],[67.6,155],[66,149]];let sY=null;const salida=(x,z,h)=>{const d=seg(x,z,SAL);if(d>6)return h;sY??=[crudo_(...SAL[0]),crudo_(...SAL[2])];return lp(h,lp(sY[0],sY[1],cl((161-z)/12)),ss(6,3.6,d)*ss(163,160.5,z)*ss(145,149.5,z))};
export const crudo=(x,z)=>{const h=crudo_(x,z);return hypot(x-PENA[0],z-PENA[1])<30?sube_(x,z,h):hypot(x-68,z-155)<14?salida(x,z,h):h};
/** en lo alto de la peña: desde aquí se ve la ciudad */
export const enPena=(x,z)=>hypot(x-PENA[0],z-PENA[1])<4.6;
const crudo_=(x,z)=>{const[a,b]=c(x,z);const w=ss(72,150,z);let h=w<=0?L.isla(x,z):w>=1?C.isla(a,b):lp(L.isla(x,z),C.isla(a,b),w);
 if(z>72)h=min(h,L.perfil(x+33+10*sin(z*.029+.4)+L.roto(x,z),70)); // el acantilado del sur sigue hasta la cala
 if(z>200){const q=ss(76,92,abs(a));if(q>0)h=min(h,lp(90,L.perfil(300-z+(fb(x*.05,z*.05,3)-.45)*18,60),q))} // fuera de la cala, el este se acaba en pared
 const t=ss(lp(108,150,ss(60,160,z)),lp(205,218,ss(60,160,z)),x);if(t>0){h=lp(h,min(h,bajo(x,z)),t);h=min(h,lp(90,L.perfil(min(300-z+(fb(x*.05,z*.05,3)-.45)*18,60),26),t));if(x>170&&x<245&&z<60)h+=pena(x,z)*ss(-4,8,L.borde(x,z))}
 if(x>108){const q=cauce(x,z),e=ss(110,135,x)*ss(-6,6,h);h-=e*min(4.2,h*.35)*exp(-((max(0,q)/8)**2))}
 for(const[k,r]of[['pozo',9],['redil_',0],['majada',17],['remos',11]]){const s=S[k];if(!s)continue;const q=hypot(x-s.x,z-s.z);if(q<r*1.7)h=lp(h,s.y??h,ss(r*1.7,r*.8,q))}
 return h};
for(const k of['pozo','majada','remos'])S[k].y=crudo(S[k].x,S[k].z);
for(const s of SITIOS)s.y??=crudo(s.x,s.z);
export const cuesta=(x,z,e=1)=>hypot(crudo(x+e,z)-crudo(x-e,z),crudo(x,z+e)-crudo(x,z-e))/(2*e);
// ---------- la ciudad sin nombre: dieciséis manzanas iguales, dos casas en cada una. Solo se ve cuando has subido al árbol (VISTA.ciudad) ----------
export const VISTA={ciudad:false};
const CX=[[228,241],[245,258],[262,275],[279,292]],CZ=[[60,70],[73,83],[89,99],[102,112]];export const CIUDAD={x0:226,x1:294,z0:58,z1:114,avenida:86};
/** torre: se sube por dentro · pozo2: tapado de ladrillo · plaza: sin casas · tapiada: la única puerta cerrada */
export const TORRE={x:234.5,z:94,r:4.6,alto:11},POZO2={x:251.5,z:94},MUELLE={x:304,z0:66,z1:108};
export const CASAS=[],MUROS=[];CX.forEach(([a,b],i)=>CZ.forEach(([p,q],j)=>{if(j===2&&i<2)return;const m=(a+b)/2;CASAS.push({x0:a,x1:m,z0:p,z1:q},{x0:m,x1:b,z0:p,z1:q});MUROS.push([a,p,b,p],[a,q,b,q],[a,p,a,q],[b,p,b,q],[m,p,m,q])}));MUROS.push([MUELLE.x,MUELLE.z0,MUELLE.x,MUELLE.z1]);export const TAPIADA=CASAS[CASAS.length-1];
// + una puerta por casa, hacia la calle más cercana a la avenida; la tapiada, ninguna. Y la de la torre
export const PUERTAS=CASAS.filter(c=>c!==TAPIADA).map(c=>[(c.x0+c.x1)/2,abs(c.z0-86)<abs(c.z1-86)?c.z0:c.z1]);PUERTAS.push([TORRE.x,TORRE.z-TORRE.r]);const puerta=(x,z)=>PUERTAS.some(([a,b])=>abs(x-a)<(b===TORRE.z-TORRE.r?1.35:.95)&&abs(z-b)<1.4),/* la tapiada, entera: por un muro roto se colaba uno */tapia=(x,z)=>{const c=TAPIADA,q=max(c.x0-x,x-c.x1,c.z0-z,z-c.z1);return abs(q)<.42};
const T=(x,z,[a,b,e,f])=>hypot(x-cl(x,min(a,e),max(a,e)),z-cl(z,min(b,f),max(b,f)));
/** distancia al muro más cercano; 99 si estás lejos de la ciudad */
export const muro=(x,z)=>{if(x<222||x>310||z<54||z>118)return 99;let m=99;for(const s of MUROS)m=min(m,T(x,z,s));return m};
/** lo que asoma del suelo, en metros: muros rotos, la torre y el muelle. 0 si aún no la has visto */
export const ruina=(x,z,si=VISTA.ciudad)=>{if(!si)return 0;const q=muro(x,z);if(q>20||puerta(x,z))return 0;const t=max(abs(x-TORRE.x),abs(z-TORRE.z));if(t<TORRE.r)return t<TORRE.r-1.1?.4:TORRE.alto*(.62+.38*ss(-2,3,TORRE.z-z+(fb(x*.5,z*.5,2)-.5)*5));if(x>MUELLE.x-1)return q<.8?1.5:0;return q<.42?max(tapia(x,z)?2.1:0,3.4*(fb(x*.23+3,z*.23,3)-.36)):0};
// ---------- pasto alto: −1 nada, 0 bajo, 1 a la altura del pecho. Manchas puestas a mano, para ir de una a otra agachado ----------
export const PASTO=[[40,112,13,20],[84,152,13,11],[104,112,16,12],[126,80,11,13],[164,88,15,11],[150,124,14,11],[196,140,17,12],[232,150,13,16],[206,196,13,17],[254,196,10,15],[262,170,15,11],[284,214,16,20],[176,40,10,13],[290,146,14,10]];
export const pasto=(x,z)=>{const y=crudo(x,z);if(y<2.4)return-1;const q=camino(x,z);if(q<1.1)return-1;const g0=-.2+.35*fb(x*.05,z*.05,3);let g=z<72&&x<128?lp(L.mata(x,z),g0,max(ss(40,68,z+(fb(x*.07,z*.07,3)-.45)*30),ss(84,118,x+(fb(x*.07+4,z*.07,3)-.45)*30))):g0;for(const[a,b,r,s]of PASTO){const d=hypot((x-a)/r,(z-b)/s)+(fb(x*.13,z*.13,3)-.45)*.5;g=max(g,lp(1,-.2,ss(.75,1.1,d)))}for(const s of SITIOS)if(hypot(x-s.x,z-s.z)<s.r*.8)g=min(g,-.1);if(VISTA.ciudad){const w=muro(x,z);if(w<20&&x>=CIUDAD.x0&&x<=CIUDAD.x1&&z>=CIUDAD.z0&&z<=CIUDAD.z1){const casa=CASAS.some(c=>x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1);g=w<.9?-.6:casa?-.05:hypot(x-POZO2.x,z-POZO2.z)<4||abs(z-CIUDAD.avenida)<1?-.3:.75}}if(cuesta(x,z)>.8)return-1;return min(g,lp(-1,1,ss(1.1,2.4,q)))};
// ---------- qué pisas. Para el sonido de los pasos ----------
export const pisa=(x,z)=>{const y=crudo(x,z);if(y<.02)return'agua';if(cuesta(x,z)>.75)return'roca';if(y<.75)return'mojada';if(y<2.4||z>200&&x<175&&y<4.4)return'arena';if(camino(x,z)<1.1)return'tierra';if(x>130&&cauce(x,z)<3)return'piedras';return pasto(x,z)>.35?'hierba_alta':'hierba'};
// ---------- el viento que guía: hacia dónde sopla en (x,z) si quieres ir a «a». Va por el camino que se puede andar, no en línea recta ----------
export const NUDOS={cala:['sube'],cruce:['sube','loma','pozo'],corro:['loma','arbol'],pozo:['pozo','vigia','cauce']};
const TR=(()=>{const N={},add=(a,b,P)=>{(N[a]??=[]).push([b,P]);(N[b]??=[]).push([a,[...P].reverse()])};const k=CAMINOS;const i=k.arbol.reduce((m,p,j)=>hypot(p[0]-S.corro.x,p[1]-S.corro.z)<hypot(k.arbol[m][0]-S.corro.x,k.arbol[m][1]-S.corro.z)?j:m,0);
 add('cala','cruce',[[97,246],...k.sube]);add('cala','cuenco',[[97,246],[S.cuenco.x,S.cuenco.z]]);add('cala','poza',[[97,246],[80,250],[S.poza.x,S.poza.z]]);add('cruce','corro',[...k.loma,...k.arbol.slice(0,i+1),[S.corro.x,S.corro.z]]);add('corro','arbol',[[S.corro.x,S.corro.z],...k.arbol.slice(i),[S.arbol.x,S.arbol.z]]);add('cruce','pozo',k.pozo);add('pozo','vigia',[...k.vigia,...TREPA.slice(1)]);add('pozo','vado',k.cauce.slice(0,3));add('vado','playa',k.cauce.slice(2));add('vado','majada',[...k.redil,[232,212]]);add('majada','remos',[[232,212],...k.remos,[312,262]]);add('playa','muelle',[[322,172],[318,130],[300,86]]);add('vado','torre',[[214,122],[221,106],[224,87],[234.5,86.5]]);add('muelle','ciudad',[[300,86],[262,86]]);add('ciudad','torre',[[262,86],[234.5,86.5]]);add('playa','remos',[[322,172],[326,200],[322,235],[312,262]]);return N})();
const largoP=P=>{let s=0;for(let i=1;i<P.length;i++)s+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s};
export const ruta=(a,b)=>{const D={[a]:0},P={},Q=new Set(Object.keys(TR));while(Q.size){let u=null;for(const k of Q)if(D[k]!==undefined&&(u===null||D[k]<D[u]))u=k;if(u===null)break;Q.delete(u);for(const[v,p]of TR[u]){const d=D[u]+largoP(p);if(D[v]===undefined||d<D[v]){D[v]=d;P[v]=[u,p]}}}if(D[b]===undefined)return null;const o=[];for(let k=b;k!==a;k=P[k][0])o.unshift(...P[k][1]);return{m:D[b],P:o.length?o:[[S[b].x,S[b].z]]}};
// mapa de pasos: para cada sitio, cuánto falta desde cada casilla de 3 m, sin subir paredes ni meterse en el mar; el camino pesa menos que el campo
const Q=3,NX=Math.ceil((CAJA.x1-CAJA.x0)/Q),NZ=Math.ceil((CAJA.z1-CAJA.z0)/Q);let AL=null,CO=null,FI=null;const NF=NZ*2+1;const campos={};
const campo_=a=>{if(campos[a])return campos[a];if(!AL){AL=new Float32Array(NX*NZ);FI=new Float32Array((NX*2+1)*NF);for(let i=0;i<=NX*2;i++)for(let j=0;j<NF;j++)FI[i*NF+j]=crudo(CAJA.x0+i*Q/2,CAJA.z0+j*Q/2);CO=new Float32Array(NX*NZ);for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x=CAJA.x0+i*Q,z=CAJA.z0+j*Q;AL[i*NZ+j]=FI[i*2*NF+j*2];CO[i*NZ+j]=camino(x,z)<3?.62:1}}
 const D=new Float32Array(NX*NZ).fill(1e9),PA=D.pa=new Int32Array(NX*NZ).fill(-1),s=S[a],B=[];const mete=(v,d)=>{(B[d*4|0]??=[]).push(v)};for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)if(hypot(CAJA.x0+i*Q-s.x,CAJA.z0+j*Q-s.z)<(s.pie||max(5,s.r*.6))){D[i*NZ+j]=0;mete(i*NZ+j,0)}
 for(let b=0;b<B.length;b++)for(const u of B[b]||[]){if((D[u]*4|0)<b)continue;const i=u/NZ|0,j=u%NZ;for(let A=-1;A<2;A++)for(let E=-1;E<2;E++){const I=i+A,J=j+E;if(!A&&!E||I<0||J<0||I>=NX||J>=NZ)continue;const v=I*NZ+J,l=Q*hypot(A,E),me=FI[(i+I)*NF+j+J],q=max(abs(me-AL[u]),abs(AL[v]-me))/l*2;if(AL[v]<-.2||me<-.3||q>.72)continue;const d=D[u]+l*CO[v]*(1+q*1.5);if(d<D[v]-1e-4){D[v]=d;PA[v]=u;mete(v,d)}}}return campos[a]=D};
/** el viento en (x,z) si vas a «a»: dirección, o [0,0] si ya has llegado o no hay por dónde */
export const viento=(x,z,a)=>{const s=S[a];if(hypot(x-s.x,z-s.z)<(s.pie||max(5,s.r)))return[0,0];const D=campo_(a);const libre=(I,J)=>{const u=CAJA.x0+I*Q,v=CAJA.z0+J*Q,l=hypot(u-x,v-z),n=Math.max(1,Math.round(l));let h=crudo(x,z);for(let q=1;q<=n;q++){const y=crudo(lp(x,u,q/n),lp(z,v,q/n));if(y<-.3||abs(y-h)/(l/n)>.85)return false;h=y}return true};let i=Math.round((x-CAJA.x0)/Q),j=Math.round((z-CAJA.z0)/Q);if(!(D[i*NZ+j]<1e9)){let m=1e9,k=null;for(let A=-3;A<4;A++)for(let E=-3;E<4;E++){const v=(i+A)*NZ+j+E,q=hypot(A,E)*8+(D[v]??1e9);if(D[v]<1e9&&q<m&&libre(i+A,j+E)){m=q;k=[i+A,j+E]}}if(!k)return[0,0];[i,j]=k}else{const p0=D.pa[i*NZ+j];if(p0>=0&&!libre(p0/NZ|0,p0%NZ)){let m=D[p0]+2,k=null;for(let A=-2;A<3;A++)for(let E=-2;E<3;E++){const v=(i+A)*NZ+j+E;if(D[v]<m&&hypot(CAJA.x0+(i+A)*Q-x,CAJA.z0+(j+E)*Q-z)>1&&libre(i+A,j+E)){m=D[v];k=[i+A,j+E]}}if(k)[i,j]=k}for(let n=0;n<4;n++){const u=D.pa[i*NZ+j];if(u<0||n&&!libre(u/NZ|0,u%NZ))break;[i,j]=[u/NZ|0,u%NZ]}}
 const u=CAJA.x0+i*Q-x,v=CAJA.z0+j*Q-z,l=hypot(u,v);return l<.5?[0,0]:[u/l,v/l]};

// + ---------- las colinas de lejos: las de la loma menos dos, que caerían dentro de la isla o taparían el mar de la cala, y las tres de la cala ----------
export const OTRAS=[...L.CE_.filter(c=>!(c.a===-70&&c.b===330||c.a===210&&c.b===430)).map(c=>[c.a,c.b,c.w,c.f,c.H]),...C.CE_.map(c=>[c.a+CALA[0],c.b+CALA[1],c.w,c.f,c.H])];
// + ---------- los bultos en gris: cajas [x,z,giro,ancho,fondo,alto], y rocas [x,y,z,radio]. Marcan el sitio y se chocan; el arte de verdad los sustituye uno a uno ----------
export const cosas=alt=>{let k=20261230;const az=(a,b)=>{k=(k*16807)%2147483647;return a+(b-a)*k/2147483647},CJ=[],RO=[],CI=[],corro=(x,z,r,n,h,a=.9,hueco=()=>false)=>{for(let i=0;i<n;i++){const g=i/n*6.283;if(hueco(g))continue;const X=x+Math.cos(g)*r,Z=z+sin(g)*r;CJ.push([X,Z,-g+1.571,a,.5,h*az(.8,1.15)]);CI.push([X,Z,.5])}};
 corro(S.pozo.x,S.pozo.z,1.5,9,.75);corro(S.corro.x,S.corro.z,2.6,9,.55,.8,g=>g>1.1&&g<2);
 corro(S.majada.x,S.majada.z,12.5,86,1.05,1,g=>abs(g-4.712)<.12||abs(g-1.571)<.12); // dos bocas: la del camino de llegada y la de los remos
 for(let i=0;i<7;i++){const x=S.remos.x-6+i*2,z=S.remos.z+2+sin(i*1.3);CJ.push([x,z,0,.12,.12,3.6]);CI.push([x,z,.15])}CJ.push([S.remos.x+7.5,S.remos.z+3,.4,3.4,.14,.14]);
 for(let i=0,x=0,z=0;i<26;i++){x=S.pozo.x+4+i*.95;z=S.pozo.z-3-i*.5;CJ.push([x,z,.3,.5,.4,.32])} // la fila de piedras del pozo
 const cae=(x,z,R,q=.25)=>{RO.push([x,alt(x,z)-R*q,z,R]);if(R>.55)CI.push([x,z,R*.95])};
 for(const[x,y,z,R]of C.CALA.rocas(()=>az(0,1),C.isla)){RO.push([x+CALA[0],y,z+CALA[1],R]);if(R>.55)CI.push([x+CALA[0],z+CALA[1],R*.95])}
 for(const[x,z]of[...L.HITOS,[S.cruce.x-3,S.cruce.z+2],[S.cruce.x+3.4,S.cruce.z-2]]){let y=alt(x,z);for(const R of[.6,.44,.3,.18]){RO.push([x,y+R*.4,z,R]);y+=R*1.05}CI.push([x,z,.62])}
 for(let i=0,n=0;i<6000&&n<74;i++){const x=az(CAJA.x0,CAJA.x1),z=az(CAJA.z0,CAJA.z1),y=alt(x,z);if(y<3||camino(x,z)<3||cuesta(x,z)>.6||SITIOS.some(s=>hypot(s.x-x,s.z-z)<s.r+3)||muro(x,z)<4||trepa(x,z)<5||RO.some(q=>hypot(q[0]-x,q[2]-z)<11))continue;const R=az(.6,1.7)*(x>130&&cauce(x,z)<5?1.25:1);cae(x,z,R);const a=az(0,6.28);cae(x+Math.cos(a)*R*1.5,z+sin(a)*R*1.5,R*.45);n++}
 return{cajas:CJ,rocas:RO,circulos:CI}};
/** los troncos del árbol de la isla (x, z, radio), para las pruebas sin pantalla: salen de arbol.js con la semilla de isla-gris.js */
export const TRONCOS=[[15,-70,2.77],[16.41,-71.78,1.19],[16.4,-71.61,1.08],[16.39,-71.43,0.97],[17.84,-69.77,1.47],[17.52,-69.7,1.34],[17.19,-69.63,1.21],[17.38,-68.32,1.06],[17.05,-68.43,0.97],[16.72,-68.55,0.87],[16.16,-66.92,1.3],[15.91,-67.3,1.18],[15.66,-67.7,1.07],[13.78,-66.98,1.07],[13.85,-67.42,0.97],[13.93,-67.87,0.88],[13.34,-67.94,1.3],[13.42,-68.2,1.19],[13.51,-68.46,1.07],[12.48,-69.53,1.35],[12.69,-69.67,1.23],[12.9,-69.81,1.11],[13.09,-71.19,1.25],[13.26,-71.2,1.14],[13.42,-71.21,1.02],[14.53,-72.3,1.26],[14.65,-72.16,1.15],[14.78,-72.01,1.03],[15.51,-73.21,1.36],[15.54,-72.77,1.24],[15.56,-72.31,1.12],[16.01,-69.99,0.5],[17.02,-69.88,0.42],[18.01,-69.68,0.32],[15.62,-69.49,0.5],[16.2,-68.92,0.42],[16.72,-68.3,0.32],[15.28,-69.31,0.5],[15.49,-68.59,0.42],[15.63,-67.85,0.32],[15.01,-69.05,0.5],[14.93,-68.1,0.42],[14.76,-67.17,0.32],[14.75,-69.04,0.5],[14.41,-68.1,0.42],[13.97,-67.2,0.32],[14.32,-69.32,0.5],[13.58,-68.7,0.42],[12.78,-68.16,0.32],[14.32,-69.92,0.5],[13.63,-69.9,0.42],[12.93,-69.94,0.32],[14,-70.5,0.5],[13.06,-71.09,0.42],[12.17,-71.77,0.32],[14.24,-70.69,0.5],[13.55,-71.45,0.42],[12.93,-72.28,0.32],[14.62,-71,0.5],[14.33,-72.03,0.42],[14.14,-73.09,0.32],[15.24,-71.01,0.5],[15.58,-71.99,0.42],[16.02,-72.93,0.32],[15.84,-70.8,0.5],[16.75,-71.53,0.42],[17.73,-72.16,0.32],[15.75,-70.28,0.5],[16.52,-70.5,0.42],[17.31,-70.64,0.32],[22.86,-77.13,0.21],[17.93,-73.73,0.29],[10.18,-54.86,0.51],[14.7,-78.55,0.43],[9.87,-67.52,0.38],[6.67,-66.71,0.35],[17.96,-66.81,0.39],[18.86,-77,0.56],[23.44,-71.47,0.29],[2.92,-64.03,0.28],[14.11,-75,0.21],[16.94,-62.65,0.31],[22.89,-64.44,0.27],[20.51,-74.11,0.3],[17.72,-57.68,0.48],[26.77,-72.77,0.28],[20.67,-70.67,0.43],[9.46,-72.51,0.23],[7.29,-73.94,0.24],[19.66,-80.54,0.44],[24.68,-78.99,0.34]];
