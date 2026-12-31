// Escalar jugando: de agarre en agarre, saltos, bordes, piedras que se rompen, fuerza y caídas. Reglas puras: ni dibujo ni huesos (corre también en Node).
// El mundo son cajas y agarres (torre.js) puestos en [cx,cy,cz]. Quien juega manda {x: −1..1 a la derecha de la pantalla, y: −1..1 arriba o adelante, dir:[x,z] hacia dónde empuja en el mundo, mira:[x,z] la cámara}.
import {cl,lp,ss} from '../terreno.js';
const {hypot,min,max,abs,sqrt,atan2,sin,cos,PI}=Math;
// de pie: hasta dónde llegan las manos. Colgado: paso sin soltarse y salto
export const MED={mano:.20,paso:[.95,.80],pasoBaja:.90,salto:[2.35,1.60],enfrente:2.9,alcanza:2.45,hueco:3.6,parado:1.7,cadera:.93,rompe:1.5,G:9.8};
/** lo que se recorre seguido, sin agarres sueltos */
export const RIEL=['cuerda','barra','rendija','gatera','chimenea'];
const VEL={cuerda:[.85,1.9],barra:[.95,.95],rendija:[.62,.62],gatera:[.85,.85],chimenea:[.60,.80]};
const MENUDO=c=>c.q==='canto'||c.q==='floja'||c.q==='tronco';
export const caminos={
  /** el punto a u metros de camino, y hacia dónde va ahí */
  via(h,u){if(h.w){const l=h.L-u,q=1/hypot(h.w.x,1,h.w.z);return[h.b[0]+h.w.x*q*l,h.b[1]-q*l,h.b[2]+h.w.z*q*l]}if(h.P){let i=0;while(i<h.K.length-2&&u>h.K[i+1])i++;const k=(u-h.K[i])/(h.K[i+1]-h.K[i]);return h.P[i].map((x,j)=>x+(h.P[i+1][j]-x)*k)}return h.a.map((x,i)=>x+h.d3[i]*u)},
  tang(h,u){const a=caminos.via(h,max(0,u-.12)),b=caminos.via(h,min(h.L,u+.12)),v=b.map((x,i)=>x-a[i]),l=hypot(...v)||1;return v.map(x=>x/l)},
  /** la cuerda se balancea: l = a qué distancia de arriba cuelga el peso; e = empuje del jugador */
  balancea(h,dt,l=h.L,e=[0,0]){const w=h.w,k=9.8/max(1.2,l);w.vx+=(-k*w.x+e[0]-.22*w.vx)*dt;w.vz+=(-k*w.z+e[1]-.22*w.vz)*dt;w.x+=w.vx*dt;w.z+=w.vz*dt;const a=hypot(w.x,w.z);if(a>.85){w.x*=.85/a;w.z*=.85/a;w.vx*=.9;w.vz*=.9}}};
