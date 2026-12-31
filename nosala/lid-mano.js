// El apretón de antebrazo: dos diestras que se cogen por la muñeca, con los dedos cerrados y el pulgar enfrente. Mueve a la vez tu mano y la suya.
//   const PM=prensa({RA,BR,HORA,MA}) · PM.paso(s) en cada cuadro → PM: k (cuánto manda), W, Q, E: tu muñeca, el giro de tu mano, tu codo (en el mundo) y los 20 números de tus dedos · PM.ase va a RA.ase · PM.deja()
//   Dos diestras cogidas así son la MISMA mano girada media vuelta: se sabe la suya y sale la tuya. La postura se busca en seco con tacto.js (horno/lid/mano/prensa.mjs), que cierra cada dedo hasta tocar la carne.
import * as T from 'three';import {ss,lp} from './terreno.js';
const V3=T.Vector3,Q4=T.Quaternion,{exp,min,max,PI,sin}=Math,v3=a=>new V3().fromArray(a);
/** a: el eje de la media vuelta · p: dónde cae tu muñeca · A: su antebrazo, de la muñeca al codo. Todo en su mano en reposo, metros. h: los dedos (tacto.js) */
export const PRENSA={a:[-.0450,.1680,.9850],p:[-.0280,-.0950,.0150],A:[.7930,.5730,-.2070],h:[-.1630,.2060,.5830,1.2920,.9550,.4820,1.3010,1.0480,.5410,1.0750,1.0310,.5390,.7910,1.0040,.6030,-.1950,-.0100,.1510,.1180,.8150]};
/** la mano que llega: abierta, los dedos juntos y algo doblados, el pulgar aparte. Y lo que se dobla de más al apretar */
const ABRE=[-.45,.10,.12, .20,.22,.16, .16,.24,.18, .18,.26,.20, .22,.28,.22, .10,.03,-.02,-.08, .10],PRIETA=[0,.05,.06, .035,.05,-.05, .035,.05,-.05, .035,.05,-.05, .035,.05,-.05, 0,0,0,0, .02];
/** la mano en tu hombro: los dedos por encima, blandos, y el pulgar por delante de la clavícula */
const HOMBRO=[-.35,.10,.12, .06,.14,.08, .08,.15,.09, .10,.17,.10, .12,.20,.12, .10,.03,-.03,-.10, .12],CAE=[0,.10,.12, .20,.24,.14, .22,.26,.15, .22,.26,.15, .20,.24,.14, 0,0,0,0, .05];
/** en qué orden llegan los dedos (pulgar, índice … meñique) y lo que tarda cada uno, en segundos */
const TARDA=[.055,.035,.0,.018,.040],DURA=.115;
export function prensa({RA,BR,HORA,MA}){if(!BR.diag?.A)/* sin manos que mover (la prueba, que no dibuja) */return{k:0,ase:{k:0},mide(){return this},paso(){return this},deja(){}};
 const qC=new Q4(...PRENSA.a,0).normalize(),p=v3(PRENSA.p),A=v3(PRENSA.A).normalize(),R=BR.diag.A.R,Qh=new Q4(),b0=new Q4(),b1=new Q4(),m=new T.Matrix4(),x=new V3(),y=new V3(),z=new V3(),n=new V3(),F=[0,0,1],N=[0,-1,0],f_=new V3(),y_=new V3();
 const terna=(q,X,Y)=>{x.copy(X).normalize();y.copy(Y).addScaledVector(x,-x.dot(Y)).normalize();z.crossVectors(x,y);return q.setFromRotationMatrix(m.makeBasis(x,y,z))};terna(b0,A,R.pal).invert();
 const PM={/** hacia dónde mira la palma de él, en su suelo (a su izquierda, arriba, hacia ti): te la tiende con la palma hacia arriba y tú le coges por encima, los pulgares arriba. Así ves tu mano cerrarse */NH:[.64,.77,0],/** y en tu hombro: hacia dónde caen los dedos, y la palma */PH:[0,-1,.2],NO:[.15,-.9,.35],kh:0,pa:0,esf:0,k:0,W:new V3(),Q:new Q4(),E:new V3(),h:Float32Array.from(ABRE),hs:Float32Array.from(ABRE),hk:0,hks:0};
 /** los dos brazos, de donde está AHORA el suyo */const mide=()=>{RA.marco(MA);const g=RA.D?.g||0,c=Math.cos(g),s=sin(g),v=PM.NH;n.set(v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c);Qh.copy(terna(b1,MA.x,n)).multiply(b0);n.copy(R.fd).applyQuaternion(Qh).toArray(F);n.copy(R.pal).applyQuaternion(Qh).toArray(N);
  if(PM.kh>0){/* en el hombro, la muñeca recta: los dedos siguen al antebrazo y la palma cae sobre ti */const w=PM.kh,q=PM.PH;f_.copy(MA.x).multiplyScalar(-1).addScaledVector(n.set(q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c),.05+.25*min(1,PM.pa)).normalize();y_.set(PM.NO[0]*c+PM.NO[2]*s,PM.NO[1],-PM.NO[0]*s+PM.NO[2]*c).addScaledVector(f_,-f_.dot(y_)).normalize();for(let i=0;i<3;i++){F[i]=lp(F[i],f_.getComponent(i),w);N[i]=lp(N[i],y_.getComponent(i),w)}}
  PM.Q.copy(Qh).multiply(qC);PM.W.copy(p).applyQuaternion(Qh).add(MA.p);PM.E.copy(A).applyQuaternion(PM.Q).multiplyScalar(R.l2).add(PM.W);
  if(PM.esf>.01){/* tira de ti: aprieta los dientes, junta las cejas y entorna los ojos */const e=PM.esf,u=RA.un,p=RA.so.cara?.par?.value;if(u?.boca_)u.boca_.value=max(u.boca_.value,.27*e);if(u?.rasg_)u.rasg_.value.z=lp(u.rasg_.value.z,-2.1,e);if(p){p.x=max(p.x,.34*e);p.y=max(p.y,.34*e)}}
  return PM};PM.mide=mide;
 /** a la suya se le pide lo mismo cuando ya sabe dónde tiene el brazo, no un cuadro después */PM.ase={x:[1,0,0],y:[0,1,0],get F(){mide();return F},N,k:0,tope:1.7};
 const cierra=(o,s,t0,t1,ap,pu)=>{for(let f=0;f<5;f++){const a=t0+TARDA[f],c=s<a?0:1-(1-min(1,(s-a)/DURA))**2.2,b=ss(t1+(f?.02*(4-f):.0),t1+.17+(f?.02*(4-f):0),s),k=c*(1-b);for(const i of f?[f*3,f*3+1,f*3+2,14+f]:[0,1,2,19])o[i]=lp(ABRE[i],PRENSA.h[i]+PRIETA[i]*(ap+pu),k)}};
 PM.paso=s=>{const ti=ss(HORA.tira-.16,HORA.tira+.04,s)*(1-.5*ss(HORA.pie-.2,HORA.pie+.1,s)),pu=.10*sin(s*9.1)*ti;
  PM.esf=ss(HORA.tira-.18,HORA.tira+.05,s)*ss(HORA.paso+.15,HORA.paso-.15,s)*(.8+.2*sin(s*17));
  // la tuya cierra primero; la suya, un instante después. Abre él antes, que ya estás de pie
  cierra(PM.h,s,HORA.coge-.01,HORA.suelta-.02,ti,pu);cierra(PM.hs,s,HORA.coge-.045,HORA.suelta-.08,ti,pu*.7);
  PM.hk=ss(HORA.coge-.35,HORA.coge-.12,s)*ss(HORA.suelta+.26,HORA.suelta+.08,s);PM.hks=ss(HORA.coge-.30,HORA.coge-.10,s)*ss(HORA.suelta+.20,HORA.suelta+.04,s);
  PM.k=ss(HORA.busca+.12,HORA.coge-.06,s)*ss(HORA.suelta+.14,HORA.suelta-.03,s);PM.kh=ss(HORA.suelta+.06,HORA.suelta+.28,s);const ho=PM.kh*ss(HORA.fin-.02,HORA.palma+.10,s);PM.ase.k=ss(HORA.coge-.34,HORA.coge-.02,s)*max(ho,1-PM.kh);if(ho>0){const pa=PM.pa=ss(HORA.hombro-.04,HORA.hombro+.08,s)*(1-.5*ss(HORA.hombro+.3,HORA.hombro+.5,s))+ss(HORA.palma-.04,HORA.palma+.05,s);for(let i=0;i<20;i++)PM.hs[i]=lp(PM.hs[i],HOMBRO[i]+CAE[i]*pa,PM.kh)}PM.hks=max(PM.hks,ho);
  RA.ase=PM.ase;const M=RA.so.mano.R;M.h=PM.hs;M.hk=PM.hks;return PM};
 PM.deja=()=>{PM.k=PM.hk=PM.hks=PM.ase.k=0;const M=RA.so.mano.R;M.h=null;M.hk=0};
 return PM}
