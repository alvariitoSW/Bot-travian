// La noche del Ciego, para jugarla. Sin botones: el pulgar izquierdo anda y el derecho hace todo lo demás. En ordenador, teclado y ratón.
//   derecho: arrastrar = mirar · toque = usar · dos toques = silbar o contestar · mantener = apuntar, soltar = tirar · hacia abajo = agacharse · hacia arriba = levantarse o sacar la tablilla
import {crea} from './motor.js';import {loma} from './loma.js';import {alt,cl,ss,lp} from './terreno.js';import {partida} from './partida.js';import {sonido} from './sonido.js';import {oido} from './oido.js';import {Vector3,Quaternion} from 'three';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),cv=$('c'),{hypot,sin,cos,atan2,PI,abs,min,max,exp}=Math,V=(x=0,y=0,z=0)=>new Vector3(x,y,z),ve=(i,v)=>$(i).classList.toggle('ve',!!v);
const pantalla=n=>{document.body.dataset.p=n;$('inicio').hidden=n!=='inicio';$('carga').hidden=n!=='carga'},dedo=matchMedia('(pointer:coarse)').matches,movil=dedo&&min(screen.width,screen.height)<760;
let M,P,so,oi,ALTO=+(q.get('h')||(movil?540:720));const TOPE=ALTO,espera=()=>new Promise(r=>requestAnimationFrame(r)),lee=()=>window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer());
const tam=(h=ALTO)=>{const a=cl(innerWidth/max(1,innerHeight),.45,2.4),H=Math.round(Math.sqrt(h*h*16/9/a)),W=Math.round(H*a);if(M){M.mide(W,H);M.cam.fov=a<1?62:50;M.cam.updateProjectionMatrix();if(P)P.fov=M.cam.fov}return[W,H]};
export async function carga(){if(P)return;pantalla('carga');await espera();await espera();const[w,h]=tam();
 M=await crea({canvas:cv,lee:lee(),ancho:w,alto:h,sitio:loma({calidad:+(q.get('c')||(movil?.5:.85)),noche:true}),avisa:p=>$('ll').style.width=p*88+'%'});P=await partida(M,lee(),{huella:(...a)=>oi?.huella(...a)});M.mando.det=movil?.7:.6;tam();P.empieza(7,{sentado:true});P.vive(1/60,{});M.dibuja(1/60,P.so.o.position);$('ll').style.width='100%';window.NOCHE={M,P,plano,J:()=>N_(),estado:()=>({fase,intro,vivo})};await espera()}
const N_=()=>P.N;
// ---------- la llegada: el árbol y él; después, tú junto al fuego ----------
const DA=5.2,DB=4.6;let intro=0,fase='',tf=0;const mp=V(),mq=new Quaternion();
function plano(t){const c=M.cam,A=P.N.arco;mp.copy(c.position);mq.copy(c.quaternion);const v=c.aspect<1;
 if(t<DA){const k=ss(0,1,t/DA),x=A.x+lp(1.75,2.3,k),z=A.z+lp(1.35,2.5,k),y0=alt(A.x,A.z);c.position.set(x,max(alt(x,z)+.3,y0+lp(.62,1.0,k)),z);const w=lp(v?.4:.12,v?.92:.55,ss(.15,.7,k));c.lookAt(lp(A.x,P.N.c.x,w),y0+lp(.95,2.35,ss(.1,.75,k)),lp(A.z,P.N.c.z,w));return}
 const u=t-DA,k=ss(.9,DB,u),h=M.HOGUERA,x=h[0]+.05,z=h[1]-2.35;c.position.set(x,alt(x,z)+.58,z);c.lookAt(P.s.x+.75,P.s.y+.66,P.s.z-.3);const m=k*k*(3-2*k);
 // rodea el fuego en vez de cruzarlo
 const a0=atan2(x-h[0],z-h[1]),a1=atan2(mp.x-h[0],mp.z-h[1]),r0=hypot(x-h[0],z-h[1]),r1=hypot(mp.x-h[0],mp.z-h[1]);let d=a1-a0;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;const a=a0+d*m,r=lp(r0,r1,m)+.9*sin(m*PI),y=lp(c.position.y,mp.y,m)+.35*sin(m*PI);c.position.set(h[0]+sin(a)*r,max(y,alt(h[0]+sin(a)*r,h[1]+cos(a)*r)+.35),h[1]+cos(a)*r);c.lookAt(P.s.x+.75*(1-m),P.s.y+.66,P.s.z-.3*(1-m));c.quaternion.slerp(mq,ss(.62,1,m))}
