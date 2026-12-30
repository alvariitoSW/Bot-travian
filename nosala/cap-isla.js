// Capítulo escondido (?pruebas): la isla entera, en gris y sin una sola carga. Se anda de punta a punta, pasa el día entero, se sube a la peña y, al pisar lo alto, una racha destapa la ciudad. No toca la partida.
// Para probar, en la dirección: &hora=18 (a qué hora empieza) · &ritmo=0.03 (horas por segundo; 0.0333 son días de doce minutos) · &gente=40 &casas=30 &fuegos=30 (la ciudad, ya habitada).
import {pasea,hondo} from './pasea.js';import {Vector3,Matrix4,Quaternion} from 'three';import {ss} from './terreno.js';import {pasos} from './pasos.js';import {CIUDAD,CASAS,POZOS,BORDE,PENA,enPena,pie as pieDe} from './isla-mas.js';
const {hypot,sin,cos,atan2,PI,max}=Math,SUENA={agua:'agua',mojada:'arena-mojada',arena:'arena',tierra:'tierra',piedras:'camino',hierba:'cesped',hierba_alta:'campo',roca:'roca'};
/** llena la ciudad: n personas, c casas levantadas, f fuegos. La gente de pie, en patios y calles; una de cada tres, andando por la avenida y las calles */
export const habita=(M,n=40,c=30,f=30)=>{const K=M.K,az=(s=>()=>(s=s*16807%2147483647)/2147483647)(4177),ob=M.ob,av=CIUDAD.avenida,cas=[...CASAS].map((q,i)=>({q,i,d:hypot((q.x0+q.x1)/2-566,(q.z0+q.z1)/2-av)})).sort((a,b)=>a.d-b.d);cas.forEach((o,k)=>M.casas.estado(o.i,k<c?1:0));
 const F=[],L=[],en=(x,z)=>[x*K,M.alt(x*K,z*K),z*K];for(let i=0;i<f;i++){const o=cas[i%cas.length].q,x=i<4?POZOS[i][0]+3:o.x0+13+az()*2,z=i<4?POZOS[i][1]+2.2:o.z0+11+az()*2;F.push([...en(x,z),i%5?.8:1.15])}
 const calle=[440+4*23-1.5,440+5*23-1.5,440+7*23-1.5];for(let i=0;i<n;i++){const p={fase:az(),g:az()*6.28,clip:az()<.5?'quieto':'vela'};if(i%3===1){const a=[[500+az()*20,av-1.6+az()*3],[690-az()*20,av-1.6+az()*3]],x=calle[i%3],r=i%2?a:[[x,av],[x,40+az()*40],[x,av],[x,200-az()*30]];Object.assign(p,{clip:'ronda',v:1.05,ruta:r.map(q=>[q[0]*K,q[1]*K]),x:r[0][0]*K,z:r[0][1]*K,s:az()*30})}else{const q=F[i%max(F.length,1)]||en(560,av),g=az()*6.28,d=1.3+az()*1.2;p.x=q[0]+cos(g)*d;p.z=q[2]+sin(g)*d;p.g=atan2(q[0]-p.x,q[2]-p.z)}L.push(p)}
 M.fuegos.pon([...F,...(M.fogatas||[])]);M.gente.pon(L)};
