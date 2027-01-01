// El filo: pelear de cerca con espada, espada y escudo o lanza, contra muertos y contra hombres. No dibuja ni suena: deja «sucesos» para quien pinte y quien suene.
// Corre igual en Node, donde se prueba con miles de peleas (filo.test.mjs, robots.mjs). Misma forma que ciego.js: semilla, N.suc, N.paso(dt,e).
// Regla de la casa: el arma no es un número distinto, es otra manera de estar de pie. Y todo golpe avisa antes: ningún enemigo es más rápido que tu ojo.
//   el toque pega HACIA DONDE ANDAS: adelante, entras · quieto, cortas · de lado, a la pierna · atrás, a la mano
//   mantener prepara y soltar suelta (la misma gramática que el arco): espada, brazo atrás y tajo de peso · escudo, cubrirse y escudazo · lanza, punta por delante y lanzada
//   deslizar abajo con peligro cerca: quitarse de en medio, hacia donde lleves el pulgar
//   con uno cogido por detrás (hombres; a los muertos los coge ronda.js, con los mismos gestos): toque, le preguntas · mantener, acabas · abajo, lo sueltas
const {hypot,atan2,sin,cos,PI,abs,min,max,sign,floor}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x));export const ang=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
export const VIDA=3,VA=1.4,VR=3.2,VG=.95;// los pasos son los de andar.js
/** cuánto aguanta cada uno, en heridas; pasos por segundo midiendo y entrando; lo que tarda en avisar respecto a lo normal; cuánto cruza el arma, respecto a CRUZA */
export const CLASE={muerto:{vida:4,anda:.95,entra:2.3,aviso:1.12,cruza:.85,rehace:.60},hombre:{vida:3,anda:1.25,entra:2.9,aviso:1,cruza:1.15,rehace:.50}};
/** si le pegas de frente y está preparado, cuántas veces te cruza el arma y contesta. Y aprende: cada vez que repites el mismo golpe sube LEE */
export const CRUZA={quieto:.50,adelante:.62,lado:.20,atras:.22,peso:.30,cerca:0},LEE=.22,PRONTO=.42;CRUZA.entra=.62;CRUZA.escudazo=.46;
/** lo que hace el arma del enemigo: a qué distancia espera, desde dónde pega, cuánto avisa, cuánto tarda en recogerse, y desde dónde ya no le sirve */
export const SUYA={espada:{R:2.7,alc:1.65,avisa:.74,recoge:.80,av:.45,min:0,guarda:false},escudo:{R:2.5,alc:1.55,avisa:.80,recoge:.85,av:.45,min:0,guarda:true},lanza:{R:3.5,alc:2.55,avisa:.86,recoge:1.0,av:.40,min:1.25,guarda:false}};
/** tus golpes. alc: de centro a centro, en metros. pre y post: segundos hasta que da y hasta poder hacer otra cosa. da: heridas. an: medio ángulo que barre. clip: gesto que lo hace, a qué velocidad y desde qué segundo; pre = (golpe − desde) / velocidad (lo vigila la prueba con datos/ges.json) */
export const DE_FUERA={'spear-thrust':.43,'shield-oneshot':.60,'staff-combo':1.17};// golpe medido en los clips de Mesh2Motion (CC0): el momento de brazo más largo
export const GOLPE={
 espada:{quieto:{alc:1.45,pre:.33,post:.34,da:1,an:.75,av:.10,zona:'cuerpo',ai:.09,clip:['tajo1',1.36]},adelante:{alc:1.95,pre:.42,post:.52,da:2,an:.45,av:.62,zona:'cuerpo',ai:.14,clip:['tajo2',1.33]},lado:{alc:1.55,pre:.36,post:.38,da:1,an:.8,av:.55,zona:'pierna',ai:.12,clip:['tajo1',1.25]},atras:{alc:1.45,pre:.30,post:.30,da:1,an:.7,av:.75,zona:'brazo',ai:.12,clip:['tajo1',1.5]},peso:{alc:1.7,pre:.20,post:.62,da:2,an:.7,av:.35,zona:'cuerpo',rompe:true,ai:.20,clip:['tajo2',1.1,.34]}},
 escudo:{quieto:{alc:1.45,pre:.36,post:.40,da:1,an:.45,av:.10,zona:'cuerpo',ai:.10,clip:['tajo2',1.55]},adelante:{alc:1.35,pre:.26,post:.44,da:0,an:.6,av:.60,zona:'escudazo',rompe:true,ai:.14,clip:['shield-oneshot',1,.34]},entra:{alc:1.85,pre:.38,post:.52,da:2,an:.45,av:.50,zona:'cuerpo',ai:.13,clip:['tajo2',1.45]},lado:{alc:1.40,pre:.40,post:.46,da:1,an:.6,av:.35,zona:'pierna',ai:.13,clip:['tajo1',1.12]},atras:{alc:1.30,pre:.32,post:.34,da:1,an:.5,av:.50,zona:'brazo',ai:.12,clip:['tajo1',1.4]},peso:{alc:1.25,pre:.10,post:.46,da:0,an:.7,av:.25,zona:'escudazo',rompe:true,ai:.10,clip:['shield-oneshot',1,.50]}},
 lanza:{quieto:{alc:2.65,pre:.34,post:.46,da:1,an:.22,av:.10,zona:'cuerpo',min:1.3,ai:.09,clip:['spear-thrust',1.25]},adelante:{alc:3.15,pre:.48,post:.70,da:2,an:.20,av:.60,zona:'cuerpo',min:1.3,clava:.55,ai:.16,clip:['lanzada',1.15]},lado:{alc:2.2,pre:.52,post:.66,da:0,an:1.1,av:.20,zona:'barrido',min:1.0,ai:.18,clip:['staff-combo',1.2,.55]},atras:{alc:2.65,pre:.36,post:.42,da:1,an:.22,av:.80,zona:'brazo',min:1.3,ai:.12,clip:['spear-thrust',1.2]},peso:{alc:3.0,pre:.24,post:.72,da:2,an:.20,av:.45,zona:'cuerpo',min:1.3,clava:.55,rompe:false,ai:.18,clip:['lanzada',1.4,.21]},cerca:{alc:1.4,pre:.30,post:.50,da:0,an:.8,av:.10,zona:'empujon',ai:.14,clip:['shield-oneshot',1,.30]}}};
