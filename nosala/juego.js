// Página de la etapa 1: mide el ordenador y, si llega, deja andar por la playa.
import {crea} from './motor.js';import {alt,ALTA,BAJA,cl,ss,lp} from './terreno.js';import {obstaculos,caminante,camara} from './andar.js';import {banco} from './mov.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),cv=$('c'),pantalla=n=>document.body.dataset.p=n;
const movil=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<760;
const tarjeta=gl=>{const x=gl.getExtension('WEBGL_debug_renderer_info');const s=String(x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));return s};
const corta=s=>{if(/swiftshader/i.test(s))return'Ninguna: dibuja el procesador';const m=/ANGLE \([^,]*,\s*(.+?)(?:,|\)$)/.exec(s);return(m?m[1]:s).replace(/\((R|TM|0x[0-9a-f]+)\)/gi,'').replace(/\s+(Direct3D|OpenGL|Vulkan).*$/i,'').replace(/\s+/g,' ').trim().slice(0,60)};
let M,sol_,gen,ob,s,cam,ALTO=720;
// siempre los mismos puntos en total, sea cual sea la forma de la ventana: si no, una ventana estrecha daría un número mejor
const tam=(h=ALTO)=>{const a=cl(innerWidth/Math.max(1,innerHeight),1.25,2.4),H=Math.round(Math.sqrt(h*h*16/9/a)),W=Math.round(H*a);M?.mide(W,H);return[W,H]};
let tapada=false;document.addEventListener('visibilitychange',()=>{if(document.hidden)tapada=true});
const espera=()=>new Promise(r=>requestAnimationFrame(r));
export async function carga(){if(M)return;pantalla('carga');const[w,h]=tam();const lee=window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer());M=await crea({canvas:cv,lee,ancho:w,alto:h,avisa:p=>$('ll').style.width=p*100+'%'});
 sol_=M.soldado();gen=M.gente(8);M.daSombra(M.gCu,sol_.tex,0,sol_.o);M.daSombra(gen.im[0].geometry,M.D.tMov,gen,gen.o);const g=M.cosas.sombra.geometry;ob=obstaculos(g.attributes.position.array,g.index.array);const mv=JSON.parse(new TextDecoder().decode(await lee('mov.json')));s=caminante(banco(mv,await lee('mov.bin'),M.D.ind.huesos),ob,{x:-3,z:1,g:Math.PI*.8,huella:(x,z,g,i,niv)=>{if(alt(x,z)>niv-.02)M.huella(x,z,g,i)}});cam=camara(M.cam);window.NOSALA={M,s,cam,ob,gen,sol_}
 // se preparan de antemano los dos momentos, para que no dé tirones
 for(const h of['dia','fuego','dia']){M.pon(h);gen.o.visible=h==='fuego';s.paso(1/60,0,0,false,-9);viste();M.dibuja(0,sol_.o.position);await espera()}$('ll').style.width='100%'}
