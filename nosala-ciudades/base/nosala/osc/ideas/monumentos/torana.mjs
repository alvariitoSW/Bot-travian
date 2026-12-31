// LA PUERTA DE AGUA · torana de 45 m · local: x a lo ancho, +z el lado del canal grande (sale el agua), y=0 al pie. Se sube cruzando de un pilar al otro, viga a viga.
import * as L from './lib.mjs';const {hypot:H,abs,sin,cos,max,min,PI,floor,ceil,atan2,sqrt,round,sign}=Math,{cl,lp,ss,ru,PAT,pon,dentro,quad,caja,bloque,palo,torno,canto,escala,tri,talla,mete,une,quita,elip,cubo,tubo,almendra,curva,hs,az,pr,sub}=L;
export const PX=6.2,V=[25,30.2,35.4],GV=2.2,FO=1.4,COM=x=>1.2*max(0,1-(x/9.5)**2),R1=6.3,R2=12.5,AB=19.1,GU=23.4,PED=.9,LO=41.9;
export const ESC=[],AR=[],RA=[],HI=[],AG=[];
// ── el elefante, media figura que mira a +x; y desde 0 a 4,3 ──
const elefante=(roto)=>p=>{const[x,y,z]=p,a=abs(z),q=[x,y,a];let d=elip(p,[-.2,2.75,0],[2.5,1.5,.98]);
 d=une(d,tubo(q,[1.15,2.3,.46],[1.2,.2,.50],.52,.44),.25);if(y<.35)d=min(d,max(H(x-1.22,a-.50)-.50,-y));
 let c=elip(p,[2.05,3.15,0],[.98,1.02,.74]);c=une(c,elip(q,[2.1,3.85,.30],[.52,.42,.34]),.16);
 if(!roto){c=une(c,tubo(p,[2.7,3.0,0],[3.18,1.95,0],.46,.33),.18);c=une(c,tubo(p,[3.18,1.95,0],[3.10,.85,0],.33,.24),.1);c=une(c,tubo(p,[3.10,.85,0],[2.66,.42,0],.24,.19),.08);c+=.025*abs(sin((y*1.0)*PI/.2))*ss(2.55,2.8,x)}else c=max(c,x*.8+y*.35-3.05-.2*ru(x*3,y*3,z*3));
 c=min(c,tubo(q,[2.6,2.55,.36],[3.35,2.02,.50],.13,.08));
 d=une(d,c,.14);{const u=(x-1.45)*cos(.3)+(a-.86)*sin(.3),w=-(x-1.45)*sin(.3)+(a-.86)*cos(.3);const o=max(elip([u,y,0],[0,2.95,0],[.80,1.12,1]),abs(w)-.10)+.03*sin(u*9);d=min(d,une(d,o,.05))}
 d=min(d,max(abs(x)-1.5,abs(y-3.05)-1.32,a-1.03)+.0)&&une(d,max(max(abs(x)-1.05,y-4.3,1.9-y),a-1.05),.04);                    // la gualdrapa
 return max(d,-y,y-4.32)};
