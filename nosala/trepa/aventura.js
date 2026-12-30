// La aventura de trepar, jugada en un mundo cualquiera: junta al que anda (andar.js), al que trepa (trepa.js), su cuerpo (figura.js) y las dos cámaras, de fuera y de dentro.
import {usa,cl,lp,ss} from '../terreno.js';import {caminante} from '../andar.js';import {une,banco} from '../mov.js';import {armario,LLEVA} from '../ropa.js';import {trepador,RIEL} from './trepa.js';import {figura} from './figura.js';
const {hypot,sin,cos,atan2,PI,abs,exp,max,min}=Math,js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','cae','levanta','sienta','alza'],an=a=>atan2(sin(a),cos(a));
/** W = mundo; vistas = [{caja:[x0,x1,y0,y1,z0,z1], mira:[x,y,z], lejos, abre}]; empieza = [x,y,z,g] */
export async function aventura({M,lee,W,vistas=[],empieza,avisa=()=>{},viento=()=>0}){usa((x,z)=>W.alt(x,z));
 const[a,b,c,d,e,f,g_,h_]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin','esp.json','esp.bin'].map(lee)),B=banco(...une([[js(a),b],[js(c),d,t=>t==='s'||t==='k'?t:null],[js(e),f,(t,n)=>GES.includes(n)?'G':null],[js(g_),h_,()=>'e']]),M.D.ind.huesos),so=M.soldado();so.desarma();(await armario(M,lee)).viste(so,LLEVA.isla);
 let corre=false,ap=8,t=0,vR=0,tR=9,pide=null,pausaS=0,antes='suelo',lejosV=0;
 const ob={alto:()=>0,ocupa:(x,z,r=.28)=>W.ocupa(x,z,r),fuera:(x,z)=>{/* corriendo no se frena en los bordes: se cae o se salta */if(corre)return false;const n=W.apoyo(x,z);return n<8&&n<=ap}};
 const A=figura(B.E,W),s=caminante(B,ob,{x:0,z:0,g:0,armado:false,huella:(x,z,r,izq)=>avisa('pisada',{x,z,izq,v:s.v}),retoca:(P,c,dt)=>{A.funde(P,c,dt);A.equilibrio(P,c,0,0,dt)}});
 const y={M,W,s,A,so,B,t:0,ojos:false,cam:{yaw:0,pit:.05,d:3.4,x:0,y:0,z:0,ym:0,pm:0},vista:null};
 const tr=y.tr=trepador(W,(q,d)=>avisa(q,d));
 y.pon=(x,h,z,g)=>{W.y=h;tr.suelo(x,h,z,g);s.pon(x,z,g);s.c.ys=s.c.y=h;for(let i=0;i<20;i++)s.paso(1/50,0,0,false,-99);s.tela.olvida();const c=y.cam;c.li=false;c.yaw=g;c.pit=.06;c.ym=c.pm=0;antes='suelo'};
 // el mando, a derecha y arriba de la pared
 const pared=m=>{const D=[m.ox||0,m.oz||0];if(m.crudo)return{x:m.x||0,y:m.z||0,dir:D};if(RIEL.includes(tr.est))return{x:m.x||0,y:m.z||0,dir:D};if(!tr.h&&!tr.va)return{x:0,y:0,dir:D};const n=(tr.h||tr.va.h).n,r=tr.der(n),ya=y.cam.yaw,dx=-cos(ya),dz=sin(ya),de=dx*r[0]+dz*r[1],X=m.x||0;return{x:X*(abs(de)<.3?1:Math.sign(de)),y:m.z||0,dir:D,mira:[sin(ya),cos(ya)]}};
 const sale=()=>{const c=s.c,p=tr.p,v=tr.vA||0;c.coloca(p[0],p[2],tr.g);c.ys=c.y=p[1];s.lib=1;s.frena=s.pide=false;s.paso1=0;if(v>1){c.svx=sin(tr.g)*v;c.svz=cos(tr.g)*v}c.paso(1/60,0,0,null);A.deja(c.L,p[1]+c.oy);s.ax=p[0];s.az=p[2];tr.vA=0};
 /** m = {ox,oz: hacia dónde en el mundo; x,z: el palo; corre} */
 y.paso=(dt,m={})=>{y.t=t+=dt;const n=max(1,Math.ceil(dt/.034)),h=dt/n,p=pared(m);const ai=viento(tr.p);s.c.vie=[M.VIE[0]*ai*5,M.VIE[1]*ai*5];
  for(let i=0;i<n;i++){W.mueve(W.t+h);
   if(tr.est==='suelo'){if(pausaS>0)pausaS-=h;W.y=tr.p[1];ap=W.apoyo(s.x,s.z);corre=!!m.corre;s.mira=y.cam.yaw;s.alto=y.cam.pit-.17;const q=pausaS>0||y.quieto;s.paso(h,q?0:m.ox||0,q?0:m.oz||0,m.corre?1:false,-99);const yy=W.alt(s.x,s.z);if(yy<tr.p[1]-.75){const v=max(s.v,1.2);tr.p=[s.x,tr.p[1],s.z];tr.g=s.g;tr.tira([sin(s.g)*v,cos(s.g)*v])}else{tr.p=[s.x,yy,s.z];tr.g=s.g;W.y=yy;tr.paso(h,p);tR+=h;if(m.corre&&s.v>=2.3&&(s.v>=vR||tR>.3)){vR=s.v;tR=0}}}else{tR=9;tr.paso(h,p)}
   if(pide){if(tr.est!=='vuela'&&tr.est!=='pasa')pide.t-=h;const q=pide;if(salta({callado:1,...q.m,...(hypot(m.ox||0,m.oz||0)>.1?m:{}),callado:1}))pide=null;else if(q.t<=0)pide=null}
   if(tr.est!==antes){if(antes==='suelo')A.entra(s.c);if(tr.est==='suelo'){if(antes!=='mal'){sale();const g=tr.golpe||0;tr.golpe=0;if(g>.25){A.aterriza(cl(g*.12+.05,.06,.34));y.sacude(g*.4);pausaS=g>1.2?.42:0}}else y.pon(...tr.p,tr.g)}antes=tr.est}
   if(tr.est!=='suelo'){A.paso(h,tr,s.c);for(const q of A.eventos)avisa('toca-'+q,tr);s.tela.paso(h,s.c);s.x=s.c.x;s.z=s.c.z;s.y=s.c.ys;s.g=s.c.g;s.v=0}}
  so.viste(s.c,s.tela);if(y.ojos)sinCabeza();y.camara(dt,m)};
 y.salta=m=>{const r=salta(m);pide=r?null:{m,t:.35};return!!r};const salta=m=>{const p=pared(m||{});if(m?.callado)p.callado=1;const v=tr.est==='suelo'?(tR<.9?max(s.v,vR):s.v):0;if(tr.est==='suelo'){tr.p=[s.x,W.alt(s.x,s.z),s.z];tr.g=s.g;p.dir=hypot(m?.ox||0,m?.oz||0)>.1?[m.ox,m.oz]:[sin(s.g),cos(s.g)]}const r=tr.salta(p,v);if(r&&tr.est==='vuela'&&tr.sal.q.tipo==='cae')tr.vA=v>2?v:0;return r};
 y.suelta=()=>{if(tr.est==='suelo'){tr.p=[s.x,W.alt(s.x,s.z),s.z];tr.g=s.g}return tr.suelta()};
 // ---- la cámara
 const HU=M.D.ind.huesos.map((n,i)=>/^(head|neck|jaw|eye|levator|orbic|oculi|ris|temporal|tongue|special)/.test(n)?i:-1).filter(i=>i>=0),sinCabeza=()=>{const m=so.Mz,k=J_(4);for(const i of HU){const o=i*12;for(let q=0;q<12;q++)m[o+q]=0;m[o+3]=k[0];m[o+7]=k[1];m[o+11]=k[2]}so.tex.image.data.set(m);so.tex.needsUpdate=true},J_=j=>{const X=s.c.X;return[X[j*3],X[j*3+1],X[j*3+2]]};
 let gol=0,sac=0;y.sacude=k=>{gol=min(1,gol+k)};
 y.gira=(dx,dy)=>{const c=y.cam;c.yaw-=dx;c.pit=cl(c.pit+(y.ojos?-dy:dy)*(y.ojos?-1:1),-1.15,1.2);c.man=1.8};
 y.mira=()=>{y.ojos=!y.ojos;const c=y.cam;c.li=false;if(y.ojos){c.yaw=s.c.g;c.pit=tr.est==='suelo'?0:-.25}so.o.children.at(-1).visible=!y.ojos;return y.ojos};
 const hueco=(p,v,L,r=.17)=>{/* cuánto se puede alejar una bola de radio r */let t=.05;for(let n=0;n<48&&t<L;n++){const e=W.d?W.d([p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t])-r:9;if(e<.01)return t;t+=max(.03,e*.9)}return L};
 y.camara=(dt,m)=>{const c=y.cam,C=s.c,e=tr.est,pa=e!=='suelo',V3=M.cam;gol*=exp(-dt*5);sac+=dt*31;c.man=max(0,(c.man||0)-dt);const mov=hypot(m.ox||0,m.oz||0)>.05;
  // de qué lado está la pared
  const n=(tr.va?.h||tr.h||(e==='alza'||e==='baja')&&tr.alz||e==='vuela'&&tr.sal?.q?.h)?.n,g=RIEL.includes(e)?(e==='rendija'?(()=>{const q=W.tang(tr.via.h,tr.via.u);return atan2(q[0]*tr.via.dir,q[2]*tr.via.dir)})():tr.g):n?atan2(-n[0],-n[1]):s.g;
  const zo=vistas.find(v=>{const q=v.caja,p=tr.p;return p[0]>q[0]&&p[0]<q[1]&&p[1]>q[2]&&p[1]<q[3]&&p[2]>q[4]&&p[2]<q[5]});if(zo&&zo!==y.vista)avisa('vista',zo);y.vista=zo||null;lejosV+=((zo?1:0)-lejosV)*(1-exp(-dt*1.1));
  if(y.ojos){ // ---- por sus ojos: la cámara va en la cabeza; el cuerpo la lleva
   const q=C.G.slice(6*4,6*4+4),h=J_(6),ro=(x,z,u)=>{const[a,b,c_,w]=q,tx=2*(b*u-c_*z),ty=2*(c_*x-a*u),tz=2*(a*z-b*x);return[x+w*tx+b*tz-c_*ty,z+w*ty+c_*tx-a*tz,u+w*tz+a*ty-b*tx]},o=ro(0,.085,.095),P=[C.x+h[0]+o[0],C.ys+h[1]+o[1],C.z+h[2]+o[2]];if(!c.li){c.x=P[0];c.y=P[1];c.z=P[2];c.li=true}const k=1-exp(-dt*26);c.x=lp(c.x,P[0],k);c.y=lp(c.y,P[1],k);c.z=lp(c.z,P[2],k);
   if(pa){const q=an(c.yaw-g);if(abs(q)>1.9)c.yaw=g+cl(q,-1.9,1.9);if(c.man<=0){const v=tr.va,mi=v?cl((v.a[1]-v.de[1])*.55+.25,-.5,.75):e==='cuelga'||e==='cuerda'?.32:e==='gatera'?.05:.05;c.yaw+=q*-(1-exp(-dt*1.6))*(abs(q)>.25?1:.2);c.pit+=(-mi-c.pit)*(1-exp(-dt*1.5))}}
   const D=[sin(c.yaw)*cos(c.pit),-sin(c.pit),cos(c.yaw)*cos(c.pit)];V3.position.set(c.x+sin(sac)*gol*.03,c.y+cos(sac*1.3)*gol*.05,c.z);V3.lookAt(c.x+D[0],c.y+D[1],c.z+D[2]);V3.rotateZ(-(A.pose?.rol||0)*(pa?.35:0));if(V3.fov!==70||V3.near!==.04){V3.fov=70;V3.near=.04;V3.updateProjectionMatrix()}so.o.visible=true;return}
  // ---- desde fuera
  const estr=e==='gatera'||e==='rendija',cu=pa?[C.x+A.pose.x*0,A.R[1]+(e==='gatera'?.12:e==='rendija'?.55:.42),C.z]:[s.x,s.c.ys+1.46,s.z];if(!c.li){c.x=cu[0];c.y=cu[1];c.z=cu[2];c.li=true}const k=1-exp(-dt*(pa?6:12)),ky=1-exp(-dt*(pa?5:7));c.x=lp(c.x,cu[0],k);c.z=lp(c.z,cu[2],k);c.y=lp(c.y,cu[1],ky);
  // hacia dónde mira sola: por la pared, un poco de lado y hacia arriba; en una vista, al paisaje
  let gi=g,pi=.05,ve=1.6,DI=3.3,ho=.42,F=52;if(e==='cuelga'||e==='pasa'||e==='alza'||e==='baja'){c.lado??=an(c.yaw-g)>0?1:-1;gi=g+c.lado*.38;pi=-.20;const v=tr.va,su=v?v.a[1]-v.de[1]:0;pi-=cl(su*.12,-.25,.12);DI=3.7;ho=.1;ve=1.3}else if(e==='vuela'||e==='cae'){DI=3.9;ho=.2;ve=.5}else if(estr){DI=e==='gatera'?1.9:1.75;ho=0;pi=e==='gatera'?.02:.05;ve=3;F=60}else if(e==='cuerda'){DI=4.6;ho=.2;pi=-.05;ve=.8}else if(e==='barra'){DI=4.0;ho=.35;pi=-.02;gi=g+.35}else if(e==='chimenea'){gi=g+PI/2;DI=3.4;ho=0;pi=-.18}else c.lado=undefined;
  if(zo){const q=zo.mira;gi=atan2(q[0]-c.x,q[2]-c.z);pi=-atan2(q[1]-c.y,hypot(q[0]-c.x,q[2]-c.z))*.8+.06;ve=.9;DI=lp(DI,zo.lejos||5.4,lejosV);F=lp(F,zo.abre||60,lejosV)}
  if(c.man<=0&&(pa||zo||mov&&s.v>.4)){let q=an(gi-c.yaw);if(!pa&&!zo){/* andando sigue al hombro, sin marear */q=sin(an(s.g-c.yaw))*(abs(an(s.g-c.yaw))>2.4?0:1);ve=.75}/* si por ahí no cabe, por el otro lado */else if(c.lado&&(c.tL=(c.tL||0)-dt)<=0){c.tL=.5;const ca=a=>hueco([c.x,c.y,c.z],[-sin(a),.1,-cos(a)],3.6);if(ca(g+c.lado*.38)<2&&ca(g-c.lado*.38)>ca(g+c.lado*.38)+.7)c.lado=-c.lado}c.yaw+=cl(q*(1-exp(-dt*ve)),-2*dt,2*dt);c.pit+=(pi-c.pit)*(1-exp(-dt*ve*.8))}
  c.D=lp(c.D||DI,DI*(M.cam.aspect<1?1.15:1),1-exp(-dt*2));c.F=lp(c.F||F,F,1-exp(-dt*2));c.ho=lp(c.ho??ho,ho,1-exp(-dt*3));
  const cp=cos(c.pit),lado=[-cos(c.yaw),0,sin(c.yaw)],P=[c.x,c.y,c.z],hs=max(0,hueco(P,lado,c.ho+.05)-.05),Q=P.map((x,i)=>x+lado[i]*min(hs,c.ho)),v=[-sin(c.yaw)*cp,sin(c.pit),-cos(c.yaw)*cp],D=min(c.D,hueco(Q,v,c.D+.1,estr?.10:.17));c.d=D<c.d?lp(c.d,D,1-exp(-dt*22)):lp(c.d,D,1-exp(-dt*2.2));
  const tem=[sin(sac)*gol*.05,cos(sac*1.27)*gol*.07],re=sin(t*.9)*.006;V3.position.set(Q[0]+v[0]*c.d+tem[0],Q[1]+v[1]*c.d+tem[1]+re,Q[2]+v[2]*c.d);V3.lookAt(Q[0]-v[0]*6,Q[1]-v[1]*6,Q[2]-v[2]*6);const fo=c.F*(M.cam.aspect<1?1.18:1);if(abs(V3.fov-fo)>.05||V3.near!==.08){V3.fov=fo;V3.near=.08;V3.updateProjectionMatrix()}so.o.visible=c.d>.55};
 y.pon(...empieza);return y}
