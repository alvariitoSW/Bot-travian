// NOSALA GRANDE: la loma y la cala de siempre, sin tocarlas, y al norte un llano de 700 m con una ciudad entera. Solo números: corre también en Node.
// Ejes de la loma: +x norte, −x sur, +z este (sale el sol, está la cala), −z oeste (se pone, está el árbol). Metros.
import {cl,ss,lp,fb} from './terreno.js';import * as L from './isla.js';import * as C from './cala.js';
const {hypot,sin,exp,min,max,abs,sqrt}=Math;
export const CALA=[95,262]; // dónde cae el cero de cala.js
const c=(x,z)=>[x-CALA[0],z-CALA[1]];
export const CAJA={x0:-72,x1:972,z0:-372,z1:396};
// ---------- sitios. k: id · n: nombre · r: radio que ocupa ----------
export const SITIOS=[
 {k:'cala',n:'La cala',x:97,z:246,r:22},{k:'cuenco',n:'El agua que gotea',x:CALA[0]+C.CUENCO[0],z:CALA[1]+C.CUENCO[1]+2.4,r:3},
 {k:'poza',n:'La poza de las lapas',x:CALA[0]+C.CHARCA.x+3,z:CALA[1]+C.CHARCA.z-5,r:4},{k:'cruce',n:'Los dos montones de piedra',x:66,z:150,r:4},
 {k:'corro',n:'El corro de piedras',x:L.HOGUERA[0],z:L.HOGUERA[1],r:5},{k:'arbol',n:'El árbol, y el que duerme',x:L.ARB[0]-4,z:L.ARB[1]+8,r:14},
 {k:'pozo',n:'El pozo de otro',x:138,z:98,r:6},{k:'vigia',n:'La peña alta',x:330,z:-26,r:12,pie:30},
 {k:'majada',n:'El redil',x:330,z:262,r:14},{k:'palmar',n:'El palmar',x:800,z:234,r:22},{k:'prado',n:'El prado de Janto',x:610,z:-190,r:40},
 {k:'playa',n:'La playa larga',x:918,z:96,r:20},{k:'remos',n:'Las siete tumbas',x:700,z:287,r:9},
 {k:'ciudad',n:'La ciudad sin nombre',x:566,z:130.5,r:12},{k:'torre',n:'La torre de barro',x:467,z:130.5,r:6},{k:'muelle',n:'El muelle seco',x:742,z:130.5,r:6}];
export const S=Object.fromEntries(SITIOS.map(s=>[s.k,s]));
// ---------- caminos: por ellos no hay hierba y tus pasos suenan a tierra ----------
const CV=C.CUR.map(([a,b])=>[a+CALA[0],b+CALA[1]]);
export const CAMINOS={sube:[...CV,[66,150]],loma:[[66,150],[54,122],[44,98],[34,72]],arbol:L.CUR.map(p=>[...p]),pozo:[[66,150],[92,136],[118,116],[138,98]],
 vigia:[[138,98],[176,72],[222,44],[268,16],[300,-6]],cauce:[[138,98],[176,122],[236,150],[300,176],[372,188]],redil:[[300,176],[316,214],[328,244]],nada:[[372,188],[402,168],[424,140],[430,131]],
 remos:[[340,264],[420,274],[540,276],[640,274],[690,287]],oeste:[[300,-6],[372,-60],[470,-130],[600,-186]],norte:[[600,-186],[720,-150],[830,-60],[912,80]],palmar:[[690,287],[750,268],[800,240]],agua:[[800,234],[850,190],[912,104]],calzada:[[438,129],[424,60],[417,37],[412.4,28.7],[404,14],[390,2],[374,-6]]};