const viste=()=>sol_.viste(s.c,s.tela);
// ---------- medir ----------
// ocho círculos alrededor de la hoguera, sin cruzarse con las cosas ni con la cámara
const CORRO=[[-3.3,7.3,1],[-5.7,6.1,.9],[-3.9,10.3,1.1],[-1.3,12,1.1],[4.6,3.9,1],[7.1,5.9,1.1],[6.9,2.7,.9],[1.9,14,1]];
const ronda=t=>{CORRO.forEach(([x,z,r],i)=>{const d=i%2?1:-1,a=i*1.7+t*1.03/r*d;gen.pon(i,x+Math.cos(a)*r,z+Math.sin(a)*r,d>0?-a:Math.PI-a,'ronda',t/M.D.clips.ronda.dur+i*.137,1+.03*(i%4-1.5))});gen.sube()};
async function tramo(nombre,seg,prepara,cuadro,alPaso){await prepara();tapada=false;const gl=M.gl,X=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pend=[],gpu=[],d=[];let a=await espera(),t0=a,t=0,n=0;const cal=1.6;while(true){const b=await espera();let dt=(b-a)/1000;a=b;t=(b-t0)/1000;if(tapada||document.hidden||dt>1.5&&n>3)return null;if(t>cal){d.push([t-cal,dt])}const pq=X&&n%8===4&&pend.length<4?gl.createQuery():null;if(pq)gl.beginQuery(X.TIME_ELAPSED_EXT,pq);const c0=performance.now();cuadro(Math.min(dt,.1),t);const c1=performance.now();if(t>cal)gpu.cpu=(gpu.cpu||0)+c1-c0;if(pq){gl.endQuery(X.TIME_ELAPSED_EXT);pend.push(pq)}
  if(pend.length&&gl.getQueryParameter(pend[0],gl.QUERY_RESULT_AVAILABLE)){const z=pend.shift();if(!gl.getParameter(X.GPU_DISJOINT_EXT)&&t>cal)gpu.push(gl.getQueryParameter(z,gl.QUERY_RESULT)/1e6);gl.deleteQuery(z)}
  n++;alPaso(Math.min(1,t/(seg+cal)));if(t>seg+cal)break}
 if(d.length<2)return null;const T=d.reduce((x,y)=>x+y[1],0),fps=d.length/T,porS=[];for(const[tt,dt]of d){const k=Math.floor(tt);(porS[k]??=[0,0])[0]++;porS[k][1]+=dt}const peor=Math.min(...porS.filter(x=>x&&x[1]>.5).map(x=>x[0]/x[1]));const o=d.map(x=>x[1]).sort((x,y)=>x-y);gpu.sort((x,y)=>x-y);
 return{nombre,fps:+fps.toFixed(1),peor:+(isFinite(peor)?peor:fps).toFixed(1),tiron:+(o[Math.floor(o.length*.99)]*1000).toFixed(0),gpu:gpu.length?+gpu[gpu.length>>1].toFixed(1):null,cpu:+(gpu.cpu/d.length).toFixed(1),n:d.length}}
const DIA={prep:async()=>{M.pon('dia');gen.o.visible=false;s.pon(-5,.5,1.9);cam.li=false;cam.yaw=2.3;cam.pit=.14},
 cuadro:(dt,t)=>{const niv=M.U.niv.value=lp(BAJA,-.2,ss(0,16,t));const g=2.55+.55*Math.sin(t*.42);s.paso(dt,Math.sin(g),Math.cos(g),t%9>5.5,niv);s.mira=g;cam.yaw=lp(cam.yaw,g+.15*Math.sin(t*.6),1-Math.exp(-dt*2));viste();cam.pon(dt,s,niv);M.dibuja(dt,sol_.o.position)}};
const NOCHE={prep:async()=>{M.pon('fuego');gen.o.visible=true;M.U.niv.value=BAJA;s.pon(-1.25,3.4,.42);cam.li=false;cam.pit=.17},
 cuadro:(dt,t)=>{cam.yaw=s.mira=.42+.42*Math.sin(t*.35);s.paso(dt,0,0,false,BAJA);ronda(t);viste();cam.pon(dt,s,BAJA);M.dibuja(dt,sol_.o.position)}};
