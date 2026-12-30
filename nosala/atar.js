// Cómo se mueven las manos al atar. Solo cuentas: ni dibuja ni usa three; corre en Node (test/nosala-atar.test.mjs).
//   const A=atador() · A.pone(v) (empieza con v vueltas ya dadas) · A.paso(dt,{v,n,frio,quieto}) → A        v = vueltas que pide el jugador · n = lo que sabe (E.oficio.ata) · quieto = que descanse donde esté
//   A.vs = vueltas que se ven, que van detrás de v al paso de unas manos · A.giro = lo que ha rodado el palo (radianes, siempre hacia menos) · A.my,A.mz,A.mx = dónde van las yemas de la derecha, en los ejes del palo SIN rodar
//   (y = al otro lado del palo, z = hacia los ojos, desde el eje) · A.te = si tiene la cuerda, 0…1 · A.ny,A.nz = por dónde pasa la cuerda cuando nadie la tiene · A.co = comba, 0 tensa … 1 suelta · A.an = ángulo de la mano
//   A.psi = lo que gira la muñeca izquierda alrededor del palo · A.ab = cuánto abre los dedos para recolocarlos (0…1) · A.co_ = corrida de la izquierda hacia la junta, en metros · A.falta = vueltas que aún debe
// Hay dos maneras de dar una vuelta, y cada vuelta entera es de una o de otra: por eso nunca hay que pasar de una a otra a medias, y nada salta.
//   0, el que no sabe: el palo casi quieto y la mano da la vuelta. Trae la cuerda por encima, tira hacia sí, la mete por debajo, la suelta, pasa la mano por encima y la recoge al otro lado.
//   1, el que sabe: la izquierda hace rodar el palo una vuelta entera y la derecha solo da cuerda, tensa, yendo y viniendo por encima.
// Las dos empiezan y acaban la vuelta igual: la mano cerca de él, con la cuerda recién tensada. Ahí está el cero de la fase f.
import {maña} from './oficio.js';
const {sin,cos,PI,min,max,abs,exp,floor,atan2,hypot}=Math,P2=2*PI,GR=PI/180,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
/** la fase cero, en vueltas de cuerda: la cuerda sale del palo por 115° y la mano está a 185° */
export const CERO=115/360;
/** la vuelta del que no sabe: [fase, y, z] de las yemas. Entre SUELTA y COGE va sin cuerda, por encima del palo */
export const SUELTA=.17,COGE=.47;
const K0=[[0,-.118,-.010],[.085,-.104,-.042],[.17,-.074,-.060],[.245,-.098,.002],[.32,-.050,.074],[.395,.028,.072],[.47,.068,-.018],[.57,.092,.024],[.68,.066,.078],[.79,-.006,.102],[.90,-.080,.062]],KN=[[.17,-.074,-.060],[.27,-.036,-.090],[.37,.022,-.086],[.47,.068,-.018]];
/** lo más que cambia de velocidad una mano que no golpea ni tira, m/s² */export const ACEL=23;
// una curva que pasa por esos puntos sin esquinas, y que se cierra
const curva=(K,f,c,cerr=true)=>{const n=K.length;let i=n-1;for(let k=0;k<n;k++)if(K[k][0]<=f)i=k;if(!cerr)i=min(i,n-2);const P=j=>cerr?[K[(j+n)%n][0]+floor(j/n),K[(j+n)%n][c]]:K[cl(j,0,n-1)]&&[K[cl(j,0,n-1)][0],K[cl(j,0,n-1)][c]],a=P(i-1),b=P(i),d=P(i+1),e=P(i+2),h=d[0]-b[0],t=cl((f-b[0])/h),m0=(d[1]-a[1])/(d[0]-a[0]||1)*h,m1=(e[1]-b[1])/(e[0]-b[0]||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*d[1]+(t3-t2)*m1};
/** la vuelta del que sabe: cuánto ha rodado el palo, de 0 a 1. Rueda a medias vueltas: un empujón de dedos y muñeca, y el palo se para mientras la izquierda abre, vuelve y coge otra vez. Sin esa parada parece un torno */
export const ARCO=.39,FA_=2*PI*.18,rueda=f=>f+ARCO/P2*(cos(FA_)-cos(4*PI*f-FA_));
/** por dónde va el empujón, de 0 a 1: hasta EMPUJA rueda; de ahí al siguiente, recoloca */const EMPUJA=.76,pulso=f=>{const h=2*f+.94;return h-floor(h)},/** de 1 a −1 mientras empuja, y de vuelta a 1 al recolocar */vaiven=g=>g<EMPUJA?cos(PI*g/EMPUJA):-cos(PI*(g-EMPUJA)/(1-EMPUJA));
/** vueltas por segundo que dan unas manos, como mucho */
export const TOPE=n=>lp(1.10,1.30,maña(n));
export function atador(){const A={vs:0,vel:0,giro:0,my:.07,mz:.08,mx:0,te:1,ny:0,nz:0,co:0,an:0,psi:0,ab:0,corre:0,falta:0,f:0,m:0,e:0,q:0},M=new Map();let ac=0,vp=0,vy=0,vz=0,vps=0,vco=0;const Z=[0,0];
 /** de qué manera es la vuelta k. Se decide al entrar en ella y ya no cambia, aunque se desande */
 const manera=k=>{if(!M.has(k)){ac+=A.e;const s=ac>=.5?1:0;ac-=s;M.set(k,s)}return M.get(k)},antes=k=>{let s=0;for(const[j,m]of M)if(j<k)s+=m;return s};
 /** a dónde va la mano con v vueltas dadas */const sitio=(v,o)=>{const u=v-CERO,k=floor(u),f=u-k;if(manera(k)){const an=185*GR-ARCO*(cos(FA_)-cos(4*PI*f-FA_)),r=.104+.021*vaiven(pulso(f));/* da cuerda mientras rueda, y al parar tira hacia sí y la deja tensa */o[0]=r*cos(an);o[1]=r*sin(an)}else{o[0]=curva(K0,f,1);o[1]=curva(K0,f,2)}return o};
 A.pone=v=>{A.nu=1;M.clear();ac=0;A.vs=vp=v;A.vel=0;A.giro=0;A.psi=A.ab=A.corre=vps=vco=0;A.q=9;A.x0=floor(v-CERO)};
 /** dónde puede descansar: con la cuerda en la mano y el palo en una vuelta entera. Si se para a medias, acaba el gesto o lo deshace: menos de media vuelta */
 const posa=v=>{const u=v-CERO,k=floor(u),f=u-k,[a,b]=manera(k)?[.03,.94]:[SUELTA-.05,COGE+.06];return f<=a||f>=b?v:v+((f-a)<(b-f)?a-f:b-f)};A.posa=posa;
 A.paso=(dt,{v,n=0,frio=0,quieto=false,cierra=false,apura=false})=>{A.q=abs(v-vp)>1e-4?0:A.q+dt;vp=v;const sabe=maña(max(0,n-2*ss(.55,.9,frio)));A.falta=abs(v-A.vs);
  A.e=cl(sabe*1.18+.42*ss(1.1,2.6,A.falta));
  const d=(A.q>.30||cierra?posa(v):v)-A.vs,k0=floor(A.vs-CERO),f0=A.vs-CERO-k0,m0=manera(k0),T=m0?TOPE(n)*(apura?1.9:1+.52*ss(.9,1.9,A.falta)+.24*sabe*ss(2.6,5,A.falta))/* con calma si se le deja, y así cada empujón se ve. Si debe mucho, o si ya se está tirando, aprieta el paso */*lp(A.q>.30?.80:.60,A.q>.30?1.26:1.32,ss(0,.12,pulso(f0))*ss(EMPUJA+.05,EMPUJA-.10,pulso(f0)))/* deprisa al rodar y despacio al recolocar, y ninguna vuelta igual que otra */*(1+.10*sin(k0*2.4+1.1)):1.35*(apura?1.6:A.falta>1.5?1.24:1)*lp(1.22,.70,ss(SUELTA-.08,SUELTA+.02,f0)*ss(COGE+.07,COGE-.02,f0))/* sin cuerda la mano tiene más camino: ahí la vuelta va más despacio */;
  const q=quieto?0:cl(d*9,-T,T);A.vel+=(q-A.vel)*(1-exp(-dt*22));A.vs=max(0,A.vs+A.vel*dt);if(abs(d)<.0015&&abs(A.vel)<.03){A.vs+=d;A.vel=0}
  const u=A.vs-CERO,k=floor(u),f=u-k,m=manera(k);A.f=f;A.k=k;A.m=m;
  // el palo. El que no sabe solo lo menea con la muñeca, hacia la mano que viene
  const nod=-.20*sin(P2*f)*(m?0:1);A.giro=-P2*(antes(k)+(m?rueda(f):0))+nod;
  let ps,ab,co;if(m){const g=pulso(f);ps=lp(.45,.33,ss(.6,1.5,A.falta))*vaiven(g);ab=ss(EMPUJA-.06,EMPUJA+.05,g)*ss(1,.93,g)*ss(.10,.45,abs(A.vel));co=.10*ss(.1,.4,f)*ss(.75,.5,f);A.te=1}
  else{ps=nod;ab=0;co=ss(.02,.12,f)*ss(.86,.60,f);A.te=1-ss(SUELTA-.015,SUELTA+.02,f)*ss(COGE+.012,COGE-.012,f)}A.co=co;
  // la mano va a donde le toca con su peso: ni arranca ni para en seco, y corta un poco las esquinas. Se le pide un pelo por delante, y así no llega tarde
  sitio(A.vs+A.vel*.062,Z);if(A.nu){A.nu=0;A.my=Z[0];A.mz=Z[1];vy=vz=0}{const w=32,n_=dt>.012?2:1,h=dt/n_;for(let i=0;i<n_;i++){let ay=w*w*(Z[0]-A.my)-2*w*vy,az=w*w*(Z[1]-A.mz)-2*w*vz;const l=hypot(ay,az);if(l>ACEL){ay*=ACEL/l;az*=ACEL/l}vy+=ay*h;vz+=az*h;A.my+=vy*h;A.mz+=vz*h}}const y=A.my,z=A.mz;
  if(A.te>.995){A.ny=y;A.nz=z}else{const g=cl(f,SUELTA,COGE),a=curva(KN,g,1,false),b=curva(KN,g,2,false),k=1-A.te;A.ny=lp(y,a,k);A.nz=lp(z,b,k)}
  // el ángulo de la mano, seguido (sin la cuerda desanda por arriba)
  let an=atan2(z,y);an+=P2*Math.round((A.an-an)/P2);A.an=an;
  vps+=((ps-A.psi)*(m?1500:620)-vps*(m?78:50))*min(dt,.02);A.psi+=vps*min(dt,.02);A.ab+=(ab-A.ab)*(1-exp(-dt*30));
  // la primera vuelta y media, la izquierda se arrima a sujetar el cabo con el pulgar; el que no sabe, un poco siempre que la derecha suelta
  const co_=A.vs>.03&&A.vs<1.5?.034:.012*(1-m)*(1-A.te)+.010*(1-sabe)*(A.vs>.03?1:0);vco+=((co_-A.corre)*90-vco*19)*min(dt,.02);A.corre+=vco*min(dt,.02);return A};
 return A}
