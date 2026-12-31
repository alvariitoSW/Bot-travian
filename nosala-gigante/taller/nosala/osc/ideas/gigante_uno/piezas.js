// EL PUEBLO A HOMBROS · barro. Gigante local: mira a −x, +z es su lado izquierdo (el que ve la playa), y=0 la planta del pie. Metros.
import {H,cl,lp,ss,fb,une,quita,corta,elip,caja,tubo,almendra,HOJA} from '../../comun.js';
import {SUBE,LEAN,MANO,enMir,BRAZO,SUBIDA,KA} from './sitio.js';
import {rostro,cab,TI,mech,borde,barba,curva} from '../../puerta.js';
const {abs,max,min,sin,cos,atan2,PI,sqrt,floor}=Math;
const tri=v=>abs(((v%1)+1)%1-.5)*2; // 0..1..0
const plie=v=>{const t=tri(v);return ss(.05,.55,t)}; // valle estrecho, lomo ancho
// ── EL CUERPO ──
const tuboE=(p,a,b,r,s,kz)=>tubo([p[0],p[1],p[2]*kz],[a[0],a[1],a[2]*kz],[b[0],b[1],b[2]*kz],r,s);
// PIERNAS que caminan: la de delante aguanta, la de atrás se dobla y despega el talón. Con su tobillera
const QL=20/28;
const piernas=(x,Y,z)=>{const y=Y*QL,p=[x,y,z];let g=tubo(p,[0,20,3],[-7.4,12,3.7],3.25,1.95);g=une(g,tubo(p,[-7.4,11.8,3.7],[-7.0,2.6,3.7],1.8,1.05),.6);g=une(g,elip(p,[-5.9,8.7,3.7],[1.75,3.0,1.8]),.8);g=une(g,elip(p,[-8.5,12.2,3.7],[1.45,1.35,1.5]),.35);
 g=une(g,elip(p,[-9.0,.95,3.8],[4.2,1.3,1.95]),.8);g=une(g,elip(p,[-5.7,1.1,3.7],[1.7,1.4,1.45]),.6);
 if(x<-10.5)for(let i=0;i<5;i++)g=une(g,elip(p,[-12.9+.38*abs(i-1.2)**1.2,.62,2.25+i*.78],[1.15-.08*i,.62,.46-.03*i]),.12);
 let h=tubo(p,[2.4,20,-3],[4.8,11.2,-3.7],3.25,1.95);h=une(h,tubo(p,[4.8,11,-3.7],[11.4,4.4,-3.7],1.8,1.05),.6);h=une(h,elip(p,[9.0,8.5,-3.7],[2.3,2.5,1.8]),.8);h=une(h,elip(p,[3.7,11.6,-3.7],[1.4,1.4,1.5]),.35);
 h=une(h,tubo(p,[11.9,4.0,-3.7],[9.2,.9,-3.8],1.35,1.35),.6);h=une(h,elip(p,[7.9,.7,-3.8],[2.6,.8,1.8]),.5);
 g=une(g,max(tubo(p,[-7.2,7,3.7],[-7.0,2.6,3.7],1.75),abs(y-4.4)-.34),.08);h=une(h,max(tubo(p,[8,7.8,-3.7],[11.4,4.4,-3.7],1.8),abs((x-9.6)*.707-(y-6.2)*.707)-.36),.08);return min(g,h)};
