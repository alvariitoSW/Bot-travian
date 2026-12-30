// El gigante por dentro. Primer tramo: la raja, la sala de la Lengua, el pasadizo, el cuarto y la ventana al mar.
// Solo números: corre en Node. Local del Sentado (coloso.js): +z hacia donde mira, +x a su izquierda, y = 0 el pie. Metros.
// Aquí la piedra es todo menos los huecos: aire(p) > 0 dentro de un hueco, < 0 en la piedra. piedra(p) = lo mismo con lo que hay dentro (lengua, viga, repisas).
import {cuerpo,testa,talla} from './estatua.js';import {cl,lp,fb,ss} from '../terreno.js';
const H=Math.hypot,{abs,max,min,sin,cos,PI}=Math;
const sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)};
/** caja de cantos redondos: centro, medio lado, redondeo. Negativo dentro */
export const cj=(p,c,b,r=.1)=>{const x=abs(p[0]-c[0])-b[0]+r,y=abs(p[1]-c[1])-b[1]+r,z=abs(p[2]-c[2])-b[2]+r;return H(max(x,0),max(y,0),max(z,0))+min(max(x,y,z),0)-r};
/** galería por una lista de puntos [x, suelo, z]: ancho y alto */
const gal=(p,L,an,al,r=.12)=>{let d=1e9;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],q=[b[0]-a[0],b[2]-a[2]],l2=q[0]**2+q[1]**2,t=cl(((p[0]-a[0])*q[0]+(p[2]-a[2])*q[1])/l2),h=H(p[0]-a[0]-q[0]*t,p[2]-a[2]-q[1]*t)-an/2+r,y=abs(p[1]-lp(a[1],b[1],t)-al/2)-al/2+r;d=min(d,H(max(h,0),max(y,0))+min(max(h,y),0)-r)}return d};
// ---------- medidas ----------
export const SALA={c:[.4,-18.5],b:[8,8.3],y0:2.2,y1:24};
export const GIG={x:-2.9,y:2.2,z:-25.3,k:8}; // el gigante pequeño, entero: así era la cara
export const LENGUA={x:2.5,z:-21.72,y0:9.6,y1:19.9,b:[1.3,.48],A:1.15,l:4.2,y:24}; // la cara de atrás está en z −22,2
/** el sol de media mañana (el de la isla, visto desde dentro) y la cara a la que da */
export const SOLI=[-.42355,.34227,.83873],CARA=[-2.9,12.2,-24.4];
export const HAZ={w:.62,h:3,baja:.9};
export const SUELO={balcon:4,sala:2.2,hombro:9.9,galeria:10,paso:10.6,arriba:16,vista:19.2};
export const RAJA=[[-22.6,3.5,-10.2],[-18.2,3.9,-11.4],[-15.4,4,-13.1],[-12.6,4,-12.9],[-10.3,4,-12]];
export const PASILLO=[[-10.4,4,-12],[-6.6,4,-12]];
export const GATERA=[[6.3,10.1,-25.6],[6.3,10.25,-28.4],[7.3,10.5,-29.0]];
export const OJOS_=[[7.2,10.6,-29.1],[-2.9,10.6,-29.1]];
export const AL_CUARTO=[[7.0,10.6,-29.1],[10.0,10.6,-28.2],[10.8,10.6,-26.6]];
export const ALTA=[[13.1,16,-24.6],[13.1,16,-29.9],[2.9,16,-29.9],[2.9,16,-25.3]];
export const MIRA_=[[7.2,19.2,-20.4],[10.0,19.2,-20.9],[14.0,19.2,-24.2]];
const dir=(a,b)=>{const l=H(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l]};
/** los huecos, sin rugosidad: negativo = aire */
export function hueco(p){const[x,y,z]=p;let d=1e9;
 // la sala: se estrecha hacia arriba, con las esquinas comidas
 {const k=1-.008*(y-2.2),s=cj([(x-.4)/k,y,(z+18.5)/k],[0,13.1,0],[8,10.9,8.3],1.5);
  // cuatro machones y dos cornisas rotas
  let m=s;for(const[a,b,w]of[[-7.6,-18.6,1.1],[8.3,-13.2,1.0],[-1.2,-10.2,1.0],[8.2,-25.6,.8]])m=max(m,-cj([x,0,z],[a,0,b],[a*a>25?1.0:w,9,a*a>25?w:.9],.15)*k);
  {const c=max(abs(y-14.6-.02*x)-.28,-(s+.55));if(fb(x*.35+7,z*.35,2)>.36)m=max(m,-max(c,-s-.8)*.8)}
  d=m;
  // el techo, en bóveda rota
  }
 // la raja: medio metro donde aprieta, inclinada, y se cierra arriba
 {let r=1e9;for(let i=0;i<RAJA.length-1;i++){const a=RAJA[i],b=RAJA[i+1],q=[b[0]-a[0],b[2]-a[2]],t=cl(((x-a[0])*q[0]+(z-a[2])*q[1])/(q[0]**2+q[1]**2)),su=lp(a[1],b[1],t),in_=(y-su-1)*.10,h=H(x-a[0]-q[0]*t,z-a[2]-q[1]*t+in_),w=(i===0?lp(.75,.30,t):i===3?lp(.31,.5,t):.30)*ss(4.9,2.7,y-su)+.02;r=min(r,max(h-w,su-y,y-su-4.4))}d=sm(d,r,.12)}
 d=sm(d,gal(p,PASILLO,1.4,2.5,.2),.1);
 // la gatera, el pasadizo de detrás de la cara y el hueco de la cabeza
 d=min(d,gal(p,GATERA,.84,.80,.16));d=sm(d,gal(p,OJOS_,1.3,2.3,.2),.12);d=sm(d,cj(p,[GIG.x,11.75,-27.2],[.46,1.15,1.72],.2),.1);
 // dentro de la cara se asoma uno por «hueca»
 for(const s of[-1,1]){const e=[GIG.x+s*.047*GIG.k,12.36];d=min(d,max(H(x-e[0]+(z+25)*.35,y-e[1])-.15,z+24,-26-z))} // los ojos
 // el escondite: detrás del descansillo
 d=sm(d,cj(p,[-8.2,11.55,-24.5],[2.15,.98,.95],.3),.1);
 // el cuarto
 d=sm(d,gal(p,AL_CUARTO,1.2,2.2,.2),.1);d=sm(d,cj(p,[12.0,11.85,-25.4],[1.9,1.28,2.0],.35),.15);d=min(d,cj(p,[12.4,11.35,-23.25],[.75,.40,.5],.15)); // y su hornacina
 d=min(d,cj(p,[8.8,12.1,-25.1],[1.9,.17,.17],.05)); // por donde pasa la soga
 d=min(d,max(H((y-12.2)*1.6,z+25.9)-.16,10-x,x-21)); // el agujero por el que se ve el mar
 // la chimenea: 0,95 m entre dos paredes
 d=sm(d,cj(p,[13.1,14.6,-24.2],[.55,2.9,.475],.10),.06);
 d=sm(d,gal(p,ALTA,1.3,2.3,.2),.1);
 // el pasillo de la vista y el mirador
 d=sm(d,gal(p,MIRA_,1.6,2.6,.25),.15);d=sm(d,cj(p,[14.8,20.75,-25.2],[1.55,1.55,1.6],.5),.3);d=min(d,cj([x*.82-z*.57,y,x*.57+z*.82],[14.8*.82+25.2*.57+3.4,21.05,14.8*.57-25.2*.82],[3.6,.83,1.5],.3));
 // la grieta: sale a la calle por debajo del brazo derecho. A media mañana el sol entra por ella y le da en la cara al gigante pequeño
 {const t=(x-CARA[0])*SOLI[0]+(z-CARA[2])*SOLI[2],hh=SOLI[0]**2+SOLI[2]**2,T=t/hh;if(T>6){const v=((x-CARA[0])*SOLI[2]-(z-CARA[2])*SOLI[0])/Math.sqrt(hh),q=y-CARA[1]-SOLI[1]*T+HAZ.baja;d=min(d,max(abs(v+.10*q+.18*sin(q*1.3))-HAZ.w*ss(HAZ.h+.2,HAZ.h*.3,abs(q)),abs(q)-HAZ.h))}}
 return d}
