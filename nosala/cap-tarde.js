// Capítulo: la tarde en la loma. Subes con el sol bajo, enciendes la hoguera, un viejo te pide sitio y cuenta por qué hay que tener miedo; y lo que parecía una colina, respira.
import {alt,cl,ss,lp} from './terreno.js';import {pasea} from './pasea.js';import {bicho} from './bicho.js';import {armas} from './arco.js';import {ARB} from './isla.js';import {ruidos} from './ruidos.js';import {Vector3} from 'three';
const {hypot,sin,cos,atan2,PI,exp,min,max}=Math,V=(x=0,y=0,z=0)=>new Vector3(x,y,z);
// dónde se echa a dormir: junto al arco, con el árbol detrás; un poco hundido, que la hierba lo tape
const Y_=.5;const ARCO=[ARB[0]-3.2,ARB[1]+4.6],CAMA=[ARB[0]-7.6,ARB[1]+3.2,.4];
export async function tarde(X){const{M,E,so,di,voz,T:T_,lee,op={}}=X,H=M.HOGUERA,W=await pasea(X,{ini:[18.2,44.5,-2.45]});W.mo=X.mo;
 const c=await bicho(M,lee,'ciclope'),arco=armas(M).arco();M.e.add(arco.o);arco.o.position.set(ARCO[0],alt(...ARCO)+.60,ARCO[1]);arco.o.rotation.set(.16,.7,.10);arco.tensa(0);
 const DU=c.D.ind.a.duerme?'duerme':'cae',FI=DU==='cae'?c.D.ind.a.cae.n/c.D.ind.a.cae.fps-.05:null;let tb=0,tr=1;if(so)so.R??=so.suma(ruidos(24000),24000);const duerme=dt=>{tb+=dt;c.pon(dt,DU,{t:FI,x:CAMA[0],y:alt(CAMA[0],CAMA[1])-Y_,z:CAMA[1],g:CAMA[2],funde:.01});if(FI!==null){c.o.scale.set(1,1+.022*sin(tb*1.15),1+.010*sin(tb*1.15));c.o.updateMatrixWorld()}};duerme(.02);duerme(.02);
 // lo que hacen otros: la hoguera (dia.js), el viejo y su cuento
 const{fuego}=await import('./fuego.js'),{viejo}=await import('./viejo.js'),{cuento}=await import('./cuento.js'),F=await fuego({M,s:W.s,so,E,x:H[0],z:H[1],semilla:E.semilla,X}),vi=await viejo(M,lee);let Q=null;
 let fase='anda',t=0,av=0;const s=W.s,cam=W.cam;W.pon(18.2,44.5,-2.45);cam.yaw=-2.62;
 // tú de espaldas al camino y él enfrente: el fuego en medio y el árbol al fondo
 const VE=M.cam.aspect<1,MIO=[H[0]-(VE?1.5:1.95),H[1]+.25,1.75],SUYO=[H[0]+(VE?1.4:1.75),H[1]-.15];const gS=atan2(H[0]-SUYO[0],H[1]-SUYO[1]);
 const pasa=n=>{fase=n;t=0};
 const Y={cam,s,fin:null,estado:()=>({fase,t:+t.toFixed(1),x:+s.x.toFixed(1),z:+s.z.toFixed(1)}),foco:W.foco,W,F,duerme,CAMA,ve:pasa,
  paso(dt,m){t+=dt;const h=hypot(s.x-H[0],s.z-H[1]);W.paso(dt,m,{manda:fase==='anda'||fase==='fuego'&&!F.ocupa?.()});duerme(dt);F.paso(dt);
   if(fase==='anda'){if(!av&&t>2.2){av=1;di('Enciende un fuego antes de que caiga el sol.',5200)}if(h<9)pasa('fuego')}
   if(fase==='fuego'&&F.encendido){if(av<2){av=2;t=0}if(t>2.6)pasa('corta')}
   if(fase==='corta'){if(!Y.neg){Y.neg=1;X.tel(true,.7)}if(t>1.0){W.sentado(...MIO);W.libre=true;pasa('viejo');X.tel(false,1.1);Q=cuento({M,so,viejo:vi,di:(a,b)=>voz(a,b),X})}}
   if(fase==='viejo'||fase==='cuenta'){vi.pon(dt,{x:SUYO[0],z:SUYO[1],g:gS,clip:fase==='cuenta'?'cuenta':'sentado'})
    if(fase==='viejo'){plano(t);if(t>1.6&&!Y.v1){Y.v1=1;Q.primera?.()}if(t>5.2)pasa('cuenta')}else if(Q.paso(dt)){pasa('colina');voz('')}}
   if(fase==='colina'){vi.pon(dt,{x:SUYO[0],z:SUYO[1],g:gS,clip:'sentado'});colina(t);if(t>7.4&&!Y.neg2){Y.neg2=1;X.tel(true,1)}if(t>8.6&&!Y.ya){Y.ya=1;X.va('noche')}}
   W.brilla(fase==='colina'?{x:ARCO[0],y:alt(...ARCO)+.8,z:ARCO[1]}:fase==='fuego'&&!F.encendido&&F.brillo?.()||null,fase==='colina'?.95:.7);if(so&&(tr-=dt)<=0){tr=5.46;so.pon('aliento',{x:CAMA[0],y:alt(CAMA[0],CAMA[1])+1,z:CAMA[1],vol:fase==='colina'?1:.35,tono:.7})};W.suena({fuego:F.encendido?.72:0,fx:H[0],fy:alt(...H)+.4,fz:H[1],viento:.2});return[]},
  toque(x,y){if(fase==='fuego')return F.toque(x,y);if(fase==='viejo'){t=max(t,5.2);return 1}if(fase==='cuenta'){Q.salta();return 1}if(fase==='colina'&&t>1.2){t=max(t,7.4);return 1}return null},mantiene(v){return fase==='fuego'?F.mantiene(v):false},agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(fase==='anda'||fase==='fuego')W.gira(a,b)},rueda:W.rueda,tira(){Q?.tira?.()}};
 // los dos a un lado y otro del fuego, a la altura de los ojos de quien está sentado, y el sol detrás
 function plano(t){const k=ss(0,7,t),v=M.cam.aspect<1,x=H[0]+lp(1.1,.5,k),z=H[1]+lp(4.3,3.7,k)*(v?1.42:1);M.cam.position.set(x,alt(x,z)+lp(.95,.85,k),z);M.cam.lookAt(H[0]-.05,alt(...H)+(v?1.0:.80),H[1])}
 // a ras de hierba hacia el árbol: el arco, y al lado una colina que sube y baja
 function colina(t){const k=ss(0,8.6,t),v=M.cam.aspect<1,x=lp(5.2,8.9,k),z=lp(-57.6,-60.2,k)+(v?1.2:0);M.cam.position.set(x,alt(x,z)+lp(.42,.80,k),z);M.cam.lookAt(lp(ARCO[0],CAMA[0],v?.62:.52),alt(CAMA[0],CAMA[1])+lp(1.5,1.05,k),-66.2)}
 return Y}
