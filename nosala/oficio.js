// El oficio: lo que pasa cuando las manos hacen algo con un palo, una piedra y una cuerda. Solo cuentas: no dibuja, no suena y corre en Node. El azar no se esconde: entra como argumento (az, de 0 a 1).
//   Lo montado es dato puro, que cabe en el JSON de la partida:
//   obra = {m:'rama'|'vara', c:'lasca'|'hueso'|'clavo'|null, gr:0…1 (gordo de la lasca), pos:'punta'|'cruz'|null, at:'cuerda'|'cuero'|'tira'|null, vu:vueltas, ti:0…1 tirón, moja:0…1 (el cuero), filo:0…1, juego:0…1 (lo que se ha aflojado),
//           te:vueltas de tela, br:0…1 brea, luz:segundos que le quedan}
//   Todas las funciones que cambian la obra la cambian en el sitio (la {o} que devuelven es la misma). Qué se gasta de la bolsa y qué vuelve a ella lo lleva cosas.js (arma, lia, unta, golpea, desmonta…).
//   Regla madre: ningún gesto se hace bien o mal; cada uno elige. Más vueltas: firme y callada, pero es cuerda que no vuelve al refugio. Más tirón: firme, y puede reventar un cabo.
const {min,max,abs,exp,floor,round}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
const dado=az=>cl(typeof az==='function'?az():az??.5);
/** Lo que se gasta: una vuelta es un palmo de lo que sea (m, en metros); tope = vueltas que caben; largo = lo que trae cada cosa entera; luz = segundos por vuelta de tela; tiraluz = metros de tira que hacen una vuelta de antorcha (va más estrecha) */
export const GASTA={vuelta:.20,tiraluz:.45,tope:{cuerda:14,cuero:8,tira:8,tela:8},largo:{cuerda:6,correa:1.2,tira:1.2,tela:1.6},luz:15};
/** cuánto golpe bueno (la suma de los «da») aguanta cada cosa antes de ceder */
export const AGUANTA={tronco:4.1,cofre:3,tabla:2.2};
/** en qué se queda lo que se rasga: una tela, tres tiras; un cuero, tres correas */
export const RASGA={tela:['tira',3],cuero:['correa',3]};
// ata = con qué fuerza agarra · hasta = vueltas en las que ya casi ha dado lo que tiene · tapa = cuánto cubre cada vuelta, para callar · calla = lo que calla bien puesta (la cuerda cruje) · l0,l1 = el tirón que revienta con pocas y con muchas vueltas
const AT={cuerda:{ata:1,hasta:5.2,tapa:1,calla:.88,l0:.62,l1:.98},cuero:{ata:1.14,hasta:3.1,tapa:1.8,calla:1,l0:.90,l1:1.05},tira:{ata:.64,hasta:3.8,tapa:1.8,calla:1,l0:.50,l1:.66}};
// oye = metros a los que se oye suelta · fino = lo que calla como mucho · parte = lo que le tienta partirse · me = lo que se gasta la punta
const CA={lasca:{oye:4.5,fino:.76,parte:.05,me:1},hueso:{oye:2.4,fino:.80,parte:1,me:.7},clavo:{oye:13,fino:.5,parte:0,me:.22}};
// du = lo que sacude la atadura de una vez · sa = lo que la va aflojando, si es más que la sacudida (el pez colea en la punta) · me = lo que come el filo · par = lo que parte · mo = lo que moja
const EN={tronco:{du:.80,me:.42,par:.34},cofre:{du:.95,me:.55,par:.42},tabla:{du:.72,me:.36,par:.28},pez:{du:.16,sa:1,me:.20,par:.08,mo:.16},arena:{du:.12,sa:.25,me:.20,par:.02},roca:{du:1.35,me:2.6,par:1.6}};
// la vara hace más palanca que el palo: de hacha pega más y la atadura sufre más
const MA={rama:{da:1,su:1},vara:{da:1.14,su:1.22}};
const MAT={correa:'cuero',cuero:'cuero',cuerda:'cuerda',tira:'tira',tela:'tela'},CABEZAS=['lasca','hueso','clavo'];
/** un palo limpio, por hacer */
export const nueva=(m='rama')=>({m,c:null,gr:0,pos:null,at:null,vu:0,ti:0,moja:0,filo:0,juego:0,te:0,br:0,luz:0});
/** qué es ahora mismo: 'palo', 'hacha', 'lanza', 'antorcha' o 'desnudo' (con la cabeza puesta y sin atar) */
export const clase=o=>o.te>0?'antorcha':!o.c?'palo':!o.at||o.vu<1?'desnudo':o.pos==='cruz'?'hacha':'lanza';
/** con qué nombre va en la bolsa: 'hacha', 'lanza', 'antorcha', o el palo que es. La que aún no está atada ya se llama por lo que va a ser */
export const nombre=o=>o.te>0?'antorcha':o.c?(o.pos==='cruz'?'hacha':'lanza'):o.m;
/** la obra de una cosa de la bolsa. Las antorchas de antes, y lo que venga sin datos, valen lo corriente */
export const obraDe=q=>q.o||(q.k==='antorcha'?{...nueva(),te:GASTA.tope.tela,luz:luzDe(GASTA.tope.tela,0)}:q.k==='hacha'||q.k==='lanza'?{...nueva(),c:'lasca',gr:.5,filo:1,pos:q.k==='hacha'?'cruz':'punta',at:'cuerda',vu:6,ti:.6}:q.k==='rama'||q.k==='vara'?nueva(q.k):null);
/** segundos de luz que dan te vueltas de tela con br de brea: untada, el doble */
export const luzDe=(te,br=0)=>te*GASTA.luz*(1+br);