const cuerpoV=v=>{const k=LEAN[v],S0=[-.4-k*11.2,32.2,7.6],HA=MANO,E0=S0.map((q,i)=>(q+HA[i])/2+[1.2,.8,2.2][i]),W0=[HA[0]+2.7,HA[1]+1.0,HA[2]];
return p=>{const x0=p[0],z=p[2],Y=p[1],a=abs(z);let d=99;
 if(Y<30)d=piernas(x0,Y,z)*.95;
 const y=Y-SUBE,x=y>21?x0+k*(y-21):x0;p=[x,y,z];if(y<6)return d-.07*(fb(x*.35+3,Y*.5+z*.35,3)-.5)*3;
 // tronco: cintura estrecha, pecho alto y plano
 let t=tuboE(p,[2,21,0],[-.4,30.5,0],4.0,5.3,.8);t=une(t,tubo(p,[-.6,32.3,-6.6],[-.6,32.3,6.6],2.9),1.4);t=une(t,tubo(p,[-1.6,32.6,0],[-6.8,38.4,0],3.2,2.4),1.6);
 t=une(t,caja([x+.32*(y-30),y,a],[-4.0,29.9,2.9],[1.6,2.5,2.9],1.4),.5);
 const larga=v===0&&z>0,rota=v===2&&z<0;
 if(!larga){const m=[x,y,a];let b=tubo(m,[-.4,32.2,7.6],[6.0,26.6,10.8],2.45,1.5);b=une(b,elip(m,[.6,31.6,8.6],[2.8,2.6,2.2]),.7);if(rota)b=max(b,(x-3.1-.9*(fb(y*.6+3,z*.6,2)-.5)*4)*.75);t=une(t,b,.7)}
 // el manto: tapa el hombro izquierdo y cae en arcos; el lado derecho, liso
 if(z>-3.4){const r=H(x+4.5,(y-36)*1.02,(z-3)*.35),w=ss(-3.2,-2.0,z+(y-27)*.3)*ss(34.6,33.2,y+.25*x)*ss(5.6,4.6,x-.35*(y-28))*ss(3,4.4,r);const T_=(((r/1.55+.08*sin(y*.4+z*.25))%1)+1)%1;t-=w*(.12+.46*T_*ss(1,.86,T_)*ss(3.4,6,r))}
 d=une(d,t,.8);
 // faldón corto: el paso lo abre
 if(y>11&&y<25){const u=cl((23-y)/8),cx=lp(1.6,.2,u),ra=lp(4.8,9.6,u**.9),rb=lp(4.6,6.8,u),q=H((x-cx)/ra,z/rb),g=atan2(z/rb,(x-cx)/ra),w=ss(0,.3,u);
  let f=(q-1)*lp(4.7,7.4,u)*.86+w*1.05*(1-plie(g*24/(2*PI)+.3*sin(u*3)))-.4*w;
  f=max(f,(15.2+1.2*sin(g+.9)+.8*tri(g*24/(PI*2))-y)*.8,y-23.5);f=max(f,-max((q-.84)*7,y-18.5));d=min(d,une(d,f,.4));
  d=min(d,max(abs(q-1.02)*4.8-.6,abs(y-22.6+.12*x)-.75)*.9);
  d=min(d,caja(p,[-3.2-.45*(22-y),19.4,4.2+.12*(22-y)],[.45,3.4,1.1],.2))}
 // la capa que arrastra el viento, con su rizo
 if(x>1&&y<35){const K=[[4,33],[7.2,27],[9.4,22],[11.6,18],[13.9,15.4]];let m=99,s=0;for(let i=1;i<K.length;i++){const A=K[i-1],B=K[i],ex=B[0]-A[0],ey=B[1]-A[1],h=cl(((x-A[0])*ex+(y-A[1])*ey)/(ex*ex+ey*ey)),q=H(x-A[0]-ex*h,y-A[1]-ey*h);if(q<m){m=q;s=(i-1+h)/4}}
  const an=lp(5.4,7.4,s),on=.7*sin(z*.55+s*4)*s,f=max(abs(m+on*.5)-.95+.75*(1-plie(z*.5+.35*sin(s*5))),a-an+.6*sin(s*9))*.8;d=une(d,f,.5);
  {const u=x-14.2,v=y-16.5,R=H(u,v),th=(atan2(v,-u)/(2*PI)+1.02)%1,e=tri(R/.7-th+.25);d=min(d,max(R-1.3,a-7.7+.6*ss(.35,.1,e))*.9)}}
 // antebrazos: la mano sujeta la tierra, y los dedos asoman por el borde
 if(y>22&&!larga&&!rota){const m=[x,y,a];let b=tubo(m,[6.0,26.6,10.8],[10.6,34.6,11.4],1.65,1.1);b=une(b,elip(m,[7.4,28.9,11.1],[1.8,2.5,1.65]),.5);b=une(b,elip(m,[5.8,26.2,10.8],[1.4,1.4,1.5]),.4);
  for(const h of[.60,.70,.80])b=une(b,max(tubo(m,[6.0,26.6,10.8],[10.6,34.6,11.4],2.0,1.5),abs((x-6)*.5+(y-26.6)*.866-9.2*h)-.27),.06);
  b=une(b,elip(m,[11.1,36,11.5],[2.5,1.8,.95]),.6);for(let i=0;i<4;i++){const X=9.1+i*1.32,l=[.2,.8,.6,-.1][i],X2=X+.12*(i-1.5);b=une(b,tubo(m,[X,36.6,11.8],[X2,39.6+l,12.0],.66,.58),.12);b=une(b,tubo(m,[X2,39.6+l,12.0],[X2+.06*(i-1.5),41.3+l,11.75],.57,.53),.03);b=une(b,tubo(m,[X2+.06*(i-1.5),41.3+l,11.75],[X2+.1*(i-1.5),42.9+l,11.0],.54,.44),.03)}
  b=une(b,tubo(m,[8.4,36,11.5],[6.6,38.6,11.6],.66,.48),.2);d=une(d,b,.5)}
 // el brazo que ya toca tierra
 if(larga&&x0<4){const m=[x0,y,z];let b=tubo(m,S0,E0,2.5,1.65);b=une(b,elip(m,[S0[0]-.6,S0[1]-.3,S0[2]+.7],[3.0,2.7,2.4]),.7);b=une(b,tubo(m,E0,W0,1.7,1.1),.5);b=une(b,elip(m,E0.map((q,i)=>q+(W0[i]-q)*.28),[2.9,1.75,1.75]),.6);
  const L=H(...W0.map((q,i)=>q-E0[i])),n=W0.map((q,i)=>(q-E0[i])/L),h=(x0-E0[0])*n[0]+(y-E0[1])*n[1]+(z-E0[2])*n[2];for(const c of[.66,.76,.86])b=une(b,max(tubo(m,E0,W0,2.1,1.5),abs(h-L*c)-.27),.06);
  b=une(b,elip(m,HA,[2.5,.9,2.1]),.5);for(let i=0;i<4;i++){const q=i-1.5,l=[-.5,.5,.3,-.7][i];b=une(b,tubo(m,[HA[0]-1.6,HA[1]+.1,HA[2]+q*1.08],[HA[0]-4.4-l,HA[1]+.5,HA[2]+q*1.3],.68,.56),.12);b=une(b,tubo(m,[HA[0]-4.4-l,HA[1]+.5,HA[2]+q*1.3],[HA[0]-6.9-l,HA[1]-.35,HA[2]+q*1.45],.56,.42),.08)}
  b=une(b,tubo(m,[HA[0]-.2,HA[1],HA[2]-1.7],[HA[0]-2.6,HA[1]-.2,HA[2]-3.7],.66,.46),.25);d=une(d,b,.7)}
 return d}};
