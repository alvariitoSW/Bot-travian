// Lo que se toca, contesta; y lo que quema, se respeta. Lo usan los capítulos que se andan (dia.js, partida.js, cap-alba.js).
//   apoyo(p,{…}) dónde se pone para tocar algo con la mano · posa(s,q,g) la mano derecha en algo alto; se quita sola al andar. Encima de algo bajo va con toma(…{queda}) de coger.js
// Aquí va lo que es del cuerpo, sin dibujo; qué hay debajo del dedo lo dice palpa.js.
import {ss,cl} from './terreno.js';import {J,NJ,slerp,alcanza,qinv,qrot} from './cuerpo.js';import {ang} from './mov.js';import {alCuerpo} from './pose-dia.js';
const {hypot,sin,cos,atan2,abs,min,max}=Math;
/** el fuego encendido no se pisa: su sitio, igual de día que de noche (x, z, radio, alto) */
export const HOGAR=(x,z)=>[x,z,.52,.9];
/** …y quien se le arrima andando va con tiento: por cuánto se multiplica su paso (1, el suyo). ox,oz: hacia dónde va */
export const tiento=(s,x,z,ox,oz)=>{const X=x-s.x,Z=z-s.z,d=hypot(X,Z)||1,l=hypot(ox,oz);return l<.05?1:1-.40*ss(1.95,1.2,d)*ss(.35,.8,(X*ox+Z*oz)/(d*l))};
/** a qué altura va la mano en lo alto, y hasta qué distancia del cuerpo llega */
const PECHO=1.24,LEJOS=.60;
/** dónde se pone para tocarlo, y dónde va la mano: por delante, por un lado o por otro. {x,z,g,q:{x,y,z,que},alto}. da(x,y,z,dx,dy,dz,k) = lo primero que hay por ahí antes de k metros; no(x,z) = ahí no se puede poner */
export function apoyo(p,{s,alt,da,no}){const h=atan2(s.x-p.x,s.z-p.z);let b=null;
   for(const o of[0,.35,-.35,.7,-.7,1.05,-1.05]){const X=sin(h+o),Z=cos(h+o);let r=.3;while(r<3.4&&no(p.x+X*r,p.z+Z*r))r+=.06;if(r>=3.4)continue;const x=p.x+X*r,z=p.z+Z*r,y=alt(x,z),pe=abs(o)*.5+hypot(x-s.x,z-s.z)*.15;if(b&&b.pe<pe)continue;
    // con el brazo casi estirado, algo a la altura del pecho; y que lo haya también un palmo más abajo, que no sea una rama
    const m=atan2(-X,-Z),MX=-cos(m)*.17,MZ=sin(m)*.17,q=da(x+MX,y+PECHO,z+MZ,-X,0,-Z,LEJOS+.1);if(q&&q.d>.12&&q.d<LEJOS&&da(x+MX,y+PECHO-.22,z+MZ,-X,0,-Z,LEJOS+.25)){b={x,z,g:m,q,alto:true,pe};continue}
    if(b?.alto)continue;
    // o algo que le llega entre la rodilla y la cadera: la mano encima
    for(const f of[.52,.64,.76]){const q=da(x-X*f,y+1.15,z-Z*f,0,-1,0,.75);if(q&&q.y-y>.44&&q.y-y<.98){b={x,z,g:m,q,alto:false,pe:pe+.4};break}}}
   return b}
/** la palma derecha en algo que tiene delante, a la altura del pecho. Es la mano de quien se para contra una pared (gesto.js), pero una sola y puesta donde está la cosa. No sujeta: al andar, agacharse o hacer otra cosa, la mano se va sola */
export function posa(s,q,g){const c=s.c,a={q,t:0,w:0,fuera:false,/** ya la tiene puesta */ya:false,x:c.x,z:c.z,
  paso(dt,mueve){a.t+=dt;if(mueve||c.ges||s.agach||s.T?.act||hypot(c.x-a.x,c.z-a.z)>.25&&a.t>.6)a.fuera=true;if(a.fuera){if(s.encara===g)s.encara=null}else{s.encara=g;if(abs(ang(g-c.g))<.3){a.g??=a.t;const A=alCuerpo(c,q.x,q.y,q.z)[2]-.44,k=1-Math.exp(-dt*5);/* y se pone a su distancia */if(abs(A)>.02&&a.t-a.g<.8){const X=sin(g)*A*k,Z=cos(g)*A*k;if(!a.ob?.ocupa(c.x+X,c.z+Z)){c.x+=X;c.z+=Z;c.sx=c.x;c.sz=c.z}a.x=c.x;a.z=c.z}}}
   a.w=cl(a.w+(a.fuera?-dt/.24:a.g!=null?dt/.42:0));if(a.w>.8&&!a.fuera)a.ya=true;if(a.fuera&&a.w<=0||a.t>1.5&&a.g==null){if(s.encara===g)s.encara=null;s.posa=null}},
  brazo(L){const w=ss(0,1,a.w);if(w<.004)return;const C=c.E.C;/* la muñeca, un palmo por debajo de lo que toca y a dos dedos: los dedos hacia arriba, la palma contra ello. Lo pide desde la cadera, que es como lo cuenta alcanza() */c.E.fk(L,c.ox,c.oy,c.oz,G,P);const m=alCuerpo(c,q.x,q.y,q.z);qinv(K,0,L,0);qrot(O,0,K,0,m[0]-P[0],m[1]-.085-P[1],m[2]-.035-P[2]);
   alcanza(C,L,'R',{m:[-O[0],C[1]+O[1],C[2]+O[2]],codo:[.55,-.80,-.15],fd:[.12,.98,.12],pal:[0,-.10,1]}).forEach((k,i)=>slerp(L,(UP+i)*4,L,(UP+i)*4,k,0,w));
   c.apoya.R=max(c.apoya.R,.9*w);if(c.mano){c.mano.R.fija=max(c.mano.R.fija||0,w);c.mano.R.abre=max(c.mano.R.abre||0,.8*w)}}};
 return s.posa=a}
const K=[0,0,0,1],O=[0,0,0],UP=J['upperarm01.R'],G=new Float32Array(NJ*4),P=new Float32Array(NJ*3);