/** quitarse: segundos, cuándo empieza y acaba lo que no te da, metros, aliento. Con el escudo pesas; con la lanza vas atado a ella: te salvan, pero solo a cuerpo limpio (espada) lo dejas abierto */
export const QUITA={espada:{T:.50,de:.05,a:.36,m:1.45,ai:.19,abre:true},escudo:{T:.60,de:.09,a:.26,m:.95,ai:.27},lanza:{T:.62,de:.08,a:.28,m:1.00,ai:.27}};
/** combo: hasta el tercero; el toque vale desde que el golpe anterior suena hasta RITMO segundos después. Antes, te atropellas */
export const RITMO=.42,TROPIEZA=.30,JUSTO=.26,CRUDO=.13,VUELVE=.50;
export const COGE={agarra:.55,remata:1.25,suelo:1.10,derriba:.75,habla:1.7,aguanta:{hombre:7,muerto:4.5}};
/** a cuántos metros se oye cada cosa. Escala de ciego.js: andar 14, correr 30, grito 26 */
export const SUENA={aire:5,carne:9,escudo:26,hierro:24,cae:12,grito:26,agarra:4,remata:6,habla:7,forcejeo:9};
// ---- quién pega ahora y en qué sitio del círculo espera cada uno (de taller/lucha/corro.mjs) ----
export function corro(){const F=new Map();let libre=0;return{F,/** n = cuántos hay encima. Con uno o dos, de uno en uno; con tres, el segundo entra a contratiempo */
  pide(e,t,n,{descubierto=false}={}){if(F.has(e))return true;const cupo=n>=3?2:1;if(F.size>=cupo)return false;if(F.size&&t-min(...F.values())<.40)return false;if(t<libre&&!descubierto)return false;F.set(e,t);return true},
  suelta(e,t,pausa){if(F.delete(e))libre=max(libre,t+pausa)},libre:v=>libre=v,
  sitio(e,L,b,hueco){const a=atan2(e.x-b.x,e.z-b.z);let g=0;for(const o of L)if(o!==e){const d=ang(a-atan2(o.x-b.x,o.z-b.z));if(abs(d)<hueco)g+=(d>=0?1:-1)*(hueco-abs(d))}return a+cl(g*.9,-.9,.9)}}}