export const CU=[0,1,2].map(cuerpoV);export const cuerpo=CU[1];
// ── LA CABEZA ── la de la Puerta, con otro ojo: almendra de 3:1 que atraviesa, párpado grueso, cuenca poco honda, ceja de canto y pómulo. Unidades de la Puerta (se pone a ×3)
const EXO=-.40,eje=(x,y,z)=>y-5.15-z*TI+(x-EXO)*.05;
export const cabeza=p=>{const[x,y,z]=p,a=abs(z);let d=y>1.5&&y<6.95?rostro(x,y,z,-TI):9;
 if(y>4.2&&y<6.15){const c=cab(x,a,y),X=x-EXO,Y=y-5.15+X*.05,Yo=eje(x,y,z),q=H((X-.04)/1.02,(Y+.02)/.50),oc=c+.105*ss(1.05,.45,q);
  d=min(d,max(c+.14,q-1)); // tapa el hueco viejo
  {const m=ss(1.08,.86,q)*ss(.20,.36,a);d=d+(oc-d)*m}
  d=une(d,elip([x,y,a],[-.44,4.66,.665],[.40,.24,.15]),.16); // pómulo
  const o=almendra(X,Yo,.64,.245);
  if(o<.4){const pu=max(abs(o-.075)-.075,c-.085+.25*max(0,o-.06),-Yo-.03+.10*max(0,X))*.9,pb=max(abs(o-.045)-.045,c-.035,Yo+.01);d=une(d,pb,.02);d=une(d,pu,.02);
   }
  {const b=H(x+.42,y-3.92)-1.75,w=.085*ss(.75,-.2,x)+.012;d=une(d,max(abs(b)-w,c-.115+.5*max(0,b),x-.72,-1.02-x)*.9,.03)}
  d=max(d,-o)}
 if(y<3.2)d=une(d,elip(p,[-.05,2.45,0],[.95,.5,.6]),.15); // debajo de la barba, garganta maciza
 if(y>5.6){const o=cab(x,a,y);let c=max(o-.14,abs(y-6.22)-.2);c=min(c,max(o-.2,abs(abs(y-6.22)-.18)-.045));const g=.3*ss(6.5,7.2,y)**1.4-.03;c=min(c,max(o-g,6.3-y,y-7.15)*.9,max(o-.36,abs(y-7.17)-.1));d=min(d,c)}
 d=min(d,tubo(p,[1.5,1.5,0],[.65,4.2,0],.7,.78));
 return d};
