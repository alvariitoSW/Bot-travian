// Las cosas del día: cuáles hay, dónde las deja el mar en cada partida, qué se junta con qué, y qué quita la sed y el hambre. Solo reglas: no dibuja y corre en Node.
// Todo vive en la partida guardada (E.bolsa, E.bebio, E.comio…): guardar el JSON es guardar la bolsa.
// Cómo se monta, se ata, se gasta y se rompe lo dice oficio.js. Aquí, de qué cosa de la bolsa sale cada palmo y adónde vuelve: nada se crea ni se pierde salvo lo gastado o roto.
import {GASTA,RASGA,nueva,nombre,clase,obraDe,pone,vuelta,talla,golpe,desmonta,unta} from './oficio.js';
const {hypot,sin,cos,PI,min,max,floor,ceil,abs,round,sqrt}=Math;
/** Las de fabricar. COSAS las hereda: COSAS.hueso vale igual, y Object.keys(COSAS) sigue siendo la lista de siempre (la que echa a suertes su prueba).
 *  Las medidas son las de lo que dibuja piezas.js. Las varas, y las lanzas de vara, son más largas que la capa: cruzan por medio y asoman igual por los dos lados */
export const DE_OBRA={
 vara:{n:'vara',w:2.26,f:.06},canto:{n:'canto',w:.09,f:.07},hueso:{n:'hueso',w:.17,f:.036},clavo:{n:'clavo',w:.19,f:.028},lasca:{n:'lasca',w:.12,f:.06},cuero:{n:'cuero',w:.22,f:.08},correa:{n:'correa',w:.17,f:.115},tira:{n:'tira',w:.15,f:.08},brea:{n:'brea',w:.12,f:.10},
 zurron:{n:'zurrón',w:.34,f:.24},hacha:{n:'hacha',w:.66,f:.12},lanza:{n:'lanza',w:.78,f:.085}};
/** n = su nombre, en una palabra · come / bebe = se toma · w,f = lo que ocupa en la capa (ancho y fondo, en metros) */
export const COSAS={__proto__:DE_OBRA,
 rama:{n:'palo',w:.66,f:.055},yesca:{n:'yesca',w:.24,f:.15},pedernal:{n:'pedernal',w:.13,f:.11},tela:{n:'tela',w:.24,f:.19},cuerda:{n:'cuerda',w:.25,f:.24},vela:{n:'vela',w:.48,f:.15},
 anfora:{n:'agua',bebe:1,w:.22,f:.36},datiles:{n:'dátiles',come:1,w:.21,f:.19},pez:{n:'pez',come:1,w:.29,f:.12},asado:{n:'asado',come:1,w:.29,f:.12},erizo:{n:'erizo',come:1,w:.13,f:.12},
 haz:{n:'leña',w:.56,f:.22},antorcha:{n:'antorcha',w:.70,f:.09},arpon:{n:'arpón',w:1.05,f:.07},balsa:{n:'balsa',w:.86,f:.26}};
