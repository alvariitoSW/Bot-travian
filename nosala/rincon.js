// La loma del árbol: el primer rincón de la isla con su arte. Se entra con un plano de cámara y luego se anda, con teclado y ratón o con el dedo.
import {crea} from './motor.js';import {loma,SOL} from './loma.js';import {alt,cl,ss,lp} from './terreno.js';import {caminante,camara} from './andar.js';import {banco} from './mov.js';import {sonido} from './sonido.js';import {Vector3,CatmullRomCurve3} from 'three';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),cv=$('c'),pantalla=n=>{document.body.dataset.p=n;$('inicio').hidden=n!=='inicio';$('carga').hidden=n!=='carga';$('men').hidden=n!=='isla'};
const dedo=matchMedia('(pointer:coarse)').matches,movil=dedo&&Math.min(screen.width,screen.height)<760,V=(x,y,z)=>new Vector3(x,y,z);
let M,so_,s,cam,so,ALTO=+(q.get('h')||(movil?540:720));const TOPE=ALTO,espera=()=>new Promise(r=>requestAnimationFrame(r));
// el mismo número de puntos en total sea cual sea la forma de la ventana
const tam=(h=ALTO)=>{const a=cl(innerWidth/Math.max(1,innerHeight),.45,2.4),H=Math.round(Math.sqrt(h*h*16/9/a)),W=Math.round(H*a);if(M){M.mide(W,H);M.cam.fov=a<1?62:50;M.cam.updateProjectionMatrix()}return[W,H]};
const INI=[1,9.5,Math.PI];
export async function carga(){if(M)return;pantalla('carga');await espera();await espera();const[w,h]=tam(),lee=window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer());
 M=await crea({canvas:cv,lee,ancho:w,alto:h,sitio:loma({calidad:+(q.get('c')||(movil?.5:.85))}),avisa:p=>$('ll').style.width=p*100+'%'});so_=M.soldado();const mv=JSON.parse(new TextDecoder().decode(await lee('mov.json')));
 s=caminante(banco(mv,await lee('mov.bin'),M.D.ind.huesos),M.ob,{x:INI[0],z:INI[1],g:INI[2],huella:(x,z)=>{window.NOSALA?.oye?.(s.v>2?'corre':'paso',M.camino(x,z)<.9);so?.pon(s.v>2?'corre':'paso',{vol:M.camino(x,z)<.9?.8:.5,tono:M.camino(x,z)<.9?1:.86})}});cam=camara(M.cam);cam.tapa=(x,z)=>{for(const[a,b,R]of M.arb.pies)if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return false};tam();
 vueltaAlPrincipio();cuadro(0,null);window.NOSALA={M,s,cam,cuadro,entrada,INI,so_};$('ll').style.width='100%';await espera()}
const vueltaAlPrincipio=()=>{s.pon(...INI);s.c.vie=[2,1.3];for(let i=0;i<50;i++)s.paso(1/50,0,0,false,-99);cam.li=false;cam.yaw=Math.PI-.03;cam.pit=.10;cam.dist=4.1;cam.d=4.1;cam.pon(1/60,s,-99,1.42)};
// ---------- la llegada: del mar a la hierba, y de la hierba a la espalda del soldado ----------
const DUR=13;let ruta=null;
function entrada(t){if(!ruta){cam.li=false;cam.pon(1/60,s,-99,1.42);for(let i=0;i<60;i++)cam.pon(1/60,s,-99,1.42);const f=M.cam.position.clone(),d=V(0,0,-1).applyQuaternion(M.cam.quaternion);ruta=[new CatmullRomCurve3([V(-74,17,44),V(-56,30,32),V(-37,46.5,24),V(-17,alt(-17,20)+2.6,20),V(-4,alt(-4,16)+2.1,16.4),f],false,'centripetal'),new CatmullRomCurve3([V(-150,22,-80),V(-120,34,-110),V(-60,45,-100),V(-8,50,-70),V(7,alt(8,-60)+5,-66),f.clone().addScaledVector(d,72)],false,'centripetal')]}
 const u=cl(t/DUR),k=u<.5?2*u*u*lp(1,1,u):1-2*(1-u)**2,p=ruta[0].getPoint(k),m=ruta[1].getPoint(k);p.y=Math.max(p.y,alt(p.x,p.z)+1.3);M.cam.position.copy(p);M.cam.lookAt(m);return u>=1}
