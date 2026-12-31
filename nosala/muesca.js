// La muesca del hacha, de geometría de verdad: una V que crece con cada golpe donde cae el filo. Solo hace caras; quién las dibuja y cuándo, pino.js.
//   const F={R,ab,pt(h,a,r)→[x,y,z],rr(h,a)→grueso,piel(h,a)→[uv,color,m,capa],s}   un trozo de palo: h a lo largo (0 = la muesca), a = alrededor, ab = hacia dónde mira la boca
//   golpes G=[{h,t,k,ro,s}]   h = a qué altura entra · t = inclinación −1…1 (de arriba abajo, o de abajo arriba) · k = lo hondo que ha llegado ya, 0…1 · ro = lo que se ladea · s = azar
//   corte(F,G) → {um(h,w), v:{h,u}}   hasta dónde queda madera, mirando hacia la boca; v = el fondo
//   talla(q,F,G,{H,lado,roto})   echa las caras en el bulto q. lado 0 = entero, −1 = lo de abajo, 1 = lo de arriba; roto = con las fibras arrancadas donde se partió · lejos = con menos caras, para cuando ya no se mira de cerca
//   deK(k,s) → unos golpes que dejarían una muesca así (para la partida guardada)
import {fb,cl,ss,lp} from './terreno.js';import {CAPA} from './pieles.js';
const {sin,cos,PI,max,min,abs,hypot,sqrt,atan2,acos,tan,round}=Math,G2=PI/180,{corteza:COR,madera:MAD}=CAPA,az=s=>{s=(Math.abs(s)*7919+17)%2147483647||1;for(let i=0;i<3;i++)s=(s*16807)%2147483647;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
const NUE=[2.15,1.55,.90],COZ=[1.55,.86,.44],mz=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)],osc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
export function corte(F,G){const R=F.R,L=G.map(g=>({h:g.h,u:R*(1-1.90*g.k),ro:g.ro||0,A:tan((14+38*ss(-.6,.9,g.t))*G2),B:tan((14+38*ss(-.6,.9,-g.t))*G2)}));let v={h:0,u:R*2};for(const g of L)if(g.u<v.u)v=g;
 return{L,v:{h:v.h,u:v.u,ro:v.ro},um(h,w=0){let m=9;for(const g of L){const d=h-g.h-w*g.ro,u=g.u+abs(d)/(d>0?g.A:g.B);if(u<m)m=u}return m}}}