const oval_=(x,a,y)=>cab(x,a,min(y,6.4))+.05;
// ── EL TERRÓN ── un trozo de cabo arrancado, con tres bancales. centro (0,0), suelo de la calle de abajo y=0
export const BAN=[[1,0,0,0],[.64,3.9,1.2,-4.1],[.36,7.9,2.4,-4.2]]; // fracción, alto, dx, dz
export const RA=13.6,RB=11.2;
const anc=(g,k)=>1+.07*sin(g*3+k)+.05*sin(g*5+k*2.3)+.03*sin(g*9+k*4);
export const terron=p=>{const[x,y,z]=p;let d=99;BAN.forEach(([f,h,dx,dz],i)=>{const X=x-dx,Z=z-dz,g=atan2(Z/RB,X/RA),q=H(X/RA,Z/RB)/anc(g,i*2+1),e=.35*sin(y*2.1+g)+.22*sin(y*4.7+g*3)+(fb(x*.45+i*9,z*.45+y*.6,3)-.5)*(i?.75:1.7);
   let s=max((q-f)*9.4*.86+e*ss(h+.1,h-.7,y),(y-h)*.95);if(i)s=max(s,-1-y);else{const T=-7.2+4.6*q*q-1.9*(fb(x*.32+4,z*.32+2,3)-.5)*4;s=max(s,(T-y)*.7)}d=min(d,s)});return d};
const parte=(p,s)=>{const[x,y,z]=p;return max(terron(p),s*(x-1.2+.9*sin(z*.7)+.8*sin(y*1.1+z*.3)+(fb(z*.5+7,y*.5,2)-.5)*2))};
// ── CASAS ── puerta a +z, y=0 umbral, zócalo hasta −2
const hueco=(p,x,y,z,w,h,k=.7)=>caja(p,[x,y,z],[w,h,k],.12);
const muro=(p,cx,cz,a,b,y0,y1,r=.22,ta=.03)=>{const k=1+ta*(y1-p[1])/3;return caja(p,[cx,(y0+y1)/2,cz],[a*k,(y1-y0)/2,b*k],r)};
const azotea=(d,p,cx,cz,a,b,y)=>quita(d,caja(p,[cx,y,cz],[a-.3,.55,b-.3],.1),.08);
const C={
 cubo:p=>{let d=muro(p,0,0,2.1,1.9,-2,3.3);d=azotea(d,p,0,0,2.1,1.9,3.3);d=quita(d,hueco(p,.5,1,1.9,.5,1.05),.06);d=quita(d,hueco(p,-1,1.9,1.9,.32,.32),.05);d=quita(d,hueco(p,2.1,2,.2,.7,.3),.05);d=quita(d,hueco(p,.6,1.9,-1.9,.34,.42),.05);d=quita(d,hueco(p,-.8,2.1,-1.9,.22,.3),.05);return min(d,max(caja(p,[-2.35,.5,.6],[.7,1.1,1.2],.15)))},
 dos:p=>{let d=muro(p,0,0,2.3,2,-2,3);d=azotea(d,p,0,0,2.3,2,3);let e=muro(p,-.7,-.35,1.55,1.6,2.6,5.9);e=azotea(e,p,-.7,-.35,1.55,1.6,5.9);d=une(d,e,.1);d=quita(d,hueco(p,-.8,1,2,.52,1.05),.06);d=quita(d,hueco(p,1.2,1.8,2,.3,.4),.05);d=quita(d,hueco(p,-.2,3.95,1.3,.42,.95),.05);d=quita(d,hueco(p,-1.5,4.5,1.3,.26,.34),.05);d=quita(d,hueco(p,-2.3,4.5,-.3,.7,.3),.05);d=quita(d,hueco(p,-.4,4.4,-1.95,.34,.5),.05);d=quita(d,hueco(p,.9,1.8,-2,.3,.38),.05);d=quita(d,hueco(p,-1.1,1.6,-2,.24,.3),.05);
  for(let i=0;i<8;i++)d=min(d,caja(p,[2.75,i*.36-1.1,1.7-i*.46],[.5,.36*1.6+.6,.3],.05));return d},
 boveda:p=>{const[x,y,z]=p;let d=muro(p,0,0,1.9,2.6,-2,2.4);d=une(d,max(H(x,y-2.0)-1.95,abs(z)-2.62,1.5-y),.12);d=quita(d,hueco(p,0,1,2.6,.5,1.05),.06);d=quita(d,hueco(p,0,2.95,2.6,.42,.3),.1);d=quita(d,hueco(p,1.9,1.7,.8,.7,.3),.05);return d},
 torre:p=>{const[x,y,z]=p,k=1-.012*y,q=[x/k,y,z/k];let d=caja(q,[0,1.2,0],[2.05,3.2,2.05],.2);d=min(d,caja(q,[0,4.6,0],[2.2,.2,2.2],.1));d=min(d,caja(q,[0,6.1,0],[1.65,1.9,1.65],.15));d=min(d,caja(q,[0,8.05,0],[1.95,.2,1.95],.1));
  let l=caja(q,[0,9.3,0],[1.5,1.3,1.5],.12);const ar=(u,v)=>max(H(u,max(v-9.7,0))-.86,8.3-v);l=max(l,-max(ar(x,y),abs(z)-3),-max(ar(z,y),abs(x)-3),-caja(p,[0,9.4,0],[1.15,1.1,1.15],.05));d=min(d,l);
  d=min(d,max(elip(p,[0,10.5,0],[1.85,1.75,1.85]),10.45-y));d=min(d,max(H(H(x+.1,y-12.75)-.36,0)-.16,abs(z)-.2));d=quita(d,hueco(p,0,1,2.05,.5,1.1),.05);for(const[a,b]of[[-.5,3.4],[.35,6.2]])d=quita(d,hueco(p,a,b,1.8,.24,.45),.04);return quita(d,hueco(p,1.8,6,.2,.7,.4),.04)},
 rota:p=>{const[x,y,z]=p;let d=muro(p,0,0,2.4,2.1,-2,4.2);d=quita(d,caja(p,[0,3.2,0],[2.0,3.1,1.7],.1),.1);d=quita(d,hueco(p,-.4,1,2.1,.55,1.1),.06);d=quita(d,hueco(p,1.5,1.7,2.1,.3,.35),.05);d=max(d,(y-(2.2+1.1*sin(x*1.3+1)+.8*sin(z*1.7)+.4*sin(x*4+z*3)-.5*x))*.7);return min(d,elip(p,[.6,0,-.2],[1.5,.7,1.2]))},
 cupula:p=>{const[x,y,z]=p,r=H(x,z);let d=max(r-1.95+.05*y,y-1.7,-2-y);d=une(d,elip(p,[0,1.5,0],[1.9,2.3,1.9]),.12);d=min(d,max(H(r-1.86,(y-1.65))-.16));d=quita(d,hueco(p,0,.9,1.9,.45,1.0),.08);d=quita(d,caja(p,[0,3.9,0],[.35,.6,.35],.1),.05);return d},
 larga:p=>{let d=muro(p,-.6,-.6,2.9,1.7,-2,3.1);d=azotea(d,p,-.6,-.6,2.9,1.7,3.1);let e=muro(p,1.9,1.2,1.5,1.9,-2,2.5);e=azotea(e,p,1.9,1.2,1.5,1.9,2.5);d=une(d,e,.1);let g=muro(p,-2.3,-.9,1.1,1.25,2.6,5);g=azotea(g,p,-2.3,-.9,1.1,1.25,5);d=une(d,g,.1);d=quita(d,hueco(p,-1.4,1,1.1,.5,1.05),.06);d=quita(d,hueco(p,1.9,1,3.1,.5,1.05),.06);d=quita(d,hueco(p,-2.8,1.9,1.1,.28,.3),.05);d=quita(d,hueco(p,-2.2,3.9,.35,.36,.55),.05);d=quita(d,hueco(p,3.4,1.6,1.4,.7,.32),.05);return d}};