// ---------- un cuadro: anda, viste, mueve la cámara y dibuja. o = {ox,oz,corre} o null durante la llegada ----------
let tr=0;
function cuadro(dt,o,t=0){dt=Math.max(dt,1e-3);const k=1.6+5.4*M.racha(s.x,s.z);tr+=(k-tr)*(1-Math.exp(-dt*3));s.c.vie=[M.VIE[0]*tr,M.VIE[1]*tr];for(let n=Math.max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,o?o.ox:0,o?o.oz:0,!!o?.corre,-99);so_.viste(s.c,s.tela);if(o)cam.pon(dt,s,-99,1.42);else if(window.NOSALA)entrada(t);M.dibuja(dt,so_.o.position);
 if(so&&M){const p=M.cam.position,b=M.borde(p.x,p.z);so.oyente(p.x,p.y,p.z,cam.yaw);so.ambiente({fuego:0,dia:1,mar:lp(.52,.12,ss(4,45,b)),viento:cl(.22+.62*(tr-1.6)/5.4),nube:0,tension:0,alba:0})}}
// ---------- jugar ----------
const TE={};let vivo=0,vez=0,sigue=false,mira=null,palo=null,raton=0,intro=false;const di=(t,ms=6500)=>{const d=$('dice');clearTimeout(di.r);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');di.r=setTimeout(()=>d.classList.remove('ve'),ms)};
const vuelta=a=>Math.atan2(Math.sin(a),Math.cos(a)),salta=()=>{if(intro)intro='fin'};
async function jugar(){if(vivo)return;let ac=null;try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});ac.resume()}catch{}
 try{await carga()}catch(e){console.error(e);pantalla('inicio');$('fr').textContent='Este navegador no ha podido dibujar la isla. Puedes ver el vídeo.';$('en').hidden=true;$('ve').className='';return}
 if(ac&&!so){try{so=await sonido({lee:window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer()),ctx:ac})}catch(e){console.warn(e)}}so?.arranca();
 pantalla('isla');cv.focus?.();vueltaAlPrincipio();ruta=null;const yo=vivo=++vez;sigue=true;$('pa').hidden=true;intro=!q.has('sin');let t=0,a=await espera(),dicho=false;$('nom').classList.toggle('ve',!!intro);setTimeout(()=>$('nom').classList.remove('ve'),5200);
 const med=[];let lentos=0,buenos=0,tt=0;
 while(vivo===yo){const b=await espera(),real=(b-a)/1000,dt=Math.min(real,.06);a=b;if(!sigue)continue;tt+=dt;
  if(intro){t+=dt;if(intro==='fin')t=DUR;cuadro(dt,null,t);if(t>=DUR){intro=false;$('nom').classList.remove('ve')}}
  else{let x=0,z=0,co=TE.ShiftLeft||TE.ShiftRight;if(TE.KeyW||TE.ArrowUp)z++;if(TE.KeyS||TE.ArrowDown)z--;if(TE.KeyA||TE.ArrowLeft)x--;if(TE.KeyD||TE.ArrowRight)x++;if(palo){const l=Math.hypot(palo.dx,palo.dy);if(l>10){x=palo.dx/l;z=-palo.dy/l;co=l>52}}
   if(!dicho){dicho=true;di(dedo?'Pulgar izquierdo para andar. El derecho, para mirar.':'W A S D para andar. Mayúsculas para correr. Arrastra el ratón para mirar.',8000)}
   const L=Math.hypot(x,z)||1,sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw);s.mira=cam.yaw;s.alto=cam.pit-.17;if(performance.now()-raton>1600&&(x||z)&&s.v>.4){const d=vuelta(s.g-cam.yaw);cam.yaw+=Math.sin(d)*(Math.abs(d)>2.4?0:1)*.55*dt}
   cuadro(dt,{ox:x||z?(z*sy-x*cy)/L:0,oz:x||z?(z*cy+x*sy)/L:0,corre:co})}
  // fluidez: si va justo, primero menos hierba; después, menos puntos
  if(real<.5){med.push(real);if(med.length>=50){const m=med.reduce((p,c)=>p+c)/med.length;med.length=0;if(m>1/36){buenos=0;if(M.mando.det>.45)M.mando.det=Math.max(.4,M.mando.det-.2);else if(ALTO>400){ALTO-=60;tam()}}else if(m<1/50&&++buenos>4){buenos=0;if(ALTO<TOPE){ALTO+=60;tam()}else if(M.mando.det<1)M.mando.det=Math.min(1,M.mando.det+.2)}ff.push([+(1/m).toFixed(1),ALTO,+M.mando.det.toFixed(1)]);if(ff.length===12)apunta()}}}}