// ---------- qué se hace con dos cosas ----------
/** qué faena sale de dos cosas de la bolsa (o de sus nombres), da igual el orden: {que, sujeta, mueve} o null. sujeta = la que se queda quieta en la izquierda; mueve = la que trabaja.
 *  palo + lasca es a la vez cabeza y filo: sale {que:'pone', o:'afila'} y manda dónde se lleva. Para vendarse, la segunda es 'yo' */
export function faena(a,b){const K=q=>typeof q==='string'?q:q?.k,Q=(q,k)=>q&&typeof q==='object'?obraDe(q):obraDe({k}),una=(a,b)=>{const x=K(a),y=K(b),r=(que,mas)=>({que,sujeta:a,mueve:b,...mas});if(!x||!y)return null;
  if(y==='yo')return x==='tira'?{que:'venda',sujeta:b,mueve:a}:null;
  const palo=x==='rama'||x==='vara',o=/^(rama|vara|hacha|lanza|antorcha)$/.test(x)?Q(a,x):null,cab=o&&o.c&&!o.te;
  if(palo&&y==='lasca')return r('pone',{o:'afila'});if(palo&&(y==='hueso'||y==='clavo'))return r('pone');if(palo&&y==='pedernal')return r('afila');
  if((palo||x==='antorcha')&&(y==='tela'||y==='tira'))return r('lia');if(x==='antorcha'&&y==='brea')return o.br<1?r('unta'):null;
  if(cab&&(y==='cuerda'||y==='correa'||y==='tira'))return!o.vu||o.at===MAT[y]?r('ata'):null;
  if(x==='pedernal'&&y==='canto')return r('talla');if((x==='tela'||x==='cuero')&&y==='lasca')return r('rasga');if(x==='erizo'&&(y==='lasca'||y==='pedernal'||y==='canto'))return r('abre');return null};
 return a===b&&typeof a==='object'?null:una(a,b)||una(b,a)}