const seg=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[e,f]=P[i+1],u=e-a,v=f-b,k=cl(((x-a)*u+(z-b)*v)/(u*u+v*v)),q=(x-a-u*k)**2+(z-b-v*k)**2;if(q<m)m=q}return sqrt(m)};
const EN=Object.values(CAMINOS).map(P=>({P,a:min(...P.map(p=>p[0]))-9,b:max(...P.map(p=>p[0]))+9,e:min(...P.map(p=>p[1]))-9,f:max(...P.map(p=>p[1]))+9}));
/** metros al camino más cercano; a más de 9 m, solo dice «lejos» */
export const camino=(x,z)=>{let m=99;for(const o of EN)if(x>o.a&&x<o.b&&z>o.e&&z<o.f)m=min(m,seg(x,z,o.P));return m};
/** el río: seco casi siempre; corre las noches de tormenta */
export const RIO=[[118,92],[150,108],[200,130],[270,164],[350,214],[440,280],[560,296],[680,290],[780,266],[860,214],[960,150]];
export const cauce=(x,z)=>seg(x,z,RIO)+(fb(x*.05,z*.05,3)-.45)*9;
// ---------- alturas ----------
const EL=(x,z,a,b,r,t,p)=>(1-(abs((x-a)/r)**p+abs((z-b)/t)**p)**(1/p))*min(r,t);
/** metros tierra adentro desde la orilla del llano: tres óvalos fundidos, con cabos y ensenadas */
export const largo=(x,z)=>{const a=EL(x,z,585,14,352,318,2.15),b=EL(x,z,262,70,170,205,2.2),c=EL(x,z,640,-190,190,165,2),k=34;let m=max(a,b);m+=max(0,k-abs(a-b))**2/(4*k);const n=max(m,c)+max(0,k-abs(m-c))**2/(4*k);return n+(fb(x*.0085+5,z*.0085+2,3)-.45)*92+(fb(x*.03+1,z*.03+6,3)-.45)*30};
const PENA=[330,-32];
const bajo=(x,z)=>{const d=largo(x,z);if(d<0)return max(-14,d*.09);let h=d<26?d*.075:1.95+4.5*ss(26,90,d)+4.5*ss(90,210,d)+(fb(x*.014+2,z*.014,4)-.46)*9*ss(24,90,d)+1.5*exp(-(((d-33)/7)**2))*fb(x*.06,z*.06,2)*2*ss(26,32,d);
 h+=15*exp(-(((x-520)/95)**2+((z+262)/50)**2))*ss(8,60,d)+8*exp(-(((x-800)/70)**2+((z+90)/80)**2))*ss(10,70,d)+7*exp(-(((x-420)/50)**2+((z-346)/40)**2))*ss(8,50,d); // lomas del oeste, del norte y del sureste
 h+=17*exp(-(((x-330)/62)**2+((z+30)/48)**2))+9*exp(-(((x-330)/70)**2+((z-262)/60)**2));
 const q=hypot((x-PENA[0])/1.15,z-PENA[1])+(fb(x*.07,z*.07,3)-.45)*9;return h+24*ss(21,13,q)+5*ss(9,5.5,q)};
export const crudo=(x,z)=>{let h;
 if(x<272){const[a,b]=c(x,z),w=ss(72,150,z);h=w<=0?L.isla(x,z):w>=1?C.isla(a,b):lp(L.isla(x,z),C.isla(a,b),w);
  if(z>72)h=min(h,L.perfil(x+33+10*sin(z*.029+.4)+L.roto(x,z),70)); // el acantilado del sur sigue hasta la cala
  if(z>200){const q=ss(76,92,abs(a));if(q>0)h=min(h,lp(90,L.perfil(300-z+(fb(x*.05,z*.05,3)-.45)*18,60),q*ss(200,226,z)))}
  const g=ss(60,160,z),t=ss(lp(118,176,g),lp(262,268,g),x);if(t>0){const b_=bajo(x,z);h=lp(h,b_,t)}}
 else h=bajo(x,z);
 if(z>144&&z<170&&x>54&&x<84){const e=abs(x-66-(z-150)*.3);if(e<8)h=lp(h,32.8-(z-150)*.285,ss(8,3,e)*ss(144,150,z)*ss(170,165,z))} // rampa: la garganta de la cala acababa en un escalón
 if(x>104&&x<172&&z<130)h+=5.5*exp(-(((x-137)/13)**2))*ss(-70,-40,z)*ss(125,60,z)*ss(-4,8,h-30); // el borde de la loma se levanta: desde el árbol tapa la ciudad y deja ver la peña
 if(x>108){const q=cauce(x,z);if(q<26){const e=ss(110,135,x)*ss(-6,6,h);h-=e*min(4.2,h*.35)*exp(-((max(0,q)/8)**2))}}
 for(const[k,r]of LL_){const s=S[k],q=hypot(x-s.x,z-s.z);if(q<r*1.7)h=lp(h,s.y??h,ss(r*1.7,r*.8,q))}
 const m=ALTO;if(x>m.x0-44&&x<m.x1+44&&z>m.z0-44&&z<m.z1+44){const q=hypot(max(m.x0-x,x-m.x1,0),max(m.z0-z,z-m.z1,0));if(q>0)h+=6*ss(27,0,q+(fb(x*.05+8,z*.05,3)-.45)*22*ss(0,9,q));else h+=6} // redondo y suelto, como una loma: que no delate la ciudad
 return h};
