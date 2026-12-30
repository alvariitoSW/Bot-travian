// Jugadores de mentira para la noche del Ciego. A mano: node test/util/nosala-bots.mjs 300
import {MARCHA} from '../../nosala/andar.js';import fs from 'fs';import * as I from '../../nosala/isla.js';import {ciego,ang,AGUANTE} from '../../nosala/ciego.js';
const {CIR}=JSON.parse(fs.readFileSync(new URL('nosala-loma.json',import.meta.url)));const {hypot,atan2,sin,cos,PI,abs}=Math;
// tablas para ir deprisa
const T=(f,r=.5,x0=-60,z0=-115,w=280,h=370)=>{const a=new Float32Array(w*h).fill(NaN);return(x,z)=>{const i=Math.round((x-x0)/r),j=Math.round((z-z0)/r);if(i<0||j<0||i>=w||j>=h)return f(x,z);const k=j*w+i;return isNaN(a[k])?a[k]=f(x,z):a[k]}};
export const mundo={alt:T(I.crudo),borde:T(I.borde),camino:T(I.camino),mata:T(I.mata),VIE:I.VIE,ARB:I.ARB,CUR:I.CUR,CIR,piedras:[...I.HITOS.map(([x,z])=>[x,z,.8]),...CIR.filter(c=>c[2]<1.2).map(c=>[...c])]};
const HOG=[6.8,9.4];// las marchas, las del juego (andar.js). Sin aliento y empeñado en correr, el cuerpo trota y no vuelve a correr hasta dos segundos después
const V={agach:.8,anda:MARCHA.anda,trota:MARCHA.trota,corre:MARCHA.corre,esprinta:MARCHA.esprinta},PASO={agach:.62,anda:.5,trota:.36,corre:.31,esprinta:.3};
export function juega(bot,semilla,op={}){const N=ciego({mundo,semilla,hoguera:op.sinfuego?null:HOG,...op.n}),J=N.j,e={x:4,z:14,g:PI,v:0,agach:false},dt=1/30,m={};let tp=0,aho=0;const reg=op.reg?[]:null;
 for(let i=0;i<30*(op.max||720)&&!(N.fin&&N.t>N.tfin+.5);i++){const o=bot(N,m,e)||{};let v=0;if(J.caido<=0&&o.a!==undefined&&o.a!==null){let mo=o.modo||'anda';if(mo==='esprinta'&&!N.puede.esprintar())mo='corre';if(mo==='corre'){aho=N.puede.correr()?aho-dt:2;if(aho>0)mo='trota'}else aho=0;v=V[mo];e.agach=mo==='agach';let a=o.a;for(const r of[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7]){const X=e.x+sin(a+r)*.6,Z=e.z+cos(a+r)*.6;if(CIR.some(([x,z,R])=>(X-x)**2+(Z-z)**2<(R+.3)**2)||mundo.borde(X,Z)<4.8)continue;a+=r;break}e.g=a;e.x+=sin(a)*v*dt;e.z+=cos(a)*v*dt;tp-=dt;if(tp<=0){tp=PASO[mo];N.pisa(e.x,e.z,v,e.agach)}}else e.agach=!!o.agach;e.v=v;
  if(J.empuja&&J.empuja.t>0){const E=J.empuja,X=e.x+sin(E.a)*E.v*dt,Z=e.z+cos(E.a)*E.v*dt;E.t-=dt;if(mundo.borde(X,Z)>4.8){e.x=X;e.z=Z}}
  if(o.haz)o.haz();N.paso(dt,e);if(reg&&i%15===0)reg.push([+N.t.toFixed(1),+e.x.toFixed(1),+e.z.toFixed(1),+N.c.x.toFixed(1),+N.c.z.toFixed(1),N.c.hum,N.c.acto,+N.c.alarma.toFixed(2),J.vida,o.modo||'-'])}
 return{N,reg}}