const capitel=ro=>p=>{const[x,y,z]=p,f=elefante(ro&&x>0&&z>0);return max(ro?-99:-max(abs(x-.12)-.95,z+1.66,y-2.75-.25*cos((x-.12)*1.6)),f([abs(x),y,abs(z)-1.12]),-abs(x)*0-99)+.018*ru(x*3,y*3,z*3)};
// ── la punta de la viga, en rizo; y desde 0 a 2,2, x desde 0 (arranque) ──
const punta=(k=0)=>p=>{const[x,y,z]=p,X=x-2.7,Y=y-1.02,ro=H(X,Y),R=1.32,th=atan2(Y,X),sp=((Math.log(R/max(ro,.06))/.27+(th-PI/2))/(2*PI)),f=abs(sp-floor(sp)-.5)*2,g=ro<R&&ro>.26?ss(.40,.72,f):0;let d=une(ro-R,max(abs(x-1.2)-1.5,abs(y-1.1)-1.1),.05);const bo=max(abs(x-.6)-1.1,0)<.01&&abs(y-1.1)<.68?.10:0;d=max(d,abs(z)-FO+.16*g+bo*(ro>R?1:0));if(k)d=max(d,x-1.1-.7*ru(y*1.6,z*1.6,k)*1.5+.3*(y-1));return d+.015*ru(x*4,y*4,z*4)};
// ── la losa del ojo ──
const losaOjo=p=>{const[x,y,z]=p,b=V[1]+GV,yc=b+1.5+COM(0)*.93,o=almendra(x,y-yc,4.5,1.52);let d=max(abs(x)-4.9,b+COM(x)-.05-y,y-V[2]-COM(x)-.05,abs(z)-.34);d=max(d,-o);const reb=max(abs(o-.11)-.11,abs(z)-.46,y-V[2]-COM(x),b+COM(x)-y);return min(d,reb)};
// arco de herradura: aro que sobresale. w ancho del vano, h alto
const herradura=(m,f,w,h,g=.32,sal=.22)=>{const c=curva([[-w/2,0],[-w/2-.05,h*.42],[-w*.49,h*.68],[-w*.27,h*.90],[0,h+.02],[w*.27,h*.90],[w*.49,h*.68],[w/2+.05,h*.42],[w/2,0]],4),n=c.length;const ex=c.map((q,i)=>{const a=c[max(0,i-1)],b=c[min(n-1,i+1)],l=H(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,pi=ss(.35,0,abs(q[0])/w)*.35;return[q[0]+nx*g,q[1]+ny*g+pi]});for(let i=0;i<n-1;i++){const A=c[i],B=c[i+1],C=ex[i+1],D=ex[i],r=[5,-10,PAT.tinte],P=(q,z)=>f([q[0],q[1],z]),me=[(A[0]+B[0])/2,(A[1]+B[1])/2-h*.5];const Q=(a,b,c_,d,h_)=>{tri(m,a,b,c_,f.v(h_),r,r,r);tri(m,a,c_,d,f.v(h_),r,r,r)};Q(P(A,sal),P(B,sal),P(C,sal),P(D,sal),[0,0,1]);Q(P(D,-.1),P(C,-.1),P(C,sal),P(D,sal),[me[0],me[1],0]);Q(P(A,-.4),P(B,-.4),P(B,sal),P(A,sal),[-me[0],-me[1],0])}};
/** barandilla de travesaños en lenteja, de a a b (a ras de suelo) */
const baranda=(m,f,a,b,falta=.2,k=0)=>{const l=H(b[0]-a[0],b[2]-a[2]),n=max(1,round(l/.78)),P=t=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],g=atan2(-(b[2]-a[2]),b[0]-a[0]);for(let i=0;i<=n;i++){const p=P(i/n),h=hs(i,k)<falta?.35+.4*hs(i,k,2):1.02;caja(m,-.10,.10,-.02,h,-.09,.09,{f:dentro(f,pon(p[0],p[1],p[2],g)),q:'s',e:9,pat:PAT.tinte});if(i<n&&hs(i,k)>=falta&&hs(i+1,k)>=falta){const q=P((i+.5)/n),w=l/n;for(const y of[.22,.50,.78]){const S=(s,u,v)=>[s*w/2,y+u,v],F=dentro(f,pon(q[0],q[1],q[2],g)),r=[i*2.1,-10,PAT.tinte];for(const s of[1,-1]){tri(m,F(S(-1,-.12,0)),F(S(1,-.12,0)),F(S(1,0,s*.075)),F.v([0,-.5,s]),r,r,r);tri(m,F(S(-1,-.12,0)),F(S(1,0,s*.075)),F(S(-1,0,s*.075)),F.v([0,-.5,s]),r,r,r);tri(m,F(S(-1,.12,0)),F(S(1,.12,0)),F(S(1,0,s*.075)),F.v([0,.5,s]),r,r,r);tri(m,F(S(-1,.12,0)),F(S(1,0,s*.075)),F(S(-1,0,s*.075)),F.v([0,.5,s]),r,r,r)}}caja(m,-w/2-.05,w/2+.05,.98,1.16,-.13,.13,{f:dentro(f,pon(q[0],q[1],q[2],g)),e:9,ta:.05,pat:PAT.tinte})}}};
const PR=1; // 1: con talla de la hoja
/** viga: tramo de x0 a x1, con molduras y panel hundido; hue: agujeros [x0,x1,z0,z1] de lado a lado */
const viga=(m,mt,y0,x0,x1,{hue=[],n=44,fr=0,pl=PAT.tinte,id=0,tos=[]}={})=>{const xs=[x0,x1,...hue.flatMap(h=>[h[0],h[1]])];for(let i=1;i<n;i++)xs.push(lp(x0,x1,i/n));xs.sort((a,b)=>a-b);const X=xs.filter((v,i)=>!i||v-xs[i-1]>.02);
 const pf=[[0,.02],[.10,.0],[.34,0],[.40,-.13],[1.80,-.13],[1.86,0],[2.10,.05],[2.2,.03]];
 for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],ca=y0+COM(a),cb=y0+COM(b),mi=(a+b)/2,hh=hue.filter(h=>mi>h[0]&&mi<h[1]),pie=floor((mi+40)/2.35),t=[id*17+pie*1.7,-10,PAT.tinte];
  for(const s of[1,-1]){if(hh.some(h=>s>0?h[3]>=FO:h[2]<=-FO)){const h=hh[0],z=s>0?h[2]:h[3];quad(m,[a,ca,z],[b,cb,z],[b,cb+GV,z],[a,ca+GV,z],[0,0,s],{e:1.2,pat:PAT.tinte,uv:()=>[t[0],10]});continue}
   for(let k=0;k<pf.length-1;k++){const[u,o]=pf[k],[v,q]=pf[k+1],z0=s*(FO+o),z1=s*(FO+q),A=[a,ca+u,z0],B=[b,cb+u,z0],C=[b,cb+v,z1],D=[a,ca+v,z1],ta=fr&&k===3&&abs(mi)<4.7,R=ta?(p,y)=>[p[0]+30+id*3.3,1+1.6*(1-(y-.40)/1.4),.95]:()=>t;tri(ta?mt:m,A,B,C,[0,(q-o)<-.05?1:(q-o)>.05?-1:0,s],R(A,u),R(B,u),R(C,v));tri(ta?mt:m,A,C,D,[0,(q-o)<-.05?1:(q-o)>.05?-1:0,s],R(A,u),R(C,v),R(D,v))}}
  const Z=[-FO,FO,...hh.flatMap(h=>[h[2],h[3]]),-.5,.5].sort((p,q)=>p-q);for(let k=0;k<Z.length-1;k++){const u=Z[k],v=Z[k+1];if(v-u<.02||hh.some(h=>(u+v)/2>h[2]&&(u+v)/2<h[3]))continue;for(const[y,s]of[[GV,1],[0,-1]]){tri(m,[a,ca+y,u],[b,cb+y,u],[b,cb+y,v],[0,s,0],t,t,t);tri(m,[a,ca+y,u],[b,cb+y,v],[a,ca+y,v],[0,s,0],t,t,t)}}
  for(const h of hh)for(const[z,s]of[[h[2],1],[h[3],-1]])if(abs(z)<FO-.01)quad(m,[a,ca,z],[b,cb,z],[b,cb+GV,z],[a,ca+GV,z],[0,0,s],{e:1.2,pat:PAT.tinte,uv:()=>[t[0],10]})}
 for(const h of hue)for(const[x,s]of[[h[0],1],[h[1],-1]])quad(m,[x,y0+COM(x),h[2]],[x,y0+COM(x),h[3]],[x,y0+COM(x)+GV,h[3]],[x,y0+COM(x)+GV,h[2]],[s,0,0],{e:1.2,pat:PAT.tinte,uv:()=>[9,10]});
 for(const[x,s]of[[x0,-1],[x1,1]])quad(m,[x,y0+COM(x),-FO],[x,y0+COM(x),FO],[x,y0+COM(x)+GV,FO],[x,y0+COM(x)+GV,-FO],[s,0,0],{e:1.3,pat:PAT.tosco,uv:p=>[p[2]+9,p[1]+20]})};
