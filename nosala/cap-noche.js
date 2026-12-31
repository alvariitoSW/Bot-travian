// Capítulo: la noche del Ciego. Las reglas están en ciego.js y el cuerpo en partida.js; aquí, la llegada, las pistas, lo que él dice y cómo acaba.
import {alt,cl,ss,lp} from './terreno.js';import {partida} from './partida.js';import {sigueYendo} from './manos.js';import {oido} from './oido.js';import {voces,HABLAN} from './voces.js';import {trapo} from './trapo.js';import {cielos} from './cielo.js';import {Vector3,Quaternion} from 'three';
const {hypot,sin,cos,atan2,PI,abs,min,max,exp}=Math,V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
/** tormenta: la misma noche con Poseidón encima. Sale cuando el mar te devuelve (una vuelta sí y otra no) o si se pide */
export async function noche(X,{tormenta=false}={}){const{M,so,E,di,voz,T:T_,vibra,pista,op={}}=X;let oi=null;const TE=tormenta||(E.vueltas||0)%2===1,Q=TE?cielos(M,{suave:X.suave}):null;Q?.pon('tormenta');const P=await partida(M,X.lee,{huella:(...a)=>oi?.huella(...a),cielo:Q});oi=so?oido(so,M,P,Q):null;const tr_=trapo(M,M.HOGUERA[0]+2.7,M.HOGUERA[1]-3.1);
 // si están las voces grabadas, sustituyen a las calculadas
 const VO=await voces(so,X.lee,{ronda:['c_ronda',[0,6,.55,1,.02,8]],quien:['c_quien',[3,6,.55,1,.02,9]],carnero:['c_carnero',[2,6,.55,1,.02,9]],tuno:['c_tuno',[4,6,.55,1,.02,10]],nadie_e:['c_nadie',[3,6,.55,1,.02,10]],nadie:['s_nadie',[-4,3,.8,0,.01,9]]});
 // ---------- la llegada: el árbol y él; después, tú junto al fuego ----------
 const DA=5.2,DB=4.6,mp=V(),mq=new Quaternion();let intro=0,fase='juega',tfin=0,tj=0,pre=-99,ronda=16,porque='',ojo=0,vg=0,sP=false,ap=false,fon=false,baja_=false,uk=0,va=null,sinA=0,cae_=null,r1_=0;
 function plano(t){P.luce=t<3.4;const c=M.cam,A=P.N.arco,v=c.aspect<1;mp.copy(c.position);mq.copy(c.quaternion);
  if(t<DA){// primero el arco solo; al decir «Él también», la cámara se vuelve y ahí está
   const k=ss(2.5,4.3,t),g=t*.03,x=A.x+lp((v?-1.05:-.85)+g,1.9,k),z=A.z+lp((v?1.65:1.12)-g,3.1,k),y0=alt(A.x,A.z);c.position.set(x,max(alt(x,z)+.3,y0+lp(.72,1.0,k)),z);const w=lp(0,v?.95:.62,k);c.lookAt(lp(A.x,P.N.c.x,w),y0+lp(.78,2.35,k),lp(A.z,P.N.c.z,w));return}
  const k=ss(.9,DB,t-DA),h=M.HOGUERA,x=h[0]+.05,z=h[1]-2.35,m=k*k*(3-2*k);c.position.set(x,alt(x,z)+.58,z);
  // rodea el fuego en vez de cruzarlo
  const a0=atan2(x-h[0],z-h[1]),r0=hypot(x-h[0],z-h[1]),r1=hypot(mp.x-h[0],mp.z-h[1]);let d=atan2(mp.x-h[0],mp.z-h[1])-a0;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;const a=a0+d*m,r=lp(r0,r1,m)+.9*sin(m*PI),y=lp(c.position.y,mp.y,m)+.35*sin(m*PI),X_=h[0]+sin(a)*r,Z_=h[1]+cos(a)*r;c.position.set(X_,max(y,alt(X_,Z_)+.35),Z_);c.lookAt(P.s.x+.75*(1-m),P.s.y+.66,P.s.z-.3*(1-m));c.quaternion.slerp(mq,ss(.62,1,m))}
 // ---------- cada cosa se explica una vez, y cuando hace falta ----------
 const TOCA=T_('Toca','E');
 function pistas(dt,ev){tj+=dt;if(P.mapa){if(!P.leyo){P.leyo=1;di('')}return}P.leyo=0;const N=P.N,C=N.c,J=N.j,d=hypot(C.x-J.x,C.z-J.z),ag=P.s.agach,ech=!!P.s.T?.act;/* echado no se tira ni se saca la tablilla sin levantarse: no se le propone */
  // en paz, el pastor llama al carnero que le falta
  if((VO.ronda||so&&!HABLAN)&&C.hp>0&&C.hum==='ronda'&&N.t>ronda&&N.t-pre>9&&d>9&&d<60){ronda=N.t+27+16*Math.random();const q=N.cabeza();so.pon(VO.ronda?'ronda':'aliento',{x:q.x,y:q.y,z:q.z});if(d<27)voz('Carnero mío.',1700)}if(ev.some(q=>q.t==='pregunta')&&d<62)pre=N.t;if(N.t-pre<3&&d<62&&E.visto.nadie!==2&&tj>1){E.visto.nadie=2;di(T_('Dos toques: contestar.','F: contestar.'),4200);X.calla(5)}if(N.cuentas.flechas>0)E.visto[(X.dedo?'d_':'t_')+'flecha']=1;if(!E.visto.tapa&&ev.some(q=>q.t==='diana'&&q.ca&&!q.fuerte)){E.visto.tapa=1;di('Se tapa la cara. Espera a que baje el brazo.',4600);X.calla(5)}if(C.hum==='furia'||fase!=='juega')return;if(J.arco&&!J.flechas&&N.puestas.some(p=>p.hay))pista('recoge','Tus flechas brillan en el suelo.');if(C.hum==='acecha'&&C.punto&&d<30)pista('acecha','Ya no se oyen sus pasos. No se ha ido.');
  if(tj>.8&&!X.sabe('o_anda'))pista('anda','Pulgar izquierdo: andar. Más lejos, correr. A fondo, esprintar.','W A S D: andar. Mayúsculas: correr. Espacio al andar: esprintar.');if(ojo<.3&&tj>8&&!X.sabe('o_anda'))pista('mira','Arrastra el derecho: mirar.','El ratón: mirar.');
  if(Q&&tj>2.6&&!r1_){r1_=1;Q.rayo({lejos:640});if(!E.visto.trueno){E.visto.trueno=1;di('Cuando truene, corre. No te oirá.',5200);X.calla(6)}}
  const o=P.delante()?.k;if(o==='fuego')pista('fuego',TOCA+': coger fuego. Él lo teme.');if(o==='piedra')pista('piedra',TOCA+': coger una piedra.');if(o==='arco')pista('arco',TOCA+': tu arco.');if(o==='sienta')pista('sienta',TOCA+': sentarte.');if(J.tea>0&&J.tea<74)Q?pista('tea_agua','La lluvia se come la antorcha.'):pista('tea','El fuego cruje. Te oirá venir.');
  if(C.hp>0&&d<42&&!ag&&!ech&&!P.sit)pista('agacha','Desliza hacia abajo: agacharte.','C: agacharte.',()=>!P.s.agach);if(C.acto==='oye'&&d<32)pista('oye','Está escuchando. No te muevas.');if(N.frente(J.x,J.z)>.55&&tj>14)pista('viento','Cuando el viento cruza la hierba, no te oye.');
  if(P.echa()&&!ech)pista('tumba','Otra vez hacia abajo: tumbarte. Ahí, quieto, no te oye.','C otra vez: tumbarte. Ahí, quieto, no te oye.',()=>P.echa());if(ag&&!ech&&J.piedras>0&&d<46)pista('tira','Mantén el derecho y suelta: tirar una piedra.','Botón derecho, y suelta: tirar una piedra.',()=>!P.s.tumba);if(tj>30&&C.hum==='ronda'&&!ech)pista('tabla','Desliza hacia arriba: tu tablilla.','M: tu tablilla.');if(tj>42&&C.hp>0&&C.hum==='ronda'&&d>15&&d<48)pista('silba','Dos toques: silbar. Creerá que es su carnero.','F: silbar. Creerá que es su carnero.');
  if(J.arco&&!E.visto.sal){E.visto.sal=1;di((E.vueltas||0)?'Vuelve por el camino… o quédate y acaba con él.':'Vuelve por el camino, a la playa.',6500);X.calla(7.5)}else if(J.arco&&!ag)pista('flecha','De pie, mantén y suelta: una flecha.','Botón derecho, y suelta: una flecha.')}
 // ---------- cómo acaba ----------
 const FIN={muere:'Te oyó.',limpio:'Nadie estuvo aquí.',sale:'Te oyó. No te encontró.',huye:'Te vas con él detrás.',mata:'Ya no pregunta.',despena:'El mar lo oyó caer.'};
 const causa=()=>{const N=P.N,c=N.cuentas;if(N.fin==='muere')return{corre:Q?'Corrías sin trueno. Eso se oye desde lejos.':'Corrías. Eso se oye desde lejos.',voz:'«Nadie» solo sirve una vez.',silbo:'El tercer silbido no era de un carnero.',grito:'Le hiciste daño y te quedaste en el sitio.',cuerda:'Una cuerda de arco suena. Dispara y muévete.',anda:Q&&M.camino(N.j.x,N.j.z)<1.8?'El camino chapotea. La hierba mojada calla.':Q||M.camino(N.j.x,N.j.z)<1.8?`Ibas de pie. Cerca de él, agáchate: ${T_('desliza hacia abajo','tecla C')}.`:'La hierba alta suena más que el camino.',jadeo:'Jadeabas. Quieto y agachado, no te oye.',toca:'Te encontró su mano.',salta:'Callaba, pero seguía ahí.',roca:'Tiró a donde sonaste. Muévete después.'}[porque]||(Q?'Muévete con el trueno.':'Muévete con el viento.');
  if(N.fin==='mata')return c.nadie?'Era pastor. Tuvo un carnero.':'Llevaba años solo.';if(N.fin==='despena')return Q?'Era su padre.':'No sabía dónde acababa la isla.';if(N.fin==='limpio')return'Él sigue buscando a su carnero.';return N.fin==='sale'?'También se puede salir sin que lo sepa.':'Te ha seguido hasta el camino.'};
 function acaba(){fase='fin';tfin=0;di('');voz('');const N=P.N,f=N.fin;X.apunta?.('noche',{fin:f,seg:Math.round(N.t),porque,...N.cuentas});if(f!=='muere'){E.arco=!!N.j.arco;E.flechas=N.j.flechas;E.rota=f==='mata'||f==='despena';E.noche=f;E.heridas=3-N.j.vida;if(X.sigue)E.cap=X.sigue;X.guarda()}
  X.luego({muere:3400,mata:5600,despena:5200}[f]||1500,()=>{if(P.N!==N)return;X.fin(FIN[f],causa(),f==='muere'?T_('Toca para volver al fuego.','Pulsa para volver al fuego.'):T_('Toca para seguir.','Pulsa para seguir.'),()=>{if(f==='muere'||!X.sigue)otra();else X.va(X.sigue)})})}
 const otra=()=>{X.tel(true,.6);X.luego(720,()=>{X.finFuera();empieza(false);X.tel(false,1.1)})};
 // el día decide la noche: el agua da aguante, la comida da aire
 function empieza(con){cae_=null;r1_=0;Q?.pon('tormenta');P.empieza(undefined,{sentado:true,...(E.dia?{aguante:E.bebio?7:5,aire:E.comio?8:5}:{})});M.rafaga?.(0);ap=false;tj=0;pre=-99;ronda=16;porque='';ojo=0;fase=con?'intro':'juega';intro=con?1e-3:0;if(con)Object.assign(P.N.c,{x:P.N.arco.x-3.9,z:P.N.arco.z-1.6,g:.5,acto:'oye',at:0,clip:'oye',dato:{rut:true}})}
 empieza(!op.sin);
 // ---------- las manos ----------
 const salta=()=>{if(fase==='intro'&&intro>.5){intro=intro<DA?DA:DA+DB;return true}return false};
 function nota(ev,dt){const N=P.N,C=N.c,J=N.j,d=hypot(C.x-J.x,C.z-J.z);
  if(Q)for(const q of Q.ev.splice(0))if(q.t==='trueno'){oi?.trueno(q);vibra(q.d<560?[30,30,60]:20)}
  // cuando truena se vuelve hacia el mar: Poseidón es su padre
  if(Q&&!E.visto.padre&&fase==='juega'&&C.dato?.mar&&C.acto==='oye'&&C.at>.7&&d<52){E.visto.padre=1;voz('Padre…',2400);const q=N.cabeza();so?.pon('aliento',{x:q.x,y:q.y,z:q.z,vol:1.2,tono:.9})}
  for(const q of ev){if(q.t==='pregunta')voz('¿Quién hay ahí?');else if(q.t==='carnero'&&q.n===1)X.luego(900,()=>voz('¿Carnero? ¿Eres tú?'));else if(q.t==='harto')voz('Tú no eres mi carnero.',3000);else if(q.t==='nadie'){voz('Nadie.',1100);if(q.n===1)X.luego(1500,()=>voz('¿Nadie…?',2600))}
   else if(q.t==='ruge')porque=C.cree.tipo;else if(q.t==='salta')porque='salta';else if(q.t==='toca')porque='toca';else if(q.t==='herida'){if(q.por==='roca')porque='roca';X.san()}else if(q.t==='pisada'&&d<13)vibra(d<6?16:8);else if(q.t==='golpe'&&d<10||q.t==='impacto'&&d<14)vibra(28);else if(q.t==='fin')acaba()}
  // los bordes se cierran al contener el aliento y con la última vida
  const g=fase==='fin'?.35:max(.18,.75*ss(.25,1,P.aire()),J.vida===1?.62+.08*sin(N.t*5):J.vida===2?.34:0);vg+=(g-vg)*(1-exp(-dt*4));X.vig(vg);X.punto(P.apunta)}
 const v3=V();
 const Y={P,cam:P.cam,s:P.s,fin:null,ico:()=>fase==='juega'&&!P.mapa&&!P.apunta&&!P.sit&&P.N.j.caido<=0?{uno:'tabla',dos:P.s.tumba?'alza':P.echa()?'tumba':P.s.agach?'pie':'agach',urge:!P.s.agach&&P.N.c.hp>0&&hypot(P.N.c.x-P.s.x,P.N.c.z-P.s.z)<34}:null,estado:()=>({fase,intro}),empieza,foco:()=>P.so.o.position,mide:f=>{P.fov=f},
  paso(dt,m){tr_.paso(dt,M.racha(M.HOGUERA[0],M.HOGUERA[1]));const s=P.s,C=P.cam,J=P.N.j;if(fase!=='juega')m={};else{// de pie, el arco; agachado, la piedra. Si solo queda una cosa, esa
    if(!P.apunta&&P.kA<.05){const fl=J.arco&&J.flechas>0;P.mano=fl&&(!s.agach||!J.piedras)?'arco':'piedra'}
    // la cámara se va poniendo detrás si no la mueve nadie
    if(!P.apunta&&m.mueve&&s.v>.4&&(X.mo?.mirado()??9)>1.5){const d=atan2(sin(s.g-C.yaw),cos(s.g-C.yaw));C.yaw+=sin(d)*(abs(d)>2.4?0:1)*.55*dt}
    if(m.apunta===undefined)m.apunta=ap;
    // a fondo con el pulgar es que quiere irse: baja el brazo sin tirar, y no vuelve a apuntar hasta que levante el dedo
    fon=m.mueve&&m.corre===2;if(!m.apunta)baja_=false;else if(fon)baja_=true;if(baja_){m.apunta=false;P.apunta=false}
    if(!J.arco&&s.z>43&&!sinA){sinA=1;di('Tu arco sigue en el árbol.',3600)}else if(s.z<36)sinA=0;
    if(va){const d=hypot(va.x-s.x,va.z-s.z);if(!sigueYendo(va,m,s,dt)||P.mapa||P.apunta)va=null;else if(P.delante(va.k)?.k===va.k){const k=va.k;va=null;P.usa(k)}else if(d<va.R*.5||va.t>1.5&&s.lib===0&&d<va.R)va=null;else if(!P.sit&&!s.c.ges)s.pulgar=null,m={...m,ox:(va.x-s.x)/d,oz:(va.z-s.z)/d,corre:m.mueve&&!!m.corre&&!s.agach&&d>2.4}}if(ap&&!P.apunta&&!P.puedeApuntar())ap=false}
   // mientras se le presenta, está donde tiene que estar: quieto, escuchando, de cara
   if(fase==='intro'&&intro<DA)Object.assign(P.N.c,{x:P.N.arco.x-3.9,z:P.N.arco.z-1.6,g:.86,v:0,acto:'oye',at:.1,clip:'oye'});
   const ev=P.vive(dt,m);
   if(fase==='intro'){const t0=intro;intro+=dt;const t=intro;if(t0<.9&&t>=.9)di((E.vueltas||0)?'Irse no basta.':'Tu arco está en el árbol.',2300);if(Q&&t0<3.0&&t>=3.0)Q.rayo({lejos:560,ab:.1,f:1});if(t0<3.3&&t>=3.3){di((E.vueltas||0)?'Mientras él viva, el mar te devuelve.':'Él también.',(E.vueltas||0)?2300:1700);const q=P.N.cabeza();so?.pon('aliento',{x:q.x,y:q.y,z:q.z,vol:1.2})}if(t<DA&&t>DA-.42&&!uk){uk=1;X.tel(true,.36)}if(t0<DA&&t>=DA){uk=0;X.tel(false,.8);di('')}if(t>=DA+DB){fase='juega';intro=0;tj=0}else plano(t)}
   if(fase==='fin'){tfin+=dt;const c=P.N.c;if(P.N.fin==='muere'){// se acerca y palpa lo que ha tirado
     if(!P.N.pal&&tfin>1.6){P.N.pal=1;Object.assign(c,{hum:'busca',acto:null,alarma:.5,manso:true,punto:0,busca:99,cree:{x:J.x,z:J.z,t:P.N.t,r:0,tipo:'silbo'}})}C.pit+=(.34-C.pit)*(1-exp(-dt*.5));C.dist+=(6-C.dist)*(1-exp(-dt*.3))}
    else if(P.N.fin==='mata'||P.N.fin==='despena'){// y a él se le ve caer: la cámara se le acerca
     const k=ss(.25,1.7,tfin),de=P.N.fin==='despena';if(!cae_){const a=atan2(J.x-c.x,J.z-c.z)+.35,D=de?9.5:8.2;cae_={x:c.x+sin(a)*D,z:c.z+cos(a)*D,mx:c.x,mz:c.z}}const y=alt(cae_.x,cae_.z)+lp(2.3,1.5,ss(1,6,tfin));mp.copy(M.cam.position);mq.copy(M.cam.quaternion);M.cam.position.set(cae_.x,y,cae_.z);M.cam.lookAt(c.x,alt(cae_.mx,cae_.mz)+lp(2.6,de?-1.5:1.0,ss(.8,3.4,tfin)),c.z);M.cam.position.lerp(mp,1-k);M.cam.position.y=max(M.cam.position.y,alt(M.cam.position.x,M.cam.position.z)+.5);M.cam.quaternion.slerp(mq,1-k);if(P.so.o&&k>.5)P.so.o.visible=true}}
   nota(ev,dt);if(fase==='juega')pistas(dt,ev);oi?.paso(ev,dt,C);return ev},
  gira(dx,dy){if(fase==='intro')return;const z=P.apunta?.45:P.mapa?.35:1;ojo+=abs(dx);C_.yaw-=dx*z;C_.pit=cl(C_.pit+dy*z,P.apunta?-.62:-.42,.95)},rueda(d){C_.dist=cl(C_.dist+d*.003,2.4,7)},
  toque(px=0,py=0){if(salta())return'salta';if(fase!=='juega')return null;if(P.mapa){P.saca(false);return'tabla'}va=null;
   // con el dedo: lo que se toca, aunque esté a unos pasos; va andando, o agachado si lo estaba
   if(px||py){const N=P.N,L=[['fuego',N.hog.x,N.hog.z,.5,2]];if(N.arco.hay)L.push(['arco',N.arco.x,N.arco.z,.7,1.3]);for(const p of N.puestas)if(p.hay&&N.j.arco)L.push(['flecha',p.x,p.z,.4,1.1]);if(N.j.piedras<3)for(const[x,z,r]of M.piedras||[])L.push(['piedra',x,z,.3,r+.8,r]);if(N.tea&&!(N.j.tea>0))L.push(['tea',N.tea.x,N.tea.z,.3,1.3]);const O_=M.cam.position,as=M.cam.aspect,tg=Math.tan(M.cam.fov*Math.PI/360),mide=(x,y,z,r=0)=>{v3.set(x,y,z).project(M.cam);return v3.z>1?9:hypot((v3.x-px)*as,v3.y-py)*.5-/* lo que abulta */min(.12,r*.4/tg/max(1,hypot(x-O_.x,y-O_.y,z-O_.z)))};let b=null,m=M.cam.aspect<1?.10:.085;for(const[k,x,z,h,R,r]of L){if(hypot(x-P.s.x,z-P.s.z)>14)continue;const w=mide(x,alt(x,z)+h,z,r);if(w<m){m=w;b={k,x,z,R,t:0}}}
    if(b){if(P.delante(b.k)?.k===b.k)return P.usa(b.k);va=b;if(P.sit==='sentado')P.levanta();return'va'}
    // lo que tiene al lado (el árbol, o él mismo si está sentado), solo si el dedo ha dado ahí: dos toques en terreno vacío siempre silban
    const o=P.sit==='sentado'?{x:P.s.x,y:alt(P.s.x,P.s.z)+.6,z:P.s.z}:P.delante();if(!o||mide(o.x,o.y,o.z)>.19)return null}
   return P.usa()},doble(){if(fase!=='juega')return;if(P.N.t-pre<6.5&&P.N.c.hp>0){P.nadie();vibra(10);pre=-99}else if(P.silba())vibra(10)},
  abajo(){if(fase==='juega')P.mapa?P.saca(false):P.baja()},arriba(){if(fase==='juega'&&!P.mapa)P.s.sube()||P.saca(true)},agacha(){if(fase==='juega')P.escalon()},tumba(){if(fase==='juega')P.tumba()},tablilla(){if(fase==='juega')P.saca()},
  mantiene(v){if(fase!=='juega'||P.mapa||!v||fon)return ap=false;ap=P.puedeApuntar();return ap||P.podra()&&'espera'},tira(){tr_.fuera();oi?.tira();so?.R?.grillos?.(0,.3)},cielo:Q};const C_=P.cam;return Y}
