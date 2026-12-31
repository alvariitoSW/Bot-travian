// Las manos del capitán en la vara del timón, vistas desde sus ojos. Los brazos son los del soldado (piel.js); aquí se cierran sobre la vara y van con ella.
//   const K=capitan(PI,M,N);  cada cuadro, después de M.mueve(dt):  K.mueve(dt,{esfuerzo})  ·  PI=await piel(M,lee)
import * as T from 'three';import {VARA} from './nave.js';
const V=T.Vector3,{sin,min,max,exp}=Math;
export function capitan(PI,M,N,ind){const AG=ind;const B=[false,true].map(izq=>{const a=PI.suelto(izq),s=izq?1:-1,g=AG[izq?'L':'R'],p=new V(g[0],g[1],g[2]).applyMatrix4(a.m),d=new V(g[3],g[4],g[5]).transformDirection(a.m);a.dedos([1.10,1.16,1.2,1.24,.95]);M.e.add(a.o);
  // de la base de la mano (palo, muñeca) a la de la vara
  const w=new V().sub(p),e0=w.addScaledVector(d,-w.dot(d)).normalize().clone(),R0=new T.Matrix4().makeBasis(d,e0,new V().crossVectors(d,e0)).transpose();return{a,s,p,R0,q:new T.Quaternion(),x:s*.17}});
 const D=new V(),F=new V(),X=new V(),m=new T.Matrix4(),q=new T.Quaternion(),qn=new T.Quaternion(),o=new V();let t=0,va=0,xa=N.x||0,ref=0;
 return{brazos:B,mueve(dt,{esfuerzo=0}={}){t+=dt;const v=dt>0?((N.x||0)-xa)/dt:0;xa=N.x||0;va+=(max(-1.2,min(1.2,v))-va)*(1-exp(-dt*5));ref+=(max(esfuerzo,min(1,Math.abs(va)*1.2))-ref)*(1-exp(-dt*6));qn.setFromRotationMatrix(M.nave.matrixWorld);
  for(const b of B){const l=b.s;D.set(-l,0,0);// hacia el pulgar: las dos manos se miran. Los antebrazos vienen de abajo y de los lados; al empujar, el cuerpo se carga hacia donde va
   F.set(l*.42-va*.42+.02*sin(t*.9+l),-.50-.10*ref+.03*sin(t*.7+l*2),-1).normalize();F.addScaledVector(D,-F.dot(D)*.45).normalize();const f0=F.clone().addScaledVector(D,-F.dot(D)).normalize();X.crossVectors(D,f0);m.makeBasis(D,f0,X).multiply(b.R0);q.setFromRotationMatrix(m);
   // el codo se abre: la mano gira algo sobre la vara
   const tw=new T.Quaternion().setFromAxisAngle(new V(0,1,0),l*(-.20)-va*.22);q.premultiply(tw);b.a.o.quaternion.copy(qn).multiply(q);
   o.copy(b.p).applyQuaternion(q);b.a.o.position.set((N.x||0)+b.x-o.x,VARA[0]-o.y,N.vara.position.z-o.z).applyMatrix4(M.nave.matrixWorld)}},
  ve(si){for(const b of B)b.a.o.visible=si}}}