const cj={cubo:[-3.2,2.6,-2,4,-2.4,2.4],dos:[-2.8,3.5,-2,6.6,-2.5,2.5],boveda:[-2.4,2.4,-2,4.3,-3.1,3.1],torre:[-2.6,2.6,-2,13.4,-2.6,2.6],rota:[-2.9,2.9,-2,4.8,-2.6,2.6],cupula:[-2.4,2.4,-2,4.2,-2.4,2.4],larga:[-4,3.9,-2,5.6,-2.8,3.5]};
const ct={cubo:760,dos:1150,boveda:760,torre:2000,rota:850,cupula:700,larga:1350};

// ── MIRADOR ── una fíbula hecha terraza: disco con roseta, pretil bajo, banco y dos pasos (del brazo y a la calle). Sale del terrón. y=0 suelo, +z hacia el llano
export const RM=2.7;const an2=p=>{const q=enMir(p);return atan2(q[0],q[2])},gB=an2(BRAZO),gS=an2(SUBIDA),NU=(q=>{const l=H(q[0],q[2]);return[q[0]/l,q[2]/l]})(enMir(KA(0).t)),dg=(a,b)=>abs(((a-b+3*PI)%(2*PI))-PI);
const mirador=p=>{const[x,y,z]=p,r=H(x,z),g=atan2(x,z),b=max(0,-y-.6);let d=max(r-RM-.25+.08*abs(sin(g*9))*ss(-.2,-.5,y),abs(y+.4)-.4);
 d=min(d,max(r-RM-.1,abs(y+.9)-.2),max(H(x-NU[0]*(.5+b*2.6),z-NU[1]*(.5+b*2.6))-lp(2.0,1.5,ss(0,2,b))+(fb(x*.7+z*.5,y*1.1+3,3)-.5)*3.0+.16*sin(y*5+x),y+.9,-3.0-y)*.36);
 if(min(dg(g,gB),dg(g,gS))*RM>.95)d=min(d,max(abs(r-RM)-.2,y-.62,-y-.1));
 return d};