// ---------- lo de dentro ----------
/** repisas y bloques que salen: [x0,x1,y0,y1,z0,z1] */
export const BLOQUES=[
 {k:'balcon',c:[-8.2,-4.6,1.8,4,-14.2,-9.8]},
 {k:'escalon1',c:[-4.7,-3.7,1.8,3.35,-13.6,-11.0]},{k:'escalon2',c:[-3.8,-2.9,1.8,2.8,-13.4,-11.6]},
 {k:'cornisa',c:[-.3,1.35,8.9,10,-27.4,-24.6]}, // tras el hombro: de aquí sale la viga
 {k:'galeria',c:[4.6,8.6,8.7,10,-27.4,-23.9]},
 {k:'salto',c:[1.1,4.15,14.9,16,-27.6,-24.55]},
 {k:'mirador',c:[5.75,8.8,17.8,19.2,-22.2,-19.0]},
 {k:'descansillo',c:[-8.4,-6.2,9.8,10.5,-26.6,-22.9]}, // se llega desde el otro hombro; detrás, el escondite
];
/** las sogas: la que ata la lengua sale del cuarto, le cruza la boca al gigante, da la vuelta en la anilla y tira de la losa */
export const SOGA={nudo:[10.2,11.9,-25.1],agujero:[7.1,12.1,-25.1],boca:[-2.9,11.93,-24.56],anilla:[-6.35,11.9,-25.82]};
export const VIGA={a:[1.2,10,-25.15],b:[4.8,10,-24.9],an:.30,al:.30};
/** la lengua, quieta. d = lo que se ha corrido a lo largo de x */
export const lengua=(p,d=0,sube=0)=>{const x=p[0]-LENGUA.x-d,y=p[1]-sube,z=p[2]-LENGUA.z,m=(LENGUA.y0+LENGUA.y1)/2,h=(LENGUA.y1-LENGUA.y0)/2;const pun=ss(13,LENGUA.y0,y);let q=cj([x,y,z],[0,m,0],[LENGUA.b[0]*(1-.55*pun*pun),h,LENGUA.b[1]*(1-.3*pun)],.14);
 q=max(q,-(H(x+.55,y-19.3)-.17),-(H(x-.55,y-19.3)-.17)); // por donde pasan las sogas
 q=max(q,-max(abs(y-13.2-.25*sin(x*2.2))-.05,-q-.09)); // una línea labrada
 q+=(fb(x*1.1+5,y*.7+z,2)-.375)*.12;
 // los listones: de ahí se coge uno. Por detrás y por el canto derecho
 if(y>16)for(const[h,t]of LISTONES){const c=t?cj([x,y,z],[LENGUA.b[0]+.02,h-.09,0],[.10,.09,.44],.035):cj([x,y,z],[0,h-.09,-LENGUA.b[1]-.02],[1.18,.09,.10],.035);q=min(q,c+(fb(x*2.3+h,z*2.1,2)-.375)*.03)}
 return q};
