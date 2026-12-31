// La escala, con el paseante del juego: va hasta ella andando, se agarra, sube o baja, y lo devuelve de pie donde acaba.
//   const R=monta({s:W.s,so:W.so_,D,E:W.B.E,e,desde:'abajo'|'arriba',alt,evento})     D = await abreEscala(lee)
//   cada cuadro, EN VEZ de W.s.paso:   R.paso(dt,quiero,{cansa})   y después so.viste(W.s.c,W.s.tela), como siempre · R.fase 'llega' | 'escala' | null · R.f, R.fin ('abajo','arriba' o null) · R.eventos, para el sonido
//   Al acabar deja a W.s de pie en e.entra o e.sale, y lo que quede de postura se funde solo: hay que poner retoca:fundido.retoca al hacer el caminante (o pasea), o llamar a R.funde desde el retoca que ya haya
import {escala} from './escala.js';import {NJ,J,qmul,qinv,qnor,slerp} from '../cuerpo.js';
const {sin,cos,hypot,atan2,min,max,exp,abs}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x));
/** lo que queda de la postura de la escala al volver a andar: se va en medio segundo */
export const fundido=(()=>{const d=new Float32Array(NJ*4),q=[0,0,0,1],r=[0,0,0,1],I=[0,0,0,1];let k=0,L0=null,oy=0;return{deja(L,y){L0=L.slice();oy=y;k=1},get k(){return k},retoca(L,c,dt){if(L0){for(let j=0;j<NJ;j++){qinv(r,0,L,j*4);qmul(q,0,L0,j*4,r,0);qnor(q,0);if(q[3]<0)for(let i=0;i<4;i++)q[i]*=-1;d.set(q,j*4)}oy-=c.oy;L0=null}if(k<=0)return;const w=k*k*(3-2*k);for(let j=0;j<NJ;j++){slerp(q,0,I,0,d,j*4,w);qmul(L,j*4,q,0,L,j*4);qnor(L,j*4)}c.oy+=cl(oy,-.12,.12)*w;k=max(0,k-dt/.45)}}})();
export function monta({s,so,D,E,e,desde='abajo',fun=fundido,tope=2.6}){const c=s.c,g=e.mira,fx=sin(g),fz=cos(g),arr=desde==='arriba',/* dónde se pone de pie: el mismo sitio de escala.js */dz=arr?.355:-.44,m=[e.pie[0]+fx*dz,e.pie[2]+fz*dz],y=arr?e.pie[1]+e.alto:e.pie[1];let F=null,t=0,li=0;
 const R={fase:'llega',f:null,fin:null,eventos:[],get F(){return F},paso(dt,quiero=0,op={}){R.eventos.length=0;
  if(R.fase==='llega'){/* llega andando, con el cuerpo de siempre: el último palmo, a pasitos y ya de cara */t+=dt;const dx=m[0]-c.x,dz_=m[1]-c.z,d=hypot(dx,dz_),da=atan2(sin(g-c.g),cos(g-c.g)),v=min(1.25,max(0,d-.06)*1.7),cer=d<.55;c.paso(dt,d>.03?dx/d*v:0,d>.03?dz_/d*v:0,cer?g:atan2(dx,dz_));s.x=c.x;s.z=c.z;s.g=c.g;s.v=hypot(c.vx||0,c.vz||0);c.asienta(dt,{aparta:1});s.tela?.paso(dt,c);li=d<.20&&abs(da)<.4&&s.v<.40?li+dt:0;
   if(li>.06||t>tope){F=R.F_=escala(E,D,e,{desde,de:c});R.fase='escala'}return R}
  F.paso(dt,quiero,op);F.vuelca(c);F.manos(so);R.f=F.f;R.eventos.push(...F.eventos);s.x=c.x;s.z=c.z;s.g=c.g;s.v=abs(F.v)*.3;s.tela?.paso(dt,c);
  if(F.fin){R.fin=F.fin;R.fase=null;const L=c.L.slice(),oy=c.oy+(c.ys-(R.fin==='arriba'?e.pie[1]+e.alto:e.pie[1])),x=c.x,z=c.z;F.sueltaManos(so);s.pon(x,z,g);if(!e.plano)c.ys=c.y=R.fin==='arriba'?e.pie[1]+e.alto:e.pie[1];fun?.deja(L,oy)}return R}};return R}
