// Las manos del capitán en la vara del timón, vistas desde sus ojos. Los brazos son los del soldado (piel.js); aquí se cierran sobre la vara y van con ella.
//   const K=capitan(PI,M,N);  cada cuadro, después de M.mueve(dt):  K.mueve(dt,{esfuerzo})  ·  PI=await piel(M,lee)
import * as T from 'three';import {VARA} from './nave.js';
const V=T.Vector3,{sin,min,max,exp}=Math;
export function capitan(PI,M,N,ind){const AG=ind;const B=[false,true].map(izq=>{const a=PI.suelto(izq),s=izq?1:-1,g=AG[izq?'L':'R'],p=new V(g[0],g[1],g[2]).applyMatrix4(a.m),d=new V(g[3],g[4],g[5]).transformDirection(a.m);a.dedos([1.10,1.16,1.2,1.24,.95]);M.e.add(a.o);
  // de la base de la mano (palo, muñeca) a la de la vara
  const w=new V().sub(p),e0=w.addScaledVector(d,-w.dot(d)).normalize().clone(),R0=new T.Matrix4().makeBasis(d,e0,new V().crossVectors(d,e0)).transpose();return{a,s,p,R0,q:new T.Quaternion(),x:s*.15-.014}});
 const D=new V(),F=new V(),X=new V(),m=new T.Matrix4(),q=new T.Quaternion(),qn=new T.Quaternion(),o=new V();let t=0,va=0,xa=N.x||0,ref=0;
 return{brazos:B,mueve(dt,{esfuerzo=0}={}){t+=dt;const v=dt>0?((N.x||0)-xa)/dt:0;xa=N.x||0;va+=(max(-1.2,min(1.2,v))-va)*(1-exp(-dt*5));ref+=(max(esfuerzo,min(1,Math.abs(va)*1.2))-ref)*(1-exp(-dt*6));qn.setFromRotationMatrix(M.nave.matrixWorld);
  for(const b of B){const l=b.s;D.set(-l,0,0);// hacia el pulgar: las dos manos se miran. Los antebrazos vienen de abajo y de los lados; al empujar, el cuerpo se carga hacia donde va
   F.set(l*.42-va*.42+.02*sin(t*.9+l),-.50-.10*ref+.03*sin(t*.7+l*2),-1).normalize();F.addScaledVector(D,-F.dot(D)*.45).normalize();const f0=F.clone().addScaledVector(D,-F.dot(D)).normalize();X.crossVectors(D,f0);m.makeBasis(D,f0,X).multiply(b.R0);q.setFromRotationMatrix(m);
   // el codo se abre: la mano gira algo sobre la vara
   const tw=new T.Quaternion().setFromAxisAngle(new V(0,1,0),l*(-.20)-va*.22);q.premultiply(tw);b.a.o.quaternion.copy(qn).multiply(q);
   o.copy(b.p).applyQuaternion(q);b.a.o.position.set((N.x||0)+b.x-o.x,VARA[0]-o.y,N.vara.position.z-o.z).applyMatrix4(M.nave.matrixWorld)}},
  ve(si){for(const b of B)b.a.o.visible=si}}}

/** Los doce segundos desde los ojos del capitán, sin cortes: MAR-Y-CUADRO.md. Une la nave (nave.js), el mar que la mueve (cabeceo.js), las luces (flota.js) y las rocas (arrecife.js).
 *    const A=await escena({canvas,lee,ancho,alto,calidad});  A.ini();  cada cuadro: A.paso(dt);A.pinta()   ·   A.en(t) la deja en el segundo t  ·  A.mide(ancho,alto) */