/** lo que ocupa una cosa de la bolsa (o su nombre): {w,f}. Con mango de vara, más */
export const mide=q=>{const C=COSAS[q.k||q],w=q.o?.m==='vara'&&{hacha:.75,lanza:2.32,antorcha:2.26}[q.k];return w?{w,f:C.f}:C};
// de qué está hecha cada cosa que se hace. El pedernal no se gasta: del canto salta una lasca, y la lasca es la punta
export const HECHAS={haz:{rama:1,yesca:1},antorcha:{rama:1,tela:1},arpon:{rama:1},balsa:{rama:3,cuerda:1,vela:1}};
const PIDE={zurron:['cuero','cuerda'],haz:['rama','yesca'],antorcha:['rama','tela'],arpon:['rama','pedernal'],balsa:['rama','cuerda','vela']};
/** qué sale de dos cosas, mirando solo lo que son (o null) */
export const sale=(a,b)=>{for(const k in PIDE)if(a!==b&&PIDE[k].includes(a)&&PIDE[k].includes(b))return k;return null};
const azar=s=>{s=(floor(s)%2147483646+2147483646)%2147483646+1;for(let i=0;i<4;i++)s=(s*16807)%2147483647;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
// lo que trae el mar, por montones: cada montón cae en un sitio. Los dos primeros son lo urgente, y caen cerca de donde despiertas
export const DIA=[['anfora'],['datiles'],['rama','rama'],['pedernal'],['rama','yesca'],['vela','rama'],['rama','rama'],['tela','cuerda'],['yesca','rama'],['tela'],['rama','yesca']];
/** y para fabricar, detrás de todo lo demás para que lo de siempre caiga donde caía: otra cuerda; y un canto rodado y un hueso */
export const OBRA=[['cuerda'],['canto'],['hueso']];
// al alba no queda nada del barco, pero la marea ha traído palos: con ellos, la cuerda y la vela siempre hay balsa, se gastara lo que se gastara
export const ALBA=[['rama'],['rama','cuerda'],['rama'],['vela'],['rama','rama']];
/** Reparte los montones por los sitios [[x,z,g]…]. desde = donde despiertas; charca = {x,z,r} para los erizos. La misma semilla da siempre lo mismo.
 *  Devuelve [{k,x,z,g}…]. obra = también el canto y el hueso: solo donde haya quien los dibuje (piezas.js); objetos.js no sabe */
export function reparte({sitios,semilla=1,desde=[0,0],charca=null,que=DIA,obra=false,cerca=0/* [obra] los primeros montones, en los sitios más a mano */}){const r=azar(semilla*7919+13),S=sitios.map(([x,z,g=0])=>({x,z,g,d:hypot(x-desde[0],z-desde[1])})).sort((a,b)=>a.d-b.d),L=[];
 const saca=(n,ini=0)=>S.splice(min(S.length-1,ini+floor(r()*n)),1)[0],usados=[];
 // el agua, en uno de los tres sitios más a mano; la comida, en uno de los tres siguientes
 const echa=(m,i)=>{if(!S.length)S.push(...usados.splice(0).map(q=>({...q,v:(q.v||0)+1})));const q=que===DIA&&i<2?saca(3):i<cerca?S.shift():saca(S.length);usados.push(q);
  // lo que comparte sitio no se amontona: cada cosa, a dos palmos de la otra
  const n=m.length+(q.v?1:0);m.forEach((k,j)=>{const a=q.g+(j+(q.v||0)*.5)/max(1,m.length)*2*PI,R=n>1?.36+.12*r()+.55*(q.v||0):0;L.push({k,x:q.x+sin(a)*R,z:q.z+cos(a)*R,g:q.g+(r()-.5)*(k==='rama'?1.1:6)})})};que.forEach(echa);
 if(charca&&que===DIA)for(let i=0;i<2;i++){const a=r()*2*PI;L.push({k:'erizo',x:charca.x+sin(a)*(charca.r+.12),z:charca.z+cos(a)*(charca.r+.12),g:a})}
 if(que===DIA)OBRA.forEach((m,i)=>(!i||obra)&&echa(m,9));
 return L}
/** Lo que va en metros: lo que mide entera y lo que mide esta. Sin q, entera */
export const mideQ=o=>o.q??GASTA.largo[o.k]??1;
const EN_Q=k=>k in GASTA.largo||k==='brea',ENTERA=k=>GASTA.largo[k]??1,r4=v=>round(v*1e6)/1e6,DATOS=['q','gr','filo','nu','m','o','vi'],CUAL=o=>o.vi??o.i%6,/* cuál de las ramas o de las lascas es: viaja con ella al montarla y al deshacerla */BALSA=3,/* metros de cuerda que pide la balsa, y los que lleva el zurrón */LAZO=1.5;
/** cuánto cabe cuando se vive en la playa: [menudas, largas], con la capa hecha un hatillo y con el zurrón */
export const CABEN={hatillo:[14,6],zurron:[40,10]};
// cuánta materia es: la tira es un tercio de tela y la correa un tercio de cuero
const PARTE={tira:['tela',1/RASGA.tela[1]],correa:['cuero',1/RASGA.cuero[1]]},suma=(m,k,n)=>{const[a,b]=PARTE[k]||[k,1];m[a]=r4((m[a]||0)+n*b)};
/** La bolsa. Cada cosa es {k,i}: qué es y su número, que no se repite. En coge, quita, come… vale el número o el nombre.
 *  Algunas llevan más: q = metros que quedan (cuerda, tela, tira, correa; sin q, entera) · gr y filo (lasca; filo, también hueso y clavo) · nu = lo que le queda al pedernal · o = la obra (hacha, lanza, antorcha), como la cuenta oficio.js */
export function bolsa({semilla=1,E={}}={}){E.bolsa??=[];E.bolsaN??=E.bolsa.reduce((m,q)=>max(m,q.i),0)+1;const da=q=>typeof q==='number'?E.bolsa.find(o=>o.i===q):E.bolsa.find(o=>o.k===q);
 const fuera=o=>{E.bolsa.splice(E.bolsa.indexOf(o),1);return o},mete=(k,d)=>{const o={k,i:E.bolsaN++};if(d)for(const c of DATOS)if(d[c]!==undefined)o[c]=c==='o'?{...d.o}:d[c];E.bolsa.push(o);return o};
 // un cabo se anuda al rollo empezado, si cabe: no se llena la capa de cabos sueltos
 const vuelve=(k,q)=>{const T=ENTERA(k);q=r4(q);if(q<=0)return null;if(q>=T)return mete(k);const o=E.bolsa.find(o=>o.k===k&&o.q!==undefined&&o.q+q<=T+1e-6);if(!o)return mete(k,{q});o.q=r4(o.q+q);if(o.q>=T-1e-6)delete o.q;return o},
  // quitar metros de una cosa; si se acaba, se va
  saca=(o,q)=>{o.q=r4(mideQ(o)-q);if(o.q<=1e-4)fuera(o)},pon=(k,d)=>EN_Q(k)&&d?.q!==undefined?vuelve(k,d.q):mete(k,d),
  // en la loma, el último palo es para el fuego: sin fuego no se sale de la tarde
  ultimo=(k,n=1)=>E.en==='tarde'&&!E.fuegoDia&&k==='rama'&&!B.hay('haz')&&B.cuantas('rama')-n<1,
  // la cosa se llama por lo que es ahora
  dice=(o,b)=>{o.k=nombre(b);if(clase(b)==='palo'){delete o.o;if(b.vi!==undefined)o.vi=b.vi}else o.o=b;return o};
 const B={E,semilla,get lista(){return E.bolsa},da,hay:q=>!!da(q),cuantas:k=>E.bolsa.reduce((n,o)=>n+(o.k===k),0),
  /** la mete y devuelve su número. d = lo que lleve de más: {q,gr,filo,nu,o} */coge:(k,d)=>COSAS[k]?pon(k,typeof d==='object'?d:null)?.i||0:0,
  quita:q=>{const o=da(q);return o?fuera(o):null},
  /** cuántos metros lleva en total de algo */metros:k=>r4(E.bolsa.reduce((n,o)=>n+(o.k===k?mideQ(o):0),0)),
  /** gasta metros de algo, de los cabos más cortos primero (para el refugio, una venda…). Si no hay bastante no toca nada: devuelve si se ha podido */
  gasta(k,q){if(B.metros(k)<q-1e-6)return false;for(const o of E.bolsa.filter(o=>o.k===k).sort((a,b)=>mideQ(a)-mideQ(b))){const n=min(q,mideQ(o));if(n>0)saca(o,n);q-=n;if(q<=1e-6)break}return true},
  /** qué saldría de juntarlas ahora mismo, y lo que se gastaría: {k,gasta:[números]} o null */
  puede(a,b){const p=da(a),q=da(b);if(!p||!q||p===q)return null;const k=sale(p.k,q.k);
   // de cada cosa hecha, una: así nadie se queda sin palos para la balsa por jugar
   if(!k||B.hay(k))return null;/* el cuero entero, y del rollo solo lo que hace falta */if(k==='zurron'){const[u,r]=p.k==='cuero'?[p,q]:[q,p];return mideQ(r)>=LAZO-1e-6?{k,gasta:[u.i],cabo:r.i}:null}const g=[p,q].filter(o=>HECHAS[k][o.k]);for(const m in HECHAS[k]){let n=HECHAS[k][m]-g.filter(o=>o.k===m).length;for(const o of E.bolsa){if(n<=0)break;if(o.k===m&&!g.includes(o)){g.push(o);n--}}if(n>0)return null}
   // con un cabo corto no se ata una balsa: se le suman los otros
   if(HECHAS[k].cuerda){let q=g.reduce((n,o)=>n+(o.k==='cuerda'?mideQ(o):0),0);for(const o of E.bolsa){if(q>=BALSA)break;if(o.k==='cuerda'&&!g.includes(o)){g.push(o);q+=mideQ(o)}}if(q<BALSA-1e-6)return null}
   if(k!=='haz'&&ultimo('rama',HECHAS[k].rama||0))return null;
   return{k,gasta:g.map(o=>o.i)}},
  /** las junta: {k,i,gasta}, o null y todo se queda como estaba */
  junta(a,b){const r=B.puede(a,b);if(!r)return null;if(r.cabo){fuera(da(r.gasta[0]));saca(da(r.cabo),LAZO);return{...r,i:mete(r.k).i}}const G=r.gasta.map(da),q=k=>r4(G.reduce((n,o)=>n+(o.k===k?mideQ(o):0),0));/* lo que no iba entero se apunta */const d=HECHAS[r.k].cuerda&&q('cuerda')!==ENTERA('cuerda')?{q:q('cuerda')}:HECHAS[r.k].tela&&q('tela')!==ENTERA('tela')?{o:vuelta(nueva(),'tela',99,q('tela')).o}:null;for(const o of G)fuera(o);return{...r,i:mete(r.k,d).i}},
  /** ¿le cabe otra de estas? Solo cuenta para quien vive en la playa; lo que lleva en la mano y el propio zurrón no ocupan */cabe(k){if(!E.vivir||EN_Q(k)&&B.hay(k))return true;const T=CABEN[B.hay('zurron')?'zurron':'hatillo'],l=mide(k).w>.5?1:0;let n=0;for(const o of E.bolsa)if(o.k!=='zurron'&&o.i!==E.mano&&(mide(o).w>.5?1:0)===l)n++;return n<T[l]},
  // ---- con las manos ----
  /** la obra viva de una cosa (para atarla y apretarla con oficio.js), o null. Un palo suelto da una nueva, sin apuntarla */obra(q){const o=da(q);if(!o)return null;if(!o.o&&COSAS[o.k]&&/^(hacha|lanza|antorcha)$/.test(o.k))o.o=obraDe(o);const b=obraDe(o);if(b&&b.vi===undefined)b.vi=CUAL(o);return b},
  /** palo + cabeza (da igual el orden), en la punta o cruzada: gasta las dos → {i, por}. i = 0 si no se deja, y por dice por qué: 'resbala', 'fuego' (el último palo de la tarde), 'nada' */
  arma(a,b,pos='punta'){let p=da(a),q=da(b);if(p&&q&&/^(rama|vara)$/.test(q.k))[p,q]=[q,p];if(!p||!q||p===q||!/^(rama|vara)$/.test(p.k))return{i:0,por:'nada'};if(ultimo(p.k))return{i:0,por:'fuego'};const o=nueva(p.k),r=pone(o,q,pos);o.vi=CUAL(p);o.ic=CUAL(q)%3;if(!r.ok)return{i:0,por:r.por};fuera(p);fuera(q);return{i:mete(nombre(o),{o}).i,por:null}},
  /** dv vueltas de con (número o nombre: cuerda, correa, tira, tela) alrededor de q, que puede ser un palo limpio si es tela: sale del rollo, y con dv negativo vuelve (con da igual). → {gasto, tope} como en oficio.vuelta. El número de q no cambia; su nombre puede que sí */
  lia(q,con,dv=1){const p=da(q),r=da(con),o=p&&B.obra(p.i);if(!o||!o.te&&!o.c&&dv>0&&ultimo(p.k))return{gasto:0,tope:'nada'};if(dv>0&&!r)return{gasto:0,tope:'cabo'};if(r?.k==='cuero'&&dv>0)return{gasto:0,tope:'nada'};/* el cuero, antes, en correas *//* al deshacer vuelve lo que lleva, aunque el rollo ya no esté */const k=dv>0?r.k:!o.c?'tela':o.at==='cuero'?'correa':o.at||'nada';const br=o.br,s=vuelta(o,k,dv,dv>0?mideQ(r):Infinity);if(br&&!o.te)vuelve('brea',br);if(s.gasto>0)saca(r,s.gasto);else if(s.gasto<0)vuelve(k,-s.gasto);if(s.gasto)dice(p,o);return{gasto:s.gasto,tope:s.tope}},
  /** la brea, a la antorcha (como mucho, max de una vez): devuelve cuánta ha entrado */unta(q,brea='brea',max_=1){const p=da(q),b=da(brea);const o=p&&B.obra(p.i);if(!o||b?.k!=='brea')return 0;const n=unta(o,min(max_,mideQ(b)));if(n)saca(b,n);return n},
  /** un golpe del canto en el pedernal: la lasca que salte, a la bolsa → {i, lasca, nucleo, por}. El pedernal nunca se acaba */
  talla(q='pedernal',g={}){const p=da(q);if(p?.k!=='pedernal')return null;const r=talla({n:E.oficio?.talla||0,...g,nucleo:p.nu??1});if(r.nucleo!==(p.nu??1))p.nu=r.nucleo;return{i:r.lasca?mete('lasca',r.lasca).i:0,...r}},
  /** la tela, en tiras; el cuero, en correas. Los números de lo que sale */rasga(q){const p=da(q),R=RASGA[p?.k];if(!R)return[];let m=mideQ(p)/ENTERA(p.k)*R[1]*ENTERA(R[0]);const L=new Set;fuera(p);while(m>1e-4){const n=min(m,ENTERA(R[0]));L.add(vuelve(R[0],n)?.i);m-=n}return[...L].filter(Boolean)},
  /** afilar un palo con el pedernal o una lasca: el arpón. Su número, o 0. Con una vara, más largo */afila(a,b){let p=da(a),q=da(b);if(p&&q&&/^(rama|vara)$/.test(q.k))[p,q]=[q,p];if(!p||!/^(rama|vara)$/.test(p.k)||!/^(pedernal|lasca)$/.test(q?.k)||B.hay('arpon')||ultimo(p.k))return 0;fuera(p);return mete('arpon',{vi:CUAL(p),...(p.k==='vara'?{m:'vara'}:{})}).i},
  /** un golpe con lo que lleva: lo mismo que oficio.golpe. Lo que salta (cae) queda fuera de la bolsa, para ir a por ello y cogerlo con coge(k,cosa) */golpea(q,g){const p=da(q),o=p&&B.obra(p.i);if(!o)return null;const r=golpe(o,g);dice(p,o);return r},
  /** la deshace: los números de lo que vuelve, el palo el primero */desmonta(q){const p=da(q),o=p&&B.obra(p.i);if(!o||clase(o)==='palo')return[];const L=desmonta(o);fuera(p);return[...new Set(L.map(c=>pon(c.k,c)?.i))].filter(Boolean)},
  /** al recoger la capa, lo que no se ató se suelta */recoge(){for(const o of[...E.bolsa])if(o.o&&clase(o.o)==='desnudo')B.desmonta(o.i)},
  /** la antorcha que se ha consumido vuelve a ser palo: llamarla cuando arde() dé 0 */repasa(q){const p=da(q);if(p?.o)dice(p,p.o);return p?.k},
  come(q){const o=da(q);if(!o||!COSAS[o.k].come)return false;fuera(o);E.comio=true;E.comido=(E.comido||0)+1;return true},
  /** del ánfora que lleva, o de un manantial si no se dice cuál */
  bebe(q){if(q!==undefined){const o=da(q);if(!o||!COSAS[o.k].bebe)return false;fuera(o)}E.bebio=true;return true},
  /** qué falta para el siguiente paso del fuego: 'haz' para montarlo, 'pedernal' para encenderlo, o null si no falta nada */faltaFuego:montado=>!montado&&!B.hay('haz')?'haz':montado&&!B.hay('pedernal')?'pedernal':null,
  /** el pez, al fuego */asa(){const o=da('pez');if(!o)return false;o.k='asado';return true},
  /** cuánta materia hay, contando lo que está dentro de lo hecho. Cuerda, tela, cuero y brea, en enteras */materia(){const m={};for(const o of E.bolsa){const h=HECHAS[o.k],b=/^(hacha|lanza|antorcha)$/.test(o.k)&&(o.o||!h)&&obraDe(o);if(b)for(const c of desmonta({...b}))suma(m,c.k,EN_Q(c.k)?mideQ(c)/ENTERA(c.k):1);else if(o.k==='zurron'){suma(m,'cuero',1);suma(m,'cuerda',LAZO/ENTERA('cuerda'))}else if(h)for(const k in h)suma(m,k==='rama'&&o.m||k,k==='cuerda'?mideQ({k,q:o.q})/ENTERA(k):h[k]);else suma(m,o.k,EN_Q(o.k)?mideQ(o)/ENTERA(o.k):1)}return m}};
 return B}
/** Cómo se ordenan en la capa: filas de cerca a lejos, lo pequeño delante y lo largo atrás. Devuelve {número: [x, z, giro, alto]} desde el centro de la tela (x a la izquierda de él, z hacia fuera; alto = lo que va encima de otra igual).
 *  Con pocas cosas, holgadas. Si no caben, se prueba apretando: los palos en montón, lo blando doblado sobre lo blando y las filas de otra manera, y se queda la primera en la que nada pisa a nada */
export function ordena(L,{ancho=.92,fondo=.94}={}){let R=filas(L,ancho,fondo),m=choque(L,R,ancho,fondo);if(m<=.002)return R;const V=L.length<18?64:12;for(let n=0;n<V&&m>.002;n++){const Q=filas(L,ancho,fondo,n),q=choque(L,Q,ancho,fondo);if(q<m){m=q;R=Q}}return R}
// lo que se apila sobre otra igual cuando aprieta el sitio, y lo que levanta
const PILA={tira:.035,correa:.03,yesca:.035,tela:.045,cuerda:.05,cuero:.03},SUBE={rama:.045,vara:.04},LARGA=o=>mide(o).w>.5,palo=k=>k in SUBE,
 /** con qué mano se coge cada cosa: lo de la derecha se deja a la derecha, y así los brazos no se cruzan al ir a por ello */DIES=k=>/^(canto|lasca|clavo|hueso|cuerda|correa|tira|brea)$/.test(k)?1:/^(pedernal|tela|cuero)$/.test(k)?-1:0;
/** los palos descansan con la cabeza hacia su derecha, como se van a trabajar: al cogerlos no hay que darles la vuelta */export const TUMBA=k=>/^(rama|vara|hacha|lanza|antorcha)$/.test(k)?PI:0;export const diestra=DIES;
// n = null: la de siempre. Si no, el intento: cuánto se apila (al final, varas y palos en el mismo montón) y en qué orden se llenan las filas
function filas(L,ancho,fondo,n=null){const hol=n===null?.035:.018,niv=n===null?0:min(3,1+(n/8|0)),modo=n===null?0:n%8,W=o=>mide(o).w,D=o=>mide(o).f,gira=o=>n!==null&&modo&1&&o.k==='anfora'?PI/2-.25:0,an=o=>gira(o)?D(o):W(o),fo=o=>gira(o)?W(o):D(o),fam=k=>niv>2&&k==='vara'?'rama':k,P=[],F=[],R={},ra={rama:[],vara:[]},enc={},pri={};
 const ord=[(a,b)=>D(a)-D(b),(a,b)=>fo(b)-fo(a)||an(b)-an(a),(a,b)=>an(b)-an(a),(a,b)=>fo(a)-fo(b)||an(b)-an(a)][modo>>1],pe=L.filter(o=>!LARGA(o)).sort((a,b)=>ord(a,b)||a.k.localeCompare(b.k)||a.i-b.i),la=L.filter(LARGA).sort((a,b)=>(W(a)>1.1)-(W(b)>1.1)||palo(a.k)-palo(b.k)||(b.k==='rama')-(a.k==='rama')||D(b)-D(a)||a.i-b.i);
 let f=null;for(const o of pe){if(n!==null&&PILA[o.k]&&(niv>1||!/cuer/.test(o.k))){const p=pri[o.k];if(p&&enc[p.i]===undefined){enc[p.i]=[o,PILA[o.k]];continue}pri[o.k]=o}
  // lo menudo, sobre un paño doblado
  if(n>23&&/^(lasca|clavo|hueso|canto|tira|correa)$/.test(o.k)){const t=pe.find(t=>/^(tela|cuero)$/.test(t.k)&&!enc[t.i]&&!Object.values(enc).some(e=>e[0]===t));if(t){enc[t.i]=[o,PILA[t.k]];if(pri[o.k]===o)delete pri[o.k];continue}}
  const w=an(o)+hol;f=n===null?f&&f.w+w<=ancho?f:null:F.find(q=>q.w+w<=ancho+.03);if(!f){f={L:[],w:0,f:0};F.push(f)}f.L.push(o);f.w+=w;f.f=max(f.f,fo(o))}
 // los palos, uno junto a otro; a partir del quinto (o antes, si aprieta), encima
 const base={rama:[4,3,2,2][niv],vara:[3,3,2,2][niv]},nr={rama:0,vara:0};for(const o of la){const k=fam(o.k);if(palo(o.k)&&nr[k]++>=base[k]){P.push([o,nr[k]-base[k]-1]);continue}F.push({L:[o],w:W(o),f:D(o),l:1})}
 const s=F.reduce((a,q)=>a+q.f,0),sep=min(.07,F.length>1?max(n===null?-.03:-.09,(fondo-(n===null?.10:.02)-s)/(F.length-1)):0);let z=-(s+sep*(F.length-1))/2;/* si sobra tela, todo un poco más cerca: se llega mejor */z-=max(0,min(.06,z+fondo/2-.09));
 for(const q of F){let x=q.w/2;if(!q.l)q.L.sort((a,b)=>DIES(a.k)-DIES(b.k));for(const o of q.L){const w=an(o)+hol,h=sin(o.i*7.3+(n>23?n:0))*.5;R[o.i]=[q.l?h*.05:x-w/2,z+q.f/2,(q.l?h*.10*min(1,1.1/W(o)):h*(n===null?.42:.16)+gira(o))+TUMBA(o.k),0];if(palo(o.k))ra[fam(o.k)].push(o.i);x-=w}z+=q.f+sep}
 const base_=()=>{for(const[o,n]of P){const r=ra[fam(o.k)],N=max(1,r.length-1),b=R[r[n%N]],c=R[r[min(r.length-1,n%N+1)]];R[o.i]=[(b[0]+c[0])/2+.02*sin(o.i),(b[1]+c[1])/2,(b[2]+c[2])/2+(o.k==='vara'?.012:.04)*sin(o.i*3),SUBE[o.k]*(1+(n/N|0))]}for(const i in enc){const[o,al]=enc[i],b=R[i];const g=b[2]+.16*sin(o.i*5),B=bulto(o,g),l=c=>B.R+max(...B.L.map(p=>abs(p[c]))),en=(v,T,c)=>max(-T/2+l(c),min(T/2-l(c),v));R[o.i]=[en(b[0]+.012*sin(o.i),ancho,0),en(b[1]+.012*cos(o.i*2),fondo,1),g,al]}};
 base_();const en=new Set([...P.map(p=>p[0]),...Object.values(enc).map(e=>e[0])]);aparta(L.filter(o=>!en.has(o)),R,ancho,fondo,n===null?90:140);base_();return R}
// lo peor que se pisan dos cosas de la misma altura, en metros
const choque=(L,R)=>{let m=-9;const B=L.map(o=>bulto(o,R[o.i][2]));for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=R[L[i].i],b=R[L[j].i];if(abs((a[3]||0)-(b[3]||0))>.012||hypot(a[0]-b[0],a[1]-b[1])>B[i].D+B[j].D)continue;m=max(m,roza(B[i],a,B[j],b)[0])}return m};
/** el bulto de una cosa tendida, en redondeles: [[x,z]…] desde su centro, y su radio. Con el largo y el gordo de verdad y ya girada. q = la cosa o su nombre. El del hacha es un mango con la cabeza cruzada, no una tabla: en el hueco del mango caben cosas */
export const bulto=(q,r=0)=>{const k=q.k||q,{w,f}=mide(q),ha=k==='hacha',F=ha?.05:f,R=min(w,F)/2,h=abs(w-F)/2,g=r+(k==='anfora'?.25:0),u=w>=F?[cos(g),-sin(g)]:[sin(g),cos(g)],n=h>.01?min(w>1.1?99:ha?30:16,2*ceil(h/R/.8)+1):1,L=Array.from({length:n},(_,i)=>{const t=n>1?(i/(n-1)*2-1)*h:0;return[u[0]*t,u[1]*t]});
 if(ha)for(const z of[-1,-.5,.5,1]){const x=h-.03,y=z*(f/2-R);L.push([u[0]*x-u[1]*y,u[1]*x+u[0]*y])}const e=t=>[u[0]*t,u[1]*t],c=(x,y)=>[u[0]*x-u[1]*y,u[1]*x+u[0]*y];return{R,L,D:R+max(...L.map(p=>hypot(p[0],p[1]))),T:[[...e(-h),...e(h)],...(ha?[[...c(h-.03,R-f/2),...c(h-.03,f/2-R)]]:[])]}};
