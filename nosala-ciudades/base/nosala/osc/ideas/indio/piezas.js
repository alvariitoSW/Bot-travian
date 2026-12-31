// EL JUEGO DE PIEZAS INDIAS. Cada módulo es una o varias piezas por material: _m muro (ladrillo y revoco) · _p piedra · _w madera hecha piedra · _b tierra.
// Distancias en metros, locales; +z fachada, y=0 suelo. node hornea.mjs ./piezas.js 'i_ind_casaA_.*'
import {abs,min,max,sqrt,H,sin,cos,atan2,PI,floor,round,exp,sign,cl,lp,ss,ru,dado,une,quita,cj,c2,cap,el,alm,rep,herr,marco,abanico,pilar,barand,tinaja,HU,cuerpo,dq} from './base.js';
export const piezas={};export const HUELLA={};
const mete=(n,o,{ao=[.25,.8,2.2],huella}={})=>{const F=Object.values(o).map(z=>z.f),oc=p=>{let d=9;for(const f of F)d=min(d,f(p));return d};if(huella)HUELLA[n]=huella;for(const k in o){const z=o[k];piezas['i_ind_'+n+'_'+k]={suelo:0,ao,oc,...z,f:k==='m'&&!z.crudo?gasta(z.f):z.f,franja:k==='m'?(p=>[0,0,pela(z,p)]):z.franja||(()=>[0,0,0])}}};
// el muro viejo: bultos anchos y mordiscos en los cantos
const gasta=f=>p=>{const d=f(p);if(d>.3||d<-.3)return d;const[x,y,z]=p;return d+.050*ru(x*.7,y*.7,z*.7)+.030*ru(x*2.3+5,y*3.1,z*2.3)};
// cuánto ladrillo asoma: cantos, pie del muro y remate roto
const pela=(z,p)=>{const f=z.f,q=.045,[x,y,k]=p,gx=f([x+q,y,k])-f([x-q,y,k]),gy=f([x,y+q,k])-f([x,y-q,k]),gz=f([x,y,k+q])-f([x,y,k-q]),l=H(gx,gy,gz)||1,e=.17,c=cl((f([x-gx/l*e,y-gy/l*e,k-gz/l*e])+e)/e);return cl(.05+.62*c+.42*ss(1.0,.1,y)+(gy/l>.6?.05:0)+(z.mas?z.mas(x,y,k):0))};
const az=(k,s=1)=>ru(k*7.3+s*3.1,s*5.7,k*1.9)+.5;
/** huecos: [x0,x1,y0,y1,z0,z1]. Resta los huecos y da sus dinteles y umbrales */
const resta=(d,V,x,y,z)=>{for(const v of V){const e=cj(x,y,z,v[0],v[1],v[2],v[3],v[4],v[5]);if(-e>d)d=-e}return d};
const dintel=(V,x,y,z)=>{let d=9;for(const v of V){if(v[6]===0)continue;const enX=v[5]-v[4]<v[1]-v[0]+.35&&v[6]!=='x';const a=enX?[v[0]-.28,v[1]+.28,v[4]+.06,v[5]-.12]:[v[0]+.12,v[1]-.12,v[4]-.28,v[5]+.28];d=min(d,cj(x,y,z,a[0],a[1],v[3]-.02,v[3]+.17,a[2],a[3],.02));if(v[2]<.3&&enX){for(const s of[v[0]+.06,v[1]-.06])d=min(d,cj(x,y,z,s-.09,s+.09,v[2],v[3],v[4]+.12,v[5]-.18,.02))}}return d};
/** fila de cabezas de viga en las caras ±z de un cuerpo. modo 1: la viga; 0: el agujero */
const vigas=(b,x,y,z,modo,s=.95,sal=.42,ca=3)=>{const[x0,x1,z0,z1]=b.q,yy=b.y+b.h-.40;if(abs(y-yy)>.6)return 9;const c=(x0+x1)/2,n=(x1-x0)/2-.35,k=round(cl(x-c,-n,n)/s),u=x-c-k*s,r=sqrt(u*u+(y-yy)**2);let d=9;for(const[q,g,m]of[[z1,1,1],[z0,-1,2]]){if(!(ca&m))continue;const w=(z-q)*g,hay=az(k+q,b.y+2)<.72;if(modo){if(hay)d=min(d,max(r-.085,w-sal*(.7+.6*az(k,q)),-w-.35))}else d=min(d,max(r-.105,-w-.36,w-.3))}return d};
/** tierra amontonada contra el muro: un faldón que muere en el suelo */
const faldon=(Q,h=.46,a=1.9)=>({f:([x,y,z])=>{let d=9;for(const q of Q)d=min(d,dq(q,x,z));const t=h*(1-ss(-.1,a,d))**1.5*(1+.9*ru(x*.6,1,z*.6))-.07*ss(.5,a,d)-.02;return max((y-t)*.8,-y-.35,d-a,-d-.6)},caja:[min(...Q.map(q=>q[0]))-a-.2,max(...Q.map(q=>q[1]))+a+.2,-.5,h+.5,min(...Q.map(q=>q[2]))-a-.2,max(...Q.map(q=>q[3]))+a+.2],paso:.14,tris:900,suelo:null});
const cajaDe=(q,y1,m=.6,y0=-1.3)=>[q[0]-m,q[1]+m,y0,y1,q[2]-m,q[3]+m];
/** escalera de obra pegada a un muro: sube en +z. x0,x1 ancho; z0 pie; h alto */
const esc=(x,y,z,x0,x1,z0,h,hu=.30,ta=.25)=>{const n=round(h/ta),k=cl(floor((z-z0)/hu)+1,0,n);return max(cj(x,y,z,x0,x1,-1.2,h+.02,z0,z0+n*hu+.9),(y-min(k,n)*h/n)*.75)};

