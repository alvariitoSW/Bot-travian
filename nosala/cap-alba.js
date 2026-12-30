// Capítulo: el alba. Bajas a la playa, haces una balsa con lo que ha dejado la marea y te vas. Si él sigue vivo, el mar te devuelve: nadie sale de Nosala. Si ha muerto, te deja ir.
import {alt,cl,ss,lp} from './terreno.js';import {pasea} from './pasea.js';import {sumaMar} from './ruidos-mar.js';import {voces} from './voces.js';import {objetos,piso} from './objetos.js';import {bolsa,reparte,COSAS,ALBA} from './cosas.js';
const {hypot,sin,cos,atan2,PI,exp,min,max,abs}=Math;
// lo que lleva la balsa, en el orden en que se pone
const LLEVA=['rama','rama','rama','cuerda','vela'];
export async function alba(X){const{M,E,so,di,voz,T:T_,vibra,op={}}=X,C=M.CALA,[bx,bz]=C.botadura,W=await pasea(X,{ini:[...C.salida,0],mar:.6});W.mo=X.mo;const s=W.s,cam=W.cam,ob=objetos(M),mar_=sumaMar(so),su=piso(M),B=bolsa({semilla:E.semilla,E});if(!E.rota)voces(so,X.lee,{o_fin:['o_fin',[1,3,.4,0,0,14]]});
 // ---- lo que ha traído la marea ----
 const L=reparte({sitios:C.restos.filter(q=>hypot(q[0]-bx,q[1]-bz)>4&&hypot(q[0]-bx,q[1]-bz)<26),semilla:E.semilla+E.vueltas*7+3,desde:[bx,bz],que:ALBA}).map((q,i)=>{const o=ob.haz_(q.k,i);o.o.position.set(q.x,su(q.x,q.z),q.z);o.o.rotation.y=q.g;o.o.scale.setScalar(q.k==='rama'?1.5:1.25);M.e.add(o.o);return{...q,o:o.o,hay:true}});
 // ---- la balsa, a trozos ----
 const ba=C.balsa(),pon=E.balsa??=0;ba.o.position.set(bx,su(bx,bz)+.02,bz);ba.o.rotation.y=C.botadura[2]||0;M.e.add(ba.o);ba.pon(pon,LLEVA.length);
 let fase='anda',t=0,co=null,av=0,sx=bx,sz=bz,neg=0,vel=0,tm=0;const pasa=n=>{fase=n;t=0;neg=0},toca=T_('Toca','E');
 if(op.playa)W.pon(bx-4,bz-9,.4);else W.pon(C.salida[0]+.6,C.salida[1]+2.5,.16);cam.yaw=s.g;cam.pit=.06;
 const libre=()=>fase==='anda'&&!s.c.ges&&!co,falta=()=>LLEVA[E.balsa],delante=()=>{if(!libre())return null;let b=null,m=1.55;for(const q of L)if(q.hay){const d=hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;b={k:'cosa',q,x:q.x,y:q.o.position.y+.22,z:q.z}}}if(b)return b;const d=hypot(bx-s.x,bz-s.z);if(d<2.9){if(E.balsa>=LLEVA.length)return{k:'empuja',x:bx,y:ba.o.position.y+.7,z:bz};if(B.hay(falta()))return{k:'monta',x:bx,y:ba.o.position.y+.5,z:bz}}return null};
 const Y={cam,s,fin:null,L,B,foco:W.foco,W,estado:()=>({fase,t:+t.toFixed(1),x:+s.x.toFixed(1),z:+s.z.toFixed(1),balsa:E.balsa,lleva:E.bolsa.map(q=>q.k).join()}),ve:pasa,delante,
  paso(dt,m){t+=dt;tm+=dt;W.paso(dt,m,{manda:fase==='anda'});
   if(co&&(co.t-=dt)<=0){const q=co;co=null;if(q.k==='cosa'){q.q.hay=false;q.q.o.visible=false;B.coge(q.q.k);voz(COSAS[q.q.k].n.replace(/^./,l=>l.toUpperCase()),1300);so?.pon('coge');vibra(10);if(['rama','cuerda','vela'].every(k=>B.hay(k)))X.pista('balsa','Con tres palos, cuerda y vela se hace una balsa.')}
     else if(q.k==='monta'){while(B.hay(falta())&&LLEVA[E.balsa]===q.que){B.quita(falta());E.balsa++;if(q.que!=='rama')break}ba.pon(E.balsa,LLEVA.length);so?.pon('madera');so?.pon('coge');vibra(16);X.guarda();if(E.balsa>=LLEVA.length)di(toca+': al agua.',3600)}}
   if(fase==='anda'){if(!av&&t>1.8){av=1;di(E.rota?'El mar está en calma.':'Baja a la playa. Vete de aquí.',4600)}const d=hypot(bx-s.x,bz-s.z);if(d<16&&av===1){av=2;di('Los palos del barco flotan. Tres, una cuerda y una vela.',5600)}}
   else navega(dt);
   const o=delante();W.brilla(o||cerca());W.suena({mar:fase==='anda'?.62:.8,alba:.8,dia:.6});return[]},
  toque(){if(X._f)return;if(fase==='mar'&&t>3&&!E.rota){t=max(t,15);return 1}const o=delante();if(!o)return null;if(o.k==='empuja'){pasa('empuja');s.c.haz('coge',{ritmo:.8,rumbo:atan2(bx-s.x,bz-s.z)});so?.pon('madera',{tono:.7,vol:1.3});return 1}W.coge(o.x,o.z);co={t:.6,k:o.k,q:o.q,que:falta()};return o.k},
  agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(fase==='anda')W.gira(a,b);else{gy-=a;gp=cl(gp+b,-.3,.5)}},rueda:W.rueda,tira(){}};let gy=0,gp=0;
 // lo que hay por la playa, con un brillo que llama desde lejos
 const cerca=()=>{if(fase!=='anda')return null;let b=null,m=13;for(const q of L)if(q.hay&&q.k===falta()&&!B.hay(q.k)){const d=hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;b=q}}return b&&{x:b.x,y:b.o.position.y+.25,z:b.z}};
 // ---------- el mar: la balsa entra, sube y baja, y se aleja hacia el sol ----------
 function navega(dt){const v=M.cam.aspect<1;
  if(fase==='empuja'){W.libre=false;if(t>.9&&!neg){neg=1;X.tel(true,.7)}if(t>1.8){pasa('mar');W.libre=true;sz=bz+15;X.tel(false,1.4);W.sentado(bx,sz,0);so?.pon('agua',{vol:.7})}return}
  vel+=((E.rota?1.7:1.35)-vel)*(1-exp(-dt*.7));sz+=vel*dt;const k=E.rota?1:1-.0*t,mal=E.rota?0:ss(6,15,t),ola=(x,z)=>(M.CALA.agua?.(x,z,M.U.t.value)??0)+(.10+.55*mal)*sin(tm*1.15+z*.12)+(.05+.3*mal)*sin(tm*1.9+x*.3),y=ola(sx,sz)-.02,p=(ola(sx,sz+1)-ola(sx,sz-1))/2,r=(ola(sx+.8,sz)-ola(sx-.8,sz))/1.6;
  ba.o.position.set(sx,y,sz);ba.o.rotation.set(-atan2(p,1)*.8,0,atan2(r,1)*.8);{const c=s.c;c.x=c.sx=sx-.1;c.z=c.sz=sz-.45;c.ys=y+.16;s.x=c.x;s.z=c.z;s.y=c.ys;W.so_.viste(c,s.tela)}
  // la cámara va detrás; él mira al sol. Al final sube, y se ve lo que hay delante
  const q=E.rota?ss(9,24,t):0,D=lp(lp(4.6,5.4,ss(0,8,t)),13,q)*(v?1.25:1),a=PI+.42*(1-ss(0,14,t))+gy*.5,X_=sx+sin(a)*D,Z_=sz+cos(a)*D,H=y+lp(1.35,5.5,q)+gp;M.cam.position.set(X_,max(H,ola(X_,Z_)+.45),Z_);M.cam.lookAt(sx,y+lp(1.05,2.2,q),sz+3);if(mal)M.cam.rotation.z+=.10*mal*sin(tm*.9);
  if(E.rota){if(t>10&&av<9){av=9;X.creditos()}}
  else{if(t>5&&av<8){av=8;so?.pon('trueno',{vol:.8});so?.pon('silbo',{vol:.05})}if(t>11&&!neg){neg=1;X.tel(true,3.2)}if(t>15.2&&av<9){av=9;so?.pon('traga',{vol:1});X.vuelve()}}}
 return Y}
