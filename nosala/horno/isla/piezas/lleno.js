// Lo que llena la isla (v6, 30/12/2026): monumentos, ruinas, árboles, animales y sitios que se trepan. Listas aparte: no cambia nada de nosala-isla.js.
import * as I from './nosala-isla.js';import {SENTADO,CABEZA} from './coloso.js';import {fb} from './terreno.js';
const {hypot,sin,cos,atan2,PI,abs,min,max}=Math,c=I.crudo,dado=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
// ---------- monumentos: uno se sube, otro se baja y el tercero está tumbado. Cada uno devuelve a la isla una cosa: la voz, el agua y el fuego ----------
export const MONUMENTOS=[
 {k:'sentado',n:'El Sentado',...SENTADO,r:24,ve:260,da:'la voz',entra:'de lado, por la raja de la peña (324, −8), o por el cuello',alto:31},
 {k:'escalera',n:'La escalera que baja',x:545,z:-236,r:15,ve:90,da:'el agua',entra:'por la cueva que sopla (520, −246). Desde la boca no: faltan doce metros de escalones hasta que se llena',alto:28},
 {k:'toros',n:'Los dos toros',x:812,z:100,r:18,ve:300,da:'el fuego',mira:0,entra:'por la puerta del caído, que mira al cielo; el de pie, por la misma puerta, en el costado',alto:32,caido:{x:806,z:163}}];
/** ruinas sueltas. g = giro; alto en metros; trepa = se sube encima */
export const RUINAS=[
 {t:'puerta',x:187,z:65,g:-.55,alto:8.5,trepa:1,n:'la puerta del camino: una jamba entera, la otra a la mitad'},
 {t:'cabeza',x:CABEZA.x,z:CABEZA.z,g:CABEZA.mira,alto:7,trepa:1,n:'la cabeza caída: se entra por la nuca y se mira por el ojo que falta'},
 {t:'presa',x:262,z:160,g:.52,alto:4.2,largo:22,trepa:1,n:'la presa del cauce, rota en medio: la brecha se salta'},
 {t:'presa',x:362,z:221,g:.60,alto:3.6,largo:20,trepa:1,n:'la segunda presa'},{t:'presa',x:512,z:290,g:.14,alto:3.4,largo:22,trepa:1,n:'la tercera, medio enterrada'},
 {t:'brazo',x:284,z:46,g:.9,alto:2.6,trepa:1,n:'el antebrazo que le falta, caído en el llano'},
 {t:'atalaya',x:-18,z:236,g:1,alto:8,trepa:1,n:'la atalaya del acantilado: desde aquí se ve la cala'},{t:'atalaya',x:388,z:-112,g:2,alto:9,trepa:1,n:'la atalaya del oeste'},{t:'atalaya',x:588,z:-222,g:3.4,alto:9,trepa:1,n:'la que guarda la escalera'},{t:'atalaya',x:798,z:-84,g:5,alto:10,trepa:1,n:'la del norte: enseña los dos toros de frente'},{t:'atalaya',x:432,z:318,g:4,alto:7,trepa:1,n:'la de la orilla, con el pie en el agua'},
 {t:'puerta',x:640,z:-108,g:.5,alto:8,trepa:1,n:'una puerta sin muro, en mitad del campo'},{t:'puerta',x:862,z:8,g:1.04,alto:7,trepa:1,n:'la puerta de la playa'},
 {t:'tumbas',x:470,z:-172,num:11,r:20,n:'las tumbas de losa: todas miran a la ciudad'},{t:'tumbas',x:716,z:-52,num:7,r:15,n:'siete tumbas pequeñas'},{t:'tumbas',x:252,z:214,num:6,r:12,n:'tumbas junto al paso de las cabras'}];