export const deK=(k,s=1)=>{const n=max(1,round(k*5)),r=az(s+3);return k>0?Array.from({length:n},(_,i)=>({h:(i%2?-1:1)*.010*(1-i/n)+(r()-.5)*.006,t:(i%2?-.6:.6)+(r()-.5)*.3,k:k*(i+1)/n,ro:(r()-.5)*.16,s:r()*99})):[]};
/** cuánto asoman las fibras arrancadas en cada punto de la rotura: largas por detrás, que es lo último que se rompe */
const fibra=(F,x,y,u)=>{const R=F.R,n=fb(x/R*3.1+F.s,y/R*3.1+4,2),m=fb(x/R*7.3+9,y/R*7.3+F.s,2);return R*(.10+.35*n+2.5*max(0,m-.40)**1.15*(.55+1.1*ss(.4,-1,u/R)))};
export function talla(q,F,G,{H=.10,lado=0,roto=false,lejos=false}={}){const R=F.R,C=corte(F,G),{um,v}=C,hv=v.h,ab=F.ab,NA=lejos?14:F.NA||26,NW=lejos?6:F.NW||12,gr=R>.1;
 // por qué alturas se corta: apretadas en la muesca, y una justo en el fondo
 const pa=(gr?.012:.0052)*(lejos?2.3:1),ce=min(H,gr?.20:.082),hs=[];for(let h=-ce;h<=ce+1e-6;h+=pa)hs.push(h);for(const h of[-H,-lp(ce,H,.5),lp(ce,H,.5),H])if(abs(h)>ce+pa*.6)hs.push(h);if(abs(hv)<ce){let b=0;hs.forEach((h,i)=>{if(abs(h-hv)<abs(hs[b]-hv))b=i});hs[b]=hv}hs.sort((a,b)=>a-b);const Z=hs.filter(h=>lado<0?h<=hv+1e-6:lado>0?h>=hv-1e-6:true),NZ=Z.length-1;
 const pol=(u,w)=>[ab+atan2(w,u),hypot(u,w)],pu=(h,u,w)=>{const[a,r]=pol(u,w);return F.pt(h,a,r)};
 // hasta qué ángulo queda piel a cada lado de la boca, en cada altura
 const lim=(h,sg)=>{let r=F.rr(h,ab),f=0;for(let i=0;i<9;i++){const w=sg*r*sin(f),u=um(h,w),g=u>=r*.999?0:acos(cl(u/r,-1,1));f=i<2?g:lp(f,g,.6);r=F.rr(h,ab+sg*f)}if(f<.03)f=0;return f},E=Z.map(h=>({h,a:lim(h,1),b:lim(h,-1)})),cor=e=>e.a>.02||e.b>.02;
 const sube=(h,x,y,u)=>{if(!roto)return h;const d=lado<0?hv-h:h-hv,z=min(.022+(gr?.02:0),H*.5);return h+fibra(F,x,y,u)*max(0,1-d/z)**1.5};
 // ---- la piel que queda ----
 q.canto();q.red(NA,NZ,(p,_,i,j)=>{const e=E[j],a=ab+lp(e.a,2*PI-e.b,p),r=F.rr(e.h,a),[uv,c,m,ca]=F.piel(e.h,a),bo=cor(e)?ss(.10,.0,min(p,1-p)):0,rel=a-ab;return[F.pt(sube(e.h,cos(a)*r,sin(a)*r,r*cos(rel)),a,r),uv,osc(c,1-.25*bo),m,ca]});
 // ---- la cara cortada: madera clara, con la fibra a lo largo ----
 const ho=max(.012,.5*(R-v.u)),luz=(h,w,u)=>{const b=ss(0,ho,abs(h-hv-w*v.ro)),f=fb(w/R*15+F.s*3,h*26,2),g=fb(w/R*5+2,h*9+F.s,2),z=ss(.62,.20,hypot(u,w)/R);return osc(mz(NUE,COZ,z*.55+.18*g),(.50+.50*b)*(.70+.62*f))};
 q.capa(MAD);q.red(NW,NZ,(p,_,i,j)=>{const e=E[j],h=e.h,ra=F.rr(h,ab+e.a),rb=F.rr(h,ab-e.b),ua=ra*cos(e.a),ub=rb*cos(e.b),wa=ra*sin(e.a),wb=-rb*sin(e.b),w=lp(wa,wb,p),bo=i===0||i===NW;let u=lp(ua,ub,p);if(!bo){const t=um(h,w);u=min(t,lp(ua,ub,p)+R*.25)+R*(.075*(fb(w/R*9+F.s,h*30+7,2)-.42)+.05*(fb(w/R*3,h*55+F.s,1)-.5))*min(1,abs(h-hv)/.006+.25)*(gr?.55:1)}
  const x=cos(ab)*u-sin(ab)*w,y=sin(ab)*u+cos(ab)*w,c=bo?osc(COZ,.34):luz(h,w,u);return[pu(sube(h,x,y,u),u,w),[h/.20+F.s*.1,w/.075+.3],c,[0,-.05,0]]},(i,j)=>cor(E[j])||cor(E[j+1]));
 // ---- la corteza levantada en los bordes ----
 {const r_=az(F.s*7+1),N=Z.map(()=>[r_(),r_()]);q.capa(COR);for(const sg of[1,-1]){q.canto();q.red(1,NZ,(p,_,i,j)=>{const e=E[j],f=sg>0?e.a:e.b,a=ab+sg*f,r=F.rr(e.h,a),n=N[j][sg>0?0:1],l=R*(gr?.07:.085)*(.3+1.4*n*n)*ss(0,.25,f),[uv]=F.piel(e.h,a);return i?[F.pt(e.h+(e.h>hv?1:-1)*l*.35,a-sg*.05,r+l),[uv[0],uv[1]+.1],[.62,.44,.32],[0,.05,0]]:[F.pt(e.h,a+sg*.10,r*.985),uv,[.86,.70,.58],[0,.05,0]]},(i,j)=>cor(E[j])&&cor(E[j+1])&&abs(Z[j]-hv)>pa*1.2)}}
 // ---- astillas que quedan colgando ----
 if(!lejos){q.capa(MAD);const tira=(P,W,l)=>{q.canto();q.red(1,P.length-1,(p,_,i,j)=>{const k=1-j/(P.length-1)*.93,s=(i?1:-1)*W*k;return[mas(P[j],l,s),[j*.12,i*.05],osc(NUE,.80+.16*j),[0,-.02,.25]]})};
  for(const g of G){const r=az(g.s*13+7);for(let n=0;n<(gr?3:4);n++){const ar=r()>.45,w=(r()-.5)*1.5*R,L0=(.010+.030*r()*r())*(gr?1.9:1),wi=(.0011+.0017*r())*(gr?2:1);let h=g.h,u=0,ok=0;for(let i=0;i<40;i++){h+=(ar?1:-1)*.004*(gr?2.4:1);u=um(h,w);if(u>R*.72){ok=1;break}}if(!ok||lado<0&&h>hv||lado>0&&h<hv||hypot(u,w)>R*1.05||u>R*1.02)continue;
    const P=[pu(h,u-.002,w)],c=.25+.7*r();for(let i=1;i<4;i++){const k=i/3;P.push(pu(h+(ar?-1:-1)*L0*k*k*.75*c*(F.tumba?0:1)+(ar?-.3:.2)*L0*k,u+L0*k*(1-.35*k*c),w+(r()-.5)*L0*.25*k))}const e=pu(h,u,w+.01),l=[(e[0]-P[0][0]+0)*100,(e[1]-P[0][1])*100,(e[2]-P[0][2])*100],m=hypot(...l)||1;tira(P,wi,[l[0]/m,l[1]/m,l[2]/m])}}
  if(roto){const r=az(F.s*3+5);for(let n=0;n<9;n++){const w=(r()-.5)*1.7*R,u=lp(v.u,-R*.95,r()**.8);if(hypot(u,w)>R*.96)continue;const x=cos(ab)*u-sin(ab)*w,y=sin(ab)*u+cos(ab)*w,h0=hv+fibra(F,x,y,u)*.7,l=R*(.5+1.5*r())*(lado>0?-.55:1),P=[0,.5,1].map(k=>pu(h0+l*k,u+(r()-.5)*.006*k,w+(r()-.5)*.008*k)),a=r()*6;tira(P,.0012+.002*r(),(e=>{const o=pu(h0,u,w),d=[e[0]-o[0],e[1]-o[1],e[2]-o[2]],m=hypot(...d)||1;return osc(d,1/m)})(pu(h0,u+cos(a)*.01,w+sin(a)*.01)))}}}
 // ---- donde se partió: las fibras, de punta ----
 if(roto||lado){const aA=lim(hv,1),aB=lim(hv,-1),NB=8,n=NA+NB,ra=F.rr(hv,ab+aA),rb=F.rr(hv,ab-aB),B=[];for(let i=0;i<=NA;i++){const a=ab+lp(aA,2*PI-aB,i/NA),r=F.rr(hv,a);B.push([cos(a-ab)*r,sin(a-ab)*r])}for(let i=1;i<=NB;i++){const p=1-i/NB;B.push([lp(ra*cos(aA),rb*cos(aB),p),lp(ra*sin(aA),-rb*sin(aB),p)])}
  const uc=lp(min(v.u,R),-R,.5);q.canto();q.capa(MAD);const lad=lado>0;q.red(n,6,(p,k,i,j)=>{const b=B[i],e=1-k,u=lp(uc,b[0],e),w=lp(0,b[1],e),x=cos(ab)*u-sin(ab)*w,y=sin(ab)*u+cos(ab)*w,f=roto?fibra(F,x,y,u):0,z=f/(R*1.1);return[pu(hv+f,u,w),[f/.20+w*2,w/.05+u*3],osc(mz(NUE,COZ,.45*ss(.62,.2,hypot(u,w)/R)),(lad?1.0-.35*cl(z):.62+.42*cl(z))*(.78+.4*fb(u/R*9,w/R*9,2))),[0,.04,0]]})}
 return C}
