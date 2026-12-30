// Lo que el actor no llevaba encima: el peso del escudo, la espada baja, la mirada y el aliento. Retoca los giros locales.
import {J,NJ,qmul,qnor,qeje,slerp} from './cuerpo.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** postura media de los brazos al andar: hacia ella tira el peso de lo que lleva */
export function porte(B,tipo='a',v0=1,v1=1.6){const L=new Float32Array(NJ*4),o={},ref=new Float32Array(NJ*4);let n=0;for(let f=0;f<B.n;f+=5){if(B.clips[B.clip[f]][1]!==tipo)continue;B.av(f,0,o);if(o.vz<v0||o.vz>v1)continue;B.lee(f,0,L);for(let j=0;j<NJ;j++){const i=j*4,s=ref[i]*L[i]+ref[i+1]*L[i+1]+ref[i+2]*L[i+2]+ref[i+3]*L[i+3]<0?-1:1;for(let c=0;c<4;c++)ref[i+c]+=L[i+c]*s}n++}for(let j=0;j<NJ;j++)qnor(ref,j*4);return ref}
const nor=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function gestos(B){const ref=porte(B),calma=porte(B,'q',-1,.05),t=[0,0,0,1];const HOJA=nor([.363,.421,.460]),ANTE=nor([-.145,-.109,.190]),baja=nor(cruz(HOJA,ANTE)),codo=nor(cruz([-.166,-.205,.026],[-.144,-.109,.190])),codoI=nor(cruz([.157,-.185,.028],[.125,-.129,.188]));
 const g={po:1,su:0,corre:0,para:0,ladeo:0,cuesta:0,agua:0,solo:0,oj:0,ojT:3,ojN:0,mira:0,cabeceo:0,fatiga:0,al:0,
  /** mirada = hacia dónde mira la cámara (rumbo del mundo), o null */
  haz(L,s,dt,{mirada=null,alto=0,cuesta=0,agua=0,porte=1,suelto=0,tapado=0}={}){const v=Math.hypot(s.vx,s.vz),k=1-Math.exp(-dt*5);g.corre+=(cl((v-1.7)/1.2)-g.corre)*k;const r=g.corre;
   // el escudo pesa: ese brazo se balancea la mitad y al correr no sube a la cara
   const P=(j,w)=>slerp(L,j*4,L,j*4,ref,j*4,w*g.po);g.po+=(porte-g.po)*(1-Math.exp(-dt*7));P(J['clavicle.L'],.35);P(J['upperarm01.L'],lp(.42,.52,r));P(J['lowerarm01.L'],lp(.35,.50,r));P(J['upperarm01.R'],.10);P(J['lowerarm01.R'],.10);P(J['wrist.R'],.6);
   // parado, los brazos cuelgan con lo que llevan: nada de gestos de actor
   g.su+=(suelto-g.su)*(1-Math.exp(-dt*7));g.para+=(cl(1-v/.35)-g.para)*(1-Math.exp(-dt*4));if(g.para>.01)for(const[n,w]of[['clavicle.R',.6],['upperarm01.R',.85],['lowerarm01.R',.85],['upperarm01.L',.7],['lowerarm01.L',.7],['head',.5],['neck01',.4]]){const j=J[n];slerp(L,j*4,L,j*4,calma,j*4,w*g.para*(1-g.su))}
   const pon=(j,x,y,z,a,antes)=>{const q=qeje(x,y,z,a);if(antes)qmul(L,j*4,q,0,L,j*4);else qmul(L,j*4,L,j*4,q,0);qnor(L,j*4)};
   // el brazo de la espada, algo separado; la hoja, hacia abajo y hacia delante
   {const w=g.po;if(w>.01){pon(J['upperarm01.R'],0,0,1,-lp(.10,.16,r)*w,true);pon(J['upperarm01.L'],0,0,1,lp(.05,.10,r)*w,true);pon(J['wrist.R'],...baja,lp(.80,.75,r)*w);pon(J['lowerarm01.R'],...codo,-lp(.24,.05,r)*w,true)}}
   // cuesta arriba se echa adelante y cuesta abajo se frena; con el agua a la cintura, los brazos van en alto
   g.cuesta+=(cl(cuesta,-.5,.5)*cl(v/1.2)-g.cuesta)*(1-Math.exp(-dt*3));g.agua+=(cl((agua-.55)/.4)-g.agua)*(1-Math.exp(-dt*3));{g.ladeo+=(cl(Math.atan(v*s.om/9.8)*.55,-.24,.24)*cl((v-1.6)/1)-g.ladeo)*(1-Math.exp(-dt*6));pon(1,0,0,1,-g.ladeo*.5,true);pon(2,0,0,1,-g.ladeo*.5,true);pon(6,0,0,1,g.ladeo*.5,true);const c=g.cuesta*(g.cuesta>0?.55:.30)+g.agua*.07*cl(v/.5);pon(1,1,0,0,c*.55,true);pon(2,1,0,0,c*.45,true);pon(4,1,0,0,-c*.5,true);pon(6,1,0,0,-c*.3,true);const w=g.agua;if(w>.01){pon(J['upperarm01.R'],0,0,1,-.34*w,true);pon(J['upperarm01.L'],0,0,1,.26*w,true);pon(J['lowerarm01.R'],...codo,.75*w,true);pon(J['lowerarm01.L'],...codoI,.35*w,true);pon(J['wrist.R'],...baja,-.55*w)}}
   // parado y sin que nadie mueva la cámara, vigila por su cuenta
   if(v<.3&&(mirada===null||Math.abs(ang(mirada-(g.mAnt??mirada)))<.002))g.solo+=dt;else g.solo=0;g.mAnt=mirada;if(g.solo>2.5){g.ojT-=dt;if(g.ojT<0){g.ojN++;const a=Math.sin(g.ojN*12.9898)*43758.5453,q=a-Math.floor(a);g.oj=g.ojN%2?(q<.5?-1:1)*(.45+.5*q):0;g.ojT=g.ojN%2?1.3+2*q:2+3.5*q}}else{g.oj=0;g.ojT=.8}
   // mira hacia donde apunta la cámara: primero los ojos y el cuello, luego un poco el pecho
   let m=0,c=0;if(mirada!==null){const d=ang(mirada-s.g),lim=lp(1.05,.45,cl(v/1.2));m=Math.abs(d)>2.5?0:cl(d,-lim,lim);c=cl(alto,-.35,.35)*.6}m=cl(m+g.oj,-1.15,1.15);const km=1-Math.exp(-dt*(v>.3?3.2:g.solo>2.5?3.4:2.4));g.mira+=(m-g.mira)*km;g.cabeceo+=(c-g.cabeceo)*km;
   pon(3,0,1,0,g.mira*.14,true);pon(4,0,1,0,g.mira*.26,true);pon(5,0,1,0,g.mira*.26,true);pon(6,0,1,0,g.mira*.24,true);pon(6,1,0,0,g.cabeceo,true);
   // el aliento: corre y luego jadea
   g.fatiga=cl(g.fatiga+dt*(r>.6?.11:-.075));const f=g.fatiga;g.al+=dt*lp(.27,.85,f)*2*Math.PI;const a=Math.sin(g.al)+.25*Math.sin(g.al*2),am=lp(.010,.034,f)*(1-.6*r);pon(2,1,0,0,-a*am,true);pon(3,1,0,0,-a*am*.6+f*(1-r)*.05,true);pon(5,1,0,0,a*am*.9,true);pon(J['clavicle.L'],0,0,1,a*am*.8,true);pon(J['clavicle.R'],0,0,1,-a*am*.8,true)}};return g}
