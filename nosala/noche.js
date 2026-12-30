// La noche que acecha: qué saben, qué deciden y qué hacen los tres que rondan la hoguera, y qué le pasa al soldado. No dibuja ni suena:
// deja «sucesos» para quien pinte y quien suene. Corre igual en Node, donde se prueba con miles de noches.
// Regla de la casa: no hacen trampa. Solo saben dónde estás si te ven o te oyen, y solo se dan por vistos si de verdad los has podido ver.
import {alt as ALT,cl,ss,lp} from './terreno.js';
const {hypot,atan2,sin,cos,PI,abs,min,max,sqrt,exp,floor}=Math,ang=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
export const DURA=180,NUBE=[108,140],VIDAS=3;
// duración de cada gesto y momento del golpe, en segundos
export const GES={tajo:[.62,.20],tizon:[.70,.24],coge:[1.05,.55],echa:[.80,.42],dano:[.55,0],cae:[2.2,0],
 zarpa:[.85,.36],salto:[.95,.42],lanzada:[1.15,.62],aturde:[1.05,0],herido:[.6,0],arena:[1.0,.6],tira:[.8,.42],roba:[.7,.4],senal:[.5,0],muere:[1.8,0]};
/** cada uno, con su carácter. vel: a escondidas, trote, carrera */
export const TIPOS={
 vigia:{vel:[.75,1.3,2.3],hp:2,luz:.75,ring:[12,19],alcance:2.35,golpe:'lanzada',espalda:.3,alto:1.2,calma:.9,cara:1,oye:1},
 alto:{vel:[1.0,2.4,4.7],hp:3,luz:1,ring:[7,13],alcance:1.75,golpe:'zarpa',espalda:1.5,alto:0,calma:.5,cara:1.35,oye:1},
 rastrera:{vel:[1.1,1.9,3.6],hp:2,luz:.85,ring:[6,12],alcance:1.7,golpe:'salto',espalda:1.0,alto:-.6,calma:.35,cara:.7,oye:1}};
