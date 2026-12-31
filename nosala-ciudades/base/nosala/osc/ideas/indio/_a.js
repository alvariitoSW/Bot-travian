// EL RINCÓN INDIO sobre la planta de la Hoja de Agua: cauces, puentes, casas de módulo y lo suelto · node haz.mjs → bin/i_ind_z*.bin y puesta.json
// (se arma con _monta_haz.py: la planta y el reparto de casas son los de ciudad_a; todo lo que se ve es nuevo)
import fs from 'node:fs';import * as F from './forma.js';import * as B from './lib.js';import * as C from './campo.js';import {HUELLA} from './piezas.js';
const {H,abs,sqrt,sin,cos,max,min,PI,floor,ceil,round,sign,cl,lp,ss,rn,az,pr,elige,ru,mat,sub,tri,quad,gira,suelto,caja,muro,palo,torno,penasco,bloque,cu,arbol,columna,escalera,tina,toldo,roca,losa,sill,clara,cal,ocre,barro,azul,mad,negra,tin,tin2,t1,t2,t3,jar,jar2}=B;
B.siembra(+(process.env.SEM||1313));const UP=[0,1,0],r2=v=>+v.toFixed(2),arena=mat('arena',0,[1,1,1],.05),lad=mat('ladrillo',4,[1,1,1],.05),AG=[],SALTOS=[],PZ=[];
const CAE=[],CAEI=[],az2=(i,j=0)=>{let h=Math.imul(i+71|0,374761393)+Math.imul(j+17,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};let nc=0;
const pan=(f,nx,ny,P,A)=>{const b=CAE.length/11;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)CAE.push(...f(...P(i/nx,j/ny)),...A(i/nx,j/ny));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=b+j*(nx+1)+i;CAEI.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1)}};
/** agua que cae: f marco local (+z corriente abajo), de x0 a x1, de ya (z0) a yb, con alcance al. o: mancha [z del muro], esp espuma, ro rocío, ab se abre o se encoge */
const cae=(f,x0,x1,ya,yb,z0,al,{mancha,esp=1,ro=1,ab=-.10}={})=>{const s=az2(++nc,3),W=x1-x0,c=(x0+x1)/2,h=ya-yb;
 if(mancha!==undefined)pan(f,1,1,(a,k)=>[c+(a-.5)*(W+1.0),lp(ya+.02,yb-.05,k),mancha],(a,k)=>[a*(W+1),a,k,0,W,h,s,0]);
 const nx=max(1,min(9,ceil(W/.22))),ny=8;pan(f,nx,ny,(a,k)=>{const u=(a-.5)*W*(1+ab*k);return[c+u,ya-h*k*k,z0+al*k+(W>.5?.10*k*ru(u*2.6+s*40,1,s*9):0)]},(a,k)=>[a*W,a,k,1,W,h,s,0]);
 if(esp){const R=.75+.35*sqrt(h);pan(f,1,2,(a,k)=>[c+(a-.5)*(W+1.1*esp),yb+.03,z0+al+(k*2-1)*R*esp*(k<.5?.55:1)],(a,k)=>[a*W,a,k*2-1,2,W,h,s,0])}
 if(ro)for(const q of[.10,.42])pan(f,1,1,(a,k)=>[c+(a-.5)*(W+.7),yb+k*(.35+.40*h)*ro,z0+al+q],(a,k)=>[a*(W+.7),a,k,3,W,h,s+q,0])};
