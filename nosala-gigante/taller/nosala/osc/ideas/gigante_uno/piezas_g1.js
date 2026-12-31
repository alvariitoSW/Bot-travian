// Las piezas que cambian para poder andar por el primer gigante: el cuerpo (dos plazas en la cintura y el pasadizo que lo atraviesa), la casa donde se entra y el soportal.
import {H,cl,lp,ss,fb,une,quita,elip,caja} from '../../comun.js';import {CU} from './piezas.js';import {PA,PB,TUN,Y,TIENDA} from './camino.js';import {MANO,LEAN} from './sitio.js';
const {abs,max,min,sin,PI}=Math;
const arco=(x,y,w,h)=>max(H(x,max(y-(h-w),0))-w,-y);
const plaza=(p,P)=>{const[x,y,z]=p,q=[x-P.c[0],y-Y.cin,z-P.c[1]];if(abs(q[0])>10||abs(q[2])>10)return 4;const n=(fb(x*.5+3,y*.7+z*.5,3)-.5)*1.4;let d=elip(q,[0,0,0],[P.r[0],5.4,P.r[1]])+.22*sin(y*2.6+x*.3)*ss(-.4,-1.2,q[1])-n*.4*ss(-.2,-1,q[1]);d=min(d,max(elip(q,[0,0,0],[P.r[0]+.2,9,P.r[1]+.2]),-.5-q[1]));return max(d,q[1]+.13)};
export const g1=p=>{const[x,y,z]=p;let d=CU[0](p);if(y>22&&y<33&&x>-11&&x<11)d=une(d,min(plaza(p,PA),plaza(p,PB)),.35);
 if(y>29.5&&y<46){ // el pasadizo y su hornacina
  if(y<35){let t=max(arco(x-TUN.x,y-Y.cin+.12,TUN.w+.5,TUN.h+.54),abs(z)-8);t=min(t,elip(p,[TUN.x+1.5,Y.cin+1.35,0],[1.35,1.15,1.2]));d=quita(d,t,.12);
   for(const s of[1,-1]){const m=arco(x-TUN.x,y-Y.cin,TUN.w+.75,TUN.h+.7),o=max(abs(m)-.0,-9);d=max(d,-max(m,5.6-z*s,z*s-9))}
   // sitio para andar pegado al cuerpo
   d=max(d,-max(abs(x+.6)-6.5,Y.cin-.13-y,y-Y.cin-2.4,5.55-abs(z)))}
  d=max(d,-caja(p,[-7.8,Y.t[1]+1.15,-8.3],[1.2,1.3,2.0],.3))}
 return d};
const ado=(p,d,s)=>{const[x,y,z]=p,m=ss(.50,.55,fb(x*.42+s,y*.5+z*.42,3)+.13*ss(1.3,-.2,y)-.03);if(m<=0)return d;const u=x+z,f=Math.floor(y/.30),jy=abs(y/.30-f-.5)*2,jx=abs((((u/.62+(f&1)*.5)%1)+1)%1-.5)*2;return d+m*(.04+.03*max(ss(.72,.95,jy),ss(.84,.97,jx)))};
// casa de verdad: 3,8 × 3,0 por fuera, dos puertas enfrentadas de 1,05 × 2,1 y ventanas
const casah=p=>{const[x,y,z]=p,k=.06*(fb(x*.3+1,y*.35+z*.3,2)-.5)*2;let d=caja(p,[0,.6,0],[1.87,2.4,1.46],.14)+k;d=max(d,-caja(p,[0,1.225,0],[1.6,1.225,1.2],.08));d=max(d,-caja(p,[0,3.1,0],[1.62,.45,1.22],.08));
 d=quita(d,caja(p,[0,1.12,0],[.66,1.12,2.2],.1),.03);d=quita(d,caja(p,[1.7,1.55,-.2],[.6,.36,.32],.06),.04);d=quita(d,caja(p,[-1.7,1.6,.1],[.6,.30,.45],.06),.04);return d};
