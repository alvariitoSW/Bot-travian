// LA COLUMNA DE LA ESFINGE · 45 m · local: +x hacia donde mira la esfinge, y=0 al pie. Se sube en espiral: por dentro, por fuera y por dentro.
import * as L from './lib.mjs';const {hypot:H,abs,sin,cos,max,min,PI,floor,atan2,sqrt,exp,round}=Math,{cl,lp,ss,ru,PAT,pon,quad,caja,bloque,palo,torno,tambor,canto,escala,tri,talla,mete,une,quita,corta,elip,cubo,tubo,almendra,poligono,curva,hs,az,pr}=L;
export const D=2*PI/44,rF=y=>lp(2.15,1.84,(y-4.5)/27)+.06*sin(PI*cl((y-4.5)/27)),HUE=1.40,PASO=.349;const n2=a=>((a%(2*PI))+2*PI)%(2*PI),entre=(t,a,b)=>n2(t-a)<=n2(b-a);
// ── las cuentas de la subida ──
export const PU={y:6.6,h:2.3};                                      // la puerta, en −x
export const E1={y0:6.6,t0:PI+.40,n:42};E1.t1=E1.t0+E1.n*PASO;      // caracol de abajo: 6,6 → 15
export const B1={a:E1.t1+.12,b:E1.t1+1.95,y0:15,y1:18};             // el primer mordisco
export const FU={t0:E1.t1+1.25,y0:15,n:45,corte:[21,35]};           // peldaños de fuera: uno por estría. Faltan del 21 al 34
const tj=j=>FU.t0+j*D,yj=j=>FU.y0+.2*(j+1);export const TA={y:yj(20),a:tj(20)+D*.4,b:tj(35)+D*.6};
export const B2={a:tj(44)-.25,b:tj(44)+1.40,y0:24,y1:27};           // el segundo
export const E2={y0:24,n:38};{const q=n2(3.89-(B2.b+.1+E2.n*PASO));E2.t0=B2.b+.1+q;E2.t1=E2.t0+E2.n*PASO}
export const YC=31.6,YE=34.5,KC=1.2,KS=1.5,OX=.95,sx=a=>OX+a*KS;                                         // suelo del cuarto del capitel · suelo de la esfinge
const VEN=[];{const ve=(E,k,w,h,b=1.15)=>{const t=E.t0+(k+.5)*PASO,y=E.y0+.2*(k+1)+b,i=round(n2(t)/D-w/2);VEN.push({a:i*D-.001,b:(i+w)*D+.001,y0:y,y1:y+h})};for(const k of[5,10,15,28,33,38])ve(E1,k,3,1.25,.95);ve(E1,22,7,1.9,.55);for(const k of[6,12,28,33])ve(E2,k,3,1.25,.95);ve(E2,20,7,1.9,.55)}
const HUECOS=[{a:PI-2*D-.001,b:PI+2*D+.001,y0:PU.y,y1:PU.y+PU.h},{...B1},{...B2},...VEN];export const vale=(t,y)=>!HUECOS.some(h=>y>h.y0&&y<h.y1&&entre(t,h.a,h.b));
// ── la esfinge ── y desde 0 (suelo del capitel)
const ALA=curva([[1.05,3.5],[.35,2.9],[-.7,3.25],[-1.75,4.1],[-2.45,5.35],[-2.62,6.55],[-2.25,7.45],[-1.65,7.8],[-1.95,7.15],[-1.92,6.35],[-1.5,5.55],[-.8,5.05],[0,4.85],[.85,4.7]],5,true);
const EJE=curva([[.9,4.1],[-.1,3.95],[-1.1,4.5],[-1.9,5.5],[-2.25,6.6],[-1.75,7.7]],6);
const plumas=(x,y)=>{let m=9,s=0,l=0;for(let i=0;i<EJE.length-1;i++){const a=EJE[i],b=EJE[i+1],ex=b[0]-a[0],ey=b[1]-a[1],q=ex*ex+ey*ey,t=cl(((x-a[0])*ex+(y-a[1])*ey)/q),X=x-a[0]-ex*t,Y=y-a[1]-ey*t,d=H(X,Y);if(d<m){m=d;s=Math.sign(ex*Y-ey*X)*d;l=i+t}}return[s,l]};
export const ala=(p,roto)=>{const d2=poligono(p[0],p[1],ALA);if(d2>.9)return d2;const[s,l]=plumas(p[0],p[1]);let g=.055*abs(sin((s*1.0+.12*l)*PI/.27));if(l<9)g=.05*abs(sin(l*1.25+floor(s/.24)*1.57));const e=.25*(1-.35*ss(6,30,l))-g*ss(0,.12,-d2);let d=max(d2,abs(p[2])-e);if(roto)d=max(d,roto(p));return d};
const LOMO=x=>x<-2.42?3.0:min(4.6,3.0+.16*Math.ceil((x+2.42)/.25));
export const esfinge=(ro=true)=>p=>{const[x,y,z]=p,a=abs(z),q=[x,y,a];
 let d=une(tubo(p,[-1.95,2.0,0],[-.75,3.05,0],.95,.93),tubo(p,[-.75,3.05,0],[1.1,4.1,0],.93,1.02),.25);
 d=une(d,elip(q,[-1.72,1.5,.62],[1.32,1.5,.66]),.10);                          // ancas
 d=une(d,tubo(q,[-1.9,.36,.86],[-.72,.32,.92],.36,.30),.10);                   // pata de atrás
 {const dd=.05*abs(sin((a-.92)*PI/.21));if(x>-.9)d=max(d,-(.03-dd)+min(0,0)-9)}
 let pa=une(tubo(q,[1.2,3.9,.52],[1.58,2.0,.58],.56,.37),tubo(q,[1.58,2.0,.58],[1.62,.35,.58],.37,.33),.2);pa=une(pa,elip(q,[1.98,.27,.58],[.72,.30,.38]),.12);if(y<.5&&x>2)pa+=.035*(.5+.5*cos((a-.58)*2*PI/.24));d=une(d,pa,.18);
 d=min(d,max(abs(x-.45)-1.3,y-3.5,a-.62,-y));                                   // la losa que cierra entre patas y vientre…
 {const c=cos(1.17),s=sin(1.17),u=(x-.42)*c+(y-1.22)*s,v=-(x-.42)*s+(y-1.22)*c,o=almendra(u,v,2.0,.86);d=quita(d,o,.05);if(a>.45&&o<.17)d=min(d,max(o-.16,-o,a-.74)+.0)} // …y el ojo de aire, con su reborde
 // cuello, cabeza de perfil recto, tocado
 let k=tubo(p,[1.0,4.5,0],[1.18,5.7,0],.66,.52);k=une(k,elip(p,[1.22,6.42,0],[.74,.92,.64]),.12);
 k=une(k,cubo([x-.0,y,z],[1.66,6.30,0],[.26,.66,.44],.22),.2);                  // la cara, plana
 k=une(k,tubo(p,[1.86,6.92,0],[2.12,6.32,0],.10,.13),.09);                      // frente y nariz, una sola recta
 k=une(k,elip(p,[1.86,5.78,0],[.24,.17,.26]),.12);k=min(k,elip(p,[2.0,6.09,0],[.10,.055,.24]));k=min(k,elip(p,[1.98,5.99,0],[.09,.05,.20]));
 d=une(d,k,.16);
 {const ro_=.055*abs(sin(y*PI/.27)),su=.03*abs(sin(z*PI/.24));let c=cubo(p,[.70,5.72,0],[.56,1.42,.80-.10*ss(6.2,4.4,y)],.36)+ro_+su;c=une(c,elip(p,[1.10,6.75,0],[.86,.62,.76])+ro_,.08);c=min(c,tubo(q,[1.18,6.5,.60],[1.34,4.5,.52],.17,.13)+ro_*.6);c=max(c,-max(1.32+.30*ss(6.55,6.95,y)-x,abs(z)-.52,abs(y-6.1)-.95));d=min(d,c)} // la melena en rizos
 d=min(d,max(H((x-1.06)*.93,z)-.70-.10*ss(7.1,7.8,y),abs(y-7.42)-.34)+.03*abs(sin(atan2(z,x-1.06)*8)));
 d=min(d,max(abs(x+1.2)-1.62,a-.80,y-LOMO(x),LOMO(x)-.75-y));                          // lomo con peldaños
 d=max(d,-max(abs(x+1.3)-1.75,a-.60,LOMO(x)-y));d=max(d,-max(abs(x+.0)-.42,a-.60,4.6-y));
 {const w=ala([x,y,a-.92],ro&&z>0?(r=>r[1]-4.62-.25*ru(x*1.7,3,z*2)-(x<-.7?-(x+.7)*.55-.18*floor(3*ru(x*2.2,1,0)):0)):0);d=min(d,w)}
 if(ro){d=max(d,-(elip(p,[2.25,6.2,.1],[.16,.13,.3])));}                       // la punta de la nariz, rota
 {const c=tubo(p,[-2.7,1.1,.35],[-2.95,2.1,.95],.13,.12);d=min(d,c)}
 return max(d,-y)+.02*ru(x*3,y*3,z*3)};
