// Lo demás de piedra: los dos toros del puerto, puertas, atalayas, presas, postes y tumbas. Solo números. Metros.
import {talla} from './estatua.js';import {cl,lp,fb,ss} from './terreno.js';import {crudo} from './nosala-isla.js';
const H=Math.hypot,sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)},ha=(a,b)=>{const s=Math.sin(a*41.3+b*289.1)*43758.5453;return s-Math.floor(s)},fr=f=>{const v=Math.sin(f*17.3)*43.7;return v-Math.floor(v)};
const ca=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
const el=(p,c,r)=>(H((p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2])-1)*Math.min(...r);
const cj=(p,c,b,r)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-b[i]+r);return H(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r};
/** bloques: cada uno sale o entra un poco. t = largo, h = alto */
const bloq=(P,t,h,k)=>{const f=Math.floor(P[1]/h),b=Math.floor((P[0]*.8+P[2]*.6)/t+fr(f)),e=ha(b,f);return-(e-.5)*k+(e>.94?k*2:0)};
// ---------- el toro de un solo cuerno: el animal de los sellos del Indo. Mira a +z; 29 m hasta la punta del cuerno ----------
const KT=20;
export const toro=P=>{const p=[P[0]/KT,P[1]/KT,P[2]/KT],m=[Math.abs(p[0]),p[1],p[2]];
 let d=ca(p,[0,.74,-.46],[0,.76,.34],.235,.265);d=sm(d,el(p,[0,.60,-.05],[.225,.24,.42]),.08);d=sm(d,el(m,[.09,.72,-.50],[.17,.24,.20]),.06);d=sm(d,el(m,[.10,.70,.36],[.16,.26,.20]),.06); // tronco, ancas y hombros
 for(const[z,f]of[[.42,.02],[-.52,-.05]]){d=sm(d,ca(m,[.135,.60,z],[.135,.30,z+f],.120,.082),.05);d=sm(d,ca(m,[.135,.30,z+f],[.135,.05,z+f*.4],.074,.072),.03);d=sm(d,cj(m,[.135,.035,z+f*.4+.02],[.095,.045,.115],.02),.02)}
 d=sm(d,cj(p,[0,.28,-.05],[.050,.30,.115],.02),.04); // el pilar de la puerta: lo demás, entre las patas, es aire
 d=sm(d,el(p,[0,1.00,.20],[.15,.15,.24]),.09); // la cruz
 d=sm(d,ca(p,[0,.86,.36],[0,1.14,.60],.215,.150),.09);for(let i=0;i<4;i++){const t=.2+i*.2;d=sm(d,ca(m,[0,.80+t*.26,.52+t*.30],[.15,.90+t*.22,.42+t*.26],.024,.018),.02)} // cuello con sus pliegues
 {const e=1.36,q=[p[0]/e,1.12+(p[1]-1.12)/e,.60+(p[2]-.60)/e],qm=[Math.abs(q[0]),q[1],q[2]];let t=1e9;t=sm(t,el(q,[0,1.16,.68],[.118,.125,.150]),.05);t=sm(t,ca(q,[0,1.10,.76],[0,.93,.93],.095,.085),.05);t=sm(t,el(q,[0,.915,.955],[.098,.066,.062]),.03);t=sm(t,ca(qm,[.045,1.225,.78],[.112,1.20,.70],.022,.020),.02);t=sm(t,el(qm,[.108,1.150,.755],[.028,.034,.036]),.010);t=sm(t,ca(qm,[.10,1.20,.585],[.215,1.150,.500],.042,.020),.02);d=sm(d,t*e,.05)}{const u=cl((p[1]-.42)/.58),z=.52+.30*Math.sin(u*1.75)-.02;d=sm(d,Math.max(Math.abs(p[0])-.028,p[2]-z,.42-p[1],p[1]-1.02,.3-p[2])*.8,.05)}d=sm(d,el(p,[0,1.00,.22],[.12,.10,.20]),.07); // cabeza, ojo y oreja
 {let c=1e9;const Q=[[0,1.27,.76],[0,1.38,1.00],[0,1.50,1.05],[0,1.635,.93]];for(let i=0;i<3;i++)c=Math.min(c,ca(p,Q[i],Q[i+1],.066-.016*i,.050-.015*i));d=sm(d,c,.03)} // el cuerno
 {const c=Math.abs(p[1]-.70-(p[2]-.2)*.55),b=el(p,[0,.72,.26],[.285,.34,.34]);d=sm(d,Math.max(b,c-.022),.008)} // la manta cruzada de los sellos
 d=sm(d,ca(p,[0,.86,-.70],[0,.30,-.76],.026,.020),.02);d=sm(d,el(p,[0,.26,-.76],[.040,.08,.040]),.02);
 d=Math.min(d,cj(p,[0,-.06,-.05],[.30,.10,.80],.02)); // la basa
 {const M=[m[0]*KT,P[1],P[2]+1];d=Math.min(d,cj(M,[1.2,2.9,0],[1.5,3.0,2.5],.12)/KT);d=Math.max(d,-cj(M,[3.2,2.55,0],[2.6,1.75,1.15],.05)/KT)} // la puerta, entre las patas; la hay en los dos costados
 return d*KT+bloq(P,2.7,1.4,.20)+(fb(P[0]*.16+3,P[1]*.16+P[2]*.13,3)-.45)*1.3+(fb(P[0]*.8,P[1]*.8+P[2]*.7,2)-.375)*.30};