const LL_=[['pozo',9],['majada',17],['remos',11]];
// ---------- la ciudad sin nombre: 12 × 12 manzanas de 20 × 16 m. Cada manzana es una casa con patio. Solo se ve cuando has subido a la peña (VISTA.ciudad) ----------
export const VISTA={ciudad:false};
const X0=440,Z0=14,PX=23,PZ=19,AV=5; // AV: lo que se ensancha la avenida, que va de sur a norte entre la fila 5 y la 6
export const CIUDAD={x0:X0-2,x1:X0+12*PX-1,z0:Z0-2,z1:Z0+12*PZ+AV-1,avenida:Z0+6*PZ+AV/2-1.5};
export const ALTO={x0:X0,x1:X0+2*PX-3,z0:Z0+4*PZ,z1:Z0+8*PZ+AV-3}; // la parte alta: un terraplén de 6 m con la torre
export const TORRE={x:X0+24,z:Z0+7*PZ+4,r:5,alto:12},MUELLE={x:746,z0:62,z1:204};
const hs=(i,j)=>{const s=sin(i*41.3+j*289.1)*43758.5453;return s-Math.floor(s)};
/** qué hay en la manzana (i,j): alto, plaza, huerta, vacia o casa */
export const manzana=(i,j)=>i<0||j<0||i>11||j>11?null:i<2&&j>3&&j<8?'alto':(i===5||i===6)&&(j===5||j===6)?'plaza':j>9&&i>1&&i<11?'huerta':hs(i,j)<.09?'vacia':'casa';
export const barrio=(i,j)=>i>7?'puerto':j>7?'alfareros':i<4?'alto':'mercado';
const zj=j=>Z0+j*PZ+(j>5?AV:0);
export const CASAS=[];for(let i=0;i<12;i++)for(let j=0;j<12;j++)if(manzana(i,j)==='casa')CASAS.push({i,j,x0:X0+i*PX,x1:X0+i*PX+20,z0:zj(j),z1:zj(j)+16,barrio:barrio(i,j)});
export const POZOS=[[X0+6*PX-1.5,Z0+6*PZ+1],[X0+3*PX-1.5,zj(8)-1.5],[X0+9*PX-1.5,zj(3)-1.5],[X0+8*PX-1.5,zj(9)-1.5]];
export const TAPIADA=CASAS.filter(c=>c.barrio==='puerto').pop();
/** en qué manzana cae el punto, y dónde dentro de ella */
export const donde=(x,z)=>{if(x<CIUDAD.x0||x>CIUDAD.x1||z<CIUDAD.z0||z>CIUDAD.z1)return null;const i=Math.floor((x-X0)/PX),q=z-Z0,j=q<6*PZ?Math.floor(q/PZ):q<6*PZ+AV?-9:Math.floor((q-AV)/PZ),u=x-X0-i*PX,v=j<0?-1:z-zj(j);return{i,j,u,v,m:j<0?'avenida':u>20||v>16||u<0||v<0||i<0||i>11||j>11?'calle':manzana(i,j)}};
/** distancia al muro más cercano de su casa; 99 si no hay */
export const muro=(x,z)=>{if(x>MUELLE.x-3&&x<MUELLE.x+3&&z>MUELLE.z0&&z<MUELLE.z1)return abs(x-MUELLE.x);const d=donde(x,z);if(!d||d.m!=='casa')return 99;const{u,v}=d;return min(u,20-u,v,16-v,v>6?1e3:abs(u-10),abs(v-6),v>6?abs(u-6):1e3)};
/** lo que asoma del suelo, en metros. 0 si aún no la has visto */
export const ruina=(x,z,si=VISTA.ciudad)=>{if(!si)return 0;const t=max(abs(x-TORRE.x),abs(z-TORRE.z));if(t<TORRE.r)return t<TORRE.r-1.2?.4:TORRE.alto*(.66+.34*ss(-2,3,TORRE.z-z+(fb(x*.5,z*.5,2)-.5)*5));
 if(x>MUELLE.x-2)return muro(x,z)<1?1.8:0;const a=ALTO,q=max(a.x0-x,x-a.x1,a.z0-z,z-a.z1);if(q>-1.4&&q<0)return max(0,3.6*(fb(x*.2+9,z*.2,3)-.28));const w=muro(x,z);if(w>=.5)return 0;const d=donde(x,z);if(d.i===TAPIADA.i&&d.j===TAPIADA.j)return 2.3;/* puertas */if(d.v>15&&d.u>2.6&&d.u<4.4||d.v>5&&d.v<7&&(d.u>7.6&&d.u<9||d.u>15&&d.u<16.4)||d.u>5&&d.u<7&&d.v>2.4&&d.v<4)return 0;return max(0,4.6*(fb(x*.17+3,z*.17,3)-.37))};
