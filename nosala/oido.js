// Pone sonido a la noche: traduce los sucesos de partida.js a ruidos, y lleva el viento, el mar, los fuegos, los grillos y el latido.
import {rumor} from './pasto.js';import {ruidos} from './ruidos.js';import {sumaMar} from './ruidos-mar.js';import {alRaso} from './cielo-reglas.js';import {MARCHA} from './andar.js';import {pasos,resuello} from './pasos.js';import {RUIDO} from './ciego.js';import {HABLAN} from './voces.js';import {alt,cl,ss,lp} from './terreno.js';const {hypot,min,max,random}=Math;
// sin voces, él no dice palabras: resuella, gruñe o ruge, y lo dicho se lee
const SIN={quien:['aliento',1.35,1.3],carnero:['aliento',1.15,1.1],tuno:['rugido',.78,.7],nadie_e:['dolor',.62,.8],nadie:null};
export function oido(so,M,P,Q=null){const SR=24000,lz=so.R??=so.suma(ruidos(SR),SR),mar=Q&&sumaMar(so),pie=pasos(so,M),re_=resuello(so),luego=[],rum=rumor(so,M.prado);let tS=3,tL=0,gr=0,susto=0,ac=null,ta=0,vi=0,her=0;
 const en=(n,o,k={})=>{if(!HABLAN&&n in SIN){const q=SIN[n];if(!q)return;n=q[0];k={tono:q[1],vol:q[2],...k}}return so.pon(n,o?{x:o.x,y:o.y??alt(o.x,o.z)+1,z:o.z,...k}:k)},cab=()=>P.N.cabeza(),de=(s,f)=>luego.push([s,f]);
 const A={
  pisada:q=>en('pisada',q,{vol:(q.v>3?1.25:q.v>1?.9:.6)*(q.calla?.22:1),tono:q.v>3?1.12:1}),para:()=>{en('aliento',cab(),{vol:.8});if(random()<.6)de(.5,()=>en('lengua',cab()))},
  pregunta:()=>de(.35,()=>en('quien',cab())),carnero:q=>de(.9,()=>en(q.n>1?'aliento':'carnero',cab())),harto:()=>en('tuno',cab()),
  nadie:q=>{en('nadie',null);if(q.n===1)de(1.25,()=>en('nadie_e',cab()))},ruge:()=>{const h=P.N.t<tuno?0:1;if(h)en('rugido',cab());susto=1},
  golpe:q=>{en('mazazo',q,{vol:q.n==='machaca'?1.2:.7,tono:q.n==='machaca'?1:1.2});susto=1},impacto:q=>{en('mazazo',q);en('piedra',q,{vol:.7,tono:.6});susto=1},roca:()=>en('aliento',cab(),{tono:.9}),lanza:()=>{en('dolor',cab(),{tono:.8,vol:.8});en('zumba',cab(),{tono:.8})},
  herida:q=>{en('herida',null);de(.45,()=>en('cae',q))},diana:q=>{en('carne',q,{vol:q.fuerte?1.35:.8,tono:q.fuerte?.9:1.15});if(q.fuerte)en('dolor',cab(),{tono:1.1})},arranca:q=>{en('carne',q,{vol:.6,tono:1.4});en('dolor',cab(),{vol:.7,tono:.9})},cae_flecha:q=>en('madera',q,{vol:.5,tono:1.3}),huye_herido:()=>{en('dolor',cab(),{tono:.78});susto=1},acecha:()=>de(.8,()=>en('aliento',cab(),{vol:.45,tono:.85})),salta:()=>{en('rugido',cab(),{tono:1.3,vol:.9});susto=1},rebota:q=>{en('madera',q);en('aliento',cab())},toca:()=>{en('rasca',null,{vol:3});en('dolor',cab(),{vol:.5,tono:.85})},
  silba:()=>en('silbo',null),tira:()=>en('zumba',null,{vol:.14,tono:1.9}),piedra:q=>en('piedra',q,{vol:.8}),clava:q=>en('clava',q),cuerda:()=>en('cuerda',null),jadeo:()=>en('jadeo',null,{vol:.34,tono:1.12}),suelta_aire:()=>en('jadeo',null,{vol:.55,tono:1.05}),
  coge:q=>{if(q.q==='arco')en('conchas',null);else if(q.q==='fuego'||q.q==='tea')en('tizon',null);else en('coge',null)},prende:()=>en('llamarada',null),apaga:q=>en('apaga',q),clava_tea:q=>{en('suelta',q,{vol:.6})},
  quema:q=>{en('llamarada',q,{vol:.8});en('dolor',cab(),{tono:1.12});susto=1},harto_fuego:()=>en('rugido',cab(),{tono:1.15,vol:.7}),saca:()=>en('madera',null),guarda:()=>en('madera',null,{tono:.85}),sienta:()=>de(.9,()=>en('suelta',null,{vol:.4})),
  fin:q=>{if(q.f==='mata'){en('rugido',cab(),{tono:.82});de(2.7,()=>en('mazazo',P.N.c,{vol:1.3,tono:.85}))}else if(q.f==='despena'){en('rugido',cab(),{tono:1.1});de(3.3,()=>{en('mazazo',{x:P.N.c.x,y:0,z:P.N.c.z},{tono:.7});en('agua',{x:P.N.c.x,y:0,z:P.N.c.z},{vol:4,tono:.5})})}else if(q.f==='muere')en('muere',null)}};
 P.ola=()=>so.ola?.()||0;let tuno=-9;
 return{
  /** el trueno: llega de donde cayó el rayo, y cuanto más lejos, más bajo y más sordo */
  trueno(q){const p=M.cam.position,u=cl((q.d-420)/540),l=hypot(q.x-p.x,q.z-p.z)||1;so.pon('trueno',{x:p.x+(q.x-p.x)/l*60,y:p.y+30,z:p.z+(q.z-p.z)/l*60,vol:lp(1.25,.8,u),tono:lp(1.1,.86,u)})},
  tira(){if(mar){mar.lluvia(0,.4);mar.temporal(0,.4)}lz.grillos?.(0,.3)},
  huella(x,z,v,agach,izq,tumba){{const N=P.N,C=N?.c,d=C&&C.hp>0?hypot(C.x-x,C.z-z):99,ra=tumba?RUIDO.tumba:agach?RUIDO.agach:v>MARCHA.esprinto?RUIDO.esprinta:v>MARCHA.corro?RUIDO.corre:RUIDO.anda;/* suben según lo cerca que está de oírlos: así se aprende qué suena y qué no */return pie(x,z,{v,agach,tumba,izq,mojado:Q?.mojado||0,oye:ss(2.6,.9,d/(ra*(1-.8*(N?.tapa?.(x,z)||0))))*(N?.fin?0:1)})}},
  paso(ev,dt,cam){const N=P.N,C=N.c,J=N.j;if(!J.jadea&&!N.fin)re_(dt,P.s);const f=ev.some(q=>q.t==='harto');if(f)tuno=N.t+1;for(const q of ev)A[q.t]?.(q);for(let i=luego.length;i--;)if((luego[i][0]-=dt)<=0)luego.splice(i,1)[0][1]();
   // el brazo corta el aire antes de llegar: es el aviso
   if(C.acto!==ac){ac=C.acto;ta=ac==='manotazo'?.62:ac==='machaca'?.85:0}if(ta&&C.at>ta){ta=0;en('zumba',{x:C.x+Math.sin(C.g)*2,y:alt(C.x,C.z)+2,z:C.z+Math.cos(C.g)*2},{tono:C.acto==='machaca'?.75:1})}
   // tensar el arco cruje
   if(P.apunta&&P.mano==='arco'&&!P.oT)en('tensa',null);P.oT=P.apunta&&P.mano==='arco';
   const p=M.cam.position,d=hypot(C.x-J.x,C.z-J.z),fr=N.frente(p.x,p.z),b=M.borde(p.x,p.z);so.oyente(p.x,p.y,p.z,cam.yaw);let F=null,fd=1e9;for(const q of N.fuegos()){const e=hypot(q.x-p.x,q.z-p.z)-(q.tipo==='hoguera'?2:0);if(e<fd){fd=e;F=q}}
   so.ambiente({fuego:F?(F.tipo==='hoguera'?.72:.34):0,...(F?{fx:F.x,fy:alt(F.x,F.z)+(F.tipo==='mano'?1.5:.4),fz:F.z}:{}),dia:0,alba:0,nube:0,mar:lp(.46,.10,ss(4,45,b)),viento:Q?.38+.5*max(fr,Q.tapa()):.10+.85*fr,tension:N.fin?0:cl(N.tension*1.05-.12)});
   rum(dt,J.x,J.z,max(N.frente(J.x,J.z),.8*M.racha(J.x,J.z)));
   // los grillos callan cuando anda cerca o ha pasado algo gordo
   susto=max(0,susto-dt*.16);const g=C.hp<=0?1:cl(ss(15,27,d)*(1-1.6*susto)*(1-.6*fr)*(C.hum==='furia'?.2:C.hum==='acecha'?.6*ss(24,34,d):1));if(Q){const r=alRaso(hypot(p.x-M.arb.pies[0][0],p.z-M.arb.pies[0][1]));mar.lluvia(Q.agua*lp(.55,1,r),.5);mar.temporal(.22*Q.agua+.5*Q.tapa(),.6);/* la lluvia sisea en las ascuas */if(F&&Q.agua>.05&&(tS-=dt)<=0){tS=3+5*random();en('apaga',F,{vol:.10+.10*random(),tono:1.2+.3*random()})}}gr+=((Q?0:g)-gr)*(1-Math.exp(-dt*(g<gr?7:.55)));lz.grillos(gr);
   // el corazón
   // herido, late un rato y se calma solo: lo que no cambia deja de avisar. El peligro de cerca late siempre
   if(J.vida!==vi){her=0;vi=J.vida}else her+=dt;const k=N.fin?0:max(J.vida===1?.55*ss(40,12,her):0,C.hp>0&&C.hum!=='ronda'?ss(20,5,d):C.hp>0?.7*ss(11,4,d):0);if(k>.08&&(tL-=dt)<=0){tL=lp(1.05,.52,k);so.pon('latido',{vol:.5+1.6*k})}}}}