export const CAJA_TO=[-7.4,7.4,-3.4,33.6,-17,24.5];
export const cuernoRoto=P=>Math.max(toro(P),(P[1]-27.2)+(fb(P[0],P[2],2)-.4)*2,1.35-P[1]+(fb(P[0]*.5,P[2]*.5,2)-.4)*1.2); // al que cayó se le partió el cuerno
export const puntaCuerno=P=>Math.max(toro(P),(27.6-P[1])-(fb(P[0],P[2],2)-.4)*2),CAJA_PU=[-2,2,26.4,33.6,12,24];
/** la escalera que baja: pozo cuadrado de 29 m de boca y 28 de hondo, contado desde el suelo (y = 0). Dos pisos de escalones, doce metros de pared lisa (se cayeron) y dos pisos más abajo. Boca en el suelo; puerta a 13 m de hondo, en la cara +x */
export const pozo=P=>{const[x,y,z]=P,ax=Math.abs(x),az=Math.abs(z),m=Math.max(ax,az),u=ax>az?z:x,rot=(fb(x*.35+4,z*.35+y*.3,3)-.42)*1.6;
 const A=[14.4,12.85,11.3,11.3,11.3,6.9,5.3],Y=i=>-4*(i+1);let h=1e9;for(const i of[0,1,4,5,6])h=Math.min(h,Math.max(m-A[i],Y(i)-y)); // el hueco
 let d=Math.max(-h,m-16.6,y-.7-rot*.5,-31-y);
 for(const i of[0,1,5,6]){const w=((u/7.2+.5+(i%2)*.5)%1+1)%1,q=Math.ceil((1-Math.abs(w-.5)*2)*11)/11*4,s=Math.max(A[i]-.95-m,m-A[i]-.3,y-(Y(i)+q-.05),Y(i)-.3-y);d=Math.min(d,s*.8)}
 for(const i of[2,3,4]){const w=((u/7.2+.5+(i%2)*.5)%1+1)%1,q=Math.ceil((1-Math.abs(w-.5)*2)*11)/11*4,s=Math.max(11.3-.8-m,m-11.6,y-(Y(i)+q-.05),Y(i)+q-1.1-y,((i===2?.40:.52)-fb(u*.42+i*7+(ax>az?3:9)*Math.sign(ax>az?x:z),y*.3+i,3))*5);d=Math.min(d,s*.7)} // lo que queda de los escalones que se cayeron: muñones
 d=Math.max(d,-Math.max(Math.abs(y+11.7)-1.4,Math.abs(z-1.5)-1.0,7-x,x-15.5));d=Math.min(d,Math.max(Math.abs(y+13.25)-.22,Math.abs(z-1.5)-1.7,10.3-x,x-12)); d=Math.min(d,Math.max(Math.abs(y+9.1)-.32,Math.abs(z-1.5)-2.4,9.3-x,x-12)); // la puerta y su umbral; encima, un alero: descolgándose no se llega
 d=Math.max(d,-Math.max(Math.abs(y+22.4)-1.5,Math.abs(z+1)-1.3,x+5.5,-11-x)); // por aquí llega la cueva, a la repisa de abajo
 d=Math.max(d,-Math.max(Math.abs(y+27)-.95,Math.abs(z-2)-1.0,x+4.6,-6.1-x)); // la compuerta, en su ranura
 d=Math.min(d,Math.max(y+26.9+(fb(x*.5,z*.5,3)-.3)*4,m-5.4)); // escombro en el fondo
 return d*.75+bloq([P[0]*1.6,P[1]*1.6,P[2]*1.6],2.7,1.4,.10)+(y<-8&&y>-20?rot*.35:rot*.10)+(fb(x*.9,y*.9+z*.7,2)-.375)*.18};
