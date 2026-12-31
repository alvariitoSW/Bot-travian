// El Sentado: un coloso de 28 m, sin cabeza, en la cara de la peña que mira a la ciudad. Es la misma figura de las ocho estatuas, a otra talla.
// La cabeza cayó y está junto al camino. Solo números: corre en Node. Local: +z hacia donde mira, +x a su izquierda, y = 0 el pie. Metros.
import {cuerpo,testa,mano,talla} from './estatua.js';import {cl,lp,fb,ss} from './terreno.js';import {crudo} from './nosala-isla.js';
const H=Math.hypot,ha=(a,b)=>{const s=Math.sin(a*41.3+b*289.1)*43758.5453;return s-Math.floor(s)};
const fr=f=>{const v=Math.sin(f*17.3)*43.7;return v-Math.floor(v)}; // el mismo corrimiento que pinta piedra.js
export const K=30,MIRA=Math.atan2(130.5+32,566-330);
/** dónde está de pie: x z y, y hacia dónde mira (0 norte, π/2 este) */
export const SENTADO={x:330+Math.cos(MIRA)*19.5,z:-32+Math.sin(MIRA)*19.5,y:17.6,mira:MIRA,alto:31};
export const CABEZA={x:214,z:58,mira:Math.atan2(98-58,138-214)-.30,vuelca:.42,hunde:3.9,k:30};
const G=()=>Math.PI/2-MIRA;
export const aMundo=(p,s=SENTADO)=>{const g=Math.PI/2-s.mira,c=Math.cos(g),n=Math.sin(g);return[s.x+p[0]*c+p[2]*n,s.y+p[1],s.z-p[0]*n+p[2]*c]};
export const gira=(p,s=SENTADO)=>{const g=Math.PI/2-s.mira,c=Math.cos(g),n=Math.sin(g);return[p[0]*c+p[2]*n,p[1],-p[0]*n+p[2]*c]};
export const HIL=1.4; // alto de cada hilada de bloques
const fu=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)},bo=(p,c,r)=>(H((p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2])-1)*Math.min(...r),tu=(p,a,b,r,s)=>{const d=b.map((v,i)=>v-a[i]),q=p.map((v,i)=>v-a[i]),h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
/** distancia a la piedra, en metros */
export const piedra=P=>{const p=[P[0]/K,P[1]/K,P[2]/K];let d=cuerpo(p,{cabeza:false})*K;
 // de lejos tiene que leerse como un hombre sentado: hombros, rodillas y pantorrillas, exagerados; y surcos hondos donde se juntan las partes
 {const m=[Math.abs(p[0]),p[1],p[2]];d=fu(d,bo(m,[.300,.925,-.125],[.118,.112,.118])*K,1.0);d=fu(d,bo(m,[.480,.335,.190],[.150,.120,.140])*K,1.1);
  d=Math.max(d,-(tu(m,[.075,.415,.075],[.33,.415,.10],.034,.030)*K));/* el pliegue de la cadera */d=Math.max(d,-(tu(m,[.60,.203,.10],[-.01,.186,.50],.016,.016)*K));/* entre las piernas y el asiento */d=Math.max(d,-(tu(m,[.232,.86,-.03],[.262,.60,-.045],.030,.036)*K))/* entre el brazo y el costado */}
 if(p[1]>.33&&p[1]<.56&&p[2]>.10)d=Math.min(d,mano(p)*K-.16);
 // el cuello, partido a la altura de los hombros
 const cor=(p[1]-1.034-.046*Math.exp(-((p[0]/.085)**2+((p[2]+.115)/.085)**2))+.10*p[0]+.03*Math.sin(p[0]*40+p[2]*21))*K;d=Math.max(d,cor);
 // el antebrazo derecho se cayó: queda la mano en la rodilla y el muñón del codo
 {const q=[p[0]+.402,p[1]-.575,p[2]-.03],r=(H(q[0]/.115,q[1]/.078,q[2]/.115)-1)*.08*K+(fb(P[0]*.5,P[1]*.5+P[2]*.4,2)-.375)*1.6;d=Math.max(d,-r)}
 // bloques: cada uno sale o entra un poco, y el tiempo se ha llevado algunos
 const f=Math.floor(P[1]/HIL),u=(P[0]*.8+P[2]*.6)/2.7+fr(f),b=Math.floor(u),e=ha(b,f);d-=(e-.5)*.22;if(e>.95)d+=.5;
 d+=(fb(P[0]*.16+3,P[1]*.16+P[2]*.13,3)-.45)*.75+(fb(P[0]*.8,P[1]*.8+P[2]*.7,2)-.375)*.30;
 // la repisa de descanso del camino corto: 1,1 m de largo, medio metro de fondo; a 7,6 m del regazo. De ahí hacia arriba no hay otra
 const r=[Math.abs(P[0]+1.6)-.55,Math.abs(P[1]-19.55)-.45,Math.abs(P[2]-.5)-.98];d=Math.max(d,-Math.max(Math.abs(P[0]+1.6)-.5,Math.abs(P[1]-21.05)-1.05,.8-P[2]));return Math.min(d,Math.max(...r))};
export const CAJA_S=[-19.5,19.5,-2.4,32.6,-12,15.8];
/** paso: 1.1 desde el pozo · 0.6 a media distancia · 0.35 a sus pies. fuera: quita lo que queda dentro de la peña */
export const sentado=(paso,fuera=true)=>{const t=talla(piedra,CAJA_S,paso);if(!fuera)return t;return limpia(t,p=>{const w=aMundo(p);return crudo(w[0],w[2])-w[1]>1.2})};
const limpia=(t,dentro)=>{const n=t.P.length/3,M=new Int32Array(n).fill(-1),P=[],N=[],A=[],I=[],D=new Uint8Array(n);for(let i=0;i<n;i++)D[i]=dentro([t.P[i*3],t.P[i*3+1],t.P[i*3+2]])?1:0;const v=i=>{if(M[i]<0){M[i]=P.length/3;for(let q=0;q<3;q++){P.push(t.P[i*3+q]);N.push(t.N[i*3+q])}A.push(t.A[i])}return M[i]};for(let i=0;i<t.I.length;i+=3){const[a,b,c]=[t.I[i],t.I[i+1],t.I[i+2]];if(D[a]&&D[b]&&D[c])continue;I.push(v(a),v(b),v(c))}return{P,N,A,I}};
const KC=CABEZA.k,CC=[0,1.20,-.09];
/** la cabeza: hueca, con un ojo vacío que es ventana y la nuca rota, que es la puerta */
export const cara=P=>{const p=[P[0]/KC+CC[0],P[1]/KC+CC[1],P[2]/KC+CC[2]];let d=testa(p)*KC;d=Math.max(d,-(H(p[0]-.041,p[1]-1.265,(p[2]-.03)*.5)-.0185)*KC); // el ojo que falta
 const dn=(H(p[0]/.075,(p[1]-1.235)/.085,(p[2]+.095)/.095)-1)*.08*KC;d=Math.max(d,-dn);d=Math.max(d,-(H(p[0]+.02,p[1]-1.18,(p[2]+.22)*.7)-.062)*KC+(fb(P[0]*.6,P[1]*.6,2)-.4)*1.2);
 d=Math.max(d,(1.085+.12*p[0]-p[1])*KC);
 // un golpe se llevó media ceja y parte de la barba
 d=Math.max(d,-(H(P[0]+3.8,P[1]-4.9,P[2]-2.8)-1.1)+(fb(P[0]*.9,P[1]*.9,2)-.4)*1.4);d=Math.max(d,-(H(P[0]-2.6,P[1]+3.8,P[2]-3)-1.3)+(fb(P[0]*.9,P[1]*.9+4,2)-.4)*1.6);
 return d+(fb(P[0]*.2+3,P[1]*.2+P[2]*.17,3)-.45)*.9+(fb(P[0]*1.1,P[1]*1.1+P[2],2)-.375)*.16};
export const CAJA_C=[-5.1,5.1,-4,8.9,-8.2,6.9];
export const cabeza=paso=>talla(cara,CAJA_C,paso);
export const cabezaMundo=p=>{const c=Math.cos(CABEZA.vuelca),s=Math.sin(CABEZA.vuelca),a=p[0]*c-p[1]*s,b=p[0]*s+p[1]*c,k=.30,b2=b*Math.cos(k)+p[2]*Math.sin(k),z2=-b*Math.sin(k)+p[2]*Math.cos(k);return[a,b2,z2]}; // tumbada un poco y con la cara algo hacia arriba
/** pone una talla en el saco G. que: 5 = coloso */
export function pon(S,t,sitio,gi=p=>p,que=5){const o=S.P.length/3,y=sitio.y??crudo(sitio.x,sitio.z)-(sitio.hunde||0)+3.3;for(let i=0;i<t.P.length;i+=3){const p=gi([t.P[i],t.P[i+1],t.P[i+2]]),n=gi([t.N[i],t.N[i+1],t.N[i+2]]),w=aMundo(p,{...sitio,y}),m=gira(n,sitio);S.P.push(...w);S.N.push(...m);if(S.S)S.S.push(t.S?t.S[i/3]:1);S.U.push(t.P[i]*.8+t.P[i+2]*.6,t.P[i+1],que,t.A[i/3])}for(const v of t.I)S.I.push(v+o)}

/** alto de lo esculpido en (x, z), para la sombra que echa en el suelo; −99 si no hay */
let AL=null;const alza_=()=>{AL={};for(const[t,s,gi]of[[sentado(.9,false),SENTADO,p=>p],[cabeza(.5),CABEZA,cabezaMundo]]){const y=s.y??crudo(s.x,s.z)-s.hunde+3.3;for(let i=0;i<t.P.length;i+=3){const w=aMundo(gi([t.P[i],t.P[i+1],t.P[i+2]]),{...s,y});for(let a=0;a<2;a++)for(let b=0;b<2;b++){const k=(Math.floor(w[0])+a)+','+(Math.floor(w[2])+b);AL[k]=Math.max(AL[k]??-99,w[1])}}}};
export const alza=(x,z)=>{if(H(x-SENTADO.x,z-SENTADO.z)>26&&H(x-CABEZA.x,z-CABEZA.z)>11)return -99;if(!AL)alza_();return AL[Math.round(x)+','+Math.round(z)]??-99};
/** cuánto sol llega a cada punto: 1 entero, 0 sombra. Tiene en cuenta la piedra y el monte */
export function sol(t,f,s,gi,S){const g=Math.PI/2-s.mira,c=Math.cos(g),n=Math.sin(g),y0=s.y??crudo(s.x,s.z)-s.hunde+3.3,l=H(...S),u=S.map(v=>v/l),L=[u[0]*c-u[2]*n,u[1],u[0]*n+u[2]*c],B=[gi([1,0,0]),gi([0,1,0]),gi([0,0,1])],Q=B.map(b=>b[0]*L[0]+b[1]*L[1]+b[2]*L[2]),o=[];
 for(let i=0;i<t.P.length;i+=3){if(t.N[i]*Q[0]+t.N[i+1]*Q[1]+t.N[i+2]*Q[2]<=0){o.push(0);continue}let v=1,d=.5;for(let k=0;k<26&&d<60&&v>.02;k++){const p=[0,1,2].map(j=>t.P[i+j]+t.N[i+j]*.25+Q[j]*d),e=f(p);v=Math.min(v,.5+e/(d*.05+.12));if(d<22&&k%2===0){const w=aMundo(gi(p),{...s,y:y0});v=Math.min(v,.5+(w[1]-crudo(w[0],w[2]))/(d*.06+.3))}d+=Math.max(.35,e*.85)}o.push(cl(v,0,1))}return o}