const T1={x:4.25},HU2=[3.46,4.52,.46,FO],HU3=[-4.43,-3.36,-FO,-.40];
/** raíz de higuera que cuelga libre: tres cuerdas que se trenzan, con nudos y horquillas donde caben mano y pie */
const raigon=(m,e)=>{const c=cos(e.mira),s=sin(e.mira),P=(u,y,v=0)=>[e.pie[0]+u*c+v*s,e.pie[1]+y,e.pie[2]-u*s+v*c],H_=e.alto+.75,n=ceil(H_/.3),k0=e.pie[0]*3,T=[[-.25,.105,0,.05],[.25,.092,2.1,.05],[.03,.06,4,.26],[-.52,.075,1.1,.22],[.50,.06,5.2,.20]],C=(j,y)=>{const[u,,f,v]=T[j];return P(u+(j<2?.06:.13)*sin(y*1.3+f+k0)+.03*sin(y*3.7+f),y,v+(j<2?.045:.03)*sin(y*1.3+f*2+k0))};
 for(let j=0;j<5;j++)for(let i=0;i<n-(j>2?3:0);i++){const a=i*.3-.12,b=a+.3,r=y=>T[j][1]*(.72+.42*y/H_)*(1+.22*sin(y*5.1+j*2));palo(m,C(j,a),C(j,b),r(a),r(b),7)}
 for(let y=.3,i=0;y<=e.alto+.03;y+=.3,i++){const d=(i%2?1:-1)*(.02+.04*hs(i,k0,7)),a=C(0,y+d),b=C(1,y-d),q=[(a[0]+b[0])/2,(a[1]+b[1])/2-.05-.04*hs(i,2),(a[2]+b[2])/2],g=.028+.022*hs(i,k0,3);palo(m,a,q,g*1.5,g,5);palo(m,q,b,g,g*1.4,5)}
 for(let i=0;i<9;i++){const y=.15+hs(i,k0)*.5,u=(i%2?1:-1)*(.26+.6*hs(i,k0,2));palo(m,C(i%2,y+.25),P(u,-.03,.12+(hs(i,4)-.3)*.5),.06,.03,6)}for(let i=0;i<16;i++){const y=1+hs(i,k0,5)*(e.alto-1.6),j=i%5;palo(m,C(j,y),P(T[j][0]*1.25+(hs(i,8)-.5)*.2,y-.5-hs(i,9)*.7,.12),.018,.005,4)}};