// lo mismo que pisan, con los tramos enteros en vez de redondeles: treinta veces más deprisa, y nunca de menos
const roza=(a,A,b,B)=>{const X=B[0]-A[0],Z=B[1]-A[1];let m=9,n=[0,1],M=9,N=n;const pu=(px,pz,s,ox,oz,g)=>{const ux=s[2]-s[0],uz=s[3]-s[1],l=ux*ux+uz*uz,x0=s[0]+ox,z0=s[1]+oz,t=l>1e-9?max(0,min(1,((px-x0)*ux+(pz-z0)*uz)/l)):0,x=(px-x0-ux*t)*g,z=(pz-z0-uz*t)*g,d=sqrt(x*x+z*z);if(d<m){m=d;n=d>1e-4?[x/d,z/d]:[0,1]}};
 const cr=(ax,az,bx,bz,cx,cz)=>(bx-ax)*(cz-az)-(bz-az)*(cx-ax)>0;
 for(const p of a.T)for(const q of b.T){m=9;const x=q[0]+X,z=q[1]+Z,u=q[2]+X,w=q[3]+Z;pu(x,z,p,0,0,1);pu(u,w,p,0,0,1);pu(p[0],p[1],q,X,Z,-1);pu(p[2],p[3],q,X,Z,-1);/* cruzadas: se sacan por la punta más cercana */if(cr(p[0],p[1],p[2],p[3],x,z)!==cr(p[0],p[1],p[2],p[3],u,w)&&cr(x,z,u,w,p[0],p[1])!==cr(x,z,u,w,p[2],p[3])){m=-m;n=[-n[0],-n[1]]}if(m<M){M=m;N=n}}return[a.R+b.R-M,N]};