// ---------- lo que se dice: poco ----------
const letra=(i,t,ms)=>{const d=$(i);clearTimeout(d.r);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');d.r=setTimeout(()=>d.classList.remove('ve'),ms)},di=(t,ms=5200)=>letra('dice',t,ms),voz=(t,ms=2600)=>letra('voz',t,ms);
// cada cosa se explica una vez, y cuando hace falta
const VI='nosala-noche',visto=(()=>{try{return JSON.parse(localStorage.getItem(VI))||{}}catch{return{}}})(),T_=(a,b)=>dedo?a:b;let tp=0;
const pista=(k,a,b=a)=>{if(visto[k]||tp>0||fase!=='juega')return false;visto[k]=1;try{localStorage.setItem(VI,JSON.stringify(visto))}catch{}di(T_(a,b),5400);tp=6.6;return true};
let tj=0,ojo=0,pre=-99;const TOCA=T_('Toca','E');
function pistas(dt,ev){tp-=dt;tj+=dt;const N=P.N,C=N.c,J=N.j,d=hypot(C.x-J.x,C.z-J.z),has=t=>ev.some(q=>q.t===t);if(has('pregunta')&&d<62)pre=N.t;if(N.t-pre<3&&d<62){if(visto.nadie!==2&&tj>1){visto.nadie=2;di(T_('Dos toques: contestar.','F: contestar.'),4200);tp=5}}if(C.hum==='furia'||fase!=='juega')return;
 if(tj>.8)pista('anda','Pulgar izquierdo: andar. Más lejos, correr.','W A S D: andar. Mayúsculas: correr.');if(ojo<.3&&tj>8)pista('mira','Arrastra el derecho: mirar.','El ratón: mirar.');
 const o=P.delante()?.k;if(o==='fuego')pista('fuego',TOCA+': coger fuego. Él lo teme.');if(o==='piedra')pista('piedra',TOCA+': coger una piedra.');if(o==='arco')pista('arco',TOCA+': tu arco.');if(o==='sienta')pista('sienta',TOCA+': sentarte.');if(J.tea>0&&J.tea<74)pista('tea','El fuego cruje. Te oirá venir.');
 if(C.hp>0&&d<42)pista('agacha','Desliza hacia abajo: agacharte.','C: agacharte.');if(C.acto==='oye'&&d<32)pista('oye','Está escuchando. No te muevas.');if(N.frente(J.x,J.z)>.55&&tj>14)pista('viento','Cuando el viento cruza la hierba, no te oye.');
 if(s_ag()&&J.piedras>0&&d<46)pista('tira','Mantén el derecho y suelta: tirar una piedra.','Botón derecho, y suelta: tirar una piedra.');if(tj>30&&C.hum==='ronda')pista('tabla','Desliza hacia arriba: tu tablilla.','M: tu tablilla.');if(tj>42&&C.hp>0&&C.hum==='ronda'&&d>15&&d<48)pista('silba','Dos toques: silbar. Creerá que es su carnero.','F: silbar. Creerá que es su carnero.');
 if(J.arco&&!visto.sal){visto.sal=1;di('Vuelve por el camino y vete tierra adentro.',6500);tp=7.5}else if(J.arco&&!s_ag())pista('flecha','De pie, mantén y suelta: una flecha.','Botón derecho, y suelta: una flecha.')}
const s_ag=()=>P.s.agach;
// ---------- cómo acaba ----------
const FIN={muere:'Te oyó.',limpio:'Nadie estuvo aquí.',sale:'Te oyó. No te encontró.',huye:'Te vas con él detrás.',mata:'Ya no pregunta.',despena:'El mar lo oyó caer.'};let porque='',tfin=0,puede=false;
const causa=()=>{const N=P.N;if(N.fin==='muere')return{corre:'Corrías. Eso se oye desde lejos.',voz:'«Nadie» solo sirve una vez.',silbo:'El tercer silbido no era de un carnero.',grito:'Le hiciste daño y te quedaste en el sitio.',cuerda:'Una cuerda de arco suena. Dispara y muévete.',anda:'La hierba alta suena más que el camino.',jadeo:'Jadeabas. Quieto y agachado, no te oye.',toca:'Te encontró su mano.',roca:'Tiró a donde sonaste. Muévete después.'}[porque]||'Muévete con el viento.';
 const c=N.cuentas;if(N.fin==='mata')return c.nadie?'Era pastor. Tuvo un carnero.':'Llevaba años solo.';if(N.fin==='despena')return'No sabía dónde acababa la isla.';if(N.fin==='limpio')return'Él sigue buscando a su carnero.';return N.fin==='sale'?'También se puede salir sin que lo sepa.':'Te ha seguido la voz hasta el camino.'};
function acaba(){fase='fin';tfin=0;puede=false;$('fin').hidden=false;letra('dice');letra('voz');const N=P.N,f=N.fin;setTimeout(()=>{if(fase!=='fin'||P.N!==N)return;$('ft').textContent=FIN[f];$('fs').textContent=causa();$('fo').textContent=T_('Toca para otra noche.','Pulsa para otra noche.');ve('fin',1);$('fin').setAttribute('aria-hidden','false');setTimeout(()=>{if(P.N===N)puede=true},900)},{muere:3400,mata:5600,despena:5200}[f]||1500);guarda()}
const otra=()=>{if(!puede)return;puede=false;$('tel').classList.remove('no');setTimeout(()=>{ve('fin',0);$('fin').setAttribute('aria-hidden','true');monta(false)},700)};
function monta(con){P.empieza(undefined,{sentado:true});M.rafaga?.(0);D=null;palo=null;ap=false;$('pal').hidden=true;for(const k in TE)TE[k]=0;tj=0;tp=0;pre=-99;porque='';tf=0;ojo=0;$('san').classList.remove('ve');fase=con?'intro':'juega';intro=con?1e-3:0;if(con){Object.assign(P.N.c,{x:P.N.arco.x-3.4,z:P.N.arco.z-1.2,g:.5,acto:'oye',at:0,clip:'oye',dato:{rut:true}})}setTimeout(()=>$('tel').classList.add('no'),con?250:60)}
// ---------- las manos ----------
const TE={};let D=null,palo=null,ap=false,uT=0,uK=null,sigue=false,vivo=0,vez=0,rat=0,pend=false;const vibra=n=>{try{navigator.vibrate?.(n)}catch{}},ya=()=>performance.now();
const gira=(dx,dy,k)=>{const C=P.cam,z=P.apunta?.45:P.mapa?.35:1;rat=ya();ojo+=abs(dx)*.003;C.yaw-=dx*.0026*k*z;C.pit=cl(C.pit+dy*.0022*k*z,P.apunta?-.62:-.42,.95)};
const abajo=()=>{if(P.mapa)P.saca(false);else P.agacha(true)},arriba=()=>{if(P.mapa)return;if(P.s.agach)P.agacha(false);else P.saca(true)};
const doble=()=>{if(P.N.t-pre<6.5&&P.N.c.hp>0){if(P.nadie()!==false){vibra(10);pre=-99}}else P.silba()&&vibra(10)};
const toque=()=>{if(fase==='fin'){otra();return}const t=ya();if(t-uT<340&&!uK){uT=0;doble();return}uT=t;uK=P.mapa?(P.saca(false),'tabla'):P.usa();if(uK)vibra(8)};
const salta=()=>{if(fase==='intro'&&intro>.5)intro=intro<DA?DA:DA+DB};
cv.addEventListener('pointerdown',e=>{if(!vivo||!sigue)return;if(fase==='intro'){salta();return}const tac=e.pointerType==='touch';if(!tac&&document.pointerLockElement!==cv)try{cv.requestPointerLock?.()?.catch?.(()=>{})}catch{}
 try{cv.setPointerCapture(e.pointerId)}catch{}if(!tac&&e.button===2){ap=P.puedeApuntar();return}
 if(tac&&e.clientX<innerWidth*.44&&!palo){palo={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:ya(),m:0};return}
 if(!D){const d=D={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:ya(),yaw:P.cam.yaw,pit:P.cam.pit,m:false,ap:false,tac};if(tac)d.r=setTimeout(()=>{if(D===d&&!d.m&&fase==='juega'&&!P.mapa&&P.puedeApuntar()){d.ap=ap=true;vibra(14)}},230)}});
addEventListener('pointermove',e=>{if(!vivo||!sigue)return;if(document.pointerLockElement===cv&&e.pointerType!=='touch'){if(fase!=='intro')gira(e.movementX,e.movementY,.8);if(D)D.lk=true;return}
 if(palo&&e.pointerId===palo.id){palo.dx=e.clientX-palo.x;palo.dy=e.clientY-palo.y;const l=hypot(palo.dx,palo.dy);palo.m=max(palo.m,l);if(palo.m>9){const p=$('pal'),k=max(1,l/48);p.hidden=false;p.style.left=palo.x+'px';p.style.top=palo.y+'px';p.firstElementChild.style.transform=`translate(${palo.dx/k}px,${palo.dy/k}px)`}}
 else if(D&&e.pointerId===D.id){if(!D.m&&hypot(e.clientX-D.x0,e.clientY-D.y0)>(D.tac?11:5))D.m=true;if(D.m||D.ap)gira(e.clientX-D.x,e.clientY-D.y,D.tac?1.75:1);D.x=e.clientX;D.y=e.clientY}});
const suelta=(e,no)=>{if(e.pointerType!=='touch'&&e.button===2){ap=false;return}if(palo?.id===e.pointerId){const p=palo;palo=null;$('pal').hidden=true;if(!no&&p.m<9&&ya()-p.t<260)toque()}
 if(D?.id===e.pointerId){const d=D,t=ya()-d.t,dx=e.clientX-d.x0,dy=e.clientY-d.y0;D=null;clearTimeout(d.r);if(d.ap){ap=false;return}if(no)return;if(!d.m||d.lk){if(t<320)toque()}else if(d.tac&&t<300&&abs(dy)>52&&abs(dy)>1.6*abs(dx)&&fase==='juega'){P.cam.yaw=d.yaw;P.cam.pit=d.pit;vibra(6);dy>0?abajo():arriba()}}};
addEventListener('pointerup',e=>suelta(e,false));addEventListener('pointercancel',e=>suelta(e,true));cv.addEventListener('contextmenu',e=>e.preventDefault());$('fin').addEventListener('click',()=>{if(fase==='fin')otra()});
const TOCAS={KeyE:()=>toque(),Enter:()=>toque(),KeyC:()=>P.agacha(),ControlLeft:()=>P.agacha(),KeyF:()=>doble(),KeyM:()=>P.saca(),Tab:()=>P.saca(),Space:()=>toque()};
addEventListener('keydown',e=>{if(!vivo||e.repeat&&!/Arrow|Key[WASD]/.test(e.code))return;if(e.code==='Escape'){pausa(sigue);return}if(!sigue)return;if(fase==='intro'){salta();e.preventDefault();return}if(fase==='fin'&&/Enter|Space|KeyE/.test(e.code)){otra();return}if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){TE[e.code]=1;e.preventDefault()}else if(TOCAS[e.code]&&fase==='juega'){e.preventDefault();if(!e.repeat)TOCAS[e.code]()}});addEventListener('keyup',e=>{TE[e.code]=0});
addEventListener('wheel',e=>{if(vivo&&sigue)P.cam.dist=cl(P.cam.dist+e.deltaY*.003,2.4,7)},{passive:true});
/** qué quiere el jugador en este cuadro */
function mando(dt){let x=0,z=0,co=TE.ShiftLeft||TE.ShiftRight;if(TE.KeyW||TE.ArrowUp)z++;if(TE.KeyS||TE.ArrowDown)z--;if(TE.KeyA||TE.ArrowLeft)x--;if(TE.KeyD||TE.ArrowRight)x++;if(palo){const l=hypot(palo.dx,palo.dy);if(l>9){x=palo.dx/l;z=-palo.dy/l;co=l>58}}
 const C=P.cam,s=P.s,J=P.N.j,L=hypot(x,z)||1,sy=sin(C.yaw),cy=cos(C.yaw),hay=x||z;
 // de pie, el arco; agachado, la piedra. Si solo queda una cosa, esa
 if(!P.apunta&&P.kA<.05){const fl=J.arco&&J.flechas>0;P.mano=fl&&(!s.agach||!J.piedras)?'arco':'piedra'}
 if(!P.apunta&&hay&&s.v>.4&&ya()-rat>1500){const d=atan2(sin(s.g-C.yaw),cos(s.g-C.yaw));C.yaw+=sin(d)*(abs(d)>2.4?0:1)*.55*dt}
 if(ap&&!P.apunta&&!P.puedeApuntar())ap=false;return{ox:hay?(z*sy-x*cy)/L:0,oz:hay?(z*cy+x*sy)/L:0,corre:!!co,apunta:ap}}