const foto=async()=>{M.pon('dia');gen.o.visible=false;M.U.niv.value=BAJA;const a=[s.x,s.z,s.g];s.pon(-1.25,-1,Math.PI-.42);s.mira=null;for(let i=0;i<40;i++)s.paso(1/60,0,0,false,BAJA);viste();const[w,h]=[1280,720];M.mide(w,h);M.cam.fov=50;M.cam.updateProjectionMatrix();M.cam.position.set(-.15,2.75,3.3);M.cam.lookAt(1.55,.45,-12);M.dibuja(.016,sol_.o.position);const u=cv.toDataURL('image/jpeg',.86);s.pon(...a);tam();return u};
let ocupado=false,ultimo=null;
async function medir(){if(ocupado)return;ocupado=true;try{await carga();pantalla('mide');const seg=+(q.get('seg')||14);let R=[],vuelta=0;const barra=(i,n)=>p=>$('pr').style.width=(i+p)/n*100+'%';
  while(true){R=[];$('qm').textContent='Midiendo la isla de día';ALTO=720;tam();const a=await tramo('dia',seg,DIA.prep,DIA.cuadro,barra(0,2.6));if(a){R.push(a);$('qm').textContent='Midiendo la noche, con hoguera y ocho figuras';const b=await tramo('noche',seg,NOCHE.prep,NOCHE.cuadro,barra(1,2.6));if(b){R.push(b);break}}
   if(++vuelta>3){pantalla('inicio');$('av').textContent='No he podido medir: la ventana se ha tapado o el ordenador se ha parado. Déjala a la vista y prueba otra vez.';ocupado=false;return}$('qm').textContent='Has cambiado de ventana. Vuelvo a empezar';while(document.hidden)await new Promise(r=>setTimeout(r,300))}
  // si no llega a 30, se repite lo más pesado con menos detalle; si va sobrado, con más, para saber dónde está el límite
  const mal=Math.min(...R.map(r=>r.fps)),n=Math.round(mal),peorE=R[1].fps<=R[0].fps?NOCHE:DIA,menos=n<30;let c=null;if(menos||n>=33){$('qm').textContent=menos?'Va justo: la repito con menos detalle':'Una última comprobación';ALTO=menos?540:900;tam();c=await tramo('extra'+ALTO,menos?seg:seg*.45,peorE.prep,peorE.cuadro,barra(2,menos?3:2.6))}ALTO=menos?540:720;tam();
  $('im').src=await foto();const g=tarjeta(M.gl);ultimo={fecha:new Date().toISOString(),numero:n,ligero:menos&&c?Math.round(c.fps):null,dia:R[0],noche:R[1],extra:c,tarjeta:g,pantalla:[screen.width,screen.height,devicePixelRatio],ventana:[innerWidth,innerHeight],nucleos:navigator.hardwareConcurrency||0,memoria:navigator.deviceMemory||0};ensena(ultimo);guarda(ultimo)}catch(e){console.error(e);sinTarjeta('El navegador no ha podido dibujar la isla.')}ocupado=false}
const NAV=/Edg\//.test(navigator.userAgent)?['Edge','msedge.exe']:['Chrome','chrome.exe'];for(const x of document.querySelectorAll('.nav'))x.textContent=NAV[0];for(const x of document.querySelectorAll('.exe'))x.textContent=NAV[1];
function sinTarjeta(t){document.body.dataset.c='a';$('ve').textContent=t;for(const i of['nb','ex','gu','an','ay2','de','par'])$(i).hidden=true;$('ay').hidden=$('ay1').hidden=false;$('ayt').textContent='Cómo arreglarlo';pantalla('fin')}
function ensena(r){const n=r.numero,L=r.ligero,c=n>=30?'v':n>=20?'a':'r',mejor=Math.max(n,L||0);
 if(/swiftshader|basic render|llvmpipe|software/i.test(r.tarjeta)){sinTarjeta('No he podido medirla: el navegador no está usando la tarjeta gráfica.');return}
 document.body.dataset.c=c;$('nu').textContent=n;for(const i of['nb','ex','gu','de','par'])$(i).hidden=false;
 $('ve').textContent=c==='v'?'Tu portátil puede.':L===null?(c==='a'?'Va justo.':'Así no llega.'):L>=30?(c==='a'?`Va justo. Con menos detalle llega a ${L}, y así jugaríamos.`:`Así no llega. Con menos detalle sí, a ${L}, y así jugaríamos.`):L>=20?`${c==='a'?'Va justo':'Así no llega'}. Con menos detalle se queda en ${L}: hay que aligerarla más.`:`No llega. Con menos detalle se queda en ${L}. `+(/intel/i.test(r.tarjeta)?'Prueba lo que pone más abajo antes de darlo por perdido.':'Paro aquí y te propongo otras salidas en el chat.');$('ayt').textContent='Quizá pueda ir mejor';
 $('de').innerHTML='';for(const[a,b]of[['De día, andando por la playa',Math.round(r.dia.fps)],['De noche, con hoguera y ocho figuras',Math.round(r.noche.fps)],...(L===null?[]:[['Lo más pesado, con menos detalle',L]]),['En el peor segundo',Math.round(Math.min(r.dia.peor,r.noche.peor))],['Tarjeta gráfica que ha usado',corta(r.tarjeta)]]){const d=document.createElement('div'),x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;d.append(x,y);$('de').append(d)}
 $('ay').hidden=$('ay2').hidden=!(/intel/i.test(r.tarjeta)&&c!=='v');$('ay1').hidden=true;$('an').hidden=!window.NOSALA_PASEO||mejor<20;try{localStorage.setItem('nosala-n',mejor);localStorage.setItem('nosala-a',c==='v'?720:540)}catch{}pantalla('fin')}