// ───────── CASAS ─────────
{ // A · la de Taxila: dos cuerpos que no casan, altillo atrás, escalera por fuera
 const B=[{q:[-4.6,1.1,-4.1,3.0],y:0,h:3.5},{q:[.7,4.7,-3.3,4.2],y:0,h:3.05},{q:[-4.3,-.3,-3.8,.9],y:3.5,h:2.8}];
 const V=[[1.9,3.05,0,2.15,3.5,4.6],[3.6,4.1,1.35,2.2,3.5,4.6],[-3.7,-3.1,1.5,2.4,2.3,3.4],[-1.9,-1.3,1.4,2.3,2.3,3.4],[-.75,-.2,1.9,2.3,2.3,3.4],[-2.3,-1.25,3.6,5.65,.3,1.4],[-3.7,-3.2,4.7,5.5,.3,1.4],[-5,-4,1.5,2.3,-2.4,-1.8,'x'],[-5,-3.8,4.7,5.5,-2.2,-1.5,'x'],[-5,-4,1.5,2.4,.6,1.2,'x'],[4.2,5.2,1.5,2.3,1.6,2.2,'x'],[-1,1.6,0,2.1,-1.2,-.1,0],[-.8,.2,4.8,5.5,-2.6,-1.9,'x'],[-2.6,-1.9,1.5,2.4,-4.6,-3.6]];
 const f=([x,y,z])=>{let d=9;for(const b of B)d=min(d,max(cuerpo(b,x,y,z),-vigas(b,x,y,z,0)));d=resta(d,V,x,y,z);return min(d,esc(x,y,z,4.65,5.75,-2.9,3.05))};
 const w=([x,y,z])=>{let d=dintel(V,x,y,z);for(const b of B)d=min(d,vigas(b,x,y,z,1));return d};
 const Q=[-4.6,4.7,-4.1,4.2];mete('casaA',{m:{f,caja:cajaDe([-4.6,5.7,-4.1,4.2],7.2),paso:.11,tris:6500},w:{f:w,caja:cajaDe(Q,6.6,1,-.1),paso:.06,tris:1500},b:faldon([B[0].q,B[1].q,[4.6,5.7,-2.9,3.4]])},{huella:[10,8.6]})}
{ // B · la del balcón: alta, estrecha, asomada al agua
 const B=[{q:[-3.4,3.4,-3.9,3.1],y:0,h:3.6},{q:[-3.3,3.3,-3.8,3.0],y:3.6,h:3.1},{q:[-3.2,.4,-3.7,-.4],y:6.7,h:2.5}];
 const V=[[-.6,.6,0,2.2,2.4,3.5],[-2.6,-1.9,1.5,2.4,2.4,3.5],[1.8,2.5,1.5,2.4,2.4,3.5],[-1.9,-.8,3.75,5.9,2.3,3.5],[.7,1.8,3.75,5.9,2.3,3.5],[-1.6,-.6,6.8,8.8,-1,0],[2.8,3.9,1.6,2.4,-1.4,-.7,'x'],[2.8,3.9,4.9,5.7,-2.2,-1.5,'x'],[2.8,3.9,4.9,5.7,.4,1.1,'x'],[-3.9,-2.8,4.9,5.7,-.6,.1,'x'],[-3.9,-2.8,1.6,2.4,-2.2,-1.5,'x'],[-1.5,-.8,4.9,5.7,-4.3,-3.3],[1.2,1.9,1.6,2.4,-4.3,-3.3],[1.2,1.9,4.9,5.7,-4.3,-3.3]];
 B[2].roto=(x,z)=>9.2+.4*ru(x,1,z)-2.6*ss(-.2,1.4,x+.4*ru(z,2,x));
 const f=([x,y,z])=>{let d=9;for(const b of B)d=min(d,max(cuerpo(b,x,y,z),-vigas(b,x,y,z,0,.95,.4,b.y?3:2)));return resta(d,V,x,y,z)};
 // balcón de 5,6 × 1,5 con cuatro postes, tornapuntas y barandilla de tres travesaños
 const w=([x,y,z])=>{let d=min(dintel(V,x,y,z),vigas(B[0],x,y,z,1,.95,.4,2),vigas(B[1],x,y,z,1));if(z<2.4||z>5||y<1.8||y>6.9)return d;const X=rep(x,1.8,-2,1)-(x>1.8*1.5?0:0);
  const px=x-cl(round((x+2.7)/1.8),0,3)*1.8+2.7;d=min(d,cj(x,y,z,-2.95,2.95,3.52,3.68,2.9,4.55,.02));d=min(d,cj(rep(x,.6,-4,4),y,z,-.08,.08,3.34,3.52,2.7,4.75,.01));
  d=min(d,max(c2(px,z-4.38,-.085,.085,-.085,.085),3.6-y,y-6.28));d=min(d,max(H(px,z-4.38,(y-4.95)*1.0)-.15,abs(px)-.12));
  d=min(d,cap(px,y,z,[0,3.4,4.3],[0,2.2,3.05],.085));d=min(d,cj(x,y,z,-3.05,3.05,6.22,6.42,4.24,4.54,.03));d=min(d,barand(x,y-3.68,z-4.38,1.0,.9,2.75));
  d=min(d,max(abs((y-6.42)-(4.54-z)*.42)-.05,-(z-2.9),z-4.95,abs(x)-3.2,-cl((ru(x*.8+3,1,z*.8)-.12)*3,-.2,.3)));for(const s of[-2.86,2.86])d=min(d,barand(z-3.7,y-3.68,x-s,1.0,.75,.6));return d};
 mete('casaB',{m:{f,caja:cajaDe(B[0].q,10),paso:.11,tris:6500,mas:(x,y)=>.35*ss(7.4,8.6,y)},w:{f:w,caja:[-3.6,3.6,-.1,9.3,-4.6,5.1],paso:.052,tris:5200},b:faldon([B[0].q])},{huella:[7,7]})}
{ // C · la casa mayor: porche de postes, sala en alto con su gran arco de herradura, bóveda de quilla con tinajas y el ojo de aire al fondo del arco
 const X=4.5,Y1=4.3,Y2=6.7,R=4.15,YC=Y2+1.35,Z0=-6,Z1=4.2,r=2.35,yc=Y2+1.15,b=1.55;
 const B=[{q:[-X,X,Z0,Z1],y:0,h:Y1,pre:0},{q:[-X+.1,X-.1,Z0+.1,Z1-.9],y:Y1,h:Y2-Y1,sin:1,pre:.1}],T={q:[-X-.9,X+.9,Z1-.4,Z1+3.1]};
 const V=[[-.8,.8,0,2.6,3.4,4.8],[-3.1,-2.3,1.6,2.6,3.4,4.8],[2.3,3.1,1.6,2.6,3.4,4.8],[-X-.6,-X+.7,1.6,2.5,-4,-3.2,'x'],[-X-.6,-X+.7,1.6,2.5,-.6,.2,'x'],[X-.7,X+.6,1.6,2.5,-3.6,-2.8,'x'],[X-.7,X+.6,1.6,2.5,.4,1.2,'x'],[X-.9,X+.6,Y1+.5,Y1+1.8,-3.6,-2.9,'x'],[X-.9,X+.6,Y1+.5,Y1+1.8,-.8,-.1,'x'],[-X-.6,-X+.9,Y1+.5,Y1+1.8,-3.6,-2.9,'x'],[-X-.6,-X+.9,Y1+.5,Y1+1.8,-.8,-.1,'x']];
 const roto=(x,y,z)=>H((x-3.1)*.9,(y-10.6)*.8,(z+3.1)*.75)-1.9+1.1*ru(x*1.1,y*1.1,z*1.1); // un boquete en la bóveda
 const f=([x,y,z])=>{let d=9;for(const c of B)d=min(d,cuerpo(c,x,y,z));
  // cáscara de la bóveda y los dos testeros
  if(y>Y2-.6){const h=herr(x,y-YC,R,9),s=max(abs(h+.15)-.15,Y2-y,Z0-.5-z,z-Z1+.55);d=min(d,max(s,-roto(x,y,z)));
   const t=max(h+.2,Y2-.2-y);d=min(d,max(t,abs(z-Z1+1.35)-.2),max(t,abs(z-Z0-.3)-.2))}
  d=max(d,-max(herr(x,y-yc,r,b),abs(z-Z1+1.3)-1)); // el hueco del arco
  d=max(d,-max(alm(x,y-yc-.35,1.75,.58),abs(z-Z0-.4)-1.2)); // el ojo del testero de atrás
  // azotea del porche
  d=min(d,cj(x,y,z,T.q[0],T.q[1],3.5,3.86,T.q[2],T.q[3],.05));return resta(d,V,x,y,z)};
 const w=([x,y,z])=>{let d=dintel(V,x,y,z);const n=5;
  // postes del porche
  if(z>Z1&&y<5.2){const px=x-cl(round((x+4.6)/2.3),0,4)*2.3+4.6;d=min(d,pilar(px,y,z-6.75,3.3,.21));d=min(d,cj(x,y,z,-5.25,5.25,3.24,3.52,6.5,7.0,.03),cj(px,y,z,-.55,.55,3.02,3.26,6.55,6.95,.05));
   d=min(d,barand(x,y-3.84,z-7.05,1.12,1.02,5.1));for(const s of[-5.15,5.15])d=min(d,barand(z-5.7,y-3.84,x-s,1.12,1.02,1.3))}
  // el arco: marco, abanico de vigas y reja baja
  if(y>Y1&&z>1){const Z=z-(Z1-1.1);d=min(d,max(marco(x,y-yc,r,b,.42),-Z-.2,Z-.62),max(marco(x,y-yc,r+.55,b+.0,.2),-Z-.2,Z-.42),max(abanico(x,y-yc,r,15),-Z-.55,Z-.80));d=min(d,max(c2(x,y-yc,-r*.86,r*.86,-b*.10,.12),-Z-.1,Z-.22)*1);
   const q=rep(x,.72,-2,2);d=min(d,max(c2(q,Z-.05,-.08,.08,-.08,.08),yc-b-y,y-yc-.05));for(const yy of[yc-1.25,yc-.95])d=min(d,max(el(1e-9,y-yy,Z-.05,1,.09,.05),abs(x)-1.85))}
  // costillas de la bóveda (se ven en el alero y en el boquete), correas y tinajas en la cumbrera
  if(y>Y2-.5){const h=herr(x,y-YC,R,9);const q=rep(z+.9,1.15,-5,4);d=min(d,max(abs(h+.44)-.13,abs(q)-.085,Y2-y));d=min(d,max(abs(h+.02)-.12,abs(z-Z1+.42)-.14,Y2-y),max(abs(h+.02)-.12,abs(z-Z0+.42)-.14,Y2-y));
   if(y>YC+R){const k=round(cl(z+.9,-3.6,3.6)/1.8);if(k!==-1)d=min(d,tinaja(x,y-YC-1.20*R+.02,z+.9-k*1.8,.85))}}return d};
 const p=([x,y,z])=>{let d=cj(x,y,z,-5.6,5.6,-1.3,.30,4.0,7.5,.05);d=min(d,cj(x,y,z,-2,2,-1.3,.15,7.4,7.95,.04));return d};
 mete('casaC',{m:{f,caja:[-5.8,5.8,-1.3,14.4,-6.9,7.6],paso:.125,tris:9000,mas:(x,y,z)=>y>Y2?.10+.5*ss(1.2,.2,roto(x,y,z)):0},w:{f:w,caja:[-5.8,5.8,-.6,15.4,-6.9,7.5],paso:.065,tris:12000},p:{f:p,caja:[-5.8,5.8,-1.3,.5,3.8,8.1],paso:.12,tris:500},b:faldon([[-X,X,Z0,Z1]])},{huella:[10,13]})}
{ // D · la torre: ladrillo que se estrecha y un cuarto de madera hecha piedra que vuela por los cuatro lados
 const B=[{q:[-2.7,2.7,-2.7,2.7],y:0,h:7.6,pre:0}];const V=[[-.55,.55,0,2.1,2,3.4],[-.3,.3,3.4,4.3,2,3.4],[-.3,.3,5.6,6.5,2,3.4],[2,3.4,2.4,3.2,-.3,.3,'x'],[2,3.4,5.2,6,-.3,.3,'x'],[-3.4,-2,3.6,4.4,-.3,.3,'x'],[-.3,.3,4.4,5.2,-3.4,-2]];
 const f=([x,y,z])=>resta(max(cuerpo(B[0],x,y,z),-vigas({...B[0],h:4.2},x,y,z,0)),V,x,y,z);
 const w=([x,y,z])=>{let d=dintel(V,x,y,z);if(y<6.2)return d;const X=abs(x),Z=abs(z);d=min(d,cj(x,y,z,-3.3,3.3,7.62,7.84,-3.3,3.3,.02),cj(rep(x,.62,-5,5),y,z,-.09,.09,7.4,7.62,-3.55,3.55),cj(x,y,rep(z,.62,-5,5),-3.55,3.55,7.4,7.62,-.09,.09));
  const a=max(X,Z),e=min(X,Z);d=min(d,cap(e,y,a,[2.4,6.3,2.75],[2.4,7.4,3.25],.09));const px=rep(x,1.5,-2,2),pz=rep(z,1.5,-2,2);const po=min(max(c2(px,Z-3,-.11,.11,-.11,.11)),max(c2(pz,X-3,-.11,.11,-.11,.11)));d=min(d,max(po,7.7-y,y-10.3));d=min(d,Z>X?barand(x,y-7.84,Z-3,1.05,.75,3):barand(z,y-7.84,X-3,1.05,.75,3));d=min(d,max(cj(x,y,z,-3.15,3.15,10.05,10.3,-3.15,3.15),-(a-2.85)));
  // tejado de quilla corto, con sus dos herraduras
  const h=herr(x,(y-11.2),2.75,9);d=min(d,max(abs(h+.13)-.13,10.2-y,Z-3.75),max(h+.2,10.2-y,abs(Z-2.7)-.12,-max(herr(x,y-11.4,1.15,.8),-9)),max(marco(x,y-11.4,1.15,.8,.26),abs(Z-2.95)-.2),max(abs(h+.36)-.10,abs(rep(z,1,-3,3))-.07,10.2-y),max(abs(h)-.14,abs(Z-3.7)-.12,10.2-y));for(const s of[-1.4,0,1.4])d=min(d,tinaja(x,y-14.42,z-s,.75));return d};
 mete('casaD',{m:{f,caja:cajaDe(B[0].q,8.1),paso:.11,tris:3200},w:{f:w,caja:[-3.9,3.9,-.1,15.9,-3.95,3.95],paso:.06,tris:8500},b:faldon([B[0].q])},{huella:[5.6,5.6]})}
{ // E · ruina de patio: el muro muere en rampa
 const q=[-4.4,4.4,-4,4],B=[{q,y:0,h:4,sin:1,roto:(x,z)=>.5+3.1*cl(.42+.5*sin(atan2(z+1,x+1.5)*1.0+2.3)+.55*ru(x*.35+3,1,z*.35))+.28*ru(x*1.6,2,z*1.6)}],V=[[-.7,.7,-.1,2.2,3.4,4.6],[1.9,2.5,1.4,2.3,3.4,4.6],[-4.9,-3.8,1.4,2.3,-2,-1.3,'x'],[-2.4,-1.8,1.4,2.3,-4.6,-3.5]];
 const f=([x,y,z])=>{let d=cuerpo(B[0],x,y,z);const t=max(min(cj(x,y,z,.7,1.1,-1,3,-4,.6),cj(x,y,z,-4,1,-1,3,.3,.7)),(y-(.35+1.5*cl(.5-z*.12+ru(x*.6,4,z*.6))))*.7);d=min(d,t);return max(resta(d,V,x,y,z),-vigas({q,y:0,h:3.2},x,y,z,0))};
 const w=([x,y,z])=>min(max(vigas({q,y:0,h:3.2},x,y,z,1),y-B[0].roto(x,z)+.3),cap(x,y,z,[-3,.35,-1],[1.5,1.5,-3.4],.11),cap(x,y,z,[-2.6,.2,2.4],[.4,.35,-.6],.10),(()=>{/* el dintel se cayó: una punta en el umbral, la otra en la tierra de fuera */const c=cos(.42),e=sin(.42),X=x*.94+(z-4.6)*.34,Z=(z-4.6)*.94-x*.34,Y=y-.42;return cj(X*c+Y*e,Y*c-X*e,Z,-1.05,1.05,-.1,.1,-.2,.2,.03)})());
 mete('ruinaE',{m:{f,caja:cajaDe(q,4.6),paso:.10,tris:4200,mas:(x,y,z)=>.42*ss(1.2,.1,B[0].roto(x,z)-y)},w:{f:w,caja:cajaDe(q,4.2,.8,0),paso:.06,tris:700},b:{...faldon([q],.7,1.7),f:([x,y,z])=>{const d=dq(q,x,z),t=(.62*(1-ss(-.2,1.7,d))+(d<0?.25*ss(-2.6,-.3,d):0))*(1+1.1*ru(x*.7,1,z*.7))-.05;return max((y-t)*.8,-y-.35,d-1.7)}}},{huella:[8.8,8]})}
{ // F · solo queda en pie la fachada, con su herradura abierta al cielo
 const q=[-3.6,3.6,-3.6,3],r=1.7,yc=4.6,ro=(x,z)=>z>2?7.6-.35*abs(x)**1.45*(x>0?1.25:.8)+.5*ru(x*1.3,1,z):max(.45,4.4-1.1*(3-z)+.7*ru(x*.8,3,z*.8)),B={q,y:0,h:8,sin:1,roto:ro},V=[[-.65,.65,-.1,2.2,2.4,3.6],[-2.6,-2,1.4,2.2,2.4,3.6]];
 const f=([x,y,z])=>resta(max(cuerpo(B,x,y,z),-max(herr(x,y-yc,r,1.1),abs(z-3)-1),-vigas({q,y:0,h:3.5},x,y,z,0)),V,x,y,z);
 const w=([x,y,z])=>{const Z=z-3;let d=dintel(V,x,y,z);d=min(d,max(marco(x,y-yc,r,1.1,.34),-Z-.25,Z-.36,-(H(x-2.3,y-5.3)-.75)),max(abanico(x,y-yc,r,13),-Z-.5,Z-.45,x-1.1));return min(d,max(vigas({q,y:0,h:3.5},x,y,z,1,.95,.4,1)))};
 mete('ruinaF',{m:{f,caja:cajaDe(q,8.6),paso:.10,tris:3600,mas:(x,y,z)=>.4*ss(1,.1,ro(x,z)-y)},w:{f:w,caja:[-3.8,3.8,0,7.9,-4,3.9],paso:.055,tris:2200},b:faldon([q],.65,1.6)},{huella:[7.2,6.6]})}
{ // G · casa baja, con una pérgola de postes en la azotea
 const B=[{q:[-3.1,3.1,-3,2.8],y:0,h:3.1}],V=[[.5,1.6,0,2.1,2.2,3.4],[-2,-1.3,1.4,2.2,2.2,3.4],[-3.6,-2.5,1.5,2.3,-.8,-.2,'x'],[2.5,3.6,1.5,2.3,-1,-.4,'x']];
 const f=([x,y,z])=>resta(max(cuerpo(B[0],x,y,z),-vigas(B[0],x,y,z,0)),V,x,y,z);
 const w=([x,y,z])=>{let d=min(dintel(V,x,y,z),vigas(B[0],x,y,z,1));if(y<3)return d;const px=x-cl(round((x+2.5)/1.65),0,2)*1.65+2.5,pz=z-cl(round((z+2.4)/2.5),0,1)*2.5+2.4;d=min(d,max(c2(px,pz,-.09,.09,-.09,.09),3-y,y-5.5));if(x<1.3)d=min(d,cap(rep(x+2.5,.55,0,6)-2.5+2.5-0,y,z,[0,5.6,-3],[0,5.6,.9],.055),cap(x,y,z,[-2.9,5.48,-2.4],[1.2,5.44,-2.4],.08),cap(x,y,z,[-2.9,5.48,.1],[1.2,5.44,.1],.08));return d};
 mete('casaG',{m:{f,caja:cajaDe(B[0].q,4),paso:.10,tris:3200},w:{f:w,caja:cajaDe(B[0].q,5.9,.9,-.1),paso:.055,tris:2200},b:faldon([B[0].q])},{huella:[6.4,6]})}