// ---- caminos: por el sendero hasta el árbol y vuelta ----
const CUR=I.CUR.filter(p=>p[1]<62);const ruta=(e,m,ida)=>{if(m.i===undefined||m.ida!==ida){m.ida=ida;let b=0,q=1e9;CUR.forEach((p,i)=>{const d=hypot(p[0]-e.x,p[1]-e.z);if(d<q){q=d;b=i}});m.i=b}const s=ida?1:-1;while(CUR[m.i+s]&&hypot(CUR[m.i][0]-e.x,CUR[m.i][1]-e.z)<1.5)m.i+=s;return atan2(CUR[m.i][0]-e.x,CUR[m.i][1]-e.z)};
const meta=(N,m,e)=>{const J=N.j;if(!J.arco){const d=hypot(N.arco.x-e.x,N.arco.z-e.z);if(d<14)return atan2(N.arco.x-e.x,N.arco.z-e.z);return ruta(e,m,true)}return ruta(e,m,false)};
const coge=N=>()=>{if(N.arco.hay&&N.aMano()==='arco')N.coge()};
const dC=(N,e)=>hypot(N.c.x-e.x,N.c.z-e.z);
export const BOTS={
 'corre a lo loco':(N,m,e)=>({a:meta(N,m,e),modo:'corre',haz:coge(N)}),
 'esprinta a lo loco':(N,m,e)=>({a:meta(N,m,e),modo:'esprinta',haz:coge(N)}),
 'anda sin mirar':(N,m,e)=>({a:meta(N,m,e),modo:'anda',haz:coge(N)}),
 'siempre agachado':(N,m,e)=>({a:meta(N,m,e),modo:'agach',haz:coge(N)}),
 // agachado cerca, y quieto cuando escucha
 'escondite inglés':(N,m,e)=>{const d=dC(N,e),C=N.c;if(N.j.jadea&&d>9)return{};if((C.acto==='oye'||C.acto==='pregunta')&&d<34)return{agach:true};if(C.hum==='furia'&&d<12)return{a:atan2(e.x-C.x,e.z-C.z),modo:'corre'};if((C.hum==='busca'||C.hum==='duda')&&d<11){const a=atan2(e.x-C.x,e.z-C.z);return{a:a+(m.l??=1)*.6,modo:'agach'}}return{a:meta(N,m,e),modo:d<30?'agach':'anda',haz:coge(N)}},
 // anda con la racha encima; sin racha, agachado o quieto
 'con el viento':(N,m,e)=>{const d=dC(N,e),C=N.c,r=N.frente(e.x,e.z);if(C.hum==='furia'&&d<12)return{a:atan2(e.x-C.x,e.z-C.z),modo:'corre'};if((C.hum==='busca'||C.hum==='duda')&&d<12&&r<.5){if(d<6)return{a:atan2(e.x-C.x,e.z-C.z)+.6,modo:'agach'};return{agach:true}}if((C.acto==='oye'||C.acto==='pregunta')&&d<34&&r<.6)return{agach:true};const h=N.arco.hay&&hypot(N.arco.x-e.x,N.arco.z-e.z)<1.4;if(h&&r<.5&&d>5)return{agach:true};return{a:meta(N,m,e),modo:d>34||r>.6&&d>8?'anda':'agach',haz:coge(N)}},
 // tira una piedra al otro lado para llamarlo, y pasa
 'con piedras':(N,m,e)=>{const d=dC(N,e),C=N.c;const b=BOTS['con el viento'](N,m,e);if(N.j.piedras&&d<24&&d>9&&C.hum!=='furia'&&N.t-(m.tt||-99)>14&&N.arco.hay){m.tt=N.t;const a=atan2(C.x-e.x,C.z-e.z)+(m.l=-(m.l||1))*.75,D=d+9,vy=8,T_=1.75;return{...b,haz:()=>N.tira(e.x,mundo.alt(e.x,e.z)+1.6,e.z,sin(a)*D/T_,vy,cos(a)*D/T_)}}return b},
 // lo enfurece a flechazos y lo lleva al borde
 'a flechas':(N,m,e)=>{const d=dC(N,e),C=N.c,J=N.j;if(!J.arco)return BOTS['con el viento'](N,m,e);if(d<14&&C.hum==='furia'||d<9)return{a:atan2(e.x-C.x,e.z-C.z)+.35,modo:'corre'};if(J.flechas&&d<26){m.ap=(m.ap||0)+1/30;if(m.ap>1.6){m.ap=0;const k=N.cabeza(),y=mundo.alt(e.x,e.z)+1.55,D=hypot(k.x-e.x,k.z-e.z),v=34,T_=D/v,er=(op=>.018)(),r1=(Math.sin(N.t*91.7)*.5)*er*2.4,r2=(Math.cos(N.t*57.3)*.5)*er*2.4,a=atan2(k.x-e.x,k.z-e.z)+r1;return{haz:()=>N.dispara(e.x,y,e.z,sin(a)*v,(k.y-y)/T_+4.9*T_+r2*v,cos(a)*v)}}return{}}if(J.flechas)return{a:atan2(C.x-e.x,C.z-e.z),modo:'agach'};return BOTS['con el viento'](N,m,e)},
 // sabe cazar: espera a que baje el brazo, recoge las flechas que él se arranca y no lo persigue si se le echa encima
 'cazador':(N,m,e)=>{const d=dC(N,e),C=N.c,J=N.j;if(!J.arco)return BOTS['con el viento'](N,m,e);if(d<11&&C.hum==='furia'&&!/herido|ruge/.test(C.acto||'')||d<7&&C.hum!=='acecha')return{a:atan2(e.x-C.x,e.z-C.z)+.35,modo:'corre'};if(J.flechas&&d<24){if(C.duro>.25)return{};m.ap=(m.ap||0)+1/30;if(m.ap>1.3){m.ap=0;const k=N.cabeza(),y=mundo.alt(e.x,e.z)+1.55,v=40,T_=hypot(k.x-e.x,k.z-e.z)/v,q=C.v*T_,X=k.x+sin(C.g)*q,Z=k.z+cos(C.g)*q,a=atan2(X-e.x,Z-e.z)+Math.sin(N.t*91.7)*.017,r2=Math.cos(N.t*57.3)*.017;return{haz:()=>N.dispara(e.x,y,e.z,sin(a)*v,(k.y-y)/T_+4.9*T_+r2*v,cos(a)*v)}}return{}}
  const f=N.puestas.filter(p=>p.hay&&mundo.borde(p.x,p.z)>6).sort((p,q)=>hypot(p.x-e.x,p.z-e.z)-hypot(q.x-e.x,q.z-e.z))[0];if(J.flechas<3&&f&&hypot(f.x-C.x,f.z-C.z)>6)return{a:atan2(f.x-e.x,f.z-e.z),modo:'agach',haz:()=>{if(N.aMano()==='flecha')N.coge()}};if(J.flechas)return{a:atan2(C.x-e.x,C.z-e.z),modo:d>30?'anda':'agach'};return BOTS['con el viento'](N,m,e)},
 // enciende la antorcha y va derecho; con ella, sin esconderse
 'con antorcha':(N,m,e)=>{const J=N.j,d=dC(N,e);if(!m.p){if(J.tea>0)m.p=1;else return{a:atan2(HOG[0]-e.x,HOG[1]-e.z),modo:'anda',haz:()=>{if(N.aMano()==='fuego')N.coge()}}}return{a:meta(N,m,e),modo:J.arco&&N.c.hum==='furia'?'corre':'anda',haz:coge(N)}},
 // lo mismo, pero solo con cabeza: anda con el viento y la antorcha por si acaso
 'antorcha y viento':(N,m,e)=>{const J=N.j;if(!m.p){if(J.tea>0)m.p=1;else return{a:atan2(HOG[0]-e.x,HOG[1]-e.z),modo:'anda',haz:()=>{if(N.aMano()==='fuego')N.coge()}}}return BOTS['con el viento'](N,m,e)},
 // empuja al cíclope hacia el borde con el fuego
 'lo echa por el borde':(N,m,e)=>{const J=N.j,C=N.c;if(!m.p){if(J.tea>0)m.p=1;else return{a:atan2(HOG[0]-e.x,HOG[1]-e.z),modo:'anda',haz:()=>{if(N.aMano()==='fuego')N.coge()}}}if(!(J.tea>0))return BOTS['con el viento'](N,m,e);const X=C.x-(C.x<20?-1:1)*0,a=atan2(C.x-e.x,C.z-e.z);return{a,modo:dC(N,e)>8?'anda':'anda'}}
};
if(process.argv[1]?.endsWith('nosala-bots.mjs')){const n=+process.argv[2]||300;for(const[k,b]of Object.entries(BOTS)){const F={},C={};let t=0,h=0;for(let s=1;s<=n;s++){const{N}=juega(b,s*7919);const f=N.fin||'tiempo';F[f]=(F[f]||0)+1;t+=N.t;h+=N.cuentas.heridas;for(const q in N.cuentas)C[q]=(C[q]||0)+N.cuentas[q]/n}
 console.log(k.padEnd(18),'sale vivo',((n-(F.muere||0)-(F.tiempo||0))/n*100).toFixed(0)+'%','· media',(t/n).toFixed(0)+'s','· heridas',(h/n).toFixed(1),JSON.stringify(F),'dudas',C.dudas.toFixed(1),'furias',C.furias.toFixed(1),'golpes',C.golpes.toFixed(1),'rocas',C.rocas.toFixed(1),'dianas',C.dianas.toFixed(1),'quemas',(C.fuego||0).toFixed(1))}}
