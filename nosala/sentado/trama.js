// Lo que pasa dentro del Sentado: qué se puede hacer con las manos, qué piensa al ver cada cosa, los secretos, las dos miradas de la cámara y el final. Sin dibujo propio.
import * as I from './interior.js';
const {hypot,min,max,sin}=Math,ss=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
const en=(p,c)=>p[0]>c[0]&&p[0]<c[1]&&p[1]>c[2]&&p[1]<c[3]&&p[2]>c[4]&&p[2]<c[5];
// lo que piensa, una vez, al llegar: [caja, qué, cuánto dura, condición]
const PIENSA=[
 [[-9,-4.4,3.4,6,-13.9,-9.6],'Dentro del gigante hay otro gigante.',5],
 [[-7,2,1.8,4,-20.9,-17.2],'Lámparas. Cientos de personas vinieron aquí a pedir algo.',6],
 [[-1.4,1.4,9.6,11,-26.6,-24.8],'Le han atado la boca con una soga.',5],
 [[-2,7,10,12.6,-30.2,-28.3],'Barcos que se van. Y uno que se queda en la orilla.',6],
 [[-3.7,-2.1,10,12.6,-26.75,-25.2],'Desde aquí se ve a todo el que entra. Alguien hablaba por él.',7],
 [[9.6,14,10.2,12.8,-27.4,-24.2],'Aquí vivía gente. Dos cuencos, y uno boca abajo.',6],
 [[-10.4,-8.2,10.2,12.5,-25.6,-23.4],'Una muñeca, tres tabas, una concha. Era una niña.',7],
 [[13,16,19,21.5,-26.4,-24],'Está sentado igual que el gigante. Le falta la punta de un dedo, como a las manos del cuarto.',8]];