/** cuánto se pisan dos cosas puestas en [x,z,giro] (negativo: lo que las separa), y hacia dónde apartar la segunda */
export const pisan=(a,A,b,B)=>{let m=-9,n=[0,1];const X=B[0]-A[0],Z=B[1]-A[1],S=a.R+b.R;for(const p of a.L)for(const q of b.L){const x=X+q[0]-p[0],z=Z+q[1]-p[1],k=S-sqrt(x*x+z*z);if(k>m){m=k;const d=S-k;n=d>1e-4?[x/d,z/d]:[0,1]}}return[m,n]};
// las que se tocan se apartan la mitad cada una, sin salirse de la tela
const aparta=(L,R,ancho,fondo,V)=>{const toca=V>90||L.some(o=>!Object.hasOwn(COSAS,o.k))?roza:pisan,B=L.map(o=>bulto(o,R[o.i][2])),E_=B.map(b=>[0,1].map(c=>b.R+max(...b.L.map(p=>abs(p[c])))));for(let v=0;v<V;v++){let hay=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=R[L[i].i],b=R[L[j].i];if(hypot(a[0]-b[0],a[1]-b[1])>B[i].D+B[j].D+.02)continue;const[m,n]=toca(B[i],a,B[j],b),e=m+(V>90?.006:.016);if(e>0){hay=1;for(let c=0;c<2;c++){a[c]-=n[c]*e*.5;b[c]+=n[c]*e*.5}}}
  L.forEach((o,i)=>{const p=R[o.i];[ancho,fondo].forEach((T,c)=>{const l=max(0,T/2-E_[i][c]);p[c]=max(-l,min(l,p[c]))})});if(!hay)break}};