/** la calzada: postes de dos en dos junto al camino. Muchos, caídos */
const calzada=(k,cada,s0=0,de=0,hasta=1e9)=>{const P=I.CAMINOS[k],o=[],az=dado(9001+s0);let r=cada*.5,m=0;for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l];while(r<l){const d=m+r;if(d>de&&d<hasta)for(const s of[-1,1]){const q=az(),x=a[0]+t[0]*r-t[1]*2.7*s,z=a[1]+t[1]*r+t[0]*2.7*s;if(q<.16)continue;o.push({x,z,g:atan2(t[1],t[0])*-1,cae:q<.52?(q-.16)/.36*2-1:0,alto:2.1+az()*.9,s:az()*9})}r+=cada}r-=l;m+=l}return o};
export const POSTES=[...calzada('vigia',13,1,14,205),...calzada('oeste',19,2,60,330),...calzada('norte',21,3,30,360)];
/** por donde rodó la cabeza: bloques sueltos, grandes arriba y pequeños abajo */
export const RASTRO=(()=>{const az=dado(4401),o=[];for(let i=0;i<38;i++){const t=az(),x=316+(222-316)*t+(az()-.5)*(10+22*t),z=2+(52-2)*t+(az()-.5)*(10+22*t);if(I.camino(x,z)<1.9||hypot(x-CABEZA.x,z-CABEZA.z)<11)continue;o.push({x,z,k:.35+az()*az()*1.5,g:az()*6})}return o})();
// ---------- árboles. Pocas clases, cada una dice algo: acacia = sombra y leña · higuera = piedra debajo · taray = agua debajo · seco = aquí hubo pozo ----------
const FIJOS=[['acacia',389,19,7.0],['acacia',396,11,5.6],['acacia',289,69,7.4],['acacia',321,43,6.6],['acacia',330,35,5.4],['acacia',306,27,5.2],['acacia',341,57,6.2],['acacia',268,34,5.6],['acacia',158,82,6.4],['acacia',193,48,7.2],['acacia',246,42,6.6],['acacia',281,-14,5.6],['higuera',188.8,68.2,3.4,7.6],['acacia',128,70,4.6]];
/** la higuera grande nace en el hombro izquierdo del Sentado y baja raíces por el brazo; una hija, en la rodilla rota. Baja a propósito: por encima se tiene que ver la ciudad */
export const HIGUERAS=[{local:[8.8,29.4,-4.4],h:4.6,raices:[[[8.9,30.2,-3.4],[10.2,29,-1.9],[10.9,26.4,-1.4],[11.2,23.4,-1.4],[11.9,20.9,-.4]],[[9.2,30.2,-4],[11.3,28.2,-3.6],[12.2,25,-3.2],[12.6,21.6,-2.4],[13.4,17.6,2],[13.8,13.2,5.6]],[[7.6,30.2,-3.2],[7.2,28.6,-1.2],[6.7,25.6,-.2],[5.9,22.4,.2],[5.4,18.6,.6],[5.8,14.2,1.2]]]},{local:[-13.4,12.4,4.6],h:2.7,raices:[[[-13.6,12.7,5.8],[-14.2,11.4,9.2],[-14.4,8.4,10.6],[-14.6,6,12]]]}];
const BOSQUES=[['acacia',470,-196,44,9],['acacia',560,-96,40,7],['acacia',716,-92,46,10],['acacia',842,-62,40,8],['acacia',600,-262,40,9],['acacia',386,-52,34,5],['acacia',300,118,40,8],['acacia',258,92,24,4],['acacia',420,250,44,8],['acacia',236,196,26,4],['acacia',846,64,30,5],['acacia',760,210,34,6],['acacia',700,250,36,5],['acacia',330,232,26,4],['acacia',-8,176,26,4],['seco',654,20,46,3],['seco',500,120,60,3]];
const libre=(x,z,m)=>{const y=c(x,z);if(y<2.6||I.cuesta(x,z,2)>.55||I.camino(x,z)<m||I.cauce(x,z)<4)return false;for(const v of I.VACIOS)if(hypot(x-v.x,z-v.z)<v.r+4)return false;for(const s of I.SITIOS)if(s.k!=='prado'&&hypot(x-s.x,z-s.z)<s.r+5)return false;const C=I.CIUDAD;if(x>C.x0-6&&x<C.x1+40&&z>C.z0-6&&z<C.z1+6)return false;for(const q of MONUMENTOS){if(hypot(x-q.x,z-q.z)<q.r+5)return false;if(q.caido&&hypot(x-q.caido.x,z-q.caido.z)<q.r+4)return false}for(const q of RUINAS)if(hypot(x-q.x,z-q.z)<(q.r||7)+2)return false;return true};
/** ¿tapa este árbol lo que tiene que verse? del árbol a la peña, y de la peña a la ciudad */
const estorba=(x,z,h)=>{const y=c(x,z)+h;for(const[a,b,d,e]of VISTAS){const ux=d[0]-a[0],uz=d[1]-a[1],l=ux*ux+uz*uz,t=((x-a[0])*ux+(z-a[1])*uz)/l;if(t<.02||t>.98)continue;if(abs((x-a[0])*uz-(z-a[1])*ux)/Math.sqrt(l)<e&&y>b+(d[2]-b)*t-1)return true}return false};
const V=I.S.arbol,VISTAS=[[[V.x,V.z],c(V.x,V.z)+11,[330,-30,49],20],[[I.S.pozo.x,I.S.pozo.z],c(I.S.pozo.x,I.S.pozo.z)+1.7,[338,-26,36],19]];
export const ARBOLES=(()=>{const az=dado(77123),o=FIJOS.map(([t,x,z,h,sobre])=>({t,x,z,h,sobre:sobre||0}));for(const[t,x,z,r,n]of BOSQUES){let k=0;for(let i=0;i<n*40&&k<n;i++){const a=az()*2*PI,d=r*Math.sqrt(az()),X=x+cos(a)*d,Z=z+sin(a)*d,h=(t==='seco'?4.2:4.6)+az()*3.4;const m=(t==='seco'&&abs(X-I.CIUDAD.avenida)>0)?1:2.6;if(!(t==='seco'?c(X,Z)>3&&I.muro(X,Z)>3&&I.camino(X,Z)>3&&(I.donde(X,Z)?.m!=='calle')&&(I.donde(X,Z)?.m!=='avenida'):libre(X,Z,m))||estorba(X,Z,h)||o.some(q=>hypot(q.x-X,q.z-Z)<6.5))continue;o.push({t,x:X,z:Z,h,sobre:0});k++}}
 for(let i=0;i<I.RIO.length-1;i++){const[a,b]=I.RIO[i],[e,f]=I.RIO[i+1],l=hypot(e-a,f-b);if(a<190)continue;for(let d=4;d<l;d+=9+az()*13){const s=az()<.5?-1:1,w=5+az()*3.5,X=a+(e-a)*d/l-(f-b)/l*w*s,Z=b+(f-b)*d/l+(e-a)/l*w*s;if(c(X,Z)<.9||I.camino(X,Z)<2||I.donde(X,Z)||RUINAS.some(q=>hypot(q.x-X,q.z-Z)<9))continue;o.push({t:'taray',x:X,z:Z,h:1.9+az()*1.7,sobre:0})}}return o})();