export const LISTONES=[[16.55,0],[17.35,0],[18.15,0],[17.55,1],[18.35,1]];
export const gigante=(p,sin_c)=>{if(!sin_c&&p[1]>10.75){const b=max(abs(p[0]-GIG.x)-1.3,p[1]-14.2,p[2]+24.2,-27.3-p[2]);return b>.3?b:cara(p)}const k=GIG.k,q=[(p[0]-GIG.x)/k,(p[1]-GIG.y)/k,(p[2]-GIG.z)/k];if(abs(q[0])>.95||q[1]>1.8||q[1]<-.1||q[2]>.85||q[2]<-.7)return max(abs(q[0])-.72,q[1]-1.55,q[2]-.62,.03)*k*.9;let u=cuerpo(q,{cabeza:false})*k;u=max(pliegues(p,u),-hueca(p));return sin_c?u:min(u,p[1]>9.3?cara(p):9)};
/** los pliegues del manto: repisas de cuatro dedos, inclinadas, por donde se trepa */
export const pliegues=(p,u)=>{const x=p[0]-GIG.x,y=p[1];if(y<5.2||y>10||abs(x)>2.2||p[2]<-26)return u;const s=(y+.20*x+.06*sin(x*2.3))/.60,t=s-Math.floor(s);return u-.17*ss(.05,.80,t)*ss(1,.90,t)*ss(5.2,5.6,y)*ss(10,9.6,y)*ss(2.15,1.6,abs(x))*ss(-26,-25.4,p[2])};
/** la cara, con los ojos abiertos de lado a lado y la cabeza hueca */
const hueca=p=>cj(p,[GIG.x,11.75,-26.42],[.47,1.12,1.30],.28);
const caH=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2||1));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)},elH=(p,c,r)=>(H((p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2])-1)*min(...r);
export const cara=p=>{const k=GIG.k,q=[(p[0]-GIG.x)/k,(p[1]-GIG.y)/k,(p[2]-GIG.z)/k];let d=testa(q,true)*k;
 // la boca entreabierta por la que hablaba, y la barba en punta, de mechones finos
 {const X=p[0]-GIG.x,m=[abs(X),p[1],p[2]];
  let b=elH([X,p[1],p[2]],[0,11.52,-25.02],[.62,.42,.46]);b=sm(b,caH([X,p[1],p[2]],[0,11.35,-24.86],[0,10.85,-24.80],.34,.17),.14);b-=.014*sin(X*46+2*sin(p[1]*5))*ss(11.75,11.5,p[1]);d=sm(d,b,.05);
  d=sm(d,caH(m,[0,12.045,-24.70],[.30,11.99,-24.86],.060,.035),.03);d=sm(d,caH(m,[0,11.82,-24.72],[.26,11.86,-24.86],.075,.04),.03);d=sm(d,caH(m,[.10,12.14,-24.66],[.42,11.98,-24.86],.055,.05),.04); // labios y bigote
  d=max(d,-max(H(X/2.6,p[1]-11.93)-.062,-25.4-p[2]))}
 // el cuello, y el espaldar de roca que lo une a la pared
 {const c=sm(min(caH(p,[GIG.x,9.5,-26.0],[GIG.x,10.7,-25.72],.55,.80),caH(p,[GIG.x,10.7,-25.72],[GIG.x,11.7,-25.75],.80,.80)),cj(p,[GIG.x,11.4,-26.6],[.80,2.0,.75],.25),.2);d=sm(d,c,.12)}
for(const s of[-1,1]){const a=(p[0]-GIG.x-s*.047*k+(p[2]+25)*.12)/1.42,b=p[1]-12.36-.10*Math.cos(a*5);d=max(d,-max(H(a,b*1.45)/(1+.8*max(0,-25.0-p[2]))-.155,-26-p[2]))}d=max(d,-hueca(p));return max(d,-27.1-p[2])};
export const viga=p=>{const a=VIGA.a,b=VIGA.b,t=cl((p[0]-a[0]+.6)/(b[0]-a[0]+1.2)),z=lp(a[2],b[2],t);return cj([p[0],p[1],p[2]-z],[(a[0]+b[0])/2,9.85,0],[(b[0]-a[0])/2+.6,.15,.15],.05)};
const rug=p=>(fb(p[0]*.55+3,p[1]*.55+p[2]*.5,3)-.42)*.26+(fb(p[0]*1.7,p[1]*1.7+p[2]*1.5+9,2)-.375)*.10;
/** distancia a la piedra: negativa dentro de la piedra, positiva en el aire. sin: 'lengua' la quita (se dibuja aparte porque se mueve) */
export function piedra(p,sin_=''){const S=k=>!sin_.includes(k);const h=hueco(p);if(h>1.2)return-h;// muy dentro de la roca
 const[x,y,z]=p;let d=-h; // aire: positivo
 if(z<-9&&z>-28.2&&x>-9&&x<9.6){
  // escombros en el suelo de la sala
  if(y<6){const e=(fb(x*.32+2,z*.32+8,3)-.40)*3.2+(1.1*ss(3.2,7,H(x-1.5,z+16.5)));d=min(d,(y-2.05-max(-.35,e*.55))*.75)}
  for(const b of BLOQUES){const c=b.c;const q=cj(p,[(c[0]+c[1])/2,(c[2]+c[3])/2,(c[4]+c[5])/2],[(c[1]-c[0])/2,(c[3]-c[2])/2,(c[5]-c[4])/2],.10);d=min(d,q+(y<c[3]-.12?max(0,(fb(x*.9+c[0],z*.9+y,2)-.35))*.7:0))}
  // el gigante pequeño, hueco por dentro de la cabeza
  if(S('gigante')&&z<-20)d=min(d,gigante(p));
  if(S('viga')&&y<10.6&&y>9&&z<-24.4)d=min(d,viga(p));
  if(S('lengua'))d=min(d,lengua(p))}
 return d+rug(p)}
export const CAJA_I=[-24,21,1.4,25.4,-31,-7];