/** deja los agarres listos para usar: largo, dirección, normal… Las cuerdas se miden de abajo arriba */
export function prepara(H,c=[0,0,0]){for(const h of H){if(h.puntos){h.a??=[...h.puntos[0]];h.b??=[...h.puntos.at(-1)]}/* cuerdas y chimeneas se miden de abajo arriba */if((h.tipo==='cuerda'||h.tipo==='chimenea')&&h.a[1]>h.b[1])[h.a,h.b]=[h.b,h.a];const v=h.b.map((x,i)=>x-h.a[i]),l=hypot(...v);h.L=l;h.d3=v.map(x=>x/l);const q=hypot(v[0],v[2])||1;h.t??=[v[0]/q,v[2]/q];h.y??=h.a[1];h.n??=[0,1];h.tipo??='canto';if(h.puntos){h.P=h.puntos.map(p=>[p[0]+c[0],p[1]+c[1],p[2]+c[2]]);h.K=[0];for(let i=1;i<h.P.length;i++)h.K.push(h.K[i-1]+hypot(...h.P[i].map((x,k)=>x-h.P[i-1][k])));h.L=h.K.at(-1)}if(h.tipo==='cuerda'&&!h.quieta)h.w={x:0,z:0,vx:0,vz:0}}H.forEach((h,i)=>{h.i??=i;h.rota??=0;h.t0??=0;if(h.n.length===3){const l=hypot(h.n[0],h.n[2])||1;h.n=[h.n[0]/l,h.n[2]/l]}});return H}
/** el mundo: cajas y agarres ya en su sitio. suelo(x,z) = el terreno */
export function mundo(T,[cx,cy,cz],suelo){const S=T.S.map(c=>({...c,x0:c.x0+cx,x1:c.x1+cx,y0:c.y0+cy,y1:c.y1+cy,z0:c.z0+cz,z1:c.z1+cz,o:c})),pas=p=>[p[0]+cx,p[1]+cy,p[2]+cz],H=T.H.map((h,i)=>({...h,i,a:pas(h.a),b:pas(h.b),y:h.y+cy,sol:h.caja?S[T.S.indexOf(h.caja)]:null,rota:0,t0:0}));prepara(H,[cx,cy,cz]);
 const RI=H.filter(h=>RIEL.includes(h.tipo));for(const h of H)if(h.mueve)h.q0={a:[...h.a],b:[...h.b],y:h.y,s:{...h.sol}};
 const W={S,H:H.filter(h=>!RIEL.includes(h.tipo)),RI,R:T.R.map(([x,y,z,g],i)=>[x+cx,i?y+cy:suelo(x+cx,z+cz),z+cz,g]),suelo,y:0,t:0,
  ...caminos,
  /** los troncos colgados, en el instante t. h.d = lo que se ha movido desde la vez anterior */
  mueve(t){W.t=t;for(const h of H){if(!h.mueve)continue;const{A,l,w,f}=h.mueve,d=A*sin(w*t+f),y=l-sqrt(l*l-d*d),q=h.q0,x=q.a[0]+h.t[0]*d,z=q.a[2]+h.t[1]*d;h.d=[x-h.a[0],q.y+y-h.y,z-h.a[2]];h.a=[x,q.y+y,z];h.b=[q.b[0]+h.t[0]*d,q.y+y,q.b[2]+h.t[1]*d];h.y=q.y+y;const s=h.sol,e=q.s;s.x0=e.x0+h.t[0]*d;s.x1=e.x1+h.t[0]*d;s.z0=e.z0+h.t[1]*d;s.z1=e.z1+h.t[1]*d;s.y0=e.y0+y;s.y1=e.y1+y}},
  /** lo que se pisa en (x,z) para alguien cuyos pies están a la altura y */
  alt(x,z,y=W.y){let h=suelo(x,z);for(const c of S)if(!c.rota&&c.y1<=y+.45&&c.y1>h&&x>=c.x0&&x<=c.x1&&z>=c.z0&&z<=c.z1)h=c.y1;return h},
  ocupa(x,z,r=.28,y=W.y){for(const c of S){if(c.rota||c.y1<y+.46||c.y0>y+1.72||MENUDO(c))continue;const a=cl(x,c.x0,c.x1)-x,b=cl(z,c.z0,c.z1)-z;if(a*a+b*b<r*r)return true}return false},
  /** cuánto apoyo hay alrededor: 0 a 8 */
  apoyo(x,z,y=W.y){let n=0;for(let k=0;k<8;k++)if(W.alt(x+.13*cos(k*PI/4),z+.13*sin(k*PI/4),y)>y-.5)n++;return n},
  dentro(x,y,z,m=0){for(const c of S)if(!c.rota&&x>c.x0-m&&x<c.x1+m&&y>c.y0-m&&y<c.y1+m&&z>c.z0-m&&z<c.z1+m)return c;return null},
  /** distancia a la pared desde p en la dirección horizontal d; o null */
  rayo(p,d,L,sin_){let m=null;for(const c of S){if(c.rota||sin_&&MENUDO(c))continue;let a=0,b=L;for(let k=0;k<3;k++){const o=p[k],v=d[k],lo=[c.x0,c.y0,c.z0][k],hi=[c.x1,c.y1,c.z1][k];if(abs(v)<1e-7){if(o<lo||o>hi){a=1;b=0;break}}else{let s=(lo-o)/v,t=(hi-o)/v;if(s>t)[s,t]=[t,s];a=max(a,s);b=min(b,t);if(a>b)break}}if(a<=b&&(m===null||a<m))m=a}return m}};
 return W}