for(const k of['pozo','majada','remos'])S[k].y=crudo(S[k].x,S[k].z);
for(const s of SITIOS)s.y??=crudo(s.x,s.z);
// ---------- algo que mirar cada poco: cosas pequeñas al lado del camino, para que ningún paseo sea largo y vacío ----------
export const HALLAZGOS=[[88,136,'huellas de cabra que bajan al río'],[172,116,'una fila de piedras que no acaba'],[180,66,'un lazo roto con pelo'],[226,40,'una palmera sola, torcida'],[238,146,'una poza en el río seco, con ranas'],[284,8,'cáscaras de huevo muy grandes'],[318,210,'el paso de las cabras, con lana en las espinas'],[364,184,'un vado con una huella de mano enorme'],[372,-64,'una costilla de ballena clavada de pie'],[426,136,'el camino que se acaba en nada'],[400,274,'una raya de conchas en la hierba'],[470,-130,'una losa con cazoletas y cera reciente'],[480,322,'peces que se arriman a mirarte'],[536,-160,'hierba aplastada: aquí durmió un caballo'],[466,280,'una red vieja puesta a secar en dos palos'],[504,280,'una quilla quemada, con clavos de madera'],[610,280,'un montón de conchas abiertas por gente'],[646,280,'huellas de tortuga que suben y no bajan'],[560,284,'un ancla de piedra con su agujero'],[624,326,'un cesto de pesca hundido'],[412,20,'un bebedero de roca'],[676,-168,'una calavera de caballo, con flores secas'],[732,-140,'un horno de alfarero caído'],[756,268,'cangrejos que corren todos a la vez'],[780,-104,'un mojón con una mano pintada'],[836,-52,'una barca boca abajo'],[846,206,'garzas que se levantan'],[878,22,'el esqueleto de una ballena'],[884,150,'redes viejas'],[600,60,'un patio con un juguete de barro'],[660,190,'una pila de lavar'],[520,200,'cuentas de concha a medio hacer'],[500,60,'un desagüe por el que cabes'],[284,172,'tres piedras en equilibrio'],[334,186,'un cuenco enterrado hasta el borde'],[792,122,'la quilla de un barco en mitad del prado'],[846,120,'una red convertida en nido'],[580,-46,'una madriguera de liebres'],[592,-104,'huellas de cascos sin herradura'],[372,20,'una muela de moler partida'],[408,70,'un muro bajo que no va a ninguna parte'],[424,-98,'lagartos en una piedra caliente'],[580,-172,'un corro de flores'],[338,-20,'marcas de cuerda en la roca'],[742,276,'postes de un muelle más nuevo, podrido'],[60,136,'un palo con un trapo'],[40,84,'un hueso de cabra con sal'],[22,40,'una piedra con siete rayas']].map(([x,z,n])=>({x,z,n}));
export const cuesta=(x,z,e=1)=>hypot(crudo(x+e,z)-crudo(x-e,z),crudo(x,z+e)-crudo(x,z-e))/(2*e);
// ---------- pasto alto: −1 nada, 0 bajo, 1 a la altura del pecho ----------
export const PASTO=[[40,112,13,20],[84,152,13,11],[104,112,16,12],[126,80,11,13],[164,96,15,11],[150,128,14,11],[200,84,18,14],[206,152,17,12],[250,44,20,14],[262,140,16,14],[286,204,14,16],[292,28,13,12],[350,206,16,18],[388,196,16,14],[414,172,16,18],[356,256,20,12],[500,276,16,12],[404,262,18,12],[462,264,20,13],[530,268,18,12],[600,266,18,12],[654,268,18,12],[726,250,18,12],[766,240,16,11],[560,-30,20,16],[622,-74,18,20],[566,-120,20,16],[640,-150,22,14],[700,-122,20,16],[770,-122,20,16],[806,-62,16,18],[866,-16,16,18],[880,60,14,16],[840,130,18,16],[850,176,14,14],[784,150,18,14],[806,90,18,14],[800,212,16,12],[366,-86,16,14],[414,-74,16,14],[440,-128,16,14],[500,-126,18,14],[548,-206,18,14]];
export const pasto=(x,z)=>{const y=crudo(x,z);if(y<2.4)return-1;const q=camino(x,z);if(q<1.1)return-1;const g0=-.2+.35*fb(x*.05,z*.05,3)+(x>190?ss(196,262,x+(fb(x*.05+3,z*.05,3)-.45)*60)*1.3*ss(.50,.56,fb(x*.017+20,z*.017+3,3)+(fb(x*.12,z*.12,2)-.4)*.06):0);let g=z<72&&x<128?lp(L.mata(x,z),g0,max(ss(40,68,z+(fb(x*.07,z*.07,3)-.45)*30),ss(84,118,x+(fb(x*.07+4,z*.07,3)-.45)*30))):g0;for(const[a,b,r,s]of PASTO){if(abs(x-a)>r*1.5||abs(z-b)>s*1.5)continue;const d=hypot((x-a)/r,(z-b)/s)+(fb(x*.13,z*.13,3)-.45)*.5;g=max(g,lp(1,-.2,ss(.75,1.1,d)))}for(const s of SITIOS)if(s.k!=='prado'&&hypot(x-s.x,z-s.z)<s.r*.8)g=min(g,-.1);
 const d=donde(x,z);if(d){if(VISTA.ciudad){const w=muro(x,z);g=w<.9?-.6:d.m==='calle'?.75:d.m==='avenida'?-.3:d.m==='huerta'?.2:-.05}}
 if(cuesta(x,z)>.8)return-1;return min(g,lp(-1,1,ss(1.1,2.4,q)))};