async function guarda(r){try{const db=await window.claude?.use?.('db');if(!db){$('gu').textContent='Dime este número en el chat.';return}await db.doc('medidas/'+r.fecha.replace(/[^0-9]/g,'').slice(0,17)).set(r);$('gu').textContent='El resultado queda guardado: no tienes que copiarlo.'}catch(e){console.warn(e);$('gu').textContent='Dime este número en el chat.'}}
// ---------- andar ----------
const TE={},MAREA=210;let vivo=0,vez=0,sigue=false,arr=null,reloj_=0;
const marea=t=>{const f=(t/MAREA)%1,k=.5-.5*Math.cos(f*2*Math.PI);return[lp(BAJA,ALTA-.12,k),f<.5]};
async function pasear(){if(vivo)return;await carga();M.pon('dia');gen.o.visible=false;s.pon(-2.6,2.2,2.75);cam.li=false;cam.yaw=2.72;cam.pit=.17;cam.dist=4;reloj_=0;try{ALTO=+localStorage.getItem('nosala-a')||ALTO}catch{}const TOPE=ALTO;tam();pantalla('paseo');const yo=vivo=++vez;sigue=true;$('pa').hidden=true;$('ayu').hidden=$('mar').hidden=false;$('ayu').classList.remove('fuera');setTimeout(()=>$('ayu').classList.add('fuera'),9000);let a=await espera(),len=0,buenos=0;const med=[];
 while(vivo===yo){const b=await espera(),dt=Math.min((b-a)/1000,.06),real=(b-a)/1000;a=b;if(!sigue)continue;reloj_+=dt;const[niv,sube]=marea(reloj_);M.U.niv.value=niv;
  let x=0,z=0;if(TE.KeyW||TE.ArrowUp)z++;if(TE.KeyS||TE.ArrowDown)z--;if(TE.KeyA||TE.ArrowLeft)x--;if(TE.KeyD||TE.ArrowRight)x++;const L=Math.hypot(x,z)||1,sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),ox=(z*sy-x*cy)/L,oz=(z*cy+x*sy)/L;
  s.mira=cam.yaw;s.alto=cam.pit-.17;for(let k=Math.ceil(dt/.034),i=0;i<k;i++)s.paso(dt/k,x||z?ox:0,x||z?oz:0,TE.ShiftLeft||TE.ShiftRight,niv);
  if(performance.now()-raton>1400&&(x||z)&&s.v>.4){const d=vuelta(s.g-cam.yaw);cam.yaw+=Math.sin(d)*(Math.abs(d)>2.4?0:1)*.75*dt}viste();cam.pon(dt,s,niv,1.42);M.borraHuellas(niv,dt);M.dibuja(dt,sol_.o.position);
  $('ma').style.height=(niv-BAJA)/(ALTA-.12-BAJA)*100+'%';$('mt').textContent=sube?'Sube la marea':'Baja la marea';
  // si el portátil se calienta y va justo, baja el detalle; si sobra, lo recupera
  if(real<.5){med.push(real);if(med.length>=90){const m=med.reduce((p,q)=>p+q)/med.length;med.length=0;if(m>1/27&&ALTO>480){ALTO-=60;tam()}else if(m<1/45&&ALTO<TOPE){if(++buenos>5){ALTO+=60;tam();buenos=0}}else buenos=0;ff.push(1/m);if(ff.length===15)apuntaPaseo()}}}}