const pasaje=p=>{const[x,y,z]=p;let d=caja(p,[0,.75,0],[2.15,2.75,2.6],.16)+.07*(fb(x*.3+4,y*.35+z*.3,2)-.5)*2;d=min(d,caja(p,[0,3.3,0],[2.3,.14,2.75],.08));d=max(d,-caja(p,[0,3.75,0],[1.9,.42,2.35],.08));return quita(d,max(arco(x,y,1.05,2.8),abs(z)-4),.05)};
// el forro del pasadizo: bóveda lisa con una portada de tres molduras en cada boca y la hornacina abierta a un lado. x=0 el eje, y=0 el suelo
const tunel=p=>{const[x,y,z]=p,a=abs(z),b=arco(x,y,TUN.w,TUN.h),n=.05*(fb(x*.9+z*.6,y*.9+z*.5,3)-.5)*2;let d=max(b-.42,a-5.75);for(const[w,z0,z1]of[[.62,5.35,5.85],[.44,5.3,6.02],[.28,5.2,6.16]])d=min(d,max(b-w,z0-a,a-z1));d=min(d,elip(p,[1.5,1.35,0],[1.75,1.55,1.6]));d=max(d,-(b+n*.6),-y-.1);
 return quita(d,elip(p,[1.5,1.35,0],[1.35,1.15,1.2]),.08)};
// las yemas y los nudillos de cerca: la misma piedra, un dedo más gorda y con más detalle; en el borde se hunde y no se ve la junta
const funda=(p,b,c)=>{const q=max(...[0,1,2].map(k=>abs(p[k]-c[k])-b[k])),o=-.07+.105*ss(0,-.55,q),n=.035*(fb(p[0]*1.3+p[1],p[1]*1.1+p[2]*1.3,3)-.5)*2;return[max(g1(p)-o+n,q),o]};
const surco=(h,w)=>Math.exp(-h*h/(w*w));
const CD=[6.2,50.0,0],BD=[3.6,2.6,14];const dedos=p=>{const[x,y,z]=p;let[d]=funda(p,BD,CD);if(abs(d)>.6)return d;const v=y-8,i=max(0,min(3,Math.round((x+LEAN[0]*(v-21)-9.1)/1.36))),l=[.2,.8,.6,-.1][i];for(const h of[39.6+l,41.3+l]){d+=.075*surco(v-h,.055)+.045*surco(v-h-.17,.04)-.03*surco(v-h+.2,.12)}return d};
const HA=[MANO[0],MANO[1]+8,MANO[2]],mano=p=>{const[x,y,z]=p;let[d]=funda(p,[4.6,2.6,3.4],[HA[0]-4.1,HA[1],HA[2]]);if(abs(d)>.6)return d;const i=max(0,min(3,Math.round((z-HA[2])/1.35+1.5))),l=[-.5,.5,.3,-.7][i],u=x-HA[0];if(u<-2.2){for(const[h,k]of[[-4.4-l,1],[-5.75-l,.8]])d+=k*(.07*surco(u-h,.055)+.045*surco(u-h-.19,.04)-.03*surco(u-h+.22,.12));
  const c=[HA[0]-6.75-l,HA[1]+.12,HA[2]+(i-1.5)*1.44];d=min(d,max(elip(p,c,[.50,.20,.30]),-.9))}return d};
export const piezas={
 i_g1_dedos:{f:dedos,caja:[2.4,10,47.2,52.8,-13.6,13.6],paso:.085,tris:9000,ao:[.2,.6,1.6],margen:2.4},
 i_g1_mano:{f:mano,caja:[HA[0]-8.9,HA[0]+.7,HA[1]-2.7,HA[1]+2,HA[2]-3.6,HA[2]+3.6],paso:.075,tris:7000,ao:[.2,.6,1.6],margen:2.4},
 i_g1_tunel:{f:tunel,caja:[-1.9,3.5,-.3,3.6,-6.4,6.4],paso:.07,tris:7000,ao:[.1,.4,1.4],margen:2.2},
 i_g1_cuerpo:{f:g1,caja:[-38,24,-.8,53,-14.4,14.4],paso:.2,tris:30000,ao:[.3,1,3],margen:2.4},
 i_g1_casah:{f:casah,caja:[-2.2,2.2,-1.9,3.4,-1.8,1.8],paso:.055,tris:9000,ao:[.06,.2,.7],margen:2.2},
 i_g1_pasaje:{f:pasaje,caja:[-2.6,2.6,-2.2,3.8,-3.1,3.1],paso:.065,tris:7000,ao:[.06,.2,.7],margen:2.2}};
