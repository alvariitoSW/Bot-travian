// La torre: una prueba para trepar. Cáscara, mandos y sonido; el juego está en trepa/.
import {crea} from './motor.js';import {loma} from './loma.js';import {escalada,SITIO} from './trepa/partida.js';import {oye} from './trepa/oye.js';import {manos,vibra} from './manos.js';import {sonido} from './sonido.js';import {ambienta} from './pasea.js';import {pasos} from './pasos.js';import {talla,fuerza} from './fuerza.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),movil=matchMedia('(pointer:coarse)').matches,lee=window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer()),espera=()=>new Promise(r=>requestAnimationFrame(r)),pantalla=p=>{document.body.dataset.p=p==='isla'?'isla':'inicio';for(const k of['inicio','carga'])$(k).hidden=k!==p;$('men').hidden=p!=='isla'};
let M=null,Y=null,so=null,son=null,pie=null,mo=null,F=null,vivo=false,sigue=false,pend=false,t0=0,cai=0,visto={},fin=0;
const tarjeta=()=>{try{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),r=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return String(r)}catch{return''}};
const tam=()=>{const a=cl(innerWidth/Math.max(1,innerHeight),.45,2.4),H=Math.round(Math.sqrt(F.alto*F.alto*16/9/a)),W=Math.round(H*a);if(M){M.mide(W,H);M.cam.fov=a<1?64:54;M.cam.updateProjectionMatrix()}return[W,H]};
const di=(t,ms=6500)=>{const d=$('dice');clearTimeout(di.r);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');di.r=setTimeout(()=>d.classList.remove('ve'),ms)},una=(k,t,ms)=>{if(visto[k])return;visto[k]=1;di(t,ms)};
const pasa=(k,d)=>{if(k==='pisada'){if(d.alto)so?.pon('tr_piedra',{x:d.x,y:Y.W.y,z:d.z,vol:d.v>2.4?.55:.30,tono:.9,tapado:.3});else pie?.(d.x,d.z,{v:d.v,izq:d.izq,h:-1,t:0});return}
 const p=Y?.tr?.p||[0,0,0];son?.(k,p,d||{});if(k==='agarra')vibra(12);if(k==='rompe'||k==='pisa'&&d?.caida>1.5)vibra(30);
 if(k==='golpe'){cai++;$('neg').classList.add('ve');vibra(60)}else if(k==='vuelve')setTimeout(()=>$('neg').classList.remove('ve'),120);
 if(k==='agarra'&&!visto.ag)una('ag',movil?'Mueve el pulgar hacia donde quieras llevar la mano. Toca a la derecha para saltar.':'Con W A S D llevas la mano. Espacio, saltar. C, soltarte.',7500);
 else if(k==='hacesalto')una('sal',movil?'No llega con el brazo. Toca a la derecha para saltar.':'No llega con el brazo. Salta con Espacio.',5000);
 else if(k==='cruje')una('cru','Esa piedra está suelta. No te quedes.',3800);
 else if(k==='viga')una('vig',movil?'Despacio. Si se va hacia un lado, empuja al otro o párate.':'Despacio. Si se va hacia un lado, empuja al otro o párate.',6000);
 else if(k==='viene'){una('raf','Viene una ráfaga. No muevas las manos hasta que pase.',5500)}
 else if(k==='resbala')vibra(35);
 else if(k==='nopuede')di('Se le han cansado los brazos. En un saliente descansa.',5000);
 else if(k==='descanso'&&d>0)una('des','Aquí descansa. Si te caes, vuelves a este sitio.',5000);
 else if(k==='baja')una('baj',movil?'Desliza hacia abajo para soltarte.':'Con C te sueltas.',4000)};
async function carga(){pantalla('carga');await espera();await espera();const T=talla(tarjeta(),movil,innerHeight*devicePixelRatio);F=fuerza(T);F.c=T.calidad;const[w,h]=tam(),ca=+(q.get('c')||T.calidad);M=await crea({canvas:$('c'),lee,ancho:w,alto:h,sitio:loma({calidad:ca}),avisa:p=>$('ll').style.width=p*85+'%'});await espera();Y=await escalada({M,lee,avisa:(k,d)=>pasa(k,d),calidad:ca});M.mando.det=F.det;tam();$('ll').style.width='100%';await espera();window.NOSALA={M,Y,cuadro,F}}
/** un cuadro: m = mando */
function cuadro(dt,m){t0+=dt;Y.paso(dt,m);const s=Y.s;son?.paso?.(dt,Y.tr,Y.tr.p);ambienta(M,so,cl(M.racha(s.x,s.z)*.8+(Y.W.y-46)/60+Y.tr.racha*.9),{mar:cl(.34-(Y.W.y-46)*.004)});M.dibuja(dt,Y.so.o.position);
 // arriba: el premio es la vista
 if(!fin&&Y.tr.est==='suelo'&&Y.W.y>46+28&&Y.W.apoyo(s.x,s.z,Y.W.y)>6){fin=.001;0}if(fin&&fin<9e8){fin+=dt;Y.cam.lejos=Math.min(1,fin/5);if(fin>6.5){fin=1e9;acaba()}}}
const acaba=()=>{const s=Math.round(t0);sigue=false;mo.suelta();document.exitPointerLock?.();$('men').hidden=true;$('ft').textContent=`Has tardado ${s>=60?Math.floor(s/60)+' min ':''}${s%60} s${cai?cai===1?' y te has caído una vez':` y te has caído ${cai} veces`:' y no te has caído'}. Desde aquí se ve toda la isla.`;$('fin').hidden=false;$('fq').focus()};
const nuevo=()=>{Y.empieza();M.rafaga?.(0);fin=0;cai=0;Y.cam.lejos=0;t0=0;$('neg').classList.remove('ve')};
async function jugar(){if(vivo)return;let ac=null;try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});ac.resume()}catch{}
 try{if(!M)await carga()}catch(e){console.error(e);window.__f=String(e.stack||e);pantalla('inicio');$('fr').textContent='Este navegador no ha podido dibujar la torre.';$('en').hidden=true;return}
 if(ac&&!so)try{so=await sonido({lee,ctx:ac});pie=pasos(so,M);son=await oye(so,lee)}catch(e){console.warn(e)}so?.arranca();pantalla('isla');$('c').focus?.();nuevo();vivo=sigue=true;
 mo??=manos($('c'),{activo:()=>vivo&&sigue,toque:()=>{Y.salta(mo.mando(Y.cam.yaw));return true},cartel:()=>Y.salta(mo.mando(Y.cam.yaw)),doble:()=>Y.salta(mo.mando(Y.cam.yaw)),agacha:()=>Y.suelta(),abajo:()=>Y.suelta(),arriba:()=>Y.salta({...mo.mando(Y.cam.yaw),z:1}),gira:(x,y)=>Y.gira(x,y),pausa:()=>pausa(true),mantiene:()=>false});if(!movil)mo.raton();
 una('ini',movil?'Pulgar izquierdo para andar. Ve a la pared y toca a la derecha para saltar.':'Ve hasta la pared con W y salta con Espacio.',8000);let a=await espera(),med=[];
 while(true){const b=await espera(),real=(b-a)/1000,dt=cl(real,.001,.06);a=b;if(!sigue)continue;if(pend){pend=false;tam()}const m=mo.mando(Y.cam.yaw);if(m.corre===2&&!movil)m.corre=true;cuadro(dt,fin?{}:m);if(real<4){med.push(Math.min(real,.5));if(med.length>=50){const x=med.reduce((p,c)=>p+c)/med.length;med.length=0;if(F.mira(x)){M.mando.det=F.det;pend=true}}}}}
const pausa=p=>{if(!vivo||!M||!$('fin').hidden)return;sigue=!p;$('pa').hidden=!p;$('men').hidden=p;mo?.suelta();if(p){document.exitPointerLock?.();so?.pausa();$('se').focus()}else{so?.sigue();if(!movil)mo.raton();$('c').focus?.()}};
addEventListener('blur',()=>{if(vivo&&sigue)pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo&&sigue)pausa(true)});addEventListener('resize',()=>{if(M)pend=true});
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();sigue=false;so?.pausa();pantalla('inicio');$('fr').textContent='Se ha cortado la imagen. Recarga la página para volver a entrar.';$('en').hidden=true});
$('en').onclick=jugar;$('men').onclick=()=>pausa(true);$('se').onclick=()=>pausa(false);$('ot').onclick=()=>{nuevo();pausa(false)};$('fq').onclick=()=>{$('fin').hidden=true;$('men').hidden=false;sigue=true;fin=2e9;if(!movil)mo.raton()};$('fo').onclick=()=>{$('fin').hidden=true;$('men').hidden=false;nuevo();sigue=true;if(!movil)mo.raton()};
