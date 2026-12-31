// Las manos del capitán en la vara del timón, vistas desde sus ojos. Los brazos son los del soldado (piel.js); aquí se cierran sobre la vara y van con ella.
//   const K=capitan(PI,M,N);  cada cuadro, después de M.mueve(dt):  K.mueve(dt,{esfuerzo})  ·  PI=await piel(M,lee)
import * as T from 'three';import {VARA} from './nave.js';
const V=T.Vector3,{sin,min,max,exp}=Math;
export function capitan(PI,M,N,ind){const AG=ind;const B=[false,true].map(izq=>{const a=PI.suelto(izq),s=izq?1:-1,g=AG[izq?'L':'R'];
  // base de agarre en el cuerpo en reposo: ed = eje de la vara dentro del puño; wv = de la vara a la muñeca
  const ag=new V(g[0],g[1],g[2]),ed=new V(g[3],g[4],g[5]).normalize(),wv=a.cWr.clone().sub(ag);
  const e0=wv.clone().addScaledVector(ed,-wv.dot(ed)).normalize(),e1=new V().crossVectors(ed,e0);
  const R0=new T.Matrix4().makeBasis(ed,e0,e1).transpose();
  // los brazos van dentro de la nave: así no vibran con el oleaje y las manos quedan clavadas a la vara
  M.nave.add(a.o);return{a,s,ag,wv,R0,x:s*.165-.010}});
 const D=new V(),F=new V(),X=new V(),m=new T.Matrix4(),q=new T.Quaternion(),pb=new V(),pm=new V(),sh=new V(),clv=new V(),po=new V(),wq=new V();
 let t=0,va=0,xa=N.x||0,ref=0;
 /** dedos cerrados de verdad alrededor de la vara (r=22,5 mm), sin despegarse ni hundirse */
 const aj={gi:[1,1],fy:-.42,de:[1.22,1.24,1.26,1.28,.96],pu:0,le:[0,0],mu:[0,0],bx:N.x||0,carga:0,rol:0,es:0};
 return{brazos:B,aj,mueve(dt,{esfuerzo=0}={}){t+=dt;const nx=N.x||0,v=dt>0?(nx-xa)/dt:0;xa=nx;va+=(max(-1.6,min(1.6,v))-va)*(1-exp(-dt*7));ref+=(max(esfuerzo,min(1,Math.abs(va)*1.15))-ref)*(1-exp(-dt*7));
  const bodyX=aj.bx,rol=aj.rol,carga=aj.carga,vz=N.vara.position.z,es=aj.es||0;
  for(const b of B){const l=b.s,iz=l>0?0:1,le=aj.le[iz],g_=aj.gi[iz];
   // eje exacto de la vara (sin giro vertical que despegue los dedos de la madera)
   D.set(-l*g_,0,0);
   // inclinación de la muñeca alineada con el antebrazo: firme al cargar peso, levanta al soltar
   F.set(l*.08-va*.14-carga*.10,aj.fy-.20*ref+.36*le+.015*sin(t*.9+l),-1).normalize();
   F.addScaledVector(D,-F.dot(D)).normalize();X.crossVectors(D,F);
   m.makeBasis(D,F,X).multiply(b.R0);q.setFromRotationMatrix(m);
   // en pantallas estrechas (móvil de pie) las manos se juntan ligeramente en la vara para que la izquierda no se salga del cuadro
   const sep=(.165-.048*es)*l-.010-.024*es;
   pb.set(nx+sep+aj.mu[iz],VARA[0]+.048*le,vz-.026*le);
   wq.copy(b.wv).applyQuaternion(q);pm.copy(pb).add(wq);
   // hombros detrás de los ojos (no invaden la esquina del plano) y siempre dentro del alcance real del brazo (l1+l2 = 0,504 m) para que la muñeca jamás se separe de la vara
   const empujaH=max(-1,min(1,-va*.9-carga*.7));
   sh.set(bodyX+l*(.195-.020*es)-rol*.052-empujaH*.032,3.31-.026*ref-.016*Math.abs(rol)+l*(rol*.034+empujaH*.020)+.003*sin(t*1.8),vz-.505-.016*l*empujaH+.018*ref);
   clv.set(bodyX-rol*.032,sh.y+.025,sh.z+.010);
   // codos caen atrás y ligeramente hacia fuera para continuar en línea natural con la muñeca
   po.set(l*(.26+.22*ref-.06*le)-va*.18-carga*.12,-.88-.14*ref+.14*le,-.52);
   b.a.posa({hombro:sh,muneca:pm,qMano:q,codo:po,clav:clv});
   b.a.dedos(aj.de.map((x,i)=>i<4?x+(1.35-x)*.85*aj.pu*(1-le)-.88*le:x+(1.18-x)*.80*aj.pu*(1-le)-.62*le),t);
   b.a.o.position.set(0,0,0);b.a.o.quaternion.identity()}},
  ve(si){for(const b of B)b.a.o.visible=si}}}

