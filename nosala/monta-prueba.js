// Prueba para montar a Janto en la loma: subir, paso, trote, galope y carrera, bajarse, que espere y que venga al silbido. ?graba: sin jugador, para pruebas y vídeo.
import {Vector3} from 'three';import {crea as mundo} from './motor.js';import {loma} from './loma.js';import {alt} from './terreno.js';import {caminante,camara} from './andar.js';import {bancoDe,ang} from './mov.js';import {armario,LLEVA} from './ropa.js';import {bicho} from './bicho.js';import {crea} from './monta.js';import {manos} from './manos.js';import {sonido} from './sonido.js';import {ruidos} from './ruidos.js';import {pasos} from './pasos.js';import {ambienta} from './pasea.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),GR=q.has('graba'),dedo=matchMedia('(pointer:coarse)').matches,movil=dedo&&Math.min(screen.width,screen.height)<760,lee=window.NOSALA_LEE||(async f=>(await fetch('datos/'+f)).arrayBuffer());
let ALTO=+(q.get('h')||(movil?480:720));const TOPE=ALTO,tam=()=>{const a=Math.min(2.4,Math.max(.45,innerWidth/Math.max(1,innerHeight))),H=GR?innerHeight:Math.round(Math.sqrt(ALTO*ALTO*16/9/a)),W=GR?innerWidth:Math.round(H*a);M?.mide(W,H);return[W,H]};
$('como').textContent=dedo?'Pulgar izquierdo, andar: cuanto más lejos, más corre. Toca, para subirte. Dos toques, silbar. Desliza hacia abajo, bajarte.':'W A S D, andar. E, subirte. Mayúsculas, galope. Espacio, a toda carrera. S, frenar. C, bajarte. F, silbar. El ratón, mirar.';
let M,s,J,so=null,cam,cu,mo=null,vi=0,vivo=false;
const dice=(t,ms=4200)=>{const d=$('dice');clearTimeout(di);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');di=setTimeout(()=>d.classList.remove('ve'),ms)};let di=0;
const[w,h]=[GR?innerWidth:1280,GR?innerHeight:720];
M=window.M=await mundo({canvas:$('c'),lee,ancho:w,alto:h,sitio:loma({calidad:+(q.get('c')||(movil?.5:.85)),hora:q.get('hora')||'ocaso'})});M.alt=alt;if(!GR)tam();
cu=M.soldado();cu.desarma();(await armario(M,lee)).viste(cu,LLEVA.isla);cam=camara(M.cam);cam.tapa=(x,z)=>{for(const[a,b,R]of M.CIR||[])if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return false};
const pie=(...a)=>so&&(P??=pasos(so,M))(...a);let P=null;
s=caminante(await bancoDe(lee,M.D.ind.huesos),M.ob,{x:0,z:14,g:Math.PI,armado:false,huella:(x,z,r,izq)=>pie(x,z,{v:s.v,izq})});
const b=await bicho(M,lee,'janto',{ancho:2.3,alto:3.4,pelaje:true});const sue={get pon(){return(...a)=>so?.pon(...a)}};
J=crea({M,b,s,cu,cam,so:sue,mirado:()=>mo?mo.mirado():9});
const pon=(x=0,z=14,g=Math.PI,jx=1.6,jz=9,jg=Math.PI)=>{s.pon(x,z,g);s.c.vie=[2,1.2];for(let i=0;i<40;i++)s.paso(1/50,0,0,false,-99);J.pon(jx,jz,jg);cam.li=false;cam.yaw=g;cam.pit=.10;cam.dist=cam.d=4.1};pon();
/** un cuadro del juego, sin dibujar */
const paso=(dt,m={})=>{const ra=M.racha(s.x,s.z);vi+=(ra-vi)*(1-Math.exp(-dt*3));const k=1.6+5.4*vi;s.c.vie=[M.VIE[0]*k,M.VIE[1]*k];
 if(!J.paso(dt,m,-99)){s.mira=cam.yaw;s.alto=cam.pit-.17;if(m.mueve&&s.v>.4&&(mo?mo.mirado():9)>1.5){const d=ang(s.g-cam.yaw);cam.yaw+=Math.sin(d)*(Math.abs(d)>2.4?0:1)*.55*dt}for(let n=Math.max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,m.ox||0,m.oz||0,m.corre,-99);J.remata(dt);cu.viste(s.c,s.tela);cam.pon(dt,s,-99,1.42)}
 cu.o.visible=cam.d>.8};
const foco=new Vector3(),dib=dt=>{foco.set(s.x,s.y,s.z);b.pj?.cuida(b.o,0,0);M.dibuja(dt,foco)};
window.P={M,s,J,b,cu,cam,pon,paso,dib,ang,V:Vector3};
if(GR){$('ini').hidden=true;window.listo=1}else{const en=$('en');en.disabled=false;en.textContent='Montar';paso(1/60);dib(1/60);
 const quien={activo:()=>vivo,toque:()=>J.toque()&&(dice(''),1),doble:()=>{J.silba();return 1},agacha:()=>J.baja(),abajo:()=>J.baja(),gira:(x,y)=>{cam.yaw-=x;cam.pit=Math.min(.95,Math.max(-.42,cam.pit+y))},rueda:d=>{cam.dist=Math.min(7,Math.max(2.4,cam.dist+d*.003));J.d0=cam.dist},pausa:()=>{vivo=false;mo.suelta();$('ini').hidden=false;en.textContent='Seguir';so?.pausa?.()}};mo=manos($('c'),quien);
 en.onclick=async()=>{$('ini').hidden=true;vivo=true;$('c').focus();mo.raton();if(!so)try{const ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();so=await sonido({lee,ctx:ac});so.suma?.(ruidos(24000),24000);so.arranca()}catch(e){console.warn(e)}else so.sigue?.();dice(dedo?'Acércate a Janto y toca.':'Acércate a Janto y pulsa E.',6000)};
 let a=performance.now(),av='',t=0;const med=[];const bucle=n=>{requestAnimationFrame(bucle);const real=(n-a)/1000,dt=Math.min(.06,Math.max(.001,real));a=n;if(!vivo)return;t+=dt;paso(dt,mo.mando(cam.yaw));dib(dt);ambienta(M,so,vi);
  const y=J.yo;if(y!==av){if(y==='monta'&&av==='sube')dice(dedo?'Lleva el pulgar más lejos para correr. Desliza hacia abajo para bajarte.':'W, andar. Mayúsculas, galope. Espacio, a toda carrera. C, bajarte.',6500);if(y==='pie'&&av==='baja')dice(dedo?'Explora. Te espera aquí. Dos toques, y viene.':'Explora. Te espera aquí. F, y viene.',5500);av=y}
  if(real<4){med.push(real);if(med.length>=60){const m=med.reduce((p,c)=>p+c)/60;med.length=0;(window.ff??=[]).push([+(1/m).toFixed(1),ALTO]);if(m>1/34&&ALTO>400){ALTO-=60;tam()}else if(m<1/55&&ALTO<TOPE){ALTO+=60;tam()}}}};requestAnimationFrame(bucle);
 addEventListener('resize',()=>{tam();dib(1e-3)});window.listo=1}