// fluidez de verdad mientras se anda: se guarda una vez, para saber si aguanta
const ff=[];const apuntaPaseo=async()=>{try{const db=await window.claude?.use?.('db'),f=new Date().toISOString();await db?.doc('paseos/'+f.replace(/[^0-9]/g,'').slice(0,17)).set({fecha:f,fps:ff.map(x=>+x.toFixed(1)),alto:ALTO,tarjeta:tarjeta(M.gl)})}catch(e){console.warn(e)}};
const pausa=p=>{if(!vivo)return;sigue=!p;$('pa').hidden=!p;if(p)arr=null;$('ayu').hidden=$('mar').hidden=p;if(p)for(const k in TE)TE[k]=0};
// sin tocar el ratón, la cámara se va poniendo sola detrás del soldado
let raton=0;const vuelta=a=>Math.atan2(Math.sin(a),Math.cos(a));
const mira=(dx,dy)=>{raton=performance.now();cam.yaw-=dx*.0026;cam.pit=cl(cam.pit+dy*.0022,-.32,.95)};
addEventListener('keydown',e=>{if(!vivo)return;if(e.code==='Escape'){pausa(sigue);return}if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)||e.code==='Space'&&sigue){TE[e.code]=1;e.preventDefault();if(!sigue)return;$('ayu').classList.add('fuera')}});
addEventListener('keyup',e=>{TE[e.code]=0});addEventListener('blur',()=>{if(vivo&&sigue)pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo)pausa(true)});
// el ratón gira la vista mientras se mantiene pulsado
cv.addEventListener('pointerdown',e=>{if(!vivo||!sigue)return;arr=[e.clientX,e.clientY];cv.setPointerCapture?.(e.pointerId);});
for(const n of['pointerup','pointercancel','lostpointercapture'])addEventListener(n,()=>arr=null);cv.addEventListener('contextmenu',e=>{if(vivo&&sigue)e.preventDefault()});addEventListener('pointermove',e=>{if(!vivo||!sigue)return;if(arr){mira(e.clientX-arr[0],e.clientY-arr[1]);arr=[e.clientX,e.clientY]}});
addEventListener('wheel',e=>{if(vivo)cam.dist=cl(cam.dist+e.deltaY*.003,2.2,6.5)},{passive:true});
$('an').onclick=$('an0').onclick=pasear;
// el portátil ya está medido: lo primero al abrir es andar
if(window.NOSALA_PASEO){const i=$('inicio');i.querySelector('h1').textContent='Nosala';i.querySelector('p').textContent='Acabas de despertar en la playa. Anda, corre y para. La marea sube y baja en tres minutos y medio.';const a=$('an0'),m=$('me');a.hidden=false;a.className='';m.className='se';m.before(a)}
$('se').onclick=()=>{pausa(false);cv.focus?.()};$('sa').onclick=()=>{vivo=0;pantalla(ultimo?'fin':'inicio')};window.NOSALA_PASEAR=pasear;
if(movil)pantalla('movil');else pantalla('inicio');
$('me').onclick=medir;$('ot').onclick=medir;addEventListener('resize',()=>{if(M&&!ocupado)tam()});window.NOSALA_MEDIR=medir;window.NOSALA_ENSENA=ensena;
if(q.has('ya'))medir();if(q.has('paseo'))pasear();
