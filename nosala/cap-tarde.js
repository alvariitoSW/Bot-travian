// Capítulo: la tarde en la loma. Subes con el sol bajo, enciendes la hoguera con lo que traes, un viejo te pide sitio y cuenta por qué hay que tener miedo; y lo que parecía una colina, respira.
import * as T from 'three';
import {alt,ss,lp} from './terreno.js';import {dia} from './dia.js';import {ambienta} from './pasea.js';import {bicho} from './bicho.js';import {viejo} from './viejo.js';import {cuento} from './cuento.js';import {voces} from './voces.js';import {armas} from './arco.js';import {ARB} from './isla.js';import {ruidos} from './ruidos.js';import {ang} from './mov.js';
const {hypot,sin,cos,atan2,PI,exp,min,max,abs}=Math;
// dónde se echa a dormir: junto al arco, con el árbol detrás; un poco hundido, que la hierba lo tape
const Y_=.5,ARCO=[ARB[0]-3.2,ARB[1]+4.6],CAMA=[ARB[0]-7.6,ARB[1]+3.2,.4];
// lo que hay por el camino, por si llegas sin leña: siempre basta para un fuego
const TARDE=[['rama','yesca'],['rama'],['pedernal'],['rama','yesca']],SITIOS=[[12.2,25.4,.8],[16.6,32.5,2.1],[4.4,16.8,4],[11.2,14.2,1.2]];
export async function tarde(X){const{M,E,so,voz,lee}=X,H=M.HOGUERA;if(E.en!=='tarde'){E.en='tarde';E.cogido=[];E.fuegoDia=false}
 M.CALA={hoguera:H,restos:SITIOS};const C=await dia({M,lee,so,E,semilla:E.semilla+5,desde:[18.2,44.5,-2.45],que:TARDE,di:(t,ms)=>voz(t,ms),huella(){}}),s=C.s,cam=C.cam,F=C.fuego,B=C.bolsa,D=C.so;cam.yaw=-2.62;cam.pit=.10;
 const c=await bicho(M,lee,'ciclope',{tex:M.movil?.5:1}),arco=armas(M).arco();M.e.add(arco.o);arco.o.position.set(ARCO[0],alt(...ARCO)+.60,ARCO[1]);arco.o.rotation.set(.16,-1.2,.10);arco.tensa(0);
 const DU=c.D.ind.a.duerme?'duerme':'cae',FI=DU==='cae'?c.D.ind.a.cae.n/c.D.ind.a.cae.fps-.05:null;let tb=0,tr=1,vi=0;if(so)so.R??=so.suma(ruidos(24000),24000);const duerme=dt=>{tb+=dt;c.pon(dt,DU,{t:FI,x:CAMA[0],y:alt(CAMA[0],CAMA[1])-Y_,z:CAMA[1],g:CAMA[2],funde:.01});if(FI!==null){c.o.scale.set(1,1+.022*sin(tb*1.15),1+.010*sin(tb*1.15));c.o.updateMatrixWorld()}};duerme(.02);duerme(.02);
 const vj=await viejo(M,lee);let Q=null,fase=E.fuegoDia===true?'corta':'anda',OT=(E.vueltas||0)>0,t=0,tt=0,an=0,voy=0,neg=0,ya=0,v1=0,gy=0;let uS=-9;const pasa=n=>{fase=n;t=0;neg=0};
 const FR_=[1,3,.4,0,0,12],VO=await voces(so,lee,OT?{viejo_voy:['viejo_voy',FR_],viejo_otra:['viejo_otra',[1,3,.4,0,0,12]],viejo_mientras:['viejo_mientras',[1,3,.4,0,0,12]],viejo_acaba:['viejo_acaba',[1,3,.4,0,0,12]],viejo_cabeza:['viejo_cabeza',[1,3,.4,0,0,12]]}:{viejo_voy:['viejo_voy',FR_]}),dice=(n,tx,ms)=>{if(VO[n])so.pon(n,{});voz(tx,max(ms,(VO[n]||0)*1000+500))};
 // tú de espaldas al camino y él enfrente: el fuego en medio y el árbol al fondo
 const VE=M.cam.aspect<1,MIO=[H[0]-(VE?1.5:1.95),H[1]+.25,1.75],SUYO=[H[0]+(VE?1.4:1.75),H[1]-.15],gS=atan2(H[0]-SUYO[0],H[1]-SUYO[1]),p=(k,a,b)=>X.pista(k,a,b),anciano=(dt,cl)=>vj.pon(dt,{x:SUYO[0],z:SUYO[1],g:gS,clip:cl});
 const pistas=()=>{const d=C.delante()?.k,h=hypot(s.x-H[0],s.z-H[1]);if(!an&&t>1.6){an=1;X.di('Enciende un fuego antes de que caiga el sol.',5200);X.calla(6);return}if(C.manta.abierta){if(C.manta.est==='puesta'&&B.lista.length)p('o_junta','Toca algo para usarlo. Toca dos cosas y, si casan, se juntan.','Mueve el ratón y pulsa para usar. Dos cosas que casan se juntan.');return}
  if(F.est==='chispa'){p('o_chispa','Mantén y suelta para sacar chispa. Espera a que pare el viento.','Mantén el botón derecho y suelta para sacar chispa. Espera a que pare el viento.');return}
  if(d==='coge'&&p('o_coge','Toca lo que brilla.','E: coger lo que brilla.'))return;if(h<9&&F.est==='nada'){if(B.hay('haz'))p('t_monta','Toca el corro de piedras.','E: poner la leña en el corro.');else if(B.hay('rama')&&B.hay('yesca'))p('t_haz','Un palo y yesca hacen leña. Tócate a ti: tus cosas.','Un palo y yesca hacen leña. B: tus cosas.');else p('t_falta','Hacen falta un palo y yesca. Hay por el camino.')}};
 const Y={cam,s,fin:null,estado:()=>({fase,t:+t.toFixed(1),...C.estado(),bolsa:B.lista.map(q=>q.k).join()}),foco:()=>D.o.position,C,F,duerme,CAMA,ve:pasa,
  paso(dt,m){t+=dt;tt+=dt;let e=[];const ra=M.racha(s.x,s.z);vi+=(ra-vi)*(1-exp(-dt*3));duerme(dt);
   if(fase==='anda'){// si no miras a ningún lado, la cámara se va poniendo detrás
    if(hypot(m.ox||0,m.oz||0)>.05&&s.v>.4&&(X.mo?.mirado()??9)>1.5){const d=ang(s.g-cam.yaw);cam.yaw+=sin(d)*(abs(d)>2.4?0:1)*.55*dt}
    e=C.paso(dt,m);for(const q of e)if(q.t==='arde'){X.guarda();pasa('prende')}pistas()}
   else if(fase==='prende'){e=C.paso(dt,{});if(t>3.1)pasa('corta')}
   else{// desde aquí manda la escena
    s.agach=false;s.paso(dt,0,0,false,-99);s.c.vie=[M.VIE[0]*(1.4+5*vi),M.VIE[1]*(1.4+5*vi)];D.viste(s.c,s.tela);F.paso(dt,{});
    if(fase==='corta'){if(!neg){neg=1;X.tel(true,.7);C.calla?.()}if(t>1.0){X.det?.(.5);D.o.visible=true;s.encara=null;s.pon(MIO[0],MIO[1],MIO[2]);s.c.haz('sienta',{alto:true,rumbo:MIO[2],desde:3.8});s.paso(1/50,0,0,false,-99);D.viste(s.c,s.tela);M.cam.fov=VE?62:50;M.cam.updateProjectionMatrix();if(!OT)Q=cuento({M,so,viejo:vj,di:(a,b)=>voz(a,b),lee});pasa(OT?'otra':'viejo');X.tel(false,1.1)}}
    // si el mar ya te devolvió, no repite el cuento: te dice por qué
    if(fase==='otra'){anciano(dt,t<4?'sentado':'cuenta');if(t<3.6)plano(t);else cerca(t-3.6);vj.mira=t>3.2?M.cam.position:null;vj.habla=t>1.3&&t<2.2||t>4.3&&t<7.4||t>10&&t<12.3||t>14.2&&t<15.8?.25+.75*abs(sin(t*8.3)*sin(t*3.1)):0;if(t>1.3&&!v1){v1=1;dice('viejo_otra','Otra vez tú.',2100)}if(t>4.3&&v1<2){v1=2;dice('viejo_mientras','Mientras él busque a Nadie, el mar te devuelve.',4600)}if(t>10&&v1<3){v1=3;dice('viejo_acaba','Él no sabe dónde acaba la isla.',3400)}if(t>14.2&&v1<4){v1=4;dice('viejo_cabeza','Y no tiene casco.',2600)}if(t>18){voz('');vj.habla=0;vj.mira=null;pasa('colina')}}
    if(fase==='viejo'){anciano(dt,'sentado');plano(t);if(t>1.6&&!v1){v1=1;Q.primera?.()}if(t>5.2)pasa('cuenta')}
    else if(fase==='cuenta'){anciano(dt,'cuenta');if(Q.paso(dt)){pasa('colina');voz('')}}
    else if(fase==='colina'){anciano(dt,'sentado');colina(t);if(t>.7&&!voy){voy=1;dice('viejo_voy','Yo me voy antes de que oscurezca.',3300)}if(t>7.4&&!neg){neg=1;X.tel(true,1)}if(t>8.6&&!ya){ya=1;X.va('noche')}}}
   if(so&&(tr-=dt)<=0){tr=5.46;so.pon('aliento',{x:CAMA[0],y:alt(CAMA[0],CAMA[1])+1,z:CAMA[1],vol:fase==='colina'?1:.35,tono:.7})}ambienta(M,so,vi,{dia:1,fuego:F.encendido?.72:0,fx:H[0],fy:alt(...H)+.4,fz:H[1]});return e},
  toque(x,y){if(fase==='anda')return C.toque(x,y);if(fase==='viejo'||fase==='cuenta'){// un toque suelto no se come el cuento
    if(tt-uS>2.8){uS=tt;X.di(X.T('Toca otra vez para saltarlo.','E otra vez: saltarlo.'),2400);return 1}uS=-9;if(fase==='viejo')t=max(t,5.2);else Q.salta();return 1}if(fase==='otra'){t=t<3.6?3.6:t<10&&t>4.6?10:t<14.2&&t>10.3?14.2:t>14.5?18:t;return 1}if(fase==='colina'&&t>1.2){t=max(t,7.4);return 1}return null},mantiene:v=>fase==='anda'?C.mantiene(v):false,doble:C.doble,
  agacha(){fase==='anda'&&C.abajo()},abajo(){fase==='anda'&&C.abajo()},arriba(){fase==='anda'&&C.arriba()},capa(){fase==='anda'&&C.capa()},tablilla(){fase==='anda'&&C.capa()},gira(a,b){if(fase!=='anda'||C.gira(a,b))return;cam.yaw-=a;cam.pit=min(.95,max(-.42,cam.pit+b))},rueda(d){cam.dist=min(7,max(2.4,cam.dist+d*.003))},tira(){Q?.tira?.();C.tira()}};
 // los dos a un lado y otro del fuego, a la altura de los ojos de quien está sentado, y el sol detrás
 function plano(t){const k=ss(0,7,t),v=M.cam.aspect<1,x=H[0]+lp(1.1,.5,k),z=H[1]+lp(4.3,3.7,k)*(v?1.42:1);M.cam.position.set(x,alt(x,z)+lp(.95,.85,k),z);M.cam.lookAt(H[0]-.05,alt(...H)+(v?1.0:.80),H[1])}
 // la cara del viejo, desde tu sitio
 const pc=new T.Vector3(),pa=new T.Vector3();function cerca(t){const v=M.cam.aspect<1,q=vj.cara();if(t<.05||pc.lengthSq()<.01)pc.copy(q.p);pc.lerp(q.p,.06);const a=atan2(MIO[0]-pc.x,MIO[1]-pc.z)+.42-.05*t*.3,D=(v?1.18:.86)-.012*t;pa.set(pc.x+sin(a)*D,pc.y-.02,pc.z+cos(a)*D);M.cam.position.copy(pa);M.cam.lookAt(pc.x,pc.y+(v?.07:.09),pc.z)}
 // a ras de hierba hacia el árbol: el arco, y al lado una colina que sube y baja
 function colina(t){const k=ss(0,8.6,t),v=M.cam.aspect<1,x=lp(5.2,8.9,k),z=lp(-57.6,-60.2,k)+(v?1.2:0);M.cam.position.set(x,alt(x,z)+lp(.42,.80,k),z);M.cam.lookAt(lp(ARCO[0],CAMA[0],v?.62:.52),alt(CAMA[0],CAMA[1])+lp(1.5,1.05,k),-66.2)}
 return Y}
