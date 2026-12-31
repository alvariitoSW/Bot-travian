// El Ciego: qué oye, qué se cree y qué hace; y qué le pasa al soldado. No dibuja ni suena: deja «sucesos» para quien pinte y quien suene.
// Corre igual en Node, donde se prueba con miles de noches (test/nosala-ciego.test.mjs). Diseño: /mnt/project-files/nosala/etapa2/CIEGO.md
// Regla de la casa: no hace trampa. Nunca sabe dónde estás, solo dónde sonó algo; y lo que oye es lo que tú has hecho.
import {cl,ss,lp} from './terreno.js';import {MARCHA} from './andar.js';import {llama,TEA_AGUA} from './cielo-reglas.js';
const {hypot,atan2,sin,cos,PI,abs,min,max,exp,floor}=Math;export const ang=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
export const VIDAS=3,FLECHAS=5,AGUANTE=7,AIRE=8,TEA=80;
/** hasta dónde llega el miedo al fuego, en metros: la hoguera, la antorcha en la mano y la clavada en el suelo */
export const MIEDO={hoguera:8,mano:6.4,suelo:6};
/** alcance en metros de cada ruido, sin viento */
/** segundos que dura el surco de quien se arrastra por lo claro */export const RASTRO=30;
export const OLAS=.55,OLA_CERCA=10,OLA_LEJOS=26;
/** hasta dónde se oye un paso, en metros. pedido: a qué paso le lleva el pulgar (null, el teclado: el de su marcha de siempre). Más deprisa suena más, también agachado */
export const ruidoPaso=(v,agach,tumba,pedido=null)=>{const R=RUIDO,p=pedido;if(tumba)return R.tumba;if(agach)return p===null?R.agach:R.agach*(p/MARCHA.agacha)**1.6;if(v>MARCHA.esprinto)return R.esprinta;return v>MARCHA.corro?p===null?R.corre:R.corre*(max(p,MARCHA.corro)/MARCHA.corre)**.73:p===null?R.anda:R.anda*(min(p,1.8)/MARCHA.anda)**1.3};
export const RUIDO={tumba:2.5,agach:5,anda:14,corre:30,esprinta:48,jadeo:10,piedra:24,roca:22,clava:20,cuerda:16,conchas:17,voz:38,silbo:36,grito:26,crepita:8};
/** segundos de cada gesto suyo y momento del golpe: los mismos que los de datos/ciclope.json (lo vigila la prueba) */
export const ACTO={oye:[2.5,0],pregunta:[2.6,0],nadie:[3.6,0],ruge:[3,1.04],manotazo:[2.08,1],machaca:[2.2,1.2],coge_roca:[2.4,1],lanza:[1.58,.67],herido:[1.5,.04],cae:[4,2.7],despena:[3.2,0],quema:[1.5,.04]};
/** cuánto daño hace una flecha y cuánto tarda en arrancársela. Mientras se la arranca se tapa la cara: otra ahí le da en el brazo. Con cinco seguidas no cae; hay que esperar, o recoger alguna */
export const HERIDA={cabeza:2,cuerpo:.5,tapado:.3,saca:1.05,cubre:.2,malo:3};
const VEL={anda:1.3,tantea:.78,furia:5.5,huye:2.3,escapa:3.3},VID=7,ALC=3.7,BR=2.75;
/** cielo (solo si hay tormenta): tapa() 0..1 lo que no se oye por la lluvia y el trueno · agua(x,z) 0..1 cuánto llueve ahí · trueno() segundos que lleva sonando, o −1.
 *  Con agua, la hierba mojada calla y el camino chapotea; el fuego encoge y la antorcha dura poco; y él, cuando truena, levanta la cara hacia el mar: es su padre */
