// Del trazo del dedo a lo que hacen las manos. Solo cuentas: no dibuja, no suena y corre en Node.
//   const g=trazo(esc) · g.puede={gira,tira} · g.baja(x,y,t) · g.va(x,y,t) · g.sube(t) → {k:'toque'|'gira'|'tira'|'raya', dx,dy,f,vu,t} · g.modo · g.vu (vueltas de este trazo) · g.f (fuerza del tirón, 0…1,3)
//   Los círculos valen en cualquier sitio de la pantalla, del tamaño que sean, torcidos, lentos o con mal pulso. El primer sentido en que se gira es el que ata; el contrario, desata. Hacia abajo y derecho, tira.
//   asiento(u,w) → dónde va una cabeza que se acerca al palo · borde(s) → lo lejos del filo · brazo(t) → la fuerza de tener el canto levantado t segundos · tiron(f,frio,t) → el tirón con frío
// Todo va en puntos de una pantalla de 390 de ancho (esc dice cuántos píxeles son uno), y en metros lo que está en las manos.
const {atan2,sin,cos,PI,abs,hypot,min,max,exp}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const HILO=6,PASO=4,GIRA=1.15,dif=a=>atan2(sin(a),cos(a));
export function trazo(esc=()=>1){const g={en:false,modo:null,vu:0,f:0,x:0,y:0,x0:0,y0:0,dx:0,dy:0,m:0,t0:0,sg:0,puede:{gira:true,tira:true}};
 let px,py,cx,cy,an,gi,re,y1,gT,vT,Y,iY,H=[];// p = un punto que va atado al dedo con un hilo corto: el temblor no lo mueve · c = de dónde sale el tramo que se mide
 g.baja=(x,y,t=0)=>{Object.assign(g,{en:true,modo:null,vu:0,f:0,x,y,x0:x,y0:y,dx:0,dy:0,m:0,t0:t});px=cx=x;py=cy=y;an=null;gi=re=gT=vT=iY=0;Y=-9e9;H.length=0};
 g.va=(x,y,t=0)=>{if(!g.en)return;const u=esc();g.x=x;g.y=y;g.dx=(x-g.x0)/u;g.dy=(y-g.y0)/u;g.m=max(g.m,hypot(g.dx,g.dy));
  // un aparato lento manda pocos puntos y lejos unos de otros: el tramo se anda a pasos
  const n=min(24,max(1,Math.ceil(hypot(x-px,y-py)/u/HILO/2))),ax=px,ay=py;for(let k=1;k<=n;k++)tramo(ax+(x-ax)*k/n,ay+(y-ay)*k/n,u);
  if(g.modo==='tira')g.f=max(0,(y-y1)/u/170)*(1-ss(.35,.85,abs(gi-gT)))};
 const tramo=(x,y,u)=>{const d=hypot(x-px,y-py);if(d<=HILO*u)return;const k=(d-HILO*u)/d;px+=(x-px)*k;py+=(y-py)*k;const l=hypot(px-cx,py-cy)/u;if(l<PASO)return;const a=atan2(py-cy,px-cx);
  if(an!==null){const e=dif(a-an);if(abs(e)<2.3){gi+=e;if(g.modo==='gira')g.vu+=e/(2*PI)*g.sg}}an=a;cx=px;cy=py;re+=l;H.push([re,gi,px,py]);if(H.length>70){H.shift();iY=max(0,iY-1)}while(iY<H.length&&re-H[iY][0]>=86)Y=max(Y,H[iY++][3]);
  if(g.modo===null){// hasta que no ha dado un quinto de vuelta no se sabe; un trazo recto hacia abajo, tampoco es un círculo
   if(g.puede.gira&&abs(gi)>GIRA&&re>26){g.modo='gira';g.sg||=gi<0?-1:1;g.vu=gi/(2*PI)*g.sg}
   else if(g.puede.tira&&g.dy>34&&abs(g.dx)<.62*g.dy&&abs(gi)<.75){g.modo='tira';y1=y-14*u;gT=vT=0}}
  // el costado de un círculo grande empieza como un tirón: en cuanto se dobla, vuelve a ser lo que era, sin perder lo girado
  else if(g.modo==='tira'&&abs(gi-gT)>GIRA){g.f=0;if(g.puede.gira){g.modo='gira';g.sg||=gi<gT?-1:1;g.vu=vT+(gi-gT)/(2*PI)*g.sg}else g.modo=null}
  else if(g.modo==='gira'&&g.puede.tira){// del círculo al tirón sin levantar el dedo: baja derecho un buen trozo y más abajo de lo que bajaban los círculos. Lo que giró al enderezarse no cuenta
   const h=H.find(h=>re-h[0]<86);if(h&&re-h[0]>72&&abs(gi-h[1])<.40&&(py-h[3])/u>68&&py>Y+8*u){g.vu-=max(0,(gi-h[1])/(2*PI)*g.sg);g.modo='tira';y1=y-10*u;gT=gi;vT=g.vu}}};
 g.sube=(t=0)=>{if(!g.en)return null;g.en=false;const d=t-g.t0,r={k:g.modo||(g.m<12&&d<420?'toque':'raya'),x:g.x,y:g.y,dx:g.dx,dy:g.dy,f:g.f,vu:g.vu,t:d};g.modo=null;return r};
 return g}
/** Dos toques seguidos y cerca uno de otro. d(x,y,t) → true en el segundo */
export const doble=(esc=()=>1)=>{let t0=-9e9,x0=0,y0=0;return(x,y,t)=>{const s=t-t0<430&&hypot(x-x0,y-y0)/esc()<60;t0=s?-9e9:t;x0=x;y0=y;return s}};
/** La cabeza que lleva la mano, vista desde el palo: u = metros más allá de la boca (negativo, sobre el palo), w = a un lado. Dice hacia dónde se va dejando girar (0 = a lo largo, 1 = cruzada), a qué sitio tira y con cuánta fuerza (iman 0…1), y si está sobre el costado, donde un filo saca virutas.
 *  No hay sitio bueno ni malo: por la boca entra a lo largo; por encima, cruza */
export const CRUZ=-.066,LARGO=.030;
export function asiento(u,w,{soloPunta=false}={}){const gira=ss(.036,-.022,u),dP=hypot(max(0,abs(u-LARGO)-.012),w*.85),dC=hypot(max(0,abs(u-CRUZ)-.018),w*.75),punta=dP*(.6+gira)<dC*(1.6-gira),d=punta?dP:dC,costado=u<-.125&&abs(w)<.045;
 return{gira,pos:costado?null:punta?'punta':'cruz',iman:costado?0:ss(.060,.012,d),costado}}
/** s = dónde cae el golpe, del centro del pedernal (0) a su filo (1) o más allá → lo lejos del borde, 0…1. Fuera de la piedra, vale el filo */
export const borde=s=>cl((1.02-s)/.78);
/** el canto levantado t segundos: cuánto brazo lleva. Enseguida ya sirve; se tarda poco más de medio segundo en tenerlo arriba */
export const brazo=t=>cl(.26+.74*ss(0,.62,t));
/** el tirón que llega a la cuerda, con las manos frías (0…1): a sacudidas, y nunca más de lo que se tira */
export const tiron=(f,frio=0,t=0)=>max(0,f*(1-.10*frio*(1+sin(t*47)*.6+sin(t*71+1)*.4)));
/** un arrastre a lo largo de una dirección de la pantalla (ux,uy unitarios; y hacia abajo): cuánto va por ella, −1…1 */
export const alLargo=(dx,dy,ux,uy)=>{const l=hypot(dx,dy);return l<1?0:(dx*ux+dy*uy)/l};