// ---------- hacerla ----------
/** asienta la cabeza donde se deja: {ok, por}. El hueso y el clavo, cruzados, resbalan. cabeza = 'lasca' | {k,gr,filo} */
export function pone(o,cabeza,pos='punta'){const q=typeof cabeza==='string'?{k:cabeza}:cabeza;if(!CABEZAS.includes(q?.k))return{ok:false,por:'nada'};if(o.c||o.te>0)return{ok:false,por:'ocupado'};if(pos==='cruz'&&q.k!=='lasca')return{ok:false,por:'resbala'};
 Object.assign(o,{c:q.k,gr:q.k==='lasca'?q.gr??.5:0,filo:q.filo??1,pos:pos==='cruz'?'cruz':'punta',at:null,vu:0,ti:0,moja:0,juego:0});return{ok:true,por:null}}
/** dv vueltas más (o menos: desliar devuelve). mat = 'cuerda' | 'correa' | 'tira' | 'tela'; disp = metros que quedan. → {o, gasto (metros; negativo si vuelven), tope}
 *  tope = false, o por qué no da más: 'lleno' (no caben), 'cabo' (no queda), 'otra' (ya lleva otra atadura), 'nada' (no hay qué atar) */
export function vuelta(o,mat,dv=1,disp=Infinity){const at=MAT[mat],T=GASTA.tope[at],p=GASTA.vuelta;if(!at)return{o,gasto:0,tope:'nada'};
 // la tela envuelve el palo limpio, y con la tira también se puede: es la antorcha
 const luz=at==='tela'||at==='tira'&&!o.c;if(luz){if(o.c)return{o,gasto:0,tope:'nada'};const te0=o.te,p=at==='tira'?GASTA.tiraluz:GASTA.vuelta,cabe=T-te0,hay=disp/p,q=dv<0?-min(-dv,te0):min(dv,cabe,hay);o.te=(q<0?nada:lim)(te0+q);o.luz=luzDe(o.te,o.br);if(!o.te)o.br=0;return{o,gasto:(o.te-te0)*p,tope:q<dv-1e-9?(cabe<=hay?'lleno':'cabo'):false}}
 if(!o.c)return{o,gasto:0,tope:'nada'};if(o.vu>0&&o.at!==at)return{o,gasto:0,tope:'otra'};
 const v0=o.vu,cabe=T-v0,hay=disp/p,q=dv<0?-min(-dv,v0):min(dv,cabe,hay),v=(q<0?nada:lim)(v0+q);if(v>v0){/* el cuero se ata mojado, y la vuelta nueva entra floja */o.moja=at==='cuero'?(o.moja*v0+v-v0)/v:0;o.ti*=v0/v;o.at=at}else if(v<v0){/* deshacer una vuelta deshace el nudo */o.ti*=exp(v-v0);o.juego=0}
 o.vu=v;if(!v)Object.assign(o,{at:null,ti:0,moja:0,juego:0});return{o,gasto:(v-v0)*p,tope:q<dv-1e-9?(cabe<=hay?'lleno':'cabo'):false}}
const lim=v=>round(v*1e4)/1e4,nada=v=>v<.02?0:lim(v);
/** el tirón que revienta un cabo: con pocas vueltas, antes; el trapo, enseguida. El cuero mojado no revienta: se da de sí */
export const revienta=o=>!o.at?1:o.at==='cuero'&&o.moja>.4?9:lp(AT[o.at].l0,AT[o.at].l1,ss(1.5,9,o.vu));
/** tirar con fuerza f (0…1): 'nada' (no hay qué apretar o ya estaba más prieta), 'aprieta', 'cruje' (aprieta y avisa: está cerca de reventar, o es cuero que se estira) o 'revienta' (se pierde vuelta y media de lo que sea y se afloja: hay que soltar).
 *  Vale llamarla en cada cuadro con la fuerza de ahora, o una vez al soltar. frio 0…1: las manos tiemblan, llega menos tirón y a trompicones */