// ---------- qué pisas. Para el sonido de los pasos ----------
export const pisa=(x,z)=>{const y=crudo(x,z);if(y<.02)return'agua';if(cuesta(x,z)>.75)return'roca';if(y<.75)return'mojada';if(y<2.4||z>200+(fb(x*.08,z*.08,2)-.4)*22&&x<175&&y<4.4)return'arena';if(camino(x,z)<1.1)return'tierra';if(x>130&&cauce(x,z)<3)return'piedras';return pasto(x,z)>.35?'hierba_alta':'hierba'};
/** metros por camino entre dos sitios, y por dónde */
export const ruta=(a,b)=>{let p=a==='vigia'?[300,-6]:[S[a].x,S[a].z];const P=[p];let m=0;for(let t=0;t<2500;t++){const v=viento(p[0],p[1],b);if(!v[0]&&!v[1])break;p=[p[0]+v[0]*1.5,p[1]+v[1]*1.5];m+=1.5;P.push(p)}P.push([S[b].x,S[b].z]);return{m:m+hypot(p[0]-S[b].x,p[1]-S[b].z),P}};
// ---------- el viento que guía: sale de ti. Se pide en (x,z), donde estás, y dice hacia dónde soplar para ir a «a» ----------
// mapa de pasos: para cada sitio, cuánto falta desde cada casilla de 3 m, sin subir paredes ni meterse en el mar; el camino pesa menos que el campo
const Q=4,NX=Math.ceil((CAJA.x1-CAJA.x0)/Q),NZ=Math.ceil((CAJA.z1-CAJA.z0)/Q);let AL=null,CO=null,FI=null;const NF=NZ*2+1;const campos={};
const campo_=a=>{if(campos[a])return campos[a];if(!AL){AL=new Float32Array(NX*NZ);FI=new Float32Array((NX*2+1)*NF);for(let i=0;i<=NX*2;i++)for(let j=0;j<NF;j++)FI[i*NF+j]=crudo(CAJA.x0+i*Q/2,CAJA.z0+j*Q/2);CO=new Float32Array(NX*NZ);for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const x=CAJA.x0+i*Q,z=CAJA.z0+j*Q;AL[i*NZ+j]=FI[i*2*NF+j*2];CO[i*NZ+j]=camino(x,z)<3?.62:1}}
 const D=new Float32Array(NX*NZ).fill(1e9),PA=D.pa=new Int32Array(NX*NZ).fill(-1),s=S[a],B=[];const mete=(v,d)=>{(B[d*4|0]??=[]).push(v)};for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)if(hypot(CAJA.x0+i*Q-s.x,CAJA.z0+j*Q-s.z)<(s.pie||max(5,s.r*.6))){D[i*NZ+j]=0;mete(i*NZ+j,0)}
 for(let b=0;b<B.length;b++)for(const u of B[b]||[]){if((D[u]*4|0)<b)continue;const i=u/NZ|0,j=u%NZ;for(let A=-1;A<2;A++)for(let E=-1;E<2;E++){const I=i+A,J=j+E;if(!A&&!E||I<0||J<0||I>=NX||J>=NZ)continue;const v=I*NZ+J,l=Q*hypot(A,E),me=FI[(i+I)*NF+j+J],q=max(abs(me-AL[u]),abs(AL[v]-me))/l*2;if(AL[v]<-.2||me<-.3||q>.72)continue;const d=D[u]+l*CO[v]*(1+q*1.5);if(d<D[v]-1e-4){D[v]=d;PA[v]=u;mete(v,d)}}}return campos[a]=D};