/** estribos tallados en una franja de piedra: hueco de mano y canto de pie */
const estribos=(m,e)=>{const c=cos(e.mira),s=sin(e.mira),f=(p)=>[e.pie[0]+p[0]*c+p[2]*s,e.pie[1]+p[1],e.pie[2]-p[0]*s+p[2]*c];f.v=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];caja(m,-.46,.46,-.02,e.alto-.01,.13,.62,{f,q:'s',pat:PAT.tinte,e:1.2});for(const g of[-1,1])caja(m,g*.40-.07,g*.40+.07,-.02,e.alto-.02,.05,.2,{f,pat:PAT.tinte,ta:.03,e:1.2});let i=0;for(let y=.3;y<=e.alto+.03;y+=.3,i++){const w=.27-.05*hs(i,e.pie[0]);caja(m,-w,w,y-.10,y+.0,-.05,.2,{f,pat:PAT.tinte,ta:.025,e:2})}};
export function haz(O,nivel=1){L.semilla(9091);const lej=nivel>1,ar=O.m('arenisca'),ta=O.m('talla'),la=O.m('ladrillo'),md=O.m('madera'),lo=O.m('loto'),it=O.m('interior');ESC.length=AR.length=RA.length=HI.length=AG.length=0;
 for(const s of[-1,1]){const F=pon(s*PX,0,0),E=lej?30:1.2;
  // pie de ladrillo en dos gradas
  caja(la,-2.95,2.95,-4.3,.45,-2.95,2.95,{f:F,q:'s',pat:PAT.ladrillo,top:PAT.tinte,e:E});caja(la,-2.6,2.6,.45,PED,-2.6,2.6,{f:F,q:'s',pat:PAT.ladrillo,top:PAT.tinte,e:E});
  if(lej){caja(ar,-1.5,1.5,PED,AB-.5,-1.5,1.5,{f:F,q:'st',e:30});for(const y of[R1,R2])caja(ar,-2.55,2.55,y-.5,y,-2.55,2.55,{f:F,e:30});caja(ar,-2.7,2.7,AB-.5,AB,-3.3,3.3,{f:F,e:30})}
  else{
   // fuste por pisos; en los dos descansos lo cruza un paso con arco de herradura
   const tro=(y0,y1,q)=>{const vh=2.5,vw=.62;for(const[z0,z1]of q?[[-1.5,-vw],[vw,1.5]]:[[-1.5,1.5]])caja(ar,-1.5,1.5,y0,q?y0+vh:y1,z0,z1,{f:F,q:q?(z0<0?'st':'st'):'st',pat:PAT.sillar,e:1.05});if(q){caja(ar,-1.5,1.5,y0+vh,y1,-1.5,1.5,{f:F,q:'t',pat:PAT.sillar,e:1.05});for(const g of[1,-1])herradura(ta,dentro(F,pon(g*1.5,y0,0,g*PI/2)),1.16,2.42)}};tro(PED,R1-.45,0);tro(R1,R2-.45,1);tro(R2,AB-.5,s<0?0:1);
   // paneles: marco y talla en las dos caras largas (dos tercios, lisos)
   for(const g of[1,-1])for(const[y0,y1,ban]of[[2.0,5.2,'p'],[8.95,11.4,'l'],[13.4,17.6,'n']]){const f=dentro(F,pon(0,0,g*1.5,g>0?0:PI));for(const[a,b,c,d]of[[-1.42,-1.2,y0,y1],[1.2,1.42,y0,y1],[-1.42,1.42,y0-.22,y0],[-1.42,1.42,y1,y1+.22]])caja(ta,a,b,c,d,-.1,.12,{f,q:'b',e:3,pat:PAT.tinte});if(ban!=='n'){const yy=ban==='p'?[2.35,3.95,1,1.6]:[9.7,10.7,4.3,1];quad(ta,f([-1.18,yy[0],.012]),f([1.18,yy[0],.012]),f([1.18,yy[1],.012]),f([-1.18,yy[1],.012]),f.v([0,0,1]),{e:.8,pat:1,uv:(p,u,v)=>[u*2.36+s*2+g*3+12,-(yy[2]+yy[3]*(1-v))]})}}
   // repisas con ménsulas y barandilla. Cada una tiene su agujero para la escala
   const rep=(y,h,X=2.55,Z=2.55,gr=.45)=>{const[a,b,c,d]=h||[9,9,9,9];const P_=(x0,x1,z0,z1)=>{if(x1-x0<.02||z1-z0<.02)return;caja(ar,x0,x1,y-gr,y,z0,z1,{f:F,q:(x0>-X+.01?'i':'')+(x1<X-.01?'d':'')+(z0>-Z+.01?'b':'')+(z1<Z-.01?'f':''),pat:PAT.tinte,e:1.2})};if(!h)P_(-X,X,-Z,Z);else{P_(-X,a,-Z,Z);P_(b,X,-Z,Z);P_(a,b,-Z,c);P_(a,b,d,Z);for(const[p,q,v]of[[[a,c],[a,d],[1,0,0]],[[b,c],[b,d],[-1,0,0]],[[a,c],[b,c],[0,0,1]],[[a,d],[b,d],[0,0,-1]]])quad(ar,F([p[0],y-gr,p[1]]),F([q[0],y-gr,q[1]]),F([q[0],y,q[1]]),F([p[0],y,p[1]]),v,{e:2,pat:PAT.tinte,uv:()=>[4,10]})}
    for(const g of[1,-1])for(let i=-1;i<=1;i++){for(const[f]of[[dentro(F,pon(i*1.05,y-gr,g*1.5,g>0?0:PI))],[dentro(F,pon(g*1.5,y-gr,i*1.05,g>0?PI/2:-PI/2))]]){const r=[3,-10,PAT.tinte],W=.2,D_=min(X,Z)-1.65,A=[[0,0],[D_,0],[D_*.75,-.35],[0,-.85]];for(const s_ of[1,-1]){const q=A.map(([z,yy])=>f([s_*W,yy,z]));tri(ar,q[0],q[1],q[2],f.v([s_,0,0]),r,r,r);tri(ar,q[0],q[2],q[3],f.v([s_,0,0]),r,r,r)}for(const[p,q]of[[1,2],[2,3]])quad(ar,f([-W,A[p][1],A[p][0]]),f([W,A[p][1],A[p][0]]),f([W,A[q][1],A[q][0]]),f([-W,A[q][1],A[q][0]]),f.v([0,-.6,1]),{e:3,pat:PAT.tinte,uv:()=>[3,10]})}}};
   if(s<0){rep(R1);rep(R2,[1.55,2.45,-.90,.18]);rep(AB,[-.13,.95,-2.5,-1.55],2.75,3.5,.5)}else{rep(R1);rep(R2);rep(AB,null,2.75,3.5,.5)}
   {const b=(y,X,Z,k,sa)=>{const q=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]].map(([a,c])=>[a*.955,y,c*.955]);for(let i=0;i<4;i++)if(!sa.includes(i))baranda(ar,F,q[i],q[(i+1)%4],s>0?.34:.16,k*10+i+(s>0?50:0))};b(R1,2.55,2.55,1,s<0?[3]:[]);b(R2,2.55,2.55,2,s>0?[1]:[]);b(AB,2.75,3.5,3,s>0?[1,2]:[])}
  }
  // capitel de elefantes
  mete(ta,talla(capitel(s>0),[-3.7,3.7,-.1,4.5,-2.4,2.4],lej?.26:.075,lej?520:15000),{f:pon(s*PX,AB,0),id:s+12});
  caja(ar,-2.4,2.4,GU-.22,GU,-2.32,2.32,{f:F,pat:PAT.tinte,e:lej?9:1.2});caja(ar,-1.55,1.55,GU,V[0]+.75,-1.0,1.0,{f:F,q:'st',pat:PAT.sillar,e:lej?9:1.2});
  // dados entre viga y viga, con cabezas de espiga
  for(const i of[0,1]){caja(ar,-1.25,1.25,V[i]+GV+.4,V[i+1]+.75,-1.02,1.02,{f:F,q:'st',pat:PAT.tinte,s0:i*7,e:lej?9:1.2});if(!lej)for(const g of[1,-1])caja(ta,-.42,.42,V[i]+GV+1.15,V[i]+GV+1.95,-.2,.2,{f:dentro(F,pon(0,.55,g*1.1)),pat:PAT.tinte,ta:.05,e:3})}
  for(const y of V)if(!lej)for(const g of[1,-1]){caja(ta,-.55,.55,y+1.15,y+2.15,-.22,.22,{f:dentro(F,pon(0,.15,g*(FO+.05))),pat:PAT.tinte,ta:.06,e:3})}}
 // las tres vigas y sus puntas
 const n=lej?10:46;viga(ar,ta,V[0],-9.7,9.7,{n,fr:!lej,id:1});viga(ar,ta,V[1],-9.7,9.7,{n,hue:lej?[]:[HU2],fr:!lej,id:2});viga(ar,ta,V[2],-9.7,8.3,{n,hue:lej?[]:[HU3],id:3});
 {const te=talla(punta(),[-.4,4.2,-.5,2.5,-1.5,1.5],lej?.26:.075,lej?150:4200),tr=talla(punta(5),[-.4,2.6,-.5,2.5,-1.5,1.5],lej?.3:.09,lej?80:1500);for(const y of V)for(const s of[1,-1]){const r=y===V[2]&&s>0||y===V[0]&&s<0;mete(ar,r?tr:te,{f:s>0?pon(r?8.2:9.6,y,0):(p=>{const g=q=>[-9.6-q[0],y+q[1],q[2]];g.v=v=>[-v[0],v[1],v[2]];return g})(),id:y+s})}
  if(!lej)mete(ar,talla(p=>max(punta()(p),1.3-p[0]+.5*ru(p[1]*2,p[2]*2,3)),[.5,4.2,-.5,2.5,-1.5,1.5],.08,3600),{f:pon(9.7,-1.7,7.2,.6,.25,-.5),id:33})}
 mete(ta,talla(losaOjo,[-5,5,V[1]+GV-.1,V[2]+1.4,-.6,.6],lej?.3:.09,lej?260:6000),{id:21});
 // balaustres entre la primera y la segunda
 for(const x of[-2.3,2.3]){const y0=V[0]+GV+COM(x)-.06,y1=V[1]+COM(x)+.06;caja(ar,x-.36,x+.36,y0,y1,-.36,.36,{q:'st',pat:PAT.tinte,s0:x*3,e:lej?9:1.4});if(!lej)for(const k of[.3,.62])caja(ta,x-.46,x+.46,lp(y0,y1,k),lp(y0,y1,k)+.22,-.46,.46,{pat:PAT.tinte,ta:.04,e:3})}
 // arriba: el loto y las tinajas
 {const y=V[2]+GV+1.14,k=lej?10:28;caja(ar,-1.3,1.3,y-.4,y+.35,-1.3,1.3,{q:'s',pat:PAT.tinte,e:lej?9:1.3});torno(lo,[[1.05,y+.35],[1.15,y+.6],[.8,y+1.0],[.72,y+1.5],[1.0,y+2.0],[1.55,y+2.55],[1.62,LO-.15]],{n:k,pat:PAT.tinte,id:2});torno(lo,[[1.75,LO-.15],[1.75,LO]],{n:k,pat:PAT.tinte,id:3});
  {const nn=lej?8:24;for(let i=0;i<nn;i++){const t=i/nn*2*PI,w=(i+1)/nn*2*PI,r=[3,-10,PAT.tinte];tri(lo,[0,LO,0],[cos(t)*1.75,LO,sin(t)*1.75],[cos(w)*1.75,LO,sin(w)*1.75],[0,1,0],r,r,r)}}
  // pétalos: dos vueltas; falta uno donde llega la escala
  const pet=(t,r0,r1,h,an,y0,cu,ro)=>{const nu=lej?2:5,nv=lej?3:7,P=(u,v,k)=>{const an_=an*sin(PI*min(1,.30+.70*v)**.9)*(v>.97?.06:1)+.02,a=t+u*an_/(lp(r0,r1,v)),r=lp(r0,r1,v**1.3)+.10*(1-u*u)*sin(v*PI)-k*.13*(1-v*.6),vv=min(v,ro);return[cos(a)*r,y0+h*vv-cu*vv**4,sin(a)*r]},id=[floor(t*9),-10,PAT.tinte];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){if((j+.5)/nv>ro)continue;const u0=lp(-1,1,i/nu),u1=lp(-1,1,(i+1)/nu),v0=j/nv,v1=(j+1)/nv;for(const k of lej?[0]:[0,1]){const A=P(u0,v0,k),B=P(u1,v0,k),C=P(u1,v1,k),D=P(u0,v1,k),h_=[cos(t)*(k?-1:1),.25*(k?1:-1),sin(t)*(k?-1:1)];tri(lo,A,B,C,h_,id,id,id);tri(lo,A,C,D,h_,id,id,id)}}};
  for(let i=0;i<9;i++){const t=PI+(i+.0)*2*PI/9;if(i===0)continue;pet(t,1.55,2.75,2.55,.98,LO-1.1,.35,i===3||i===5?.62:1)}for(let i=0;i<9;i++){const t=PI+(i+.5)*2*PI/9;pet(t,1.3,2.9,1.5,.85,LO-1.6,.35,i===6?.6:1)}
  torno(lo,[[.42,LO],[.34,LO+.8],[.30,LO+1.7],[.55,LO+2.2],[.98,LO+2.75],[1.02,LO+2.95],[.86,LO+3.08],[.0,LO+3.02]],{n:lej?7:18,pat:PAT.tinte,id:7});
  for(const s of[-1,1]){const f=pon(s*PX,V[2]+GV+COM(PX)-.05,0),e=1.08,p=[[.55,0],[.62,.15],[.40,.32],[.55,.5],[.95,.95],[1.05,1.35],[.86,1.75],[.48,1.98],[.44,2.15],[.72,2.35],[.70,2.42],[.35,2.38]].map(q=>q.map(v=>v*e));torno(lo,s>0?p.slice(0,7):p,{f,n:lej?7:20,pat:PAT.tinte,id:s+20});if(!lej)caja(ar,-.9,.9,-.1,.2,-.9,.9,{f,pat:PAT.tinte})}
 }
 // al pie: el muelle de ladrillo, la escalera de obra que sube al primer piso, y lo que se ha caído
 {const x0=-10.15,x1=-8.78,N=17,ru_=.35,z0=6.95;caja(la,-12.7,-9.1,-4.3,.02,-2.9,7.9,{q:'s',pat:PAT.ladrillo,top:PAT.tinte,e:lej?30:1.6});
  for(let i=0;i<N;i++){const y=R1*(i+1)/N,b=i<9?-.1:y-1.5-.9*sin((i-9)/7*PI)*0-.35*(1-sin(PI*(i-8.5)/8)),za=z0-ru_*(i+1);caja(la,x0,x1,b,y,za,za+ru_,{q:i<9?'s':'',pat:PAT.ladrillo,top:PAT.tinte,e:lej?30:1.4});if(!lej&&!(i>4&&i<8)&&i!==12)caja(la,x0-.24,x0,b,y+.42-.2*hs(i,3),za,za+ru_,{q:i<9?'s':'',pat:PAT.ladrillo,top:PAT.tinte,e:1.4})}
  caja(la,x0-.24,x1,R1-1.9,R1,-1.15,z0-ru_*N,{pat:PAT.ladrillo,top:PAT.tinte,e:lej?30:1.4});caja(la,x0-.24,x1+.1,-.1,R1-1.9,-1.15,-.1,{q:'st',pat:PAT.ladrillo,e:lej?30:1.4});caja(la,x0-.24,x0,R1,R1+.5,-1.15,.3,{pat:PAT.ladrillo,top:PAT.tinte,e:lej?30:1.4});
  if(!lej)for(let i=0;i<11;i++)bloque(ar,pon(az(6.6,11),-.55+az(.3),az(3.8,7),az(6),az(-.6,.6),az(-.6,.6)),az(.7,1.6),az(.5,1),az(.6,1.2),{id:i,ch:.08,j:.1})}
 // el agua de lluvia que guardan las tinajas y el loto rebosa por los caños de la primera viga. [x,y,z, largo, ancho, tipo, …]
 {for(const[x,w,k]of[[-3.35,.30,1],[-2.55,.13,2],[2.35,.42,3],[3.25,.20,4]]){const y=V[0]+COM(x);AG.push(x,y+.12,1.62,w,-2.12,k,.9,.9);if(!lej)caja(ta,x-w-.16,x+w+.16,y+.02,y+.40,1.2,1.72,{pat:PAT.tinte,e:3})}}
 if(!lej){
  const A=-PX,e=o=>ESC.push({paso:.3,ancho:.5,...o});
  e({id:'dos',clase:'raiz',pie:[A+2.0,R1,-.75],alto:R2-R1,mira:PI});e({id:'tres',pie:[A+.02,R2,-2.03],alto:AB-R2,mira:-PI/2});
  e({id:'lomo',clase:'talla',pie:[A+1.35,AB,-2.50],alto:GU-AB,mira:0});e({id:'primera',pie:[A+1.80,GU,-FO-.22],alto:V[0]+GV+COM(4.4)-GU,mira:0});
  e({id:'segunda',clase:'raiz',pie:[3.62,V[0]+GV+COM(3.62),.92],alto:V[1]-V[0],mira:-PI/2});e({id:'tercera',clase:'talla',pie:[-4.28,V[1]+GV+COM(4.28),-.90],alto:V[2]-V[1],mira:-PI/2});e({id:'loto',pie:[-2.05,V[2]+GV+COM(2.05),0],alto:LO-(V[2]+GV+COM(2.05)),mira:PI/2});
  const rz=O.m('raiz');for(const o of ESC)o.clase==='raiz'?raigon(rz,o):o.clase==='talla'?estribos(ta,o):escala(md,o);
  const P=(s,x,y,z)=>[s*PX+x,y,z];
  // raíces pegadas a la piedra: bajan por el fuste y saltan cada repisa
  {const baja=(x0,y0,y1,R,fase)=>{const K=[];for(let y=y0;y>=y1;y-=1.15){let z=1.66;for(const r of[R1,R2])z=max(z,lp(2.78,1.66,cl((abs(y-r+.2)-.45)/1.5)));z=max(z,lp(3.62,1.66,cl((abs(y-AB+.25)-.45)/2.2)));if(y>AB+.6)z=max(z,lp(2.75,1.75,cl((y-GU-.2)/2)));if(y<1.6)z=max(z,2.75);K.push(P(1,x0+.42*sin(y*.55+fase)+.22*sin(y*1.31+fase*2),y,z+.05))}return{K,R}};RA.push(baja(-.7,27.2,.2,.34,0),baja(.75,26.9,5.2,.24,2),baja(.2,26.5,13,.17,4))}
  RA.push({K:[P(-1,1.62,AB-.6,-1.2),P(-1,1.68,AB-2.4,-.7),P(-1,1.7,R2+2.6,-1.05),P(-1,1.75,R2+1.1,-.72),P(-1,1.95,R2+.2,-.8),P(-1,2.0,R2-.8,-.8)],R:.20});
  AR.push({t:'higuera',p:P(1,1.2,V[0]+GV+.2,.3),h:5.2},{t:'higuera',p:P(-1,-1.4,V[1]+GV+.2,.4),h:3.2});HI.push({K:[P(1,-.6,V[1]+.2,1.6),P(1,-.7,V[1]-1.4,1.7),P(1,-.6,V[1]-3,1.75)],R:.6},{K:[P(-1,1.9,R2-.2,2.6),P(-1,1.9,R2-1.6,2.65),P(-1,2,R2-3,2.6)],R:.45})}
}
export const ruta=()=>{const P=[],p=(n,x,y,z,o={})=>P.push({n,p:[x,y,z],...o}),A=-PX,b1=x=>V[0]+GV+COM(x),b2=x=>V[1]+GV+COM(x),b3=x=>V[2]+GV+COM(x);
 p('al pie de la puerta',-14.2,0,5.6,{suelo:1});p('el muelle de ladrillo',-11.6,0,7.3);p('la escalera de ladrillo',-9.45,0,7.3);p('',-9.45,R1,1.0);p('primer descanso: el balcón',-9.3,R1,.25,{descanso:1});p('',-8.35,R1,0);p('entras en el pilar',A-1.6,R1,0);p('dentro del pilar',A,R1,0);p('sales junto al agua',A+1.75,R1,.1);p('',A+2.0,R1,.05);
 p('segundo descanso: subes por las raíces',A+2.0,R2,-1.36,{e:'dos',descanso:1});p('',A+2.0,R2,-2.0);p('la espalda del pilar',A+.95,R2,-2.03);p('los pies de los elefantes',A-.62,AB,-2.03,{e:'tres',descanso:1});p('',A-.75,AB,-2.88);p('',A+1.35,AB,-2.95);p('el lomo del elefante',A+1.35,GU,-1.98,{e:'lomo',descanso:1});p('',A+1.80,GU,-2.05);
 p('primera viga',A+1.80,b1(4.4),-1.0,{e:'primera',descanso:1});for(const x of[-3,-1.5,0,1.5,3])p(x===0?'encima de la cascada':'',x,b1(x),-.95);p('',3.35,b1(3.35),-.3);p('',4.12,b1(4.12),-.05);p('',4.12,b1(4.12),.80);
 p('segunda viga',2.9,b2(2.9),.96,{e:'segunda',descanso:1});for(const x of[.9])p('',x,b2(x),.98);
 p('EL OJO: lo cruzas de lado a lado',0,b2(0),.55,{descanso:1});p('',0,b2(0),-.7);for(const x of[-1,-2.2,-3.7])p('',x,b2(x),-.92);
 p('tercera viga',-4.88,b3(4.88),-.90,{e:'tercera',descanso:1});p('',-4.55,b3(4.55),.05);p('',-4.2,b3(4.2),.35);p('',-3.2,b3(3.2),.35);p('al pie del loto',-2.45,b3(2.45),0);p('DENTRO DEL LOTO',-1.28,LO,0,{e:'loto',descanso:1,premio:1});p('',-.9,LO,.75);return P};
