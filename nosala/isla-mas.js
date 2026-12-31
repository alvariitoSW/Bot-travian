// Lo que el juego le añade al plano. isla-nosala.js es el plano v5 tal cual (mundo/isla-nosala/v5): cuando salga otro, se copia encima y esto no se toca.
// Añadidos: la subida provisional a la peña, la puerta de la torre, las colinas de lejos y los bultos en gris (con qué se choca). El arte de verdad los sustituye uno a uno.
import {cl,ss,lp,fb} from './terreno.js';import * as L from './isla.js';import * as C from './cala.js';import * as N from './isla-nosala.js';
export * from './isla-nosala.js';const {hypot,sin,cos,atan2,max,min,abs,PI}=Math,{S,SITIOS,CALA,CAJA,TORRE,CASAS,TAPIADA,CIUDAD:CI_}=N;
/** el trazado del plano va a regla; al andarlo, el camino serpentea: hasta unos tres metros a los lados, nada junto a los sitios ni en la ciudad. Da cuánto se aparta: el punto (x, z) de la isla mira al (x+a, z+b) del plano */
export const onda=(x,z)=>{if(N.donde(x,z))return[0,0];let k=ss(152,128,z);for(const s of[S.pozo,S.cruce,S.vigia,S.majada,S.corro,/* la puerta en ruinas: se pasa por medio */{x:187,z:65},/* y la cabeza caída deja sitio */{x:213,z:56}])if(s)k=min(k,ss(5,17,hypot(x-s.x,z-s.z)));k=min(k,ss(33,44,hypot(x-PENA[0],z-PENA[1])),ss(6,24,max(CI_.x0-x,x-CI_.x1,CI_.z0-z,z-CI_.z1)));if(k<=0)return[0,0];return[((fb(x*.019+7,z*.019+2,2)-.375)*15+(fb(x*.075,z*.075+5,2)-.375)*2.6)*k,((fb(x*.019+31,z*.019+12,2)-.375)*15+(fb(x*.075+9,z*.075,2)-.375)*2.6)*k]};
export const camino=(x,z)=>{const[a,b]=onda(x,z);return N.camino(x+a,z+b)};
export const pasto=(x,z)=>{const[a,b]=onda(x,z);return N.pasto(x+a,z+b)};
/** un punto junto al camino del plano, llevado a donde de verdad pasa el camino */
export const junto=(x,z)=>{let u=x,v=z;for(let i=0;i<3;i++){const[a,b]=onda(u,v);u=x-a;v=z-b}return[u,v]};
export const PENA=[330,-32],BORDE=[335,-34]; // lo alto de la peña, y el llano desde donde se descubre la ciudad
/** la subida: una cornisa que da la vuelta a la roca. Cuando se trepe de verdad (repisas), se quita */
export const TREPA=(()=>{const o=[[300,-6]],a0=atan2(26,-30),n=34;for(let i=0;i<=n;i++){const t=i/n,a=a0+4.15*t,r=lp(23,11,t);o.push([PENA[0]+cos(a)*r*1.12,PENA[1]+sin(a)*r])}const e=o.at(-1);for(const k of[.75,.5,.2])o.push([lp(PENA[0],e[0],k),lp(PENA[1],e[1],k)]);return o})();
const TL=(()=>{const o=[0];for(let i=1;i<TREPA.length;i++)o.push(o[i-1]+hypot(TREPA[i][0]-TREPA[i-1][0],TREPA[i][1]-TREPA[i-1][1]));return o})();let tY=null;
const cerca=(x,z)=>{let m=1e9,l=0;for(let i=1;i<TREPA.length;i++){const[a,b]=TREPA[i-1],[e,f]=TREPA[i],u=e-a,v=f-b,k=cl(((x-a)*u+(z-b)*v)/(u*u+v*v)),q=hypot(x-a-u*k,z-b-v*k);if(q<m){m=q;l=lp(TL[i-1],TL[i],k)}}return[m,l]};
/** metros a la cornisa; 99 lejos de la peña */
export const trepa=(x,z)=>hypot(x-PENA[0],z-PENA[1])>42?99:cerca(x,z)[0];
/** la altura del juego: la del plano, con la cornisa */
/** tierra amontonada contra la nuca de la cabeza caída: ahí la ladera cae 24° y, sin esto, la nuca quedaba en el aire */
export const ribazo=(x,z)=>{const a=(x-218.5)/(x>218.5?8.5:5),b=(z-58)/6.5,q=a*a+b*b;return q>9?0:4.8*Math.exp(-q)};
export const crudo=(x,z)=>{const h=N.crudo(x,z)+ribazo(x,z);if(hypot(x-PENA[0],z-PENA[1])>42)return h;const[m,l]=cerca(x,z);if(m>3.8)return h;tY??=[N.crudo(...TREPA[0]),N.crudo(...PENA)];return lp(h,lp(tY[0],tY[1],l/TL.at(-1)),ss(3.8,2.2,m)*ss(0,6,l))};
export const enPena=(x,z)=>hypot(x-PENA[0],z-PENA[1])<4.8;
/** las puertas de cada casa: [u de, u a, v de, v a]. La cuarta va en el tabique del zaguán, de 9,2 a 10,8: el plano la pone en 2,4–4, donde no hay tabique */
export const PUERTAS=[[2.6,4.4,15,17],[7.6,9,5,7],[15,16.4,5,7],[5,7,9.2,10.8]];
const puerta=(x,z)=>{const d=N.donde(x,z);return!!d&&d.m==='casa'&&!(d.i===TAPIADA.i&&d.j===TAPIADA.j)&&PUERTAS.some(([a,b,c,e])=>d.u>a&&d.u<b&&d.v>c&&d.v<e)};
/** lo que asoma de la ciudad, con una puerta en la torre (el plano la deja cerrada) y la del zaguán */
export const ruina=(x,z,si)=>abs(x-TORRE.x)<1.35&&z<TORRE.z-TORRE.r+1.7&&z>TORRE.z-TORRE.r-.7||puerta(x,z)?0:N.ruina(x,z,si);
/** adónde se va andando para llegar a cada sitio (el pozo y la peña no se pisan por el centro) */
export const pie=k=>k==='vigia'?PENA:k==='pozo'?[S.pozo.x+2.6,S.pozo.z+2.4]:k==='torre'?[TORRE.x,TORRE.z]:[S[k].x,S[k].z];
/** las colinas de lejos: las que no caen encima de la isla grande ni le tapan el mar a la cala */
export const OTRAS=[...L.CE_.filter(c=>!(c.a===-70&&c.b===330)).map(c=>[c.a,c.b,c.w,c.f,c.H]),...C.CE_.map(c=>[c.a+CALA[0],c.b+CALA[1],c.w,c.f,c.H])].filter(([a,b,w,f])=>{for(let k=0;k<24;k++)if(N.largo(a+cos(k*PI/12)*w,b+sin(k*PI/12)*f)>-100)return false;return true});
/** los bultos en gris: cajas [x,z,giro,ancho,fondo,alto,y|null], rocas [x,y,z,radio], bocas de cueva [x,y,z,giro,ancho,alto] y círculos con los que se choca [x,z,radio] */
export const cosas=alt=>{let k=20261230;const az=(a,b)=>{k=(k*16807)%2147483647;return a+(b-a)*k/2147483647},CJ=[],RO=[],CI=[],BO=[],caja=(x,z,g,a,f,h,y=null)=>CJ.push([x,z,g,a,f,h,y]),corro=(x,z,r,n,h,a=.9,hueco=()=>false)=>{for(let i=0;i<n;i++){const g=i/n*2*PI;if(hueco(g))continue;const X=x+cos(g)*r,Z=z+sin(g)*r;caja(X,Z,-g+PI/2,a,.5,h*az(.8,1.15));CI.push([X,Z,.5])}};
 corro(S.pozo.x,S.pozo.z,1.5,9,.75);corro(S.corro.x,S.corro.z,2.6,9,.55,.8,g=>g>1.1&&g<2);
 // el redil, con dos bocas: por donde se llega y por donde se sigue
 const bo=[[316,214],[340,264]].map(([a,b])=>atan2(b-S.majada.z,a-S.majada.x)),lej=(a,b)=>abs(atan2(sin(a-b),cos(a-b)));corro(S.majada.x,S.majada.z,12.5,86,1.05,1,g=>bo.some(b=>lej(g,b)<.15));
 for(let i=0;i<7;i++){const x=S.remos.x-6+i*2,z=S.remos.z+2+sin(i*1.3);caja(x,z,0,.12,.12,3.6);CI.push([x,z,.15])}caja(S.remos.x+7.5,S.remos.z+3,.4,3.4,.14,.14);
 for(let i=0;i<26;i++)caja(S.pozo.x+4+i*.95,S.pozo.z-3-i*.5,.3,.5,.4,.32); // la fila de piedras del pozo
 // las ocho sentadas, a tamaño de persona. Hacia delante es hacia donde miran: mira = 0 al norte (+x), π/2 al este (+z)
 N.ESTATUAS.forEach((e,i)=>{const g=PI/2-e.mira,fx=cos(e.mira),fz=sin(e.mira),y=alt(e.x,e.z)-(i===2?.8:0),p=(d,a,f,h,b)=>caja(e.x+fx*d,e.z+fz*d,g,a,f,h,y+b);if(i===6){p(0,.62,1.5,.42,-.05);p(.92,.3,.3,.3,0)}else{p(0,.78,.95,.44,-.1);p(.42,.62,.26,.5,-.05);p(-.16,.56,.34,.66,.34);if(i===3)p(.95,.27,.27,.27,0);else p(-.12,.26,.26,.28,1)}CI.push([e.x,e.z,.62])});
 // las seis bocas de cueva: hueco oscuro mirando cuesta abajo, entre rocas
 for(const c of N.CUEVAS){let m=1e9,g=0;for(let q=0;q<24;q++){const y=alt(c.x+cos(q*PI/12)*5,c.z+sin(q*PI/12)*5);if(y<m){m=y;g=q*PI/12}}const w=c.k==='grieta'?.5:c.k==='cisterna'||c.k==='panal'?.8:1.5,h=c.k==='grieta'?2.2:1.5,y=max(-.4,alt(c.x,c.z)),nx=-sin(g),nz=cos(g);BO.push([c.x+cos(g)*.5,y,c.z+sin(g)*.5,PI/2-g,w,h]);for(const[u,q,r]of[[-1,.35,.95],[1,.4,1.05],[0,1.35,1.1]])RO.push([c.x+nx*u*(w*.5+.85)-cos(g)*.5,y+h*q,c.z+nz*u*(w*.5+.85)-sin(g)*.5,r]);if(c.k!=='inundada')CI.push([c.x-cos(g)*.6,c.z-sin(g)*.6,1.2])}
 // lo pequeño que se encuentra al lado del camino: un bulto y, si no está en el agua, un palo para verlo
 for(const h of N.HALLAZGOS){const g=az(0,3);caja(h.x,h.z,g,az(.35,.8),az(.25,.5),az(.16,.4));if(alt(h.x,h.z)>.3)caja(h.x+.5,h.z+.2,g,.06,.06,1.15)}
 const cae=(x,z,R,q=.25)=>{RO.push([x,alt(x,z)-R*q,z,R]);if(R>.55)CI.push([x,z,R*.95])};
 for(const[x,y,z,R]of C.CALA.rocas(()=>az(0,1),C.isla)){RO.push([x+CALA[0],y,z+CALA[1],R]);if(R>.55)CI.push([x+CALA[0],z+CALA[1],R*.95])}
 for(const[x,z]of[...L.HITOS,[S.cruce.x-3,S.cruce.z+2],[S.cruce.x+3.4,S.cruce.z-2]]){let y=alt(x,z);for(const R of[.6,.44,.3,.18]){RO.push([x,y+R*.4,z,R]);y+=R*1.05}CI.push([x,z,.62])}
 const pend=(x,z)=>hypot(alt(x+1,z)-alt(x-1,z),alt(x,z+1)-alt(x,z-1))/2;
 for(let i=0,n=0;i<20000&&n<210;i++){const x=az(CAJA.x0,CAJA.x1),z=az(CAJA.z0,CAJA.z1),y=alt(x,z);if(y<3||camino(x,z)<3||pend(x,z)>.6||SITIOS.some(s=>hypot(s.x-x,s.z-z)<s.r+3)||N.VACIOS.some(s=>hypot(s.x-x,s.z-z)<s.r)||N.donde(x,z)||trepa(x,z)<5||N.HALLAZGOS.some(h=>hypot(h.x-x,h.z-z)<3)||RO.some(q=>hypot(q[0]-x,q[2]-z)<13))continue;const R=az(.6,1.7)*(x>130&&N.cauce(x,z)<5?1.25:1);cae(x,z,R);const a=az(0,2*PI);cae(x+cos(a)*R*1.5,z+sin(a)*R*1.5,R*.45);n++}
 // las palmeras: un palo y cinco hojas
 {let sp=9973;const ap=(a,b)=>a+(b-a)*((sp=sp*16807%2147483647)/2147483647);for(let i=0;i<17;i++){const s=S.palmar,a=ap(0,2*PI),r=i?ap(4,20):0,x=i<16?s.x+cos(a)*r:226,z=i<16?s.z+sin(a)*r:40,h=ap(5,8.5),y=alt(x,z);if(y<1.6)continue;caja(x,z,a,.34,.34,h,y);for(let q=0;q<5;q++){const g=a+q*1.257;caja(x+cos(g)*1.15,z-sin(g)*1.15,g,2.5,.55,.07,y+h-.25+.12*(q%2))}CI.push([x,z,.3])}}
 return{cajas:CJ,rocas:RO,circulos:CI,bocas:BO}};