// ---------- lo que se dice y lo que se nota ----------
let vg=0,sP=false;
function nota(ev,dt){const N=P.N,C=N.c,J=N.j,d=hypot(C.x-J.x,C.z-J.z);
 for(const q of ev){if(q.t==='pregunta')voz('¿Quién hay ahí?');else if(q.t==='carnero'&&q.n===1)setTimeout(()=>voz('¿Carnero? ¿Eres tú?'),900);else if(q.t==='harto')voz('Tú no eres mi carnero.',3000);else if(q.t==='nadie'){voz('Nadie.',1100);if(q.n===1)setTimeout(()=>voz('¿Nadie…?',2600),1500)}
  else if(q.t==='ruge')porque=C.cree.tipo;else if(q.t==='toca')porque='toca';else if(q.t==='herida'){if(q.por==='roca')porque='roca';ve('san',1);setTimeout(()=>ve('san',0),90);vibra([70,40,110])}else if(q.t==='pisada'&&d<13)vibra(d<6?16:8);else if(q.t==='golpe'&&d<10||q.t==='impacto'&&d<14)vibra(28);
  else if(q.t==='fin')acaba()}
 // los bordes se cierran al contener el aliento y con la última vida
 const g=fase==='fin'?.35:max(.18,.75*ss(.25,1,P.aire()),J.vida===1?.62+.08*sin(N.t*5):J.vida===2?.34:0);vg+=(g-vg)*(1-exp(-dt*4));$('vig').style.opacity=vg.toFixed(2);if(sP!==P.apunta)ve('pun',sP=P.apunta);if($('sal').hidden===!!(P.mapa&&fase==='juega'))$('sal').hidden=!P.mapa||fase!=='juega'}
