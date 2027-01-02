// Solo en Vivir. Guardamos madera y piezas asentadas, nunca mallas ni gestos a medio hacer.
import * as T from 'three';
import {brazosPie, DEDOS, mirador} from './brazos-pie.js';
const {sin,cos,PI,hypot,min,max}=Math,V=(...a)=>new T.Vector3(...a);
const centro=[-17.2,-8.7], largo=2.45, arboles=[[-28,-7.6],[-28.7,-10.8],[-32,-6.8],[-33,-10],[-28,-15.7],[-33,-14.1]];
const suave=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};
import {bulto} from './bulto.js';
import {CAPA} from './pieles.js';
import {maderaPino} from './pino.js';
// Mismo atlas, perfil del fuste y paleta del pino de la orilla. Una malla por pieza móvil.
function lote(mat,forma){
 const q=bulto();
 function vara(a,b,r,fin=r,n=9,piel=CAPA.corteza,tinte=1,anillos=2){
  const A=V(...a),B=V(...b),y=B.clone().sub(A).normalize(),x=V().crossVectors(y,Math.abs(y.y)>.95?V(1,0,0):V(0,1,0)).normalize(),z=V().crossVectors(y,x);
  const long=A.distanceTo(B),sem=a[0]+a[1]*19+a[2]*3;
  function borde(u,v){
   const t=u*2*PI,radio=(r+(fin-r)*v)*(1+.035*sin(5*t+sem+v)+.024*cos(3*t+v*4));
   return A.clone().lerp(B,v).addScaledVector(x,radio*cos(t)).addScaledVector(z,radio*sin(t)).toArray()
  }
  q.capa(piel);
  q.red(n,anillos,(u,v)=>{
   const k=tinte*(.90+.13*sin(sem+u*PI*8+v*3));
   return [borde(u,v),[v*long/.42+sem,u*2*PI*r/.37],maderaPino.co.map(c=>c*k)]
  });
  q.capa(CAPA.madera);
  for(const v of [0,1])q.tapa([(v?B:A).toArray(),[.5,.5],maderaPino.corte],n,j=>{
   const t=j*2*PI/n;
   return [borde(j/n,v),[.5+.31*cos(t),.5+.31*sin(t)],maderaPino.corte.map(c=>c*.79)]
  },v?1:-1)
 }
 forma(vara,q);
 const obj=new T.Mesh(q.geo(),mat);obj.receiveShadow=true;return obj
}
function copa(v,q,i,simple){
 const altura=7.4+.36*sin(i*9);
 v([0,0,0],[.12,altura,0],maderaPino.radio(1)*.74,.049,simple?7:13,CAPA.corteza,1,simple?3:10);
 // Ramillas quebradas en espiral y penachos irregulares con el envés en sombra.
 for(let j=0;j<24;j++){
  const t=i*2+j*2.4,h=1.2+j*(altura-1.4)/24,d=j<6?.27+.14*cos(j):1.65*(1-(j-6)/22)*(.92+.16*sin(t));
  const a=[.12*h/altura,h,0],b=[d*cos(t),h+.22*sin(j)+.21,d*sin(t)];
  if(!simple||j>=6)v(a,b,.047,.012,4,CAPA.corteza,.79,1);
  if(j<6)continue;
  for(let k=0;k<(simple?1:3);k++){
   const w=t+(k-1)*.42,scale=(simple?1.22:.85)*(.41+d*.34);
   const X=b[0]*.77+cos(w)*scale*.36,Z=b[2]*.77+sin(w)*scale*.36;
   q.capa(CAPA.lino);
   q.red(simple?9:14,simple?4:5,(u,f)=>{
    const l=2*PI*u,R=scale*sin(PI*f)*(1+.15*sin(3*l+t+k)+.065*cos(5*l+k));
    return [[X+R*cos(l),b[1]+scale*.81*(f-.5)+.08*sin(l*3+k)*R+.11*k,Z+R*sin(l)],
     [u,f],[.085+.19*f,.155+.24*f,.09+.099*f]]
   })
  }
 }
}
export function rodal(C,X,F){
 const {s,M,E}=C,c=s.c,W=E.vivir;
 const D=W.rodal??={cortes:[],sueltos:[],hechos:0};
 const mat=M.piezas.mat,guia=new T.MeshBasicMaterial({color:0x205967,transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const raiz=new T.Group();M.e.add(raiz);
 const malla=(fn,x=0,z=0,y=M.alt(x,z))=>{const o=lote(mat,fn);raiz.add(o);o.position.set(x,y,z);return o};
 const [cx,cz]=centro,cy=M.alt(cx,cz),boca=[cx-2.5,cz];
 const casa=[],circulos=[];
 function obstaculos(){
  for(const q of circulos){const i=M.CIR.indexOf(q);if(i>=0)M.CIR.splice(i,1)}
  circulos.length=0;
  for(const [x,z] of arboles)circulos.push([x,z,.19]);
  for(let i=0;i<2;i++){
   const k=i?1:-1;
   if(D.hechos>i)for(const x of [-2.5,2.5])circulos.push([cx+x,cz+k*2,.15]);
   if(D.hechos>i+2){
    for(let j=-5;j<=5;j++)circulos.push([cx+.45*j,cz+k*2,.15]);
    for(let j=0;j<5;j++){
     if(j||!i||D.hechos===3)circulos.push([cx+2.5,cz+k*.4*j,.15]);
     if(j>1)circulos.push([cx-2.5,cz+k*.41*j,.15])
    }
   }
  }
  M.CIR.push(...circulos)
 }
 for(let i=0;i<6;i++){
  const lado=i%2?1:-1,z=lado*2;
  casa.push(malla((v,q)=>{
   if(i<2){
    for(const x of [-2.5,2.5])v([x,-.48,z],[x,2.48,z],.16,.13);
    v([-2.88,2.48,z],[2.88,2.48,z],.126);
    for(const x of [-1,1])v([x*2.5,1.7,z],[x*1.62,2.48,z],.085,.065)
   }else if(i<4){
    for(let j=-1;j<11;j++){
     const y=j*.247-.22,r=.134+.004*sin(j*5),k=.94+.12*cos(j*3);
     v([-2.81-.05*sin(j),y,z],[2.82,y,z],r,r,10,CAPA.corteza,k);
     v([2.5,y+.12,0],[2.5,y+.12,lado*2.32],r,r,10,CAPA.corteza,k);
     v([-2.5,y+.12,lado*.81],[-2.5,y+.12,lado*2.32],r,r,10,CAPA.corteza,k)
    }
    v([-2.5,-.3,lado*.81],[-2.5,2.43,lado*.81],.125,.12,11,CAPA.madera);
    if(i===3)v([-2.5,2.43,-2.36],[-2.5,2.43,2.36],.133)
   }else{
    for(const x of [-2.72,-1.36,0,1.36,2.72])v([x,3.77,0],[x,2.29,lado*2.5],.089);
    if(i===4)v([-3,3.75,0],[3,3.75,0],.116);
    // Lona sujeta a las cinco costillas, con combado entre apoyos y dobladillo.
    q.capa(CAPA.lino);
    q.red(48,12,(u,t)=>{
     const x=(u-.5)*5.9,caida=.10*sin(PI*x/1.36)**2+.025*sin(40*x+t);
     const borde=t>.91||Math.abs(x)>2.77;
     return [[x,3.94-1.51*t-caida,lado*t*2.57],[4*u,2*t],borde?[.48,.42,.37]:[1.48,1.32,1.09]]
    })
   }
  },cx,cz,cy))
 }
 function muestra(){obstaculos();casa.forEach((o,i)=>{o.visible=i<D.hechos;o.material=i===D.hechos?guia:mat;o.castShadow=i<D.hechos});M.CALA?.sombra?.()}
 muestra();
 const lejos=pinos=>pinos.forEach(p=>{
  p.o.geometry=hypot(p.x-s.x,p.z-s.z)>9?p.baja:p.alta
 });
 const tronco=()=>malla(v=>{
  v([-1.22,0,0],[1.22,0,0],.102,.088,26,CAPA.corteza,1.12,20);
  for(const x of [-.72,-.33,.15,.51,.87]){
   const t=x*13;
   v([x,0,0],[x+.043,.113*cos(t),.113*sin(t)],.043,.026,9)
  }
 });
 const pinos=arboles.map(([x,z],i)=>{
  const y=M.alt(x,z);
  malla(v=>v([0,-.25,0],[0,.48,0],.29,.186),x,z,y);
  const o=malla((v,q)=>copa(v,q,i,false),x,z,y+.48);
  const marca=malla(v=>v([0,0,0],[0,.06,0],.198,.192,12,CAPA.madera),x,z,y+.79);
  marca.visible=!!D.cortes[i]&&D.cortes[i]<3;o.visible=D.cortes[i]!==3;
  const simple=lote(mat,(v,q)=>copa(v,q,i,true));
  return {x,z,y,i,o,marca,baja:simple.geometry,alta:o.geometry}
 });
 const suelo=new Map();
 function pon(t){const o=tronco();o.position.set(t.x,M.alt(t.x,t.z)+.12,t.z);o.rotation.y=t.g;suelo.set(t,o)}
 D.sueltos.forEach(pon);
 const U={ocupado:false,anda:false,cerca:0,boca,pinos,D},B=brazosPie({s,so:C.so,po:C.pd}),ojo=mirador();
 let a=null,tiempo=0;
 const dist=q=>hypot(q.x-s.x,q.z-s.z),cerca=()=>hypot(s.x-boca[0],s.z-boca[1])<2;
 const di=t=>X.di(t,1800);
 const inicia=(k,q)=>{a={k,q,t:0};C.va=C.cola=null;s.agach=false;U.ocupado=true;B.si=1};
 const fin=()=>{a=null;U.ocupado=U.anda=false;B.suelta();B.rodilla=B.pecho=0};
 const descarta=o=>{o.removeFromParent();o.geometry.dispose()};
 U.delante=()=>{
  if(a||E.tea!=null)return null;
  const t=D.sueltos.filter(t=>dist(t)<1.64).sort((x,y)=>dist(x)-dist(y))[0];
  if(t)return {k:'llevar',x:t.x,z:t.z,y:M.alt(t.x,t.z)+.14,t};
  const p=pinos.find(p=>p.o.visible&&dist(p)<1.52);
  if(p)return {k:'cortar',x:p.x,z:p.z,y:p.y+.8,p};
  return null
 };
 U.usa=o=>{
  if(a)return;
  if(o.p&&F.H.cl!=='hacha'){di('Equipa el hacha para talar.');return}
  if(o.p&&Math.abs(dist(o.p)-1)>.29){di('Ponte a un paso del tronco.');return}
  inicia(o.p?'cortar':'tomar',o.p||o.t);
  if(o.t){a.o=suelo.get(o.t);a.de=a.o.position.clone();a.g=a.o.quaternion.clone()}
 };
 U.toque=()=>{
  if(!U.anda)return null;
  U.anda=false;a.t=0;a.k=cerca()&&D.hechos<6?'poner':'dejar';
  a.de=a.o.position.clone();a.g=a.o.quaternion.clone();
  return a.k
 };
 const eje=V(),base=V(),punta=V(),arriba=V(0,1,0),mx=new T.Matrix4();
 const tala=()=>a.k==='cortar'||a.k==='caer';
 B.antes=()=>{
  if(!a)return;
  const h=tala(),f=h&&a.k==='cortar'?suave((a.t%1-.18)/.39)*(1-suave((a.t%1-.64)/.36)):0;
  const baja=a.k==='tomar'?1-suave((a.t-.32)/.6):a.k==='dejar'?suave(a.t/.7):0;
  B.rodilla=baja;B.pecho=.025+.36*baja;
  if(h){
   eje.set(.4*(1-f),.72-1.15*f,.44+.46*f).normalize();
   base.set(-.24+.19*f,1.41-.26*f,.49+.06*f)
  }else{
   eje.set(1,.028*sin(tiempo*3),.02).normalize();
   base.set(0,1.22+.018*sin(tiempo*6)-.86*baja,.68-.06*baja);
   if(a.k==='poner'){base.y+=.26*suave(a.t/.6);base.z+=.14*suave(a.t/.6)}
  }
  for(const l of ['L','R']){
   const d=l==='L'?1:-1,g=base.clone().addScaledVector(eje,d*(h?.09:.20));
   // Mano cerca de la cara interior del tronco, con los pulgares enfrentados.
   if(!h){g.z-=.136;g.y+=.032}
   B.pide(l,'puño',g,h?eje:eje.clone().multiplyScalar(-d),V(g.x-d*.42,g.y-1.02,g.z-.04),h?DEDOS.palo:DEDOS.piedra,18)
  }
 };
 U.paso=(dt,m)=>{
  tiempo+=dt;lejos(pinos);
  // La silueta azul de la pieza que toca, solo con madera cortada: antes salía en la playa desde el primer día.
  if(casa[D.hechos])casa[D.hechos].visible=D.sueltos.length>0;
  // El relieve pintado cubre la hierba lejana. Acercar el límite gradualmente en el rodal.
  if(M.mando)M.mando.radioPasto=11+98*suave((hypot(s.x+23,s.z+10)-13)/10);
  if(M.mando&&s.x< -13&&s.z< -4&&s.z> -20)M.mando.det=C.detM=min(M.mando.det,.42);
  if(!a)return;
  if(a.k==='cortar'||(a.k==='tomar'&&a.t<.32)){
   // Antes de levantarlo hay que volverse hacia el tronco, incluso si cayó a la espalda.
   const ang=Math.atan2(a.q.x-s.x,a.q.z-s.z)-c.g;
   c.g+=Math.atan2(sin(ang),cos(ang))*min(1,dt*12)
  }
  a.t+=dt;const p=a.q;
  if(a.k==='cortar'){
   const u=a.t%1;
   if(u>=.54&&u-dt<.54){
    D.cortes[p.i]=(D.cortes[p.i]||0)+1;C.ev.push({t:'monta',k:'tala'});p.marca.visible=true;
    X.vibra?.(22);
    if(D.cortes[p.i]===3){
     p.marca.visible=false;a.k='caer';a.t=0;
     // La caída puede interrumpirse al guardar. Los tres trozos ya tienen destino.
     a.trozos=Array.from({length:3},(_,i)=>({x:p.x+(i+.5)*largo,z:p.z,g:0}));
     D.sueltos.push(...a.trozos)
    }
   }
  }else if(a.k==='caer'){
   p.o.rotation.z=-PI/2*suave(a.t/1.32);
   if(a.t>=1.32){p.o.visible=false;a.trozos.forEach(pon);fin();di('Toca la madera para llevarla con ambas manos.')}
  }else if(a.k==='tomar'&&a.t>.97){
   a.k='llevar';U.anda=true;di('Toca junto al armazón para colocar. Fuera, lo sueltas.')
  }else if((a.k==='poner'||a.k==='dejar')&&a.t>=.76){
   if(a.k==='poner'){
    D.hechos++;muestra();descarta(a.o);D.sueltos.splice(D.sueltos.indexOf(p),1);suelo.delete(p);
    if(D.hechos===6)di('La cabaña está en pie.')
   }else{p.x=a.o.position.x;p.z=a.o.position.z;p.g=c.g}
   C.ev.push({t:'monta',k:a.k});fin()
  }
 };
 // Volúmenes de la madera montada, en coordenadas del mundo. El vano queda libre.
 const solidos=casa.map(()=>[]),direccion=V(),punto=V(),origen=V(),rayo=new T.Ray();
 function caja(i,x0,x1,y0,y1,z0,z1){
  solidos[i].push(new T.Box3(V(cx+x0,cy+y0,cz+min(z0,z1)),V(cx+x1,cy+y1,cz+max(z0,z1))).expandByScalar(.19))
 }
 for(let i=0;i<2;i++){
  const k=i?1:-1,z=2*k;
  for(const x of [-2.5,2.5])caja(i,x-.18,x+.18,-.5,2.64,z-.18,z+.18);
  caja(i,-3.02,3.02,1.60,2.63,z-.15,z+.15);
  caja(i+2,-2.88,2.88,-.64,2.42,z-.15,z+.15);
  caja(i+2,2.35,2.65,-.52,2.53,0,k*2.33);
  caja(i+2,-2.65,-2.35,-.52,2.53,k*.66,k*2.33);
  // Faldones divididos en bandas para dejar altura bajo la cumbrera.
  for(let j=0;j<8;j++)caja(i+4,-3.08,3.08,3.62-1.54*(j+1)/8,3.98-1.5*j/8,k*j*.325,k*(j+1)*.325);
 }
 caja(3,-2.65,-2.35,2.28,2.58,-2.38,2.38);
 function limitaCamara(){
  if(!D.hechos||hypot(c.x-cx,c.z-cz)>13)return;
  const cam=M.cam;
  origen.set(c.x,c.ys+C.al,c.z);
  direccion.copy(cam.position).sub(origen);
  const d=direccion.length();
  rayo.set(origen,direccion.normalize());
  // En el vano, recoger la distancia antes de que el dintel corte la vista.
  const umbral=suave((c.x-boca[0]+1.04)/1.19)*suave((1.22-Math.abs(c.z-cz))/.75)
   *suave((-direccion.x-.48)/.37)*suave((cx+1-c.x)/.88);
  let hasta=D.hechos>=4?d-(d-min(d,1.38))*umbral:d;
  for(let i=0;i<min(solidos.length,D.hechos);i++)for(const o of solidos[i]){
   if(o.containsPoint(origen)){hasta=0;continue}
   if(rayo.intersectBox(o,punto))hasta=min(hasta,punto.distanceTo(origen)-.01)
  }
  if(hasta>=d)return;
  // Con la espalda pegada al muro, mirar por delante de la cara.
  if(hasta<.82){
   cam.getWorldDirection(direccion);
   cam.position.fromArray(c.X,18).add(C.so.o.position).addScaledVector(arriba,.11);
   direccion.y=0;cam.position.addScaledVector(direccion.normalize(),.255)
  }else cam.position.copy(origen).addScaledVector(direccion,hasta);
  cam.updateMatrixWorld()
 }
 U.camara=dt=>{
  if(!a){U.cerca=0;ojo();limitaCamara();return}
  U.cerca=min(1,U.cerca+dt*4);
  const h=tala(),S=sin(c.g),K=cos(c.g),cam=M.cam;
  const mundo=v=>v.clone().applyAxisAngle(arriba,c.g).add(V(c.x,c.ys,c.z));
  const o=h?F.H.o:a.o;
  if(!h&&F.H.o)F.H.o.visible=false;
  if(o){
   o.visible=true;
   const d=eje.clone().applyAxisAngle(arriba,c.g),z=V().crossVectors(d,arriba).normalize(),y=V().crossVectors(z,d);
   const q=new T.Quaternion().setFromRotationMatrix(mx.makeBasis(d,y,z));
   const t=a.k==='tomar'?suave((a.t-.07)/.29):1;
   o.position.copy(mundo(base));o.quaternion.copy(q);
   if(a.k==='tomar'){
    // Presentar el tronco a ras de arena antes de subirlo con los dos brazos.
    // Si se levanta a media vuelta, el extremo atraviesa el pecho.
    const alza=suave((a.t-.36)/.18);
    o.position.lerp(a.de,1-t);o.position.y=a.de.y+(o.position.y-a.de.y)*alza;
    o.quaternion.slerp(a.g,1-t)
   }
   if(a.k==='dejar'){const v=mundo(V(0,0,.93));v.y=M.alt(v.x,v.z)+.12;o.position.lerp(v,suave(a.t/.72))}
   if(a.k==='poner'){
    const k=suave((a.t-.35)/.41),i=D.hechos;
    o.position.lerp(V(cx,cy+[2.48,2.48,1,1,3.1,3.1][i],cz+(i%2?1:-1)*2),k);
    o.quaternion.slerp(new T.Quaternion(),k)
   }
  }
  const v=ojo(c,dt,9);
  // Ojos por delante del hueso de la cabeza incluso al agacharse. El límite
  // antiguo se medía desde los pies y dejaba la cámara dentro de la cara.
  const frente=(v.x-c.X[18])*S+(v.z-c.X[20])*K;
  const adelanta=max(0,.245-frente);
  v.add(V(c.x+S*adelanta,c.ys,c.z+K*adelanta));
  cam.fov+=(cam.aspect<1?82-cam.fov:70-cam.fov)*suave(U.cerca);cam.updateProjectionMatrix();
  const pit=h?(a.k==='caer'?-.12:.76):a.k==='tomar'?2.25-1.68*suave((a.t-.28)/.65):a.k==='poner'?.38:.57+max(-.045,min(.085,C.cam.pit-.2));
  const destino=v.clone().add(V(S,-pit,K)),q=new T.Quaternion().setFromRotationMatrix(mx.lookAt(v,destino,arriba));
  // Cambio de plano al empezar la faena. Solo se interpola el campo de visión.
  cam.position.copy(v);cam.quaternion.copy(q);cam.updateMatrixWorld()
 };
 U.estado=()=>({rodal:a?.k,piezas:D.hechos});
 U.tira=()=>{B.fuera();
  for(const q of circulos){const i=M.CIR.indexOf(q);if(i>=0)M.CIR.splice(i,1)}
  for(const p of pinos)(p.o.geometry===p.baja?p.alta:p.baja).dispose();
  raiz.traverse(o=>o.geometry?.dispose());raiz.removeFromParent();guia.dispose();if(M.mando)delete M.mando.radioPasto};
 return U
}
