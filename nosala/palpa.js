// Qué hay debajo del dedo, y qué contesta: la cabeza va hacia ello un segundo y suena lo que es, muy bajo. Lo que hace el cuerpo (ir, poner la mano) está en toca.js.
//   const ta=tacto({M,s,so}) · ta.palpa(px,py,lejos) → lo que hay cerca de él: {que,x,y,z} o null · ta.nota(p) lo mira y suena · ta.apoyo(p) → dónde se pone para tocarlo con la mano, o null si no hay dónde
// De qué es cada cosa lo dice su malla (userData.toca: piedra, madera, arbol), puesta donde se hace; el suelo, pasos.js; y el agua, el sitio.
import {Raycaster,Vector3} from 'three';import {alt as altI} from './terreno.js';import {suelo} from './pasos.js';import {apoyo} from './toca.js';
const {hypot,max}=Math;
/** a qué suena cada cosa: los mismos sonidos de siempre (el paso sobre la roca, el palo que se posa), a media voz. [nombre, volumen, tono] */
const SUENA={piedra:['p_roca',.24,.94],madera:['madera',.26,.92],arbol:['madera',.24,.70],agua:['p_agua',.26,1.05]};
export function tacto({M,s,so=null,vol=1,alt=altI}){const R=new Raycaster(),v=new Vector3(),d=new Vector3();R.layers.enableAll();let l=[],n=-1,uS=-9;const reloj=()=>M.W?.t?.value??0,/** cuánta agua hay ahí: la del mar o la de la poza */honda=(x,z)=>M.CALA?.honda?.(x,z)||0,niv=(x,z)=>{const h=honda(x,z);return h>0?alt(x,z)+h:-99},cala=M.lugar==='cala';
 const mallas=()=>{if(M.e.children.length!==n){n=M.e.children.length;l=[];M.e.traverse(o=>{if(o.isMesh&&o.userData.toca)l.push(o)})}return l.filter(o=>o.visible&&o.geometry.attributes.position?.count)};
 /** de a hacia (dx,dy,dz), lo primero que se toca antes de k metros */const da=(x,y,z,dx,dy,dz,k)=>{R.set(v.set(x,y,z),d.set(dx,dy,dz).normalize());R.near=0;R.far=k;const q=R.intersectObjects(mallas(),false)[0];return q?{que:q.object.userData.toca,x:q.point.x,y:q.point.y,z:q.point.z,d:q.distance}:null};
 const T_={da,honda,niv,palpa(px,py,lejos=7){const C=M.cam;C.updateMatrixWorld();const o=C.position,u=new Vector3(px,py,.5).unproject(C).sub(o).normalize(),L=hypot(o.x-s.x,o.z-s.z)+lejos+2;let b=da(o.x,o.y,o.z,u.x,u.y,u.z,L),k0=b?b.d:L,ag=false,k=.4;/* un poste es más fino que un dedo: se prueba también a los lados */if(!b&&(px||py))for(const e of[-.055,.055]){const w=new Vector3(px+e,py,.5).unproject(C).sub(o).normalize(),q=da(o.x,o.y,o.z,w.x,w.y,w.z,L);if(q&&(!b||q.d<b.d))b=q}const fino=b&&k0===L?b:null;
   // el suelo y el agua: se camina por el rayo hasta que se mete debajo
   for(let a=k;k<k0;a=k,k+=.12+k*.02){const x=o.x+u.x*k,y=o.y+u.y*k,z=o.z+u.z*k,h=alt(x,z),w=niv(x,z);if(y<max(h,w)){let i=a,j=k;for(let n=0;n<7;n++){const m=(i+j)/2,X=o.x+u.x*m,Z=o.z+u.z*m;o.y+u.y*m<max(alt(X,Z),niv(X,Z))?j=m:i=m}const X=o.x+u.x*j,Z=o.z+u.z*j,H=alt(X,Z),W=niv(X,Z);ag=W>H+.04;const q=ag?'agua':suelo(cala,X,Z,{t:M.U?.t?.value??0})[0];b={que:q==='roca'?'piedra':q,x:X,y:max(H,W),z:Z,suelo:1};break}}
   if(fino&&hypot(fino.x-s.x,fino.z-s.z)<lejos)return fino;return b&&hypot(b.x-s.x,b.z-s.z)<lejos?b:null},
  /** la cabeza va hacia ello un segundo, y suena. mudo: solo mirar */nota(p,mudo=false){s.ojo={x:p.x,y:p.y,z:p.z,t:1.1};if(!mudo)T_.suena(p)},
  suena(p){const t=reloj();if(!so||t-uS<.5)return;const[k,w,to]=SUENA[p.que]||['p_'+p.que,.20,1];uS=t;so.pon(k,{x:p.x,y:p.y+.05,z:p.z,vol:w*vol,tono:to*(.96+.08*Math.random())})},
  apoyo:p=>apoyo(p,{s,alt,da,no:(x,z)=>M.ob.ocupa(x,z)||M.ob.fuera?.(x,z)||honda(x,z)>.35})};
 return T_}
