// Dentro del Sentado: primer tramo para jugar. Cáscara, mandos y sonido; lo de dentro está en sentado/ y lo de trepar en trepa/.
import {crea} from './motor.js';import {dentro} from './sentado/dentro.js';import {partida} from './sentado/partida.js';import {trama} from './sentado/trama.js';import {suena} from './sentado/suena.js';import {oye} from './trepa/oye.js';import {manos,vibra} from './manos.js';import {sonido} from './sonido.js';import {ambienta} from './pasea.js';import {pasos} from './pasos.js';import {talla,fuerza} from './fuerza.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),movil=matchMedia('(pointer:coarse)').matches,lee=window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer()),espera=()=>new Promise(r=>requestAnimationFrame(r)),pantalla=p=>{document.body.dataset.p=p==='isla'?'isla':'inicio';for(const k of['inicio','carga'])$(k).hidden=k!==p;$('men').hidden=$('ojo').hidden=p!=='isla'};
let M=null,Y=null,so=null,son=null,pie=null,mo=null,F=null,vivo=false,sigue=false,pend=false,t0=0,cai=0,visto={},fin=0,Tr=null,am=null,car='',cin=false;
const tarjeta=()=>{try{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),r=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return String(r)}catch{return''}};
const tam=()=>{const a=cl(innerWidth/Math.max(1,innerHeight),.45,2.4),H=Math.round(Math.sqrt(F.alto*F.alto*16/9/a)),W=Math.round(H*a);if(M)M.mide(W,H);return[W,H]};
const di=(t,ms=6500)=>{const d=$('dice');clearTimeout(di.r);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');di.r=setTimeout(()=>d.classList.remove('ve'),ms)},una=(k,t,ms)=>{if(visto[k])return;visto[k]=1;di(t,ms)};
const pasa=(k,d)=>{if(k==='pisada'){pie?.(d.x,d.z,{v:d.v,izq:d.izq,h:-1,t:0,suelo:Y.W.y<3.2?'tierra':'roca'});return}
 const p=Y?.tr?.p||[0,0,0];son?.(k,p,d||{});if(k==='agarra')vibra(12);if(k==='rompe'||k==='pisa'&&d?.caida>1.5)vibra(30);
 if(k==='golpe'){cai++;$('neg').classList.add('ve');vibra(60)}else if(k==='vuelve')setTimeout(()=>$('neg').classList.remove('ve'),120);
 if(k==='agarra'&&!visto.ag)una('ag',movil?'Mueve el pulgar hacia donde quieras llevar la mano. Toca a la derecha para saltar.':'Con W A S D llevas la mano. Espacio, saltar. C, soltarte.',7500);
 else if(k==='hacesalto')una('sal',movil?'No llega con el brazo. Toca a la derecha para saltar.':'No llega con el brazo. Salta con Espacio.',5000);
 
 else if(k==='viga')una('vig',movil?'Despacio. Si se vence hacia un lado, empuja al otro o párate.':'Despacio. Si se vence hacia un lado, empuja al otro o párate.',6000);
 
 else if(k==='resbala'){vibra(35);una('res',movil?'Se ha quedado colgado. Toca para volver a subir.':'Se ha quedado colgado. Espacio para volver a subir.',5000)}
 else if(k==='nopuede')di('Se le han cansado los brazos. En un saliente descansa.',5000);
 else if(k==='descanso'&&d>0)una('des','Aquí descansa. Si te caes, vuelves a este sitio.',5000);
 else if(k==='baja')una('baj',movil?'Desliza hacia abajo para soltarte.':'Con C te sueltas.',4000)};
async function carga(){pantalla('carga');await espera();await espera();const T=talla(tarjeta(),movil,innerHeight*devicePixelRatio);F=fuerza(T);F.c=T.calidad;const[w,h]=tam(),ca=+(q.get('c')||T.calidad);M=await crea({canvas:$('c'),lee,ancho:w,alto:h,sitio:dentro({lee}),avisa:p=>$('ll').style.width=p*85+'%'});await espera();Y=await partida({M,lee,avisa:(k,d)=>pasa(k,d)});tam();$('ll').style.width='100%';await espera();Tr=trama({M,Y,di,suena:k=>am?.(k),acaba:()=>{fin=.001},movil});window.NOSALA={M,Y,Tr,cuadro,F}}
/** un cuadro: m = mando */
function cuadro(dt,m){t0+=dt;const ci=!!Tr.cine;if(ci)m={};Y.quieto=ci;Y.paso(dt,m);const s=Y.s,q=Tr.paso(dt);Tr.camara(dt);if(!!Tr.cine!==cin)document.body.classList.toggle('cine',cin=!!Tr.cine);
 if((q||'')!==car){car=q||'';$('haz').hidden=!car;$('haz').textContent=car&&(movil?car:car+'  ·  E')}
 son?.paso?.(dt,Y.tr,Y.tr.p);if(so){const c=M.cam.position,e=M.cam.matrixWorld.elements;so.oyente(c.x,c.y,c.z,Math.atan2(-e[8],-e[10]));so.ambiente({mz:-1,fuego:0,dia:0,viento:0,nube:0,tension:0,alba:0,mar:0});am?.paso(dt,[c.x,c.y,c.z],Y.racha(),Y.E)}M.dibuja(dt,Y.so.o.position);
 // al principio, para que sepa que se avanza
 if(t0>1&&t0<1.1)una('ini',movil?'Pulgar izquierdo hacia arriba para avanzar.':'W para avanzar por la grieta.',6000);
 if(fin&&fin<9e8){fin+=dt;$('neg').classList.add('ve');if(fin>1.4){fin=1e9;acaba()}}}
const acaba=()=>{di('');const n=Math.round(t0),S=Tr.secretos;sigue=false;mo.suelta();document.exitPointerLock?.();$('men').hidden=$('ojo').hidden=true;$('ft').textContent=`Le has devuelto la voz. Esta noche, desde el mar, alguien contestará. Has tardado ${n>=60?Math.floor(n/60)+' min ':''}${n%60} s${cai?cai===1?', te has caído una vez':`, te has caído ${cai} veces`:', sin caerte'} y has encontrado ${S.size} de 4 secretos.${S.size<4?' Queda algo por ver'+(S.has('escondite')?'.':' al otro lado, por la soga que cuelga de su hombro.'):''}`;$('fin').hidden=false;$('fq').focus()};
const nuevo=()=>{if(t0>5){/* todo vuelve a su sitio: lo más seguro es cargar de nuevo */sessionStorage.setItem('sentado-otra','1');location.reload();return}Y.empieza();fin=0;cai=0;t0=0;$('neg').classList.remove('ve')};
async function jugar(){if(vivo)return;let ac=null;try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});ac.resume()}catch{}
 try{if(!M)await carga()}catch(e){console.error(e);window.__f=String(e.stack||e);pantalla('inicio');$('fr').textContent='Este navegador no ha podido dibujar el gigante.';$('en').hidden=true;return}
 if(ac&&!so)try{so=await sonido({lee,ctx:ac});pie=pasos(so,M);son=await oye(so,lee);am=await suena(ac,lee)}catch(e){console.warn(e)}so?.arranca();pantalla('isla');$('c').focus?.();nuevo();vivo=sigue=true;
 mo??=manos($('c'),{activo:()=>vivo&&sigue,toque:()=>{Tr.toca()||Y.salta(mo.mando(Y.cam.yaw));return true},cartel:()=>{Tr.cine||Y.salta(mo.mando(Y.cam.yaw))},doble:()=>{Tr.toca()||Y.salta(mo.mando(Y.cam.yaw))},agacha:()=>{Tr.cine||Y.suelta()},abajo:()=>{Tr.cine||Y.suelta()},arriba:()=>{Tr.cine||Y.salta({...mo.mando(Y.cam.yaw),z:1})},gira:(x,y)=>Y.gira(x,y),pausa:()=>pausa(true),mantiene:()=>false});if(!movil)mo.raton();
 let a=await espera(),med=[];
 while(true){const b=await espera(),real=(b-a)/1000,dt=cl(real,.001,.06);a=b;if(!sigue)continue;if(pend){pend=false;tam()}const m=mo.mando(Y.cam.yaw);if(m.corre===2&&!movil)m.corre=true;cuadro(dt,fin&&fin<9e8?{}:m);if(real<4){med.push(Math.min(real,.5));if(med.length>=50){const x=med.reduce((p,c)=>p+c)/med.length;med.length=0;if(F.mira(x)){M.mando.det=F.det;pend=true}}}}}