export const DURA=12;
const ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},GR=Math.PI/180,OJ=[-.6,-16.6],PALADA=2.6;
export async function escena({canvas,lee,ancho,alto,calidad=1}){
 const[{crea},{barco},{nave,OJOS},{remeros},{piel},{cabeceo,cabeza},{flota},{arrecife,camino}]=await Promise.all(['motor','barco','nave','boga4','piel','cabeceo','flota','arrecife'].map(n=>import(`./${n}.js`)));
 const G=await remeros(lee),N=nave(G),M=await crea({canvas,lee,ancho,alto,sitio:barco({calidad,nave:N,casco:cabeceo({reguero:false})})}),PI_=await piel(M,lee),ag=JSON.parse(new TextDecoder().decode(await lee('remeros.json'))).agarre,K=capitan(PI_,M,N,ag),O=cabeza(M),F=flota(M),R=arrecife(M);
 F.tapan.push(R);PI_.un.moj.value=.45;M.suave=()=>false;
 // las manos llevan luces de verdad: las mismas que la madera, el farol dorado a la izquierda y la noche azul por encima
 let hemi=null;M.e.traverse(o=>{if(o.isHemisphereLight)hemi=o});hemi.color.set('#9aa6a2');hemi.groundColor.set('#8c7258');M.fanales[0].l.color.set('#ffb478');
 const rayo=(b,d,f,linea)=>{const a=b*GR;M.rayo({en:new V(OJ[0]-sin(a)*d,-2,OJ[1]+Math.cos(a)*d),f,linea})};
 let inc=[0,0],fr=0,pa=1;
 const A={t:0,M,N,F,R,K,O,
  /** qué pasa y cuándo */
  pasos:[[1.6,()=>rayo(-9.5,420,1,true)],[5.4,()=>rayo(5.2,420,1,true)],[5.6,()=>F.tapa('dcha1',.5)],[8,()=>rayo(17,420,1,false)],[9.8,()=>{F.apaga('dcha2',{hundido:true})}],[10.42,()=>R.quita()],[10.7,()=>rayo(150,420,.95,false)]],
  ini(){R.suelta();R.trae();F.reinicia();N.aparte();N.cana(OJ[0]);M.reloj(0);M.peso.rocio.limpia();M.peso.yaCorre(.8,1);O.suelta();inc=[-M.peso.proa*.6,M.peso.lado*.6];fr=0;pa=1;A.t=A.k=0;A.paso(0)},
  paso(dt){const t=A.t=A.t+dt,an=ss(6.1,7.9,t);
   // anda 40 cm a la derecha con la vara, y mira algo más allá. El paso pesa: baja un poco al apoyar cada pie
   const x=OJ[0]-.40*an;N.cana(x);N.rema(t/PALADA);
   // el remero más cercano de la derecha vuelve la cabeza, y su remo se queda quieto
   const vu=ss(11.0,11.7,t);pa=1-ss(10.9,11.3,t);fr=t<10.9?t/PALADA:fr+dt/PALADA*pa;N.aparte(t<10.9?0:-1,fr,vu*A.vuelve);
   M.mueve(dt);while(A.k<A.pasos.length&&t>=A.pasos[A.k][0])A.pasos[A.k++][1]();
   const[d,z]=camino(t);R.pon(OJ[0]-d,OJ[1]+z);if(t>9.8&&!R.oculta)R.hunde(min(1,(t-9.8)/.6));if(t>9.3&&t<9.9)F.arrastra('dcha2',(t-9.3)/.5);
   // los hombres se echan contra la cuesta, 0,3 s tarde
   const k=dt>0?1-exp(-dt/.3):0;inc[0]+=(M.F.px*.6-inc[0])*k;inc[1]+=(M.F.rz*.6-inc[1])*k;N.inclina(inc[0],inc[1]);hemi.intensity=1.25+1.1*M.W.fl.value;M.fanales[0].l.intensity*=1.7;K.mueve(dt,{esfuerzo:.25+.5*ss(4.6,5.5,t)*(1-ss(5.8,7,t))});
   // respira: medio centímetro, cada tres segundos y medio
   O.x=x+.004*sin(t*.9);O.y=OJOS[1]+.006*sin(t*1.8)-.018*sin(an*Math.PI*2)**2;O.z=OJ[1]-N.re;O.yaw=A.yaw*GR+3.4*GR*an;O.pit=(M.cam.aspect>1?A.pitO:A.pit)*GR+.003*sin(t*1.8+.6);
   R.mueve(dt);O.pon(M.cam,dt);F.mueve(dt)},
  yaw:3.6,pit:-12,/* en pantalla tumbada mira algo más abajo: si no, las manos se salen */pitO:-15.8,vuelve:-.9,
  pinta(){M.dibuja();return{lla:M.r.info.render.calls,tri:M.r.info.render.triangles}},
  en(t){if(t<A.t-1e-6||!A.va){A.ini();A.va=1}while(A.t<t-1e-6)A.paso(min(1/30,t-A.t));return A.pinta()},
  mide(w,h){M.mide(w,h);const C=M.cam;C.fov=h>w?70:56;C.near=.08;C.updateProjectionMatrix()}};
 A.mide(ancho,alto);return A}
