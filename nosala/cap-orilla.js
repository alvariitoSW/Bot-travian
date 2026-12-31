// Capítulo: la orilla. Abres los ojos en la arena; el mar ha dejado cosas por la playa. Beber, comer, hacer un fuego, pescar en la poza y subir por la rampa. Las reglas están en dia.js; aquí, dónde despiertas, qué se dice y cuándo.
import {aprende} from './pistas.js';import {dia} from './dia.js';import {despierta} from './despierta.js';import {ambienta} from './pasea.js';import {ss} from './terreno.js';import {guia} from './guia.js';import {COSAS} from './cosas.js';import {faena} from './faena.js';import {cercaPino} from './pino.js';/* [obra] */
const {hypot,exp}=Math;
export async function orilla(X){const{M,E,so,lee,T:T_,op={}}=X,A=M.CALA,v=E.vueltas||0,otra=E.en==='orilla';if(!otra){E.en='orilla';E.cogido=[];E.fuegoDia=false}
 // cada partida y cada vuelta: otro sitio donde despertar y otros restos. La primera de todas, siempre el mismo, que es el que mejor se ve
 const s0=E.semilla+v*31,n=A.llegadas.length,de=A.llegadas[v||E.partidas?(s0>>2)%n:0];A.hoguera??=M.HOGUERA;const quita=cercaPino(M);/* [obra] */A.baraja?.(s0);A.huellas?.(A.llegadas.indexOf(de));A.muescas?.(33+v);
 const C=await dia({guia:1,M,lee,so,E,B:X.B,semilla:s0,desde:de,di:(t,ms)=>X.voz(t,ms),avisa:X.di,mas:[C=>faena(C,X)]}),s=C.s,D=despierta(M,s,C.cam,{so,cu:C.so,corto:!!(v||otra),mojado:!otra});let t=0,ts=0,vi=0,sal=0;const F=C.mas[0];await F.listo;// [obra]
 const foco=()=>C.so.o.position,B=C.bolsa,p=(k,...a)=>X.pista('o_'+k,...a);let an=0,mi=0;/* lo que lleva andado, y si ha movido la vista */
 // hacia dónde sopla el viento cuando te paras: agua, comida, leña y yesca, y la rampa
 const falta=k=>!B.hay(k)&&!B.hay('haz')&&!B.hay('balsa')?C.cerca(q=>q===k):null,G=guia(M,so,{cam:C.cam,meta:()=>!E.bebio?A.cuenco:!E.comio?(B.lista.some(q=>COSAS[q.k]?.come)?null:C.cerca(k=>COSAS[k]?.come)||[A.charca.x,A.charca.z]):C.fuego.est==='nada'&&(falta('rama')||falta('yesca'))||A.salida});
 // lo que se explica: cuando hace falta y mientras la hace. Detrás del texto, hasta cuándo es verdad (si no se dice, mientras se siga pidiendo) y cuándo está ya sabido (pistas.js)
 const pistas=()=>{const d=C.delante()?.k,f=C.fuego;
  if(C.manta.abierta){const q=C.manta.pista?.();/* [obra] */if(q)p('m_'+q[0],q[1],q[2]);else if(C.manta.est==='puesta'&&!C.manta.trabaja())B.lista.length?p('junta','Toca una cosa y luego otra: las coge para trabajarlas.','Pulsa una cosa y luego otra: las coge para trabajarlas.',null,()=>C.manta.trabaja()):p('vacia','No llevas nada. Toca fuera para cerrar.','No llevas nada. B: cerrar.');return}
  if(C.pesca?.activa){X.aprende?.('o_poza');p('pesca','Quieto: deja que se acerquen. Toca un pez para golpear.','Quieto: deja que se acerquen. Apunta y pulsa.');return}
  {const q=F.pista();if(q&&p(...q))return;if(F.ocupado)return}if(F.H.cl==='lanza'&&s.v>.5&&p('tira','Mantén para apuntar. Suelta y la tiras.','Mantén el botón derecho para apuntar. Suelta y la tiras.',()=>F.H.cl==='lanza'))return;// [obra]
  if(f.est==='chispa'){p('chispa','Mantén y suelta para sacar chispa. Espera a que pare el viento.','Mantén el botón derecho y suelta para sacar chispa. Espera a que pare el viento.',null,()=>f.encendido);return}
  if(!v&&!otra&&t>.4&&p('anda','Pulgar izquierdo, andar. Derecho, mirar.','W A S D, andar. Ratón, mirar.',()=>true,()=>an>1.5&&mi))return;
  if(!v&&t>8&&!E.bebio&&p('sed','Tienes la boca seca. Así no corres.',undefined,()=>!E.bebio,()=>E.bebio))return;
  if(t>13&&s.v>.6&&p('corre','Pulgar más lejos: correr. A fondo: esprintar.','Mayúsculas: correr. Espacio al andar: esprintar.',()=>s.v>.3,()=>s.v>2.6))return;
  /* a quien no para, no a quien ya se ha parado */if(t>22&&s.v>.6&&B.lista.length<2&&d!=='coge'&&p('mira_','Párate un momento: lo que sirve, brilla.',undefined,()=>s.v>.2&&B.lista.length<2))return;
  if(B.hay('balsa')&&p('balsa','Con este mar, no. Al amanecer.'))return;
  if(d==='coge'&&p('coge','Toca lo que brilla.','E: coger lo que brilla.'))return;
  if(B.lista.length>0&&!C.cogiendo&&d!=='coge'&&p('capa','Lo que coges va a tu capa. Ábrela con el dibujo del hatillo, o tocándote a ti.','Lo que coges va a tu capa. B: abrirla.',()=>!C.cogiendo,()=>C.manta.abierta))return;
  if(B.hay('haz')&&f.est==='nada'&&p('fuego','Ya tienes leña. Busca el corro de piedras.',undefined,()=>B.hay('haz'),()=>f.est!=='nada'))return;
  if(d==='bebe'&&p('bebe','Agua dulce. Toca para beber.','Agua dulce. E: beber.'))return;
  if(d==='pesca'&&p('poza','Hay peces. Toca el agua.','Hay peces. E: pescar.'))return;
  if((E.bebio&&E.comio||t>150)&&p('sube','Entre las rocas sube un camino.',undefined,()=>!C.fin))return};
 return{cam:C.cam,s,fin:null,foco,C,D,G,ico:()=>D.fin&&!C.fin&&C.libre()?{uno:'capa',dos:C.paso_()}:null,estado:()=>({...C.estado(),ojos:+D.t.toFixed(1),bolsa:B.lista.map(q=>q.k).join(),bebio:!!E.bebio,comio:!!E.comio}),
  paso(dt,m){const ra=M.racha(s.x,s.z);vi+=(ra-vi)*(1-exp(-dt*3));ambienta(M,so,vi,{dia:.9,alba:.35,fuego:C.fuego.encendido?.7*ss(16,2,hypot(s.x-C.fuego.x,s.z-C.fuego.z)):0,fx:C.fuego.x,fy:C.fuego.y+.4,fz:C.fuego.z});
   if(!D.fin){D.paso(dt);return[]}t+=dt;if(ts<1&&!otra)D.seca(ts=Math.min(1,ts+dt/55));const e=C.paso(dt,m);aprende(X,e);if(s.v>.5)an+=dt;if(C.cam.toca<.1)mi=1;G.paso(dt,{x:s.x,z:s.z,quieto:C.parado(),on:!C.fin});
   if(C.fin&&!sal){sal=1;E.dia=1;X.va('tarde')}else if(!sal)pistas();return e},
  toque(a,b){return D.fin?C.toque(a,b):null},doble:C.doble,abajo(){D.fin&&C.abajo()},arriba(){D.fin&&C.arriba()},agacha(){D.fin&&C.agacha()},tumba(){D.fin&&C.tumba()},capa(){D.fin&&C.capa()},tablilla(){D.fin&&C.capa()},mantiene:v=>D.fin?C.mantiene(v):false,arrepiente:v=>D.fin&&C.arrepiente(v),trabaja:()=>D.fin&&C.trabaja(),dedo:C.dedo,/* [obra] */
  gira(a,b){if(!D.fin){D.gira(a,b);return}if(C.gira(a,b))return;C.cam.yaw-=a;C.cam.pit=Math.min(.95,Math.max(-.42,C.cam.pit+b))},rueda(d){C.cam.dist=Math.min(7,Math.max(2.4,C.cam.dist+d*.003))},tira(){if(!D.fin)D.tira();G.tira();C.tira();quita()/* [obra] */}}}