const pausa=p=>{if(!vivo||!M||!$('fin').hidden)return;sigue=!p;$('pa').hidden=!p;$('men').hidden=$('ojo').hidden=p;mo?.suelta();if(p){document.exitPointerLock?.();so?.pausa();$('se').focus()}else{so?.sigue();if(!movil)mo.raton();$('c').focus?.()}};
addEventListener('blur',()=>{if(vivo&&sigue)pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo&&sigue)pausa(true)});addEventListener('resize',()=>{if(M)pend=true});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();sigue=false;so?.pausa();pantalla('inicio');$('fr').textContent='Se ha cortado la imagen. Recarga la página para volver a entrar.';$('en').hidden=true});
$('en').onclick=jugar;$('men').onclick=()=>pausa(true);$('se').onclick=()=>pausa(false);$('ot').onclick=()=>{nuevo();pausa(false)};$('fq').onclick=()=>{$('fin').hidden=true;$('men').hidden=$('ojo').hidden=false;$('neg').classList.remove('ve');sigue=true;fin=2e9;if(!movil)mo.raton()};$('fo').onclick=()=>nuevo();
const ojos=()=>{if(vivo&&sigue&&!Tr.cine){const o=Y.mira();$('ojo').textContent=o?'Desde fuera':'Por sus ojos'}};$('ojo').onclick=ojos;addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat)ojos()});$('haz').onclick=()=>{if(vivo&&sigue)Tr.toca()};