/** hasta dónde llega la luz que los frena */
export const seguro=F=>F<.05?.6:1.1+4.7*sqrt(F);
export function noche({ob,alt=ALT,fue={x:.75,z:6},semilla=1,lenos=null,dureza=1}={}){
 let s_=(semilla*2654435761)>>>0||1;const az=()=>{s_^=s_<<13;s_>>>=0;s_^=s_>>>17;s_^=s_<<5;s_>>>=0;return s_/4294967296},en=(a,b)=>a+(b-a)*az(),cual=a=>a[floor(az()*a.length)];
 const N={t:0,fin:null,fuego:.8,luna:1,nube:0,alba:0,ojo:1,tension:0,suc:[],fue,seguro,
  j:{x:0,z:0,g:0,mira:0,v:0,mano:'espada',vida:VIDAS,aguante:1,escudo:false,cansado:0,ges:null,gt:0,inv:0,tizon:0,golpes:0,hacia:null,quietoFuego:0,lejosFuego:0,parado:0,visto:0},
  e:[],lenos:[],piedras:[],cuentas:{ataques:0,amagos:0,caras:0,heridas:0,paradas:0,robos:0,arenas:0,piedras:0,muertes:0,susto:0},dir:{}};
 const J=N.j,D=N.dir,di=(t,o={})=>{N.suc.push({t,...o})};
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),hacia=(a,b)=>atan2(b.x-a.x,b.z-a.z);
 // ---- la leña: seis maderos que trajo el mar, todos fuera de la luz ----
 for(const[x,z]of lenos||[[-9.5,2.5],[-6.5,12.5],[10.5,9.5],[9.5,-1.5],[-2.5,-4.5],[15,4],[-14.5,8]])N.lenos.push({x,z,g:en(0,6.28),de:null,hay:true});
 // ---- luz y vista ----
 const luzFuego=(x,z)=>{const d=(x-fue.x)**2+(z-fue.z)**2;return N.fuego*9/(1+d)};
 const luz=(x,z)=>luzFuego(x,z)+.24*N.luna*(1-N.nube)+.02+.5*N.alba+(J.mano==='tizon'?3.2/(1+(x-J.x)**2+(z-J.z)**2):0);
 /** ¿hay línea limpia entre dos puntos con alturas ha y hb sobre el suelo? */
 const linea=(ax,az_,ha,bx,bz,hb)=>{const d=hypot(bx-ax,bz-az_),n=Math.ceil(d/.4),y0=alt(ax,az_)+ha,y1=alt(bx,bz)+hb;for(let i=1;i<n;i++){const u=i/n,x=lp(ax,bx,u),z=lp(az_,bz,u),y=lp(y0,y1,u);if(y<alt(x,z)+(ob.alto?ob.alto(x,z):0))return false}return true};
 const altura=e=>e.modo==='cuatro'?.45:e.modo==='agach'?.85:1.5;
 /** cuánto se le ve desde los ojos del jugador, 0..1 (sin contar hacia dónde mira) */
 const seVe=e=>{const d=dist(e,J);if(d>34)return 0;const L=luz(e.x,e.z)*(e.T.cara),um=.045+.36*N.ojo;let k=cl((L-um)/(um*.9+.04))*cl(1.25-d/30);if(d<2.6)k=max(k,.8);if(k<=0)return 0;return linea(J.x,J.z,1.62,e.x,e.z,altura(e))?k:0};
 const enOjo=(e,ap)=>abs(ang(hacia(J,e)-J.mira))<ap;
 // ---- los tres ----
 const crea=(tipo,x,z)=>{const T=TIPOS[tipo],e={tipo,T,x,z,g:hacia({x,z},fue),vx:0,vz:0,v:0,modo:tipo==='rastrera'?'cuatro':'pie',hp:T.hp,miedo:0,enojo:0,visto:0,novisto:9,k:0,tarea:'acecha',f:0,tt:0,tp:en(0,.5),meta:{x,z},vel:0,mira:null,ges:null,gt:0,sabe:{x:fue.x,z:fue.z,t:-9},ve:false,anda:0,pausa:en(0,2),atasco:0,sang:0,lado:az()<.5?1:-1,fuera:false,ultA:-99,carga:null};N.e.push(e);return e};
 const vig=crea('vigia',en(-4,8),21.5),alto=crea('alto',en(-18,-13),en(8,14)),ras=crea('rastrera',en(13,18),en(9,15));
 const vivos=()=>N.e.filter(e=>e.hp>0&&!e.fuera);
 const pon=(e,t,o={})=>{e.tarea=t;e.f=0;e.tt=0;e.dato=o;e.tp=0;e.pausa=0};
 const gesto=(e,g)=>{e.ges=g;e.gt=0;e.hecho=false};
 // ---- elegir sitio: unos cuantos candidatos alrededor, y gana el que mejor esconde, mejor rodea y menos cruza su vista ----
 const elige=(e,[r0,r1],{espalda=e.T.espalda,cerca=null,ap=1.05,alLado=null}={})=>{const S=e.sabe,o={x:S.x,z:S.z};let mj=null,mp=-1e9;const rs=seguro(N.fuego)*e.T.luz*(1-.28*N.osadia)+.5,otros=vivos().filter(q=>q!==e),n=22;for(let i=0;i<=n;i++){let x,z,r,a;if(i===n){x=e.meta.x;z=e.meta.z}else{a=en(-PI,PI);r=en(r0,r1);x=o.x+sin(a)*r;z=o.z+cos(a)*r}
   if(x<-24||x>24||z<-9||z>25||ob.ocupa(x,z,.45))continue;const df=hypot(x-fue.x,z-fue.z);if(df<rs)continue;const p={x,z},dj=dist(p,o),an=ang(hacia(o,p)-J.mira);let v=0;if(i===n)v+=.35;
   const claro=linea(o.x,o.z,1.62,x,z,.8),L=luz(x,z);if(abs(an)<ap)v-=claro?1.1+2.2*cl(L*2.2-.5*N.ojo):.0;else v+=.7;if(!claro)v+=.55;v+=espalda*(1-cos(an))*.5;
   v-=.075*dist(p,e);{const m=ang(hacia(o,{x:(x+e.x)/2,z:(z+e.z)/2})-J.mira);if(abs(m)<ap*.8&&dist(e,p)>2)v-=.8}
   let sep=PI;for(const q of otros)sep=min(sep,abs(ang(hacia(o,p)-hacia(o,q))));v+=.75*min(sep,2);v+=e.T.alto*.22*(alt(x,z)-1.5);if(cerca)v-=.22*dist(p,cerca);if(alLado!==null)v-=1.3*abs(abs(an)-alLado);v-=.05*abs(dj-(r0+r1)/2);v+=az()*.5;if(v>mp){mp=v;mj=p}}
  if(mj){e.meta=mj}return mj};
 // ---- andar: hacia la meta, rodeando cosas y la luz ----
 const RUEDA=[0,.35,-.35,.7,-.7,1.05,-1.05,1.45,-1.45,1.9,-1.9];
 const anda=(e,dt,tx,tz,v,{luzNo=true,mira=null,atras=false}={})=>{const dx=tx-e.x,dz=tz-e.z,d=hypot(dx,dz);let vx=0,vz=0,a=null;if(d>.18&&v>0){const a0=atan2(dx,dz),q=v>2?.7:.45,rs=luzNo?seguro(N.fuego)*e.T.luz*(1-.28*N.osadia):0,dF=hypot(e.x-fue.x,e.z-fue.z),dentro=ob.ocupa(e.x,e.z,.26);for(const r of RUEDA){const b=a0+r*e.lado,X=e.x+sin(b)*q,Z=e.z+cos(b)*q;if(!dentro&&(ob.ocupa(X,Z,.3)||ob.ocupa((X+e.x)/2,(Z+e.z)/2,.3)))continue;if(rs){const n=hypot(X-fue.x,Z-fue.z);if(n<rs&&n<dF)continue}a=b;if(r&&abs(r)>.1)e.lado=Math.sign(r*e.lado);break}
   if(a!==null){v=min(v,.35+d*2.2);vx=sin(a)*v;vz=cos(a)*v}else e.atasco+=dt*3}
  e.pvx=vx;e.pvz=vz;e.rumbo=mira!==null?mira:a!==null?(atras?ang(a+PI):a):null;return d};
 const lejosDe=(e,r=9)=>{// hacia lo oscuro, lejos del soldado y del fuego
  let mj=null,mp=-1e9;for(let i=0;i<14;i++){const a=en(-PI,PI),x=e.x+sin(a)*r,z=e.z+cos(a)*r;if(x<-25||x>25||z<-9||z>26||ob.ocupa(x,z,.4))continue;const p={x,z},df=hypot(x-fue.x,z-fue.z);let v=dist(p,J)*1.2+min(df,14)*.6+(linea(J.x,J.z,1.6,x,z,.8)?0:2.5)-abs(ang(hacia(J,p)-hacia(J,e)))*2;v+=az();if(v>mp){mp=v;mj=p}}return mj||{x:e.x*1.4,z:18}};
 // ---- tareas ----
 const libre=e=>e.tarea==='acecha'&&!e.ges,reposo=(e,t)=>{e.pausa=t};
 const T_={
  // rondar: se mueve cuando no lo miras, se queda de piedra cuando sí
  acecha(e,dt){const c=e.T.calma,m=e.k>.22&&e.visto>.12+.25*c;e.mira=hacia(e,e.sabe);
   if(m){// lo están mirando
    e.quietud=(e.quietud||0)+dt;const d=dist(e,J),viene=J.acerca(e);if(e.tipo==='rastrera')e.modo='cuatro';else if(e.tipo==='vigia'&&e.quietud>.7)e.modo='agach';
    if(d<5.2||viene>1&&d<9){di('huida',{e});pon(e,'huye',{seg:en(2.5,4.5),corre:d<5.2||viene>2.2});return}
    if(e.quietud>en(2.2,5)+2*(1-c)){const p=lejosDe(e,4);e.meta=p;e.pausa=0;e.retira=2.2;e.quietud=0}if(e.retira>0){e.retira-=dt;anda(e,dt,e.meta.x,e.meta.z,e.T.vel[0]*.7,{mira:e.mira,atras:true})}else anda(e,dt,e.x,e.z,0,{mira:e.mira});return}
   e.quietud=0;e.retira=0;e.tp-=dt;const viejo=N.t-e.sabe.t>4;if(e.tp<=0){e.tp=en(.7,1.5);if(viejo)elige(e,[2,7]);else elige(e,[lp(e.T.ring[0],e.T.ring[0]*.62,N.osadia),lp(e.T.ring[1],e.T.ring[1]*.66,N.osadia)])}
   if(e.pausa>0){e.pausa-=dt;anda(e,dt,e.x,e.z,0,{mira:e.mira});if(e.tipo!=='rastrera')e.modo=e.tipo==='alto'?'agach':'pie';return}
   const dm=dist(e,e.meta),fuera=!enOjo(e,1.1),v=dm>5&&(fuera||e.k<.05)?e.T.vel[1]:e.T.vel[0];e.modo=e.tipo==='rastrera'?'cuatro':v>e.T.vel[0]||e.tipo==='vigia'?'pie':'agach';if(anda(e,dt,e.meta.x,e.meta.z,v,{mira:dm<2.5?e.mira:null})<.4)reposo(e,en(.8,3.2)*(1-.5*N.osadia))},
  // una silueta en lo alto, contra la luna
  silueta(e,dt){if(e.f===0){const a=J.mira+en(-.45,.45);let p=null;for(let r=22;r>9;r-=1){const x=J.x+sin(a)*r,z=J.z+cos(a)*r;if(x>-24&&x<24&&z>9&&z<22&&!ob.ocupa(x,z,.4)&&hypot(x-fue.x,z-fue.z)>seguro(N.fuego)+3){const y=alt(x,z);if(!p||y>p.y)p={x,z,y}}}if(!p)p={x:en(-8,9),z:20.5};e.meta=p;e.f=1}
   e.mira=hacia(e,J);e.modo='pie';const d=anda(e,dt,e.meta.x,e.meta.z,e.T.vel[1],{mira:dist(e,e.meta)<1.5?e.mira:null});if(d<.6&&e.f===1){e.f=2;e.tt=0}if(e.f===2){if(e.visto>1.1||e.tt>11){if(e.visto>.6)N.cuentas.caras++;e.f=3;e.tt=0}}if(e.f===3){e.modo='agach';if(e.tt>.8){pon(e,'acecha');e.meta=lejosDe(e,6)}}if(e.f===1&&e.tt>12)pon(e,'acecha')},
  // una cara en el borde de la luz, quieta
  cara(e,dt){const rs=seguro(N.fuego)*e.T.luz+.55;if(e.f===0){let mj=null,mp=-1e9;for(let i=0;i<16;i++){const a=en(-PI,PI),cerca=hypot(J.x-fue.x,J.z-fue.z)<rs+1,x=(cerca?fue.x:J.x)+sin(a)*(cerca?rs:en(6,8)),z=(cerca?fue.z:J.z)+cos(a)*(cerca?rs:en(6,8));if(ob.ocupa(x,z,.45)||z<-9||!linea(J.x,J.z,1.6,x,z,1.4))continue;const p={x,z},d=dist(p,J);if(d<4.6)continue;const v=-abs(abs(ang(hacia(J,p)-J.mira))-en(.7,1.5))-.12*dist(p,e)-.1*d;if(v>mp){mp=v;mj=p}}if(!mj){pon(e,'acecha');return}e.meta=mj;e.f=1}
   e.mira=hacia(e,J);const dj=dist(e,J);if(e.f===1){const m=e.k>.3&&e.visto>.3;e.modo=e.tipo==='rastrera'?'cuatro':'agach';if(!m&&anda(e,dt,e.meta.x,e.meta.z,e.T.vel[dist(e,e.meta)>6?1:0],{mira:dist(e,e.meta)<2?e.mira:null})<.35||m&&dist(e,e.meta)<1.5){e.f=2;e.tt=0}if(m)anda(e,dt,e.x,e.z,0,{mira:e.mira});if(e.tt>14)pon(e,'acecha')}
   else if(e.f===2){e.modo=e.tipo==='rastrera'?'cuatro':'pie';anda(e,dt,e.x,e.z,0,{mira:e.mira});if(e.visto>.5&&!e.asusta){e.asusta=true;N.cuentas.caras++;sube(.30);di('cara',{e})}
    if(dj<4.3||J.acerca(e)>1.6&&dj<7.5){e.asusta=false;pon(e,'huye',{seg:en(2.5,4),corre:true});return}if(e.visto>en(1.8,4)||e.asusta&&e.novisto>.45||e.tt>9){e.asusta=false;e.f=3;e.tt=0;e.meta=lejosDe(e,6)}}
   else{const m=e.k>.2&&e.visto>0;anda(e,dt,e.meta.x,e.meta.z,m?e.T.vel[0]*.75:e.T.vel[1],{mira:e.mira,atras:true});if(e.tt>2.6)pon(e,'acecha')}},
  // amago: corre hacia él y frena donde empieza la luz. Mientras, otro se coloca detrás
  amago(e,dt){const dj=dist(e,J);e.mira=hacia(e,J);if(e.f===0){e.modo='pie';di('corre_e',{e});e.f=1}if(e.f===1){const rs=seguro(N.fuego)*e.T.luz,df=hypot(e.x-fue.x,e.z-fue.z);anda(e,dt,J.x,J.z,e.T.vel[2],{luzNo:false});if(dj<3.3||df<rs-.2||e.tt>4||e.atasco>1){e.f=2;e.tt=0;sube(.35);N.cuentas.amagos++;di('amago',{e})}}
   else if(e.f===2){anda(e,dt,e.x,e.z,0,{mira:e.mira});if(e.tt>.55||dj<2.4)pon(e,'huye',{seg:en(1.6,3),corre:true})}},
  // de verdad: se acerca por donde no mira, carga, golpea y se va
  ataque(e,dt){const dj=dist(e,J),al=e.T.alcance,frente=abs(ang(hacia(J,e)-J.g));e.mira=hacia(e,J);
   if(e.f===0){// los últimos metros a escondidas
    e.modo=e.tipo==='rastrera'?'cuatro':'agach';anda(e,dt,J.x,J.z,e.T.vel[1]*.8,{luzNo:false});if(e.k>.3&&e.visto>.35&&dj>5){pon(e,'acecha');D.ficha=null;return}if(dj<e.dato.salta||e.tt>4){e.f=1;e.tt=0;if(e.tipo!=='rastrera')e.modo='pie';di('corre_e',{e})}}
   else if(e.f===1){anda(e,dt,J.x+J.vx*.18,J.z+J.vz*.18,e.T.vel[2],{luzNo:false});
    // si se ha girado a tiempo con fuego o con el escudo, a veces se lo piensa
    if(!e.dato.pensado&&dj<5&&dj>2.4&&enOjo(e,.7)){e.dato.pensado=true;const p=J.mano==='tizon'?.85:J.escudo?.38:.12;if(az()<p*(1-.35*N.osadia)){N.cuentas.amagos++;sube(.3);di('amago',{e});pon(e,'huye',{seg:en(2,3.5),corre:true});suelta(5);return}}
    if(dj<al+.35+e.v*.12){e.f=2;e.tt=0;gesto(e,e.T.golpe);di('grito_e',{e});e.dato.a=hacia(e,J)}else if(e.tt>5||e.atasco>1.2){pon(e,'huye',{seg:2,corre:true});suelta(4)}}
   else if(e.f===2){const[du,go]=GES[e.ges||e.T.golpe],av=e.gt<go?e.T.golpe==='lanzada'?.8:2.4:.4;e.dato.a=e.gt<go*.55?lpA(e.dato.a,hacia(e,J),dt*7):e.dato.a;e.pvx=sin(e.dato.a)*av*(dj>.85?1:0);e.pvz=cos(e.dato.a)*av*(dj>.85?1:0);e.rumbo=e.dato.a;
    if(!e.hecho&&e.gt>=go){e.hecho=true;const an=abs(ang(hacia(e,J)-e.dato.a));if(dj<al&&an<.75)golpea(e);else di('falla',{e})}
    if(e.gt>=du){e.ges=null;pon(e,'huye',{seg:en(3,5.5),corre:true});suelta(e.dato.dio?11:7)}}},
  aturde(e,dt){anda(e,dt,e.x,e.z,0,{mira:e.mira});if(e.gt>=GES.aturde[0]){e.ges=null;pon(e,'huye',{seg:en(3,5),corre:true})}},
  herido(e,dt){const a=hacia(J,e);e.pvx=sin(a)*1.6;e.pvz=cos(a)*1.6;e.rumbo=ang(a+PI);if(e.gt>=GES.herido[0]){e.ges=null;pon(e,'huye',{seg:en(7,12),corre:true})}},
  huye(e,dt){if(e.f===0){e.meta=lejosDe(e,en(7,11));e.f=1}e.modo=e.tipo==='rastrera'?'cuatro':'pie';const d=anda(e,dt,e.meta.x,e.meta.z,e.T.vel[e.dato.corre?2:1]);if(d<.8||e.atasco>.8){e.meta=lejosDe(e,6);e.atasco=0}if(e.tt>e.dato.seg&&dist(e,J)>7||e.tt>e.dato.seg*2){pon(e,'acecha');reposo(e,en(.5,2))}},
  // la leña, antes de que llegue él
  robo(e,dt){const L=e.dato.l;if(!L.hay||L.de&&L.de!==e){pon(e,'acecha');return}const dj=dist(e,J);e.modo='cuatro';if(e.f===0){if(dist(L,J)<3.2||e.k>.3&&e.visto>.6){pon(e,'acecha');return}if(anda(e,dt,L.x,L.z,e.T.vel[dist(e,L)>3&&!enOjo(e,1.1)?1:0])<.55||dist(e,L)<.6){e.f=1;gesto(e,'roba')}if(e.tt>20||e.atasco>1.5)pon(e,'acecha')}
   else if(e.f===1){anda(e,dt,e.x,e.z,0,{mira:hacia(e,L)});if(!e.hecho&&e.gt>=GES.roba[1]){e.hecho=true;L.de=e;di('coge',{x:L.x,z:L.z,e});N.cuentas.robos++;sube(.15)}if(e.gt>=GES.roba[0]){e.ges=null;e.f=2;e.tt=0;e.meta=lejosDe(e,12)}}
   else{const d=anda(e,dt,e.meta.x,e.meta.z,e.T.vel[1]);L.x=e.x-sin(e.g)*.5;L.z=e.z-cos(e.g)*.5;L.g=e.g+1.3;if(dj<3.4||e.miedo>.7){L.de=null;di('suelta',{x:L.x,z:L.z});pon(e,'huye',{seg:4,corre:true})}else if(d<.7&&dist(e,J)>9||e.tt>14){L.hay=false;L.de=null;pon(e,'acecha')}else if(d<.7)e.meta=lejosDe(e,8)}},
  // te has ido lejos: le echa arena al fuego
  arena(e,dt){const df=hypot(e.x-fue.x,e.z-fue.z);if(e.f===0){e.modo=e.tipo==='rastrera'?'cuatro':'agach';anda(e,dt,fue.x,fue.z,e.T.vel[1],{luzNo:false});if(hypot(J.x-fue.x,J.z-fue.z)<3.6||e.k>.35&&e.visto>.9&&dist(e,J)<8){pon(e,'huye',{seg:3,corre:true});return}if(df<1.7){e.f=1;gesto(e,'arena')}if(e.tt>12||e.atasco>1.5)pon(e,'acecha')}
   else{anda(e,dt,e.x,e.z,0,{mira:hacia(e,fue)});if(!e.hecho&&e.gt>=GES.arena[1]){e.hecho=true;N.fuego=max(0,N.fuego-.42);N.cuentas.arenas++;sube(.4);di('arena_fuego',{x:fue.x,z:fue.z,e})}if(e.gt>=GES.arena[0]){e.ges=null;pon(e,'huye',{seg:3,corre:true})}}},
  // si no te mueves del fuego, te tiran piedras
  tira(e,dt){e.mira=hacia(e,J);const dj=dist(e,J);if(e.f===0){if(!elige(e,[8,11],{espalda:1.6})){pon(e,'acecha');return}e.f=1}if(e.f===1){e.modo=e.tipo==='rastrera'?'cuatro':'agach';if(anda(e,dt,e.meta.x,e.meta.z,e.T.vel[1])<.5||e.tt>6){if(linea(e.x,e.z,1.5,J.x,J.z,1.2)){e.f=2;e.modo='pie';gesto(e,'tira')}else pon(e,'acecha')}}
   else{anda(e,dt,e.x,e.z,0,{mira:e.mira});if(!e.hecho&&e.gt>=GES.tira[1]){e.hecho=true;const du=.35+dj*.045;N.piedras.push({x0:e.x,z0:e.z,x:J.x+J.vx*du*.8+en(-.35,.35),z:J.z+J.vz*du*.8+en(-.35,.35),t:0,du,e});di('tira',{e})}if(e.gt>=GES.tira[0]){e.ges=null;pon(e,'huye',{seg:2,corre:false})}}},
  // el Vigía habla con dos piedras: una, «aquí»; dos, «lo veo»; tres seguidas, «ahora»
  senal(e,dt){e.mira=hacia(e,e.sabe);anda(e,dt,e.x,e.z,0,{mira:e.mira});const c=e.dato;if(e.tt>=c.sig&&c.n>0){c.n--;c.sig+=c.rap?.17:.42;gesto(e,'senal');di('piedra',{e,rap:c.rap})}if(c.n<=0&&e.tt>c.sig+.3){e.ges=null;const v=c.luego;pon(e,'acecha');v&&v()}},
  // se lleva a los suyos
  arrastra(e,dt){const c=e.dato.c;e.modo=e.tipo==='rastrera'?'cuatro':'pie';if(c.fuera){pon(e,'acecha');return}if(e.f===0){if(e.k>.3&&e.visto>.4&&dist(e,J)<8){pon(e,'huye',{seg:3,corre:true});return}if(anda(e,dt,c.x,c.z,e.T.vel[1],{luzNo:false})<.8){e.f=1;e.meta=lejosDe(e,12);di('arrastra',{e})}if(e.tt>18)pon(e,'acecha')}else{const d=anda(e,dt,e.meta.x,e.meta.z,.85,{atras:true});c.x=e.x+sin(e.g)*.9;c.z=e.z+cos(e.g)*.9;if(dist(e,J)<3.6){pon(e,'huye',{seg:3,corre:true});return}if(d<.7||e.tt>16){c.fuera=true;pon(e,'acecha')}}},
  marcha(e,dt){e.modo=e.tipo==='rastrera'?'cuatro':'pie';if(e.f===0){e.meta={x:cl(e.x*1.2,-20,20),z:25.5};e.f=1}anda(e,dt,e.meta.x,e.meta.z,e.T.vel[1]);if(e.z>24.6)e.fuera=true}};
 const lpA=(a,b,k)=>ang(a+ang(b-a)*cl(k)),sube=k=>{N.tension=min(1,N.tension+k);D.ult=N.t},suelta=seg=>{D.ficha=null;D.alivio=N.t+seg*(N.nube>.5?.55:1)/dureza};
 // ---- golpes ----
 const golpea=e=>{const fr=abs(ang(hacia(J,e)-J.g));if(J.inv>0)return;if(J.escudo&&fr<1.35){J.aguante-=.34;N.cuentas.paradas++;di('escudo',{x:J.x,z:J.z,e});sube(.4);gesto(e,'aturde');e.tarea='aturde';suelta(6);if(J.aguante<=0){J.aguante=0;J.cansado=2.2}return}
  e.dato.dio=true;J.vida--;J.inv=1.6;J.ges='dano';J.gt=0;J.hacia=hacia(e,J);N.cuentas.heridas++;sube(1);di('herida',{x:J.x,z:J.z,e,vida:J.vida});if(J.mano==='lena'){J.mano='espada';N.lenos.push({x:J.x+.5,z:J.z,g:1,de:null,hay:true});di('suelta',{x:J.x,z:J.z})}for(const q of vivos())q.enojo=min(1,q.enojo+.05);if(J.vida<=0){J.ges='cae';J.gt=0;N.fin='cae';N.tfin=N.t;di('cae',{x:J.x,z:J.z})}};
 const hiere=(e,con)=>{e.sang=1;e.miedo=min(1,e.miedo+(con==='tizon'?.7:.5));if(con==='espada')e.hp--;di('carne',{e,con});if(e.carga)e.carga=null;for(const L of N.lenos)if(L.de===e)L.de=null;if(D.ficha===e)suelta(7);if(e.hp<=0){e.tarea='muere';gesto(e,'muere');e.tt=0;N.cuentas.muertes++;di('muere',{e});sube(.5);for(const q of vivos()){q.miedo=min(1,q.miedo+.45);q.enojo=min(1,q.enojo+.4);if(q.tarea!=='marcha')pon(q,'huye',{seg:en(6,10),corre:true})}suelta(12)}else{e.tarea='herido';e.tt=0;gesto(e,'herido');di('quejido_e',{e})}};
 /** cuánto merece la pena atacar ahora: lo que uno llamaría «se ha descuidado» */
 const descuido=e=>{const an=abs(ang(hacia(J,e)-J.mira)),df=hypot(J.x-fue.x,J.z-fue.z),d=dist(e,J);let v=1.15*ss(1.2,2.2,an);if(J.mano==='lena')v+=.45;if(J.ges==='coge'||J.ges==='echa')v+=.5;if(J.cansado>0)v+=.35;v+=.13*(VIDAS-J.vida);v+=.55*ss(3.5,7.5,df)*(1-.4*(J.mano==='tizon'));v-=1.15*(1-ss(1.5,4.2,df))*ss(.1,.5,N.fuego);if(vivos().some(q=>q!==e&&(q.tarea==='amago'||q.tarea==='cara')&&enOjo(q,.6)))v+=.5;if(J.v>2)v+=.2;if(J.mano==='tizon')v-=.65;if(J.escudo&&an<1.3)v-=.6;if(e.novisto<2.5)v-=.5;v+=.85*N.osadia+.3*e.enojo-.7*e.miedo;v-=.05*max(0,d-9);v+=.25*N.nube;return v};
 // ---- el que marca el ritmo: aprieta, afloja, y no deja quince segundos en blanco ----
 D.sig=3.5;D.alivio=40;D.ult=0;D.ficha=null;D.pas=0;D.ultJ='';
 const jugada=()=>{const V=vivos(),L=V.filter(libre),v=V.find(e=>e.tipo==='vigia'),a=V.find(e=>e.tipo==='alto'),r=V.find(e=>e.tipo==='rastrera'),t=N.t,df=hypot(J.x-fue.x,J.z-fue.z),O=[];const op=(n,p,f)=>{if(p>0)O.push([n,D.ultJ===n?p*.25:p,f])};
  if(v&&libre(v)){op('senal',t<20?4:1.1,()=>{pon(v,'senal',{n:t<14?1:2,sig:0,rap:false,luego:()=>{D.resp=N.t+en(1.2,2.6)}})});if(t>12&&!N.nube&&N.ojo<.75)op('silueta',t<60?2.4:.9,()=>pon(v,'silueta'))}
  if(t>26)for(const e of L)if(e.miedo<.6)op('cara',(e.tipo==='alto'?1.5:e.tipo==='vigia'?.7:.8)*(N.nube>.5?.5:1),()=>pon(e,'cara'));
  if(t>44)for(const e of L)if(e.miedo<.55&&e.tipo!=='vigia'&&dist(e,J)<16)op('amago',1.3+N.osadia,()=>{const o=vivos().find(q=>q!==e&&libre(q)&&q.tipo!=='vigia');if(o){elige(o,[5.5,8],{espalda:3});D.pinza=o}if(v&&libre(v))pon(v,'senal',{n:2,sig:0,rap:false});pon(e,'amago')});
  if(r&&libre(r)&&t>30&&r.miedo<.6){const H=N.lenos.filter(l=>l.hay&&!l.de&&dist(l,J)>4.5&&hypot(l.x-fue.x,l.z-fue.z)>seguro(N.fuego)*.8);if(H.length){H.sort((p,q)=>dist(p,r)-dist(q,r));op('robo',J.mano==='lena'?.5:1.5,()=>pon(r,'robo',{l:H[0]}))}}
  if(t>35&&N.fuego>.18&&df>6.5)for(const e of L)if(e.miedo<.7&&dist(e,fue)<dist(J,fue)+6)op('arena',1.9+(e.tipo==='rastrera'?.5:0),()=>pon(e,'arena'));
  if(t>40&&J.quietoFuego>9)for(const e of L)if(e.tipo!=='vigia')op('tira',1.8,()=>pon(e,'tira'));
  const C=N.e.find(e=>e.hp<=0&&!e.fuera&&e.tt>7);if(C&&dist(C,J)>4&&!enOjo(C,.8)&&!V.some(q=>q.tarea==='arrastra'))for(const e of L)op('arrastra',3,()=>pon(e,'arrastra',{c:C}));
  if(!O.length)return false;let s=O.reduce((p,o)=>p+o[1],0)*az();for(const o of O)if((s-=o[1])<=0){D.ultJ=o[0];o[2]();di('jugada',{n:o[0]});return true}return false};
 const director=dt=>{const t=N.t;N.tension=max(0,N.tension-dt*(N.tension>.5?.05:.035));if(t>DURA-13){for(const e of vivos())if(e.tarea==='acecha'||e.tarea==='cara'||e.tarea==='silueta')pon(e,'marcha');return}
  // responden a la señal desde otro lado
  if(D.resp&&t>D.resp){D.resp=0;const q=vivos().find(e=>e.tipo==='alto'&&libre(e));if(q)pon(q,'senal',{n:1,sig:0,rap:false})}
  if(t>D.sig){const p=lp(9,5.2,N.osadia)*(N.tension>.75?1.5:1);D.sig=t+(jugada()?en(.75,1.3)*p:1.2)}
  // ¿alguien ve la ocasión?
  D.pas-=dt;if(D.pas<=0&&!D.ficha&&t>D.alivio&&t<DURA-16){D.pas=.25;let mj=null,mp=1.62-.25*(dureza-1);for(const e of vivos()){if(!libre(e)&&!(D.pinza===e&&e.tarea==='acecha'))continue;if(e.miedo>.65||dist(e,J)>17||!e.ve)continue;const v=descuido(e)-(e.tipo==='vigia'?.75:0);if(v>mp){mp=v;mj=e}}
   if(mj){D.ficha=mj;D.alivio=t+30;N.cuentas.ataques++;const v=vivos().find(e=>e.tipo==='vigia'),va=()=>{if(mj.hp>0&&libre(mj))pon(mj,'ataque',{salta:mj.tipo==='alto'?en(6.5,9):mj.tipo==='rastrera'?en(4.2,5.5):en(4,5)});else suelta(2)};if(v&&v!==mj&&libre(v)){D.espera=t+3;pon(v,'senal',{n:3,sig:0,rap:true,luego:va})}else va()}}
  if(D.ficha&&(D.ficha.hp<=0||!['ataque','acecha','aturde'].includes(D.ficha.tarea)))suelta(4);if(D.ficha&&D.ficha.tarea==='acecha'&&t>(D.espera||0)+1){suelta(1.5)}};
 // ---- lo que hace el soldado ----
 const soldado=(dt,I)=>{J.vx=(I.x-J.x)/dt;J.vz=(I.z-J.z)/dt;if(hypot(J.vx,J.vz)>8)J.vx=J.vz=0;J.x=I.x;J.z=I.z;J.g=I.g;J.mira=I.mira;J.v=hypot(J.vx,J.vz);J.inv-=dt;J.cansado-=dt;
  J.escudo=!!I.escudo&&J.cansado<=0&&!['tajo','tizon','coge','echa','cae'].includes(J.ges);J.aguante=cl(J.aguante+(J.escudo?-.17:.13)*dt);if(J.escudo&&J.aguante<=0){J.cansado=2.2;di('cansa',{x:J.x,z:J.z})}
  const df=hypot(J.x-fue.x,J.z-fue.z);J.quietoFuego=df<3.4&&N.fuego>.2?J.quietoFuego+dt:max(0,J.quietoFuego-dt*2);J.parado=J.v<.4?J.parado+dt:0;
  // qué puede coger o echar aquí
  let L=null,dl=1.35;for(const l of N.lenos)if(l.hay&&!l.de){const d=dist(l,J);if(d<dl){dl=d;L=l}}J.cerca=J.ges?null:J.mano==='lena'?(df<2.1?'echar':'soltar'):L?'coger':J.mano==='tizon'?(df<2.1?'dejar':null):df<2.1&&N.fuego>.12?'tizon':null;
  if(I.usa&&!J.ges){if(J.cerca==='coger'){J.ges='coge';J.gt=0;J.que=L;J.hecho=false}else if(J.cerca==='echar'){J.ges='echa';J.gt=0;J.hecho=false}else if(J.cerca==='soltar'){J.mano='espada';N.lenos.push({x:J.x+sin(J.g)*.6,z:J.z+cos(J.g)*.6,g:J.g+1.5,de:null,hay:true});di('suelta',{x:J.x,z:J.z})}else if(J.cerca==='tizon'){J.ges='coge';J.gt=0;J.que='tizon';J.hecho=false}else if(J.cerca==='dejar'){J.mano='espada';N.fuego=min(1,N.fuego+.03);di('suelta',{x:J.x,z:J.z})}}
  if(I.golpe&&!J.ges){if(J.mano==='lena'){J.mano='espada';N.lenos.push({x:J.x+sin(J.g)*.6,z:J.z+cos(J.g)*.6,g:J.g+1.5,de:null,hay:true});di('suelta',{x:J.x,z:J.z})}else{J.ges=J.mano==='tizon'?'tizon':'tajo';J.gt=0;J.hecho=false;J.golpes++;di(J.mano==='tizon'?'tizon':'tajo',{x:J.x,z:J.z})}}
  if(J.ges){J.gt+=dt;const G=GES[J.ges];if(!J.hecho&&J.gt>=G[1]){J.hecho=true;if(J.ges==='coge'){if(J.que==='tizon'){J.mano='tizon';J.tizon=26;N.fuego=max(.02,N.fuego-.05);di('coge_t',{x:J.x,z:J.z})}else if(J.que&&J.que.hay&&!J.que.de&&dist(J.que,J)<1.8){if(J.mano==='tizon')di('apaga',{x:J.x,z:J.z});J.que.hay=false;J.mano='lena';di('coge',{x:J.x,z:J.z})}}
     else if(J.ges==='echa'){J.mano='espada';N.fuego=min(1,N.fuego+.36);di('lena',{x:fue.x,z:fue.z})}
     else if(J.ges==='tajo'||J.ges==='tizon'){const al=1.95;let q=null,dq=al;for(const e of N.e){if(e.hp<=0||e.fuera)continue;const d=dist(e,J);if(d<dq&&abs(ang(hacia(J,e)-J.g))<(d<1?1.2:.85)&&!(e.tarea==='herido')){dq=d;q=e}}if(q)hiere(q,J.ges==='tizon'?'tizon':'espada');if(J.ges==='tizon'){J.tizon-=2.5;for(const e of vivos())if(e!==q&&dist(e,J)<4.2&&enOjo(e,1)&&e.tarea!=='huye'&&e.tarea!=='herido'&&!(e.tarea==='ataque'&&e.f===2)){e.miedo=min(1,e.miedo+.2);if(D.ficha===e)suelta(5);pon(e,'huye',{seg:en(2,4),corre:true})}}}}
   if(J.gt>=G[0]&&J.ges!=='cae')J.ges=null}
  if(J.mano==='tizon'){J.tizon-=dt;if(J.tizon<=0){J.mano='espada';di('apaga',{x:J.x,z:J.z})}}};
 J.acerca=e=>{const d=dist(e,J)||1;return(J.vx*(e.x-J.x)+J.vz*(e.z-J.z))/d};
 // ---- un paso de la noche ----
 // I = {x,z,g,mira,escudo,golpe,usa}: dónde está el soldado, hacia dónde mira él y la cámara, y lo que se pulsa
 N.paso=(dt,I)=>{N.suc.length=0;if(N.fin)return N;N.t+=dt;const t=N.t;N.osadia=ss(35,150,t)*.8+(1-ss(.05,.25,N.fuego))*.35;N.osadia=min(1,N.osadia+N.nube*.15);N.nube=ss(NUBE[0]-5,NUBE[0]+2,t)*(1-ss(NUBE[1]-3,NUBE[1]+5,t));N.alba=ss(DURA-22,DURA,t);
  N.fuego=max(0,N.fuego-dt*(.0058+.0042*N.fuego));soldado(dt,I);if(N.fin)return N;
  // los ojos: el fuego los ciega en medio segundo; tardan cuatro en volver a ver
  {const d=(J.x-fue.x)**2+(J.z-fue.z)**2,m=.72+.28*cos(ang(hacia(J,fue)-J.mira)),q=cl(N.fuego*15/(1+d)*m+(J.mano==='tizon'?.42:0));N.ojo+=(q-N.ojo)*(1-exp(-dt*(q>N.ojo?2.8:.42)))}
  for(const e of N.e){e.tt+=dt;if(e.ges)e.gt+=dt;if(e.hp<=0){if(e.gt>=GES.muere[0])e.ges='muerto';e.pvx=e.pvz=0;e.v=0;continue}if(e.fuera)continue;
   // qué ve él y qué se le ve a él (cada décima; no hace falta más)
   e.tv=(e.tv??az()*.1)-dt;if(e.tv<=0){e.tv+=.1;const d=dist(e,J),lz=luz(J.x,J.z);e.ve=d<40&&(lz>.09||d<7)&&linea(e.x,e.z,altura(e)+.1,J.x,J.z,1.1);const oye=d<(J.v>2?17:J.v>.5?7:2.5);if(e.ve||oye)e.sabe={x:J.x,z:J.z,t};e.k=seVe(e)}
   if(e.k>.15&&enOjo(e,.42)){e.visto+=dt*(.5+e.k*.7);e.novisto=0}else{e.novisto+=dt;if(e.novisto>.35)e.visto=0}
   e.miedo=max(0,e.miedo-dt*.045);e.enojo=max(0,e.enojo-dt*.004);e.sang=max(0,e.sang-dt*.02);e.pvx=e.pvz=0;e.rumbo=null;T_[e.tarea]&&T_[e.tarea](e,dt);
   // que no se pisen entre ellos
   if(e.tarea!=='ataque')for(const q of N.e)if(q!==e&&q.hp>0&&!q.fuera){const d=dist(e,q);if(d<1.3&&d>.01){e.pvx+=(e.x-q.x)/d*(1.3-d)*1.5;e.pvz+=(e.z-q.z)/d*(1.3-d)*1.5}}
   if(!N.mueve)mueve(e,dt)}
  for(let i=N.piedras.length;i--;){const p=N.piedras[i];p.t+=dt;if(p.t>=p.du){N.piedras.splice(i,1);N.cuentas.piedras++;const d=hypot(p.x-J.x,p.z-J.z);if(d<.6){const fr=abs(ang(atan2(p.x0-J.x,p.z0-J.z)-J.g));if(J.escudo&&fr<1.35)di('escudo',{x:J.x,z:J.z,leve:true});else{di('pedrada',{x:J.x,z:J.z});J.pedradas=(J.pedradas||0)+1;if(!J.ges){J.ges='dano';J.gt=0;J.hacia=atan2(J.x-p.x0,J.z-p.z0)}if(J.pedradas%3===0&&J.inv<=0){J.vida--;J.inv=1.6;N.cuentas.heridas++;di('herida',{x:J.x,z:J.z,vida:J.vida});if(J.vida<=0){J.ges='cae';J.gt=0;N.fin='cae';di('cae',{x:J.x,z:J.z})}}}sube(.3)}else di('cae_piedra',{x:p.x,z:p.z})}}
  if(N.fin)return N;director(dt);if(t>=DURA){N.fin='alba';di('alba')}return N};
 /** movimiento simple, para simular sin cuerpo; en el juego lo pone mov.js */
 const mueve=(e,dt)=>{const k=1-exp(-dt*7);e.vx+=((e.pvx||0)-e.vx)*k;e.vz+=((e.pvz||0)-e.vz)*k;const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt,d=ob.ocupa(e.x,e.z,.26);if(d||!ob.ocupa(nx,nz,.26)){e.x=nx;e.z=nz}else if(!ob.ocupa(nx,e.z,.26))e.x=nx;else if(!ob.ocupa(e.x,nz,.26))e.z=nz;avanza(e,dt,hypot(e.vx,e.vz));if(e.rumbo!==null)e.g=lpA(e.g,e.rumbo,dt*8)};
 const avanza=N.avanza=(e,dt,v)=>{e.v=v;const pide=hypot(e.pvx||0,e.pvz||0);if(pide>.3&&v<pide*.25)e.atasco+=dt;else e.atasco=max(0,e.atasco-dt*2);if(e.atasco>.7&&e.tarea==='acecha'){e.lado=-e.lado;e.tp=0;e.atasco=0;e.meta=lejosDe(e,5)}};
 Object.assign(N,{luz,luzFuego,linea,dist,hacia,seVe,enOjo,vivos,vig,alto,ras,az});N.osadia=0;return N}