// ---------- jugar ----------
async function jugar(){if(vivo)return;let ac=null;if(!so)try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});ac.resume()}catch{}
 try{await carga()}catch(e){console.error(e);pantalla('inicio');$('fr').textContent='Este navegador no ha podido dibujar la isla.';$('en').hidden=true;return}
 if(ac&&!so){$('qc').textContent='Escuchando';try{so=await sonido({lee:lee(),ctx:ac});oi=oido(so,M,P)}catch(e){console.warn(e);so=null}}so?.arranca();try{history.pushState({n:1},'')}catch{}
 $('tel').classList.remove('no');pantalla('isla');cv.focus?.();const yo=vivo=++vez;sigue=true;$('pa').hidden=true;monta(!q.has('sin'));let a=await espera(),dA=0,dB=0;const med=[];let bu=0;
 while(vivo===yo){const b=await espera(),real=(b-a)/1000,dt=min(max(real,1e-3),.05);a=b;if(!sigue)continue;if(pend){pend=false;tam()}cuadro(dt);
  if(real<4){med.push(min(real,.5));if(med.length>=50){const m=med.reduce((p,c)=>p+c)/med.length;med.length=0;if(m>1/36){bu=0;if(M.mando.det>.45)M.mando.det=max(.4,M.mando.det-.2);else if(ALTO>360){ALTO-=60;pend=true}}else if(m<1/50&&++bu>4){bu=0;if(ALTO<TOPE){ALTO+=60;pend=true}else if(M.mando.det<1)M.mando.det=min(1,M.mando.det+.2)}ff.push([+(1/m).toFixed(1),ALTO,+M.mando.det.toFixed(1)]);if(ff.length===14)guarda()}}}}
