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
 const S=[6.6,-18.45],rollo=M.soga(Array.from({length:60},(_,i)=>{const a=i*.62,r=.20-.0008*i;return[6.62+r*Math.cos(a),19.18+Math.floor(i/10)*.045+.004*(i%10),-19.55+r*Math.sin(a)]}),.03),atado=M.soga([[7.25,19.2,-20.1],[7.0,19.24,-19.7],[6.7,19.2,-19.3],[6.62,19.2,-19.08],[6.6,19.21,-18.7],[6.6,19.17,-18.52],[6.6,19.08,-18.45]],.035);atado.visible=false;
 // la de la chimenea: baja del techo del hueco hasta el cuarto
 M.soga([[13.1,18.6,-24.2],[13.1,16,-24.2],[13.1,13,-24.2],[13.1,11.2,-24.2],[13.11,10.75,-24.19],[13.2,10.62,-24.12],[13.32,10.6,-24.22],[13.26,10.6,-24.36]],.032);
 // el tramo que cuelga se mece con quien baja: gira desde arriba, igual que en las reglas
 const cuelga=M.soga([[0,.0,0],[0,-5,0],[0,-10,0],[0,-16.1,0]],.035);cuelga.position.set(6.6,18.7,-18.45);cuelga.visible=false;const mece=()=>{const h=W.RI.find(h=>h.tipo==='cuerda'&&h.w&&Math.hypot(h.b[0]-6.6,h.b[2]+18.45)<.6);if(!h){cuelga.rotation.set(0,0,0);return}cuelga.position.set(...h.b);const v=[h.w.x,-1,h.w.z],l=Math.hypot(...v);cuelga.quaternion.set(-v[2]/l,0,v[0]/l,1-v[1]/l).normalize()};
 const bocina=M.e.children.find(o=>o.isMesh&&abs3(o.position,[12.4,o.position.y,-23.12])<.05);
 const HAZ=[{k:'nudo',en:[9.6,11.9,10,12.6,-26,-23.9],si:()=>E.atada,t:()=>y.tira?'Otra vez':'Desatar la soga',f(){y.tira++;tiron(y.tira)}},
  {k:'bocina',en:[11.4,13.4,10,12.8,-24.6,-23],si:()=>!E.atada&&!y.secretos.has('bocina'),t:()=>'Coger la bocina',f(){y.secretos.add('bocina');if(bocina)bocina.visible=false;di('Una bocina de bronce. Con esto hablaba el dios.',6500);suena('secreto')}},
  {k:'soga',en:[5.8,7.6,18.8,20.6,-20.6,-18.9],si:()=>!E.mirador,t:()=>'Echar la soga abajo',f(){W.echa();rollo.visible=false;atado.visible=cuelga.visible=true;suena('tensa');di('Por aquí se baja.',3500)}},
  {k:'moneda',en:[13.4,15.8,18.8,21,-26.3,-24.3],si:()=>!y.moneda,t:()=>'Dejarle una moneda',f(){y.moneda=true;y.secretos.add('moneda');di('Para el barquero. Ya puedes irte.',7000);suena('secreto')}}];
 // el tirón, visto de cerca: se planta delante, coge la soga con las dos manos y tira con el cuerpo
 const SU=[10.74,-25.06],CA=[9.62,11.95,-25.08],cabo=M.soga([[0,0,0],[.2,-.03,0],[.38,-.075,0],[.60,-.13,0],[.76,-.24,.01],[.84,-.50,.02],[.85,-.85,.03]],.034),jala=q=>{cabo.position.set(CA[0]+q*.24,CA[1]-q*.035,CA[2])},mano_=(k,q)=>[CA[0]+q*.24+(k?.60:.37),CA[1]-q*.035-(k?.13:.072),CA[2]];jala(0);
 const tiron=n=>{const s=Y.s,x0=s.x,z0=s.z,g0=s.g,g1=-Math.PI/2,dg=Math.atan2(Math.sin(g1-g0),Math.cos(g1-g0));let ya=0;y.cine={t:0,corto:1,pl:[{T:n===3?1.7:2.1,p0:n===1?[11.6,12.35,-23.65]:n===2?[9.75,12.15,-23.75]:[10.2,12.05,-23.7],p1:n===1?[11.4,12.25,-23.75]:n===2?[9.85,12.05,-23.85]:[10.35,12.0,-23.85],m0:[10.62,11.75,-25.05],m1:[10.7,11.7,-25.05],f:50,en:k=>{const t=k*(n===3?1.7:2.1),e=ss(t/.35),c=ss((t-.12)/.38),b=n===3?1:1-ss((t-1.55)/.45);s.x=x0+(SU[0]-x0)*e;s.z=z0+(SU[1]-z0)*e;s.g=g0+dg*e;s.c.x=s.x;s.c.z=s.z;s.c.g=s.g;Y.tr.p[0]=s.x;Y.tr.p[2]=s.z;
   const pu=ss((t-.62)/.30)*(1-.75*ss((t-1.12)/.35)),te=pu>.5?.012*sin(t*47):0;if(t>.62&&!ya){ya=1;suena('tensa')}const Q_=pu*(n===3?1.5:.45);jala((n-1)*.22+Q_+te);Y.tira_={L:mano_(0,(n-1)*.22+Q_+te),R:mano_(1,(n-1)*.22+Q_+te),k:c*b,tira:pu,eje:null}}}],
   fin(){Y.tira_=null;jala(n*.22);Y.sacude(.3);if(n>=3){cabo.visible=false;y.tira=0;suelta()}else di(n===1?'Está dura. Lleva años tirante.':'Cede un poco.',2600)}}};
 const cerca=()=>pie()&&!y.cine?HAZ.find(h=>h.si()&&en(p(),h.en)):null;
 const suelta=()=>{Y.desata();suena('suelta');y.cine={t:0,de:Y.ojos,pl:[
   {T:3.4,p0:[1.6,9.4,-17.5],p1:[1.0,9.8,-18.3],m0:[-2.9,11.7,-24.6],m1:[-2.7,11.5,-24.6],f:40,en:k=>M.cae(ss(k*1.5))},
   {T:5.2,p0:[-3.2,13.6,-16.8],p1:[-2.4,14.4,-17.0],m0:[2.4,15.6,-21.9],m1:[2.9,16.4,-21.9],f:52}],
   fin(){M.cae(1);M.echa?.(true);di('Ahora canta. La losa se mueve: por ahí se sube.',6500)}}};
 /** el toque: si hay algo que hacer aquí, se hace; si no, false y se salta */
 y.toca=()=>{if(y.cine){if(y.cine.t>1&&!y.cine.corto)y.salta();return true}const h=cerca();if(h){h.f();y.car=null;return true}
  if(E.atada&&pie()&&en(p(),[1.0,4.4,15.4,17.5,-26.6,-24.3])){di('No llego. Una soga sujeta la losa, y sale de la boca del gigante.',5500);suena('tensa');y.visto.add('losa');return true}return false};
 y.salta=()=>{const c=y.cine;if(!c)return;y.cine=null;c.fin();if(y.cine)return;M.cuelga(E.d);M.cam.near=0;/* que la cámara de siempre vuelva a ponerse */M.cam.fov=0;Y.cam.li=false;Y.so.o.visible=true};
 y.paso=dt=>{y.t+=dt;const q=p();if(cuelga.visible)mece();
  if(!y.cine){for(let i=0;i<PIENSA.length;i++)if(!y.hechos[i]&&en(q,PIENSA[i][0])&&(Y.tr.est==='suelo'||Y.tr.est==='gatera')&&!y.ocup){y.hechos[i]=1;y.ocup=PIENSA[i][2]*.7;di(PIENSA[i][1],PIENSA[i][2]*1000);if(i===4)y.secretos.add('ojos');if(i===6){y.secretos.add('escondite');suena('secreto')}break}
   if(y.ocup)y.ocup=max(0,y.ocup-dt);const h=cerca();y.car=h?h.t():null;
   // salir por donde entraste, con el gigante cantando: basta con volver hacia la grieta
   if(!y.fin&&!E.atada&&E.mirador&&en(q,[-12,-3.2,1.8,6,-15.6,-9])){y.fin=true;acaba()}}
  return y.car};
 /** la cámara, cuando manda la historia. Devuelve true si la lleva ella */
 y.camara=dt=>{const c=y.cine;if(!c)return false;c.t+=dt;let t=c.t,i=0;while(i<c.pl.length&&t>c.pl[i].T){t-=c.pl[i].T;i++}if(i>=c.pl.length){y.salta();return false}const P=c.pl[i],k=t/P.T,s=k*k*(3-2*k)*.5+k*.5,L=(a,b)=>a.map((v,j)=>v+(b[j]-v)*s);P.en?.(k);M.cam.position.set(...L(P.p0,P.p1));M.cam.lookAt(...L(P.m0,P.m1));M.cam.rotateZ(.004*sin(y.t*.8));M.cam.fov=P.f*(M.cam.aspect<1?1.35:1);M.cam.near=.1;M.cam.updateProjectionMatrix();Y.so.o.visible=true;return true};
 return y}
const abs3=(a,b)=>hypot(a.x-b[0],a.y-b[1],a.z-b[2]);