/** el viento en (x,z) si vas a «a»: dirección, o [0,0] si ya has llegado o no hay por dónde */
export const viento=(x,z,a)=>{const s=S[a];if(hypot(x-s.x,z-s.z)<(s.pie||max(5,s.r)))return[0,0];const D=campo_(a);const libre=(I,J)=>{const u=CAJA.x0+I*Q,v=CAJA.z0+J*Q,l=hypot(u-x,v-z),n=Math.max(1,Math.round(l));let h=crudo(x,z);for(let q=1;q<=n;q++){const y=crudo(lp(x,u,q/n),lp(z,v,q/n));if(y<-.3||abs(y-h)/(l/n)>.85)return false;h=y}return true};let i=Math.round((x-CAJA.x0)/Q),j=Math.round((z-CAJA.z0)/Q);if(!(D[i*NZ+j]<1e9)){let m=1e9,k=null;for(let A=-3;A<4;A++)for(let E=-3;E<4;E++){const v=(i+A)*NZ+j+E,q=hypot(A,E)*8+(D[v]??1e9);if(D[v]<1e9&&q<m&&libre(i+A,j+E)){m=q;k=[i+A,j+E]}}if(!k)return[0,0];[i,j]=k}else{const p0=D.pa[i*NZ+j];if(p0>=0&&!libre(p0/NZ|0,p0%NZ)){let m=D[p0]+2,k=null;for(let A=-2;A<3;A++)for(let E=-2;E<3;E++){const v=(i+A)*NZ+j+E;if(D[v]<m&&hypot(CAJA.x0+(i+A)*Q-x,CAJA.z0+(j+E)*Q-z)>1&&libre(i+A,j+E)){m=D[v];k=[i+A,j+E]}}if(k)[i,j]=k}for(let n=0;n<4;n++){const u=D.pa[i*NZ+j];if(u<0||n&&!libre(u/NZ|0,u%NZ))break;[i,j]=[u/NZ|0,u%NZ]}}
 const u=CAJA.x0+i*Q-x,v=CAJA.z0+j*Q-z,l=hypot(u,v);return l<.5?[0,0]:[u/l,v/l]};
// ---------- relleno: lo que hay entre zona y zona. r = desde cuántos metros se nota; oido = se oye, no hace falta verlo ----------
/** entra: cómo se entra · con: con cuál se comunica por dentro */
export const CUEVAS=[
 {k:'inundada',paso:[[44,316],[62,240],[120,215],[176,240],[200,309.5]],x:44,z:316,r:45,entra:'buceando',con:'marea',n:'La cueva inundada'},
 {k:'marea',x:200,z:309.5,r:45,entra:'con la marea baja',con:'inundada',n:'La cueva de la marea'},
 {k:'grieta',x:324,z:-8,r:40,entra:'de lado, por una raja',con:null,n:'La raja de la peña'},
 {k:'panal',x:80,z:-110,r:50,entra:'bajando con cuerda',con:null,n:'La cueva del panal'},
 {k:'murcielagos',x:520,z:-246,r:60,entra:'andando, agachado',con:null,n:'La cueva que sopla'},
 {k:'cisterna',x:470,z:96,r:30,entra:'por el brocal, con cuerda',con:'muelle',n:'La cisterna'}];
