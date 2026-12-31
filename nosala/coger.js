// Coger algo: la mano llega a la cosa, y solo entonces la cosa se mueve. Una sola manera para todos los capítulos (dia.js, partida.js y cap-alba.js).
//   const a=toma(s,{x,y,z},{ob,ritmo}) lanza el gesto y deja a en s.toma · el cuerpo lo coloca andar.js en cada paso · en cada cuadro, a.llega(dt,mano) → true una sola vez: ya la tiene
// El movimiento es el de una persona grabada (datos/ges.*) y no se toca; lo que se decide aquí es dónde cae: mientras se agacha acaba de volverse y se pone a un brazo de ella, y en el último palmo la mano corrige lo que falte (la cosa que está más alta, el suelo que sube).
import {J,qmul,qinv,qnor,qrot,qde,NJ,PA} from './cuerpo.js';import {CORTA,ang} from './mov.js';import {alCuerpo} from './pose-dia.js';import {cl,ss} from './terreno.js';
const {hypot,sin,cos,atan2,abs,min,max,sqrt}=Math;
/** los dos gestos, medidos: t = segundos del gesto en que la mano ya está abajo · z = a qué distancia del cuerpo queda, justo delante · y = a qué altura */
export const BRAZO={coge:{t:.66,z:.47,y:.08},cogealto:{t:.42,z:.57,y:.62}};
/** cuánto le ayuda la mano, como mucho (m): más sería estirarla de mentira. Y desde qué distancia se da por cogida */
const PALMO=.34,YA=.13;
/** lo que cuelga se deja igual que lo del suelo: hasta aquí aún no lo ha tocado; desde aquí, ya lo tiene */CORTA.cogealto??=[.22,.62];
export function toma(s,q,{ob=null,ritmo=1.2,vivo=1.5,/** no es para llevárselo: la mano se queda encima estos segundos */queda=0}={}){
 const c=s.c,eche=!!s.T?.act,/* lo que está de la rodilla para arriba se coge sin agacharse del todo */n=q.y-c.ys>.45&&!eche?'cogealto':'coge',K=BRAZO[n],dx=q.x-c.x,dz=q.z-c.z,d=hypot(dx,dz),h=d>.10?atan2(dx,dz):c.g,gi=abs(ang(h-c.g)),/* de espaldas, dos décimas más: si no, el giro es un latigazo */T=K.t/ritmo+.2*ss(1.8,2.8,gi)+(n==='coge'?0:.07+.12*ss(.8,1.2,d));
 // dónde se pone: a un brazo, por donde venía. Si ahí hay algo, por un lado; si no hay por dónde, todo lo cerca que pueda
 const Z=/* lo que cuelga más bajo que el gesto, desde más cerca: el brazo da lo que da */K.z-(n==='coge'?0:.8*cl(K.y-(q.y-c.ys),0,.17)),no=(x,z)=>ob&&(ob.ocupa(x,z)||ob.fuera?.(x,z)),X=[c.x,c.z];if(!eche){const den=no(c.x,c.z);let ok=0;for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1]){const x=q.x-sin(h+o)*Z,z=q.z-cos(h+o)*Z;if(den||!no(x,z)&&!no((x+c.x)/2,(z+c.z)/2)){X[0]=x;X[1]=z;ok=1;break}}if(!ok)for(let k=.9;k>0;k-=.1){const x=c.x+(q.x-sin(h)*Z-c.x)*k,z=c.z+(q.z-cos(h)*Z-c.z)*k;if(!no(x,z)){X[0]=x;X[1]=z;break}}}
 c.haz(n,{ritmo:K.t/T,en:q});
 const g=c.ges,o=[0,0,0],S=x=>ss(0,1,x),a={q,n,t:0,w:0,/** segundos desde que la tiene; -1, aún no */ya:-1,T,g,
  /** el cuerpo: lo llama andar.js antes de cada paso */paso(dt){if(c.ges!==g){s.toma=null;return}if(eche)return;const u=a.t/T;a.t+=dt;if(u>=1)return;const v=min(1,a.t/T),k=v>=1?1:(S(v)-S(u))/(1-S(u)),b=atan2(q.x-X[0],q.z-X[1]);c.x+=(X[0]-c.x)*k;c.z+=(X[1]-c.z)*k;c.g=ang(c.g+ang(b-c.g)*k);c.sx=c.x;c.sz=c.z;c.sg=c.g;c.sw=0},
  /** ¿ya la tiene? */llega(dt,mano){if(a.ya>=0){a.ya+=dt;if(queda&&a.ya>=queda&&c.ges===g&&g.ritmo<.5)g.ritmo=1.1;return false}if(c.ges!==g)return false;if(eche){a.t+=dt;if(!(s.T.co?.ll||!s.T.co&&a.t>.3))return false}else{mano=mano('R');if(a.t<.2||hypot(mano.x-q.x,mano.y-q.y,mano.z-q.z)>YA&&a.t<T+.14)return false;/* y la levanta con ganas */c.ges.ritmo=queda?.04:max(c.ges.ritmo,vivo)}a.ya=0;return true},
  /** el último palmo, encima del movimiento: hombro y codo, sin mover el codo de su lado */brazo(L,c,dt){if(eche||c.ges!==g)return;a.w=cl(a.w+(a.ya>=queda?-dt/.34:a.t>T-.26?dt/.26:0));const w=S(a.w);if(w<.01)return;c.E.fk(L,c.ox,c.oy,c.oz,G,P);qrot(o,0,G,WR*4,PU[0],PU[1],PU[2]);const W=de(WR),m=alCuerpo(c,q.x,q.y,q.z),D=[0,1,2].map(i=>m[i]-W[i]-o[i]),l=hypot(...D),f=w*min(1,PALMO/max(l,1e-4));if(l<.004)return;estira(L,W.map((v,i)=>v+D[i]*f))}};
 PU||=(()=>{const C=c.E.C,v=[0,1,2].map(i=>C[WR*3+i]-C[LO*3+i]),l=hypot(...v);return v.map(x=>x/l*.075)})();s.toma=a;return a}