let dA_=0;
function cuadro(dt,man){const m=man||(fase==='juega'?mando(dt):{}),ev=P.vive(dt,m);if(fase==='intro'){const t0=intro;intro+=dt;const t=intro;if(t0<.9&&t>=.9)di('Tu arco está en el árbol.',2300);if(t0<3.3&&t>=3.3)di('Él también.',1700);if(t<DA&&t>DA-.42)$('tel').classList.remove('no');if(t0<DA&&t>=DA){$('tel').classList.add('no');di('')}if(t>=DA+DB){fase='juega';intro=0;tj=0}else plano(t)}
 if(fase==='fin'){tfin+=dt;const C=P.N.c;if(P.N.fin==='muere'){// se acerca y palpa lo que ha tirado
   if(!P.N.pal&&tfin>1.6){P.N.pal=1;Object.assign(C,{hum:'busca',acto:null,alarma:.5,manso:true,punto:0,busca:99,cree:{x:P.N.j.x,z:P.N.j.z,t:P.N.t,r:0,tipo:'silbo'}})}P.cam.pit+=(.34-P.cam.pit)*(1-exp(-dt*.5));P.cam.dist+=(6-P.cam.dist)*(1-exp(-dt*.3))}}
 nota(ev,dt);if(fase==='juega')pistas(dt,ev);oi?.paso(ev,dt,P.cam);M.dibuja(dt,P.so.o.position);return ev}