export function trama({M,Y,di=()=>{},suena=()=>{},acaba=()=>{},movil=false}){const W=Y.W,E=W.E,y={hechos:{},secretos:new Set(),cine:null,t:0,tira:0,moneda:false,visto:new Set(),fin:false},p=()=>Y.tr.p,pie=()=>Y.tr.est==='suelo';
 // la soga del mirador: enrollada, y luego hasta abajo
 const S=[6.6,-18.45],rollo=M.soga(Array.from({length:60},(_,i)=>{const a=i*.62,r=.20-.0008*i;return[6.62+r*Math.cos(a),19.18+Math.floor(i/10)*.045+.004*(i%10),-19.55+r*Math.sin(a)]}),.03),atado=M.soga([[7.25,19.2,-20.1],[7.0,19.24,-19.7],[6.7,19.2,-19.3],[6.62,19.16,-19.08],[6.6,18.9,-18.6],[6.6,17,-18.45],[6.6,10,-18.45],[6.6,2.6,-18.45]],.035);atado.visible=false;
 const bocina=M.e.children.find(o=>o.isMesh&&abs3(o.position,[12.4,o.position.y,-23.12])<.05);
 const HAZ=[{k:'nudo',en:[9.6,11.9,10,12.6,-26,-23.9],si:()=>E.atada,t:()=>y.tira?'Otra vez':'Desatar la soga',f(){y.tira++;suena('tensa');Y.sacude(.35);if(y.tira>=3){y.tira=0;suelta()}else di(y.tira===1?'Está dura. Lleva años tirante.':'Cede un poco.',2600)}},
  {k:'bocina',en:[11.4,13.4,10,12.8,-24.6,-23],si:()=>!E.atada&&!y.secretos.has('bocina'),t:()=>'Coger la bocina',f(){y.secretos.add('bocina');if(bocina)bocina.visible=false;di('Una bocina de bronce. Con esto hablaba el dios.',6500);suena('secreto')}},
  {k:'soga',en:[5.8,7.6,18.8,20.6,-20.6,-18.9],si:()=>!E.mirador,t:()=>'Echar la soga abajo',f(){W.echa();rollo.visible=false;atado.visible=true;suena('tensa');di('Por aquí se baja.',3500)}},
  {k:'moneda',en:[13.4,15.8,18.8,21,-26.3,-24.3],si:()=>!y.moneda,t:()=>'Dejarle una moneda',f(){y.moneda=true;y.secretos.add('moneda');di('Para el barquero. Ya puedes irte.',7000);suena('secreto')}}];
 const cerca=()=>pie()&&!y.cine?HAZ.find(h=>h.si()&&en(p(),h.en)):null;
 const suelta=()=>{Y.desata();suena('suelta');y.cine={t:0,de:Y.ojos,pl:[
   {T:3.4,p0:[1.6,9.4,-17.5],p1:[1.0,9.8,-18.3],m0:[-2.9,11.7,-24.6],m1:[-2.7,11.5,-24.6],f:40,en:k=>M.cae(ss(k*1.5))},
   {T:5.2,p0:[-3.2,13.6,-16.8],p1:[-2.4,14.4,-17.0],m0:[2.4,15.6,-21.9],m1:[2.9,16.4,-21.9],f:52}],
   fin(){M.cae(1);M.echa?.(true);di('Ahora canta. La losa se mueve: por ahí se sube.',6500)}}};
 /** el toque: si hay algo que hacer aquí, se hace; si no, false y se salta */
 y.toca=()=>{if(y.cine){if(y.cine.t>1)y.salta();return true}const h=cerca();if(h){h.f();y.car=null;return true}
  if(E.atada&&pie()&&en(p(),[1.0,4.4,15.4,17.5,-26.6,-24.3])){di('No llego. Una soga sujeta la losa, y sale de la boca del gigante.',5500);suena('tensa');y.visto.add('losa');return true}return false};
 y.salta=()=>{const c=y.cine;if(!c)return;y.cine=null;c.fin();M.cuelga(E.d);M.cam.near=0;/* que la cámara de siempre vuelva a ponerse */M.cam.fov=0;Y.cam.li=false;Y.so.o.visible=true};
 y.paso=dt=>{y.t+=dt;const q=p();
  if(!y.cine){for(let i=0;i<PIENSA.length;i++)if(!y.hechos[i]&&en(q,PIENSA[i][0])&&(Y.tr.est==='suelo'||Y.tr.est==='gatera')&&!y.ocup){y.hechos[i]=1;y.ocup=PIENSA[i][2]*.7;di(PIENSA[i][1],PIENSA[i][2]*1000);if(i===4)y.secretos.add('ojos');if(i===6){y.secretos.add('escondite');suena('secreto')}break}
   if(y.ocup)y.ocup=max(0,y.ocup-dt);const h=cerca();y.car=h?h.t():null;
   // salir por donde entraste, con el gigante cantando: basta con volver hacia la grieta
   if(!y.fin&&!E.atada&&E.mirador&&en(q,[-12,-3.2,1.8,6,-15.6,-9])){y.fin=true;acaba()}}
  return y.car};
 /** la cámara, cuando manda la historia. Devuelve true si la lleva ella */
 y.camara=dt=>{const c=y.cine;if(!c)return false;c.t+=dt;let t=c.t,i=0;while(i<c.pl.length&&t>c.pl[i].T){t-=c.pl[i].T;i++}if(i>=c.pl.length){y.salta();return false}const P=c.pl[i],k=t/P.T,s=k*k*(3-2*k)*.5+k*.5,L=(a,b)=>a.map((v,j)=>v+(b[j]-v)*s);P.en?.(k);M.cam.position.set(...L(P.p0,P.p1));M.cam.lookAt(...L(P.m0,P.m1));M.cam.rotateZ(.004*sin(y.t*.8));M.cam.fov=P.f*(M.cam.aspect<1?1.35:1);M.cam.near=.1;M.cam.updateProjectionMatrix();Y.so.o.visible=true;return true};
 return y}
const abs3=(a,b)=>hypot(a.x-b[0],a.y-b[1],a.z-b[2]);
