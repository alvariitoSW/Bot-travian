// Las manos del jugador, iguales en toda la partida y sin botones. En el móvil: el pulgar izquierdo anda y el derecho hace todo lo demás.
//   derecho: arrastrar = mirar · toque = usar · dos toques = silbar o contestar · mantener = apuntar, soltar = tirar · hacia abajo = agacharse · hacia arriba = levantarse o tablilla
//   izquierdo: un poco, andar · más, correr · a fondo, esprintar
//   ordenador: W A S D · Mayúsculas, correr · Espacio mientras anda, esprintar · ratón, mirar · clic o E, usar · F, dos toques · botón derecho, mantener · C, abajo · M, arriba · B, la capa
// quien = {activo(), pesca() → el dedo manda dónde se golpea, apunta(px,py), toque(px,py)→algo o nada, doble(), abajo(), arriba(), agacha(), tablilla(), capa(), mantiene(si)→bool, gira(dx,dy), pausa()}; lo que falte, no hace nada
// los tiempos salen de la hora del propio dedo (timeStamp): si el aparato va a tirones, un toque sigue siendo un toque
const {hypot,abs,max,min:min_}=Math,$=i=>document.getElementById(i),ya=()=>performance.now();export const vibra=n=>{try{navigator.vibrate?.(n)}catch{}};
/** el pulgar izquierdo, en puntos de pantalla (unos 6 por milímetro): desde dónde anda, corre y va a fondo; cuánto hay que volver atrás para bajar de marcha; y a qué distancia el centro empieza a seguir al dedo */
export const PALO={muerta:8,corre:38,fondo:76,vuelve:8,sigue:88};
/** el gesto de agacharse o levantarse: cuánto recorre, en cuánto tiempo, a qué paso (más despacio es mirar) y cuánto se puede torcer. En pie, hacia arriba saca cosas: ese se pide más claro */
export const GESTO={recorre:36,tarda:380,prisa:140,tuerce:1,claro:[56,300,1.6]};
/** la marcha que pide el pulgar a l puntos de su centro: 0 anda, 1 corre, 2 a fondo. f = la que llevaba */
export const marcha=(l,f=0)=>l>PALO.fondo-(f>1?PALO.vuelve:0)?2:l>PALO.corre-(f>0?PALO.vuelve:0)?1:0;
/** ¿es un gesto? 1 hacia abajo, -1 hacia arriba, 0 no (todavía) */
export const gesto=(dx,dy,ms,claro=false)=>{const x=abs(dx),y=abs(dy),[r,t,k]=claro?GESTO.claro:[GESTO.recorre,GESTO.tarda,GESTO.tuerce];return y<r||ms>t||y<k*x||y*1000<GESTO.prisa*ms?0:dy>0?1:-1};
export function manos(cv,quien){const TE={};let D=null,palo=null,ap=false,uT=0,uK=null,rat=0,tuvo=false,sinR=false,orilla=0,tO=0,rein=0,tL=-9e3,tG=-9e3,qx=0,qy=0,tq=0;const h=(n,...a)=>quien[n]?.(...a),cu=[innerWidth/2,innerHeight*.6];let ob=null;const pun=(x,y)=>[x/innerWidth*2-1,1-y/innerHeight*2];
 // el gesto salta en cuanto se ve que lo es, sin esperar a levantar el dedo. En pie, justo después de levantarse, hacia arriba no hace nada: el que se levanta con prisa repite el gesto, y no quiere la bolsa
 const postura=(dx,dy,ms)=>{const al=dy<0&&!!h('erguido'),g=gesto(dx,dy,ms,al);if(!g)return 0;rat=0;if(al&&ya()-tG<900)return g;tG=al?tG:ya();vibra(6);g>0?h('abajo'):h('arriba');return g};
 // el aro del pulgar: su borde es el aliento que queda, y se apaga cuando no hay para correr
 const pinta=()=>{if(!palo||palo.m<=(h('pesca')?46:PALO.muerta))return;const p=$('pal'),a=h('aliento'),f=a?.corre===-1&&palo.f?'co sin':palo.f===2?'es':palo.f?'co':'',s=p.style;if(p.hidden)p.hidden=false;if(p.className!==f)p.className=f;const q=(a?1-a.falto:1).toFixed(2);if(q!==pinta.q)s.setProperty('--a',pinta.q=q);const t=palo.x.toFixed(1)+' '+palo.y.toFixed(1)+' '+palo.dx.toFixed(1)+' '+palo.dy.toFixed(1);if(t===pinta.t)return;pinta.t=t;s.left=palo.x+'px';s.top=palo.y+'px';p.firstElementChild.style.transform=`translate(${palo.dx*.62}px,${palo.dy*.62}px)`};
 // coger el ratón para mirar; si la página no lo deja, se mira arrastrando
 const raton=()=>{if(matchMedia('(pointer:coarse)').matches||document.pointerLockElement===cv)return;const no=()=>{if(!tuvo){sinR=true;return}/* recién soltado, el navegador no lo da hasta pasado un segundo: se le pide otra vez */if(!rein)rein=setTimeout(()=>{rein=0;if(h('activo')&&document.pointerLockElement!==cv)try{cv.requestPointerLock()?.catch?.(()=>{})}catch{}},1300)};try{if(!cv.requestPointerLock)return no();cv.requestPointerLock()?.catch?.(no)}catch{no()}};
 document.addEventListener('pointerlockerror',()=>{if(!tuvo)sinR=true});document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv){tuvo=true;sinR=false}else if(tuvo&&h('activo')){tL=ya();h('pausa')}});
 const gira=(dx,dy,k)=>{rat=ya();h('gira',dx*.0026*k,dy*.0022*k)};
 const toque=(x=innerWidth/2,y=innerHeight/2,t=ya())=>{if(t-uT<340&&!uK){uT=0;h('doble');return}uT=t;uK=h('toque',...pun(x,y));if(uK)vibra(8)},mant=v=>{if(v===ap)return;ap=v?h('mantiene',true)!==false:(h('mantiene',false),false);if(ap)vibra(14)};
 cv.addEventListener('pointerdown',e=>{if(!h('activo'))return;const tac=e.pointerType==='touch';// el clic que coge el ratón no hace nada más
  if(!tac&&document.pointerLockElement!==cv&&!sinR){raton();return}
  // con las manos ocupadas (atar, tallar…) el dedo es de la obra: ni anda, ni gira, ni apunta
  if(h('trabaja')){if(!ob&&(tac||e.button===0)){const lk=!tac&&document.pointerLockElement===cv;if(!lk){cu[0]=e.clientX;cu[1]=e.clientY}ob={id:e.pointerId,lk};try{cv.setPointerCapture(e.pointerId)}catch{}h('dedo','baja',cu[0],cu[1],e.timeStamp)}return}
  try{cv.setPointerCapture(e.pointerId)}catch{}if(!tac&&e.button===2){mant(true);return}
  if(tac&&e.clientX<innerWidth*.44&&!palo){palo={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:e.timeStamp,m:0,f:0};return}
  if(!D){if(tac&&h('pesca'))h('apunta',...pun(e.clientX,e.clientY));const d=D={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,t:e.timeStamp,gx:0,gy:0,ry:0,t1:0,m:false,ap:false,tac,/* con el ratón cogido, un clic es siempre el centro */lk:!tac&&document.pointerLockElement===cv};if(tac)d.r=setTimeout(()=>{if(D===d&&!d.m){mant(true);d.ap=ap}},230)}});
 addEventListener('pointermove',e=>{if(!h('activo'))return;if(ob||h('trabaja')){const lk=document.pointerLockElement===cv&&e.pointerType!=='touch';if(ob&&!lk&&e.pointerId!==ob.id)return;if(lk){cu[0]=min_(innerWidth,max(0,cu[0]+e.movementX));cu[1]=min_(innerHeight,max(0,cu[1]+e.movementY))}else{cu[0]=e.clientX;cu[1]=e.clientY}h('dedo',ob?'va':'pasa',cu[0],cu[1],e.timeStamp);return}if(document.pointerLockElement===cv&&e.pointerType!=='touch'){gira(e.movementX,e.movementY,.8);if(D)D.lk=true;return}
  // sin poder coger el ratón, mira con solo moverlo; pegado a un borde, sigue girando
  if(sinR&&e.pointerType!=='touch'){const f=e.clientX/innerWidth;/* con la capa abierta manda el cursor de verdad */if(h('cursor',...pun(e.clientX,e.clientY))){orilla=0;return}orilla=f<.06?-1:f>.94?1:0;gira(e.movementX,e.movementY,.95);if(D&&hypot(e.clientX-D.x0,e.clientY-D.y0)>9)D.m=true;return}
  if(palo&&e.pointerId===palo.id){palo.dx=e.clientX-palo.x;palo.dy=e.clientY-palo.y;let l=hypot(palo.dx,palo.dy);const pe=h('pesca');/* pasado el fondo, el centro va detrás del dedo: dar la vuelta cuesta siempre lo mismo */if(!pe&&l>PALO.sigue){const k=1-PALO.sigue/l;palo.x+=palo.dx*k;palo.y+=palo.dy*k;palo.dx*=1-k;palo.dy*=1-k;l=PALO.sigue}palo.m=max(palo.m,l);if(!pe){const f=marcha(l,palo.f);if(f===2&&palo.f!==2)vibra(12);palo.f=f}pinta()}
  else if(D&&e.pointerId===D.id){if(!D.t1&&hypot(e.clientX-D.x0,e.clientY-D.y0)>3)D.t1=e.timeStamp;if(!D.m&&hypot(e.clientX-D.x0,e.clientY-D.y0)>(D.tac?11:5))D.m=true;if(D.tac&&h('pesca'))h('apunta',...pun(e.clientX,e.clientY));else if(D.m||D.ap){const dx=e.clientX-D.x,dy=e.clientY-D.y,X=e.clientX-D.x0,Y=e.clientY-D.y0;
    if(!D.tac||D.ap||D.no)gira(dx,dy,D.tac?1.75:1);
    // ya ha hecho su gesto: lo que siga arrastrando es de más; si se queda mirando, mira
    else if(D.ya){if(e.timeStamp-D.ya>300)D.no=true}
    // aún puede ser un gesto: de lado mira ya; lo de arriba abajo se guarda hasta saberlo
    else{const ms=e.timeStamp-D.t1,g=postura(X,Y,ms);D.gx+=dx;if(g){D.ya=e.timeStamp;qx-=D.gx;clearTimeout(D.r)}else{gira(dx,0,1.75);D.ry+=dy;if(ms>GESTO.tarda||hypot(X,Y)>52){D.no=true;qy+=D.ry;D.ry=0}}}}D.x=e.clientX;D.y=e.clientY}});
 document.documentElement.addEventListener('mouseleave',()=>orilla=0);
 const suelta=(e,no)=>{if(ob&&e.pointerId===ob.id){ob=null;h('dedo','sube',cu[0],cu[1],e.timeStamp);return}if(e.pointerType!=='touch'&&e.button===2){mant(false);return}if(palo?.id===e.pointerId){const p=palo;palo=null;$('pal').hidden=true;if(!no&&(h('pesca')?p.m<46&&e.timeStamp-p.t<900:p.m<12&&e.timeStamp-p.t<320))toque(e.clientX,e.clientY,e.timeStamp)}
  if(D?.id===e.pointerId){const d=D,t=e.timeStamp-d.t,dx=e.clientX-d.x0,dy=e.clientY-d.y0;D=null;if(!d.ya)qy+=d.ry;clearTimeout(d.r);if(d.ap){mant(false);return}if(no)return;if(!d.m||d.lk){if(t<320)toque(d.lk?innerWidth/2:e.clientX,d.lk?innerHeight/2:e.clientY,e.timeStamp)}
   // el último trozo del dedo puede llegar ya levantado
   else if(d.tac&&!d.ya&&!d.no){const ms=e.timeStamp-(d.t1||d.t);if((!h('pesca')||gesto(dx,dy,ms,true))&&postura(dx,dy,ms)){qx-=d.gx;qy-=d.ry}}}};
 addEventListener('pointerup',e=>suelta(e,false));addEventListener('pointercancel',e=>suelta(e,true));cv.addEventListener('contextmenu',e=>e.preventDefault());
 // C, un escalón; dos veces seguidas o dejándola pulsada, al suelo
 /* C: un toque, un escalón; dos toques o mantenida, al suelo. Agachado donde un toque lo levantaría, espera un momento a ver qué quieres: nunca se pone en pie para luego tirarse */let tC=-9e3,rC=0;const baja_=()=>{const t=ya(),dos=t-tC<340,pul=()=>TE.KeyC||TE.ControlLeft;tC=t;clearTimeout(rC);if(dos){tC=-9e3;h('tumba');return}const e=h('echado');if(!e&&h('alzaria')){rC=setTimeout(()=>h(pul()?'tumba':'agacha'),270);return}h('agacha');if(!e)rC=setTimeout(()=>{if(pul())h('tumba')},380)};
 const TOCAS={KeyE:()=>toque(),Enter:()=>toque(),KeyF:()=>h('doble'),KeyC:()=>baja_(),ControlLeft:()=>baja_(),KeyM:()=>h('tablilla'),KeyB:()=>h('capa'),Tab:()=>h('capa')};
 addEventListener('keydown',e=>{if(e.code==='Escape'){if(!e.repeat&&ya()-tL>400)h('pausa');return}if(!h('activo'))return;if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){TE[e.code]=1;e.preventDefault()}else if(e.code==='Space'){/* parado, usa; andando, esprinta */e.preventDefault();if(!e.repeat){TE.Space=1;if(!(TE.KeyW||TE.KeyA||TE.KeyS||TE.KeyD||TE.ArrowUp||TE.ArrowLeft||TE.ArrowDown||TE.ArrowRight))toque();else h('cartel')/* con un letrero puesto, lo cierra también quien iba andando */}}else if(TOCAS[e.code]){e.preventDefault();if(!e.repeat)TE[e.code]=1;if(!e.repeat)TOCAS[e.code]()}});addEventListener('keyup',e=>{TE[e.code]=0});
 addEventListener('wheel',e=>{if(h('activo'))h('rueda',e.deltaY)},{passive:true});
 return{raton,/** no hay forma de coger el ratón: se mira arrastrando */get arrastra(){return sinR},/** lo que piden las manos ahora, con la cámara mirando a yaw. x,z: el palo sin girar */
  mando(yaw){const n=ya();if(orilla&&sinR)gira(orilla*9*Math.min(3,(n-tO)/16.7),0,1);tO=n;
   // lo guardado se da poco a poco, en una décima: la vista no salta
   if(qx||qy){const k=1-Math.exp(-min_(50,n-tq)/40),a=qx*k,b=qy*k,r=rat;h('gira',a*.0026*1.75,b*.0022*1.75);rat=r;qx-=a;qy-=b;if(hypot(qx,qy)<.4)qx=qy=0}tq=n;pinta();let x=0,z=0,co=TE.Space?2:!!(TE.ShiftLeft||TE.ShiftRight);if(TE.KeyW||TE.ArrowUp)z++;if(TE.KeyS||TE.ArrowDown)z--;if(TE.KeyA||TE.ArrowLeft)x--;if(TE.KeyD||TE.ArrowRight)x++;if(palo){const l=hypot(palo.dx,palo.dy);if(l>(h('pesca')?46:PALO.muerta)){x=palo.dx/l;z=-palo.dy/l;co=palo.f===2?2:palo.f===1}}const L=hypot(x,z)||1,sy=Math.sin(yaw),cy=Math.cos(yaw);return{x:x/L,z:z/L,ox:(z*sy-x*cy)/L,oz:(z*cy+x*sy)/L,mueve:!!(x||z),corre:co,apunta:ap}},
  /** segundos desde que miró a algún lado */mirado:()=>(ya()-rat)/1000,suelta(){clearTimeout(D?.r);D=palo=ob=null;qx=qy=0;ap=false;orilla=0;$('pal').hidden=true;for(const k in TE)TE[k]=0}}}