// ───────── MUROS SUELTOS ─────────
{const ro=(x)=>.7+2.7*ss(3.6,-1.8,x+.9*ru(x*.6,1,2))+.35*ru(x*1.7,3,1),B={q:[-3.6,3.6,-.32,.32],y:0,h:4,sin:1};const f=([x,y,z])=>max(cj(x,y,z,-3.6,3.6,-1,4.4,-.32+.02*y,.32-.02*y,.06),(y-ro(x))*.65,-max(H(rep(x+.3,.95,-3,3)-.3,y-2.55)-.11,-1),-cj(x,y,z,-2.6,-1.95,1.2,2,-1,1),-(H(x-1.9,(y-.2)*1.3)-.62-.2*ru(x*2,y*2,1)));
 mete('muroA',{m:{f,caja:[-3.9,3.9,-1,4.4,-.7,.7],paso:.07,tris:1500,mas:(x,y)=>.55*ss(1.1,.1,ro(x)-y)},b:faldon([[-3.6,3.6,-.3,.3]],.5,1.2)})}
{const ro=(x,z)=>.6+3.4*exp(-((x+2.6)**2+(z+2.2)**2)/9)+.35*ru(x*1.5,1,z*1.5);const f=([x,y,z])=>max(min(cj(x,y,z,-2.9,2.9,-1,5,-2.5,-1.95,.06),cj(x,y,z,-2.9,-2.35,-1,5,-2.5,2.6,.06)),(y-ro(x,z))*.62,-max(H(rep(x,.95,-3,3),y-2.4)-.10,z+1.2),-cj(x,y,z,-.9,-.3,1.1,1.8,-3,-1));
 mete('muroB',{m:{f,caja:[-3.2,3.2,-1,4.8,-2.8,2.9],paso:.075,tris:1700,mas:(x,y,z)=>.55*ss(1.1,.1,ro(x,z)-y)},b:faldon([[-2.9,2.9,-2.5,-2],[-2.9,-2.4,-2.5,2.6]],.5,1.2)})}
{const f=([x,y,z])=>{const h=1.75+.18*ru(x*.8,1,1)-1.0*ss(1.1,2.3,x+.6*ru(x*2,1,4));return max(abs(x)-2.6,-y-1,sqrt(z*z+max(0,y-h+.24)**2)-.24-(y<h-.24?0:0),y-h)};mete('tapia',{m:{f,caja:[-2.8,2.8,-1,2.2,-.45,.45],paso:.07,tris:700,mas:(x,y)=>.3*ss(1.2,2.4,x)}})}
// ───────── EL MURO DEL OJO ───────── ladrillo en tres tablas, almendra de piedra con pétalos, cinco nichos de herradura y cinco caños
{const W=21,A=6.8,Bz=2.15,yo=9.1;const CR=x=>13.6-.012*x*x-2.4*ss(9.8,10.6,abs(x+.4))-2.3*ss(14.6,15.4,abs(x-.5))-1.2*ss(18,18.6,abs(x))+.5*ru(x*.5,1,1)+.35*ru(x*1.7,2,1)-1.6*ss(2.2,.4,H(x-12.4,0));
 const f=([x,y,z])=>{const t=y<4.2?0:y<11.2?.45:.8;let d=cj(x,y,z,-W+t*.5,W-t*.5,-3,16,-1.4+t*.3,1.65-t,.08);for(const s of[-15.2,-9.2,9.2,15.2])d=min(d,cj(x,y,z,s-1.25+y*.03,s+1.25-y*.03,-3,11,0,2.9-y*.09,.1));
  d=max(d,(y-CR(x))*.75);const e=alm(x,y-yo,A,Bz);d=max(d,-e);
  const q=rep(x,2.35,-4.7,4.7);d=max(d,-max(herr(q,y-3.35,.72,.75),-(z-.95)));for(const s of[-12.2,-6.1+0,12.2])d=max(d,-max(herr(x-s,y-6.6+(abs(s)<7?9:0),.95,.9),-(z-.7)));d=max(d,-max(H(rep(x,1.5,-14,14),y-11.55)-.13,-(z-.3)));d=max(d,-max(H(rep(x,1.5,-14,14),y-5.55)-.12,-(z-.3),A*.0+ (abs(x)<8.2?1:-1)));return d};
 const p=([x,y,z])=>{const e=alm(x,y-yo,A,Bz);let d=max(abs(e-.42)-.42,z-1.75,-z-1.35);d=min(d,max(abs(e-1.12)-.2,z-1.55,-z-1.2));
  // pétalos alrededor
  if(abs(e-.5)<1.2&&z>.6){const u=rep(x,.62,-12,12);d=max(d,-max(H(u,(e-.18)*.9)-.20,1.55-z))}
  d=min(d,cj(x,y,z,-W-.1,W+.1,4.15,4.5,.6,1.95,.05),cj(x,y,z,-W*.98,W*.98,11.15,11.4,.4,1.35,.05));d=max(d,(y-CR(x)-.1));
  // los caños: cabeza de elefante de perfil hundido, trompa que vierte
  d=min(d,cj(x,y,z,-6.3,6.3,2.35,2.62,1.2,2.05,.04));return d};
 mete('ojo',{m:{f,caja:[-21.6,21.6,-3,14.8,-1.9,3.2],paso:.15,tris:9000,mas:(x,y)=>.16+.40*ss(1.6,.2,CR(x)-y)},p:{f:p,caja:[-21.8,21.8,1.8,14.6,-1.6,3.4],paso:.10,tris:12000,franja:(p,n)=>n[2]>.7&&p[1]>4.1&&p[1]<4.55?[p[0],4.3+(4.5-p[1])*2.2,.8]:[0,0,0]}},{ao:[.4,1.4,3.5]})}
{ // cabeza de elefante de un caño: frente de dos bultos, orejas abiertas, colmillos y trompa anillada que se vuelve al final y vierte. Origen: (0; 3,45; 1,6) del muro
 const TR=[[-.02,.62,.29],[-.40,1.00,.255],[-.86,1.16,.215],[-1.10,1.38,.18],[-1.06,1.62,.165]];
 const f=([x,y,z])=>{const k=abs(x);let d=el(x,y-.10,z-.22,.47,.58,.58);d=une(d,el(k-.20,y-.50,z-.30,.25,.27,.30),.10);d=une(d,el(k-.22,y+.12,z-.55,.20,.24,.24),.10);
  // orejas: anchas arriba, en punta abajo, despegadas de la cabeza, con el borde vuelto hacia delante
  {const S=.80,u=(k-.62)/S,v=(y-.02)/S,zz=z-.04-.55*max(0,k-.42);const q=(r)=>{const c=sqrt(u*u+(v-.14)**2)-r,t=cl(((u-.02)*-.22+(v-.10)*-.66)/.484);return une(c,sqrt((u-.02+.22*t)**2+(v-.10+.66*t)**2)-(r-.27*t*r/.34),.06)};const e0=q(.33)*S;let e=max(e0,abs(zz)-.045);e=min(e,sqrt((e0+.02)**2+(zz-.03)**2)-.05);e=max(e,.28-k);d=une(d,e,.04);d=max(d,-(sqrt((k-.455-.05*y)**2+(z-.30)**2)-.05))}
  for(let i=0;i<4;i++){const a=TR[i],b=TR[i+1];d=une(d,cap(x,y,z,[0,a[0],a[1]],[0,b[0],b[1]],a[2]+(i?.016*cos((y*.9-z*.5)*48):0),b[2]),.10)}
  d=max(d,-cap(x,y,z,[0,-1.09,1.50],[0,-1.02,1.90],.092));
  d=min(d,cap(k,y,z,[.25,-.22,.62],[.33,-.60,.86],.085,.07),cap(k,y,z,[.33,-.60,.86],[.30,-.80,1.16],.07,.03));
  d=max(d,-max(alm(z-.62,(y-.14)-.25*(z-.62),.13,.055),.30-k,k-.60));return d};
 mete('elefante',{p:{f,caja:[-1.45,1.45,-1.4,.95,-.35,1.95],paso:.034,tris:5200}},{ao:[.15,.4,1.0]})}