export function tira(o,f,frio=0){if(!o.c||!o.at||o.vu<1||f<.08)return'nada';const pico=f*(1+.14*frio),R=revienta(o);
 if(pico>=R){o.vu=nada(max(0,o.vu-1.5));o.ti*=.35;o.juego=cl(o.juego+.25);if(o.vu<1)Object.assign(o,{vu:0,at:null,ti:0,moja:0,juego:0});return'revienta'}
 // mojado, el cuero no pasa de ahí por mucho que se tire
 const u=min(cl(f*(1-.30*frio)),o.at==='cuero'?lp(1,.45,o.moja):1),j=min(o.juego,cl(1-u/max(.3,o.ti))),mas=u>o.ti+.004||j<o.juego-.004;o.ti=max(o.ti,u);o.juego=j;
 return pico>.84*R||o.at==='cuero'&&f>u+.02?'cruje':mas?'aprieta':'nada'}
/** lo que se unta: brea de 0 a 1. Devuelve la que ha entrado */
export function unta(o,cuanta=1){if(!(o.te>0))return 0;const b=min(cuanta,1-o.br);o.br=cl(o.br+b);o.luz=luzDe(o.te,o.br);return b}
/** un golpe con el canto en el pedernal. dist = lo lejos del borde (0…1), f = fuerza, nucleo = lo que le queda al pedernal (1 = entero). → {lasca:{gr,filo}|null, nucleo, por}
 *  Cerca del borde, fina: corta mucho y se mella pronto. Más adentro, gorda, y pide más golpe. Con poco golpe no salta; con demasiado, salta hecha trizas (corta la tela igual).
 *  Un pedernal gastado solo da lascas finas, pero siempre da: nunca se queda nadie sin filo, ni sin piedra para el fuego */
export function talla({dist=.3,f=.6,az=.5,nucleo=1,n=0}={}){const a=dado(az),d=cl(dist),pide=.20+.50*d,an=.12*maña(n);/* con oficio, la fuerza que vale es un cuarto más ancha */if(f<pide*(.8-an))return{lasca:null,nucleo,por:'poco'};
 const mas=ss(0,1,(f-pide*(1.75+an))/.30),cabe=lp(.10,1,ss(.08,.75,nucleo)),gr=cl(min(cabe,(.04+.96*d+.12*(a-.5))*(1-.45*mas))),filo=cl(1-.06*a-.45*mas);
 return{lasca:{gr:r3(gr),filo:r3(filo)},nucleo:r3(max(.08,nucleo-(.025+.095*gr+.05*mas))),por:mas>.5?'trizas':null}}
const r3=v=>round(v*1e3)/1e3;

// ---------- aprender ----------
/** lo que saben unas manos que lo han hecho n veces, 0…1 */
export const maña=n=>1-exp(-max(0,n||0)/6);
/** las vueltas que ya dan solas las que saben mucho */
export const SOLAS=5.5;
/** vueltas por cada círculo del dedo: una el primer día, dos hacia el quinto. Pasadas las que hacen falta, un círculo es una vuelta: las de más las pide él de una en una */
export const porCirculo=(n,v=0)=>v>=SOLAS?1:1+1.2*(1-exp(-max(0,n||0)/2.8));
/** lo que lleva aprendido esta partida: cuántas veces ha hecho cada cosa. Las de antes no lo traen, y vale 0. No baja nunca */
export const oficioDe=E=>{const o=E.oficio&&typeof E.oficio==='object'?E.oficio:E.oficio={};for(const k of['ata','talla','tala','clava'])if(!(o[k]>=0))o[k]=0;return o};
/** aprende: suma 1 (o lo que sea) a una cosa */
export const aprende=(E,k,d=1)=>{const o=oficioDe(E);o[k]=round((o[k]+max(0,d))*1e3)/1e3;return o[k]};

