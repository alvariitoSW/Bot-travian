// EL MUERTO DE GUARDIA: la primera pelea del juego con la lid. Uno solo, de noche, en la playa. Un minuto, suelto: no toca la partida.
//   armas → acecho → duelo → fuera.   Si te tumba: cae → acecho otra vez.
//   Es el motor de cap-lid.js con otro guion. Quién es él: lid-muerto.js. La luz: lid-noche.js. Aquí, solo qué pasa y cuándo.
//   LA CÁMARA DE FUERA (la pone quien lleve al soldado visto por detrás). ctx.fuera, un objeto con:
//     armas(J,xs,as)       llegas al compañero caído. xs y as: la espada y el escudo en el suelo (.o es la malla). Si no está, las armas se cogen desde los ojos
//     entra(J)             empieza la parte de fuera: J={x,z,g} es dónde estás. Los brazos de la lid ya no se ven
//     paso(dt,m,J,E)       cada cuadro de fuera: mueve al soldado, coloca M.cam y deja en J.x, J.z, J.g dónde ha quedado. E={x,z,g,est} es él
//     dentro(seg)          la cámara se mete en los ojos (el camino lo hace esta hoja): en esos segundos hay que ir apagando el cuerpo
//     coge()               (solo con armas) devuelve true cuando ya las tiene en la mano
//     sale(J)              ha caído: vuelve la parte de fuera. Solo hay que poner M.cam en su sitio en paso(): el camino desde los ojos lo hace esta hoja
//     acaba(t)             devuelve true cuando la salida ha terminado · tira()
//     tras(k,dentro)       (opcional) con la cámara ya puesta: k, de 0 a 1, por dónde va el camino a los ojos (dentro) o de vuelta. Ahí se abre la lente y se apaga el cuerpo
//     cam, s, gira, rueda, agacha, arriba, toque, mesa({suena,P,O})   (opcionales) mandos y sonido mientras se ve desde fuera. J.v y J.agach: a qué velocidad vas y si vas agachado
//   La de verdad es lid-fuera.js, y se pone sola. Con ctx.fuera=null se juega entera desde los ojos, y así se prueba.
import {Vector3} from 'three';import {cl,ss} from './terreno.js';import {lid,piezas} from './cap-lid.js';import {campo} from './lid-campo.js';import {NOCHE} from './lid-noche.js';import {MUERTO,REGLAS} from './lid-muerto.js';import {ALTO} from './lid-vista.js';
const {sin,cos,PI,hypot,atan2,abs,max,min}=Math,ang=a=>atan2(sin(a),cos(a)),a_=new Vector3();
const GENTE={hombres:[MUERTO,null,null,null],gente:false};
/** dónde está de guardia, a cuánto te ve y a cuánto te oye correr; y lo que tarda la cámara en entrar en los ojos y en salir */
export const PUESTO={x:0,z:-8.2,ve:4.3,oye:6.5,entra:.65,sale:.9};
export const FASES_G=['armas','acecho','duelo','fuera'];
export const GUARDIA={nombre:'El muerto de guardia',grupo:'aparte',obra:true,foto:{v:'45 50 40 46 clara clara #4d5970 #4f5b71 #162035',a:'45 50 47 44 clara clara #4c586d #4a566c #151d30'},tapa:'agua',mientras:'Alguien sigue de guardia.',linea:'',prueba:true,muda:true,ayuda:['Izquierdo: andar. Derecho: toca, golpear · mantén, cubrirte · desliza abajo, apartarte.','W A S D, moverte · clic, golpear · botón derecho, cubrirte · C, apartarte.'],abre:.01,aa:false,exige:1/25,suelo:540,donde:()=>'lid noche',sitio:c=>campo({calidad:c,luz:NOCHE}),atrezo:[async(M,cede,lee)=>{M.previo={...M.previo,lid:await piezas(M,{lee,cede,...GENTE}),fuera:await (await import('./lid-fuera.js')).fuera({M,lee})};return[]}],luego:()=>null,crea:guardia};
export async function guardia(ctx){const{M,lee}=ctx,fuera=ctx.fuera===undefined?M.previo?.fuera||await(await import('./lid-fuera.js')).fuera({M,lee}):ctx.fuera;if(M.previo)M.previo.fuera=null;return lid(Object.assign(Object.create(ctx),GENTE,{guion,fuera}))}
function guion({ctx,W,O,S,F,P,M,BR,TX,X,limpio,di}){const{xs,as,R1}=X,FU=ctx.fuera||null,puesto=()=>({x:PUESTO.x,z:PUESTO.z,g:0,alerta:false,...REGLAS}),tu={x:0,z:.4,g:PI,reglas:{dureza:.78,corta:1,vida:4}};
 return{primera:'armas',enemigos:[puesto()],tu,
  fases(K){const{G,ST,AZ,una,va,suena,ante,pelea,lente,C}=K;let dentro=!FU,vez=0;if(FU){/* mientras se ve desde fuera, los dedos son de quien lleva esa cámara */const de=n=>{const f0=C[n];C[n]=(...x)=>dentro?f0?.(...x):FU[n]?.(...x)};for(const n of['gira','rueda','agacha','arriba'])de(n);C.abajo=(f=>()=>dentro?f():FU.agacha?.())(C.abajo);Object.defineProperty(C,'cam',{get:()=>dentro?W:FU.cam||W});Object.defineProperty(C,'s',{get:()=>dentro?undefined:FU.s});FU.mesa?.({suena,P,O})}/* la cámara de fuera se guarda: la de los ojos se coloca después, en cada cuadro */const cf={p:new Vector3(),q:M.cam.quaternion.clone?.(),ya:false,t:9,p0:new Vector3(),q0:M.cam.quaternion.clone?.()},fuera=(dt,m)=>{cf.t+=dt;FU.paso(dt,m,K.J,K.E);cf.p.copy(M.cam.position);cf.q?.copy?.(M.cam.quaternion);cf.ya=true};
   const brazos=v=>{if(BR.o)BR.o.visible=v},ojos=()=>{O.parpado=1;O.negro=0;O.borr=O.doble=O.gris=0;O.casco=0;O.luz=1;O.hondura=1;O.estela=1;W.mareo=0;S.ahoga(0);S.corazon(0);S.batalla(0)};
   /** de guardia: mira el mar, a un lado y a otro */
   const vigila=()=>{const E=K.E;if(E.est==='ajeno')E.g=.75*sin(G.t*.42+1.2)};
   /** de los ojos a la cámara de fuera, sin corte (o de golpe, si está todo negro) */
   const sal=(corte=false)=>{/* si ya se veía desde fuera (al acabar de coger las armas), sigue valiendo esa cámara: si no, un cuadro entero salía desde dentro de su cabeza */cf.ya=corte&&!dentro&&cf.ya;dentro=false;cf.t=corte?9:0;cf.p0.copy(M.cam.position);cf.q0?.copy?.(M.cam.quaternion);brazos(false)};
   const ENTRA={
    armas(){ojos();dentro=!FU?.armas;W.pon(PI);W.libre=false;ST.espada=ST.escudo=false;ST.sangre=0;ST.gesto=null;R1.e=K.E;R1.pon(K.E.x,K.E.z,K.E.g);R1.ve(true);R1.calma=true;G.cogio=0;const g=K.J.g;
     ante(1.30,.24,.03,g,xs.o.position);xs.o.rotation.set(PI/2-.10,g-.62,0,'YXZ');xs.o.visible=true;ante(1.15,-.47,.098,g,as.o.position);as.o.rotation.set(PI/2-.20,g-.5,-1.55,'YXZ');as.o.visible=true;K.cama();AZ.echa(xs.o,-.11,xs.punta?.[0]??.6);
     if(FU?.armas){brazos(false);FU.armas(K.J,xs,as)}else{ST.gesto='mano';ST.u=0;W.rueda([[0,{alto:ALTO,pit:-.10,rol:0,yaw:0,del:0}],[.9,{pit:-.16}],[1.9,{pit:-.68,yaw:-.12}],[12,{pit:-.66}]],{suave:0,mira:.6})}},
    acecho(){ojos();ST.gesto=null;ST.espada=ST.escudo=true;ST.bajo=0;W.libre=true;W.resp=.35;R1.calma=true;if(vez++){/* otra vez: él vuelve a su puesto y tú a tu sitio *//* cada vez que te tumba, él afloja un poco: es la primera pelea */K.nueva([puesto()],{...tu,reglas:{...tu.reglas,dureza:max(.25,tu.reglas.dureza-.2*(vez-1)),vida:tu.reglas.vida+vez-1}});R1.pon(K.E.x,K.E.z,K.E.g);R1.ve(true);W.pon(PI)}
     if(FU){sal(vez>1||!!FU.armas);FU.entra?.(K.J)}else di(TX('Acércate despacio.','Acércate despacio.'),3200)},
    duelo(){const E=K.E;K.N.despierta(E);E.esp=.5;R1.calma=false;W.libre=false;G.pel=0;G.cor=0;if(FU&&!dentro){dentro=true;W.pon(K.J.g);W.viene(PUESTO.entra);FU.dentro?.(PUESTO.entra)}suena('resopla',1,R1.punto('cabeza',a_))},
    cae(){W.libre=false;K.N.mantiene(false,true);G.man=false;suena('cuerpo_barro',1);W.rueda([[0,{alto:ALTO,pit:-.05,rol:0,del:0}],[.55,{alto:.34,pit:.22,rol:.7,del:-.3},'c'],[1.6,{alto:.30,pit:.30,rol:.78}]],{suave:.1,mira:.2})},
    fuera(){W.libre=true;S.batalla(0);if(FU){sal();FU.sale?.(K.J)}}};
   const PASO={
    armas(dt,m){vigila();if(FU?.armas){fuera(dt,m);if(FU.coge?.())va('acecho');return dt}
     O.foco+=((W.p.distanceTo?.(xs.o.position)??1.5)-O.foco)*(1-Math.exp(-dt*7));una('p',1.6,()=>{if(!G.cogio)di(TX('Toca: coge sus armas','Clic: coge sus armas'),2800)});una('auto',5,()=>G.cogio||=1);
     if(G.cogio===1&&G.t>1.5){G.cogio=2;G.tk=G.t;G.px=K.J.x;G.pz=K.J.z;ST.gesto='coge';ST.u=0;AZ.agacha();ST.tirada=xs.o;ST.tirado=as.o;suena('barro',.6)}
     if(G.cogio===2){const q=G.t-G.tk,k=.67*ss(0,.95,q),J=K.J,u=ST.u=cl(q/2.5);J.x=G.px+sin(J.g)*k;J.z=G.pz+cos(J.g)*k;ST.blanco=u<.40?xs.o.position:null;ST.bajo=AZ.peso(q);AZ.barro(q,xs.o,as.o,P,suena);
      if(u>=.70&&as.o.visible){as.o.visible=false;ST.escudo=true;suena('coge',.6,as.o.position)}if(u>=.40&&xs.o.visible){xs.o.visible=false;ST.espada=true;suena('coge',.8);suena('hierro',.25)}
      if(q>=3.15){ST.bajo=0;ST.gesto=null;ST.tirada=ST.tirado=null;W.suelta(.5);va('acecho')}}return dt},
    acecho(dt,m){vigila();const N=K.N,J=N.j,E=K.E;let D=dt;if(FU){fuera(dt,m);J.vx=J.vz=0}else{/* aún no te ha visto: andas libre, a paso corto */N.paso(dt,{ox:(m?.ox||0)*.75,oz:(m?.oz||0)*.75,corre:!!m?.corre});for(const q of N.suc)K.suceso(q);if(abs(m?.ox||0)+abs(m?.oz||0)>.2)J.g=ang(J.g+ang(atan2(E.x-J.x,E.z-J.z)-J.g)*(1-Math.exp(-dt*1.6)));O.foco+=(hypot(E.x-J.x,E.z-J.z)-O.foco)*(1-Math.exp(-dt*4))}
     const l=hypot(E.x-J.x,E.z-J.z),v=FU?J.v||0:hypot(J.vx||0,J.vz||0),cara=abs(ang(atan2(J.x-E.x,J.z-E.z)-E.g))<1.15;
     if(E.est!=='ajeno'||l<PUESTO.ve*(cara?1:.6)||m?.corre&&v>1.6&&l<PUESTO.oye)va('duelo');return D},
    duelo(dt,m){if(FU){/* los brazos salen cuando los ojos ya casi han llegado */brazos(G.t>PUESTO.entra*.70);if(G.t<PUESTO.entra)FU.sigue?.(dt);/* y suben desde abajo: aparecer ya en guardia era un parpadeo */if(G.t<1.1)ST.bajo=1.05*(1-ss(PUESTO.entra*.70,1.0,G.t))}una('p',.7,()=>di(TX('Mantén: cúbrete','Botón derecho: cúbrete'),3400));una('p2',9,()=>K.E.est!=='cae'&&di(TX('Para el golpe y responde.','Para el golpe y responde.'),3200));if(vez>1&&G.t>14/vez)K.E.vida=min(K.E.vida,1);const D=pelea(dt,m),N=K.N,E=K.E;
     if(E.est==='cae'){una('cae',G.t,()=>{G.tc=G.t;G.ts=0;di('',1)});const q=G.t-G.tc;ST.bajo=(R1.peso?1.1:.62)*ss(.35,1.3,q);if(R1.peso)W.alto=ALTO-.20*ss(.55,1.6,q);if(q>2.6&&(G.ts||q>4)){W.alto=ALTO;va('fuera')}}
     else if(N.fin==='cae')va('cae');return D},
    cae(dt){O.negro=ss(1.3,2.0,G.t);O.borr=.8*ss(.3,1.2,G.t);if(G.t>2.6)va('acecho');return dt},
    fuera(dt,m){const J=K.J;R1.calma=false;if(FU){fuera(dt,m);if(!(FU.acaba?FU.acaba(G.t):G.t>3))return dt}else{ST.bajo=max(ST.bajo||0,.74*ss(0,.8,G.t));if(G.t<4)return dt}
     una('fin',0,()=>{G.fin=true;ctx.fin?.('El muerto de guardia','',TX('Toca: otra vez','Clic: otra vez'),()=>ctx.va?.('guardia',{sin:1}))});return dt}};
   return{ENTRA,PASO,tras(){if(!dentro&&cf.ya){/* al salir no hay corte: va de los ojos a la de fuera */const k=ss(0,PUESTO.sale,cf.t);M.cam.position.lerpVectors(cf.p0,cf.p,k);if(cf.q)M.cam.quaternion.slerpQuaternions(cf.q0,cf.q,k)}if(FU?.tras)FU.tras(dentro?G.f==='duelo'?cl(G.t/PUESTO.entra):1:cl(cf.t/PUESTO.sale),dentro)},toque(f){if(f==='armas'){G.cogio||=1;FU?.toque?.();return true}if(f==='acecho'||f==='fuera'||f==='cae')return false},
    /** para pruebas: 'acecho', 'duelo' o 'fuera' como si se hubiera llegado jugando */
    salta(f){xs.o.visible=as.o.visible=false;W.suelta(.01);R1.e=K.E;R1.ve(true);if(f==='duelo'){va('acecho');const J=K.J;J.z=PUESTO.z+3.4}va(f)}}}}}
