// El pino muerto que trajo el mar: tumbado en la arena, con el cepellón de raíces en alto, la corteza a medio caer y las ramas de arriba todavía tiesas. Cuatro, largas y rectas, son cuatro varas; el muñón gordo da leña.
//   const quita=cercaPino(M)      por dónde no se pasa (M.CIR); llámese antes de A.baraja(), que así el mar no deja nada encima
//   const p=pino(M,PZ.mat,hechas)   hechas = [números de lo ya cortado]. Una sola malla: una llamada
//   p.sitios = [{i,gorda,O,D,R,L}]  O = la muesca (mundo), D = hacia dónde sube la rama, R = grueso ahí, L = lo que cae
//   p.abre(i,b) pone el trozo fino donde se va a cortar, con la boca hacia b (mundo) · p.golpea(i,g) un tajo más (muesca.js) y rehace la malla · p.en(i,h,u) → el punto a la altura h y a u del eje, hacia la boca · p.fondo(i,h) → u hasta donde queda madera
//   p.tiembla(i,f) · p.vence(i,f,k) la va inclinando · p.corta(i) → {o (Group con el palo tumbado en +x y centrado), a, b (sus dos puntas, en el mundo)} · p.vara(i) → el palo solo · p.paso(dt) · p.tira()
import * as T from 'three';import {fb,cl,ss,lp} from './terreno.js';import {CAPA} from './pieles.js';import {bulto} from './bulto.js';import {talla,corte,deK} from './muesca.js';
const {sin,cos,PI,max,min,abs,hypot,sqrt,atan2,exp,tan}=Math,P2=2*PI,{corteza:COR,madera:MAD}=CAPA;
/** dónde está: el pie de las raíces, hacia dónde va el tronco (rad; 0 = +z) y cuánto mide. Paralelo a la orilla: se trabaja de espaldas a tierra, con el mar detrás de las ramas */
export const PINO={x:-22.4,z:-13.2,g:1.63,L:5.7};
const DX=sin(PINO.g),DZ=cos(PINO.g),MX=-DZ,MZ=DX; // D = a lo largo; M = hacia el mar
// t = a cuántos metros de las raíces · in = lo que se inclina hacia el mar · av = lo que tira hacia la copa · L = largo que cae · r = grueso en la muesca
const RAMAS=[{t:1.42,in:.22,av:.20,L:2.10,r:.0420,s:3},{t:2.34,in:.40,av:.30,L:1.05,r:.064,s:11,gorda:1},{t:3.12,in:.30,av:.09,L:2.20,r:.0430,s:5},{t:3.98,in:.17,av:.33,L:2.00,r:.0405,s:7},{t:4.86,in:.42,av:.24,L:1.85,r:.0390,s:9}];
// y las que no sirven: finas, secas, partidas. Son las que hacen que parezca un árbol: [t, ángulo alrededor (0 arriba), largo, grueso, hacia la copa]
const SECAS=[[1.0,5.75,.55,.013,.5],[1.75,.62,.80,.014,.55],[2.62,5.55,.70,.013,.7],[3.52,.95,.95,.015,.6],[3.62,5.35,.42,.012,.4],[4.40,5.70,.88,.013,.75],[4.52,1.15,.60,.012,.5],[5.22,5.95,.95,.013,.8],[5.42,.75,.70,.011,.9]];
export const ALTO=1.16; // a qué altura del suelo queda la muesca: por donde pasa el hacha sin agacharse, y se ve bien desde los ojos
const TR=2.02,TW=.22; // y en el tronco: dónde se le puede sacar leña, y medio ancho del trozo que se rehace
const rT=t=>lp(.275,.155,cl(t/PINO.L)**.9)+.20*exp(-(((t+.05)/.26)**2)),en=(t,m=0)=>[PINO.x+DX*t+MX*m,PINO.z+DZ*t+MZ*m];
const suma=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},osc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mz=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)];
const az=s=>{s=(s*7919+17)%2147483647||1;for(let i=0;i<3;i++)s=(s*16807)%2147483647;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
export function cercaPino(M){const L=[];for(let t=.15;t<PINO.L;t+=.42){const[x,z]=en(t);L.push([x,z,t<.4?.50:.30,1.45])}{const[x,z]=en(-.12);L.push([x,z,.62,1.45])}M.CIR.push(...L);return()=>{for(const c of L){const i=M.CIR.indexOf(c);if(i>=0)M.CIR.splice(i,1)}}}
// maderas: la que el mar ha lavado, gris; la de dentro, clara
const GRIS=[1.62,1.66,1.78],GRIS2=[1.20,1.12,1.08],NUEVA=[1.62,1.36,.98],CO1=[1.35,1.18,1.05],CO2=[.92,.86,.84];
export function pino(M,mat,hechas=[]){const q=bulto(),alt=M.alt,N=PINO.L,r0=az(5);
 // el eje sigue la arena, medio hundido
 const yE=(()=>{const H=[];for(let i=0;i<=30;i++){const t=-.4+i*(N+.8)/30;H.push(alt(...en(t))+rT(max(0,t))*.80)}for(let v=0;v<4;v++)for(let i=1;i<30;i++)H[i]=H[i]*.5+(H[i-1]+H[i+1])*.25;return t=>{const a=cl((t+.4)/(N+.8))*29.999,i=a|0;return lp(H[i],H[i+1],a-i)}})();
 const E=t=>{const[x,z]=en(t,.10*sin(t*.9+.4));return[x,yE(t),z]};
 const R_=(t,a)=>rT(t)*(1+.050*sin(3*a+t*1.3)+.035*sin(5*a-t*2+1)+.22*(fb(t*2.2+9,a*.9+3,3)-.40)*ss(-.1,.8,t))*(1+.14*cos(a*4+.7)*exp(-((t/.5)**2)));
 // a = 0 arriba, crece hacia el mar
 const pT=(t,a,r)=>{const e=E(t);return[e[0]+MX*sin(a)*r,e[1]+cos(a)*r,e[2]+MZ*sin(a)*r]},sue=(p)=>.42+.58*ss(-.02,.30,p[1]-alt(p[0],p[2]));
 // ---- el tronco pelado, y encima lo que le queda de corteza ----
 const pela=(t,a)=>ss(.36,.47,fb(t*.85+3,a*1.05+7,3)+.10*cos(a-2.6)-.05*ss(3.2,5.6,t)+.05*ss(1.2,0,t))*(1-ss(N-1.15+.75*fb(a*1.9+2,1.7,2),N-.45,t))*ss(.05,.5,t+.3*fb(a*2.1,9,2));
 q.capa(MAD);const NT=20,NA=14,X=Array.from({length:NT+1},(_,i)=>lp(-.10,N,(i/NT)**1.12)),cer=v=>X.reduce((b,x,i)=>Math.abs(x-v)<Math.abs(X[b]-v)?i:b,0),j0=cer(TR-TW),j1=cer(TR+TW);X[j0]=TR-TW;X[j1]=TR+TW;const iT=q.I.length;
 q.red(NA,NT,(u,v,j,i)=>{const a=u*P2,t=X[i],pu=i===NT?.16*(r0()-.35):0,r=R_(t,a)*(i===NT?.86:1),p=pT(t+pu,a,r),k=sue(p)*(.62+.72*fb(t*2.6,a*1.4+5,3))*(.80+.20*cos(a));return[p,[t/.62,u*2],osc(mz(GRIS2,GRIS,ss(.30,.62,fb(t*1.3+2,a*.8,2))*(.55+.45*cos(a))),k),[0,.05,0]]});
 {// por donde se partió: astillas grises y un corazón oscuro
  const e=E(N-.10);q.tapa([[e[0],e[1],e[2]],[.2,.2],[.42,.36,.32]],NA,j=>{const a=j/NA*P2,p=pT(N+.05+.14*sin(j*2.3)*sin(j*5.1),a,R_(N,a)*.80);return[p,[j*.12,.5],osc(GRIS,.72+.3*(j%3)/3),NADA_]},-1)}
 q.capa(COR);const iC=q.I.length,cua=[];{const NB=17,b0=Math.round((TR-TW-.06)/(N-.16)*NB),b1=Math.round((TR+TW-.06)/(N-.16)*NB),h=j=>j===b0?TR-TW:j===b1?TR+TW:lp(.06,N-.10,j/NB),bo=(t,a)=>cl((pela(t,a)-.16)*1.5);q.red(15,NB,(u,v,i,j)=>{const a=u*P2,t=h(j)+(j&&j<NB&&j!==b0&&j!==b1?.42*(fb((i%15)*3.1,j*2.7,2)-.4):0),b=min(1,bo(t,a)),ce=ss(.0,.6,b),su=fb(t*5+1,a*2.4,2),p=pT(t,a,R_(t,a)*1.0+.006+.020*ce*(.5+su)+.028*(1-ce)*(b>.02?1:0)*max(0,sin(a+1.2)));return[p,[t/.36,u*4.6,b>.9?2:.05+b*.75],osc(mz(CO2,CO1,su*1.3),sue(p)*(.70+.65*su)*(.82+.18*cos(a))),NADA_]},(i,j)=>{let k=0;for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]])k=max(k,bo(h(j+y),(i+x)/15*P2));if(k>.06&&j>=b0&&j<b1)cua.push(q.I.length);return k>.06})}
 // ---- las raíces: salen del pie en corona, se tuercen y se parten ----
 {const O=E(-.08),n=16,ra=az(23);q.capa(MAD);// el cepellón, con tierra pegada
  q.tapa([suma(O,[DX,0,DZ],-.20),[.1,.1],[.30,.22,.17]],NA,j=>{const a=j/NA*P2,p=pT(-.10,a,R_(-.10,a)*1.01);return[p,[j*.2,.8],osc([.62,.48,.38],.7+.4*ra()),[0,.1,0]]},-1);
  // dos coronas: las gordas, que se parten pronto, y una maraña de finas que cuelga
  const raiz=(p,d,L,R,m,w,s,tu)=>{const C=[[p,d]];for(let i=1;i<=m;i++){const k=i/m;d=un([d[0]+tu[0]*k-DX*.20*k+.34*(ra()-.5),d[1]+tu[1]*k-.16*k+.30*(ra()-.5),d[2]+tu[2]*k-DZ*.20*k+.34*(ra()-.5)]);p=suma(p,d,L/m);C.push([p,d])}
   q.canto();q.red(w,m,(u,v,j,i)=>{const[c,d]=C[i],n1=un(cruz(d,[DX+.01,.2,DZ])),n2=cruz(d,n1),b=u*P2,r=R*(i===m?.22:(1-.66*v**.75))*(1+.30*sin(b*2+s+i*1.7)*(1-v*.6)),pt=suma(suma(c,n1,cos(b)*r),n2,sin(b)*r);return[pt,[v*L/.5+s,u*.8],osc(mz([.74,.58,.46],GRIS,.10+.7*v*v),sue(pt)*(.55+.6*fb(v*4+s,u*3,2))),[0,.06,0]]});return C};
  for(let k=0;k<n;k++){const a=k/n*P2+.38*(ra()-.5),g=k%3===0?1:0,ab=cos(a)<-.45,L=(g?.60+.50*ra():.35+.40*ra())*(ab?.45:1),R=(g?.075:.038)+.022*ra(),B=rT(-.05)*(.62+.25*ra()),s=k*3.7,p=pT(-.02-.12*ra(),a,B),d=un([MX*sin(a)-DX*(.15+.55*ra()),cos(a),MZ*sin(a)-DZ*(.15+.55*ra())]),tu=[(ra()-.5)*.5,(ra()-.5)*.5,(ra()-.5)*.5],C=raiz(p,d,L,R,g?6:4,g?6:4,s,tu);
   for(let f=0;f<(g?2:1);f++){const i=1+((f*1.4+ra())|0),[c,e]=C[min(C.length-2,i)];raiz(c,un([e[0]+(ra()-.5)*1.5,e[1]+(ra()-.6)*1.3,e[2]+(ra()-.5)*1.5]),L*(.35+.3*ra()),R*(.42-.05*i),3,3,s+f,[0,-.2,0])}}}
 // ---- muñones de ramas que ya no están ----
 {const ra=az(41);q.capa(MAD);for(const[t,a]of[[.75,5.3],[1.85,1.5],[2.75,5.0],[3.6,1.25],[4.45,5.45],[5.25,.9],[5.35,4.9]]){const R=.020+.018*ra(),L=.07+.16*ra(),o=pT(t,a,R_(t,a)*.8),d=un([MX*sin(a)+DX*.45,cos(a)+.1,MZ*sin(a)+DZ*.45]),n1=un(cruz(d,[DX,0,DZ])),n2=cruz(d,n1);q.canto();q.red(5,2,(u,v,j,i)=>{const b=u*P2,r=R*[1.55,.95,.45][i],p=suma(suma(suma(o,d,[0,.10,.10+L][i]+(i===2?.03*sin(j*4+t):0)),n1,cos(b)*r),n2,sin(b)*r);return[p,[v*.4+t,u*.6],osc(GRIS,sue(p)*[.6,.85,.7][i]),NADA_]})}}
 for(const[t,a,L,R,av]of SECAS){const ra=az(t*100|0),m=4,C=[];let p=pT(t,a,R_(t,a)*.85),d=un([MX*sin(a)+DX*av,cos(a)+.15,MZ*sin(a)+DZ*av]);C.push([p,d]);for(let i=1;i<=m;i++){d=un([d[0]+.22*(ra()-.5),d[1]+.10*(ra()-.3),d[2]+.22*(ra()-.5)]);p=suma(p,d,L/m);C.push([p,d])}
  const tira=(C,R,w)=>{const m=C.length-1;q.canto();q.red(w,m,(u,v,j,i)=>{const[c,d]=C[i],n1=un(cruz(d,[DX,.01,DZ])),n2=cruz(d,n1),b=u*P2,r=R*(i?i===m?.30:1-.55*v:1.9),x=suma(suma(c,n1,cos(b)*r),n2,sin(b)*r);return[x,[v*L/.3+t,u*.5],osc(mz(CO1,GRIS,.35+.65*v),sue(x)*(.62+.25*sin(j*2+t*5)))]})};tira(C,R,4);
  for(let f=0;f<2;f++){const[c,e]=C[2+f],l=L*(.22+.18*ra()),d2=un([e[0]+1.1*(ra()-.5),e[1]+.5*ra(),e[2]+1.1*(ra()-.5)]);tira([[c,d2],[suma(c,d2,l*.55),d2],[suma(suma(c,d2,l),[0,.04,0]),d2]],R*.45,3)}}
 // ---- las ramas ----
 const NR=10,S=RAMAS.map((c,i)=>{const g=c.gorda?1:0,e=E(c.t),D=un([MX*tan(c.in)+DX*tan(c.av),1,MZ*tan(c.in)+DZ*tan(c.av)]),pie=en(c.t,-.72),O0=suma(e,[MX*.06,.10,MZ*.06]),hn=(alt(...pie)+ALTO+(g?-.02:0)-O0[1])/D[1],n1=un(cruz(D,[MX,0,MZ])),n2=cruz(n1,D),O=suma(O0,D,hn);return{...c,i,D,n1,n2,O0,hn,O,R:c.r,L:c.L,pie}});
 // el trozo por donde se corta: de −2,6 a 2,6 gruesos; ahí va la muesca fina (muesca.js) en cuanto se empieza
 const HN=R=>[-2.6*R,0,2.6*R];
 const rama=(q,s,D,n1,n2,O,{todo=1}={})=>{const{R,L,hn,gorda:g=0,s:se}=s,HH=HN(R),bajo=todo?[-hn,-hn+.05,-hn+.11,lp(-hn+.11,HH[0],.5)]:[],alto=g?[.18,.27,.36,.46,.56,.76,.95,L]:[.14,.22,.30,.38,.46,.54,.80,1.12,1.46,1.78,L-.04,L],H=[...bajo,...(todo?HH:HH.slice(2)),...alto];
  const rr=(h,a)=>{const u=cl(h/L),ba=h<0?1+.16*cl(-h/hn)+1.0*exp(-((h+hn)/.055)):1;return R*ba*(h>0?(g?1-.18*u:lp(1,.42,u**.9)):1)*(1+.05*sin(2*a+se+h*3)+.10*(fb(h*7+se+cos(a)*.8,sin(a)*.8+2,2)-.36)+(g?.12*sin(a*3+h*5):0))*(h>=L-1e-6?.55:1)},cu=h=>[(.034+.03*g)*(se%4<2?1:-1)*sin(cl(h/L)*PI*1.0)*(h>0?1:0),(.012+.05*g)*sin(cl(h/L)*P2*.9)*(h>0?1:0)],pt=(h,a,r)=>{const[x,y]=cu(h);return suma(suma(suma(O,D,h),n1,cos(a)*r+x),n2,sin(a)*r+y)},co=(h,a=0)=>h<.13||h<(g?.5:.42)+.14*sin(se)+.55*(fb(cos(a)*1.6+se,sin(a)*1.6+3,2)-.42);
  return{H,rr,pt,co,cu}};
 const teje=(q,s,D,n1,n2,O,todo)=>{const r=rama(q,s,D,n1,n2,O,{todo}),{H,rr,pt,co}=r,g=s.gorda,ra=az(s.s+60),v0=q.n,i0=q.I.length,n0=todo?4+1:0;let ic=0;
  const pon=(hs,b0)=>{q.canto();q.red(NR,hs.length-1,(u,v,j,i)=>{const h=hs[i],a=u*P2;return[pt(h,a,grue(h,a)),...piel(h,a)]})},grue=(h,a)=>rr(h,a)*(co(h,a)?1.09:1),piel=(h,a)=>{const c=co(h,a),u=a/P2,f=fb(h*6+s.s+cos(a)*1.1,sin(a)*1.1+2,2);return[c?[h/.30+s.s*.3,u*1.6]:[h/.34+s.s*.3,u*.7],c?osc(mz(CO2,CO1,f*1.4),(.75+.55*f)*.95):osc(GRIS,(.62+.62*f)*.88),NADA_,c?COR:MAD]};
  // de la muesca para abajo y de la muesca para arriba: cada trozo con su tapón, que va dentro y no se ve hasta que se parte
  let vm=null;if(todo){q.capa(MAD);pon(H.slice(0,6));vm=q.n;const c=pt(0,0,0);q.tapa([c,[.1,.1],osc(NUEVA,.8)],NR,j=>{const a=j/NR*P2;return[pt(0,a,rr(0,a)*1.0),[.1+.05*cos(a),.1+.08*sin(a)],NUEVA]},1);ic=q.I.length}
  const v1=q.n;q.capa(MAD);const iu=q.I.length;pon(H.slice(n0));const it=q.I.length;if(todo)q.tapa([pt(0,0,0),[.1,.1],osc(NUEVA,.8)],NR,j=>{const a=j/NR*P2;return[pt(0,a,rr(0,a)),[.1+.05*cos(a),.1+.08*sin(a)],NUEVA]},-1);
  {const e=pt(s.L-.02,0,0);q.tapa([e,[.2,.1],osc(GRIS,.6)],NR,j=>{const a=j/NR*P2;return[pt(s.L+(g?.06*sin(j*2.7):0),a,rr(s.L,a)),[j*.1,.3],osc(GRIS,.8)]},1)}
  // ramillas secas
  if(!g)for(let k=0;k<6;k++){const h=.62+k*.27+.1*ra(),a=k*2.4+ra(),l=.10+.20*ra()*(1-h/s.L*.4),R=.0052,o=pt(h,a,rr(h,a)*.7),d=un(suma(suma(osc(D,.75),n1,cos(a)),n2,sin(a))),m1=un(cruz(d,D)),m2=cruz(d,m1);q.canto();q.red(3,2,(u,v,j,i)=>{const b=u*P2,r=R*[1.5,.9,.25][i],p=suma(suma(suma(suma(o,d,l*[0,.5,1][i]),D,.03*v*v),m1,cos(b)*r),m2,sin(b)*r);return[p,[v*.5,u*.3],osc(GRIS,.72),NADA_]})}
  return{...r,grue,piel,v0,v1,v2:q.n,i0,ic,i2:q.I.length,vm,fino:[[i0+NR*24,ic+NR*6],[it,it+NR*3]]}};
 for(const s of S)Object.assign(s,{m:teje(q,s,s.D,s.n1,s.n2,s.O,1)});
 const g=q.geo(),o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;o.frustumCulled=true;o.layers.enable(3);Object.assign(o.userData,{toca:'madera',salva:1/* es bajo: se le puede pasar por encima (toca.js) */});M.e.add(o);const P=g.attributes.position.array,P0=P.slice();
 const sube=(a,v0,v1)=>{const t=g.attributes[a];t.clearUpdateRanges();t.needsUpdate=true};
 const marco=(s,m,ab)=>({R:s.R*1.05,ab,s:s.s,rr:m.grue,piel:m.piel,NA:s.gorda?30:26,pt:(h,a,r)=>{const p=m.pt(h,a,r),l=s.le?s.le*max(0,h-(s.co?.v.h||0)):0;return l?[p[0]+s.f[0]*l,p[1],p[2]+s.f[1]*l]:p}});
 const marcoT=s=>{const hay=(t,a)=>max(cl((pela(t,a)-.16)*1.5),ss(TW-.01,TW-.05,abs(t-TR))),rr=(h,a)=>{const t=TR+h,b=min(1,hay(t,a));return R_(t,a)+(b>.02?.004+.022*ss(0,.6,b):.001)};return{R:rr(0,atan2(s.b[0]*MX+s.b[2]*MZ,s.b[1])),ab:atan2(s.b[0]*MX+s.b[2]*MZ,s.b[1]),s:s.s,rr,NA:34,NW:16,tumba:1,pt:(h,a,r)=>pT(TR+h,a,r),piel:(h,a)=>{const t=TR+h,b=hay(t,a),p=pT(t,a,R_(t,a)),k=sue(p),su=fb(t*5+1,a*2.4,2);return b>.03?[[t/.36,a/P2*4.6],osc(mz(CO2,CO1,su*1.3),k*(.70+.65*su)*(.82+.18*cos(a))),NADA_,COR]:[[t/.62,a/P2*2],osc(mz(GRIS2,GRIS,ss(.30,.62,fb(t*1.3+2,a*.8,2))*(.55+.45*cos(a))),k*(.62+.72*fb(t*2.6,a*1.4+5,3))),NADA_,MAD]}}};
 {const e=E(TR),a=-.62,r=R_(TR,a);S.push({i:S.length,tronco:1,s:17,D:[DX,0,DZ],O:e,b0:[MX*sin(a),cos(a),MZ*sin(a)],pS:pT(TR,a,r),R:r,L:0,pie:en(TR,-.86),k:0})}
 const F={o,g,sitios:S,tr:g.index.count/3,temblor:new Map(),
  tiembla(i,f=1){const t=F.temblor.get(i);F.temblor.set(i,{t:0,f:min(1.6,(t?t.f*exp(-t.t*5)*.5:0)+f)})},
  /** el palo solo, con su punta rota. Sus ejes: x = D, y = n1, z = −n2 */vara(i){const s=S[i],k=bulto(),h=-s.L/2,m=teje(k,s,[1,0,0],[0,1,0],[0,0,-1],[h,0,0],0),f=s.F||marco(s,m,0);talla(k,{...f,pt:m.pt,rr:m.grue,tumba:1},s.G?.length?s.G:deK(1,s.s),{H:HN(s.R)[2],lado:1,roto:true});const G=k.geo(),a=new T.Mesh(G,mat),o=new T.Group();a.castShadow=a.receiveShadow=true;o.add(a);o.userData.k='vara';o.userData.R=s.R;F.palos.push(G);return o},palos:[],
  /** se parte: desaparece del pino lo de arriba y se da suelto, donde estaba */
  corta(i){const s=S[i];F.sin(i);const v=corte(s.F,s.G).v,a=suma(s.O,s.D,v.h),b=suma(s.O,s.D,s.L);return{o:F.vara(i),a,b,R:s.R,L:s.L,s,D:s.D,n1:s.n1}},
  /** el trozo fino por donde se corta: se esconde el basto y se pone este */abre(i,b){const s=S[i];if(s.mu)return;s.b=un(suma(b,s.D,-(b[0]*s.D[0]+b[1]*s.D[1]+b[2]*s.D[2])));const X=g.index.array;if(s.tronco){for(let t=iT+j0*NA*6;t<iT+j1*NA*6;t++)X[t]=0;for(const t of cua)for(let e=0;e<6;e++)X[t+e]=0;s.F=marcoT(s)}else{for(const[a,b]of s.m.fino)for(let t=a;t<b;t++)X[t]=0;s.F=marco(s,s.m,atan2(s.b[0]*s.n2[0]+s.b[1]*s.n2[1]+s.b[2]*s.n2[2],s.b[0]*s.n1[0]+s.b[1]*s.n1[1]+s.b[2]*s.n1[2]))}sube('position');g.index.needsUpdate=true;s.G??=deK(s.k||0,s.s);const o=s.mu=new T.Mesh(new T.BufferGeometry(),mat);o.castShadow=o.receiveShadow=true;o.layers.enable(3);M.e.add(o);F.rehaz(i)},
  rehaz(i){const s=S[i],k=bulto();s.co=talla(k,s.F,s.G,{H:s.tronco?TW:HN(s.R)[2],lado:s.cae?-1:0,roto:!!s.cae,lejos:!s.cerca});s.mu.geometry.dispose();s.mu.geometry=k.geo()},
  /** con todo su detalle, o con el justo para verla de lejos */detalle(i,v){const s=S[i];if(!s.mu||!!s.cerca===v)return;s.cerca=v;F.rehaz(i)},basta(){for(const s of S)F.detalle(s.i,false)},
  golpea(i,q_){const s=S[i];s.G.push(q_);s.k=q_.k;F.rehaz(i)},
  en(i,h,u){const s=S[i];return s.F.pt(h,s.F.ab,u)},fondo(i,h){const s=S[i];return min(s.F.rr(h,s.F.ab),s.co?s.co.um(h,0):9)},/** el fondo de la muesca */hondo:i=>S[i].co?.v||{h:0,u:9},
  /** se va venciendo hacia f = [x,z] */vence(i,f,k){const s=S[i];s.le=k;s.f=f;if(!F.temblor.has(i))F.temblor.set(i,{t:0,f:0})},
  sin(i){const s=S[i];s.cae=1;if(s.mu)F.rehaz(i);else{const x=s.O[0]-s.pie[0],z=s.O[2]-s.pie[1],l=hypot(x,z)||1,S_=x/l,K=z/l;s.k=1;F.abre(i,[-.94*K-.34*S_,0,.94*S_-.34*K])}const X=g.index.array;for(let t=s.m.ic;t<s.m.i2;t++)X[t]=0;g.index.needsUpdate=true;F.temblor.delete(i);M.CALA?.sombra?.()},
  paso(dt){for(const[i,t]of F.temblor){const s=S[i],{m,D,n1,n2,L,hn}=s;t.t+=dt;const fin=t.t>1.1,A=fin?0:t.f*exp(-t.t*4.6)*.055*(s.gorda?.35:1),w=A*sin(t.t*46),w2=A*.45*sin(t.t*37+1),v1=s.cae?m.v1:m.v2;for(let v=m.v0;v<v1;v++){const x=P0[v*3],y=P0[v*3+1],z=P0[v*3+2],al=(x-s.O[0])*D[0]+(y-s.O[1])*D[1]+(z-s.O[2])*D[2],h=1.35*max(0,(al-.10)/L)**1.35,le=s.le?s.le*max(0,al):0;P[v*3]=x+(DX*w+MX*w2)*h+(le?s.f[0]*le:0);P[v*3+1]=y;P[v*3+2]=z+(DZ*w+MZ*w2)*h+(le?s.f[1]*le:0)}sube('position');if(fin)F.temblor.delete(i)}},
  /** ¿da en el tronco? → [nx,ny,nz,hondo] | null, para lo que cae o se clava */toca(p,r=0){const t=(p[0]-PINO.x)*DX+(p[2]-PINO.z)*DZ;if(t<-.3||t>N)return null;const e=E(t),x=p[0]-e[0],y=p[1]-e[1],z=p[2]-e[2],l=hypot(x,y,z)||1,h=rT(max(0,t))+r-l;return h>0?[x/l,y/l,z/l,h]:null},
  tira(){for(const s of S)if(s.mu){s.mu.removeFromParent();s.mu.geometry.dispose()}o.removeFromParent();g.dispose();for(const G of F.palos)G.dispose()}};
 for(const i of hechas)if(S[i])F.sin(i);M.CALA?.sombra?.();return F}
const NADA_=[0,0,0];

// Perfil y tintes comunes al pino varado y al rodal de Vivir.
export const maderaPino={radio:rT,co:CO1,corte:NUEVA};