export const CAJA_PO=[-17.4,17.4,-29.5,1.8,-17.4,17.4];
// ---------- piezas pequeñas ----------
/** jamba de una puerta: 3,2 m de lado, h de alto, se estrecha hacia arriba */
export const jamba=(h,s)=>P=>{const t=1.6-.045*P[1],a=.9*Math.sin(P[0]*1.1+s)+.7*Math.cos(P[2]*1.3+s*2)+(fb(P[0]*.6+s,P[2]*.6,2)-.4)*2;return Math.max(cj(P,[0,h/2-1,0],[t,h/2+1,t],.12),(P[1]-h+a)*.7)+bloq([P[0]*2,P[1]*2,P[2]*2],2.7,1.4,.20)+(fb(P[0]*.9+s,P[1]*.9+P[2]*.7,2)-.375)*.28};
/** atalaya redonda, hueca, rota en espiral */
export const atalaya=(h,s)=>P=>{const r=H(P[0],P[2]),R=3.3-.07*P[1],a=Math.atan2(P[2],P[0])+s,t=(a/6.283+10)%1;return Math.max(Math.abs(r-R+.55)-.55,-2-P[1],(P[1]-h*(.38+.62*t)+(fb(P[0]*.7+s,P[2]*.7,2)-.4)*2)*.6,-(H(P[0]-3.2,(P[1]-.6)*.8,P[2])-1.15))+bloq([a*6.4,P[1]*2,0],2.7,1.4,.18)+(fb(P[0]*.9+s,P[1]*.9+P[2]*.7,2)-.375)*.25};
/** presa de piedra en el cauce: escalones río abajo (+z) y una brecha en medio. La brecha se salta */
export const presa=(l,h)=>P=>{const f=cl(Math.floor((h-P[1])/1.35),0,9),g=.9+f*1.05;let d=Math.max(Math.abs(P[0])-l/2,P[1]-h+(fb(P[0]*.35,7,2)-.4)*1.1,-3-P[1],-.9-P[2],P[2]-g);d=Math.max(d,(1.05+Math.max(0,P[1]+.5)*.04+(fb(P[1]*.8,P[2]*.5,2)-.4)*1.0-Math.abs(P[0]-1))*.9);return d*.8+bloq([P[0]*2,P[1]*2,P[2]*2],2.7,1.4,.16)+(fb(P[0]*.9,P[1]*.9+P[2]*.7,2)-.375)*.34};
/** poste de la calzada, y losa de tumba */
export const poste=(h,s)=>P=>cj(P,[0,h/2-.4,0],[.30-.02*P[1],h/2+.4,.22],.07)+(fb(P[0]*2.3+s,P[1]*1.6+P[2]*2,2)-.375)*.16+Math.max(0,P[1]-h+.45+P[0]*.6*Math.sin(s*3))*.7;
export const tumba=s=>P=>Math.min(cj(P,[-.62,.25,0],[.13,.75,1.0],.05),cj(P,[.62,.25,0],[.13,.75,1.0],.05),cj(P,[0,.25,-.95],[.7,.75,.12],.05),cj([P[0]*.96+P[1]*.28,P[1]*.96-P[0]*.28,P[2]],[.12,1.12,.05],[1.0,.12,1.3],.06))+(fb(P[0]*1.7+s,P[1]*1.7+P[2]*1.5,2)-.375)*.16;
/** el antebrazo que le falta al Sentado: 9 m, con su pulsera, roto por los dos lados. Tumbado a lo largo de z */
export const brazo=P=>{const p=[P[0],P[1]-.5,P[2]];let d=ca(p,[0,0,-4.4],[.5,.1,4.2],1.72,1.18);d=Math.min(d,ca(p,[.40,.08,2.3],[.44,.09,3.0],1.62,1.60));d=Math.max(d,Math.abs(P[2])-4.6+(fb(P[0]*.6,P[1]*.6,2)-.4)*2.6);return d+bloq([P[2]*1.2,P[1]*1.4,P[0]],2.7,1.4,.16)+(fb(P[0]*.9,P[1]*.9+P[2]*.7,2)-.375)*.3};
/** bloque caído: k = medio lado */
export const bloque=(k,s)=>P=>cj([P[0]+P[1]*.25*Math.sin(s),P[1]-k*.2+P[0]*.22*Math.cos(s*2),P[2]],[0,0,0],[k*1.35,k*.75,k],k*.16)+(fb(P[0]*1.1/k+s,P[1]*1.1/k+P[2]/k,2)-.375)*k*.5;
/** pone una talla: giro g alrededor de la vertical (0: su +z mira a +z), vuelca = la tumba de lado sobre su izquierda; cae = cuánto baja por metro hacia +z; u = escala de los bloques; que 5 bloques, 6 lisa */
export function pone(S,t,{x,y,z,g=0,vuelca=0,cae=0,dy=0,u=1,que=5}){const o=S.P.length/3,c=Math.cos(g),n=Math.sin(g),cv=Math.cos(vuelca),sv=Math.sin(vuelca),R=(a,b,d)=>{const p=a*cv-b*sv,q=a*sv+b*cv;return[p*c+d*n,q,-p*n+d*c]};for(let i=0;i<t.P.length;i+=3){const p=R(t.P[i],t.P[i+1],t.P[i+2]),q=R(t.N[i],t.N[i+1],t.N[i+2]);S.P.push(x+p[0],y+dy+p[1]+cae*t.P[i+2],z+p[2]);S.N.push(...q);if(S.S)S.S.push(t.S?t.S[i/3]:1);S.U.push((t.P[i]*.8+t.P[i+2]*.6)*u,t.P[i+1]*u,que,t.A[i/3])}for(const v of t.I)S.I.push(v+o)}
/** sol que llega a una talla puesta con giro g y volcada v; S = hacia el sol */
export function sol(t,f,S,g,v){const l=H(...S),u=S.map(k=>k/l),c=Math.cos(g),n=Math.sin(g),cv=Math.cos(v),sv=Math.sin(v),a=[u[0]*c-u[2]*n,u[1],u[0]*n+u[2]*c],Q=[a[0]*cv+a[1]*sv,-a[0]*sv+a[1]*cv,a[2]],o=[];for(let i=0;i<t.P.length;i+=3){if(t.N[i]*Q[0]+t.N[i+1]*Q[1]+t.N[i+2]*Q[2]<=0){o.push(0);continue}let s=1,d=.5;for(let k=0;k<22&&d<40&&s>.02;k++){const e=f([0,1,2].map(j=>t.P[i+j]+t.N[i+j]*.25+Q[j]*d));s=Math.min(s,.5+e/(d*.05+.12));d+=Math.max(.4,e*.9)}o.push(cl(s,0,1))}return o}
export {talla};