// ---------- cómo ha quedado ----------
/** 0 = se cae sola … 1 = no se mueve */
export const firme=o=>{if(!o.c||!o.at||o.vu<1)return 0;const A=AT[o.at],k=o.at==='cuero'?lp(A.ata,.58,ss(.05,.8,o.moja)):A.ata;return cl(k*(1-exp(-o.vu/A.hasta))*(.30+.70*ss(.05,.9,o.ti)))*(1-o.juego)};
/** lo que se ve bailar la cabeza, 0…1: nada si está firme, y a la vista antes de soltarse */
export const baila=o=>o.c?1-ss(.18,.60,firme(o)):0;
/** a cuántos metros se oye al moverla. El palo y la antorcha callan (la llama crepita aparte). Un clavo de bronce, por bien atado que esté, no baja de seis metros y medio */
export const oye=o=>{if(!o.c)return 0;const C=CA[o.c],A=o.at&&AT[o.at],calla=A?ss(.6,10,o.vu*A.tapa)*(.40+.60*ss(.08,.70,o.ti))*A.calla*(1-.85*o.juego):0;return C.oye*(1-C.fino*calla)};
/** lo que corta o pincha ahora mismo, 0…1 */
export const corta=o=>!o.c?0:(o.c==='lasca'?lp(1,.62,o.gr):o.c==='hueso'?.70:.78)*(.22+.78*o.filo);
// lo que se mella por golpe: la fina, siete veces más que la gorda
const mella=o=>CA[o.c].me*(o.c==='lasca'?lp(.165,.023,cl(o.gr)**.62):.05);
// lo que carga la atadura en un golpe, y lo que esa atadura necesita para aguantarlo
const carga=(o,en,f)=>EN[en].du*(.25+.75*f*f)*(o.pos==='cruz'?1:.42)*(o.pos==='cruz'?MA[o.m].su:1),pide=S=>.10+.32*S;

// lo fácil que es que se parta en ese golpe: el hueso, poco en un pez y pronto en un tronco; la lasca, solo contra la roca, y antes la fina; el bronce, nunca
const quiebra=(o,en,f)=>o.c==='lasca'&&en!=='roca'?0:CA[o.c].parte*EN[en].par*f*f*(o.c==='lasca'?lp(5,.6,o.gr):1);

// ---------- usarla ----------
/** un golpe contra algo. en = 'tronco' | 'cofre' | 'tabla' | 'pez' | 'arena' | 'roca'; f = fuerza 0…1; az = azar.
 *  → {o, da:0…1 (lo que ha hecho; ver AGUANTA), pasa:'nada'|'afloja'|'mella'|'suelta'|'parte', cae:[cosas que saltan y hay que ir a buscar]}. Al soltarse, la cabeza y la atadura salen en cae y en la mano queda el palo; al partirse, la cabeza no vuelve */
export function golpe(o,{en='tronco',f=.7,az=.5}={}){const E=EN[en]||EN.tronco,a=dado(az),fu=cl(f);if(!o.c)return{o,da:o.te>0?0:.10*fu,pasa:'nada',cae:[]};
 const S=carga(o,EN[en]?en:'tronco',fu),F=firme(o),cor=corta(o),leña=en==='tronco'||en==='cofre'||en==='tabla',po=o.pos==='cruz'?(leña?MA[o.m].da:.75):leña?.30:1;let da=cl(cor*po*fu**.8*lp(.45,1,ss(.10,.55,F))*(.95+.10*a));
 const p=quiebra(o,EN[en]?en:'tronco',fu);if(a<p){const at=atadura(o);Object.assign(o,nueva(o.m));return{o,da:da*.7,pasa:'parte',cae:at}}
 if(F<pide(S)){const cae=[...cabeza(o),...atadura(o)];Object.assign(o,nueva(o.m));return{o,da:da*.5,pasa:'suelta',cae}}
 const f0=o.filo,j0=o.juego,A=F/(1-j0||1);o.filo=max(.05,o.filo-mella(o)*E.me*(.3+.7*fu*fu)*1.25);
 // cada golpe afloja: mucho si iba floja, casi nada si iba firme
 o.juego=cl(o.juego+max(S,(E.sa||0)*(.25+.75*fu*fu))*(.010+.215*(1-A)**1.25),0,.98);if(E.mo)empapa(o,E.mo);const dj=(o.juego-j0)*A,mu=x=>floor(x*4.999);return{o,da,pasa:mu(o.filo)<mu(f0)?'mella':dj>.022||mu(firme(o))<mu(F)?'afloja':'nada',cae:[]}}