const EST=[],ESC=[];let ns=0;const pie=(n,x,y,z,g=0,o={})=>{if(n==='palmira')n=['palmira','palmiraB','palmiraC'][floor(az2(round(x*3),round(z*3))*2.999)];PZ.push({n,x:r2(x),y:r2(y),z:r2(z),g:+g.toFixed(3),s:+((++ns*.6180339)%1).toFixed(3),...o})};
const agua=(a,b,c,d,la,lb,es=0,or=0)=>{const an=H(a[0]-b[0],a[2]-b[2]),q=es===1?an:or;const k=es===.2;AG.push([...a,la,k?.5:0,es,q],[...b,la,k?.5:1,es,q],[...c,lb,k?.5:1,es,q],[...d,lb,k?.5:0,es,q])};
const enOtra=(x,z,V,m=-.05)=>{for(const O of F.VENAS){if(O===V)continue;for(let i=0;i<O.Q.length;i+=1){const q=O.Q[i];if(abs(q[0]-x)<9&&abs(q[1]-z)<9&&H(q[0]-x,q[1]-z)<q[3]+m)return O}}return null};
// ── 1. CAUCES: ladrillo con zócalo de troncos hechos piedra, bordillo de arenisca y paseo de losas ──
for(const V of F.VENAS){const ESTR=[0,0,0],Q=V.Q,qw=V.pre,prin=V.k==='madre';const P=(q,s,o,y)=>[q[0]-s*q[5]*(q[3]+o),y,q[1]+s*q[4]*(q[3]+o)];
 for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],l=b[2]-a[2];
  const an=2*a[3],or=cl(2.6/an,.12,.7);
  if(!V.seco){const o=prin?null:enOtra(a[0],a[1],V,.25);if(!o||(o.k!=='madre'&&!(o.borde&&!V.borde)&&V.borde)){agua(P(a,-1,.1,a.y),P(a,1,.1,a.y),P(b,1,.1,a.y),P(b,-1,.1,a.y),a[2],b[2],0,or);
    if(b.y<a.y-.12){const h=a.y-b.y;/* el salto cae por un azud de losas, no por toda la presa */const n=prin?3:2,I0=i*7+(V.k.charCodeAt(0)+V.k.charCodeAt(1))*31;
     const f=suelto(b[0],b.y-1,b[1],Math.atan2(b[4],b[5])),W=b[3]+.2;caja(lad,f,-W,W,0,1+h-.06,-.45,.12,{e:.9,q:'s'});const X=[...Array(n+1)].map((_,k)=>lp(-W,W,k/n)+(k&&k<n?(az2(I0,k)-.5)*W*.30:0));for(let k=0;k<n+1;k++){const r=az2(I0,k+20),x=X[k];if(k&&k<n&&r<.22)continue;caja(clara,f,x-.28,x+.28,0,1+h+(k%n?-.02+.42*r:.34),-.55,.30,{e:.8,q:'s',ta:.04})}
     // cada vano echa lo suyo: uno lleno, otro a medias, otro con un hilo
     for(let k=0;k<n;k++){const r=az2(I0,k+40),A=X[k]+.30,B=X[k+1]-.30,w=(B-A)*(r<.28?.30:r<.55?.68:1),c=A+w/2+(B-A-w)*az2(I0,k+60);if(w<.12)continue;cae(f,c-w/2,c+w/2,1+h+.0,1.0,.06,.22+.20*sqrt(h),{mancha:.135})}
     SALTOS.push([b[0],a.y,b[1],h])}}}
  else if(b.y<a.y-.12)quad(lad,P(b,-1,.1,a.y),P(b,1,.1,a.y),P(b,1,.1,b.y-1),P(b,-1,.1,b.y-1),[b[4],0,b[5]],1);
  for(const s of[-1,1]){const A=P(a,s,0,0),K=P(b,s,0,0);const sal=!!(enOtra(A[0],A[2],V)||enOtra(K[0],K[2],V)),an_=ESTR[s+1];ESTR[s+1]=sal;if(i&&sal!==an_&&F.uv(a[0],a[1])[0]>17){/* estribo de ladrillo donde un cauce se abre en otro */const q=P(a,s,.42,0),w=F.baja(a,s),yt=max(a.y+.5,lp(F.nivel(q[0],q[2])+.12,a.y+.42,w)),g=suelto(q[0],a.y-1.6,q[2],Math.atan2(a[4],a[5])),h=yt-a.y+1.6;if(!EST.some(e=>H(e[0]-q[0],e[1]-q[2])<2.1)){EST.push([q[0],q[2]]);caja(lad,g,-.62,.62,0,h,-.62,.62,{e:1.2,q:'s',ta:.02});caja(losa,g,-.67,.67,h,h+.16,-.67,.67,{e:1,ta:.03})}}if(sal)continue;const ow=enOtra(...(q=>[q[0],q[2]])(P(a,s,qw,0)),V,-.1)?.35:qw;
   const wA=F.baja(a,s),wC=F.baja(b,s),yA=lp(F.nivel(A[0],A[2])+.12,a.y+.42,wA),yC=lp(F.nivel(K[0],K[2])+.12,b.y+.42,wC),yf=min(a.y,b.y)-1.2,h=[s*(a[5]),0,-s*a[4]],U=[l,0,0,0,a[2]];
   quad(lad,P(a,s,.10,yA-.30),P(b,s,.10,yC-.30),P(b,s,-.14,yf),P(a,s,-.14,yf),h,.85,U); // muro
   quad(clara,P(a,s,-.20,yA),P(b,s,-.20,yC),P(b,s,-.16,yC-.32),P(a,s,-.16,yA-.32),h,1.6,U);quad(clara,P(a,s,-.16,yA-.32),P(b,s,-.16,yC-.32),P(b,s,.12,yC-.32),P(a,s,.12,yA-.32),[0,-1,0],2,U); // canto volado
   quad(clara,P(a,s,-.20,yA),P(b,s,-.20,yC),P(b,s,.42,yC),P(a,s,.42,yA),UP,1.6,[l,0,.6,0,a[2]]);
   const eA=lp(F.nivel(...(q=>[q[0],q[2]])(P(a,s,ow,0)))+.1,a.y+.44,wA),eC=lp(F.nivel(...(q=>[q[0],q[2]])(P(b,s,ow,0)))+.1,b.y+.44,wC);
   if(ow>.5){quad(losa,P(a,s,.42,yA-.01),P(b,s,.42,yC-.01),P(b,s,ow,eC),P(a,s,ow,eA),UP,1.0,[l,.1,ow,-1,a[2]]);quad(lad,P(a,s,ow,eA),P(b,s,ow,eC),P(b,s,ow,eC-.5),P(a,s,ow,eA-.5),h.map(v=>-v),1.6,U)}
   // al pie, troncos petrificados asomando del agua (Megástenes: junto al agua, madera)
   if(!V.seco&&i%2===0&&(prin||V.k[0]==='f'||pr(.35))&&pr(.75)){const q=P(a,s,-.34,0);pie('troncos',(q[0]+P(b,s,-.34,0)[0])/2,min(a.y,b.y)-.05-.3*rn(),(q[2]+P(b,s,-.34,0)[2])/2,Math.atan2(-a[5],a[4])*0+Math.atan2(h[0],h[2]),{e:1})}}}
 // escalinatas al agua
 for(let n=0,i=prin?7:9+floor(az(5));i<Q.length-6;i+=prin?floor(az(9,13)):floor(az(14,24)),n++){const q=Q[i],s=prin?(n%2?1:-1):pr(.5)?1:-1,c=P(q,s,0,0);if(V.seco||V.borde||q[3]<2.2||enOtra(...(o=>[o[0],o[2]])(P(q,s,1.5,0)),V,2.4)||F.baja(q,s)>.05)continue;ESC.push([V.k,i,s,c[0],F.nivel(c[0],c[2])+.14,c[2],Math.atan2(s*q[5],-s*q[4])])}}