// ── REPISA ── nido tallado en la piedra: ménsula con capas, suelo llano y capucha detrás. z=0 el cuerpo, +z fuera
const repisa=p=>{const[x,y,z]=p,n=(fb(x*.5+3,y*.7+z*.5,3)-.5)*1.4;let d=max(elip(p,[0,.1,-.4],[5.1,5.6,4.6])+.22*sin(y*2.6+x*.3)*ss(-.4,-1.2,y)-n*.4,y);d=min(d,max(elip(p,[0,.1,-.4],[5.35,9,4.9]),y-.02,-.45-y));
 const h=max(elip(p,[0,.6,-1.3],[5.7,7.4,3.0])-n*.35,-elip(p,[0,-.4,.6],[4.8,6.9,3.4]),-.6-y,z-1.5);return min(d,h)};
// ── TEMPLO ROTO ── seis por lado y la mitad en pie
const templo=p=>{const[x,y,z]=p;let d=min(caja(p,[0,-.9,0],[5.6,1.3,3.9],.06),caja(p,[0,.6,0],[5.1,.35,3.4],.05));const i=max(-2,min(2,Math.round(x/2.05))),s=z>0?1:-1,al=[5.6,5.6,5.6,3.4,1.9][i+2]-(s>0?.0:.7*(i>0)),X=x-i*2.05,Z=z-s*2.6,r=H(X,Z),g=atan2(Z,X);
 d=min(d,max(r-(.50-.018*y)-.03*abs(sin(g*7)),y-al-(al<5?.35*sin(x*5+z*3):0),.5-y)*.9);if(al>5)d=min(d,caja(p,[i*2.05,6.05,s*2.6],[.72,.2,.72],.12));
 let e=min(caja(p,[-1.95,6.7,2.6],[2.95,.5,.62],.05),caja(p,[-4.1,6.7,0],[.62,.5,3.2],.05),caja(p,[-2.4,6.7,-2.6],[2.4,.5,.62],.05));e=min(e,caja(p,[-1.9,7.35,2.7],[3.2,.2,.9],.05),caja(p,[-4.2,7.35,0],[.85,.2,3.6],.05));
 e=min(e,max(caja(p,[-4.2,8.4,0],[.35,1.6,3.5],.05),(y-9.4)*.92+abs(z)*.38,-(almendra(z,y-8.15,.95,.32))));e=max(e,(x-(.7+.4*sin(y*4+z*2)))*.8);d=min(d,e);return min(d,caja(p,[3.6,1.2,1.2],[1.5,.42,.42],.06),tubo(p,[2.2,1.35,-.6],[4.4,1.4,.1],.45))};
// ── CASAS DE LA CALLE ── cal desconchada con el adobe debajo, umbral, poyo, hornacinas. puerta a +z
const ado=(p,d,s)=>{const[x,y,z]=p,m=ss(.50,.55,fb(x*.42+s,y*.5+z*.42,3)+.13*ss(1.3,-.2,y)-.03);if(m<=0)return d;const u=x+z,f=Math.floor(y/.30),jy=abs(y/.30-f-.5)*2,jx=abs((((u/.62+(f&1)*.5)%1)+1)%1-.5)*2;return d+m*(.085+.05*max(ss(.72,.95,jy),ss(.84,.97,jx)))};
const barriga=(p,k)=>.10*(fb(p[0]*.3+k,p[1]*.35+p[2]*.3,2)-.5)*2;
const arco=(p,x,y,z,w,h,k=.7)=>{const u=p[0]-x,v=p[1]-y;return max(H(u,max(v-h,0))-w,abs(p[2]-z)-k,-1.2-v+0)};
const fa=p=>{const[x,y,z]=p;let d=muro(p,0,0,2.7,2.3,-2,3.3)+barriga(p,1);let e=muro(p,-.55,-.4,2.05,1.8,2.9,6.4)+barriga(p,5);e=azotea(e,p,-.55,-.4,2.05,1.8,6.4);d=azotea(d,p,0,0,2.7,2.3,3.3);d=une(d,e,.12);d=ado(p,d,2);
 d=quita(d,max(arco(p,-1,0,2.3,.62,1.65,.9),-.02-y),.05);d=quita(d,hueco(p,.75,1.75,2.3,.34,.42,.45),.05);d=quita(d,arco(p,1.95,1.2,2.3,.26,.4,.3),.04);d=quita(d,hueco(p,-.9,4.3,1.4,.48,1.0,.8),.05);d=quita(d,hueco(p,.7,4.7,1.4,.3,.36,.5),.05);d=quita(d,hueco(p,2.7,1.7,.4,.5,.36,.4),.05);
 d=min(d,caja(p,[-1,-.02,2.5],[.95,.14,.6],.06));d=min(d,caja(p,[1.35,.22,2.62],[1.15,.24,.4],.1));d=min(d,caja(p,[2.75,.7,2.0],[.35,1.6,.45],.18));return d};
