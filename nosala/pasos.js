// Los pasos: qué suelo hay donde pisa, y a qué suena. Un solo sitio para toda la isla: lo usan el día, la noche, el paseo y el barco.
//   const pi=pasos(so,M);  en cada apoyo del pie: pi(x,z,{v,agach,tumba,izq,h,t,oye}) — h: cuánta agua hay ahí (m); t: segundos del mar; oye: 0…1, cuánto importa que se oigan
// Son fondo: por debajo del mar y del viento, y si el suelo y la marcha no cambian se van apagando solos. Suben cuando hacer ruido importa (oye): ahí el sonido es parte del juego.
// Las pisadas son grabaciones (horno/sonido/pasos.py); aquí se elige, se les da más o menos fuerza y se mezclan en la raya entre dos suelos.
import {alt,cl,ss,lp} from './terreno.js';import {MARCHA} from './andar.js';import * as I from './isla.js';import * as C from './cala.js';
const {hypot,min,max,random,abs}=Math;
const cuesta=(x,z)=>hypot(alt(x+.3,z)-alt(x-.3,z),alt(x,z+.3)-alt(x,z-.3))/.6;
/** el suelo en un punto: [suelo, otro suelo o null, cuánto del otro (0…1), cuánta hierba roza (0…1)] */
export function suelo(cala,x,z,{h=-1,t=0,mojado=0}={}){
 if(h>.04)return['agua',null,0,0];const L=cala?C:I,y=alt(x,z),m=L.mata(x,z),c=L.camino(x,z),ro=cuesta(x,z),ra=hypot(x-L.ARB?.[0],z-L.ARB?.[1]),al=ss(.42,.85,m);
 if(cala&&m<-1.5||ro>.85)return['roca',null,0,0];
 if(cala&&y<6&&m<0){// la playa: mojada donde acaba de estar el mar, y tierra al empezar la rampa
  const o=C.orilla(x,z,t),w=ss(3.6,1.2,o),ti=c<1.3?ss(1.5,2.4,y):0;return w>.05?['arena','arena-mojada',w,0]:ti>.05?['arena','tierra',ti,0]:['arena',null,0,0]}
 if(ra<7.5)return['tierra','hojarasca',ss(7.5,4.5,ra)*.75,0]; // debajo del árbol
 if(mojado>.4&&(c<1||m<-.2))return['barro','agua',.35,0]; // el camino, con lluvia, chapotea
 if(c<.75)return['tierra','camino',.45,0];if(m<-.2)return['camino','roca',ss(.45,.8,ro),0];
 const g=ss(.75,1.7,c);if(g<1)return['tierra',m>.35?'campo':'cesped',g,al*g];return m>.35?['cesped','campo',ss(.2,.6,m),al]:['cesped',null,0,al]}
/** cuánto suena cada paso, de 0 (tumbado) a 1 (esprintando). Lo mismo que oye quien te busca */
export const fuerza=(v,agach,tumba)=>tumba?.10:agach?.18:v<2?lp(.30,.42,ss(.6,1.6,v)):lp(.60,1,ss(MARCHA.corre*.8,MARCHA.esprinta*.95,v));
/** el resuello de quien corre: se le oye antes de quedarse sin aire, y cada vez más seguido. re(dt,s): s.falto = lo que le falta (0…1) */
export function resuello(so){let t=.6,a=0;return(dt,s)=>{const f=s.falto||0,co=s.v>MARCHA.corro;/* acabada la carrera se sigue oyendo un poco, y se apaga */a+=((co?max(.12,f):f>.45?f*.7:0)-a)*(1-Math.exp(-dt*(co?1.2:.7)));if(!so||a<.10)return;if((t-=dt)<0){t=lp(.92,.50,min(1,a*1.3))*(.94+.12*random());so.pon('jadeo',{vol:lp(.10,.62,min(1,a*1.15)),tono:lp(1.02,1.14,a)})}}}
export function pasos(so,M){const cala=M.lugar==='cala';let hab=0,ant='',t0=0,ap=0;const pasto=M.prado?.pasto;return(x,z,{v=1.4,agach=false,tumba=false,izq=false,h=-1,t=0,mojado=0,suelo:fijo=null,oye=0}={})=>{if(!so)return;const[a,b,k,al0]=fijo?[fijo,null,0,0]:suelo(cala,x,z,{h,t,mojado}),al=fijo||!pasto?al0:max(al0,pasto(x,z)),f=fuerza(v,agach,tumba),co=v>MARCHA.corro&&!agach,y=alt(x,z);
 // lo que no cambia deja de oírse: quince pasos iguales y quedan a la mitad. Al pararse, cambiar de suelo o de marcha, vuelven
 {const k_=a+(agach?'a':co?'c':'p')+(v>MARCHA.esprinto?'e':''),T=so.ctx?.currentTime??0;hab=k_!==ant||T-t0>2.2?hab*.35:min(1,hab+1/15);ant=k_;t0=T;ap+=(oye-ap)*.4}
 const pres=lp(.62*(1-.6*hab),1.5,ap);
 // el izquierdo y el derecho no pesan igual, y ningún paso es igual al de antes
 const q=.82+.36*random(),tono=(izq?.985:1.015)*(co?1.03:agach?.95:1),da=(s,g)=>{if(g<.12)return;const c=co&&so.hay('p_'+s+'-corre')?'-corre':'';so.pon('p_'+s+c,{x,y:y+.1,z,vol:f*q*pres*Math.sqrt(g),tono,tapado:(agach||tumba?.34:co?.06:.14)*(1-.5*ap),blando:1-ap})};
 if(h>.28&&!fijo)so.pon('vadea',{x,y,z,vol:(.30+.30*f)*(.6+.4*pres)});da(a,b?1-k:1);if(b)da(b,k);
 // las briznas rozan aunque vaya despacio: es lo que se oye al andar agachado
 if(al>.1)so.pon('p_alta',{x,y:y+.4,z,vol:al*(tumba?.30:agach?.42:.55+.5*f)*q*(.45+.55*pres),tono:co?1.12:1});return a}}
