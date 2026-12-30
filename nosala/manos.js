// Las manos del jugador, iguales en toda la partida y sin botones. En el móvil: el pulgar izquierdo anda y el derecho hace todo lo demás.
//   derecho: arrastrar = mirar · toque = usar · dos toques = silbar o contestar · mantener = apuntar, soltar = tirar · hacia abajo = agacharse · hacia arriba = levantarse o tablilla
//   ordenador: W A S D y Mayúsculas · ratón, mirar · clic o E, usar · F, dos toques · botón derecho, mantener · C, abajo · M, arriba · B, la capa
// quien = {activo(), pesca() → el dedo manda dónde se golpea, apunta(px,py), toque(px,py)→algo o nada, doble(), abajo(), arriba(), agacha(), tablilla(), capa(), mantiene(si)→bool, gira(dx,dy), pausa()}; lo que falte, no hace nada
// los tiempos salen de la hora del propio dedo (timeStamp): si el aparato va a tirones, un toque sigue siendo un toque
const {hypot,abs,max}=Math,$=i=>document.getElementById(i),ya=()=>performance.now();export const vibra=n=>{try{navigator.vibrate?.(n)}catch{}};
export function manos(cv,quien){const TE={};let D=null,palo=null,ap=false,uT=0,uK=null,rat=0,tuvo=false,sinR=false,orilla=0,tO=0,rein=0,tL=-9e3;const h=(n,...a)=>quien[n]?.(...a),pun=(x,y)=>[x/innerWidth*2-1,1-y/innerHeight*2];
 // coger el ratón para mirar; si la página no lo deja, se mira arrastrando
 const raton=()=>{if(matchMedia('(pointer:coarse)').matches||document.pointerLockElement===cv)return;const no=()=>{if(!tuvo){sinR=true;return}/* recién soltado, el navegador no lo da hasta pasado un segundo: se le pide otra vez */if(!rein)rein=setTimeout(()=>{rein=0;if(h('activo')&&document.pointerLockElement!==cv)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}},1300)};try{if(!cv.requestPointerLock)return no();cv.requestPointerLock()?.catch?.(no)}catch{no()}};
 document.addEventListener('pointerlockerror',()=>{if(!tuvo)sinR=true});document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv){tuvo=true;sinR=false}else if(tuvo&&h('activo')){tL=ya();h('pausa')}});
 const gira=(dx,dy,k)=>{rat=ya();h('gira',dx*.0026*k,dy*.0022*k)};
 const toque=(x=innerWidth/2,y=innerHeight/2,t=ya())=>{if(t-uT<340&&!uK){uT=0;h('doble');return}uT=t;uK=h('toque',...pun(x,y));if(uK)vibra(8)},mant=v=>{if(v===ap)return;ap=v?h('mantiene',true)!==false:(h('mantiene',false),false);if(ap)vibra(14)};
 cv.addEventListener('pointerdown',e=>{if(!h('activo'))return;const tac=e.pointerType==='touch';// el clic que coge el ratón no hace nada más
  if(!tac&&document.pointerLockElement!==cv&&!sinR){raton();return}
  try{cv.setPointerCapture(e.pointerId)}catch{}if(!tac&&e.button===2){mant(true);return}
  if(tac&&e.clientX<innerWidth*.44&&!palo){palo={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:e.timeStamp,m:0};return}
  if(!D){if(tac&&h('pesca'))h('apunta',...pun(e.clientX,e.clientY));const d=D={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:e.timeStamp,gx:0,gy:0,m:false,ap:false,tac,/* con el ratón cogido, un clic es siempre el centro */lk:!tac&&document.pointerLockElement===cv};if(tac)d.r=setTimeout(()=>{if(D===d&&!d.m){mant(true);d.ap=ap}},230)}});
 addEventListener('pointermove',e=>{if(!h('activo'))return;if(document.pointerLockElement===cv&&e.pointerType!=='touch'){gira(e.movementX,e.movementY,.8);if(D)D.lk=true;return}
  // sin poder coger el ratón, mira con solo moverlo; pegado a un borde, sigue girando
  if(sinR&&e.pointerType!=='touch'){const f=e.clientX/innerWidth;/* con la capa abierta manda el cursor de verdad */if(h('cursor',...pun(e.clientX,e.clientY))){orilla=0;return}orilla=f<.06?-1:f>.94?1:0;gira(e.movementX,e.movementY,.95);if(D&&hypot(e.clientX-D.x0,e.clientY-D.y0)>9)D.m=true;return}
  if(palo&&e.pointerId===palo.id){palo.dx=e.clientX-palo.x;palo.dy=e.clientY-palo.y;const l=hypot(palo.dx,palo.dy);palo.m=max(palo.m,l);if(palo.m>(h('pesca')?46:9)){const p=$('pal'),k=max(1,l/48);p.hidden=false;p.style.left=palo.x+'px';p.style.top=palo.y+'px';p.firstElementChild.style.transform=`translate(${palo.dx/k}px,${palo.dy/k}px)`}}
  else if(D&&e.pointerId===D.id){if(!D.m&&hypot(e.clientX-D.x0,e.clientY-D.y0)>(D.tac?11:5))D.m=true;if(D.tac&&h('pesca'))h('apunta',...pun(e.clientX,e.clientY));else if(D.m||D.ap){const dx=e.clientX-D.x,dy=e.clientY-D.y;D.gx+=dx;D.gy+=dy;gira(dx,dy,D.tac?1.75:1)}D.x=e.clientX;D.y=e.clientY}});
 document.documentElement.addEventListener('mouseleave',()=>orilla=0);
 const suelta=(e,no)=>{if(e.pointerType!=='touch'&&e.button===2){mant(false);return}if(palo?.id===e.pointerId){const p=palo;palo=null;$('pal').hidden=true;if(!no&&(h('pesca')?p.m<46&&e.timeStamp-p.t<900:p.m<12&&e.timeStamp-p.t<320))toque(e.clientX,e.clientY,e.timeStamp)}
  if(D?.id===e.pointerId){const d=D,t=e.timeStamp-d.t,dx=e.clientX-d.x0,dy=e.clientY-d.y0;D=null;clearTimeout(d.r);if(d.ap){mant(false);return}if(no)return;if(!d.m||d.lk){if(t<320)toque(d.lk?innerWidth/2:e.clientX,d.lk?innerHeight/2:e.clientY,e.timeStamp)}
   // un gesto rápido no debe mover la vista: se deshace lo girado
   else if(d.tac&&t<300&&abs(dy)>52&&abs(dy)>1.6*abs(dx)){gira(-d.gx,-d.gy,1.75);rat=0;vibra(6);dy>0?h('abajo'):h('arriba')}}};
 addEventListener('pointerup',e=>suelta(e,false));addEventListener('pointercancel',e=>suelta(e,true));cv.addEventListener('contextmenu',e=>e.preventDefault());
 const TOCAS={KeyE:()=>toque(),Enter:()=>toque(),Space:()=>toque(),KeyF:()=>h('doble'),KeyC:()=>h('agacha'),ControlLeft:()=>h('agacha'),KeyM:()=>h('tablilla'),KeyB:()=>h('capa'),Tab:()=>h('capa')};
 addEventListener('keydown',e=>{if(e.code==='Escape'){if(!e.repeat&&ya()-tL>400)h('pausa');return}if(!h('activo'))return;if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){TE[e.code]=1;e.preventDefault()}else if(TOCAS[e.code]){e.preventDefault();if(!e.repeat)TOCAS[e.code]()}});addEventListener('keyup',e=>{TE[e.code]=0});
 addEventListener('wheel',e=>{if(h('activo'))h('rueda',e.deltaY)},{passive:true});
 return{raton,/** no hay forma de coger el ratón: se mira arrastrando */get arrastra(){return sinR},/** lo que piden las manos ahora, con la cámara mirando a yaw. x,z: el palo sin girar */
  mando(yaw){const n=ya();if(orilla&&sinR)gira(orilla*9*Math.min(3,(n-tO)/16.7),0,1);tO=n;let x=0,z=0,co=!!(TE.ShiftLeft||TE.ShiftRight);if(TE.KeyW||TE.ArrowUp)z++;if(TE.KeyS||TE.ArrowDown)z--;if(TE.KeyA||TE.ArrowLeft)x--;if(TE.KeyD||TE.ArrowRight)x++;if(palo){const l=hypot(palo.dx,palo.dy);if(l>(h('pesca')?46:9)){x=palo.dx/l;z=-palo.dy/l;co=l>58}}const L=hypot(x,z)||1,sy=Math.sin(yaw),cy=Math.cos(yaw);return{x:x/L,z:z/L,ox:(z*sy-x*cy)/L,oz:(z*cy+x*sy)/L,mueve:!!(x||z),corre:co,apunta:ap}},
  /** segundos desde que miró a algún lado */mirado:()=>(ya()-rat)/1000,suelta(){clearTimeout(D?.r);D=palo=null;ap=false;orilla=0;$('pal').hidden=true;for(const k in TE)TE[k]=0}}}
