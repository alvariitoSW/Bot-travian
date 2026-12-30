// Capítulo escondido (?pruebas): la isla entera. Se anda de punta a punta, se sube a la peña y, al pisar lo alto, aparece la ciudad. No toca la partida.
import {pasea,hondo} from './pasea.js';import {Vector3,Matrix4,Quaternion} from 'three';import {ss} from './terreno.js';import {pasos} from './pasos.js';import {S,SITIOS,BORDE,enPena} from './isla-mas.js';
const {hypot}=Math,SUENA={agua:'agua',mojada:'arena-mojada',arena:'arena',tierra:'tierra',piedras:'camino',hierba:'cesped',hierba_alta:'campo',roca:'roca'};
export async function isla_(X){const{M,so,lee,dedo}=X,D=M.IS,pie=pasos(so,M);
 // el mar, quieto a cero: basta para que no se ande por el fondo. Cada apoyo del pie pregunta qué hay debajo
 /* se choca con los muros que se ven */M.CALA={agua:()=>.05,pisa(x,z,g,izq){pie(x,z,{v:W.s.v,agach:W.s.agach,izq,h:hondo(M,x,z),suelo:SUENA[D.pisa(x,z)]})}};
 const W=await pasea({M,lee,so:null,dedo},{ini:[97,244,Math.PI]}),s=W.s;W.pon(97,244,Math.PI+.35);
 W.cam.tapa=(x,z)=>{for(const[a,b,R]of M.arb.pies)if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return D.ruina(x,z)>1.7||(M.macizo?.(x,z)??0)>1.6};
 let t=0,cer=null,visto=new Set(),de=null,tr=0;
 // al pisar lo alto, él anda solo hasta el borde y la cámara se queda detrás, quieta: la hierba llega hasta el mar; pasa la racha; se encienden las calles; suben los muros y, la última, la torre
 /* de pie, la pantalla es estrecha: él, casi en medio */let vis=null;const LA=M.cam.aspect<1?.55:1.35,ce=new Vector3(566,-9,112),gC=Math.atan2(ce.x-BORDE[0],ce.z-BORDE[1]),yB=M.alt(BORDE[0],BORDE[1]),A=new Vector3(BORDE[0]-Math.sin(gC)*3.7-Math.cos(gC)*LA,yB+2.75,BORDE[1]-Math.cos(gC)*3.7+Math.sin(gC)*LA),mm=new Matrix4(),qq=new Quaternion().setFromRotationMatrix(mm.lookAt(A,ce,M.cam.up)),DU=13.5,ANDA={ox:0,oz:0},campo=k=>{M.cam.fov=(M.cam.aspect<1?62:50)*(1-.22*k);M.cam.updateProjectionMatrix()};
 const mira=(dt,m)=>{const v=vis;W.libre=true;ANDA.ox=ANDA.oz=0;if(!v.lle){v.a+=dt;const x=BORDE[0]-s.x,z=BORDE[1]-s.z,l=hypot(x,z);if(l<.35||v.a>6){v.lle=1;s.encara=gC}else{W.cam.yaw=Math.atan2(x,z);ANDA.ox=x/l;ANDA.oz=z/l}}else{if(!v.t)M.ciudad();v.t+=dt;W.cam.yaw=gC}
  if(v.t>8.6&&v.t<DU-2&&(m.ox||m.oz))v.t=DU-2;const k=ss(0,3,v.a+v.t)*ss(DU,DU-2,v.t);if(v.t>DU-2&&!v.v){v.v=1;W.cam.yaw=gC;W.cam.pit=.3;W.cam.li=false;W.libre=false;W.cam.pon(0,s,0,1.42);v.p=M.cam.position.clone();v.q=M.cam.quaternion.clone();W.libre=true}M.cam.position.copy(v.p).lerp(A,k);M.cam.quaternion.copy(v.q).slerp(qq,k);campo(k);if(v.t>=DU){vis=null;W.libre=false;s.encara=null;campo(0)}};
 return{s,cam:W.cam,get vis(){return vis},W,fin:null,foco:W.foco,estado:()=>({x:+s.x.toFixed(1),z:+s.z.toFixed(1),y:+s.y.toFixed(1),suelo:D.pisa(s.x,s.z),cer}),ico:()=>({dos:s.agach?'pie':'agach'}),
  /** lleva al soldado a un sitio, para probar */ve(k,g=0){W.pon(S[k].x,S[k].z,g)},
  paso(dt,m){t+=dt;if(vis)mira(dt,m);W.paso(dt,vis?ANDA:m,{manda:!vis||!vis.lle});if(so)suena(so,M,W);if(t>.6&&t-dt<=.6)X.di(X.T('Pulgar izquierdo: andar, correr y, a fondo, esprintar. Derecho: mirar.','W A S D andar · Mayúsculas correr · Espacio esprintar · ratón mirar'),6000);
   let q=null;for(const o of SITIOS)if(hypot(o.x-s.x,o.z-s.z)<Math.max(5,o.r*.8)&&(!q||o.r<q.r))q=o;if(q&&q.k!==cer&&(q.k!=='ciudad'&&q.k!=='torre'&&q.k!=='muelle'||D.ciudad)){const seg=de?Math.round(t-tr):0;X.voz(q.n+(de&&de!==q.k&&seg<900?` · ${seg} s`:''),3200);de=q.k;tr=t}cer=q?.k??cer;if(q)tr=t;
   if(!vis&&!D.ciudad&&enPena(s.x,s.z)){vis={t:0,a:0,p:M.cam.position.clone(),q:M.cam.quaternion.clone()};X.vibra?.([30,60,30])}return[]},
  agacha(){s.agach=!s.agach},abajo(){s.agach=true},arriba(){s.agach=false},gira(a,b){if(!vis)W.gira(a,b)},rueda:W.rueda}}
const suena=(so,M,W)=>{const p=M.cam.position,e=M.cam.matrixWorld.elements,b=M.borde(p.x,p.z);so.oyente(p.x,p.y,p.z,Math.atan2(-e[8],-e[10]));so.ambiente({mz:1,fuego:0,dia:1,viento:.2+.6*W.vi,nube:0,tension:0,alba:0,mar:Math.max(.1,.62-b/90)})};