// ── el capitel ── y desde 0 a 2,5
export const capitel=p=>{const[x,y,z]=p,r=H(x,z);let d=max(r-lp(1.84,2.42,ss(-.1,.75,y)),-y,y-1.22)+.03*abs(cos(atan2(z,x)*22))*(y>.2?1:0);
 const X=abs(x)-3.02,Y=y-.98,ro=H(X,Y),R=1.17,vo=(()=>{let a=max(ro-R,0);const th=atan2(Y,-X),sp=((Math.log(R/max(ro,.05))/.27-(PI/2-th))/(2*PI)),f=abs(sp-floor(sp)-.5)*2,g=ro>.24&&ro<R?ss(.42,.75,f):0;return[ro-R,g]})();
 const ba=max(abs(x)-3.02,abs(y-1.62+.34*ss(3,0,abs(x))*0)-.53),ca=.10*ss(.12,.30,abs(y-1.60))*0;let v=une(vo[0],ba,.05);const Zl=2.12-.16*(1-ss(0,2.4,abs(x)))-.13*(abs(x)>1.95&&vo[0]<0?vo[1]:0)-.10*(abs(x)<2.2&&abs(y-1.6)<.26?1:0);v=max(v,abs(z)-Zl);d=min(d,v);
 d=min(d,cubo(p,[0,2.26,0],[4.3,.24,2.42],.07));
 d=max(d,-(H(x-4.5,y-2.4,z+2.6)-1.0-.5*ru(x*2,y*2,z*2)));                        // esquina comida
 d=max(d,-max(r-HUE/KC,y-.12,-y-1));d=max(d,-max(abs(x)-1.55,abs(z)-1.85,.1-y,y-2.12)); // el cuarto de dentro
 d=max(d,-max(abs(x-(sx(.04)-.10)/KC)-.46,z-.29,-.72-z,2-y));                                 // la trampilla
 for(const s of[-1,1])d=max(d,-max(abs(x+.62)-.17,abs(y-1.35)-.40,abs(z)-3));    // dos rendijas de luz
 return d};