/** mundo: alt, borde(x,z) metros hasta el acantilado, camino(x,z), mata(x,z) −1..1, racha(x,z) 0..1, CIR [[x,z,r]], ARB, CUR */
export function ciego({mundo:W,semilla=1,dureza=1,ini=[4,14],arco=null,hoguera=null,aguante:AGU=AGUANTE,aire:AIR=AIRE,cielo:Q=null,ola=null}={}){
 let s_=(semilla*2654435761)>>>0||1;const az=()=>{s_^=s_<<13;s_>>>=0;s_^=s_>>>17;s_^=s_<<5;s_>>>=0;return s_/4294967296},en=(a,b)=>a+(b-a)*az();
 const[AX,AZ]=W.ARB,PA_=W.pasto||(()=>0),MA=W.manchas?.length?W.manchas:null;
 const N={AIR,t:0,fin:null,suc:[],ondas:[],vola:[],puestas:[],tension:0,
  // el viento: un frente que barre la loma desde el mar, cada tanto
  viento:{s:-150,f:0,sig:4,vel:13},
  j:{x:ini[0],z:ini[1],g:PI,v:0,agach:false,vida:VIDAS,aguante:AGU,jadea:0,tj:0,piedras:2,arco:false,flechas:0,inv:0,caido:0,quieto:0,nadie:0,silbos:0,aire:0,visto:false,tea:0},
  c:{x:AX-6,z:AZ+9,g:0,v:0,hum:'ronda',acto:null,at:0,hecho:false,clip:'tantea',alarma:0,cree:{x:AX,z:AZ,t:-99,r:9},hp:VID,meta:null,sig:en(6,9),busca:0,punto:0,furia:0,atasco:0,lado:1,oyeK:0,preg:0,silbos:0,barre:0,despues:null,golpes:0,sordo:0,va:[0,0],duro:0,calla:false,fue:false,hasta:0},
  arco:arco||{x:AX-3.2,z:AZ+4.6,hay:true},
  cuentas:{oidos:0,dudas:0,furias:0,golpes:0,heridas:0,rocas:0,nadie:0,flechas:0,dianas:0,acechos:0}};
 const J=N.j,C=N.c,V=N.viento,di=(t,o={})=>N.suc.push({t,...o}),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),hacia=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 // ---- fuego: la hoguera no se acaba en una noche; la antorcha, sí. Lo cegaron con una estaca ardiendo ----
 N.hog=hoguera&&{x:hoguera[0],z:hoguera[1],tipo:'hoguera'};N.tea=null;// N.tea = la antorcha clavada en el suelo {x,z,q}
 N.fuegos=()=>{const L=[];if(N.hog)L.push(N.hog);if(J.tea>0)L.push({x:J.x,z:J.z,tipo:'mano'});if(N.tea)L.push(N.tea);return L};
 /** el fuego que más cerca le queda, y cuánto se ha metido en su corro (>0 = dentro) */
 const corro=f=>MIEDO[f.tipo]*(Q&&f.tipo==='hoguera'?llama(Q.agua(f.x,f.z)):1);N.corro=corro;
 const quema=(x,z,m=0)=>{let b=null;for(const f of N.fuegos()){const d=hypot(f.x-x,f.z-z),k=corro(f)+m-d;if(k>0&&(!b||k>b.k))b={f,k,d}}return b};N.quema=quema;
 // ---- viento ----
 /** fuerza del frente en un punto, 0..1: entra de golpe y se va despacio */
 N.frente=(x,z)=>{const u=V.s-(x*W.VIE[0]+z*W.VIE[1]);return V.f*ss(-7,3,u)*ss(58,34,u)};
 const racha=Q?(x,z)=>max(N.frente(x,z),Q.tapa()):W.racha||N.frente,llueve=(x,z)=>Q?Q.agua(x,z):0;let tru=-1;N.racha=racha;
 /** A PRUEBA: la ola que rompe tapa lo que suena cerca del acantilado. ola() 0..1 es la que se oye en ese momento (sonido.js). Para quitarlo, OLAS=0 */
 N.ola=(x,z)=>ola&&OLAS?OLAS*ola()*ss(OLA_LEJOS,OLA_CERCA,W.borde(x,z)):0;N.tapa=(x,z)=>max(racha(x,z),N.ola(x,z));
 // ---- ruido ----
 /** algo suena en (x,z) y llega a R metros. mio=false: lo ha hecho él y no se engaña a sí mismo */
 const suena=N.suena=(x,z,R,tipo,o={})=>{const r=N.tapa(x,z),A=R*(1-.80*r);N.ondas.push({x,z,R:A,t:N.t,tipo});di('onda',{x,z,R:A,tipo});if(C.hp<=0||N.fin==='despena')return 0;
  const d=dist(C,{x,z}),oido=(C.acto==='oye'&&C.at>.5||C.acto==='pregunta'&&C.at>1.4?1.75:C.hum==='furia'?.8:C.v>.9?.85:1)*(1-.45*racha(C.x,C.z))*(C.sordo>0?.35:1)*dureza,L=A*oido;if(d>L)return 0;
  const k=1-d/L,err=(tipo==='voz'?.03:.05+.13*(1-k))*d,a=en(-PI,PI),cre={x:x+sin(a)*err,z:z+cos(a)*err,t:N.t,r:err,tipo};N.cuentas.oidos++;C.oyeK=k;{const p=C.cree,q=N.t-p.t;if(q>.12&&q<1.3){const u=min(1,3.6*q/(hypot(cre.x-p.x,cre.z-p.z)+1e-3))/q;C.va=[lp(C.va[0],(cre.x-p.x)*u,.45),lp(C.va[1],(cre.z-p.z)*u,.45)]}else C.va=[0,0]}C.cree=cre;
  // cuánto le preocupa: un golpe seco le interesa, unos pasos seguidos le convencen, una voz le basta
  const g={agach:.13+.30*k,anda:.17+.40*k,corre:.26+.55*k,jadeo:.10+.30*k,silbo:.5,piedra:.42,roca:.42,clava:.38,cuerda:.42+.2*k,conchas:.45,voz:.7,grito:.9,crepita:.03}[tipo]??.3,antes=C.alarma;
  // una piedra suelta no enfada: solo llama
  C.alarma=min(tipo==='piedra'||tipo==='clava'||tipo==='conchas'?max(antes,.86):1.15,antes+g);C.nuevo=true;di('oido',{k,x,z,tipo});return k};
 // ---- andar: hacia un punto, rodeando troncos y rocas; si no va furioso, no se acerca al borde ----
 const libre=(x,z,q=.95)=>{for(const[a,b,R]of W.CIR)if((x-a)**2+(z-b)**2<(R*.8+q)**2)return false;return true};
 const RUEDA=[0,.35,-.35,.7,-.7,1.05,-1.05,1.45,-1.45,1.9,-1.9];
 const gira=(a,w,dt)=>{const d=ang(a-C.g);C.g=ang(C.g+cl(d,-w*dt,w*dt));return abs(d)};
 const anda=(dt,tx,tz,v,{clip='anda',ciegas=false}={})=>{{const q=C.hp>0&&!(C.valor>0)&&quema(tx,tz,1.6);if(q){const{f}=q,a=atan2(C.x-f.x,C.z-f.z)+.45*C.lado,R=corro(f)+2;tx=f.x+sin(a)*R;tz=f.z+cos(a)*R;C.corro=.4}}const d=hypot(tx-C.x,tz-C.z);C.clip=clip;if(d<.25){C.v=max(0,C.v-dt*3);return d}const a0=atan2(tx-C.x,tz-C.z);let a=null;const dn=libre(C.x,C.z,.8);
  for(const r of RUEDA){const b=a0+r*C.lado,X=C.x+sin(b)*1.5,Z=C.z+cos(b)*1.5;if(dn&&!libre(X,Z))continue;if(!ciegas&&W.borde(X,Z)<6.5&&W.borde(X,Z)<W.borde(C.x,C.z))continue;a=b;if(abs(r)>.1)C.lado=Math.sign(r*C.lado);break}
  if(a===null){C.v=max(0,C.v-dt*4);C.atasco+=dt;return d}
  const f=gira(a,ciegas?1.9:1.15,dt),me=v*cl(1.25-f*1.1,.12,1);C.v+=cl(me-C.v,-dt*(ciegas?1.6:2.4),dt*(ciegas?1.5:1.1));C.x+=sin(C.g)*C.v*dt;C.z+=cos(C.g)*C.v*dt;C.atasco=max(0,C.atasco-dt);return d};
 const para=(dt,f=4)=>{const v=C.v;C.v=max(0,C.v-dt*f);if(v>.2&&C.acto&&W.borde(C.x+sin(C.g),C.z+cos(C.g))>1.2){C.x+=sin(C.g)*C.v*dt;C.z+=cos(C.g)*C.v*dt}};
 /** adónde cree que va lo que oye */
 const antes=(t=.5)=>{const a=min(1.1,N.t-C.cree.t+t);return{x:C.cree.x+C.va[0]*a,z:C.cree.z+C.va[1]*a}};
 const acto=(n,o={})=>{C.acto=n;C.at=0;C.hecho=false;C.clip=n==='pregunta'||n==='nadie'?'oye':n;C.dato=o};
 const humor=h=>{if(C.hum!==h){C.hum=h;C.th=0;di('humor',{h});if(h==='duda')N.cuentas.dudas++;if(h==='furia')N.cuentas.furias++}};
 // por dónde ronda: alrededor del árbol y, de vez en cuando, un trozo de camino
 /* sabe que en el pasto alto se esconde la gente: de vez en cuando cruza una mancha, tanteando, y nunca dos veces seguidas la misma */const ronda=()=>{for(let i=0;i<30;i++){let x,z;const q=MA&&az()<.30?MA[floor(az()*MA.length)]:null;if(q&&q!==C.mancha&&hypot(q[0]-C.x,q[1]-C.z)<34){x=q[0]+en(-.4,.4)*q[2];z=q[1]+en(-.4,.4)*q[3];if(W.borde(x,z)>7&&libre(x,z,1.3)){C.mancha=q;C.meta={x,z};return}}if(az()<.45){const p=W.CUR[floor(en(.42,.97)*W.CUR.length)];x=p[0]+en(-3,3);z=p[1]+en(-3,3)}else{const a=en(-PI,PI),r=en(6.5,19);x=AX+sin(a)*r;z=AZ+cos(a)*r+3}if(W.borde(x,z)<9||!libre(x,z,1.3))continue;C.meta={x,z};return}C.meta={x:AX-7,z:AZ+9}};ronda();
 // un sitio cerca de donde sonó, para seguir buscando
 const cerca=(r0,r1)=>{for(let i=0;i<20;i++){const a=en(-PI,PI),r=en(r0,r1),x=C.cree.x+sin(a)*r,z=C.cree.z+cos(a)*r;if(W.borde(x,z)>7&&libre(x,z,1.1))return{x,z}}return{x:C.x,z:C.z}};
 // ---- lo que hace el brazo ----
 /** dónde está la mano que tantea */
 N.mano=()=>{const a=C.g+.95*sin(C.barre)*(C.hum==='busca'?1.15:.9);return{x:C.x+sin(a)*BR,z:C.z+cos(a)*BR}};
 const pega=(n,k)=>{C.golpes++;N.cuentas.golpes++;di('golpe',{n,x:C.x+sin(C.g)*2.5,z:C.z+cos(C.g)*2.5});if(J.inv>0||J.caido>0||N.fin)return false;const d=dist(C,J),a=abs(ang(hacia(C,J)-C.g));const da=n==='manotazo'?d<ALC&&a<1.25:hypot(J.x-C.x-sin(C.g)*2.6,J.z-C.z-cos(C.g)*2.6)<1.75;if(!da)return false;duele(n==='machaca'?2:1,hacia(C,J),n);return true};
 const duele=(n,a,por)=>{J.vida=max(0,J.vida-n);/* rueda y sale de pie: manda otra vez a los 1,7 s, y desde ahí tiene segundo y medio de respiro */J.caido=J.vida>0?1.7:2.7;J.inv=J.caido+1.5;N.clava(a);J.empuja={a,v:por==='roca'?3:5.2,t:.55};J.tj=max(J.tj,5);N.cuentas.heridas+=n;di('herida',{x:J.x,z:J.z,a,vida:J.vida,por});if(J.vida<=0){N.fin='muere';N.tfin=N.t;di('fin',{f:'muere'})}else suena(J.x,J.z,7,'jadeo')};
 // ---- humores ----
 const rastrea=()=>{const S=N.surco;if(!S?.length||C.hp<=0)return false;for(let i=0;i<S.length;i++){const p=S[i],e=N.t-p.t;if(e>RASTRO||e<1.5||hypot(p.x-C.x,p.z-C.z)>1.7)continue;const f=S[min(S.length-1,i+9)];S.length=0;C.cree={x:f.x,z:f.z,t:N.t,r:1.2,tipo:'surco'};C.alarma=.7;C.nuevo=false;C.punto=0;humor('busca');C.busca=en(9,13);di('rastro',{x:f.x,z:f.z});return true}return false};
 const H={
  ronda(dt){C.sig-=dt;if(rastrea())return;if(C.alarma>.75&&C.cree.tipo==='corre'){enfada();return}if(C.alarma>.24){humor('duda');acto('oye',{});return}if(C.sig<=0){C.sig=en(7,12.5);acto('oye',{rut:true});di('para');return}
   const d=dist(C,C.meta);if(d<1.2||C.atasco>1.5){C.atasco=0;ronda()}anda(dt,C.meta.x,C.meta.z,C.tipo?VEL.anda:VEL.tantea,{clip:C.tipo?'anda':'tantea'});if((C.tc=(C.tc||0)-dt)<=0){C.tc=en(5,11);C.tipo=az()<.62}},
  // algo ha sonado: se vuelve hacia allí y escucha
  duda(dt){if(C.alarma>.95&&(C.cree.tipo==='corre'||C.cree.tipo==='voz')){enfada();return}para(dt);const f=gira(hacia(C,C.cree),.95,dt);C.clip='oye';if(C.alarma>.62){humor('busca');C.busca=en(11,15);return}if(C.th>1.2&&f<.3){if(!C.preg&&C.alarma>.38||C.preg<3&&C.alarma>.46&&N.t-(C.tp||-99)>22){C.preg++;C.tp=N.t;acto('pregunta');di('pregunta');return}acto('oye',{})}if(C.alarma<.18&&C.th>3){humor('ronda');C.sig=en(5,8)}},
  // va adonde sonó, y allí barre el suelo con la mano
  busca(dt){if(C.alarma>=1&&(C.cree.tipo==='corre'||C.cree.tipo==='voz'||C.cree.tipo==='grito'||C.cree.tipo==='anda')&&N.t-C.cree.t<1){enfada();return}
   C.busca-=dt;if(C.nuevo){C.nuevo=false;C.busca=max(C.busca,en(7,10));C.punto=0}
   if(C.punto===0){const d=anda(dt,C.cree.x,C.cree.z,dist(C,C.cree)>(C.manso?11:5.5)?VEL.anda*(C.manso?.9:1.12):VEL.tantea,{clip:dist(C,C.cree)>(C.manso?11:5.5)?'anda':'tantea'});if(d<2.1||C.atasco>1.4){C.atasco=0;C.punto=1;C.meta=cerca(1.5,4.5)}}
   else{const d=anda(dt,C.meta.x,C.meta.z,VEL.tantea,{clip:'tantea'});if(d<1||C.atasco>1.2){C.atasco=0;C.punto++;C.meta=cerca(2,6);if(C.punto%2===0){acto(C.preg<2&&N.t-(C.tp||-99)>14?(C.preg++,C.tp=N.t,di('pregunta'),'pregunta'):'oye',{});return}}}
   palpa();if(C.busca<=0){const m=C.manso;C.manso=false;C.alarma=.2;if(!m&&az()<.6){aparta(6.5,11);return}humor('ronda');C.sig=en(3,6);ronda()}},
  // hace como que se va: anda unos pasos, se planta y calla. Si vuelves a sonar, viene despacio y sin ruido, y salta de cerca
  acecha(dt){const d=dist(C,C.cree),viejo=N.t-C.cree.t,oy=C.nuevo,ya=N.t>C.hasta;C.nuevo=false;// por reloj: mientras escucha no se cuenta aquí
   if(C.punto===0){const h=C.fue&&C.th<6,q=anda(dt,C.meta.x,C.meta.z,h?VEL.escapa:VEL.anda,{clip:h?'corre':'anda'});palpa();if(C.hum==='acecha'&&(q<1.2||C.atasco>1.3||ya)){C.atasco=0;C.punto=1;C.calla=true;C.hasta=N.t+en(13,19);C.alarma=min(C.alarma,.3);acto('oye',{});di('acecha')}return}
   if(oy&&/corre|voz|grito|toca/.test(C.cree.tipo)&&C.alarma>.6){d<16?salta():enfada();return}
   if(C.punto===1){para(dt);if(C.alarma>.5&&viejo<4){C.punto=2;C.hasta=N.t+9}else if(ya){C.calla=false;humor('ronda');C.sig=en(3,6);ronda();return}else acto('oye',{})}
   else{anda(dt,C.cree.x,C.cree.z,VEL.tantea*1.25,{clip:'tantea'});if(d<6&&viejo<2.5&&C.alarma>.62){salta();return}if(d<1.6||C.atasco>1.4||ya){C.atasco=0;C.punto=1;C.hasta=N.t+en(6,9);C.alarma=min(C.alarma,.4);acto('oye',{})}}
   palpa()},
  furia(dt){C.furia-=dt;C.nuevo=false;const d=dist(C,C.cree),viejo=N.t-C.cree.t;if(C.furia<=0||viejo>7){C.alarma=.75;humor('busca');C.busca=en(9,13);C.punto=1;C.meta=cerca(1,4);return}
   // de lejos y con el sitio fresco, a veces tira una roca
   if(d>13&&viejo<1.4&&C.puede!==false&&az()<dt*.9){C.puede=false;acto('coge_roca');di('roca');return}
   if(C.corro>0&&(C.rabia=(C.rabia||0)+dt)>4.5&&viejo<4&&d>5.5){C.rabia=0;acto('coge_roca');di('roca');return}
   const m=antes(),dm=dist(C,m);if(C.corro>0){anda(dt,m.x,m.z,VEL.anda*1.5,{});return}if(dm<3.3&&abs(ang(hacia(C,m)-C.g))<.7){acto(d<2.9&&az()<.45?'machaca':'manotazo');return}if(d<1.2){acto('machaca');return}
   anda(dt,m.x,m.z,VEL.furia*(C.hp<=HERIDA.malo?.84:1),{ciegas:true,clip:'corre'});palpa();if(C.atasco>1){C.atasco=0;acto('manotazo')}},
  muerto(){}};
 /** se aparta de donde cree que estás, entre r0 y r1 metros, para acechar */
 const aparta=(r0,r1)=>{const a0=hacia(C.cree,C);let m=null;for(let i=0;i<26&&!m;i++){const a=a0+en(-1,1)*(.5+i*.1),r=en(r0,r1),x=C.cree.x+sin(a)*r,z=C.cree.z+cos(a)*r;if(W.borde(x,z)>8&&libre(x,z,1.3))m={x,z}}C.meta=m||{x:C.x,z:C.z};humor('acecha');N.cuentas.acechos++;C.punto=0;C.hasta=N.t+13;C.calla=false;C.nuevo=false;C.manso=false};
 // de cerca no avisa: ni ruge ni pregunta
 const salta=()=>{C.calla=false;humor('furia');C.furia=en(7,10);C.alarma=1.1;C.puede=false;C.nuevo=false;di('salta')};
 const enfada=()=>{C.manso=false;C.calla=false;humor('furia');C.furia=en(11,15);C.alarma=1.1;C.puede=true;C.nuevo=false;acto('ruge',{corto:dist(C,C.cree)<20});di('ruge')};
 // si la mano te toca, ya sabe dónde estás
 const palpa=()=>{if(J.inv>0||J.caido>0)return;const m=N.mano(),d=dist(C,J);if(N.oculto()){/* un cuerpo echado es largo: cuenta de la cabeza a los pies */const u=J.tumba?cl((C.x-J.x)*sin(J.g)+(C.z-J.z)*cos(J.g),-.85,.7):0;if(hypot(C.x-J.x-sin(J.g)*u,C.z-J.z-cos(J.g)*u)>(J.tumba?.72:1.16))return}if(N.oculto()||C.clip==='tantea'&&hypot(m.x-J.x,m.z-J.z)<(N.callado()?.5:.85)||d<(N.callado()?.95:1.25)){C.cree={x:J.x,z:J.z,t:N.t,r:0,tipo:'toca'};C.alarma=1.1;C.calla=false;di('toca');if(C.hum!=='furia'){humor('furia');C.furia=en(8,11);C.puede=true}acto('manotazo',{pronto:true})}};
 // ---- gestos ----
 const G_={
  oye(dt,t){para(dt);if(C.dato?.mar)gira(atan2(-W.VIE[0],-W.VIE[1]),1.1,dt);else if(C.hum!=='ronda')gira(hacia(C,C.cree),.5,dt);if(C.nuevo&&t>.9&&C.hum!=='ronda'){C.nuevo=false;C.acto=null}},
  pregunta(dt){para(dt);gira(hacia(C,C.cree),.5,dt)},
  // «Nadie». Se queda clavado: la última vez que lo oyó perdió el ojo
  nadie(dt){para(dt);C.nuevo=false},
  ruge(dt,t){para(dt);gira(hacia(C,C.cree),1.5,dt);if(t>1.7&&C.dato.corto)C.at=9},
  manotazo(dt,t){if(C.dato?.tea&&t<.9&&dist(C,J)>3){C.x+=sin(C.g)*1.9*dt;C.z+=cos(C.g)*1.9*dt}else para(dt,C.hum==='furia'?3.2:4);if(t<.6)gira(hacia(C,antes(.3)),2.4,dt);if(!C.hecho&&t>=ACTO.manotazo[1]&&C.dato?.tea){C.hecho=true;C.falla=0;di('golpe',{n:'manotazo',x:C.x+sin(C.g)*2.5,z:C.z+cos(C.g)*2.5});if(J.tea>0&&dist(C,J)<5.6){J.tea=0;di('apaga',{x:J.x,z:J.z,a:C.g})}}else if(!C.hecho&&t>=ACTO.manotazo[1]){C.hecho=true;if(!pega('manotazo'))C.falla=(C.falla||0)+1;else C.falla=0}},
  machaca(dt,t){para(dt);if(t<.7)gira(hacia(C,antes(.4)),1.9,dt);if(!C.hecho&&t>=ACTO.machaca[1]){C.hecho=true;C.sordo=.7;if(!pega('machaca'))C.falla=(C.falla||0)+1;else C.falla=0}},
  coge_roca(dt){para(dt);gira(hacia(C,C.cree),.9,dt)},
  lanza(dt,t){para(dt);gira(hacia(C,C.cree),1.2,dt);if(!C.hecho&&t>=ACTO.lanza[1]){C.hecho=true;const d=dist(C,C.cree);N.cuentas.rocas++;N.vola.push({tipo:'roca',x:C.x+sin(C.g)*1.6,y:W.alt(C.x,C.z)+5,z:C.z+cos(C.g)*1.6,...(()=>{const T=.55+d*.035,x0=C.x+sin(C.g)*1.6,z0=C.z+cos(C.g)*1.6,y0=W.alt(C.x,C.z)+5,y1=W.alt(C.cree.x,C.cree.z);return{vx:(C.cree.x-x0)/T,vz:(C.cree.z-z0)/T,vy:(y1-y0+4.9*T*T)/T}})(),t:0});di('lanza')}},
  // se arranca lo que lleve clavado y lo tira delante: esa flecha se puede volver a coger
  herido(dt,t){para(dt);if(!C.hecho&&t>=HERIDA.saca){C.hecho=true;arranca()}},
  // el calor en la cara: retrocede sin volverse, y si detrás no hay suelo, se va por ahí
  quema(dt,t){const f=C.dato.f,a=atan2(C.x-f.x,C.z-f.z),k=2.4*ss(1.4,.2,t)*dt;C.v=0;gira(a+PI,1.2,dt);const X=C.x+sin(a)*k,Z=C.z+cos(a)*k;if(libre(X,Z,.8)){C.x=X;C.z=Z}},
  cae(dt){para(dt)},
  despena(dt,t){C.v=max(C.v,1.2);if(t<.9){C.x+=sin(C.g)*C.v*dt;C.z+=cos(C.g)*C.v*dt}C.vy=(C.vy||0)+(t>.35?9.8*dt:0);C.y0=(C.y0||0)-C.vy*dt}};
 const arranca=()=>{let n=0;for(const p of N.vola)if(p.fin==='clavada'){const k=N.cabeza(),a=C.g+en(-.6,.6),v=en(1.5,2.6);Object.assign(p,{fin:null,libre:true,t:0,x:k.x,y:k.y-(p.en==='cabeza'?0:1.1),z:k.z,vx:sin(a)*v,vy:1.4,vz:cos(a)*v,pega:0});n++;di('arranca',{x:p.x,y:p.y,z:p.z})}return n};
 const acaba=()=>{const a=C.acto;C.acto=null;if(a==='coge_roca'){acto('lanza');return}if(a==='nadie'){humor('busca');C.busca=en(12,15);C.punto=0;C.alarma=.66;C.manso=true;return}
  if(a==='cae'||a==='despena'){C.hum='muerto';C.clip='cae';return}if(a==='herido'){if(C.hp<=HERIDA.malo&&!C.fue){C.fue=true;di('huye_herido');aparta(16,23);return}// malherido, se aparta a lo oscuro y espera
   // ruge con la primera flecha; con las siguientes ya sabe de dónde vienen, y va
   if(C.hum==='furia'){C.furia=en(11,15);C.alarma=1.1;C.puede=true;C.nuevo=false}else enfada();return}if(a==='quema'){C.nuevo=false;C.alarma=min(C.alarma,.8);if(C.hum!=='furia'){humor('busca');C.busca=en(5,8);C.punto=1}C.huye=1.8;return}
  if((a==='manotazo'||a==='machaca')&&C.hum==='furia'&&(C.falla||0)>=2&&N.t-C.cree.t>2.5){C.falla=0;C.alarma=.8;humor('busca');C.busca=en(9,12);C.punto=1;C.meta=cerca(1,4)}
  if(a==='pregunta'&&C.hum==='duda'&&C.alarma>.4)C.alarma=max(.3,C.alarma-.12)};
 // ---- lo que vuela: piedras, flechas y rocas ----
 const cab=()=>{const e=C.clip==='cae'?0:1;return{x:C.x+sin(C.g)*1.45*e,y:W.alt(C.x,C.z)+(C.acto==='ruge'?4.3:3.75),z:C.z+cos(C.g)*1.45*e}};N.cabeza=cab;
 const vuela=dt=>{for(const p of N.vola){if(p.fin)continue;p.t+=dt;const n=max(1,Math.ceil(dt*hypot(p.vx,p.vy,p.vz)/.35)),h=dt/n;for(let i=0;i<n&&!p.fin;i++){p.vy-=9.8*h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;
   if(p.tipo!=='roca'&&!p.libre&&C.hp>0&&C.acto!=='despena'){const k=N.cabeza(),dc=hypot(p.x-k.x,p.y-k.y,p.z-k.z),dy=p.y-W.alt(C.x,C.z),dx=hypot(p.x-C.x-sin(C.g)*.5*ss(1.5,3.6,dy),p.z-C.z-cos(C.g)*.5*ss(1.5,3.6,dy));if(dc<.62||dy>.1&&dy<3.9&&dx<lp(.7,1.15,ss(1,2.6,dy))){const ca=dc<.62;p.fin=p.tipo==='flecha'?'clavada':'rebota';
     if(p.tipo==='flecha'){N.cuentas.dianas++;p.en=ca?'cabeza':'cuerpo';const du=C.duro>0,va=C.hum==='furia'&&(C.v>2.2||C.acto&&C.acto!=='ruge');C.hp-=du?HERIDA.tapado:ca?HERIDA.cabeza:HERIDA.cuerpo;di('diana',{x:p.x,y:p.y,z:p.z,ca,fuerte:ca&&!du,vx:p.vx,vz:p.vz});const e=dist(C,J)*.13,a=en(-PI,PI);C.cree={x:J.x+sin(a)*e,z:J.z+cos(a)*e,t:N.t,r:e,tipo:'grito'};if(C.hp<=0){C.hum='furia';acto('cae');N.fin='mata';N.tfin=N.t;di('fin',{f:'mata'})}/* lanzado no lo para una flecha en el pecho; en la cabeza, sí */else if(ca?!du:C.acto!=='herido'&&!du&&(!va||C.hp<=HERIDA.malo&&!C.fue)){C.calla=false;C.duro=ACTO.herido[0]+HERIDA.cubre;acto('herido');di('herido')}}
     else{C.cree={x:p.x0,z:p.z0,t:N.t,r:2,tipo:'grito'};C.alarma=max(C.alarma,.9);di('rebota',{x:p.x,y:p.y,z:p.z})}break}}
   const y=W.alt(p.x,p.z);if(p.y<=y){p.y=y;p.fin='suelo';if(W.borde(p.x,p.z)<-2)break;if(p.libre){N.puestas.push({x:p.x,z:p.z,hay:true});di('cae_flecha',{x:p.x,y,z:p.z});break}if(p.tipo==='roca'){di('impacto',{x:p.x,z:p.z});N.ondas.push({x:p.x,z:p.z,R:14,t:N.t,tipo:'roca'});if(!N.fin&&J.inv<=0&&hypot(p.x-J.x,p.z-J.z)<1.9)duele(2,hacia(p,J),'roca')}else{di(p.tipo==='piedra'?'piedra':'clava',{x:p.x,y,z:p.z});suena(p.x,p.z,p.tipo==='piedra'?RUIDO.piedra:RUIDO.clava*.7,p.tipo==='piedra'?'piedra':'clava');if(p.tipo==='flecha')N.puestas.push({x:p.x,z:p.z,hay:true})}}}}
  N.vola=N.vola.filter(p=>!p.fin||p.fin==='clavada')};
 // ---- lo que hace el soldado (la página le dice dónde está; la marcha, el cuerpo) ----
 /** un pie en el suelo: v en m/s */
 /* arrastrarse por lo claro deja un surco: si él pasa por encima antes de medio minuto, lo nota con la mano y lo sigue. Entre el pasto alto no se distingue */N.surco=[];N.pisa=(x,z,v,agach,tumba,pedido=null)=>{if(tumba&&PA_(x,z)<.2){N.surco.push({x,z,t:N.t});if(N.surco.length>90)N.surco.shift()}const h=max(0,W.mata(x,z)),pa=PA_(x,z),a=llueve(x,z),c=W.camino(x,z)<1.1?lp(.82,1.12,a):1;/* el pasto alto te esconde de los ojos y te delata al oído: suena más que nada */suena(x,z,ruidoPaso(v,agach,tumba,pedido)*(pa>.1?1+lp(.70,.15,a)*pa:1+lp(.42,-.12,a)*h)*c,agach?'agach':v>MARCHA.corro?'corre':'anda')};
 N.puede={correr:()=>J.aguante>.2&&J.caido<=0,/* cada zancada larga gasta por dos y media: es para salir de un apuro */esprintar:()=>{if(J.aguante<.9)J.sinA=true;else if(J.aguante>AGU*.4)J.sinA=false;return!J.sinA&&J.caido<=0}};
 N.tira=(x,y,z,vx,vy,vz)=>{if(!J.piedras||J.caido>0||N.fin)return false;J.piedras--;N.vola.push({tipo:'piedra',x,y,z,x0:x,z0:z,vx,vy,vz,t:0});di('tira');return true};
 N.dispara=(x,y,z,vx,vy,vz)=>{if(!J.arco||!J.flechas||J.caido>0||N.fin)return false;J.flechas--;N.cuentas.flechas++;N.vola.push({tipo:'flecha',x,y,z,x0:x,z0:z,vx,vy,vz,t:0});di('cuerda');suena(x,z,RUIDO.cuerda,'cuerda');return true};
 /** «Nadie» */
 N.nadie=()=>{if(N.fin||J.caido>0||N.t-(N.tn||-9)<2)return;N.tn=N.t;J.nadie++;N.cuentas.nadie++;di('nadie',{n:J.nadie});N.ondas.push({x:J.x,z:J.z,R:RUIDO.voz,t:N.t,tipo:'voz'});if(C.hp<=0)return;const d=dist(C,J);if(d>RUIDO.voz*1.7)return;const e=d*.05,a=en(-PI,PI);C.cree={x:J.x+sin(a)*e,z:J.z+cos(a)*e,t:N.t,r:e,tipo:'voz'};
  if(J.nadie===1&&C.hp===VID){humor('busca');C.alarma=.66;acto('nadie')}else enfada()};
 /** un silbido: fue pastor y así llamaba a su carnero. Dos veces se lo cree; a la tercera sabe que no */
 N.silba=()=>{if(N.fin||J.caido>0||N.t-(N.ts??-9)<1.8)return false;N.ts=N.t;J.silbos++;N.cuentas.silbos=J.silbos;const r=racha(J.x,J.z),A=RUIDO.silbo*(1-.6*r);di('silba',{n:J.silbos});N.ondas.push({x:J.x,z:J.z,R:A,t:N.t,tipo:'silbo'});di('onda',{x:J.x,z:J.z,R:A,tipo:'silbo'});if(C.hp<=0)return true;const d=dist(C,J);if(d>A*1.35)return true;
  const e=d*.09,a=en(-PI,PI);C.cree={x:J.x+sin(a)*e,z:J.z+cos(a)*e,t:N.t,r:e,tipo:'silbo'};C.va=[0,0];if(C.hum==='furia'||C.acto==='herido')return true;
  if(++C.silbos>2||C.hp<VID){di('harto');enfada();return true}humor('busca');C.alarma=.7;C.manso=true;C.punto=0;C.busca=en(15,19);C.nuevo=false;acto('oye',{});di('carnero',{n:C.silbos});return true};
 /** clava la antorcha en el suelo (para apuntar con el arco, sentarse o sacar la tablilla): sigue ardiendo ahí */
 N.clava=(g=J.g)=>{if(!(J.tea>0))return false;N.tea={x:J.x+sin(g-.7)*.75,z:J.z+cos(g-.7)*.75,q:J.tea,tipo:'suelo'};J.tea=0;di('clava_tea',{x:N.tea.x,z:N.tea.z});return true};
 /** agachado y quieto, el soldado contiene el aliento: ni jadea ni se le encuentra tan fácil */
 N.callado=()=>J.agach&&J.quieto>.4&&J.aire<AIR;
 /** quieto y agachado, o echado, dentro del pasto alto: ni se le oye respirar ni lo encuentra la mano. Solo si lo pisa */
 N.oculto=()=>J.agach&&J.quieto>.4&&PA_(J.x,J.z)>.45;
 /** recoger lo que haya a mano: el arco, una flecha, una piedra */
 N.aMano=que=>{const H={arco:()=>N.arco.hay&&dist(J,N.arco)<1.5,flecha:()=>J.arco&&J.flechas<FLECHAS&&N.puestas.some(p=>p.hay&&dist(J,p)<1.3),piedra:()=>J.piedras<3&&(W.piedras||[]).some(([x,z,r])=>hypot(J.x-x,J.z-z)<r+1),tea:()=>!(J.tea>0)&&N.tea&&dist(J,N.tea)<1.4,fuego:()=>N.hog&&J.tea<TEA*.7&&dist(J,N.hog)<2.5};/* lo que se ha tocado, si está a mano; si no, por orden */if(H[que]?.())return que;if(H.tea()&&dist(J,N.tea)<1.3&&!N.arco.hay)return'tea';for(const k in H)if(H[k]())return k;return null};
 N.coge=(que,cual)=>{const q=que==='tea'&&N.tea&&dist(J,N.tea)<1.6?'tea':N.aMano(que);if(!q||J.caido>0||N.fin)return null;if(q==='arco'){N.arco.hay=false;J.arco=true;J.flechas=FLECHAS;suena(J.x,J.z,RUIDO.conchas,'conchas')}else if(q==='flecha'){const p=cual?.hay?cual:N.puestas.find(p=>p.hay&&dist(J,p)<1.3);p.hay=false;J.flechas++;suena(J.x,J.z,2.5,'agach')}else if(q==='tea'){J.tea=N.tea.q;N.tea=null}else if(q==='fuego'){J.tea=TEA;N.tea=null;di('prende')}else{J.piedras++;suena(J.x,J.z,2.5,'agach')}di('coge',{q});return q};
 // ---- un paso de tiempo. e = {x,z,g,v,agach} del cuerpo ----
 N.paso=(dt,e)=>{N.t+=dt;N.suc.length=0;if(e){J.x=e.x;J.z=e.z;J.g=e.g;J.v=e.v;J.agach=!!e.agach;J.tumba=!!e.tumba}
  V.sig-=dt;if(V.f>0){V.s+=V.vel*dt;if(V.s>150){V.f=0;V.sig=en(3.5,8.5)}}else if(V.sig<=0){V.s=-105;V.f=1;V.vel=en(12,15);di('racha')}
  J.inv=max(0,J.inv-dt);J.caido=max(0,J.caido-dt);J.quieto=J.v<.25?J.quieto+dt:0;
  if(J.agach&&J.quieto>.4)/* echado, el cuerpo pide menos aire; echado entre el pasto, no hace falta aguantarlo */J.aire=min(AIR+.01,J.aire+dt*(N.oculto()?J.tumba?0:.35:J.tumba?.5:1));else J.aire=max(0,J.aire-dt*2.5);if(J.aire>AIR){J.aire=0;J.quieto=0;di('suelta_aire');suena(J.x,J.z,RUIDO.jadeo*.8,'jadeo')}
  if(J.v>MARCHA.corro)J.aguante=max(0,J.aguante-dt*(J.v>MARCHA.esprinto?2.5:1));else J.aguante=min(AGU,J.aguante+dt*(J.v<.3?1.5:.8));if(J.aguante<.6)J.jadea=1;else if(J.aguante>AGU*.55)J.jadea=0;J.tj=max(0,J.tj-dt);
  // la antorcha se gasta; con la racha encima, el doble. Y crepita: él la oye venir
  if(J.tea>0){J.tea-=dt*(1+1.2*racha(J.x,J.z)+TEA_AGUA*llueve(J.x,J.z));if((N.tcr=(N.tcr||0)-dt)<=0){N.tcr=en(1.1,2.2);suena(J.x,J.z,RUIDO.crepita,'crepita')}if(J.tea<=0){J.tea=0;di('apaga',{x:J.x,z:J.z})}}if(N.tea&&(N.tea.q-=dt*(1+1.2*racha(N.tea.x,N.tea.z)+TEA_AGUA*llueve(N.tea.x,N.tea.z)))<=0){di('apaga',{x:N.tea.x,z:N.tea.z});N.tea=null}
  if((J.jadea||J.tj>0||J.vida===1&&J.quieto<2.5)&&!N.fin&&!N.callado()&&(N.tJ=(N.tJ||0)-dt)<=0){N.tJ=1.25;suena(J.x,J.z,RUIDO.jadeo*(J.vida===1?1.15:1)*(J.agach?.7:1),'jadeo');di('jadeo')}
  // el trueno: si andaba de ronda, se para y levanta la cara hacia el mar
  if(Q){const u=Q.trueno();if(u>=0&&(tru<0||u<tru)){di('trueno');if(C.hp>0&&C.hum==='ronda'&&(!C.acto||C.dato?.rut))acto('oye',{mar:true})}tru=u}
  // ---- él ----
  C.th=(C.th||0)+dt;C.duro=max(0,C.duro-dt);C.sordo=max(0,C.sordo-dt);C.barre+=dt*2*PI/3;C.alarma=max(0,C.alarma-dt*(C.hum==='furia'?0:C.hum==='busca'?.018:C.hum==='acecha'?.035:.055));
  C.valor=max(0,(C.valor||0)-dt);C.huye=max(0,(C.huye||0)-dt);C.corro=max(0,(C.corro||0)-dt);C.sustos=max(0,(C.sustos||0)-dt*.06);
  if(C.hp>0&&!C.valor&&!/quema|cae|despena|herido|nadie/.test(C.acto||'')){const q=quema(C.x,C.z);
   // a la tercera quemadura de la misma antorcha, se la quita de la mano de un manotazo
   if(q&&q.f.tipo==='mano'&&C.sustos>=2.2&&abs(ang(hacia(C,J)-C.g))<1.2){C.sustos=0;C.valor=4;C.cree={x:J.x,z:J.z,t:N.t,r:0,tipo:'toca'};acto('manotazo',{tea:true});di('harto_fuego')}
   else if(q&&!C.huye){if(q.f.tipo==='mano')C.sustos++;C.manso=false;N.cuentas.fuego=(N.cuentas.fuego||0)+1;acto('quema',{f:{x:q.f.x,z:q.f.z}});di('quema',{x:q.f.x,z:q.f.z})}}
  if(!C.acto&&C.hp>0&&C.huye>0){const q=quema(C.x,C.z,3);if(q){const a=atan2(C.x-q.f.x,C.z-q.f.z);C.clip='anda';const f=gira(a,2.6,dt);C.v+=cl(VEL.huye*cl(1.2-f,.1,1)-C.v,-dt*3,dt*3);const X=C.x+sin(C.g)*C.v*dt,Z=C.z+cos(C.g)*C.v*dt;if(libre(X,Z,.8)){C.x=X;C.z=Z}else C.v=0;if(W.borde(C.x,C.z)<1.6)C.hum='furia'}else C.huye=0}else
  if(C.acto){C.at+=dt*(C.dato?.pronto&&C.at<.45?1.35:1);G_[C.acto](dt,C.at);if(C.acto&&C.at>=ACTO[C.acto][0])acaba()}else H[C.hum](dt);
  // se ha ido por el borde
  if(C.hp>0&&C.acto!=='despena'&&C.hum==='furia'&&!C.acto&&W.borde(C.x,C.z)<1.6){acto('despena');C.clip='cae';C.hp=0;N.fin='despena';N.tfin=N.t;di('fin',{f:'despena'})}
  vuela(dt);
  const d=dist(C,J);N.tension+=((C.hp<=0?0:cl({ronda:.10,duda:.42,busca:.55,acecha:C.punto?.36:.3,furia:1,muerto:0}[C.hum]*(1.25-d/60)+(d<9?.25:0)))-N.tension)*(1-exp(-dt*1.4));
  if(!N.fin&&J.arco&&J.z>44){N.fin=C.hum==='furia'||C.hum==='busca'?'huye':N.cuentas.furias?'sale':'limpio';N.tfin=N.t;di('fin',{f:N.fin})}
  if(N.fin==='mata'||N.fin==='despena')C.hp=0;while(N.ondas.length&&N.t-N.ondas[0].t>3)N.ondas.shift();return N};
 return N}