export async function isla_(X){const{M,so,lee,dedo}=X,D=M.IS,K=M.K,S=M.S,pie=pasos(so,M),q=new URLSearchParams(location.search),n_=(k,d)=>q.has(k)?+q.get(k):d;
 // el mar, quieto a cero: basta para que no se ande por el fondo. Cada apoyo del pie pregunta qué hay debajo
 M.CALA={agua:()=>.05,pisa(x,z,g,izq){pie(x,z,{v:W.s.v,agach:W.s.agach,izq,h:hondo(M,x,z),suelo:SUENA[D.pisa(x,z)]})}};
 const ini=[97*K,244*K];const W=await pasea({M,lee,so:null,dedo},{ini:[...ini,PI]}),s=W.s;W.pon(...ini,PI+.35);M.hora.pon(n_('hora',7.6));M.hora.ritmo=n_('ritmo',1/30);M.cambia=true;
 // dos fuegos encendidos desde el principio: el de la cala y el del corro, camino del árbol
 M.fogatas=[[101*K,247*K],[S.corro.x,S.corro.z]].map(([x,z])=>[x,M.alt(x,z),z,1.1]);M.fuegos.pon(M.fogatas);if(q.has('gente')||q.has('casas')||q.has('fuegos')){M.ciudad(true);habita(M,n_('gente',40),n_('casas',30),n_('fuegos',30))}
 W.cam.tapa=(x,z)=>{for(const[a,b,R]of M.arb.pies)if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return D.ruina(x,z)>1.7};
 let t=0,cer=null,de=null,tr=0,seco=0;
 // al pisar lo alto, la cámara se adelanta al borde y mira abajo: desde detrás del soldado, la propia roca taparía la ciudad
 let vis=null;const ce=new Vector3((CIUDAD.x0+CIUDAD.x1)/2*K-30,9,(CIUDAD.z0+CIUDAD.z1)/2*K),A=new Vector3(),B=new Vector3(),mm=new Matrix4(),qq=new Quaternion(),bo=[BORDE[0]*K,BORDE[1]*K];
 const mira=(dt,m)=>{const v=vis,g=atan2(ce.x-bo[0],ce.z-bo[1]),DU=15;v.t+=dt;W.libre=true;s.encara=g;if(v.t>6&&v.t<DU-2&&(m.ox||m.oz))v.t=DU-2;const u=2.5+v.t*.22;A.set(bo[0]+sin(g)*u,M.alt(...bo)+3.1+v.t*.16,bo[1]+cos(g)*u);mm.lookAt(A,B.copy(ce),M.cam.up);qq.setFromRotationMatrix(mm);const k=ss(0,2.6,v.t)*ss(DU,DU-2,v.t);if(v.t>DU-2&&!v.v){v.v=1;W.cam.yaw=g;W.cam.pit=.3;W.cam.li=false;W.libre=false;W.cam.pon(0,s,0,1.42);v.p=M.cam.position.clone();v.q=M.cam.quaternion.clone();W.libre=true}M.cam.position.copy(v.p).lerp(A,k);M.cam.quaternion.copy(v.q).slerp(qq,k);if(v.t>=DU){vis=null;W.libre=false;s.encara=null}};
 const devuelve=()=>{X.voz('El mar te devuelve a la cala.',3600);M.lleva(...ini).then(()=>W.pon(...ini,PI+.35))};
 return{s,cam:W.cam,get vis(){return vis},W,fin:null,foco:W.foco,habita:(...a)=>habita(M,...a),estado:()=>({x:+s.x.toFixed(1),z:+s.z.toFixed(1),y:+s.y.toFixed(1),suelo:D.pisa(s.x,s.z),cer}),ico:()=>({dos:s.agach?'pie':'agach'}),
  /** lleva al soldado a un sitio, para probar */async ve(k,g=0){const p=(Array.isArray(k)?k:pieDe(k)).map(v=>v*K);await M.lleva(...p);W.pon(...p,g)},
  paso(dt,m){t+=dt;if(vis)mira(dt,m);W.paso(dt,vis?{}:m,{manda:!vis});if(so)suena(so,M,W);if(t>.6&&t-dt<=.6)X.di(X.T('Pulgar izquierdo: andar, correr y, a fondo, esprintar. Derecho: mirar.','W A S D andar · Mayúsculas correr · Espacio esprintar · ratón mirar'),6000);
   // las repisas al pie de los acantilados: se llega cayendo y no se sale andando. Mientras no se nade, el mar devuelve
   if(D.repisa(s.x,s.z)){seco+=dt;if(seco>1.5){seco=-9;devuelve()}}else seco=Math.min(0,seco+dt);
   let q=null;for(const o of M.SITIOS)if(hypot(o.x-s.x,o.z-s.z)<max(5,o.r*.8)&&(!q||o.r<q.r))q=o;if(q&&q.k!==cer&&(q.k!=='ciudad'&&q.k!=='torre'&&q.k!=='muelle'||D.ciudad)){const seg=de?Math.round(t-tr):0;X.voz(q.n+(de&&de!==q.k&&seg<900?` · ${seg} s`:''),3200);de=q.k;tr=t}cer=q?.k??cer;if(q)tr=t;
   if(!D.ciudad&&enPena(s.x/K,s.z/K)){M.ciudad();vis={t:0,p:M.cam.position.clone(),q:M.cam.quaternion.clone()};X.vibra?.([30,60,30])}return[]},
  agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(!vis)W.gira(a,b)},rueda:W.rueda}}
const suena=(so,M,W)=>{const p=M.cam.position,e=M.cam.matrixWorld.elements,b=M.borde(p.x,p.z),n=M.hora.noche;so.oyente(p.x,p.y,p.z,atan2(-e[8],-e[10]));so.ambiente({mz:1,fuego:0,dia:1-n,viento:.2+.6*W.vi,nube:0,tension:0,alba:0,mar:max(.1,.62-b/90)})};