const peldaño=(m,t0,t1,y,r0,r1,h,inv)=>{const p=(r,t,y)=>[cos(t)*r,y,sin(t)*r],T=(t0+t1)/2,r=[floor(y*5)*1.7,-10,PAT.tinte],n=2;for(let i=0;i<n;i++){const a=lp(t0,t1,i/n),b=lp(t0,t1,(i+1)/n);for(const[yy,s]of[[y,1],[y-h,-1]]){tri(m,p(r0,a,yy),p(r1,a,yy),p(r1,b,yy),[0,s,0],r,r,r);tri(m,p(r0,a,yy),p(r1,b,yy),p(r0,b,yy),[0,s,0],r,r,r)}if(inv){tri(m,p(r1,a,y),p(r1,b,y),p(r1,b,y-h),[cos(T),0,sin(T)],r,r,r);tri(m,p(r1,a,y),p(r1,b,y-h),p(r1,a,y-h),[cos(T),0,sin(T)],r,r,r)}}for(const[t,s]of[[t0,-1],[t1,1]]){const h_=[-sin(t)*s,0,cos(t)*s];tri(m,p(r0,t,y),p(r1,t,y),p(r1,t,y-h),h_,r,r,r);tri(m,p(r0,t,y),p(r1,t,y-h),p(r0,t,y-h),h_,r,r,r)}};
const disco=(m,y,a,b,s=1,r1=HUE+.02)=>{const n=max(3,Math.ceil((b-a)/.26));for(let i=0;i<n;i++){const t=lp(a,b,i/n),w=lp(a,b,(i+1)/n),p=(r,t)=>[cos(t)*r,y,sin(t)*r],r=q=>[q[0]+50,-(q[2]+30),PAT.sillar];const A=p(r1,t),B=p(r1,w),C=[0,y,0];tri(m,C,A,B,[0,s,0],r(C),r(A),r(B))}};
export const ESC=[],AR=[],RA=[],HI=[];
export function haz(O,nivel=1){L.semilla(4711);const lej=nivel>1,ma=O.m('marmol'),mb=O.m('interior'),ca=O.m('caliza'),es=O.m('esfinge'),md=O.m('madera');ESC.length=0;RA.length=0;AR.length=0;HI.length=0;
 // gradas y plinto
 for(let i=0;i<7;i++){const h=6.5-i*.43;if(lej&&i%2)continue;caja(ca,-h,h,i*.36,(i+(lej?2:1))*.36,-h,h,{q:'s',pat:PAT.sillar,e:lej?20:1.6})}caja(ca,-3.05,3.05,2.52,3,-3.05,3.05,{q:'s',pat:PAT.tinte,e:lej?9:1.1});
 // basa: dos toros y una media caña
 {const T=[];for(let i=0;i<=8;i++){const a=-PI/2+PI*i/8;T.push([2.42+.36*cos(a),3.36+.36*sin(a)])}T.push([2.30,3.76],[2.24,3.9],[2.28,4.04]);for(let i=0;i<=6;i++){const a=-PI/2+PI*i/6;T.push([2.24+.18*cos(a),4.24+.18*sin(a)])}T.push([2.12,4.5]);torno(ma,lej?T.filter((_,i)=>i%4===0):T,{n:lej?14:66,pat:PAT.tinte,id:3})}
 // fuste: veinte tambores de cuatro gajos
 for(let i=0;i<18;i++){const y0=4.5+1.5*i,y1=y0+1.5,co=ss(9,17,i),q_=i<2?.3:1,f=pon((.17*(hs(i,1)-.5)+.16*co)*q_,0,(.15*(hs(i,2)-.5)-.12*co)*q_,0),Y=HUECOS.flatMap(h=>[h.y0,h.y1]);
  if(lej){tambor(ma,mb,{f,r0:rF(y0),r1:rF(y1),y0,y1,ne:16,ho:0,ch:0,nf:1,tapa:'',vale:(t,y)=>![B1,B2].some(h=>y>h.y0-.1&&y<h.y1&&entre(t,h.a,h.b)),hue:[7,8,13,14].includes(i)?HUE:0,id:i});continue}
  const me=(t,y)=>{const e=min(y-y0,y1-y),x=cos(t)*3,z=sin(t)*3,s=ss(.22,.30,ru(x*.7+i*.4,y*.8,z*.7)+.16*ss(.4,0,e)-.02+.10*sin(t*2+y*.23));let b=0;for(const h of[B1,B2]){const du=min(abs(((t-h.a+3*PI)%(2*PI))-PI),abs(((t-h.b+3*PI)%(2*PI))-PI))*2,dy=max(h.y0-y,y-h.y1,0);if(dy<.8&&!entre(t,h.a,h.b))b=max(b,.30*ss(.9,.0,H(du,dy)))}return .20*s+b};
  tambor(ma,mb,{f,r0:rF(y0),r1:rF(y1),y0,y1,ne:44,ho:.12,nf:3,Y,vale,hue:y0>=6?HUE:0,id:i,gajos:4,tapa:'',mella:me,fil:4,ch:.055})}
 if(lej){for(let j=0;j<45;j+=3){if(j>=21&&j<33)continue;peldaño(ma,tj(j)-D/2,tj(j+3)-D/2,yj(j+1),1.8,3.14,.6,1)}caja(md,0,1,0,.1,0,1,{f:pon(cos(tj(28))*2.5-.5,TA.y-.1,sin(tj(28))*2.5-.5)})}
 else{
  // dentro: macizo por abajo, caracoles, espigón
  disco(mb,PU.y,0,2*PI);disco(mb,6.0,0,2*PI);disco(mb,18.05,0,2*PI,-1);disco(mb,18.05,0,2*PI);disco(mb,24,0,2*PI);disco(mb,23.7,0,2*PI,-1);
  disco(mb,15,E1.t1,E1.t1+2*PI-3.75);disco(mb,14.8,E1.t1,E1.t1+2*PI-3.75,-1);disco(mb,YC,E2.t1,E2.t1+2*PI-3.75);disco(mb,YC-.2,E2.t1,E2.t1+2*PI-3.75,-1);
  for(const E of[E1,E2]){for(let k=0;k<E.n;k++)peldaño(mb,E.t0+k*PASO-.03,E.t0+(k+1)*PASO,E.y0+.2*(k+1),.14,HUE+.03,.24);palo(mb,[0,E.y0,0],[0,E.y0+.2*E.n+.02,0],.20,.20,10,0)}
  // fuera: peldaños en voladizo, uno por estría
  for(let j=0;j<FU.n;j++){if(j>=FU.corte[0]&&j<FU.corte[1]){if(hs(j,9)>.45){const a=tj(j),r=rF(yj(j)),g=pon(cos(a)*(r+.1),yj(j)-.12,sin(a)*(r+.1),-a);bloque(ma,g,.30+.16*hs(j,4),.2,.34,{id:j})}continue}const ro=hs(j,3)<.16?-.18:0,r=[j*2.3,-10,PAT.tinte];peldaño(ma,tj(j)-D/2-.05,tj(j)+D/2,yj(j),rF(yj(j))-.2,3.14+ro,.30,1)}
  // el andamio de madera donde faltan: frente abierto, sin barras cruzando los peldaños, y un apoyo claro al pie de la escala
  {const y=TA.y,n=9,P=(r,t,y)=>[cos(t)*r,y,sin(t)*r];for(let i=0;i<n;i++){const a=lp(TA.a,TA.b,i/n)+.01,b=lp(TA.a,TA.b,(i+1)/n)-.012;for(const[yy,s]of[[y,1],[y-.07,-1]])quad(md,P(1.9,a,yy),P(3.12+.12*hs(i,5),a,yy),P(3.12+.12*hs(i,5),b,yy),P(1.9,b,yy),[0,s,0],{e:2});quad(md,P(3.12+.12*hs(i,5),a,y),P(3.12+.12*hs(i,5),b,y),P(3.12+.12*hs(i,5),b,y-.07),P(3.12+.12*hs(i,5),a,y-.07),[cos(a),0,sin(a)],{e:2})}
   for(const t of[TA.a+.1,(TA.a+TA.b)/2,TA.b-.1]){palo(md,P(1.7,t,y-.17),P(3.2,t,y-.17),.09,.08,6);palo(md,P(1.95,t,y-1.5),P(3.0,t,y-.2),.07,.06,5)}
   // solo dos postes cortos en los extremos exteriores, sin barra que cruce la figura ni los peldaños
   palo(md,P(3.14,TA.a+.06,y-.2),P(3.14,TA.a+.06,y+.58),.042,.038,5);
   palo(md,P(3.14,TA.b+.02,y-.2),P(3.14,TA.b+.02,y+.68),.042,.038,5);
   // tabla-escalón al pie del paso entrante (TA.a) y peldaño claro al pie de la escala de subida (TA.b)
   const tIni=TA.a+.05,tSal=TA.b-.24;
   bloque(md,pon(cos(tIni)*2.58,y+.04,sin(tIni)*2.58,-tIni),.44,.08,.76,{id:801});
   bloque(ca,pon(cos(tSal)*2.54,y+.085,sin(tSal)*2.54,-tSal),.52,.17,.74,{id:802})}
 }
 // la rampa de los albañiles
 {const X0=-3.2,n=33,z=.95;if(lej){for(const s of[1,-1]){const a=[-2,-.5,s*z],b=[-16.4,-.5,s*z],c=[-2,6.6,s*z],d=[X0,6.6,s*z],r=p=>[p[0]+40,-(p[1]+20),PAT.poligonal];tri(ca,a,b,d,[0,0,s],r(a),r(b),r(d));tri(ca,a,d,c,[0,0,s],r(a),r(d),r(c))}quad(ca,[-16.4,-.1,-z],[X0,6.6,-z],[X0,6.6,z],[-16.4,-.1,z],[0,1,0],{e:20});quad(ca,[X0,6.6,-z],[-2,6.6,-z],[-2,6.6,z],[X0,6.6,z],[0,1,0],{e:20})}
  else{const cu=(x0,x1,y,yb)=>{for(const s of[1,-1])quad(ca,[x0,yb,s*z],[x1,yb,s*z],[x1,y,s*z],[x0,y,s*z],[0,0,s],{e:1.2,pat:PAT.poligonal,uv:p=>[p[0]+40,p[1]+20]});quad(ca,[x0,y,-z],[x1,y,-z],[x1,y,z],[x0,y,z],[0,1,0],{e:1,pat:PAT.tinte,uv:()=>[x0*3.1,10]});};
   cu(-3.2,-1.6,6.6,2.9);quad(ca,[-3.2,2.9,-z],[-3.2,6.6,-z],[-3.2,6.6,z],[-3.2,2.9,z],[-1,0,0],{pat:PAT.poligonal,uv:p=>[p[2]+9,p[1]+20]});
   // umbral claro de mármol y jamba de entrada arriba de la rampa (muestra dónde entra al fuste)
   caja(ma,-3.18,-1.86,6.58,6.74,-1.08,1.08,{q:'s',pat:PAT.sillar,e:1.2});
   for(const s of[-1,1])caja(ma,-2.52,-1.92,6.6,8.92,s*.78,s*1.20,{q:'s',pat:PAT.sillar,e:1.2});
   caja(ma,-2.66,-1.88,8.92,9.34,-1.32,1.32,{q:'s',pat:PAT.sillar,e:1.2});
   // dos losas escalonadas de arranque al pie de la rampa para señalar el primer pie
   caja(ma,-17.85,-16.88,-.45,.00,-1.34,1.34,{q:'s',pat:PAT.sillar,e:1.2});
   caja(ma,-17.10,-16.34,-.35,.18,-1.22,1.22,{q:'s',pat:PAT.sillar,e:1.2});
   for(const s of[-1,1])caja(ca,-17.05,-16.15,-.35,.88,s*1.04,s*1.50,{q:'s',pat:PAT.sillar,e:1.2});
   for(let i=0;i<n;i++){const x1=X0-.4*i,x0=x1-.4,y=6.6-.2*(i+1),fa=i>=5&&i<11,yb=x1>-6.4?.0:-.6;const yy=fa?3.0+.35*hs(i,1)-.25*abs(i-8)*0:y;if(fa){for(let q=0;q<3;q++)bloque(ca,pon((x0+x1)/2+az(-.2,.2),yy-.5+q*.33,lp(-.6,.6,q/2)+az(-.2,.2),az(6),az(-.4,.4),az(-.4,.4)),az(.5,.8),az(.3,.45),az(.4,.7),{id:i*3+q});cu(x0,x1,yy-.7,yb);continue}cu(x0,x1,y,yb);quad(ca,[x0,y-.2,-z],[x0,y-.2,z],[x0,y,z],[x0,y,-z],[-1,0,0],{pat:PAT.tinte,uv:()=>[i*3.3,10]})}
   for(const[x,y0,y1,s]of[[-5.2,2.3,5.6,-1],[-7.6,2.3,4.4,1]])quad(ca,[x,y0,-z],[x,y1,-z],[x,y1,z],[x,y0,z],[s,0,0],{pat:PAT.tosco,uv:p=>[p[2]+9,p[1]+20]});
   for(const s of[-.42,0,.42]){const a=[-5.0,5.64,s],b=[-7.75,4.46,s*1.05];for(const[o,h]of[[.0,[.4,1,0]],[-.08,[-.4,-1,0]]])quad(md,[a[0],a[1]+o,a[2]-.19],[b[0],b[1]+o,b[2]-.19],[b[0],b[1]+o,b[2]+.19],[a[0],a[1]+o,a[2]+.19],h,{e:3,pat:0});for(const g of[-.19,.19])quad(md,[a[0],a[1],a[2]+g],[b[0],b[1],b[2]+g],[b[0],b[1]-.08,b[2]+g],[a[0],a[1]-.08,a[2]+g],[0,0,g],{e:3})}
   for(let i=0;i<9;i++){const s=pr(.5)?1:-1;bloque(ca,pon(az(-7.8,-5),az(.1,.3),s*az(1.2,2.8),az(6),az(-.5,.5),az(-.5,.5)),az(.5,1),az(.35,.5),az(.4,.8),{id:i+70})}}}
 // capitel y esfinge
 mete(ma,talla(p=>capitel(p),[-4.6,4.6,-.4,2.7,-2.7,2.7],lej?.24:.06,lej?420:15000),{f:pon(.10,31.5,-.07,0,0,0,KC),id:77});
 mete(es,talla(esfinge(),[-3.5,3.1,-.1,8.2,-1.6,1.6],lej?.17:.052,lej?1100:34000),{f:pon(OX,YE,0,0,0,0,KS),id:41});
 if(!lej){for(const[x0,x1,z0,z1]of[[-1.55,1.55,HUE*.7,1.85],[-1.55,1.55,-1.85,-HUE*.7],[HUE*.7,1.55,-1,1],[-1.55,-HUE*.7,-1,1]])0;
  // suelo del cuarto, alrededor del hueco redondo
  for(let i=0;i<40;i++){const t=i/40*2*PI,w=(i+1)/40*2*PI,q=t=>{const c=cos(t),s=sin(t),k=min(1.86/max(abs(c),1e-6),2.22/max(abs(s),1e-6));return[c*k,YC,s*k]},A=[cos(t)*HUE,YC,sin(t)*HUE],B=[cos(w)*HUE,YC,sin(w)*HUE],C=q(w),E=q(t),r=p=>[p[0]+50,-(p[2]+30),PAT.sillar];tri(mb,A,B,C,[0,1,0],r(A),r(B),r(C));tri(mb,A,C,E,[0,1,0],r(A),r(C),r(E))}
  // escalas: la del andamio, la de la trampilla y la del lomo
  const tL=tj(35)-D*.5-.11,rl=2.52;ESC.push({id:'andamio',pie:[cos(tL)*rl,TA.y,sin(tL)*rl],alto:3.0,paso:.3,ancho:.5,mira:-tL});ESC.push({id:'trampilla',pie:[sx(.04),YC,.10],alto:2.9,paso:.3,ancho:.5,mira:0});ESC.push({id:'lomo',pie:[sx(-3.13),YE,0],alto:4.5,paso:.3,ancho:.5,mira:PI/2});for(const e of ESC)escala(md,e);
  // el ala rota, al pie, y las dos columnas menores: una en fila como fichas, otra en muñón
  mete(es,talla(p=>max(ala(p),4.55-p[1]-.3*ru(p[0]*2,3,1)),[-2.8,.2,4.0,8,-.4,.4],.055,5000),{f:pon(9.6,.15,2.6,.7,1.36,.1,KS),id:44});
  const rf=.66;for(let i=0;i<9;i++){const x=9.6-i*1.02-.12*i,z=-8.35+.16*i+az(-.12,.12);tambor(ma,mb,{f:pon(x+.2,.42+.05*hs(i),z,.18+az(-.12,.12),0,PI/2-.42-az(0,.25)),r0:rf-.012*i,y0:-.45,y1:.45,ne:22,ho:.05,nf:2,id:i+30,ch:.03})}
  for(let i=0;i<3;i++)tambor(ma,mb,{f:pon(10.9+.05*i,0,-8.7,i*.4),r0:rf+.02-.01*i,y0:.35+.9*i,y1:.35+.9*(i+1)-(i==2?.25:0),ne:22,ho:.05,nf:2,id:i+50,mella:i==2?(t,y)=>.2*ss(1.9,2.7,y+.5*sin(t)):undefined,fil:2});caja(ca,10.05,11.75,-.3,.35,-9.55,-7.85,{q:'s',pat:PAT.tinte});
  {const x=10.4,z=-3.6;caja(ca,x-.85,x+.85,-.3,.35,z-.85,z+.85,{q:'s',pat:PAT.tinte});for(let i=0;i<6;i++)tambor(ma,mb,{f:pon(x+.03*i,0,z,i*.3),r0:rf+.02-.012*i,y0:.35+.9*i,y1:.35+.9*(i+1),ne:22,ho:.05,nf:2,id:i+60,fil:2,mella:i>4?(t,y)=>.4*ss(4.9,5.8,y+.7*sin(t+1)):undefined})}
  // cascote de los mordiscos: gajos y sillares medio enterrados
  for(let i=0;i<14;i++){const a=B1.a+.4+az(-.9,1.4),r=az(6.9,10.5);bloque(ma,pon(cos(a)*r,az(-.12,.22),sin(a)*r,az(6),az(-.5,.5),az(-.5,.5)),az(.6,1.3),az(.5,.9),az(.5,1),{id:i+90,ch:.07,j:.09})}
  for(let i=0;i<26;i++){const a=az(2*PI),r=az(7,12);if(cos(a)<-.75)continue;canto(ca,cos(a)*r,-.02,sin(a)*r,az(.14,.42))}
  // lo que ha crecido
  {const t=(B1.a+B1.b)/2,q=(t,r,y)=>[cos(t)*r,y,sin(t)*r],s=(t,y)=>q(t,rF(y)+.03,y);const a=B1.b+.15;RA.push({K:[q(B1.b-.05,1.5,15.1),s(a,15.05),s(a+.08,13.6),s(a-.10,11.4),s(a+.06,9.2),s(a-.02,7),s(a+.05,4.9),q(a+.1,2.75,3.4),q(a+.12,3.3,2.95)],R:.30},{K:[q(B1.b-.1,1.6,15.1),s(a+.3,14.6),s(a+.55,12.9),s(a+.45,11),s(a+.62,8.6)],R:.18},{K:[s(a,15),s(a-.35,13.9),s(a-.42,12.1),s(a-.30,10.4)],R:.15});AR.push({t:'higuera',p:q(B1.b-.02,1.75,15.05),h:3.6});HI.push({K:[q(B2.b-.05,1.95,24.1),s(B2.b+.06,23.1),s(B2.b+.02,21.9),s(B2.b+.12,20.8)],R:.5})}
 }}