/** enemigos: [{x,z,g,clase,arma,alerta}]. solo: va por su cuenta (golpes sueltos, avisa más y tarda más en volver). alerta:false = no te ha visto: lo mueve otro (las rondas) hasta que alguien llame a N.despierta(e). libre(x,z) = se puede pisar. teme(e) = el fuego no le deja entrar */
export function filo({semilla=1,arma='espada',enemigos=[],vida=VIDA,x=0,z=0,g=0,libre=()=>true,teme=()=>false,dureza=1,/* 0: lanzado a pegar, un corte no lo para (la regla del juego). 1: lo retrasa y se le ve encajarlo. 2: todo acierto le corta el golpe */corta=0}={}){
 let s_=(semilla*2654435761)>>>0||1;const az=()=>{s_^=s_<<13;s_>>>=0;s_^=s_>>>17;s_^=s_<<5;s_>>>=0;return s_/4294967296},en=(a,b)=>a+(b-a)*az();for(let i=0;i<4;i++)az();
 const J={x,z,g,vida,VIDA:vida,arma,aire:1,brazo:1,ac:null,at:0,pre:false,tp:0,inv:0,coge:null,dentro:null,td:0,agach:false,ox:0,oz:0,corre:false,vx:0,vz:0,jadea:false},K=corro();
 const N={t:0,fin:null,suc:[],j:J,E:[],K,cuentas:{toques:0,atropellos:0,aire:0,dados:0,parados:0,justos:0,quitados:0,heridas:0,caidos:0,derribos:0,cogidos:0,maxVez:0}};
 const di=(t,o={})=>N.suc.push({t,...o}),ruido=(q,o=J)=>di('ruido',{x:o.x,z:o.z,R:SUENA[q],tipo:q}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),hacia=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 const nuevo=(o,i)=>{const C=CLASE[o.clase||'muerto'];return{id:i,clase:'muerto',arma:'espada',g:0,alerta:true,vida:C.vida,VIDA:o.vida??C.vida,fase:1,est:o.alerta===false?'ajeno':'mide',t:0,esp:en(.8,1.8),v:0,brazo:0,pierna:0,lee:{},agu:0,ta:-9,forc:0,habla:0,lado:az()<.5?-1:1,...o}};
 N.entra=o=>{const e=nuevo(o,N.E.length);N.E.push(e);return e};enemigos.forEach(N.entra);
 const VIVO=e=>e.est!=='cae'&&e.est!=='huye',PELEA=e=>VIVO(e)&&e.est!=='ajeno',C=e=>CLASE[e.clase],S=e=>SUYA[e.arma];
 /** los que cuentan ahora: vivos, despiertos y cerca */
 N.encima=(R=7)=>N.E.filter(e=>PELEA(e)&&e.est!=='cogido'&&dist(e,J)<R);
 N.despierta=e=>{if(e.est==='ajeno'){e.est='mide';e.t=0;e.esp=en(.5,1.2);di('despierta',{e})}};
 const pon=(e,est,t=0)=>{if(e.est==='ataca'&&est!=='ataca')K.suelta(e,N.t,pausa());if(est!=='abierto')e.furia=false;e.est=est;e.t=0;e.dura=t},pausa=()=>{const n=N.encima().length;return n<=1?en(1.0,1.9):n===2?en(.35,.85):en(.1,.35)};
 /** el que más cerca queda delante: hacia él se vuelve el cuerpo solo. El pulgar que mueve manda más que la distancia */
 const blanco=(R=4.2)=>{let b=null,m=1e9;const hay=hypot(J.ox,J.oz)>.2,a0=hay?atan2(J.ox,J.oz):J.g;for(const e of N.E){if(!VIVO(e)||e===J.coge)continue;const d=dist(e,J);if(d>R)continue;const a=abs(ang(hacia(J,e)-(hay?a0:J.g))),q=d+a*(hay?.7:.9)+(e.est==='suelo'?.6:0)+(e.est==='ajeno'?1.5:0);if(q<m){m=q;b=e}}return b};N.blanco=blanco;
 /** hacia dónde va el pie respecto al enemigo */
 const pie=b=>{if(hypot(J.ox,J.oz)<.2)return'quieto';const a=abs(ang(atan2(J.ox,J.oz)-(b?hacia(J,b):J.g)));return a<.85?'adelante':a>2.2?'atras':'lado'};
 const manoLibre=()=>J.arma==='espada'||J.agach&&J.arma==='escudo';// agachado, el escudo va a la espalda, colgado de su correa
 /** ¿lo tienes de espaldas y sin enterarse? */
 N.espalda=()=>{for(const e of N.E)if(e.est==='ajeno'&&e.clase==='hombre'&&dist(e,J)<1.25&&abs(ang(hacia(J,e)-e.g))<1.0)return e;return null};
 /** segundos hasta el primer golpe que te va a llegar, y de quién (para la música, la cámara y los robots). null = nadie */
 N.amenaza=()=>{let m=null;for(const e of N.E)if(e.est==='ataca'&&!e.hecho){const q=e.pre-e.t;if(dist(e,J)<S(e).alc+1&&(!m||q<m.q))m={q,e}}return m};
 // ---- lo que haces ----
 const acto=(n,o)=>{J.ac={n,at:0,hecho:false,...o};di('acto',{n,...o})};
 const golpe=(k,i)=>{const b=blanco();J.guar=0;/* pegar destapa */if(J.arma==='escudo'&&k==='adelante'&&b&&/abierto|duele|suelo/.test(b.est))k='entra';// ya le has abierto con el escudo: ahora entra el hierro
  let G=GOLPE[J.arma][k];if(J.arma==='lanza'&&b&&dist(b,J)<(G.min||0)&&k!=='lado'){k='cerca';G=GOLPE.lanza.cerca}if(b)J.g=hacia(J,b);const fl=J.aire<.12;J.aire=max(0,J.aire-G.ai);
  const a=k==='adelante'||k==='peso'||k==='quieto'||k==='cerca'?J.g:atan2(J.ox,J.oz),t3=i===3;acto('golpe',{k,i,b,G,fl,pre:G.pre*(fl?1.35:1),post:G.post+(t3?.30:0),da:max(0,(t3&&G.da?2:G.da)-(fl?1:0)),av:{a,m:G.av,t:G.pre},sig:false,trop:0});N.cuentas.toques++;return'golpe'};
 /** el toque del pulgar derecho */
 const esRem=q=>q&&(q.est==='suelo'&&dist(q,J)<1.6||q.jefe&&!q.furia&&q.vida<=2&&q.est==='abierto')&&(J.arma!=='lanza'||dist(q,J)<1.5);
 const remata=q=>{J.g=hacia(J,q);acto('remata',{e:q,dura:COGE.suelo});di('remata_ini',{e:q});return'remata'};
 N.toque=()=>{if(N.fin)return null;const A=J.ac;
  if(J.coge&&!A){J.pre=true;return'pregunta'}
  if(A){if(A.n!=='golpe')return null;
   if(!A.hecho||A.trop){/* antes de que suene el tuyo: te atropellas, y se acabó el encadenar */if(A.trop<2){A.trop++;N.cuentas.atropellos++;di('atropella')}return null}
   if(A.G.zona==='escudazo'&&A.at>=A.pre+.08){const q=blanco(1.75);if(esRem(q))return remata(q)}
   if(A.sig||A.i>=3||A.at-A.pre>RITMO||A.k==='peso'&&J.arma!=='escudo'||A.G.clava&&A.dio)return null;A.sig=true;return'encadena'}
  if(J.agach){const e=manoLibre()&&N.espalda();if(e){J.g=hacia(J,e);e.est='cogido';e.t=0;e.forc=0;J.coge=e;N.cuentas.cogidos++;acto('agarra',{e,dura:COGE.agarra});ruido('agarra');di('agarra',{e});return'agarra'}}
  if(J.dentro&&J.arma==='espada'&&dist(J.dentro,J)<1.5){/* Dioxipo: la izquierda a la mano que lleva el arma, un pie detrás del suyo, y al suelo */const e=J.dentro;J.dentro=null;J.g=hacia(J,e);N.cuentas.derribos++;pon(e,'suelo',2.6);acto('derriba',{e,dura:COGE.derriba});di('derriba',{e});ruido('cae',e);return'derriba'}
  const q=blanco(1.75);if(esRem(q))return remata(q);
  return golpe(pie(blanco()),1)};
 /** mantener (true) y soltar (false). En pelea la página llama con true en cuanto se posa el dedo: así el escudo no espera a los 230 ms de manos. Si era un toque, llama con (false,true) y luego toque() */
 N.mantiene=(si,corto=false)=>{if(N.fin)return false;if(si){if(J.coge){if(J.ac)return false;J.pre=false;acto('remata',{e:J.coge,dura:COGE.remata});ruido('remata');return'acaba'}J.man=true;return true}const era=J.guar;J.man=false;if(corto){/* fue un toque: el escudo subió al posar el dedo y baja sin dar el escudazo */J.guar=0;return false}if(!era||J.coge)return false;J.guar=0;if(J.ac)return false;
  if(J.arma==='espada')return era>.40?golpe('peso',1):null;if(J.arma==='escudo'){J.tsu=N.t;return golpe('peso',1)}return era>.35?golpe('peso',1):null};
 /** deslizar abajo. Devuelve 'agacha' si no hay peligro: entonces lo hace la página, como siempre */
 N.abajo=()=>{if(N.fin)return null;const A=J.ac;if(J.coge&&!A){const e=J.coge;J.coge=null;J.pre=false;pon(e,'mide');e.esp=.9;e.sal=.45;e.alerta=true;acto('empuja',{dura:.45});di('suelta',{e});return'suelta'}
  if(A&&A.n==='golpe'&&A.clavada>0){/* sueltas la lanza donde está y sacas la espada */J.arma='espada';J.ac=null;acto('saca',{dura:.38});di('suelta_lanza',{x:A.b?.x??J.x,z:A.b?.z??J.z});return'suelta_lanza'}
  if(A&&!(A.n==='golpe'&&(A.at<A.pre*.45||A.hecho&&A.at>A.pre+A.post*.55)))return null;if(!N.encima(5).length)return'agacha';
  const q=QUITA[J.arma],b=N.amenaza()?.e||blanco(),hay=hypot(J.ox,J.oz)>.2,a=hay?atan2(J.ox,J.oz):b?hacia(b,J):J.g+PI;/* dos quites seguidos y tropiezas: el segundo tapa menos */const fl=J.aire<.12||N.t-(J.tq??-9)<1.2;J.tq=N.t;J.aire=max(0,J.aire-q.ai);J.guar=0;J.man=false;acto('quita',{q,a,fl,dura:q.T*(fl?1.2:1),haciaEl:b&&abs(ang(a-hacia(J,b)))<.7,av:{a,m:q.m*(fl?.7:1),t:q.T*.8}});if(b)J.g=hacia(J,b);return'quita'};
 N.cambia=a=>{if(!GOLPE[a]||J.ac||J.coge)return false;J.arma=a;J.guar=0;acto('saca',{dura:.45});return true};
 // ---- le das ----
 const frente=(e,o)=>abs(ang(hacia(e,o)-e.g))<.95;
 const tapa=(e,A)=>{const G=A.G,/* preparado, o doliéndose del golpe anterior pero ya tapándose: solo «abierto» es barra libre */listo=e.est==='mide'||e.est==='entra'||e.est==='duele'&&e.agu>=1&&e.t>.18,kk=G.zona==='escudazo'?'escudazo':A.k;if(!listo||!frente(e,J)||G.zona==='empujon')return null;const g=S(e).guarda&&!G.rompe&&A.k!=='lado',l=e.lee[kk]||0,cr=az()<(CRUZA[kk]+l+(e.est==='duele'?.18:0))*C(e).cruza+(J.arma==='lanza'&&dist(e,J)>2.6?.14:0);e.lee[kk]=min(.45,l+LEE);return g||cr?{g}:null};
 /** cómo va a acabar el golpe que ya viaja, y queda dicho: 'hiere', 'para' o null si aún no llega. Lo pide quien lo dibuja, para que se vea entrar el que entra y parar el que para */
 N.sino=A=>{if(!A||A.n!=='golpe'||A.hecho||A.sino)return A?.sino||null;const e=A.b;if(!e||!VIVO(e)||e.est==='ajeno'||dist(e,J)>=A.G.alc+.25)return null;const t=tapa(e,A);A.tapa=t;return A.sino=t?'para':'hiere'};
 const hiere=(e,A)=>{const G=A.G,flojo=A.trop>0,ab=e.est==='abierto'||e.est==='duele'&&e.agu<2;
  {const tp=A.sino&&A.b===e?A.tapa:tapa(e,A);if(tp){const g=tp.g;N.cuentas.parados++;A.post+=.30;A.i=3;di('para_el',{e,con:g?'escudo':'hierro'});ruido(g?'escudo':'hierro',e);if(J.arma==='lanza')/* aparta la punta y se mete dentro */e.dn=2.4;/* te ha parado: le toca a él */if(K.pide(e,N.t,N.encima().length,{descubierto:true}))ataca(e,.88);return}}
  N.cuentas.dados++;A.dio=true;
  if(flojo&&!A.G.da){di('sin_peso',{e});return}
  if(G.zona==='escudazo'||G.zona==='empujon'){const a=J.g,l=G.zona==='empujon'?.9:.30;e.x+=sin(a)*l;e.z+=cos(a)*l;const q=e.est==='ataca'&&!e.hecho?e.pre-e.t:.2;/* con su golpe ya viniendo, el escudazo lo abre; demasiado pronto solo lo retrasa: se echa atrás y vuelve; demasiado tarde, te da igual */if(q>PRONTO&&G.zona==='escudazo'&&corta<2){e.pre+=.12;di('escudazo',{e,abre:false})}else{if(q>=.12)pon(e,'abierto',G.zona==='empujon'?.45:.80);di('escudazo',{e,abre:q>=.12})}ruido('escudo',e);return}
  if(G.zona==='barrido'){if(e.est!=='ataca'||e.hecho||e.pre-e.t>.15){if(az()<(ab?.9:.5)){pon(e,'suelo',1.7);di('barre',{e});ruido('cae',e)}else pon(e,'duele',.4)}return}
  let da=A.da+(ab&&e.est==='abierto'&&(A.k==='adelante'||A.k==='peso')?1:0);if(e.est==='suelo')da+=1;/* atropellado, el brazo va sin el cuerpo detrás: la mitad, y no lo dobla */if(flojo)da*=.5;/* viene lanzado con el arma por delante: le das de refilón */const lanz=e.est==='ataca'&&!e.hecho&&!(G.zona==='brazo'||A.k==='peso'||J.arma==='lanza'&&A.k==='adelante');if(lanz&&frente(e,J))da*=corta?1:.5;/* en la lid no hay corte que no cuente: sin aliento hace menos, pero hace */if(corta)da=max(da,.5);e.vida-=da;e.agu++;e.tg=N.t;
  if(da>0){if(G.zona==='brazo')e.brazo++;if(G.zona==='pierna'){e.pierna++;if(e.pierna===2&&e.vida>0){di('rodilla',{e});pon(e,'suelo',1.9)}}}
  di('hiere',{e,da,zona:G.zona,queda:e.vida,combo:A.i||1});ruido('carne',e);if(G.clava)A.clavada=G.clava+(e.vida<=0?.35:0);
  if(e.vida<=0){cae(e);return}if(e.jefe&&(e.fase||1)<2&&e.vida<=Math.ceil(e.VIDA/2)){e.fase=2;e.agu=0;e.lee={};pon(e,'abierto',1.25);e.furia=true;di('fase2',{e});ruido('grito',e);return}if(flojo)return;if(e.est==='suelo'&&G.zona!=='pierna')return;
  // herido se dobla; pero al segundo seguido, si no estaba abierto, se rehace y contesta
  // lanzado a pegar, un corte en el cuerpo no lo para: te da igual. Lo paran el corte en la mano (pulgar atrás), el tajo de peso y la lanzada entera, si llegan con tiempo
  if(corta&&e.est==='ataca'&&!e.hecho){if(corta>1){pon(e,'duele',.55);return}if(e.pre-e.t>=.10){e.pre+=.32;di('encaja',{e});return}}
  if(e.est==='ataca'&&!e.hecho&&(e.pre-e.t<.12||!(G.zona==='brazo'||A.k==='peso'||J.arma==='lanza'&&A.k==='adelante'))){return}if(e.agu>2||e.agu===2&&e.est!=='abierto'&&az()<C(e).rehace){e.agu=0;if(K.pide(e,N.t,N.encima().length,{descubierto:true})){ataca(e,.80);di('rehace',{e});return}atras_(e)}
  if(e.est!=='abierto'||e.dura-e.t<.35)pon(e,'duele',.48)};
 const atras_=e=>{pon(e,'mide');e.esp=en(.4,.9);e.sal=.45};
 const cae=e=>{pon(e,'cae');e.vida=0;N.cuentas.caidos++;di('cae',{e,clase:e.clase});ruido('cae',e);if(e.clase==='muerto')return;for(const o of N.E)if(o!==e&&PELEA(o)&&o.clase==='hombre'){o.esp+=en(.6,1.4);if(!N.E.some(p=>p!==o&&PELEA(p))&&o.vida<=1){pon(o,'huye');di('huye',{e:o})}}};
 // ---- te dan ----
 const ataca=(e,r=1)=>{const q=S(e),w=az(),n=e.solo?'golpe':e.jefe?(e.fase>=2?w<.36?'golpe':w<.74?'doble':'carga':w<.76?'golpe':'carga'):w<.55?'golpe':w<.80?'doble':'carga';/* e.solo: el que va solo pega de uno en uno y se lo piensa; contra ese se aprende */e.est='ataca';e.t=0;e.hecho=false;e.n=n;e.seg=0;e.reb=0;const de=abs(ang(hacia(J,e)-J.g))>1.15;/* si no lo ves, avisa más y suena */e.pre=q.avisa*C(e).aviso*r*(n==='carga'?1.35:1)*(1+.18*min(2,e.brazo))*en(.94,1.06)/dureza*(e.solo?1.15:1)+(de?.25:0);if(e.jefe)e.pre=max(.68,e.pre*(e.fase>=2?.93:1));const f=N.E.find(o=>o!==e&&o.est==='ataca'&&!o.hecho);if(f)/* dos brazos en alto a la vez: el segundo cae justo cuando acabas de quitarte del primero. Es la señal de irse */e.pre=max(.66*C(e).aviso,f.pre-f.t+en(.36,.52));e.av0=0;di('avisa',{e,n,pre:e.pre,detras:de});N.cuentas.maxVez=max(N.cuentas.maxVez,N.E.filter(o=>o.est==='ataca').length)};
 const pega=e=>{const q=S(e),d=dist(e,J),a=hacia(J,e),fr=abs(ang(a-J.g)),A=J.ac;e.hecho=true;
  if(d>q.alc+.15||d<q.min*.8||abs(ang(hacia(e,J)-e.g))>.7){di('falla',{e});ruido('aire',e);return}
  if(J.inv>0)return;if(A&&A.n==='quita'&&A.at>=A.q.de&&A.at<=A.q.a*(A.fl?.58:1)){N.cuentas.quitados++;di('quitado',{e});ruido('aire',e);if(A.at<JUSTO+.04&&A.q.abre&&!A.fl){/* por los pelos: pasa de largo */N.cuentas.justos++;e.n='golpe';e.pasa=true;if(A.haciaEl)J.dentro=e,J.td=.9;di('justo',{e})}return}
  if(J.coge){/* el cuerpo que sujetas va por delante */if(fr<.8){const o=J.coge;o.vida-=1;di('le_da_al_suyo',{e,o});if(o.vida<=0){J.coge=null;J.ac=null;cae(o)}return}}
  if(J.arma==='escudo'){const s=N.t-(J.tsu??-9);if(A&&A.n==='golpe'&&A.G.zona==='escudazo'&&fr<.95&&s<JUSTO){N.cuentas.justos++;e.n='golpe';e.pasa=true;J.aire=min(1,J.aire+.16);J.brazo=min(1,J.brazo+.20);di('justo',{e});ruido('escudo',e);return}
   if(J.guar&&fr<1.12){const c=(e.n==='carga'?.42:.24);J.brazo-=c;J.aire=max(0,J.aire-.04);N.cuentas.parados++;if(e.n!=='doble'||e.seg)e.reb=.35;/* el arma rebota en el bronce: tarda más en recogerla */di('para_tu',{e,brazo:J.brazo});ruido('escudo');empuja(a+PI,e.n==='carga'?.5:.22);if(J.brazo<=0){J.brazo=.25;J.guar=0;J.man=false;acto('vencido',{dura:1.0});di('vencido')}return}}
  duele(e,a)};
 const empuja=(a,m)=>{const X=J.x+sin(a)*m,Z=J.z+cos(a)*m;if(libre(X,Z)){J.x=X;J.z=Z}};
 const duele=(e,a)=>{J.vida--;N.cuentas.heridas++;const f=e.n==='carga';J.inv=f?1.9:1.15;J.guar=0;J.man=false;J.dentro=null;if(J.coge){const o=J.coge;J.coge=null;pon(o,'mide');o.esp=.8}acto(f?'al_suelo':'duele',{dura:f?1.25:.52});empuja(a+PI,f?.8:.35);di('herida',{x:J.x,z:J.z,a:a+PI,vida:J.vida,por:e.arma,e});ruido('carne');if(J.vida<=0){N.fin='cae';N.tfin=N.t;di('fin',{f:'cae'})}};
 // ---- tu cuerpo, un paso ----
 const mio=(dt,e)=>{J.ox=e?.ox||0;J.oz=e?.oz||0;J.corre=!!e?.corre;if(e&&'agach'in e)J.agach=!!e.agach;if(e&&e.x!==undefined){J.x=e.x;J.z=e.z}
  J.inv=max(0,J.inv-dt);if(J.dentro&&(J.td-=dt)<=0)J.dentro=null;/* el brazo del escudo no espera al de la espada: dado el golpe, mantener ya te cubre. Atropellado, no */if(J.arma==='escudo'&&J.man&&J.ac?.n==='golpe'&&J.ac.hecho&&!J.ac.trop&&!J.ac.sig&&J.ac.at>J.ac.pre+VUELVE)J.ac=null;const A=J.ac,nada=!A,cer=N.encima(5).length;/* con varios encima no se recupera el aliento: ahí se pierden las peleas largas */J.aire=min(1,J.aire+dt*(nada?J.guar?.09:J.corre?.02:.20:.03)*(cer>2?.32:cer>1?.72:1));/* cubrirse cansa el brazo; sostener la lanza en alto, mucho más */J.brazo=min(1,J.brazo+dt*(J.guar?J.arma==='lanza'?-.17:-.035:.16));if(J.guar&&J.brazo<=0){J.brazo=.25;J.guar=0;J.man=false;if(!J.ac)J.ac={n:'vencido',at:0,dura:.8};di('vencido')}if(J.aire<.14&&!J.jadea){J.jadea=true;di('sin_aliento')}else if(J.aire>.45)J.jadea=false;
  J.vx=J.vz=0;const L=hypot(J.ox,J.oz)||1;
  if(A){A.at+=dt;if(A.av&&A.at<=A.av.t+dt){const v=A.av.m/A.av.t;J.vx=sin(A.av.a)*v;J.vz=cos(A.av.a)*v}
   if(A.n==='golpe'){if(!A.hecho&&A.at>=A.pre){A.hecho=true;const{G}=A;let k=0;const L_=N.E.filter(o=>VIVO(o)&&o!==J.coge&&dist(o,J)<G.alc+(A.sino&&o===A.b?.25:0)/* si el golpe ya iba a dar y la escena lo ha enseñado, un palmo que se eche atrás no lo salva */&&dist(o,J)>=(G.min||0)*.9&&abs(ang(hacia(J,o)-J.g))<G.an).sort((p,q)=>(p===A.b?-9:0)-(q===A.b?-9:0)+dist(p,J)-dist(q,J));
      for(const o of L_.slice(0,G.zona==='barrido'||G.zona==='empujon'?3:1)){if(o.est==='ajeno'){o.vida-=2;N.despierta(o);if(o.vida<=0){cae(o);k++;A.dio=true;continue}}hiere(o,A);k++}if(!k){N.cuentas.aire++;A.post+=.22;di('al_aire');ruido('aire')}}
     else if(A.clavada>0&&A.at>A.pre+.1){A.clavada-=dt;A.post+=dt}
     const fin=A.pre+A.post+A.trop*TROPIEZA;/* el siguiente golpe arranca en cuanto el brazo ha vuelto a medias */if(A.sig&&A.at>=A.pre+max(CRUDO,A.post*.45)){const q=blanco(1.75);if(esRem(q))remata(q);else golpe(pie(blanco()),A.i+1)}else if(A.at>=fin)J.ac=null}
   else if(A.at>=A.dura){J.ac=null;if(A.n==='remata'){const o=A.e;J.coge=J.coge===o?null:J.coge;J.aire=min(1,J.aire+.35);cae(o);di('remate',{e:o})}}
   else if(A.n==='remata'&&A.e.est!=='cogido'){A.e.t=min(A.e.t,A.e.dura-.4)}}
  else{const am=J.guar>0&&N.amenaza(),b=am&&abs(ang(hacia(J,am.e)-J.g))<1.7?am.e:blanco(5.5);// el escudo se vuelve solo hacia el golpe que ve venir; hacia el que no ve, lo llevas tú con el pulgar. En guardia mira al enemigo y anda de lado; corriendo, no
   J.guar=J.man&&!J.coge?(J.guar||0)+dt:0;if(!J.man)J.guar=0;const mv=hypot(J.ox,J.oz)>.05;let v=mv?J.coge?.65:J.guar?VG:J.corre?VR:J.agach?.8:VA:0;J.vx=J.ox/L*v;J.vz=J.oz/L*v;const a=b&&(J.coge||!J.corre&&!J.agach)?hacia(J,b):mv?atan2(J.ox,J.oz):J.g,w=(/* con uno cogido giras despacio: a uno lo mantienes delante, a dos no */J.coge?1.6:J.arma==='lanza'?J.guar?1.5:3.0:J.guar?2.6:4.6)*dt;J.g=ang(J.g+cl(ang(a-J.g),-w,w))}
  if(!(e&&e.x!==undefined)){const X=J.x+J.vx*dt,Z=J.z+J.vz*dt;if(libre(X,Z)){J.x=X;J.z=Z}}
  // el que tienes cogido
  const o=J.coge;if(o){o.x=J.x+sin(J.g)*.45;o.z=J.z+cos(J.g)*.45;o.g=J.g;if(!J.ac){o.forc+=dt/COGE.aguanta[o.clase]*(J.pre?1.25:1)*(o.vida<o.VIDA?.8:1);if(J.pre){o.th=(o.th||0)+dt;if(o.th>COGE.habla){o.th=0;J.pre=false;o.habla++;ruido('habla');di('pregunta',{e:o,n:o.habla})}}if(o.forc>.7&&!o.av7){o.av7=true;di('forcejea',{e:o})}if(o.forc>=1){J.coge=null;pon(o,'mide');o.esp=.7;o.alerta=true;acto('duele',{dura:.5});di('se_suelta',{e:o});ruido('grito',o)}}}};
 // ---- ellos, un paso ----
 const suyo=(e,dt,n,L)=>{e.t+=dt;if(e.agu&&N.t-(e.tg||0)>1.5)e.agu=0;const q=S(e),c=C(e),d=dist(e,J),a=hacia(e,J),lento=(e.pierna?.6:1);
  const gira=w=>{e.g=ang(e.g+cl(ang(a-e.g),-w*dt,w*dt))},mueve=(b,v)=>{e.v=v;/* si hay una piedra en medio, la rodea */for(const w of[0,.7*e.lado,1.4*e.lado,-.7*e.lado,-1.4*e.lado]){const X=e.x+sin(b+w)*v*dt,Z=e.z+cos(b+w)*v*dt;if(libre(X,Z)){e.x=X;e.z=Z;return}}};e.v=0;
  if(e.est==='mide'){gira(3.2);e.esp-=dt;if(e.sal>0){e.sal-=dt;mueve(a+PI,1.9);return}
   const te=teme(e);e.dn=max(0,(e.dn||0)-dt);const la=J.arma==='lanza',R=te?q.R+1.6:la?(e.dn>0?max(1.2,q.min+.2):max(q.R,3.5)):q.R,b=K.sitio(e,L,J,n>=3?1.75:n===2?1.8:0)+(n===1?.35*e.lado:0),tx=J.x+sin(b)*R,tz=J.z+cos(b)*R,l=hypot(tx-e.x,tz-e.z);if(l>.2)mueve(atan2(tx-e.x,tz-e.z),min(l*2.2,d>R+2?c.entra*1.05:c.anda)*lento);
   // la punta por delante: de frente no entra
   const A=J.ac,desc=A&&(A.n==='golpe'&&A.hecho&&(A.b!==e||A.trop||!A.dio)||A.n==='remata'||A.n==='derriba'||A.n==='vencido');if(!te&&(e.esp<=0||desc&&(n>1||A.trop)&&e.esp<.9)&&d<R+1.6&&!(J.coge&&e.clase==='hombre'&&abs(ang(hacia(J,e)-J.g))<.9)&&K.pide(e,N.t,n,{descubierto:!!desc})){e.est='entra';e.t=0}return}
  if(e.est==='entra'){gira(4);const pin=J.arma==='lanza'&&J.guar>.2&&abs(ang(hacia(J,e)-J.g))<.38;if(pin&&d<2.55&&d>1.3){/* se topa con la punta: o se la clava, o la aparta con el arma y se mete. Cada vez la aparta mejor */if(az()<dt*1.6){const l=e.lee.punta||.25;e.lee.punta=min(.85,l+.2);if(az()<l){di('aparta',{e});ruido('hierro',e);e.dn=2.4;J.brazo-=.2;ataca(e,.85);return}e.vida-=1;di('se_clava',{e,queda:e.vida});ruido('carne',e);K.suelta(e,N.t,pausa());if(e.vida<=0)cae(e);else pon(e,'duele',.7);return}if(e.t>1.1){K.suelta(e,N.t,pausa());e.est='mide';e.t=0;e.esp=en(.5,1.1);e.lado*=-1}mueve(a+PI/2*e.lado,1.6*lento);return}
   if(d>q.alc-.1){mueve(a,c.entra*lento);if(e.t>2.6){K.suelta(e,N.t,.3);e.est='mide';e.t=0;e.esp=en(.4,1)}}else if(d<q.min){mueve(a+PI,1.5);if(e.t>.5){e.n='golpe';if(d<q.min&&e.t>1.4){K.suelta(e,N.t,.3);atras_(e)}}}else ataca(e);return}
  if(e.est==='ataca'){if(!e.hecho){const f=e.pre-e.t;if(f>.22)gira(3.4);/* se echa encima al final; la carga, más */if(f<.34&&f>0&&e.av0<(e.n==='carga'?1.1:q.av)&&d>.75){const v=(e.n==='carga'?1.1:q.av)/.34;e.av0+=v*dt;mueve(e.g,v)}if(e.t>=e.pre)pega(e)}
   else if(e.n==='doble'&&!e.seg&&!e.pasa){if(e.t>e.pre+.12){e.seg=1;e.hecho=false;e.pre=e.t+.46*c.aviso;e.av0=q.av*.4;di('avisa',{e,n:'segundo',pre:.46*c.aviso,detras:false})}}
   else if(e.pasa){e.pasa=false;pon(e,'abierto',e.jefe?1.35:1.15)}else if(e.t>e.pre+q.recoge*(e.n==='carga'?1.35:1)+(e.reb||0)){pon(e,'mide');e.esp=en(.7,1.7)*(e.solo?1.6:1)*(e.jefe&&e.fase>=2?.76:1)/(n>2?2.1:n>1?1.35:1);if(J.arma==='lanza'&&!q.min){/* se ha metido dentro de tu punta: se te pega */e.dn=2.4;e.esp*=.6}if(az()<.35)e.lado*=-1}return}
  if(e.est==='duele'||e.est==='abierto'||e.est==='suelo'){if(e.est==='duele'&&e.t<.2)mueve(a+PI,1.1);if(e.t>=e.dura){const s=e.est;if(e.clase==='hombre'&&e.vida<=1&&n===1&&az()<.5){pon(e,'huye');di('huye',{e});return}pon(e,'mide');e.esp=s==='suelo'?.5:en(.25,.8);if(s==='abierto'||az()<.5)e.sal=.35}return}
  if(e.est==='huye'){mueve(a+PI,3.0*lento)}};
 /** un paso de tiempo. e = {ox,oz,corre,agach} lo que piden las manos, y {x,z} si el cuerpo ya lo ha movido la página. Lo que quiere avanzar el golpe queda en j.vx, j.vz */
 N.paso=(dt,e)=>{N.t+=dt;N.suc.length=0;if(N.fin)return N;mio(dt,e);const L=N.encima(12),n=N.encima().length;for(const o of N.E)if(o.est!=='ajeno'&&o.est!=='cogido'&&o.est!=='cae')suyo(o,dt,n,L);
  // no se pisan
  for(let i=0;i<L.length;i++){const p=L[i];for(let k=i+1;k<L.length;k++){const o=L[k],d=dist(p,o);if(d<.75&&d>1e-3){const m=(.75-d)/2/d,X=(p.x-o.x)*m,Z=(p.z-o.z)*m;p.x+=X;p.z+=Z;o.x-=X;o.z-=Z}}const d=dist(p,J);if(d<.62&&d>1e-3&&p.est!=='suelo'){const m=(.62-d)/d;p.x+=(p.x-J.x)*m;p.z+=(p.z-J.z)*m}}
  for(const k of K.F.keys())if(k.est!=='entra'&&k.est!=='ataca')K.suelta(k,N.t,pausa());
  if(!N.fin&&N.E.length&&N.E.every(o=>!VIVO(o)))N.fin='quedas',N.tfin=N.t,di('fin',{f:'quedas'});return N};
 return N}