const punto=(h,s)=>[h.a[0]+h.d3[0]*s,h.a[1]+h.d3[1]*s,h.a[2]+h.d3[2]*s],pe=(a,b)=>a[0]*b[0]+a[1]*b[1],mar=h=>min(.22,h.L*.5);
/** el que escala. avisa(qué, dato) = lo que oye y ve el juego */
export function trepador(W,avisa=()=>{}){
 const s={est:'suelo',p:[0,0,0],g:0,h:null,u:0,va:null,fuerza:1,colgado:0,des:0,rest:0,tDes:0,caidas:0,t:0,sal:null,rac:0,racha:0,pideS:0,
  /** en el suelo, W.y son los pies */suelo(x,y,z,g){s.est='suelo';s.p=[x,y,z];s.g=g;W.y=y;s.h=s.va=null}};
 // derecha de quien mira a la pared: n hacia fuera; de cara a ella, la derecha es (−nz… según el juego: izquierda = (cos g, −sin g)
 const der=n=>{const g=atan2(-n[0],-n[1]);return[-cos(g),sin(g)]};s.der=der;
 const libre=(p,n,alto=1)=>{/* sitio para el cuerpo colgado: nada sólido donde van el pecho y la cadera */for(const[y,k]of[[-.35,.34],[-.85,.36]]){const c=W.dentro(p[0]+n[0]*k,p[1]+y,p[2]+n[1]*k,.10);if(c&&!MENUDO(c))return false}return true};s.libre=libre;
 const cerca=(h,p)=>{const m=mar(h);return cl((p[0]-h.a[0])*h.t[0]+(p[2]-h.a[2])*h.t[1],m,h.L-m)};
 const vivo=h=>!h.rota;
 /** el mejor agarre desde el que tiene, hacia (dx derecha, dy arriba) */
 const busca=(dx,dy,salto,atras=false)=>{const h=s.h,n=h.n,r=der(n),P=punto(h,s.u),l=hypot(dx,dy)||1;dx/=l;dy/=l;let mj=null,mv=1e9;
  for(const q of W.H){if(q===h||!vivo(q))continue;const u=cerca(q,[P[0]+r[0]*dx*.5,0,P[2]+r[1]*dx*.5]),p=punto(q,u),v=[p[0]-P[0],p[2]-P[2]],a=pe(v,r),b=p[1]-P[1],f=pe(v,n),mis=pe(n,q.n),d=hypot(a,b,f);if(d<.12)continue;let ok,al;
   if(atras){if(mis>-.6||f<1||f>MED.enfrente||b>1.35||b<-1.6||abs(a)>1.2)continue;al=1-abs(a)*.3+(b>0?.15:0);ok=true}
   else if(mis>.7){if(abs(f)>.5&&!(q.borde&&f>0&&f<1&&b>.2||h.borde&&f<0&&f>-1&&b<-.2))continue;al=(a*dx+b*dy)/hypot(a,b,f*.4);ok=salto?abs(a)<=MED.salto[0]&&b<=MED.salto[1]&&b>-2.2&&hypot(a/MED.salto[0],max(0,b)/MED.salto[1])<=1.02:abs(a)<=MED.paso[0]&&b<=MED.paso[1]&&b>=-MED.pasoBaja&&hypot(a/MED.paso[0],b/MED.paso[1])<=1.12;if(abs(b)<.09&&abs(a)<.3)continue}
   // la esquina: a la vuelta, mismo alto
   else if(abs(mis)<.3){if(abs(b)>.35||salto)continue;const e=abs(a)+abs(f);if(e>1.2)continue;al=(a*dx||0)>0||pe(q.n,r)*dx>.5?.9:0;if(abs(dx)<.5||pe(q.n,r)*dx<.5)continue;ok=true}
   else continue;if(!ok||al<(salto?.62:.55)||!libre(p,q.n))continue;const c=d*(salto?.55:1)+(1-al)*2.2+(q.floja?.05:0);if(c<mv){mv=c;mj={h:q,u,p,d,a,b,f}}}return mj};s.busca=busca;
 const gasta=k=>{s.fuerza=cl(s.fuerza-k)};
 /* arriba sopla: avisa, llega y se va. Quien mueve una mano en plena racha resbala */
 const sopla=(dt,m)=>{const alto=s.p[1]-W.R[0][1]>19.4&&s.est!=='suelo'&&s.est!=='mal';if(!alto&&!s.rac){s.racha=max(0,s.racha-dt);return}const a=s.rac;s.rac+=dt;if(a<5&&s.rac>=5)avisa('viene');s.racha=ss(6.4,7,s.rac)*(1-ss(9,9.8,s.rac));if(s.rac>14)s.rac=alto?.01:0};
 const agarra=(q,modo,T)=>{const de=s.h?punto(s.h,s.u):s.p;s.va={h:q.h,u:q.u,de,a:q.p,t:0,T,modo,dx:s.h?pe([q.p[0]-de[0],q.p[2]-de[2]],der(q.h.n)):0,h0:s.h,g0:s.g};avisa(modo==='paso'?'paso':'salta',s.va)};
 const cuelga=(h,u)=>{const nuevo=s.h!==h;s.h=h;s.u=u;s.va=null;s.est='cuelga';s.g=atan2(-h.n[0],-h.n[1]);s.p=punto(h,u);if(nuevo){s.colgado=0;if(h.floja&&!h.t0){h.t0=1e-3;avisa('cruje',h)}}};s.cuelga=cuelga;
 const cae=(v=[0,0])=>{const p=s.h?punto(s.h,s.u):s.p,n=s.h?.n||[0,0];s.sal={p:[p[0]+n[0]*.4,p[1]-(s.h?1.85:0),p[2]+n[1]*.4],v:[v[0]+n[0]*.6,0,v[1]+n[1]*.6],y0:p[1]-(s.h?1.85:0),t:0};s.est='cae';s.h=s.va=null;avisa('cae')};s.tira=v=>cae(v);
 /** desde el suelo: ¿a qué se salta? d = hacia dónde, v = lo que corre */
 const desde=(d,v,{LL=v>2.2?MED.hueco:MED.parado,hondo=0,bajo=.75}={})=>{const p=s.p,l=hypot(...d);if(l<.05)return null;d=[d[0]/l,d[1]/l];let mj=null,mv=1e9;
  for(const q of W.H){if(!vivo(q))continue;const u=cerca(q,p),c=punto(q,u),e=[c[0]-p[0],c[2]-p[2]],D=hypot(...e),b=c[1]-p[1],m=pe(q.n,d);if(m>-.35||b<bajo||b>MED.alcanza||D>(b>1.7&&!hondo?1.5:LL)||!libre(c,q.n))continue;const al=D<.6?1:pe(e,d)/D;if(al<.72)continue;/* delante de la pared, no detrás */if(pe([p[0]-c[0],p[2]-c[2]],q.n)<-.05)continue;const k=D+(1-al)*3+abs(b-2)*.4;if(k<mv){mv=k;mj={tipo:'agarra',h:q,u,p:c,d:D}}}
  // un sitio donde caer de pie, con aire en medio
  let aire=0;for(let q=.3;q<=LL+.9;q+=.1){const x=p[0]+d[0]*q,z=p[2]+d[1]*q,y=W.alt(x,z,p[1]+.35);if(W.ocupa(x,z,.2,max(y,p[1]-.4)))break;if(y<p[1]-.7&&y<p[1]-2.9-hondo){aire+=.1;continue}if(aire<.35){if(y<p[1]-.7)aire+=.05;continue}
   if(W.apoyo(x,z,y)<8)continue;const c={tipo:'cae',p:[x+d[0]*.1,y,z+d[1]*.1],d:q};if(W.apoyo(...[c.p[0],c.p[2]],y)<8){c.p[0]=x;c.p[2]=z}if(!mj||q<mj.d+.6)mj=c;break}
  // demasiado lejos para caer de pie, pero las manos llegan al filo
  if(!mj&&v>2.2){for(const q of W.H){if(!q.borde||!vivo(q))continue;const u=cerca(q,p),c=punto(q,u),e=[c[0]-p[0],c[2]-p[2]],D=hypot(...e),b=c[1]-p[1];if(b<-.6||b>.75||D<1||D>LL+.7||pe(e,d)/D<.86||pe(q.n,d)>-.5||!libre(c,q.n))continue;if(!mj||D<mj.d)mj={tipo:'agarra',h:q,u,p:c,d:D}}}
  return mj};s.desde=desde;
 const vuelo=(q,d)=>{const T=q.tipo==='cae'?max(.42,q.d/5.2):max(.34,.24+q.d*.13+max(0,q.p[1]-s.p[1]-1.9)*.25);s.sal={de:[...s.p],a:q.p,t:0,T,q,alto:q.tipo==='cae'?.32+.10*q.d+max(0,q.p[1]-s.p[1])*.5:.10};s.est='vuela';if(q.tipo==='agarra'){s.sal.a=[q.p[0]+q.h.n[0]*.36,q.p[1]-1.86,q.p[2]+q.h.n[1]*.36];s.gA=atan2(-q.h.n[0],-q.h.n[1])}else s.gA=atan2(d[0],d[1]);gasta(.02);avisa('salta',s.sal)};
 /** cuerdas, vigas y huecos por los que se va seguido. El mejor hacia d desde donde está; mano = altura de las manos */
 const riel=(d,mano,lejos,sin_)=>{const l=hypot(...d)||1,D_=[d[0]/l,d[1]/l],p=s.p;let mj=null,mv=1e9;for(const h of W.RI){if(h===sin_||h.tipo==='rendija'||h.tipo==='gatera')continue;const n=Math.ceil(h.L/.1);for(let i=0;i<=n;i++){const u=cl(i*.1,h.tipo==='cuerda'?.9:.12,h.L-(h.tipo==='cuerda'?.35:.12)),c=W.via(h,u),y=h.tipo==='chimenea'?c[1]-(mano-1.75):c[1]-mano;if(y>.55||y<(h.tipo==='cuerda'&&i>=n-1?-2.6:-.55))continue;const e=[c[0]-p[0],c[2]-p[2]],q=hypot(...e);if(q>lejos||q>.45&&pe(e,D_)/q<.62)continue;const k=q+abs(y)*.6;if(k<mv){mv=k;mj={h,u,p:c,d:q}}}}return mj};s.riel=riel;
 s.monta=(h,u,dir=1,g=s.g)=>{s.via={h,u,v:0,dir};s.h=s.va=null;s.est=h.tipo;s.colgado=0;const t=W.tang(h,u);if(h.tipo==='barra'||h.tipo==='gatera'){dir=sin(g)*t[0]+cos(g)*t[2]>=0?1:-1;s.via.dir=dir;s.g=atan2(t[0]*dir,t[2]*dir)}else if(h.tipo==='rendija'){const n=h.n;s.g=atan2(-n[0],-n[1]);s.via.der=pe([t[0],t[2]],der(n))>0?1:-1}else if(h.tipo==='chimenea')s.g=atan2(h.n[0],h.n[1]);else s.g=g;s.p=W.via(h,u);avisa('monta',h)};
 const alriel=(q,g)=>{/* vuela hasta él */const T=max(.30,.22+q.d*.17),h=q.h;s.sal={de:[...s.p],a:h.tipo==='chimenea'?q.p:[q.p[0],q.p[1]-1.86,q.p[2]],t:0,T,alto:.12,q:{tipo:'riel',h,u:q.u,d:q.d}};s.est='vuela';s.gA=g;gasta(.02);avisa('salta',s.sal);return true};
 /** soltarse de una cuerda o una viga con lo que se lleve de impulso */
 const lanza=(m)=>{const V=s.via,h=V.h,w=h.w,l=h.L-V.u,v=w?[w.vx*l,w.vz*l]:[W.tang(h,V.u)[0]*V.v,W.tang(h,V.u)[2]*V.v],sp=hypot(...v),q=W.via(h,V.u),d=m.dir&&hypot(...m.dir)>.1?m.dir:sp>.8?v:[sin(s.g),cos(s.g)];s.p=[q[0],q[1]-1.86,q[2]];const LL=1.7+sp*.62,r=riel(d,q[1],LL,h),x=desde(d,3,{LL,hondo:1.2,bajo:.5});if(r&&(!x||r.d<x.d+.3))return alriel(r,atan2(...d));if(x){vuelo(x,d);return true}return false};
 /** el botón de saltar */
 s.salta=(m,v=0)=>{if(RIEL.includes(s.est)){if(s.est==='rendija'||s.est==='gatera')return false;
   if(s.est==='cuerda'&&m.y<-.25&&s.via.u>1.8){const V=s.via;V.v=min(V.v,-3.9);if(V.h.w){V.h.w.vx+=sin(s.g)*.35;V.h.w.vz+=cos(s.g)*.35}avisa('rapel',V);return true}
   if(lanza(m))return true;if(!m.callado)avisa('nollega');return false}
  if(s.est==='suelo'){const d=m.dir&&hypot(...m.dir)>.1?m.dir:[sin(s.g),cos(s.g)],q=desde(d,v);{const r=riel(d,s.p[1]+1.9,v>2.2?2.9:1.3);if(r&&(!q||r.d<q.d+.4))return alriel(r,atan2(...d))}if(q){vuelo(q,d);return true}if(m.callado)return false;/* un brinco en el sitio, o hacia delante si va andando */{const l=hypot(...d)||1,k=v>.4?min(1.5,.30+v*.36):0;let q=[...s.p];for(let e=.1;e<=k;e+=.1){const x=s.p[0]+d[0]/l*e,z=s.p[2]+d[1]/l*e,y=W.alt(x,z,s.p[1]+.3);if(W.ocupa(x,z,.26,s.p[1])||W.apoyo(x,z,s.p[1])<8||abs(y-s.p[1])>.45)break;q=[x,y,z]}s.sal={de:[...s.p],a:q,t:0,T:.46,q:{tipo:'cae',d:k,brinco:true},alto:.34};s.est='vuela';s.gA=v>.4?atan2(d[0],d[1]):s.g;avisa('brinca',s.sal)}return true}
  if(s.est!=='cuelga'&&!(s.est==='pasa'&&s.va.t>s.va.T*.7))return false;if(s.est==='pasa')cuelga(s.va.h,s.va.u);
  const n=s.h.n,miraFuera=m.mira?pe(m.mira,n):-1,at=miraFuera>.25||m.y<-.5;let q=null;{const d=m.dir&&hypot(...m.dir)>.1?m.dir:null,P=punto(s.h,s.u);s.p=P;const r=d&&riel(d,P[1],2.4)||at&&riel(n,P[1],2.4);if(r){s.p=[P[0]+n[0]*.36,P[1]-1.86,P[2]+n[1]*.36];s.h=null;return alriel(r,atan2(...(d||n)))}}if(at)q=busca(0,0,true,true);if(!q&&(abs(m.x)>.2||abs(m.y)>.2))q=busca(m.x,m.y,true);if(!q&&abs(m.x)<=.2&&abs(m.y)<=.2)q=busca(0,1,true)||busca(0,0,true,true);
  if(q){const e=q.f>1;gasta(.060);s.est='pasa';agarra(q,e?'enfrente':'salto',.64+.14*q.d);return true}
  if(s.h.borde&&m.y>-.2&&s.sube())return true;if(!m.callado){s.estira=.6;avisa('nollega')}return false};
 /** subirse al borde */
 s.sube=()=>{const h=s.h;if(!h.borde)return false;const p=punto(h,s.u);for(const l of[0,.22,-.22,.42,-.42])for(const k of[.34,.42,.55,.75,.95]){const x=p[0]-h.n[0]*k+h.t[0]*l,z=p[2]-h.n[1]*k+h.t[1]*l,y=W.alt(x,z,p[1]+.2);if(abs(y-p[1])<.46&&!W.ocupa(x,z,.24,y)&&W.apoyo(x,z,y)>=7){s.est='alza';s.alz={de:p,a:[x,y,z],t:0,T:1.85,n:h.n,h};gasta(.03);avisa('alza');return true}}return false};
 /** soltarse, o descolgarse por el borde si está de pie */
 s.suelta=()=>{if(RIEL.includes(s.est)){if(s.est==='rendija'||s.est==='gatera')return false;const p=s.p,V=s.via;s.sal={p:[p[0],p[1]-(s.est==='chimenea'?.95:1.86),p[2]],v:V.h.w?[V.h.w.vx*(V.h.L-V.u),0,V.h.w.vz*(V.h.L-V.u)]:[0,0,0],y0:p[1]-1.86,t:0};s.est='cae';avisa('cae');return true}if(s.est==='pasa'){s.pideS=.9;return true}if(s.est==='cuelga'){const p=punto(s.h,s.u),y=W.alt(p[0]+s.h.n[0]*.4,p[2]+s.h.n[1]*.4,p[1]-1.7);/* si hay un agarre justo debajo, baja a él; si no, se suelta */cae();return true}
  if(s.est==='suelo'){let mj=null,mv=.95;for(const h of W.H){if(!h.borde||!vivo(h)||abs(h.y-s.p[1])>.2)continue;const u=cerca(h,s.p),c=punto(h,u),d=hypot(c[0]-s.p[0],c[2]-s.p[2])-.35*max(0,pe([sin(s.g),cos(s.g)],h.n));if(d<mv&&libre(c,h.n)){mv=d;mj={h,u,c}}}if(mj){s.est='baja';s.alz={de:mj.c,a:[...s.p],t:0,T:1.45,n:mj.h.n,h:mj.h,u:mj.u,g0:s.g};avisa('baja');return true}}return false};
 const cuando=dt=>{for(const h of W.H)if(h.floja&&h.t0){if(!h.rota){h.t0+=dt;const lim=h.rompe||MED.rompe;if(h.t0>lim){h.rota=1;if(h.sol)h.sol.rota=true;avisa('rompe',h);if(s.h===h&&s.est==='cuelga')cae()}}}};
 s.repara=()=>{for(const h of W.H)if(h.floja){h.rota=0;h.t0=0;if(h.sol)h.sol.rota=false}avisa('repara')};
 /** vuelve al último descanso */
 s.vuelve=()=>{const r=W.R[s.rest];s.repara();s.fuerza=1;s.suelo(r[0],r[1],r[2],r[3]);avisa('vuelve',r)};
 const apunta=()=>{for(let i=W.R.length-1;i>s.rest;i--){const r=W.R[i];if(abs(r[1]-s.p[1])<.4&&hypot(r[0]-s.p[0],r[2]-s.p[2])<(i===W.R.length-1?4:1.9)){s.rest=i;avisa('descanso',i);break}}};
 /** un paso. m = mando; en el suelo, quien anda es otro y aquí llega ya s.p */
 s.paso=(dt,m)=>{s.t+=dt;cuando(dt);sopla(dt,m);if(s.pideS>0){s.pideS-=dt;if(s.est==='cuelga'){s.pideS=0;s.suelta()}}s.estira=max(0,(s.estira||0)-dt);
  if(s.est!=='cuerda')for(const h of W.RI)if(h.w)W.balancea(h,dt);
  if(s.est==='suelo'){W.y=s.p[1];s.fuerza=min(1,s.fuerza+dt*.22);apunta();s.noE=max(0,(s.noE||0)-dt);
   /* a la boca de una grieta o de una gatera se entra andando hacia ella */if(m.dir&&hypot(...m.dir)>.4&&!s.noE)for(const h of W.RI){if(h.tipo!=='rendija'&&h.tipo!=='gatera')continue;for(const[u,q]of[[0,1],[h.L,-1]]){const c=W.via(h,u),t=W.tang(h,u);if(abs(c[1]-s.p[1])<.5&&hypot(c[0]-s.p[0],c[2]-s.p[2])<.42&&(m.dir[0]*t[0]+m.dir[1]*t[2])*q>(h.tipo==='gatera'?.93:.55)*hypot(...m.dir)){s.monta(h,u+q*.02,q,atan2(t[0]*q,t[2]*q));s.via.dir=q;return}}}return}
  if(RIEL.includes(s.est)){const V=s.via,h=V.h,t=W.tang(h,V.u),vel=VEL[h.tipo],ve=h.tipo==='cuerda'||h.tipo==='chimenea';let q=0;s.colgado+=dt;
   if(ve)q=abs(m.y)>.3&&!(h.w&&abs(m.x)>abs(m.y))?m.y:0;else if(m.dir){q=m.dir[0]*t[0]+m.dir[1]*t[2];if(abs(q)<.35)q=0;if(q&&h.tipo!=='rendija'&&Math.sign(q)!==V.dir){V.dir=Math.sign(q);s.gV=atan2(t[0]*V.dir,t[2]*V.dir)}else if(q)V.dir=Math.sign(q)}
   if(h.tipo==='barra'||h.tipo==='gatera'){const g=atan2(t[0]*V.dir,t[2]*V.dir),d=atan2(sin(g-s.g),cos(g-s.g));s.g+=d*(1-Math.exp(-dt*7));if(abs(d)>.9)q=0}
   const vo=q*(q>0||!ve?vel[0]:vel[1]);V.v+=(vo-V.v)*(1-Math.exp(-dt*(V.v<-2.2?2.4:9)));if(abs(V.v)<.01)V.v=0;gasta(dt*({cuerda:.018,barra:.030,chimenea:.020}[h.tipo]||-.10)+abs(V.v)*dt*({cuerda:.05,barra:.03,chimenea:.05}[h.tipo]||0));
   if(h.w){const e=m.dir&&hypot(...m.dir)>.3&&(!q)?m.dir.map(x=>x*1.45):[0,0];/* empuja quien acompaña al balanceo */W.balancea(h,dt,h.L-V.u+.5,e);if(m.x&&!q&&hypot(h.w.vx,h.w.vz)<.15&&!m.dir)s.g-=m.x*dt}
   V.u+=V.v*dt;const lo=h.tipo==='cuerda'?.95:h.tipo==='barra'?.12:0,hi=h.L-(h.tipo==='cuerda'?.32:h.tipo==='barra'?.12:0);
   if(!ve&&h.tipo!=='barra'&&(V.u<0||V.u>h.L)){const f=V.u<0?0:h.L,c=W.via(h,f),q=V.u<0?-1:1,x=c[0]+t[0]*q*.38,z=c[2]+t[2]*q*.38;s.noE=.7;s.suelo(x,W.alt(x,z,c[1]+.3),z,atan2(t[0]*q,t[2]*q));avisa('sale',h);return}
   if(ve&&V.u>=hi&&h.arriba){const a=h.arriba;s.noE=.5;s.p=W.via(h,hi);s.sal={de:[s.p[0],s.p[1]-(h.tipo==='cuerda'?1.5:.95),s.p[2]],a:[...a],t:0,T:.54,alto:.32,q:{tipo:'cae',d:1}};s.est='vuela';s.gA=atan2(a[0]-s.p[0],a[2]-s.p[2]);avisa('salta',s.sal);return}
   V.u=cl(V.u,lo,hi);s.p=W.via(h,V.u);if(ve&&V.v<-.2){const y=W.alt(s.p[0],s.p[2],s.p[1]-(h.tipo==='chimenea'?.4:1.2));if(s.p[1]-y<(h.tipo==='chimenea'?.85:1.75)){s.suelo(s.p[0],y,s.p[2],s.g);avisa('pisa',{caida:abs(V.v)>2.4?.9:.2});return}}
   if(s.fuerza<=0&&['cuerda','barra','chimenea'].includes(h.tipo)){s.des+=dt;if(s.des>1.6){avisa('nopuede');s.suelta()}}else s.des=0;return}
  if(s.est==='cuelga'){const h=s.h;s.colgado+=dt;gasta(dt*(h.mueve?.030:s.pies===false?.032:.016));if(s.racha>.55&&hypot(m.x,m.y)>.3&&!m.lejos){if(!s.resb){s.resb=1.1;gasta(.10);avisa('resbala')}}if(s.resb>0){s.resb=max(0,s.resb-dt);s.lado=0;return}s.p=punto(h,s.u);
   if(s.fuerza<=0){s.des+=dt;if(s.des>1.6){avisa('nopuede');cae();return}}else s.des=0;
   const mv=hypot(m.x,m.y);if(mv>.3){const r=der(h.n),sg=pe(r,h.t)>=0?1:-1;
    if(abs(m.x)>abs(m.y)*.8){const u=cl(s.u+sg*m.x*.62*dt,mar(h),h.L-mar(h)),ha=abs(u-s.u);if(ha>1e-5){s.u=u;gasta(ha*.012);s.lado=m.x;s.p=punto(h,u);return}}
    s.lado=0;if(s.colgado>.10){const q=busca(m.x,m.y,false);if(q){gasta(.012+.008*q.d);s.est='pasa';agarra(q,'paso',.56+.32*q.d);return}
     if(m.y>.6&&h.borde&&s.sube())return;
     if(m.y<-.6){/* poco para el suelo: se suelta solo */const p=s.p,y=W.alt(p[0]+h.n[0]*.4,p[2]+h.n[1]*.4,p[1]-1.7);if(p[1]-y<2.35){cae();return}}
     s.pideSalto=(s.pideSalto||0)+dt;if(s.pideSalto>.5&&busca(m.x,m.y,true)){s.pideSalto=-4;avisa('hacesalto')}}}else{s.lado=0;s.pideSalto=min(0,s.pideSalto||0)}return}
  if(s.est==='pasa'){const v=s.va;v.t+=dt;if(v.h.mueve)v.a=punto(v.h,v.u);if(v.h0?.mueve&&v.t<.26)v.de=punto(v.h0,v.u0??s.u);const k=cl(v.t/v.T);s.p=[0,1,2].map(i=>lp(v.de[i],v.a[i],ss(0,1,k)));if(v.t>=v.T){if(v.h.rota){s.h=v.h;s.u=v.u;cae();return}const mo=v.modo;cuelga(v.h,v.u);s.colgado=mo==='paso'?.10:-.12;avisa(mo==='paso'?'toca':'agarra',v)}return}
  if(s.est==='vuela'){const v=s.sal;v.t+=dt;const k=cl(v.t/v.T);s.p=[lp(v.de[0],v.a[0],k),lp(v.de[1],v.a[1],k)+4*v.alto*k*(1-k),lp(v.de[2],v.a[2],k)];const d=atan2(sin(s.gA-s.g),cos(s.gA-s.g));s.g+=d*(1-Math.exp(-dt*12));if(k>=1){if(v.q.tipo==='riel'){const h=v.q.h;s.monta(h,v.q.u,1,s.gA);if(h.w){const d=[v.a[0]-v.de[0],v.a[2]-v.de[2]],l=max(1.5,h.L-v.q.u);h.w.vx+=d[0]/v.T/l*.45;h.w.vz+=d[1]/v.T/l*.45}avisa('agarra',{h,modo:'salto'})}else if(v.q.tipo==='agarra'){if(v.q.h.rota){cae();return}cuelga(v.q.h,v.q.u);s.colgado=-.12;avisa('agarra',{h:v.q.h,modo:'salto'})}else{s.est='suelo';s.p=[...v.a];W.y=s.p[1];s.golpe=v.q.brinco?.3:max(.5,s.sal.de[1]-v.a[1]+.4);avisa('pisa',v)}}return}
  if(s.est==='alza'||s.est==='baja'){const z=s.alz;z.t+=dt;if(z.t>=z.T){if(s.est==='alza'){s.suelo(...z.a,atan2(-z.n[0],-z.n[1]));avisa('arriba')}else{cuelga(z.h,z.u)}}return}
  if(s.est==='cae'){const v=s.sal;v.t+=dt;v.v[1]-=MED.G*dt;const q=v.p.map((x,i)=>x+v.v[i]*dt);if(W.ocupa(q[0],q[2],.2,q[1])){q[0]=v.p[0];q[2]=v.p[2]}const y=W.alt(q[0],q[2],max(v.p[1],q[1])-.40);v.p=q;s.p=[...q];if(q[1]<=y){const al=v.y0-y;s.caidas++;s.p[1]=y;if(al<=4&&W.apoyo(q[0],q[2],y)>=6){s.suelo(q[0],y,q[2],s.g);s.golpe=al;avisa('pisa',{caida:al})}else{s.est='mal';s.tm=0;avisa('golpe',al)}}else if(v.y0-q[1]>9){s.caidas++;s.est='mal';s.tm=0;avisa('golpe',9)}return}
  if(s.est==='mal'){s.tm+=dt;if(s.tm>.55)s.vuelve()}};
 return s}
