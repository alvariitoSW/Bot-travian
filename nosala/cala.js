// La cala: la playa donde despiertas. Media luna de arena entre dos paredes, mirando al este (el mar queda hacia +z, el sol sale por +x+z). Solo números: corre también en Node.
import {cl,ss,lp,fb} from './terreno.js';import {cerro} from './isla.js';
const {hypot,sin,cos,exp,min,max,abs,sqrt,floor,log}=Math,smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)};
export const QX=-110,QZ=-150,QL=220,QN=512,RES=QL/QN;
export const ARB=[-26,-108],HITOS=[[-5.4,-29]];
// ---------- la orilla en reposo y las olas. Las mismas cuentas van en el dibujo (costa.js, OLAS): si se toca una, se toca la otra ----------
export const PEN=.075,TO=6.8;const ZS=x=>.0058*x*x+1.6*sin(x*.07+.5),dZ=x=>.0116*x+.112*cos(x*.07+.5);
/** metros mar adentro desde la orilla en reposo (negativo: arena) */
export const mar=(x,z)=>(z-ZS(x))/sqrt(1+dZ(x)**2);
/** el punto que está a u metros de la orilla, tierra adentro */
export const playa=(x,u)=>{const d=dZ(x),l=sqrt(1+d*d);return[x+d/l*u,ZS(x)-u/l]};
const fase=(x,t)=>t/TO+.17*sin(x*.047+1)+.06*sin(x*.121+2),sube=(K,x)=>.21+.065*sin(K*2.4)+.04*sin(K*5.1+x*.06)+.03*sin(x*.31+K*1.7)+.020*sin(x*1.35+K*4)+.010*sin(x*3.1+K*2),baja=q=>max(0,1-((q-.34)/(q<.34?.34:.60))**2);
/** a qué altura está la lámina de agua que sube y baja por la arena */
export const lamina=(x,t)=>{const f=fase(x,t),K=floor(f);return sube(K,x)*baja(f-K)};
/** altura del agua en un punto, con sus olas */
export const agua=(x,z,t)=>{const s=mar(x,z),f=fase(x,t)+1.05*log(1+max(s,0)/6),K=floor(f+.5),d=f-K,E=ss(-.5,5,s)*(.10+.30*exp(-(((s-11)/9)**2)))*ss(38,26,s)*(.75+.25*sin(K*2.4));return lamina(x,t)*ss(10,-1,s)+E*exp(-((d/(d<0?.055:.17))**2))};
/** metros hasta el agua en este instante (negativo, dentro) */
export const orilla=(x,z,t)=>-mar(x,z)-lamina(x,t)/PEN;
// ---------- el camino: de la arena a la garganta, y por ella al árbol ----------
export const CAM=[[-2,-20],[-6.5,-29],[-10.5,-38],[-12,-47],[-14.5,-57],[-18,-68],[-21,-80],[-24,-93],[-26,-104]];
export const CUR=(()=>{const o=[];for(let i=0;i<CAM.length-1;i++){const a=CAM[max(0,i-1)],b=CAM[i],c=CAM[i+1],d=CAM[min(CAM.length-1,i+2)];for(let k=0;k<8;k++){const t=k/8,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(CAM.at(-1));return o})();
const eje=(x,z)=>{let m=1e9;for(let i=0;i<CUR.length-1;i++){const[a,b]=CUR[i],[c,d]=CUR[i+1],ux=c-a,uz=d-b,k=cl(((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz)),q=(x-a-ux*k)**2+(z-b-uz*k)**2;if(q<m)m=q}return sqrt(m)};
/** metros hasta el camino; en la arena se deshace */
export const camino=(x,z)=>eje(x,z)+3*ss(-30,-23,z);
const SUE=[[-20,2],[-34,3.5],[-46,7.2],[-57,11.6],[-70,17.2],[-84,23],[-96,28],[-110,31]],suelo=z=>{for(let i=1;i<SUE.length;i++)if(z>SUE[i][0])return lp(SUE[i-1][1],SUE[i][1],cl((z-SUE[i-1][0])/(SUE[i][0]-SUE[i-1][0])));return 31};
/** media anchura del suelo de la garganta */
export const boca=(x,z)=>2.5+7*ss(-42,-27,z)+(fb(x*.16+z*.05,z*.16,3)-.44)*3;
// ---------- las paredes: metros dentro de la roca (negativo, cala) ----------
export const pared=(x,z)=>smin((hypot(x/53,(z-20)/60)-1)*50,(x>0?47:41)-z,9)+(fb(x*.030+11,z*.030+5,4)-.47)*20+(fb(x*.11+2,z*.11,3)-.44)*7;
const meseta=(x,z)=>15.5+min(14,.2*abs(x+12))+10*exp(-((x-ARB[0])**2+(z-ARB[1])**2)/1500)+4*ss(-40,-90,z)+(fb(x*.05+1,z*.05,3)-.45)*4,alza=d=>d<-1.2?.10*ss(-5.5,-1.2,d)**1.6:d<3?lp(.10,.93,((d+1.2)/4.2)**.9):lp(.93,1,1-exp(-(d-3)/6));
// ---------- la poza de marea, en su mesa de roca, y el cuenco de agua dulce al pie de la pared ----------
export const CHARCA={x:-31,z:4.2,r:2.8,y:.60,hondo:.48};
const mesa=(x,z)=>hypot((x-CHARCA.x)/7.4,(z-CHARCA.z)/5.4)+(fb(x*.35+4,z*.35+1,3)-.45)*.75;
const arena=(x,z)=>{const u=-mar(x,z);if(u<0){const s=-u;return s<16?-PEN*s:s<40?lp(-1.2,-3.6,(s-16)/24):s<80?lp(-3.6,-8,(s-40)/40):-8-min(6,(s-80)*.1)}
 const c=eje(x,z),du=ss(19,28,u)*lp(1,.25,ss(5,1.5,c));return PEN*min(u,16)+.02*max(0,u-16)+2.3*ss(19,40,u)+du*max(0,fb(x*.070+3,z*.105+8,3)-.36)*6+ss(12,20,u)*(fb(x*.3,z*.3,2)-.37)*.35};
export const CUENCO=(()=>{let z=-24;const x=6.5;while(pared(x,z)<-3.5&&z>-60)z-=.1;return[x,z]})();
const gar=(x,z,b)=>{const w=eje(x,z)-boca(x,z);return max(b*ss(-46,-32,z),suelo(z)+max(0,w)*2.3+max(0,w+1.6)*.22+45*ss(-31,-21,z))};
const lla=(x,z)=>{const d=pared(x,z),b=arena(x,z);let h=lp(b,meseta(x,z),alza(d));if(z<-20)h=min(h,gar(x,z,b));
 if(abs(x-CHARCA.x)<12&&abs(z-CHARCA.z)<9){const q=mesa(x,z);if(q<1.12){const e=fb(x*.42+3,z*.42,3),l=.62+.30*ss(.40,.44,e)+.24*ss(.52,.56,e)+(fb(x*1.3,z*1.3,2)-.37)*.16;h=lp(h,max(h,l),ss(1.08,.90,q));const p=hypot(x-CHARCA.x,(z-CHARCA.z)*1.15)/CHARCA.r+(fb(x*.7+8,z*.7,2)-.37)*.5;h=lp(h,min(h,.10+.12*fb(x*1.1,z*1.1,2)),ss(1.02,.72,p))}}return h};
// al pie de la pared se allana un sitio para el cuenco
const yC=lla(CUENCO[0],CUENCO[1]+1.1);export const isla=(x,z)=>{const h=lla(x,z),q=hypot(x-CUENCO[0],z-CUENCO[1]);return q<2.6?lp(h,min(h,yC),ss(2.6,1.7,q)):h};
export const CE_=[[125,720,120,62,46],[-400,1000,230,90,84],[250,980,150,80,60]].map(cerro);
// pilares sueltos en la boca: x, z, radio, alto, forma. Aquí solo levantan el fondo, para que el mar haga espuma a su pie (los dibuja costa.js)
export const PILARES=[[37,62,5.2,17,1],[29.5,69,2.7,8.5,7],[-46,66,4.2,13,4],[43.5,74,2.2,5,9]];
export const crudo=(x,z)=>{let h=isla(x,z);for(const[a,b,R]of PILARES){const q=hypot(x-a,z-b)/R;if(q<2.4)h=max(h,lp(-.15,-5,(q-.9)/1.5))}for(const c of CE_)if(abs(x-c.a)<c.w+90&&abs(z-c.b)<c.f+90)h=max(h,c.h(x,z));return h};
/** la malla gruesa se hunde bajo la mesa de la poza y bajo las paredes de la garganta, que llevan las suyas, más finas */
export const MURO=[-33.5,-77];const muro=(x,z)=>{if(z>MURO[0]||z<MURO[1]||eje(x,z)>12)return 0;const b=arena(x,z);return 1.9*ss(-.55,.15,eje(x,z)-boca(x,z))*ss(.1,1.3,lp(b,meseta(x,z),alza(pared(x,z)))-gar(x,z,b))*ss(MURO[0],MURO[0]-2.5,z)*ss(MURO[1],MURO[1]+3,z)};
export const hunde=(x,z)=>z<-33?muro(x,z):abs(x-CHARCA.x)<12&&abs(z-CHARCA.z)<9?.9*ss(1.02,.86,mesa(x,z)):0;
/** tierra adentro desde la orilla: el sonido y la cámara lo usan como en la loma */
export const borde=(x,z)=>-mar(x,z);
// ---------- hierba: de −1 (nada) a 1 (hasta el pecho); −2 es roca ----------
export const mata=(x,z)=>{const d=pared(x,z),u=-mar(x,z),c=eje(x,z),w=c-boca(x,z);if(abs(x-CHARCA.x)<9&&abs(z-CHARCA.z)<8&&mesa(x,z)<1)return-2;if(hypot(x-CUENCO[0],z-CUENCO[1])<2.5+(fb(x*1.1,z*1.1,2)-.37)*1.2)return-1;
 if(z<-28&&w<2){const g=ss(.36,.50,fb(x*.33+3,z*.33+1,2));return w>.15||w<-1.05||c<1.1||g<.15?-1:.12+.62*g}
 if(d>1.6){const ra=hypot(x-ARB[0],z-ARB[1]);if(z<-28&&w<9)return-1;if(ra<3.6||c<1)return-1;return min(ss(.34,.50,fb(x*.05+9,z*.05+2,3)+.06)*ss(1.6,5,d)*ss(1.2,3.5,c),ra<13?.02:1)}if(d>-1.6||u<18)return-1;
 const g=ss(.36,.47,fb(x*.085+9,z*.115+2,3)+.10*ss(22,34,u)-.03)*ss(18,23,u)*ss(1.5,3.6,c);return g<.05?-1:.30+.70*g};
// ---------- rocas: caídas al pie de las paredes, alrededor de la poza y en la rompiente ----------
const rocas=(az,alt)=>{const o=[],r=(a,b)=>a+(b-a)*az(),pon=(x,z,R,k=.22,ap)=>o.push([x,alt(x,z)-R*k,z,R,ap]);
 for(let i=0,n=0;i<900&&n<17;i++){const x=r(-50,50),z=r(-44,26),d=pared(x,z);if(d>-1.1||d<-4.2||eje(x,z)<5||o.some(q=>hypot(q[0]-x,q[2]-z)<5.5)||hypot(x-CUENCO[0],z-CUENCO[1])<4||hypot(x-CHARCA.x,z-CHARCA.z)<9)continue;const R=r(.6,1.7);pon(x,z,R);for(let k=0;k<3;k++){const a=r(0,6.28),q=R*r(1.1,1.9),X=x+cos(a)*q,Z=z+sin(a)*q,R2=R*r(.18,.5);if(alt(X,Z)<alt(x,z)+.7)pon(X,Z,R2)}n++}
 for(let i=0;i<13;i++){const a=i/13*6.283+r(-.15,.15),k=r(.92,1.08),x=CHARCA.x+cos(a)*6.4*k,z=CHARCA.z+sin(a)*4.6*k;if(sin(a)<-.45&&cos(a)>-.2)continue;pon(x,z,sin(a)>.2?r(.7,1.35):r(.35,.7),.3)}
 for(const[x,z,R]of[[37,14,1.7],[40.5,17,2.6],[34.5,19,1.2],[43,12,1.5],[31.5,22,.8],[38,24,1.9],[-41,17,2.2],[-37,20,1.3],[-43,12,1.4]])pon(x,z,R*r(.9,1.1),.15);
 for(const[x,z]of HITOS){let y=alt(x,z)-.06;for(const R of[.52,.38,.27,.17]){o.push([x+r(-.05,.05),y+R*.42,z+r(-.05,.05),R,1]);y+=R*.98}for(let i=0;i<5;i++){const a=i*1.26,R=r(.16,.3);o.push([x+cos(a)*.75,alt(x,z)+R*.2,z+sin(a)*.75,R,1])}}return o};
// ---------- sitios ----------
// planos que hacen cuadro, para la cámara detrás del soldado: sitio [x,z,g], y [yaw,pit,dist] en apaisado (h) y de pie (v)
export const VISTAS={despierta:{s:[-14.93,-2.72,.95],h:[.95,.05,4.2],v:[1.16,.04,4.6]},proa:{s:[9,-9,.55],h:[.70,.0,4.6],v:[.62,-.05,4.4]},arbol:{s:[-3,-9,3.35],h:[3.35,-.10,4.4],v:[3.30,-.12,4.4]},rampa:{s:[-10.6,-37,.18],h:[.26,.14,4.6],v:[.14,.14,4.6]}};
const lle=(x,u,g)=>{const p=playa(x,u);return[+p[0].toFixed(2),+p[1].toFixed(2),g]};
export const LLEGADAS=[lle(-14,4.4,.95),lle(-24,4.5,1.05),lle(3,4,.98),lle(30,4.2,-1.05),lle(-7,8.5,.8),lle(8,8.5,.25),lle(24,5,-.9)],SALIDA=[-14.5,-57],BOTADURA=[...playa(-3,2),0],POSTE=[-7.2,-15.5,-.35];
// la proa: dónde se rompió, hacia dónde apunta, cuánto cae y cuánto se levanta
export const PROA={x:16,z:-4.6,g:-.24,cae:-.48,alza:.135,y:-.50};
const puestos=[[-3,6],[-17,6.5],[-25,10],[5,6.5],[9.5,12],[22,8],[27,7],[33,9],[1,13],[-13,15],[-22,17],[12,18],[23,14],[-5,9.5],[7.5,3.2],[-29,14]].map(([x,u],i)=>lle(x,u,(i*2.4)%6.28));
const dentro=(x,z)=>pared(x,z)<-1.5||z<-28&&eje(x,z)<boca(x,z)-.35;
export const CALA={astro:{manana:[.47,.357,.86],alba:[.47,.058,.86],ocaso:[-.47,.172,-.86],noche:[.30,.33,.92]},ARB,HITOS,CUR,camino,borde,isla,CE_,crudo,mata,rocas,HOGUERA:[-4,-12],QX,QZ,QL,QN,RES,lejos:[-750,-350,1500],marZ:1200,claro:[0,-10,48,80],lim:{x:60,z:60},humo:[125,720],aves:['-30.,34.','30.,60.','-10.,-40.'],
 anillos:p=>[-4,-16,p?1:.8,p?192:264,p?124:146,R=>.8+max(0,R-54)*(p?.075:.06)],
 casa:(x,z)=>{const d=pared(x,z);return d>-34&&d<13&&z>-80&&z<30||eje(x,z)<13&&z<-60},
 hunde,mesa,boca,MURO,tope:.5,linea:playa,fuera:(x,z)=>mar(x,z)>7.2||z<SALIDA[1]-3||!dentro(x,z),mar,orilla,agua,lamina,charca:CHARCA,cuenco:CUENCO,llegadas:LLEGADAS,salida:SALIDA,botadura:BOTADURA,poste:POSTE,proa:PROA,restos:puestos,vistas:VISTAS,pared,eje};