// la fluidez de verdad se guarda una vez, para afinar la isla a cada ordenador
const ff=[];const apunta=async()=>{try{const db=await window.claude?.use?.('db');if(!db)return;const g=M.gl,x=g.getExtension('WEBGL_debug_renderer_info'),f=new Date().toISOString();await db.doc('loma/'+f.replace(/[^0-9]/g,'').slice(0,17)).set({fecha:f,ff:JSON.stringify(ff),tarjeta:String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),ventana:innerWidth+'x'+innerHeight,movil})}catch(e){console.warn(e)}};
const pausa=p=>{if(!vivo||!M)return;sigue=!p;$('pa').hidden=!p;$('men').hidden=p;mira=palo=null;$('pal').hidden=true;for(const k in TE)TE[k]=0;p?so?.pausa():so?.sigue()};
addEventListener('keydown',e=>{if(!vivo)return;if(e.code==='Escape'){pausa(sigue);return}if(!sigue)return;if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)||e.code==='Space'){TE[e.code]=1;e.preventDefault();salta()}});addEventListener('keyup',e=>{TE[e.code]=0});
addEventListener('blur',()=>{if(vivo&&sigue)pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo&&sigue)pausa(true)});
cv.addEventListener('pointerdown',e=>{if(!vivo||!sigue)return;if(intro){salta();return}cv.setPointerCapture?.(e.pointerId);if(e.pointerType==='touch'&&e.clientX<innerWidth*.45&&!palo){palo={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const p=$('pal');p.hidden=false;p.style.left=palo.x+'px';p.style.top=palo.y+'px';p.firstElementChild.style.transform='';di('')}else if(!mira)mira={id:e.pointerId,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(palo&&e.pointerId===palo.id){palo.dx=e.clientX-palo.x;palo.dy=e.clientY-palo.y;const l=Math.max(1,Math.hypot(palo.dx,palo.dy)/50);$('pal').firstElementChild.style.transform=`translate(${palo.dx/l}px,${palo.dy/l}px)`}else if(mira&&e.pointerId===mira.id){const k=e.pointerType==='touch'?1.7:1;raton=performance.now();cam.yaw-=(e.clientX-mira.x)*.0026*k;cam.pit=cl(cam.pit+(e.clientY-mira.y)*.0022*k,-.42,.95);mira.x=e.clientX;mira.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(palo?.id===e.pointerId){palo=null;$('pal').hidden=true}if(mira?.id===e.pointerId)mira=null});cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(vivo&&sigue)cam.dist=cl(cam.dist+e.deltaY*.003,2.2,8)},{passive:true});addEventListener('resize',()=>tam());
$('en').onclick=jugar;$('men').onclick=()=>pausa(true);$('se').onclick=()=>{pausa(false);cv.focus?.()};$('ot').onclick=()=>{vivo=0;so?.pausa();$('pa').hidden=true;pantalla('inicio')};
const vid=v=>{$('vi').hidden=!v;const m=$('mp');v?m.play().catch(()=>{}):m.pause()};$('ve').onclick=()=>vid(true);$('ce').onclick=()=>vid(false);
if(q.has('ya'))jugar();if(q.has('graba'))carga().then(()=>{pantalla('isla');$('men').hidden=true;window.listo=1});