/** ¿es muro? Para las casas ya levantadas: entero, menos las puertas. Devuelve metros de alto */
export const pared=(x,z,alto=3.1)=>{const d=N.donde(x,z);if(!d||d.m!=='casa'||N.muro(x,z)>=.5)return 0;return puerta(x,z)?0:alto};
/** lo que no son casas: la torre, la cerca de la parte alta, el muelle y los pozos tapados, en cajas */
export const enPie=alt=>{const o=[],a=N.ALTO,t=TORRE,m=N.MUELLE,pon=(x,z,g,l,f)=>{const h=ruina(x,z,true);if(h>.15)o.push([x,z,g,l,f,h,alt(x,z)])};for(let x=t.x-t.r+.25;x<t.x+t.r;x+=.5)for(let z=t.z-t.r+.25;z<t.z+t.r;z+=.5){const h=ruina(x,z,true);if(h>1)o.push([x,z,0,.52,.52,h,alt(t.x,t.z)])}
 for(let x=a.x0+.75;x<a.x1;x+=1.5)for(const z of[a.z0+.7,a.z1-.7])pon(x,z,0,1.52,1.3);for(let z=a.z0+2;z<a.z1-1;z+=1.5)for(const x of[a.x0+.7,a.x1-.7])pon(x,z,0,1.3,1.52);for(let z=m.z0+1;z<m.z1;z+=2)pon(m.x,z,0,1.9,2.02);for(const[x,z]of N.POZOS)o.push([x,z,0,2,2,.5,alt(x,z)]);return o};