/** siete de piedra, sentadas, a tamaño de persona: todas miran a la ciudad; la octava mira al mar. mira = radianes: 0 norte (+x), π/2 este (+z) */
export const ESTATUAS=[[150,-36,'entera, con las manos en las rodillas'],[212,290,'con nidos en el regazo'],[316,96,'hundida hasta el pecho'],[388,-206,'sin cabeza: la cabeza está al pie, y también mira'],[484,-32,'partida por un rayo'],[716,8,'con ofrendas de alguien, frescas'],[800,-214,'tumbada; aun así, vuelta hacia allí'],[930,-40,'de espaldas a todas: mira al mar']].map(([x,z,n],i)=>({x,z,n,r:i===2?35:70,mira:i===7?Math.PI/2*0:Math.atan2(S.ciudad.z-z,S.ciudad.x-x)}));
/** cada animal dice algo; dice = lo que aprende el jugador */
export const FAUNA=[[716,-338,'gaviotas en círculo','debajo hay algo que trajo el mar',120,1],[250,-132,'gaviotas en círculo','debajo hay algo que trajo el mar',120,1],[600,-296,'gaviotas en círculo','debajo hay algo que trajo el mar',120,1],[-28,206,'cabras monteses en la pared','por donde bajan ellas, se baja',70,0],[214,-62,'codornices que saltan a tus pies','alguien viene andando por ahí',35,1],[276,92,'alondras que cantan','si callan, él está cerca',60,1],[340,-140,'una víbora al sol','la piedra caliente tiene dueño',14,0],[676,-72,'gacelas','te huelen si el viento va hacia ellas',80,0],[640,-262,'gacelas','te huelen si el viento va hacia ellas',80,0],[720,-236,'abejas','síguelas y hay miel',30,1],[874,-140,'rastros de tortuga','esta noche suben a poner',30,0],[572,52,'alondras que levantan en hileras rectas','anidan en el suelo, y el suelo tiene líneas',45,1],[668,166,'un remolino de polvo que no se mueve del sitio','debajo hay un pozo tapado',85,0],[664,128,'una hilera de flores demasiado recta','alguien la puso, o algo debajo',28,0],[728,128,'cangrejos de tierra y conchas en mitad de la hierba','el mar llegaba hasta aquí',28,0],[576,-6,'un topo que saca trozos de cuenco pintado','aquí vivió gente',26,0],[470,56,'una piedra con agujero de poste','aquí hubo una puerta',26,0],[498,112,'hormigas que sacan cuentas de concha','aquí vivió gente',26,0],[430,30,'liebres','corren siempre a la misma boca',40,0],[448,-226,'golondrinas que salen del suelo','debajo hay hueco',60,1],[934,-14,'cangrejos con una sandalia','no eres el primero',20,0],[800,60,'garzas quietas','ahí hay agua dulce',70,0],[118,34,'tordos en los espinos','si se levantan, algo ha pasado por debajo',45,1],[176,70,'cabras sueltas del rebaño','de día no están solas',55,0],[84,164,'un pájaro que imita voces','repite lo último que dijiste',40,1],[396,150,'ranas','si callan, hay alguien en el cauce',45,1],[178,214,'un halcón parado en el aire','abajo hay caza',90,1],[790,-290,'charranes que se tiran al agua','ahí hay banco de peces',90,1],[640,6,'perdices','salen corriendo hacia el agua',45,0],[736,204,'burros salvajes','no se dejan, pero abren caminos',70,0],[362,-40,'una cabra con cencerro ajeno','suena a él, y no es él',45,1],[-40,292,'cormoranes secándose','debajo hay peces',50,1]].map(([x,z,n,dice,r,oido])=>({x,z,n,dice,r,oido}));
/** sitios que se dejan vacíos a propósito: aquí no se añade nada */
export const VACIOS=[{x:40,z:-40,r:62,n:'el pasto del que duerme: solo el viento y su respiración'},{x:650,z:-180,r:65,n:'el prado: para galopar'},{x:905,z:60,r:70,n:'la playa larga: huellas y mar'}];