// ---------- lo que se apunta para mejorar el juego: fluidez y cómo acaba cada noche ----------
const ff=[],ID='n'+Math.random().toString(36).slice(2,9);let vn=0;const guarda=async()=>{try{const db=await window.claude?.use?.('db');if(!db)return;const g=M.gl,x=g.getExtension('WEBGL_debug_renderer_info'),f=new Date().toISOString(),N=P.N;await db.doc('noche/'+f.replace(/[^0-9]/g,'').slice(0,17)).set({fecha:f,partida:ID,noche:++vn,fin:N.fin||'',segundos:Math.round(N.t),porque,cuentas:JSON.stringify(N.cuentas),ff:JSON.stringify(ff.slice(-40)),tarjeta:String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),ventana:innerWidth+'x'+innerHeight,movil})}catch(e){console.warn(e)}};
const pausa=p=>{if(!vivo||!P)return;sigue=!p;$('pa').hidden=!p;D=palo=null;ap=false;$('pal').hidden=true;for(const k in TE)TE[k]=0;p?so?.pausa():so?.sigue();if(p){try{document.exitPointerLock?.()}catch{}$('sal').hidden=true;$('se').focus()}};
$('ay').textContent=T_('Izquierdo: andar. Derecho: arrastra, mirar · toca, usar · dos toques, silbar o contestar · mantén y suelta, tirar · hacia abajo, agacharte · hacia arriba, la tablilla.','W A S D andar · Mayúsculas correr · E usar · C agacharte · botón derecho apuntar · F silbar o contestar · M la tablilla.');
addEventListener('blur',()=>{if(vivo&&sigue&&!q.has('graba'))pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo&&sigue)pausa(true)});addEventListener('popstate',()=>{if(vivo&&sigue)pausa(true)});addEventListener('resize',()=>{if(M){tam();if(vivo&&!sigue)M.dibuja(1e-3,P.so.o.position)}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!vivo)return;vivo=0;so?.pausa();pantalla('inicio');$('fr').textContent='Se ha cortado la imagen. Recarga la página para volver a entrar.';$('en').hidden=true});
$('en').onclick=jugar;$('sal').onclick=()=>pausa(true);$('se').onclick=()=>{pausa(false);cv.focus?.()};$('ot').onclick=()=>{vivo=0;so?.pausa();$('pa').hidden=true;ve('fin',0);pantalla('inicio')};
if(q.has('graba'))carga().then(()=>{pantalla('isla');$('tel').classList.add('no');window.NOCHE.cuadro=cuadro;window.NOCHE.monta=monta;window.listo=1}).catch(e=>window.__f=String(e.stack||e));
