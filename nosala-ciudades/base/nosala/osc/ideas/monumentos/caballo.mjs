// EL CABALLO del carro: griego, de cuello en arco y crin cortada a cepillo. Mira a −x; casco en y=0; alto a la oreja 3,55. roto: 1 sin cabeza ni medio cuello
import {H as hy,abs,sin,cos,max,min,PI,atan2,cl,lp,ss,ru,une,quita,elip,cubo,tubo,curva} from './lib.mjs';
const CU=curva([[-.62,2.18],[-.98,2.62],[-1.22,3.02],[-1.42,3.27]],6),CR=curva([[-.18,2.52],[-.50,2.95],[-.86,3.30],[-1.20,3.47],[-1.44,3.46]],6); // eje del cuello · filo de la crin
const cerca=(x,y,L)=>{let m=9,l=0;for(let i=0;i<L.length-1;i++){const[a,b]=L[i],ex=L[i+1][0]-a,ey=L[i+1][1]-b,t=cl(((x-a)*ex+(y-b)*ey)/(ex*ex+ey*ey)),d=hy(x-a-ex*t,y-b-ey*t);if(d<m){m=d;l=(i+t)/(L.length-1)}}return[m,l]};
const pata=(q,P,R)=>{let e=9;for(let i=0;i<P.length-1;i++)e=une(e,tubo(q,P[i],P[i+1],R[i],R[i+1]),i?.045:.10);const[x,y,z]=P.at(-1);/* el casco */const c=max(hy(q[0]-x+.05,(q[2]-z))-.125-.05*cl((y+.02-q[1])/.2),q[1]-y-.03,y-.20-q[1]);return min(e,c)};
export const caballo=(roto=0,alza=1)=>p=>{const[x,y,z]=p,a=abs(z),q=[x,y,a];
 let d=une(elip(p,[-.42,2.03,0],[.62,.60,.43]),elip(p,[.86,2.12,0],[.66,.60,.47]),.35);d=une(d,elip(p,[.22,1.98,0],[1.0,.53,.45]),.22);
 d=une(d,elip(q,[-.60,1.98,.20],[.36,.52,.27]),.10);d=une(d,elip(q,[1.02,2.0,.24],[.44,.54,.27]),.10);   // espaldas y ancas
 d=une(d,elip(q,[-.98,2.0,.13],[.20,.34,.20]),.12);                                                           // el pecho, partido en dos
 const iz=z>0;
 // manos: una apoyada, otra levantada; patas firmes
 d=une(d,!iz||!alza?pata(q,[[-.66,1.75,.27],[-.70,1.12,.27],[-.68,.98,.27],[-.70,.34,.27],[-.80,.20,.27]],[.23,.125,.125,.078,.10]):pata(q,[[-.72,1.78,.27],[-1.18,1.38,.27],[-1.24,1.30,.27],[-1.02,.78,.27],[-.96,.66,.27]],[.23,.125,.13,.08,.10]),.09);
 d=une(d,pata(q,[[1.08,1.80,.29],[1.02,1.32,.29],[1.36,.98,.29],[1.30,.36,.29],[1.20,.20,.29]],[.30,.19,.125,.082,.10]),.09);
 // cuello en arco
 {const[m,l]=cerca(x,y,CU),r=lp(.52,.25,ss(0,1,l)),k=hy(m,z*lp(1.55,1.45,l))-r;let c=k;const[,s]=cerca(x,y,CR);
  if(!roto){// crin a cepillo: una hoja de 9 cm a lo largo del filo, cortada en mechones
   const[n]=cerca(x,y,CR);c=min(c,max(n-.17-.018*sin(s*62),abs(z)-.060-.012*sin(s*62+1)));
   // cabeza: cráneo, quijada redonda, hocico que se afina, frente recta
   let h=tubo(p,[-1.40,3.20,0],[-2.02,2.52,0],.225,.150);h=une(h,elip(q,[-1.50,2.93,.07],[.30,.33,.175]),.06);h=une(h,cubo([(x+1.72)*.74+(y-2.98)*.68,-(x+1.72)*.68+(y-2.98)*.74,z],[0,0,0],[.40,.085,.10],.05),.06);
   h=une(h,elip(p,[-2.02,2.50,0],[.155,.165,.14]),.05);h=max(h,-(tubo(q,[-2.16,2.40,.0],[-1.93,2.44,.16],.014,.014)));h=max(h,-(elip(q,[-2.10,2.58,.115],[.035,.045,.05])));  // boca y ollares
   h=une(h,elip(q,[-1.63,3.09,.165],[.085,.060,.050]),.03);h=max(h,-(max(abs(hy((x+1.66)*.8+(y-3.085)*.6,((y-3.085)*.8-(x+1.66)*.6)*1.7)-.075)-.014,.12-a)));   // el ojo, con su párpado
   h=max(h,-tubo(q,[-1.60,2.86,.235],[-1.90,2.60,.17],.018,.012));                                                              // el hueso de la quijada
   c=une(c,h,.09);
   {const u=y-3.38,e=max(hy((x+1.40+.18*u)*1.0,(a-.150-.12*u)*1.5)-.098*(1-cl(u/.44)**1.6*.9),-u-.08,u-.44);c=une(c,e,.03)}            // orejas, en punta y hacia delante
   c=une(c,elip(p,[-1.55,3.40,0],[.13,.10,.075]),.05)}                                                                        // el mechón de la frente
  else c=max(c,(-(x+.85)*.78+(y-2.62)*.62)-.16*ru(x*3,y*3,z*3)-.05);                                                         // roto en rampa, a medio cuello
  d=une(d,c,.13)}
 // cola: sale alta, cae pegada al corvejón
 {const K=[[1.45,2.42,0],[1.66,2.30,0],[1.70,1.75,.02],[1.60,1.25,.03]];let c=9;for(let i=0;i<3;i++)c=une(c,tubo(p,K[i],K[i+1],[.10,.13,.14][i],[.13,.14,.06][i]),.06);d=une(d,c+.014*sin((z*.9+x*.6)*46),.05)}
 // el petral y la cincha: la única talla
 {const r=abs(x-.02+.12*(y-2))-.055;d=max(d,-1e9);d=min(d,max(d-.028,r));const b=abs(y-2.18-.30*(x+.7))-.05;d=min(d,max(d-.028,b,x+.02))}
 return max(d,-y)+.006*ru(x*7,y*7,z*7)};
if(process.argv[1].endsWith('caballo.mjs')){const L=await import('./lib.mjs'),fs=await import('node:fs');const O=L.obra();L.mete(O.m('a'),L.talla(caballo(),[-2.35,2.0,-.05,3.8,-.8,.8],.05,7000,6),{f:L.pon(0,0,-1.3)});L.mete(O.m('a'),L.talla(caballo(1,0),[-2.35,2.0,-.05,3.8,-.8,.8],.05,5000,6),{f:L.pon(0,0,1.3)});const m=O.S.a,n=m.P.length/3;fs.writeFileSync(process.argv[2],Buffer.concat([new Uint32Array([n,n]),new Float32Array(m.P),new Float32Array(m.N),new Float32Array(n).fill(1),new Float32Array(n*5),new Uint32Array(n).map((_,i)=>i)].map(a=>Buffer.from(a.buffer))))}