// ───────── PIEDRA Y MADERA HECHA PIEDRA ─────────
{ // columna de campana: basa, fuste liso, loto vuelto, sogas y losa con gansos solo insinuados
 const f=h=>([x,y,z])=>{const l=H(x,z),a=atan2(x,z);let d=max(l-(.40-.10*y/h),y-h,-y-.5);d=min(d,cj(x,y,z,-.72,.72,-.6,.26,-.72,.72,.04),H(max(0,l-.45),y-.36)-.12);const t=y-h;if(t>-.4&&t<1.7){const pe=.045*abs(cos(a*8)),r=.30+.34*ss(.95,.12,t)**1.0*(1-.25*ss(.15,-.02,t))+pe*ss(1,.3,t);d=min(d,max(l-r,-t+.0,t-.95)*.8);d=min(d,H(l-.33,t-1.02)-.07,max(l-.36,abs(t-1.16)-.10),cj(x,y,z,-.62,.62,h+1.26,h+1.55,-.62,.62,.03))}return d};
 const h=4.6;mete('columna',{p:{f:f(h),caja:[-.95,.95,-.6,6.4,-.95,.95],paso:.045,tris:3000,franja:(p,n)=>p[1]>h+1.27&&abs(n[1])<.5?[(abs(n[0])>abs(n[2])?p[2]:p[0])*1.6,3.1+(h+1.56-p[1])*3.4,.9]:[0,0,0]}});
 const g=f(h),R=([x,y,z])=>max(g([x,y,z]),(y-2.6-.5*x-.25*ru(x*3,1,z*3))*.8);mete('columnaR',{p:{f:R,caja:[-.95,.95,-.6,3.2,-.95,.95],paso:.05,tris:900}});
 const c=f(0),T=([x,y,z])=>{const s=sin(1.25),k=cos(1.25),Y=y-.55;return max(c([x,Y*k+z*s+.55,z*k-Y*s]),0-.2-(Y*k+z*s+.55)) };mete('capitel',{p:{f:T,caja:[-1,1,-.5,1.6,-1.2,2.2],paso:.05,tris:1600}})}
{ // barandilla de calle: tres postes de ocho caras con botón de loto, tres travesaños en lenteja y remate redondo
 const f=(rota)=>([x,y,z])=>{let d=barand(x,y,z,1.55,1.05,1.6);if(rota)d=max(d,min(y-.62-.25*x+.25*ru(x*3,y*2,1),x+.55+.3*ru(y*3,1,2)));return d};
 mete('baranda',{w:{f:f(0),caja:[-1.9,1.9,-.6,1.8,-.35,.35],paso:.035,tris:2200}});mete('barandaR',{w:{f:f(1),caja:[-1.9,1.9,-.6,1.8,-.35,.35],paso:.035,tris:1500}})}
{const f=([x,y,z])=>{let d=pilar(x,y,z,3.4,.21);d=min(d,cj(x,y,z,-.7,.7,3.3,3.58,-.2,.2,.05),max(el(x,y-3.22,z,.55,.25,.18),-1));return d};mete('poste',{w:{f,caja:[-.85,.85,-.6,3.7,-.35,.35],paso:.04,tris:1100}})}
{ // hilera de troncos hechos piedra, para la orilla
 const f=([x,y,z])=>{const k=round(cl(x,-1.9,1.9)/.34),u=x-k*.34,h=.25+.55*az(k,4)+(az(k,9)>.85?.9:0),i=(az(k,2)-.5)*.10;return max(H(u-i*y*.3,z-(az(k,6)-.5)*.10)-.155-.012*cos(atan2(u,z)*7),y-h-.12*u,-y-2.6)*.9};mete('troncos',{w:{f,caja:[-2.2,2.2,-2.6,2,-.3,.3],paso:.05,tris:460}})}
{ // escalinata al agua: 5 m de ancho, baja 3,3; antepechos con bola de loto
 const N=11,ta=.30,hu=.36,f=([x,y,z])=>{const k=cl(floor(z/hu)+1,0,N),d=max(cj(x,y,z,-2.6,2.6,-5,.06,-1.2,N*hu+.9),(y+k*ta-.06+.03*ru(x*1.1,k,1))*.75);let r=9;for(const s of[-2.95,2.95]){r=min(r,cj(x,y,z,s-.38,s+.38,-5,.34,-.7,.75,.05),cj(x,y,z,s-.36,s+.36,-5,-1.16,.6,2.4,.05),cj(x,y,z,s-.34,s+.34,-5,-2.5,2.3,4.4,.05));r=min(r,el(x-s,y-.52,z-.02,.30,.27,.30))}return min(d,r)};mete('escalinata',{p:{f,caja:[-3.5,3.5,-4.3,1,-1.3,5.1],paso:.07,tris:3600,suelo:null}})}
{ // estanque escalonado de 15 × 15: tres terrazas y pirámides de peldaños en cada lado
 const f=([x,y,z])=>{const a=abs(x),b=abs(z),m=max(a,b),t=min(a,b);const dt=7.6-m;/* hacia dentro */let h;const ter=[[0,0],[1.1,-1.5],[2.2,-3.0],[3.3,-4.5]];let k=min(3,floor(max(0,dt)/1.1+.0001));h=dt<0?0:-1.5*k;/* escalerillas gemelas en cada escalón, en pirámide */
  if(dt>=0){const rel=dt-1.1*k;const L=t-(k%2?1.6:0),q=abs(((abs(L)+1.6)%3.2)-1.6);if(k<4&&rel<1.1){/* sube desde esta terraza a la de arriba */const st=floor(q/.27),hh=-1.5*(k-1)-(st+1)*.25;if(k>0&&rel<.42&&hh>h)h=hh}}
  return max((y-h)*.55,-y-5.2,m-8.4)};
 const g=p=>{const[x,y,z]=p;return max(f(p),0-9)};mete('estanque',{m:{f:g,crudo:1,caja:[-8.6,8.6,-5.3,.4,-8.6,8.6],paso:.105,tris:12000,suelo:null,mas:()=>.55},p:{f:([x,y,z])=>{const m=max(abs(x),abs(z));return max(abs(m-7.95)-.42,abs(y-.10)-.10)-.02},caja:[-8.6,8.6,-.2,.4,-8.6,8.6],paso:.12,tris:900,suelo:null}})}
{ // puente de losas: dos ménsulas de tres hiladas, un pie de troncos en medio y tres losas largas. Luz 10
 const h=L=>({m:{f:([x,y,z])=>{const k=abs(z);let d=9;for(let i=0;i<4;i++)d=min(d,cj(x,y,k,-1.75,1.75,-.75-i*.42,-.34-i*.42,L/2-1.6+i*.42,L/2+1.2,.03));return min(d,cj(x,y,k,-1.75,1.75,-6,-1.9,L/2-.05,L/2+1.2,.04))},caja:[-2,2,-5,.2,-L/2-1.4,L/2+1.4],paso:.10,tris:1200,suelo:null,mas:()=>.6},
  p:{f:([x,y,z])=>{const k=cl(round(z/(L/3+.2)),-1,1),a=k*(L/3+.2),i=k*.02,X=rep(x,1.05,-1,1);let d=max(cj(X,y-i*0,z-a,-.505,.505,-.36,.02+.05*ru(round(x/1.05)*3+k,1,1),-L/6-.08,L/6+.08,.04),abs(x)-1.56);d=min(d,cj(x,y,z,-1.9,1.9,-.66,-.38,-.35,.35,.05),max(9));return d},caja:[-2.1,2.1,-.8,.3,-L/2-.9,L/2+.9],paso:.075,tris:1500,suelo:null},
  w:{f:([x,y,z])=>{const X=rep(x,1.4,-1,1);let d=max(H(X,z)-.21-.02*cos(atan2(X,z)*8),y+.6,-y-6);for(const s of[-1.60,1.60]){let q=barand(z,y,x-s,1.05,.95,4.75);if(s>0)q=max(q,z-1.2+.4*ru(y*3,1,1));d=min(d,q)}return d},caja:[-2,2,-5,1.2,-L/2-.6,L/2+.6],paso:.05,tris:4200,suelo:null}});
 mete('puente10',h(10.4));const q=h(6);q.w={...q.w,f:([x,y,z])=>{let d=9;for(const s of[-1.60,1.60]){let q=barand(z,y,x-s,1.05,.95,2.85);if(s<0)q=max(q,-z-.8+.4*ru(y*3,1,1));d=min(d,q)}return d},tris:2600};mete('puente6',q)}
{ // horno de ladrillo: panza baja, boca en arco apuntado por hiladas, chimenea rota y ladrillos sin recoger
 const f=([x,y,z])=>{const l=H(x,z),r=2.7*sqrt(max(0,1-(max(y,0)/4.6)**2))+.0;let d=max((l-max(r,.75))*.8,y-4.35-.4*ru(x*2,1,z*2),-y-.8);d=max(d,-max((l-max(r,.75)+.5)*.8,-y+.1,y-3.4),-(max(l-.42,3-y)));const b=max(abs(x)-.7+max(0,y-1.0)*.62,y-2.1,-y-.1,-z);d=max(d,-b);for(const a of[.9,2.2,3.6,4.9]){const q=[sin(a)*2.5,cos(a)*2.5];d=max(d,-(H(x-q[0],y-.7,z-q[1])-.32))}return min(d,max(cj(x,y,z,-1.6,-.75,-.5,1.5,2.0,3.7,.05),y-1.4+.5*(z-2.4)),max(cj(x,y,z,.75,1.6,-.5,1.5,2.0,3.7,.05),y-1.2+.45*(z-2.4)))};
 mete('horno',{m:{f,caja:[-3.1,3.1,-.8,5,-3.1,4],paso:.085,tris:3600,mas:()=>.62},b:faldon([[-2.2,2.2,-2.2,2.2]],.45,1.5)})}
{ // montón de ladrillos y losas caídas
 const D=dado(77),K=[...Array(26)].map(()=>{const a=D()*6.3,r=sqrt(D())*1.5,g=D()*3.1;return[cos(a)*r,.05+(1.5-r)*.33*D()+.04,sin(a)*r*.8,cos(g),sin(g),(D()-.5)*.7,.14+.10*D()]}),f=([x,y,z])=>{let d=(y-.55*exp(-(x*x+z*z*1.4)/1.3)+.12-.16*ru(x*2,1,z*2))*.7;d=max(d,H(x,z*1.2)-1.9,-y-.3);for(const[a,b,c,u,v,t,l]of K){const X=(x-a)*u+(z-c)*v,Z=(z-c)*u-(x-a)*v,Y=y-b-X*t;const e=cj(X,Y,Z,-l*1.3,l*1.3,-.045,.045,-l*.8,l*.8,.01)*.85;if(e<d)d=e}return d};mete('escombro',{m:{f,crudo:1,caja:[-2.1,2.1,-.3,1,-1.9,1.9],paso:.045,tris:1500,mas:()=>.7}})}
{const f=([x,y,z])=>{let d=tinaja(x+.5,y+.03,z,1.15);d=min(d,tinaja(x-.42,y+.05,z+.25,.85));d=min(d,tinaja(x-.25,z-.62,y-.31,.8));return max(d,-min(max(H(x+.5,z)-.14,1-y)))};mete('tinajas',{b:{f,caja:[-1.2,1.2,-.1,1.4,-.7,1.8],paso:.04,tris:1300}})}
{ // compuerta de losa para el arrozal
 const f=([x,y,z])=>{let d=9;for(const s of[-.62,.62])d=min(d,cj(x,y,z,s-.13,s+.13,-.8,1.05,-.16,.16,.03));return min(d,cj(x,y,z,-1.0,1.0,1.02,1.2,-.18,.18,.03),cj(x,y,z,-.5,.5,-.6,.42+.1*x,-.04,.05,.02),cj(x,y,z,-1.5,1.5,-.8,.03,-.7,.7,.04))};mete('compuerta',{p:{f,caja:[-1.7,1.7,-.8,1.4,-.9,.9],paso:.045,tris:900}})}
