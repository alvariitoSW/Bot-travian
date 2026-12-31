// La tinaja de agua: lo que pesa, cómo se vence y cómo la lleva él. Sin pantalla: corre en Node. La malla y el agua que se ve, en camina.js.
//   const T=tinaja()  ·  T.coge() · T.deja() · T.paso(dt,{…}) → null | 'avisa' | 'tropieza' | 'cae'  ·  const P=porte(E)  ·  P.haz(L,c,dt,T)  desde retoca
// El equilibrio es un solo número, de −1 a 1, que no sale en pantalla: lo dice el cuerpo. + es hacia su izquierda.
import {posesDia} from './pose-dia.js';import {J,qmul,qeje,qnor,qrot} from './cuerpo.js';
const {sin,cos,abs,max,min,hypot,exp,PI,sign}=Math,cl=(x,a,b)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
export const CARGA={ladera:.25,trote:2.35,sujeta:.75,sextos:5/6,mitad:.5,aguanta:.5,gracia:2.2,vaiven:1.1,coge:2.9,deja:2.2};
export function tinaja({agua=1,az=Math.random}={}){let lim=0,gra=0,vo=0,va=0,ga=0,t=az()*50;
 const y={lleva:false,agua,e:0,ola:0,sujeta:false,/** 'coge', 'deja', 'suelo' (no la lleva) o 'hombro' */est:'suelo',te:0,/** 0 suelta, 1 con las dos manos */dos:0,luz:1,t:0,tropiezos:0,caidas:0,
  coge(){if(y.est!=='suelo')return false;y.est='coge';y.te=0;return true},deja(){if(y.est!=='hombro')return false;y.est='deja';y.te=0;return true},
  /** v: metros por segundo · g: rumbo · cuesta: hacia donde va, lo que sube por metro · ladera: lo que cae hacia su izquierda (+) · suelta: 0 a 1, piedra suelta · viento: racha 0 a 1 y de qué lado · senda: suma de lo pisado */
  paso(dt,{v=0,g=0,cuesta=0,ladera=0,suelta=0,viento=0,lado=1,senda=0,/* va al trote: es lo que él quiere, no lo que la cuesta le deja */corre=false}={}){t+=dt;y.te+=dt;if(y.est==='coge'&&y.te>=CARGA.coge){y.est='hombro';y.lleva=true;y.e=0;gra=1}if(y.est==='deja'&&y.te>=CARGA.deja){y.est='suelo';y.lleva=false}if(y.est!=='hombro'){y.dos+=((y.est==='suelo'?0:1)-y.dos)*(1-exp(-dt*7));va=v;ga=g;return null}
   y.t+=dt;const giro=cl(sin(g-ga)/max(dt,1e-3),-4,4),ace=cl((v-va)/max(dt,1e-3),-6,6);va=v;ga=g;/* parado, la abraza solo */const su=y.sujeta||v<.25;y.dos+=((su?1:0)-y.dos)*(1-exp(-dt*(su?6:4)));
   const r=(f,o)=>sin(t*f+o)*.6+sin(t*f*1.7+o*2.3)*.4,k=min(1.4,v/1.2),tr=corre?.55*cl((v-1.1)/1.1,0,1):max(0,v-CARGA.trote),firme=senda>=6?.35:senda>=3?.7:1,pe=.35+.65*y.agua;
   let m=sign(ladera)*max(0,abs(ladera)-CARGA.ladera)*1.15*k+suelta*3.3*r(1.9,1)*(.45+.55*k)+lado*max(0,viento-.5)*1.5*(.4+.6*min(1,k))+giro*v*.17+r(2.6,3)*(.10*k+tr*2.6)+(cuesta<-.22?r(2.1,5)*(-cuesta-.22)*max(0,v-1)*(corre?26:3)*firme:0);
   m*=firme*pe*(1-.78*y.dos)*(gra>0?.25:1);gra-=dt;y.e=cl(y.e+(m-y.e*lp(1.05,3.4,y.dos))*dt,-1.4,1.4);
   /* el agua va con retraso: por eso tira de él al parar */const w=2*PI*CARGA.vaiven;vo+=(-w*w*y.ola-1.5*vo+giro*v*2.2+ace*1.6+m*6)*dt;y.ola=cl(y.ola+vo*dt,-1,1);
   y.agua=max(0,y.agua-dt*y.agua*((tr>0?.0008+.0010*tr:0)+(abs(y.e)>.8?.012:0)));
   if(abs(y.e)>1)lim+=dt;else lim=max(0,lim-dt*2);if(lim>CARGA.aguanta){lim=0;gra=CARGA.gracia;const cae=(corre||v>CARGA.trote)&&cuesta<-.3;y.lado=sign(y.e);y.e*=.3;if(cae){y.caidas++;y.agua*=CARGA.mitad;y.est='suelo';y.lleva=false;return'cae'}y.tropiezos++;y.agua*=CARGA.sextos;y.trop=0;return'tropieza'}
   return abs(y.e)>.5?'avisa':null},
  /** un escalón: el agua salta. Andando normal se va un 7 %; despacio, con las dos manos, casi nada. Da lo fuerte que ha sido */golpe(v=1,l=1){if(y.est!=='hombro')return 0;const k=cl((v-.55)/.75,0,1.6)*(1-.85*y.dos);y.agua*=1-.07*k;y.e=cl(y.e+l*.34*k,-1.2,1.2);y.ola=cl(y.ola+l*.5*k,-1,1);return k},
  /** se le va el pie */resbala(l=1){y.e=cl(y.e+l*.42*(1-.6*y.dos),-1.2,1.2)}};return y}