/** Los doce segundos desde los ojos del capitán, sin cortes: MAR-Y-CUADRO.md. Une la nave (nave.js), el mar que la mueve (cabeceo.js), las luces (flota.js) y las rocas (arrecife.js).
 *    const A=await escena({canvas,lee,ancho,alto,calidad});  A.ini();  cada cuadro: A.paso(dt);A.pinta()   ·   A.en(t) la deja en el segundo t  ·  A.mide(ancho,alto) */
export const DURA=12;
const lz=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},GR=Math.PI/180,OJ=[-.6,-16.6],PALADA=2.6,F0=.42;/* empieza con la palada casi hecha: los remos cruzan los pechos y se ve a cuatro en cada uno */
export async function escena({canvas,lee,ancho,alto,calidad=1}){
 const[{crea},{barco},{nave,OJOS},{remeros},{piel},{cabeceo,cabeza},{flota},{arrecife,camino}]=await Promise.all(['motor','barco','nave','boga4','piel','cabeceo','flota','arrecife'].map(n=>import(`./${n}.js`)));
 const G=await remeros(lee),N=nave(G),M=await crea({canvas,lee,ancho,alto,sitio:barco({calidad,nave:N,casco:cabeceo({reguero:false})})}),PI_=await piel(M,lee),ag=JSON.parse(new TextDecoder().decode(await lee('remeros.json'))).agarre,K=capitan(PI_,M,N,ag),O=cabeza(M),F=flota(M),R=arrecife(M);
 F.tapan.push(R);PI_.un.moj.value=.22;M.suave=()=>false;
 // las manos llevan luces de verdad: las mismas que la madera, el farol dorado a la izquierda y la noche azul por encima
 let hemi=null;M.e.traverse(o=>{if(o.isHemisphereLight)hemi=o});hemi.color.set('#9aa6a2');hemi.groundColor.set('#8c7258');for(const b of K.brazos)b.a.o.material.normalScale.setScalar(.5);// y un poco de noche desde atrás y arriba, que separa los dedos
 M.e.traverse(o=>{if(o.isDirectionalLight&&o.intensity>.3){o.color.set('#a8b8b8');o.position.set(-3.5,5,-5.5);o.intensity=.85}});M.fanales[0].l.color.set('#ffb478');M.fanales[0].g.children[2].visible=false;/* el halo asomaba por el borde y ensuciaba el azul: el farol queda fuera del cuadro */
 const rayo=(b,d,f,linea)=>{const a=b*GR;M.rayo({en:new V(OJ[0]-sin(a)*d,-2,OJ[1]+Math.cos(a)*d),f,linea})};
 let inc=[0,0],fr=0,pa=1,cx=OJ[0],vcx=0,golpeT=0,reacL=0,ladoA=0;
 const A={t:0,M,N,F,R,K,O,
  /** qué pasa y cuándo */
  pasos:[[1.6,()=>rayo(-9.5,240,.95,true)],[4.3,()=>F.tapa('dcha1',.95)],[5.4,()=>rayo(5.2,240,.95,true)],[9,()=>rayo(19,420,.85,false)],[9.8,()=>F.apaga('dcha2')],
   // la mar que levanta lo que se hunde llega de lado: el barco se tumba y salta agua por estribor
   [10.05,()=>{M.peso.empuja(.22);golpeT=1}],[10.12,()=>M.peso.embiste(1,-11.5,4.5)],
   [10.55,()=>{F.apaga('dcha2',{hundido:true});R.quita()}],[10.7,()=>rayo(150,420,.9,false)],[11.05,()=>F.destapa('dcha1',.45)]],
  ini(){R.suelta();R.trae();F.reinicia();N.aparte();cx=OJ[0];vcx=0;golpeT=0;reacL=0;ladoA=0;N.cana(cx);M.reloj(0);M.peso.rocio.limpia();N.gente.limpia?.();M.peso.yaCorre(.8,1);O.suelta();inc=[-M.peso.proa*.6,M.peso.lado*.6];fr=0;pa=1;A.t=A.k=0;A.paso(0)},
  paso(dt){const t=A.t=A.t+dt,an=ss(5.95,9.1,t);{/* el último barco se nos viene: más cerca se ve irse */const l=F.luz('dcha2'),q=ss(0,8,t),b=lz(22.5,25,an)*GR,R_=lz(84,58,q);l.x=OJ[0]-sin(b)*R_;l.z=OJ[1]+Math.cos(b)*R_}
   // la vara pesa y tira: el golpe de mar la sacude primero, y el giro del capitán llega ~0,30 s después para domarla
   const xBase=OJ[0]-.75*an,lado=M.peso.lado,dLado=dt>0?(lado-ladoA)/dt:0;ladoA=lado;
   if(dt>0){
    // fuerza del mar en los dos timones: tirón brusco al embestir la ola (t=10,05) y al clavarse la proa (t=5,3)
    const tironGolpe=golpeT>0?sin(min(1,golpeT)*Math.PI)*.42:0;
    const tironMar=lado*.48+dLado*.22+tironGolpe+(M.peso.cl&&M.peso.cl.t<.65?-.18*sin(M.peso.cl.t/.65*Math.PI):0);
    // respuesta retrasada del capitán (~0,32 s detrás del golpe): corrige y mete timón contra la ola
    reacL+=(lado-reacL)*(1-exp(-dt/.32));
    const contra=golpeT>0&&t>10.34?-.16*ss(10.34,10.75,t)*(1-ss(11.35,12.0,t)):0;
    const meta=xBase+contra-reacL*.55;
    // muelle pesado con rozamiento de agua: la vara tiene inercia real
    const acc=16*(meta-cx)-6.4*vcx+tironMar*9.5;
    vcx+=acc*dt;cx=max(-1.46,min(1.46,cx+vcx*dt));
    if(golpeT>0)golpeT=min(2,golpeT+dt*2.4);
   }else cx=xBase;
   N.cana(cx);N.rema(t/PALADA+F0);
   // el remero más cercano de la derecha vuelve la cabeza, y su remo se queda quieto
   const vu=ss(11.0,11.7,t);pa=1-ss(10.9,11.3,t);fr=t<10.9?t/PALADA+F0:fr+dt/PALADA*pa;N.aparte(t<10.9?0:-1,fr,vu*A.vuelve);N.susto(max(.13*ss(5.6,6.4,t),ss(8.95,10.1,t)),ss(10.25,10.55,t)*(1-ss(11.1,11.9,t)));
   // las manos: aprietan con la proa y al aguantar el tirón de la ola; al andar se sueltan de una en una y vuelven a cerrar
   const ha=(a,b)=>{const u=(t-a)/(b-a);return u<=0||u>=1?0:sin(u*Math.PI)};
   K.aj.pu=max(ss(4.6,5.3,t)*(1-ss(6.1,6.5,t)),ss(9.35,9.95,t)*(1-.25*ss(11.5,12,t)),ss(10.05,10.25,t)*(1-ss(11.3,12,t)));
   K.aj.le=[ha(7.6,8.15),max(ha(7.0,7.55),ha(8.55,9.0))];
   K.aj.mu=[-.06*ss(7.7,8.1,t),-.10*ss(7.1,7.45,t)+.08*ss(8.65,8.9,t)];
   // el cuerpo del capitán sigue el desplazamiento con paso firme (los ojos no saltan con cada tirón de la vara)
   const es=ss(.95,.56,M.cam.aspect);K.aj.es=es;
   const bodyX=xBase+(cx-xBase)*(.28+.24*es);K.aj.bx=bodyX;K.aj.rol=lado;K.aj.carga=max(-1,min(1,(cx-bodyX)*5));
   M.mueve(dt);while(A.k<A.pasos.length&&t>=A.pasos[A.k][0])A.pasos[A.k++][1]();
   const[d,z]=camino(t);R.pon(OJ[0]-d,OJ[1]+z);if(t>9.8&&!R.oculta)R.hunde(min(1,(t-9.8)/.7));if(t>9.05&&t<10.55)F.arrastra('dcha2',(t-9.05)/.75);
   // los hombres se echan contra la cuesta, 0,3 s tarde
   const k=dt>0?1-exp(-dt/.3):0;inc[0]+=(M.F.px*.6-inc[0])*k;inc[1]+=(M.F.rz*.6-inc[1])*k;N.inclina(inc[0],inc[1]);hemi.intensity=1.25+1.1*M.W.fl.value;M.fanales[0].l.intensity*=1.7;
   K.mueve(dt,{esfuerzo:.25+.55*ss(4.6,5.5,t)*(1-ss(6.0,7.1,t))+.65*ss(10.05,10.45,t)*(1-ss(11.4,12,t))});
   // en pantallas estrechas (móvil de pie), la mirada acompaña un poco el desplazamiento de las manos para que la izquierda nunca salga del cuadro
   const sigueMano=es*((bodyX-cx)*.72-.045*an);
   // respira: medio centímetro, cada tres segundos y medio
   O.x=bodyX+.004*sin(t*.9);O.y=OJOS[1]+.006*sin(t*1.8)-.018*sin(an*Math.PI*2)**2;O.z=OJ[1]-N.re;O.yaw=A.yaw*GR+A.gira*GR*an+sigueMano;O.pit=(M.cam.aspect>1?A.pitO:A.pit)*GR+.003*sin(t*1.8+.6);
   R.mueve(dt);O.pon(M.cam,dt);F.mueve(dt)},
  yaw:3.6,pit:-12,/* en pantalla tumbada mira algo más abajo: si no, las manos se salen */pitO:-18.6,gira:6.2,vuelve:-.9,
  pinta(){M.dibuja();return{lla:M.r.info.render.calls,tri:M.r.info.render.triangles}},
  en(t){if(t<A.t-1e-6||!A.va){A.ini();A.va=1}while(A.t<t-1e-6)A.paso(min(1/30,t-A.t));return A.pinta()},
  mide(w,h){M.mide(w,h);const C=M.cam;C.fov=h>w?70:56;C.near=.08;C.updateProjectionMatrix()}};
 A.mide(ancho,alto);return A}