// ───────── EL BANIANO QUE SE COME LA PARED ─────────
export const BAN={h:11.5};{const D=dado(4242),T=[],rai=(x,z,y0,r)=>{let a=[x,y0,z];const n=5;for(let i=1;i<=n;i++){const b=[x+(D()-.5)*.5,y0*(1-i/n)-(i===n?.5:0),z+(D()-.5)*.5];T.push([a,b,r*(.75+.12*i),r*(.75+.12*(i+1))]);a=b}for(let k=0;k<2;k++){const g=D()*6.3;T.push([[a[0],.25,a[2]],[a[0]+cos(g)*.9,-.15,a[2]+sin(g)*.9],r*1.1,r*.3])}};
 // tronco trenzado
 for(let i=0;i<11;i++){const a=i/11*6.283,R=.75+.25*D();let q=[cos(a)*R*1.5,-.3,sin(a)*R*1.25];for(let k=1;k<=5;k++){const g=a+k*.24,s=R*(1.25-.13*k),b=[cos(g)*s,k*1.0,sin(g)*s];T.push([q,b,.34-.02*k,.32-.02*k]);q=b}T.push([[cos(a)*R*1.3,.2,sin(a)*R*1.1],[cos(a)*(2.8+D()*1.5),-.25,sin(a)*(2.6+D())],.33,.10])}
 // ramas largas y tendidas
 BAN.puntas=[];for(let i=0;i<9;i++){const a=i/9*6.283+.3*D(),L=6.5+D()*4;let q=[cos(a)*.5,4.6,sin(a)*.5],r=.42;for(let k=1;k<=5;k++){const g=a+(D()-.5)*.45,b=[cos(g)*L*k/5,4.6+2.9*ss(0,3,k)+.5*D()+k*.32,sin(g)*L*k/5];T.push([q,b,r,r*.8]);r*=.8;q=b;if(k>=2)BAN.puntas.push([...b,k]);if(k>=2&&k<5){const c=g+(D()<.5?1:-1)*(.6+.5*D()),e=[b[0]+cos(c)*2.4,b[1]+1.1+D(),b[2]+sin(c)*2.4];T.push([b,e,r*.7,r*.35]);BAN.puntas.push([...e,5])}
   if(k>=2&&D()<.62)rai(b[0],b[2],b[1],.07+.09*D())}}
 // las que bajan por la pared (pared en z=-2,4…-1,8; x −4…4, alto 3,6)
 for(let i=0;i<13;i++){let x=-3.4+i*.55+D()*.2,q=[x*.45,4.3+D(),-1.2],r=.13+.13*D();const zz=-1.72;let b=[x,3.75,-1.95];T.push([q,b,r*1.1,r]);for(let k=0;k<5;k++){const y=3.0-k*.78,c=[x+(D()-.5)*.7,y,zz+.05*D()];T.push([b,c,r,r*=.93]);b=c;x=c[0];if(D()<.55)T.push([b,[x+(D()<.5?-1:1)*(.7+.5*D()),y-.55,zz],r*.6,r*.35])}T.push([b,[x+(D()-.5),-.3,zz+.6],r,r*.5])}
 for(let i=0;i<6;i++){let x=-2.6+i+D()*.4;T.push([[x,3.8,-2.1],[x+.3,3.3,-2.55],.14,.12],[[x+.3,3.3,-2.55],[x+.1,1.3,-2.6],.12,.09],[[x+.1,1.3,-2.6],[x-.2,-.3,-2.9],.09,.07])}
 for(const t of T){const[a,b,r,s]=t;t.c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];t.r=H(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2+max(r,s)+.05}
 const w=([x,y,z])=>{let d=3;for(const t of T){const c=t.c,e=H(x-c[0],y-c[1],z-c[2])-t.r;if(e>d+.12)continue;d=une(d,cap(x,y,z,t[0],t[1],t[2],t[3]),.12)}return d};
 const ro=x=>3.9-1.6*ss(2.2,4.2,abs(x+.6))+.4*ru(x*1.4,1,3);const m=([x,y,z])=>max(cj(x,y,z,-4.4,4.2,-1,4.6,-2.42,-1.85,.05),(y-ro(x))*.7,-max(herr(x-1.4,y-2.1,.85,2.4),-1),-cj(x,y,z,-3.1,-2.45,1.3,2.2,-3,-1),-(abs(x+.95+.35*ru(1,y*1.2,2)+.08*y)-.05-.03*y));
 mete('baniano',{w:{f:w,caja:[-11.5,11.5,-.6,10,-11.5,11.5],paso:.095,tris:15000,margen:2},m:{f:m,caja:[-4.7,4.5,-1,4.6,-2.8,-1.5],paso:.08,tris:1800,mas:(x,y)=>.4*ss(1,.1,ro(x)-y)}})}
