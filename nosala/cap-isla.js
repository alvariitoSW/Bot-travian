// Capítulo escondido (?pruebas): la isla entera, en gris. Se anda de punta a punta, se sube a la peña y, al pisar lo alto, aparece la ciudad. No toca la partida.
import {pasea,hondo} from './pasea.js';import {Vector3,Matrix4,Quaternion} from 'three';import {ss} from './terreno.js';import {pasos} from './pasos.js';import {S,SITIOS,CIUDAD,enPena} from './isla-nosala.js';
const {hypot}=Math,SUENA={agua:'agua',mojada:'arena-mojada',arena:'arena',tierra:'tierra',piedras:'camino',hierba:'cesped',hierba_alta:'campo',roca:'roca'};
export async function isla_(X){const{M,so,lee,dedo}=X,D=M.IS,pie=pasos(so,M);
 // el mar, quieto a cero: basta para que no se ande por el fondo. Cada apoyo del pie pregunta qué hay debajo
 M.CALA={agua:()=>.05,pisa(x,z,g,izq){pie(x,z,{v:W.s.v,agach:W.s.agach,izq,h:hondo(M,x,z),suelo:SUENA[D.pisa(x,z)]})}};
 const W=await pasea({M,lee,so:null,dedo},{ini:[97,244,Math.PI]}),s=W.s;W.pon(97,244,Math.PI+.35);
 W.cam.tapa=(x,z)=>{for(const[a,b,R]of M.arb.pies)if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return D.ruina(x,z)>1.7};
 let t=0,cer=null,visto=new Set(),de=null,tr=0;
 // al pisar lo alto, la cámara se adelanta al borde y mira abajo: desde detrás del soldado, la propia roca taparía la ciudad
 let vis=null;const ce=new Vector3((CIUDAD.x0+CIUDAD.x1)/2,6,(CIUDAD.z0+CIUDAD.z1)/2),A=new Vector3(),B=new Vector3(),mm=new Matrix4(),qq=new Quaternion();
 const mira=(dt,m)=>{const v=vis,g=Math.atan2(ce.x-s.x,ce.z-s.z),DU=13;v.t+=dt;W.libre=true;s.encara=g;if(v.t>5&&v.t<DU-2&&(m.ox||m.oz))v.t=DU-2;A.set(s.x+Math.sin(g)*5.5-Math.cos(g)*2.2,s.y+5.2+v.t*.25,s.z+Math.cos(g)*5.5+Math.sin(g)*2.2);mm.lookAt(A,B.copy(ce),M.cam.up);qq.setFromRotationMatrix(mm);const k=ss(0,3,v.t)*ss(DU,DU-2,v.t);if(v.t>DU-2&&!v.v){v.v=1;W.cam.yaw=g;W.cam.pit=.3;W.cam.li=false;W.libre=false;W.cam.pon(0,s,0,1.42);v.p=M.cam.position.clone();v.q=M.cam.quaternion.clone();W.libre=true}M.cam.position.copy(v.p).lerp(A,k);M.cam.quaternion.copy(v.q).slerp(qq,k);if(v.t>=DU){vis=null;W.libre=false;s.encara=null}};
 return{s,cam:W.cam,get vis(){return vis},W,fin:null,foco:W.foco,estado:()=>({x:+s.x.toFixed(1),z:+s.z.toFixed(1),y:+s.y.toFixed(1),suelo:D.pisa(s.x,s.z),cer}),ico:()=>({dos:s.agach?'pie':'agach'}),
  /** lleva al soldado a un sitio, para probar */ve(k,g=0){W.pon(S[k].x,S[k].z,g)},
  paso(dt,m){t+=dt;if(vis)mira(dt,m);W.paso(dt,vis?{}:m,{manda:!vis});if(so)suena(so,M,W);if(t>.6&&t-dt<=.6)X.di(X.T('Pulgar izquierdo: andar, correr y, a fondo, esprintar. Derecho: mirar.','W A S D andar · Mayúsculas correr · Espacio esprintar · ratón mirar'),6000);
   let q=null;for(const o of SITIOS)if(hypot(o.x-s.x,o.z-s.z)<Math.max(5,o.r*.8)&&(!q||o.r<q.r))q=o;if(q&&q.k!==cer&&(q.k!=='ciudad'&&q.k!=='torre'&&q.k!=='muelle'||D.ciudad)){const seg=de?Math.round(t-tr):0;X.voz(q.n+(de&&de!==q.k&&seg<900?` · ${seg} s`:''),3200);de=q.k;tr=t}cer=q?.k??cer;if(q)tr=t;
   if(!D.ciudad&&enPena(s.x,s.z)){M.ciudad();vis={t:0,p:M.cam.position.clone(),q:M.cam.quaternion.clone()};X.vibra?.([30,60,30])}return[]},
  agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(!vis)W.gira(a,b)},rueda:W.rueda}}
const suena=(so,M,W)=>{const p=M.cam.position,e=M.cam.matrixWorld.elements,b=M.borde(p.x,p.z);so.oyente(p.x,p.y,p.z,Math.atan2(-e[8],-e[10]));so.ambiente({mz:1,fuego:0,dia:1,viento:.2+.6*W.vi,nube:0,tension:0,alba:0,mar:Math.max(.1,.62-b/90)})};