for(const e of ESC)pie('escalinata',e[3],e[4],e[5],e[6],{e:e[0]==='madre'?1:.72});
// ── la casa de módulo que le toca a cada solar ──
// un color por barrio (sobre el revoco .54 .46 .36): cal blanca, teja, añil desvaído, ocre; la casa alta, siempre blanca
const BL=[1.46,1.54,1.68],TON={fuente:[1.30,1.30,1.28],hornos:[1.04,.60,.42],tintes:[.74,.86,1.06],mercado:[1.20,1.02,.68],puerto:[1.36,1.40,1.44],muerto:[.86,.92,.98]};
const FREN={casaA:[10.2,-4.1,4.2],casaB:[7,-3.9,3.6],casaC:[11.6,-6.3,7.6],casaD:[6,-3,3],casaG:[6.3,-3,2.9],ruinaE:[8.8,-4,4],ruinaF:[7.2,-3.6,3.1],horno:[5.6,-2.7,3.6]};
const CASA=o=>{const y=min(...cor(o).map(q=>F.alto(...q)),F.alto(o.x,o.z)),Y=max(F.alto(o.x,o.z),y+.1,(max(...cor(o).map(q=>F.alto(...q)))+y)/2)+.12,f=suelto(o.x,Y,o.z,o.a),t=o.k==='G'||o.k==='T'?BL:o.k!=='K'&&az2(round(o.x*5),7)<.16?(o.b==='fuente'||o.b==='puerto'?TON.hornos:BL):TON[o.b]||[1,1,1],co=t.map(v=>+(v*az(.94,1.06)).toFixed(3)),Z=o.d/2,X=o.w/2;o.y=Y;o.f=f;
 const po=(n,x=0,da=0,ex={})=>{const[w,z0,z1]=FREN[n],e=cl(min(o.w/w,(o.d+1)/(z1-z0)),.86,1.06),q=f(x,0,Z-z1*e+(ex.z||0));pie(n,q[0],q[1],q[2],o.a+da,{e:+e.toFixed(3),co});return e};
 const pod=(m=.5)=>caja(lad,f,-X-m,X+m,y-Y-.8,-.02,-Z-m,Z+m*.6,{q:'st',e:1.3})||caja(losa,f,-X-m,X+m,-.1,.0,-Z-m,Z+m*.6,{q:'sfbid',e:1.5});
 pod();
 if(o.solar){o.h=.8;const k=floor(az(4));pie(['muroB','muroA','muroB','tapia'][k],...f(az(-1,1),0,-Z*.4),o.a+(k===1?0:elige([0,PI/2,PI])),{e:.95,co});if(pr(.6))pie('escombro',...f(az(-X,X)*.5,.05,az(0,Z)*.6),az(6));return}
 if(o.ru){o.h=2.4;po(o.w>7.6?'ruinaE':'ruinaF');if(pr(.8))pie('escombro',...f(az(-X,X)*.7,0,Z+.6),az(6));if(pr(.5))pie(pr(.5)?'pipal':'hiedra',...f(az(-1,1),.1,-1),az(6),{e:.6});return}
 o.h=o.h0;if(o.k==='G'){o.h2=15;po('casaC',o.w>14?-X+4.7:0,0,{z:.4});if(o.w>14)pie('casaD',...f(X-2.2,0,-Z+3.2),o.a,{e:1.06,co});}
 else if(o.k==='T'){o.h2=15;po('casaD')}else if(o.k==='K'){o.h=5;po('horno')}
 else if(o.k==='S'){po(o.w>6.6?'casaB':'casaG');o.h=3.1}else if(o.k==='M'){const n=o.w>9.2?'casaA':'casaB';po(n);o.h2=o.h+3}
 else if(o.k==='L'||o.k==='XL'){po('casaA',-X+5.1);if(o.w>13)pie('casaG',...f(X-2.9,0,Z-3),o.a,{e:.95,co});o.h2=o.h+3}else{po('casaG',o.w>9?-1.6:0);if(o.w>9)pie('poste',...f(X-1,0,Z-.8),o.a),pie('poste',...f(X-1,0,-Z+1.2),o.a)}
 if(pr(.55)){const s=pr(.5)?1:-1,q=f(az(-X,X)*.55,min(o.h,3.2)+az(.1,.5),Z+.02),e=az(.8,1.3);if(o.k!=='G'&&o.k!=='T'&&o.k!=='K')pie('hiedra',...q,o.a,{e:e*.95})}
 if(pr(.35))pie('tinajas',...f(X*.55*(pr(.5)?1:-1),.02,Z+.7),az(6));};