// ───────── TRONCOS DE PALMERA ─────────
{const f=(h,r,cu)=>([x,y,z])=>{const t=cl(y/h),X=x-cu*t*t,l=H(X,z),R=r*(1.25-.45*ss(0,.14,t)-.18*t)+.022*max(0,cos(y*17+atan2(X,z)*1.0))+.12*ss(.9,1,t)*r;return max((l-R)*.8,y-h,-y-.5)};BAN.pal=[12,1.1];BAN.palB=[9.2,2.1];BAN.palC=[13.6,-.7];mete('palmiraB',{w:{f:f(9.2,.27,2.1),caja:[-.6,2.8,-.5,9.3,-.6,.6],paso:.06,tris:1000}});mete('palmiraC',{w:{f:f(13.6,.30,-.7),caja:[-1.4,.7,-.5,13.7,-.6,.6],paso:.06,tris:1200}});BAN.dat=[7.6,1.5];mete('palmira',{w:{f:f(12,.29,1.1),caja:[-.6,1.8,-.5,12.1,-.6,.6],paso:.06,tris:1100}});mete('datilera',{w:{f:f(7.6,.25,1.5),caja:[-.6,2.1,-.5,7.7,-.6,.6],paso:.06,tris:900}})}
// ───────── HIGUERA SAGRADA, sin altar ─────────
export const PIP={puntas:[]};{const D=dado(909),T=[];for(let i=0;i<8;i++){const a=i/8*6.283;T.push([[cos(a)*.35,2.4,sin(a)*.35],[cos(a)*(.95+.8*D()),-.25,sin(a)*(.95+.8*D())],.26,.12])}
 T.push([[0,.8,0],[.25,3.0,.1],.52,.42]);for(let i=0;i<7;i++){const a=i/7*6.283+.4*D(),L=3.2+1.6*D();let q=[.25,2.7+.3*D(),.1],r=.26;for(let k=1;k<=4;k++){const g=a+(D()-.5)*.5,b=[.25+cos(g)*L*k/4,2.9+k*(1.35-.12*k)*(i%2?1.05:.75),.1+sin(g)*L*k/4];T.push([q,b,r,r*.74]);r*=.74;q=b;if(k>1)PIP.puntas.push([...b,k])}}T.push([[.25,3,.1],[.1,6.2,.3],.33,.16],[[.1,6.2,.3],[.4,8.2,-.2],.16,.07]);PIP.puntas.push([.1,6.4,.3,3],[.4,8.2,-.2,4],[.9,7.4,.7,4],[-.8,7.3,-.4,4]);
 const w=([x,y,z])=>{let d=3;for(const t of T){const e=H(x-(t[0][0]+t[1][0])/2,y-(t[0][1]+t[1][1])/2,z-(t[0][2]+t[1][2])/2)-H(t[0][0]-t[1][0],t[0][1]-t[1][1],t[0][2]-t[1][2])/2-.6;if(e>d+.2)continue;d=une(d,cap(x,y,z,...t),.2)}return d};mete('pipal',{w:{f:w,caja:[-5.6,5.8,-.5,8.6,-5.6,5.8],paso:.085,tris:3200}})}