// ---- dos huesos y un punto: la muñeca derecha a M ----
const UP=J['upperarm01.R'],LO=J['lowerarm01.R'],WR=J['wrist.R'],G=new Float32Array(NJ*4),P=new Float32Array(NJ*3),r=[0,0,0,1],k4=[0,0,0,1];let PU=null;/* del centro del puño a la muñeca */
const de=j=>[P[j*3],P[j*3+1],P[j*3+2]],me=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],uni=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** gira en el mundo la articulación j lo que lleva a a b, y lo escribe en lo local */
const lleva=(L,j,a,b)=>{const q=qde(a,b);qmul(k4,0,q,0,G,j*4);qnor(k4,0);for(let i=0;i<4;i++)G[j*4+i]=k4[i];qinv(r,0,G,PA[j]*4);qmul(L,j*4,r,0,k4,0);qnor(L,j*4);return q};
const estira=(L,M)=>{const S=de(UP),E=de(LO),W=de(WR),l1=hypot(...me(E,S)),l2=hypot(...me(W,E));let d=me(M,S);const D=max(abs(l1-l2)+.02,min(hypot(...d),(l1+l2)*.99));d=uni(d);const e=me(E,S),p=uni(e.map((v,i)=>v-d[i]*pe(e,d))),x=(l1*l1-l2*l2+D*D)/(2*D),y=sqrt(max(0,l1*l1-x*x)),E1=S.map((v,i)=>v+d[i]*x+p[i]*y),W1=S.map((v,i)=>v+d[i]*D);
 const q=lleva(L,UP,uni(e),uni(me(E1,S))),f=[0,0,0],v=me(W,E);qrot(f,0,q,0,v[0],v[1],v[2]);/* el antebrazo ya venía girado con el brazo */qmul(k4,0,q,0,G,LO*4);for(let i=0;i<4;i++)G[LO*4+i]=k4[i];lleva(L,LO,uni(f),uni(me(W1,E1)))};