/** los troncos del árbol de la isla (x, z, radio), para las pruebas sin pantalla: salen de arbol.js con la semilla de isla-gris.js */
export const TRONCOS=[[15,-70,2.77],[16.41,-71.78,1.19],[16.4,-71.61,1.08],[16.39,-71.43,0.97],[17.84,-69.77,1.47],[17.52,-69.7,1.34],[17.19,-69.63,1.21],[17.38,-68.32,1.06],[17.05,-68.43,0.97],[16.72,-68.55,0.87],[16.16,-66.92,1.3],[15.91,-67.3,1.18],[15.66,-67.7,1.07],[13.78,-66.98,1.07],[13.85,-67.42,0.97],[13.93,-67.87,0.88],[13.34,-67.94,1.3],[13.42,-68.2,1.19],[13.51,-68.46,1.07],[12.48,-69.53,1.35],[12.69,-69.67,1.23],[12.9,-69.81,1.11],[13.09,-71.19,1.25],[13.26,-71.2,1.14],[13.42,-71.21,1.02],[14.53,-72.3,1.26],[14.65,-72.16,1.15],[14.78,-72.01,1.03],[15.51,-73.21,1.36],[15.54,-72.77,1.24],[15.56,-72.31,1.12],[16.01,-69.99,0.5],[17.02,-69.88,0.42],[18.01,-69.68,0.32],[15.62,-69.49,0.5],[16.2,-68.92,0.42],[16.72,-68.3,0.32],[15.28,-69.31,0.5],[15.49,-68.59,0.42],[15.63,-67.85,0.32],[15.01,-69.05,0.5],[14.93,-68.1,0.42],[14.76,-67.17,0.32],[14.75,-69.04,0.5],[14.41,-68.1,0.42],[13.97,-67.2,0.32],[14.32,-69.32,0.5],[13.58,-68.7,0.42],[12.78,-68.16,0.32],[14.32,-69.92,0.5],[13.63,-69.9,0.42],[12.93,-69.94,0.32],[14,-70.5,0.5],[13.06,-71.09,0.42],[12.17,-71.77,0.32],[14.24,-70.69,0.5],[13.55,-71.45,0.42],[12.93,-72.28,0.32],[14.62,-71,0.5],[14.33,-72.03,0.42],[14.14,-73.09,0.32],[15.24,-71.01,0.5],[15.58,-71.99,0.42],[16.02,-72.93,0.32],[15.84,-70.8,0.5],[16.75,-71.53,0.42],[17.73,-72.16,0.32],[15.75,-70.28,0.5],[16.52,-70.5,0.42],[17.31,-70.64,0.32],[22.86,-77.13,0.21],[17.93,-73.73,0.29],[10.18,-54.86,0.51],[14.7,-78.55,0.43],[9.87,-67.52,0.38],[6.67,-66.71,0.35],[17.96,-66.81,0.39],[18.86,-77,0.56],[23.44,-71.47,0.29],[2.92,-64.03,0.28],[14.11,-75,0.21],[16.94,-62.65,0.31],[22.89,-64.44,0.27],[20.51,-74.11,0.3],[17.72,-57.68,0.48],[26.77,-72.77,0.28],[20.67,-70.67,0.43],[9.46,-72.51,0.23],[7.29,-73.94,0.24],[19.66,-80.54,0.44],[24.68,-78.99,0.34]];