// ---------- cómo la lleva ----------
const CU_=.26,HO=[-.262,.052,-.012],INC=.20;/* dónde va el centro del pie de la tinaja respecto al hombro derecho, y cuánto se echa hacia fuera: así no le roza la cabeza */
/** E: el esqueleto del banco. haz(L,c,dt,T) tuerce el tronco, pone los brazos y dice dónde queda la tinaja: P.pos y P.q, en coordenadas del cuerpo */
export function porte(E){const pd=posesDia(E),X=pd.X,G=pd.G,q=[0,0,0,1],pon=(L,j,x,y,z,a)=>{if(!a)return;const k=qeje(x,y,z,a);qmul(L,j*4,k,0,L,j*4);qnor(L,j*4)},hR=J['upperarm01.R'];let in_=0,la=0,ca=0,cu=0,tr=9,wT=0;const P={pd,pos:[0,0,0],q:[0,0,0,1],peso:0,mR:[0,0,0],mL:[0,0,0]};
 const jar=(o,s)=>{/* de coordenadas de la tinaja a las del cuerpo */const r=[0,0,0];qrot(r,0,P.q,0,...o);return[r[0]+P.pos[0],r[1]+P.pos[1],r[2]+P.pos[2]]};
 P.haz=(L,c,dt,T,{cuesta=0,trop=false}={})=>{const k=v=>1-exp(-dt*v),en=T.est==='hombro',mu=T.est==='coge'||T.est==='deja',u=T.est==='coge'?T.te/CARGA.coge:T.est==='deja'?1-T.te/CARGA.deja:en?1:0;wT+=((en?1:0)-wT)*k(6);P.peso=wT;if(trop)tr=0;tr+=dt;
  const an=en?T.agua*.35+.65:0,tz=tr<1?sin(min(1,tr/.32)*PI/2)*ss(1,.4,tr):0;cu+=(cuesta-cu)*k(4);in_+=((en?.105*an+cl(cu,-.3,.5)*.24:0)-in_)*k(5);la+=((en?.06*an+cl(T.e,-1.2,1.2)*.20:0)-la)*k(9);ca+=((en?1:0)-ca)*k(5);
  if(in_>.002||tz>.01)for(const[j,f]of[[1,.45],[2,.32],[3,.23]])pon(L,j,1,0,0,(in_+tz*.30)*f);
  if(abs(la)>.001||tz>.01){const a=la+tz*.07*(T.lado||1);for(const[j,f]of[[1,.40],[2,.35],[3,.25]])pon(L,j,0,0,1,-a*f);/* la cadera compensa y la cabeza busca el horizonte, un poco ladeada para dejar sitio */for(const[j,f]of[[4,.3],[5,.3],[6,.4]])pon(L,j,0,0,1,(a*.75-.13*ca)*f)}
  if(ca>.01)for(const[j,f]of[[4,.5],[6,.5]])pon(L,j,1,0,0,-(in_+tz*.30)*.7*f);
  /* el hombro que carga sube un poco */if(ca>.01)pon(L,J['clavicle.R'],0,0,1,-.10*ca);
  if(mu)for(const[j,f]of[[4,.4],[5,.3],[6,.3]])pon(L,j,1,0,0,CU_*f);
  if(!en&&!mu){pd.pide.L=pd.pide.R=null;pd.pide.pecho=0;pd.haz(L,c,dt);return P}
  E.fk(L,c.ox,c.oy,c.oz,G,X);const h=[X[hR*3],X[hR*3+1],X[hR*3+2]],d2=T.dos*(en?1:0),/* con las dos manos la trae hacia delante del hombro */oh=[h[0]+HO[0]+.175+.075*d2,h[1]+HO[1]-.075*d2,h[2]+HO[2]+.185*d2],inc=INC*(1-.5*d2)+T.e*-.10+T.ola*-.045;
  /* del suelo a los brazos y de los brazos al hombro */const de=T.est==='deja',a1=de?1-ss(.80,1.26,T.te):ss(.24,.52,u),a2=de?1-ss(.05,.78,T.te):ss(.54,.96,u),su=[-.05,.02,.46],br=[-.07,c.oy-.02,.37],p=[0,1,2].map(i=>lp(lp(su[i],br[i],a1),oh[i],a2));if(mu){/* sube por fuera, sin pasar por la cara */const b=sin(a2*PI);p[1]+=.02*b;p[2]+=.10*b;p[0]-=.13*b}
  P.pos=p;{const z=qeje(0,0,1,inc*a2),x=qeje(1,0,0,-.30*sin(a1*PI)*(1-a2)-in_*.25*a2-T.ola*.03);qmul(P.q,0,z,0,x,0);qnor(P.q,0)}
  /* la mano derecha, al asa de fuera; la izquierda, cruzada por delante, cuando la sujeta con las dos. Al cogerla y dejarla, las dos por los costados */const la1=de?1-ss(1.38,1.6,T.te):ss(.10,.22,u);/* el brazo libre, separado: hace de balancín y no roza el muslo */const wl=J['wrist.L']*3,lb=[max(X[wl]+.02,.37+.05*abs(T.e))+.15*tz,X[wl+1]+.02+.17*tz,X[wl+2]+.05+.06*tz];P.mR=jar([lp(-.165,-.158,a2),lp(.20,.165-.05*tz,a2),lp(.02,.070+.05*tz,a2)]);P.mL=jar([lp(.165,.140,a2),lp(.20,.02,a2),lp(.02,.040,a2)]);
  pd.pide.R=la1>.05?P.mR:null;pd.pide.L=mu&&(de?T.te>.55:u<.64)?(la1>.05?P.mL:null):T.dos>.35&&en?P.mL:lb;pd.pide.vivo=mu?15:26;pd.pide.agacha=false;pd.pide.pecho=0;pd.haz(L,c,dt);return P};
 return P}
/** el perfil de la tinaja: [radio, alto] en metros. Hidria sencilla, de barro del país */
export const PERFIL=[[0,0],[.058,0],[.062,.012],[.050,.024],[.066,.055],[.102,.115],[.126,.180],[.132,.235],[.118,.285],[.084,.322],[.056,.342],[.050,.368],[.053,.392],[.072,.410],[.074,.418],[.062,.416],[.044,.395],[.040,.365],[.046,.335]];