// ── la subida, punto a punto (local) ──
export const ruta=()=>{const P=[],p=(n,x,y,z,o={})=>P.push({n,p:[x,y,z],...o}),q=(t,r,y,n='',o={})=>p(n,cos(t)*r,y,sin(t)*r,o);const e=id=>ESC.find(o=>o.id===id);
 p('al pie de la rampa',-17.4,0,0,{suelo:1});p('rampa de los albañiles',-8.2,4.1,0);p('la tabla',-7.7,4.45,0);p('arriba de la tabla',-5.0,5.65,0);p('umbral',-2.7,6.6,0,{descanso:1});p('dentro, abajo',-.85,6.6,0);
 for(let k=0;k<E1.n;k+=1){const t=E1.t0+(k+.55)*PASO;q(t,.90,E1.y0+.2*(k+1),k===22?'la ventana del caracol':'',k===22?{descanso:1}:{})}q(E1.t1+.6,.9,15);q(E1.t1+.95,1.6,15,'el primer mordisco',{descanso:1});
 for(let j=0;j<=20;j++)q(tj(j),2.52,yj(j));for(const j of[22,24])q(tj(j),2.62,TA.y);q(tj(27),2.6,TA.y,'el andamio',{descanso:1});for(const j of[29,31])q(tj(j),2.6,TA.y);{const o=e('andamio');q(-o.mira-.19,2.52,TA.y,'pie de la escala');q(tj(35)+.10,2.52,yj(35),'arriba de la escala',{e:'andamio'})}for(let j=36;j<=44;j++)q(tj(j),2.52,yj(j));
 q(tj(44)+.02,1.75,24);q(tj(44)+.35,1.5,24,'el segundo mordisco',{descanso:1});q(tj(44)+.6,.85,24);{const a=tj(44)+.6,b=E2.t0+.1;const n=max(1,round((b-a)/.5));for(let i=1;i<n;i++)q(lp(a,b,i/n),.85,24)}for(let k=0;k<E2.n;k++)q(E2.t0+(k+.55)*PASO,.90,E2.y0+.2*(k+1),k===20?'la ventana alta':'',k===20?{descanso:1}:{});
 q(E2.t1+.45,.95,YC,'el cuarto del capitel',{descanso:1});p('',sx(.04),YC,-.40);p('EL OJO: sales al cielo',sx(.04),YE,.72,{e:'trampilla',descanso:1});p('',sx(.04),YE,2.42);p('cornisa del capitel',-1.6,YE,2.48);p('',-4.35,YE,2.2);p('detrás del anca',-4.45,YE,0);p('la grupa',sx(-2.63),YE+4.5,0,{e:'lomo'});p('entre las alas',sx(-1.22),YE+LOMO(-1.22)*KS,0);p('EL HOMBRO DEL ALA ROTA',sx(.04),YE+4.6*KS,.35,{descanso:1,premio:1});return P};