const fbc=p=>{const[x,y,z]=p;let d=muro(p,0,-.1,3.0,2.3,-2,3.05)+barriga(p,9);d=azotea(d,p,0,-.1,3.0,2.3,3.05);d=ado(p,d,11);d=quita(d,max(arco(p,1.1,0,2.2,.62,1.6,.9),-.02-y),.05);d=quita(d,max(arco(p,-1.35,.55,2.2,.85,.75,.55),.5-y),.05);d=quita(d,hueco(p,2.4,1.9,2.2,.24,.3,.4),.04);d=quita(d,hueco(p,-3,1.9,.3,.6,.34,.4),.05);
 d=min(d,caja(p,[1.1,-.02,2.45],[.95,.14,.6],.06));for(let i=0;i<9;i++)d=min(d,caja(p,[3.45,i*.36-1.05,2.0-i*.42],[.5,.36*1.5+.5,.26],.05));
 let e=max(muro(p,-1.4,-1,1.3,1.2,2.9,5.6),(y-(4.7+.8*sin(x*2+1)+.4*sin(z*5+x*3)))*.7);e=max(e,-caja(p,[-1.4,4.8,-1],[1.0,1.7,.9],.05));d=min(d,ado(p,e,4));return d};
// ── CASA ABIERTA ── sin fachada: se ve el cuarto
const abierta=p=>{const[x,y,z]=p;let d=muro(p,0,0,3.0,2.4,-1.6,3.2);d=max(d,-caja(p,[0,1.6,.3],[2.6,1.5,2.2],.08));const b=(fb(x*.7+2,y*.8+z*.7,3)-.5)*2.2;d=max(d,(z-1.3-b-.5*abs(x)*.5)*.8,-(max(-(y-2.5),-(z-.2+b),-(x+1.2+b))));d=max(d,-1.6-y);return min(max(caja(p,[0,-.6,.4],[3.2,.62,2.9],.1)-b*.06),d)};
const horno=p=>{const[x,y,z]=p;let d=max(elip(p,[0,.35,0],[.85,1.0,.85]),-.3-y);d=min(d,caja(p,[0,.1,.1],[1.05,.28,1.05],.1));d=max(d,-elip(p,[0,.55,0],[.62,.72,.62]),-max(H(x,max(y-.6,0))-.27,-z,.36-y),-max(H(x,z)-.16,1-y));return d};
// el ánfora
const RT=[[0,.12],[.1,.2],[.45,.42],[.8,.46],[1.1,.3],[1.2,.2],[1.3,.27]];const tin=p=>{const r=H(p[0],p[2]),y=p[1];let R=.12;for(let i=1;i<RT.length;i++)if(y>=RT[i-1][0]){const k=cl((y-RT[i-1][0])/(RT[i][0]-RT[i-1][0]));R=lp(RT[i-1][1],RT[i][1],k)}return max((r-R)*.7,-y,y-1.3,-max(r-R+.09,1.05-y))};
const ao=[.3,1,3];const SUE=['cubo','dos','boveda','larga','cupula'];
const suelta=k=>p=>{const[x,y,z]=p;let d=max(C[k](p),-.1-y);return max(d,-max(C[k]([x,max(y,.4),z])+.32,y-2.1,-1.2-y))};
export const piezas={
 i_hombrosi_cuerpo0:{f:CU[0],caja:[-38,24,-.8,53,-14.4,14.4],paso:.25,tris:20000,ao,margen:2.2},
 i_hombrosi_cuerpo1:{f:CU[1],caja:[-15.5,24,-.8,53,-14.4,14.4],paso:.22,tris:23000,ao,margen:2.2},
 i_hombrosi_cuerpo2:{f:CU[2],caja:[-15.5,24,12,53,-14.4,14.4],paso:.28,tris:11000,ao,margen:2.2},
 i_hombrosi_repisa:{f:repisa,caja:[-6.2,6.2,-6,8.6,-4,5],paso:.18,tris:1900,ao:[.3,.8,2],margen:2.4},
 i_hombrosi_mirador:{f:mirador,caja:[-7.5,7.5,-5,1,-7.5,3.4],paso:.08,tris:6000,ao:[.1,.3,.9],margen:3.4},
 // la orilla antigua: costra blanca de conchas en las espinillas, a 6,5 m sobre el mar de hoy
 ...Object.fromEntries([0,1].map(i=>['i_hombrosi_concha'+i,{f:p=>{const y0=[7.9,10.9][i]+.22*sin(p[0]*.9+p[2]*1.3)+.12*sin(p[0]*2.7-p[2]*2),b=abs(p[1]-y0)-.40-.12*sin(p[0]*3.3+p[2]*4.1);if(b>1.2)return b;const c=CU[i](p);return max(b*.8,c-.10-.05*sin(p[0]*9)*sin(p[1]*9+p[2]*9),-c-.3)},caja:[-14,16,[7.9,10.9][i]-1.1,[7.9,10.9][i]+1.1,-7.5,7.5],paso:.13,tris:1300,ao:[.1,.3,.8]}])),
 i_hombrosi_templo:{f:templo,caja:[-6,6,-2.3,10,-4.6,4.6],paso:.12,tris:5200,ao:[.1,.3,.9],margen:2},
 i_hombrosi_fa:{f:fa,caja:[-3.2,3.4,-1.2,7.2,-2.9,3.3],paso:.06,tris:13000,ao:[.06,.2,.7],margen:2.2},
 i_hombrosi_fb:{f:fbc,caja:[-3.6,4.1,-1.2,6.2,-2.9,3.3],paso:.06,tris:12000,ao:[.06,.2,.7],margen:2.2},
 i_hombrosi_abierta:{f:abierta,caja:[-3.5,3.5,-1.4,3.7,-2.9,3.6],paso:.09,tris:3800,ao:[.1,.3,.9],margen:2.4},
 i_hombrosi_horno:{f:horno,caja:[-1.2,1.2,-.3,1.5,-1.2,1.3],paso:.06,tris:900,ao:[.06,.2,.5],margen:2},
 i_hombrosi_cabeza:{f:cabeza,caja:[-2.3,2.2,1.1,7.5,-1.5,1.5],paso:.045,tris:11000,ao:[.1,.3,.9],margen:2.4,franja:(p,n)=>{const[x,y,z]=p,a=abs(z);if(y>6.5&&y<7.1)return[Math.atan2(a,-(x-.12))*1.35+1.7,HOJA.olas[0]+(7.1-y)*1.4,ss(.55,.3,abs(n[1]))*ss(6.5,6.56,y)*ss(7.08,7.02,y)];if(y>6.06&&y<6.4)return[Math.atan2(a,-(x-.12))*1.5+.4,HOJA.soga[0]+(6.4-y)*1.4,ss(.5,.2,abs(n[1]))];return null}},
 i_hombrosi_terron:{f:terron,caja:[-16.5,16.5,-11,8.6,-14,14],paso:.28,tris:12000,ao,margen:2.4},
 i_hombrosi_terron_a:{f:p=>parte(p,1),caja:[-16.5,6,-11,8.6,-14,14],paso:.32,tris:7000,ao,margen:2.6},
 i_hombrosi_terron_b:{f:p=>parte(p,-1),caja:[-4,16.5,-11,8.6,-14,14],paso:.32,tris:7000,ao,margen:2.6},
 i_hombrosi_tinaja2:{f:tin,caja:[-.6,.6,-.05,1.4,-.6,.6],paso:.04,tris:900,ao:[.05,.1,.2]},
 i_hombrosi_tinaja:{f:tin,caja:[-.6,.6,-.05,1.4,-.6,.6],paso:.11,tris:140,ao:[.05,.1,.2]},
 ...Object.fromEntries(Object.keys(C).map(k=>['i_hombrosi_c_'+k,{f:C[k],caja:cj[k],paso:.1,tris:ct[k],ao:[.1,.3,.9],margen:2}])),
 ...Object.fromEntries(SUE.map(k=>['i_hombrosi_k_'+k,{f:suelta(k),caja:cj[k],paso:.12,tris:ct[k]*1.3|0,ao:[.1,.3,.9],margen:2}]))};
