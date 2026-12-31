// Capítulo: el alba. Bajas a la playa, haces una balsa con lo que ha dejado la marea y te vas. Si él sigue vivo, el mar te devuelve: nadie sale de Nosala. Si ha muerto, te deja ir.
import {alt,cl,ss,lp} from './terreno.js';import {pasea} from './pasea.js';import {sigueYendo} from './manos.js';import {tacto} from './palpa.js';import {sumaMar} from './ruidos-mar.js';import {voces} from './voces.js';import {objetos,piso} from './objetos.js';import {ruidosDia} from './ruidos-dia.js';import {gol} from './ola.js';import {bolsa,reparte,COSAS,ALBA} from './cosas.js';import {guia,quietud} from './guia.js';
const {hypot,sin,cos,atan2,PI,exp,min,max,abs}=Math;
// lo que lleva la balsa, en el orden en que se pone
const LLEVA=['rama','rama','rama','cuerda','vela'],VIENE=6.2,FINM=12.4; // segundos de mar: cuándo asoma la ola y cuándo llega
export async function alba(X){const{M,E,so,di,voz,T:T_,vibra,op={}}=X,C=M.CALA,[bx,bz]=C.botadura,W=await pasea(X,{ini:[...C.salida,0],mar:.6});W.mo=X.mo;const s=W.s,cam=W.cam,ob=objetos(M),ta=tacto({M,s,so}),mar_=sumaMar(so),su=piso(M),v3=M.cam.position.clone(),B=bolsa({semilla:E.semilla,E});so?.suma?.(ruidosDia(24000),24000);if(!E.rota)voces(so,X.lee,{o_fin:['o_fin',[1,3,.4,0,0,14]]});
 // ---- lo que ha traído la marea ----
 const L=reparte({sitios:C.restos.filter(q=>hypot(q[0]-bx,q[1]-bz)>4&&hypot(q[0]-bx,q[1]-bz)<26),semilla:E.semilla+E.vueltas*7+3,desde:[bx,bz],que:ALBA}).map((q,i)=>{const o=ob.haz_(q.k,i);o.o.position.set(q.x,su(q.x,q.z),q.z);o.o.rotation.y=q.g;o.o.scale.setScalar(q.k==='rama'?1.5:1.25);M.e.add(o.o);return{...q,o:o.o,hay:true}});
 // ---- la balsa, a trozos ----
 if(B.hay('balsa')){B.quita('balsa');E.balsa=LLEVA.length}/* si ya la hizo de día, ahí está */const ba=C.balsa(),pon=E.balsa??=0;ba.o.position.set(bx,su(bx,bz)+.02,bz);ba.o.rotation.y=C.botadura[2]||0;M.e.add(ba.o);ba.pon(pon,LLEVA.length);
 let fase='anda',t=0,/* lo que está cogiendo, y lo que acaba de coger, camino de la capa */co=null,tr=null,va=null,ti=9,av=0,sx=bx,sz=bz,neg=0,vel=0,tm=0,lle=0;const pasa=n=>{fase=n;t=0;neg=0},toca=T_('Toca','E');
 if(op.playa)W.pon(bx-4,bz-9,.4);else W.pon(C.salida[0]+.6,C.salida[1]+2.5,.16);cam.yaw=s.g;cam.pit=.06;
 /* la balsa: su borde más a mano, y que no se ponga encima de los palos */const enB=(x,z)=>{const g=ba.o.rotation.y,a=x-bx,b=z-bz;return[a*cos(g)-b*sin(g),a*sin(g)+b*cos(g)]},borde=()=>{const g=ba.o.rotation.y,q=enB(s.x,s.z),u=cl(q[0],-1,1),v=cl(q[1],-1.72,1.72);return{x:bx+u*cos(g)+v*sin(g),y:ba.o.position.y+.32,z:bz-u*sin(g)+v*cos(g)}},obB={ocupa:(x,z)=>{const q=enB(x,z);return abs(q[0])<1.25&&abs(q[1])<1.95||M.ob.ocupa(x,z)},fuera:M.ob.fuera&&((x,z)=>M.ob.fuera(x,z))};const puño=l=>W.so_.puño(l,M.cam.position.clone());
 const libre=()=>fase==='anda'&&!s.c.ges&&!co,falta=()=>LLEVA[E.balsa],delante=()=>{if(!libre())return null;let b=null,m=1.55;for(const q of L)if(q.hay){const d=hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;b={k:'cosa',q,x:q.x,y:q.o.position.y+.22,z:q.z}}}if(b)return b;const d=hypot(bx-s.x,bz-s.z);if(d<2.9){if(E.balsa>=LLEVA.length)return{k:'empuja',x:bx,y:ba.o.position.y+.7,z:bz};if(B.hay(falta()))return{k:'monta',x:bx,y:ba.o.position.y+.5,z:bz}}return null};
 // el viento, si te paras: a lo que le falta a la balsa, y luego a la balsa
 let pq=0;const qui=quietud();const G=guia(M,so,{cam,meta:()=>{const k=falta();if(!k||B.hay(k))return[bx,bz];let b=[bx,bz],m=1e9;for(const q of L)if(q.hay&&q.k===k){const d=hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;b=[q.x,q.z]}}return b}});
 const Y={cam,s,fin:null,G,ico:()=>fase==='anda'&&libre()?{dos:s.agach?'pie':'agach'}:null,L,B,foco:W.foco,W,estado:()=>({fase,t:+t.toFixed(1),x:+s.x.toFixed(1),z:+s.z.toFixed(1),balsa:E.balsa,lleva:E.bolsa.map(q=>q.k).join()}),ve:pasa,delante,
  paso(dt,m){t+=dt;tm+=dt;
   // va por su pie hasta lo que se ha tocado
   if(va){const d=hypot(va.x-s.x,va.z-s.z);if(fase!=='anda'||!sigueYendo(va,m,s,dt)||va.q&&!va.q.hay)va=null;else if(libre()&&(d<va.R||va.t>.6&&s.lib===0&&d<va.R+.7)){const q=va.q;va=null;Y.toque(0,0,q)}else if(!s.c.ges)s.pulgar=null,m={...m,ox:(va.x-s.x)/d,oz:(va.z-s.z)/d,corre:d>7||!!m.corre&&!s.agach&&d>2.4}}
   s.salva=fase==='anda'&&(!va||hypot(va.x-s.x,va.z-s.z)>3)?ta.bajo:null;/* el tronco caído se pasa por encima (toca.js) */
   W.paso(dt,m,{manda:fase==='anda'});
   if(co&&!s.c.ges)co=null;/* cuando la mano llega (coger.js), la cosa sube con ella */if(co?.a.llega(dt,puño)){const q=co;co=null;if(q.k==='cosa'){q.q.hay=false;tr={o:q.q.o,t:0,e:q.q.o.scale.x};B.coge(q.q.k);voz(COSAS[q.q.k].n.replace(/^./,l=>l.toUpperCase()),1300);so?.pon('coge');vibra(10);if(q.q.k===falta()&&!E.balsa&&!lle){lle=1;di('Llévalo al tronco de la orilla.',4200)}}
     else if(q.k==='monta'){while(B.hay(falta())&&LLEVA[E.balsa]===q.que){B.quita(falta());E.balsa++;if(q.que!=='rama')break}ba.pon(E.balsa,LLEVA.length);so?.pon('madera');so?.pon('coge');vibra(16);X.guarda();if(E.balsa>=LLEVA.length)di(toca+': échala al agua.',3600)}}
   if(tr){tr.t+=dt;const k=ss(.40,.68,tr.t);tr.o.position.lerp(puño('R'),1-exp(-dt*22));tr.o.scale.setScalar(tr.e*max(.02,1-k));if(k>=1){tr.o.visible=false;tr=null}}{const m=W.so_.mano;if(m){m.R.agarra=tr?1:0;m.R.abierta=co&&co.a.t>.2?.8:0;m.R.prisa=co||tr?16:11}}
   if(fase==='anda'){if(!av&&t>1.8){av=1;di(E.rota?'El mar está en calma.':'Baja a la playa. Vete de aquí.',4600)}const d=hypot(bx-s.x,bz-s.z);if(d<16&&av===1&&E.balsa<LLEVA.length){av=2;di('Haz una balsa: tres palos, una cuerda y una vela.',5600)}}
   else navega(dt);
   pq=qui(dt,s.x,s.z,!(fase==='anda'&&libre()&&!va)||hypot(m?.ox||0,m?.oz||0)>.05);G.paso(dt,{x:s.x,z:s.z,quieto:pq,on:fase==='anda'});const o=delante();W.brilla(o||cerca());W.suena({mar:fase==='anda'?.62:.8,alba:.8,dia:.6});return[]},
  toque(px=0,py=0,de=null){if(X._f)return;if(fase==='mar'&&!E.rota){if(E.vueltas&&t>3&&t<VIENE)t=VIENE;return 1}let o=delante();
   // con el dedo: lo que se toca, aunque esté a unos pasos
   if((px||py)&&fase==='anda'){let b=null,m=M.cam.aspect<1?.10:.085;const lejos=(x,y,z)=>{v3.set(x,y,z).project(M.cam);return v3.z>1?9:hypot((v3.x-px)*M.cam.aspect,v3.y-py)*.5},mide=(x,y,z,e)=>{if(hypot(x-s.x,z-s.z)>26)return;const w=lejos(x,y,z);if(w<m){m=w;b=e}};for(const q of L)if(q.hay)mide(q.x,q.o.position.y+.12,q.z,{x:q.x,z:q.z,q,R:1.1});if(E.balsa>=LLEVA.length||B.hay(falta())){const m0=m;m=max(m,.16);const b0=b;b=null;mide(bx,ba.o.position.y+.4,bz,{x:bx,z:bz,R:2.2});if(!b||b0&&m0<m){b=b0}}/* si aún está cogiendo otra, esta espera su turno */if(b&&(!libre()||hypot(b.x-s.x,b.z-s.z)>b.R+.2)){va={...b,t:0};s.agach=false;return'va'}
    // lo de al lado, solo si el dedo ha dado ahí; y si hay dos cosas juntas, la que se toca
    if(!o||lejos(o.x,o.y,o.z)>(o.k==='cosa'?.17:.22)){/* lo demás, si está cerca, lo mira y suena (toca.js) */const p=libre()&&ta.palpa(px,py);if(p)ta.nota(p);return null}if(b?.q&&o.k==='cosa')o={k:'cosa',q:b.q,x:b.x,z:b.z}}
   if(!o)return null;if(de?.hay&&o.k==='cosa')o={k:'cosa',q:de,x:de.x,z:de.z};if(o.k==='empuja'){pasa('empuja');s.c.haz('coge',{ritmo:.8,rumbo:atan2(bx-s.x,bz-s.z)});so?.pon('madera',{tono:.7,vol:1.3});return 1}/* alargar la mano, sí; a rastras, no: si aún no llega, da un paso más */if(o.k==='cosa'&&hypot(o.x-s.x,o.z-s.z)>1.3){va={x:o.x,z:o.z,q:o.q,R:1.1,t:0};return'va'}co={k:o.k,q:o.q,que:falta(),a:o.k==='cosa'?W.coge({x:o.x,y:o.q.o.position.y+.05,z:o.z}):W.coge(borde(),{ob:obB})};return o.k},
  agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(fase==='anda')W.gira(a,b);else{gy-=a;gp=cl(gp+b,-.3,.5)}},rueda:W.rueda,tira(){G.tira();O?.fuera()}};let gy=0,gp=0,O=null;
 // lo que hay por la playa, con un brillo que llama desde lejos
 const cerca=()=>{if(fase!=='anda')return null;/* con lo que falta encima, lo que llama es la balsa */if(E.balsa>=LLEVA.length||B.hay(falta()))return{x:bx,y:ba.o.position.y+.55,z:bz};let b=null,m=13;for(const q of L)if(q.hay&&q.k===falta()&&!B.hay(q.k)){const d=hypot(q.x-s.x,q.z-s.z);if(d<m){m=d;b=q}}return b&&{x:b.x,y:b.o.position.y+.25,z:b.z}};
 // ---------- el mar: la balsa entra, sube y baja, y se aleja hacia el sol ----------
 function navega(dt){const v=M.cam.aspect<1;
  if(fase==='empuja'){W.libre=false;if(t>.9&&!neg){neg=1;X.tel(true,.7)}if(t>1.8){pasa('mar');W.libre=true;sz=bz+15;X.tel(false,1.4);W.sentado(bx,sz,0);so?.pon('agua',{vol:.7})}return}
  vel+=((E.rota?1.7:1.35)-vel)*(1-exp(-dt*.7));sz+=vel*dt;
  // el mar dibujado es llano: la balsa se mece encima, sin meterse. Si él sigue vivo, viene una ola de verdad
  const g=!E.rota&&t>VIENE,k=g?ss(VIENE,FINM,t):0,zO=sz+lp(64,1.2,min(1,(t-VIENE)/(FINM-VIENE))**.92),aG=(x,z)=>(M.CALA.agua?.(x,z,M.U.t.value)??0),mece=.07+.05*k,y=aG(sx,sz)+.11+mece*sin(tm*1.15)+.03*sin(tm*1.9)+(g?.9*exp(-(((zO-sz)/9)**2)):0),p=mece*.9*cos(tm*1.15)*.5+(g?.22*exp(-(((zO-sz-5)/7)**2)):0),r=.05*sin(tm*.83)+.02*sin(tm*1.7);
  if(g){O??=gol(M);O.pon({x:sx,z:zO,y:aG(sx,sz)-.05,h:lp(1.4,8.2,ss(0,.92,k)),rompe:ss(.55,1,k)});/* la ola tapa el sol */{const c=M.cam.position,al=lp(1.4,8.2,ss(0,.92,k))*.9+aG(sx,sz)-c.y;M.mando.sol=1-ss(.6,1.15,al/max(1,zO-c.z)/(M.SOL.y/hypot(M.SOL.x,M.SOL.z)))}X.vig(max(.18,.75*k))}
  if((ti-=dt)<0){ti=2.4+1.6*Math.random();so?.pon(ti>3.2?'cruje':'agua',{vol:ti>3.2?.35:.5})}
  ba.o.position.set(sx,y,sz);ba.o.rotation.set(-p,0,r);{const c=s.c;c.x=c.sx=sx-.1;c.z=c.sz=sz-.45;c.ys=y+.16+p*.45;s.x=c.x;s.z=c.z;s.y=c.ys;W.so_.viste(c,s.tela)}
  // la cámara va detrás; él mira al sol. Al final sube, y se ve lo que hay delante
  const q=E.rota?ss(9,24,t):0,D=lp(lp(4.6,5.4,ss(0,8,t)),13,q)*(v?1.25:1),a=PI+.42*(1-ss(0,E.rota?14:9,t))+gy*.5,X_=sx+sin(a)*D,Z_=sz+cos(a)*D,H=y+lp(1.35,5.5,q)+gp;M.cam.position.set(X_,max(H,aG(X_,Z_)+.45),Z_);M.cam.lookAt(sx,y+lp(1.05,2.2,q)+1.5*k*k,sz+3);if(g)M.cam.rotation.z+=.05*k*sin(tm*.9);
  if(E.rota){if(t>10&&av<9){av=9;X.creditos()}}
  else{if(t>VIENE-1.6&&av<8){av=8;so?.pon('trueno',{vol:.8});so?.musica?.('alba',{dios:1})}if(g&&av<8.5&&k>.45){av=8.5;so?.pon('ola',{vol:1.1,tono:.82})}if(t>FINM-.35&&!neg){neg=1;X.tel(true,.3)}if(t>FINM+.1&&av<9){av=9;so?.pon('traga',{vol:1});O?.fuera();O=null;X.luego(1100,()=>X.vuelve())}}}
 return Y}