/** golpes que le quedan, más o menos, antes de soltarse o de no cortar: contra un tronco si es hacha, contra peces si es lanza */
export function dura(o,{en=o.pos==='cruz'?'tronco':'pez',f=.7}={}){if(!o.c||!o.at)return 0;const q={...o},p=quiebra(o,en,f),T=p>0?1/p:99;let n=0;while(n<99){const r=golpe(q,{en,f,az:1});if(r.pasa==='suelta')break;n++;if(q.filo<.16)break}return round(min(n,T))}
const cabeza=o=>[{k:o.c,...(o.ic!==undefined?{vi:o.ic}:{}),...(o.c==='lasca'?{gr:r3(o.gr)}:{}),filo:r3(o.filo)}],atadura=o=>o.at&&o.vu>0?[{k:o.at==='cuero'?'correa':o.at,q:o.vu*GASTA.vuelta}]:[];
/** deshacerla no cuesta: las cosas que vuelven a la capa, el palo el primero. La antorcha empezada devuelve la tela que no ha ardido */
export function desmonta(o){const L=[{k:o.m,...(o.vi!==undefined?{vi:o.vi}:{})}];if(o.c)L.push(...cabeza(o),...atadura(o));if(o.te>0){L.push({k:'tela',q:o.te*GASTA.vuelta});if(o.br>0)L.push({k:'brea',q:r3(o.br)})}Object.assign(o,nueva(o.m));return L}

// ---------- el fuego y el agua ----------
// el cuero que se moja se da de sí; el que se seca, encoge y aprieta él solo
const empapa=(o,d)=>{if(o.at!=='cuero')return;const m=cl(o.moja+d),e=m-o.moja;o.moja=m;o.ti=cl(o.ti-e*.55);if(e<0)o.juego=cl(o.juego+e*.9)};
/** dt segundos con ese calor (0 = sombra o noche, .3 = al sol, 1 = pegada a la lumbre): el cuero se seca y aprieta (junto al fuego, unos cuarenta segundos). El trapo pegado al fuego se quema: pierde una vuelta por segundo. Devuelve lo mojada que queda */
export function seca(o,dt,calor=.3){if(o.at==='cuero'&&o.moja>0){const d=min(o.moja,dt*(.0012+.024*cl(calor)));empapa(o,-d);if(o.moja<1e-4)o.moja=0}else if(o.at==='tira'&&calor>.9){o.vu=nada(max(0,o.vu-dt));if(o.vu<1)Object.assign(o,{vu:0,at:null,ti:0,juego:0})}return o.moja}
/** mojarla: caer al agua o vadear. Solo le importa al cuero (y a la antorcha, que no prende hasta que se seca: eso lo lleva quien la enciende) */
export const moja=(o,cuanto=1)=>{empapa(o,cuanto);return o.moja};
/** la antorcha encendida, dt segundos: devuelve los que le quedan, o 0 si se ha apagado. Sin brea, el viento fuerte seguido (o la lluvia) la apaga y lo que no ha ardido se queda en o.luz, para encenderla otra vez; con brea, ni uno ni otra. Con viento arde más deprisa. Lo que arde es tela: la obra adelgaza sola */
export function arde(o,dt,{viento=0,lluvia=0}={}){if(!(o.te>0&&o.luz>0))return 0;const un=luzDe(1,o.br),gr=lp(1.5,.8,ss(1,8,o.te)),sop=o.br>=.5?0:(max(0,viento-.55)*.55+lluvia*.30)*gr;
 o.luz=max(0,o.luz-dt*(1+.8*viento*(1-.6*o.br)+.4*lluvia));o.te=o.luz/un;if(o.luz<=0||o.te<.02){Object.assign(o,nueva(o.m));return 0}
 const so=cl((o.so||0)+dt*(sop>0?sop:-.35));if(so>=1){delete o.so;return 0}if(so>0)o.so=so;else delete o.so;return o.luz}