// ---------- animales que se ven andar. bicho = nombre en nosala/ANIMALES.md. Se despiertan a menos de r metros; nunca más de cuatro a la vez ----------
export const MANADAS=[
 {bicho:'ibice',num:2,x:352,z:-6,vive:'las rodillas y el regazo del Sentado',r:120,hora:'día',hace:'comen en la piedra; si te acercas, suben: por donde suben ellas se sube'},
 {bicho:'gacela',num:4,x:262,z:78,vive:'el llano al este del camino',r:130,hora:'mañana y tarde',hace:'pastan; una siempre mira. Si las cuatro levantan la cabeza a la vez, no es por ti'},
 {bicho:'cuervo',num:3,x:CABEZA.x,z:CABEZA.z,vive:'la cabeza caída',r:90,hora:'todo el día',hace:'se posan en la frente; se van una hora antes de que él pase'},
 {bicho:'ibice',num:3,x:-22,z:214,vive:'el acantilado de la cala',r:110,hora:'día',hace:'bajan a lamer la sal'},
 {bicho:'gacela',num:5,x:676,z:-72,vive:'la linde del prado',r:140,hora:'día',hace:'huyen contra el viento'},
 {bicho:'cuervo',num:4,x:812,z:100,vive:'los cuernos del toro',r:140,hora:'tarde',hace:'vuelven a dormir: desde lejos dicen dónde hay altura'},
 {bicho:'lobo',num:1,x:560,z:-200,vive:'la boca de la escalera',r:80,hora:'noche',hace:'da vueltas al borde del pozo: huele el agua y no puede bajar; no ataca si llevas fuego'},
 {bicho:'gacela',num:3,x:604,z:128,vive:'la avenida de la ciudad',r:120,hora:'alba',hace:'duermen entre las casas: cuando llega gente, se van para siempre'}];
/** todo lo que se trepa, de menos a más. Regla: a menos de 150 m de cualquier sitio hay algo a lo que subirse */
export const TREPA=[...RUINAS.filter(r=>r.trepa).map(r=>({x:r.x,z:r.z,alto:r.alto,n:r.n})),...MONUMENTOS.map(m=>({x:m.x,z:m.z,alto:m.alto,n:m.n})),{x:330,z:-32,alto:31,n:'la peña'},{x:I.S.arbol.x,z:I.S.arbol.z,alto:12,n:'el árbol'},{x:I.TORRE.x,z:I.TORRE.z,alto:12,n:'la torre'}];