// tono 1: tablazón de tejado, oscura; 0: el resto
const tono=(n,[x,y,z])=>/casaD_w/.test(n)?(y>10.35&&abs(herr(x,y-11.2,2.75,9)+.10)<.17&&abs(z)<3.55?1:0):/casaB_w/.test(n)?(y>6.42&&z>2.9?1:0):0;
// la madera hecha piedra: ¿la veta va de pie o tumbada? (para el material)
for(const n in piezas)if(n.endsWith('_w')){const f=piezas[n].f,arb=/baniano|palmira|datilera|pipal|troncos/.test(n);piezas[n].franja=(p,m)=>{if(arb)return[1,0,1];const q=p.map((v,i)=>v-m[i]*.06),L=(i)=>{const a=[...q],b=[...q];a[i]+=.32;b[i]-=.32;return(f(a)<.02)+(f(b)<.02)};const y=L(1),h=max(L(0),L(2));return[y>h?1:0,tono(n,p),0]}}

{ // la puerta del muelle: dos pilares y dos vigas que se curvan y acaban en rizo
 const f=([x,y,z])=>{let d=9;for(const s of[-7.4,7.4]){const X=x-s;d=min(d,pilar(X*.42,(y+4)*.42,z*.42,4.4,.42)/.42*.9)}for(const[yy,h,L]of[[7.0,.62,9.6],[8.9,.5,9.0]]){const c=.55*(1-(x/9)**2),Y=y-yy-c;d=min(d,max(abs(Y)-h/2-.10*(1-min(1,abs(z)/.4)),abs(z)-.42,abs(x)-L));const k=abs(x)-L,v=sqrt(k*k+(Y-.10)**2);d=min(d,max(v-.62,abs(z)-.46));d=max(d,-max(abs(v-.36)-.05,.38-abs(z),-1))}
  const q=rep(x,2.1,-3,3);d=min(d,max(c2(q,z,-.2,.2,-.2,.2),7.1-y,y-9.2));for(const s of[-3.6,3.6])d=min(d,tinaja(x-s,y-9.45,z,1.1));return d};
 mete('portico',{w:{f,caja:[-10.6,10.6,-4.4,11.4,-1.1,1.1],paso:.085,tris:3000}})}
for(const n of['portico']){const f=piezas['i_ind_'+n+'_w'].f;piezas['i_ind_'+n+'_w'].franja=(p)=>[p[1]<6.4?1:0,0,0]}
