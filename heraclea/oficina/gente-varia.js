// Variación de trabajadores de HERACLEA (023). Paso 1: los dos primeros trabajadores de La lucha.
// Cambia piel, pelo/barba, altura/complexión, postura de reposo y prendas griegas ceñidas al cuerpo (clámide/himation, taenia, tahalí) con mínimo coste de dibujo.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {J} from '../../nosala/cuerpo.js';

/** Perfiles por id de trabajador (paso 1: Tideo y guardia-chatgpt en La lucha). */
const PERFILES={
 tideo:{
  tinte:'#2c4157',       // quitón azul pizarra del Egeo
  pelo:[3.3,3.25,3.15],  // pelo y barba canosos (veterano)
  piel:[.83,.75,.68],    // piel curtida al sol
  escala:[1.06,1.05,1.06],
  barba:true,
  postura:'sentado',
  giroReposo:1.42,       // sentado de tres cuartos hacia la puerta y el pasillo, natural y sereno
  prenda:'himation',     // manto griego de lana sobre el hombro izquierdo + cinturón de cuero y bronce
  pulso:.88,             // respiración pausada
 },
 'guardia-chatgpt':{
  tinte:'#b88a50',       // quitón corto ocre-lino luminoso
  pelo:[1.65,1.12,.68],  // pelo castaño cálido
  piel:[1.09,1.03,.97],  // piel más clara (joven)
  escala:[.92,.94,.92],  // más bajo y estilizado
  barba:false,           // afeitado
  postura:'pie',         // de pie tranquilo junto a su mesa cuando no tiene tarea en marcha
  desplaza:[.56,.14],    // al lado del taburete, libre y sin invadir el pasillo (|u| > 2.15)
  giroReposo:2.55,       // de pie vuelto hacia la puerta y el pasillo central
  prenda:'joven',        // cinta griega ceñida (taenia) + tahalí diagonal de cuero y bronce
  pulso:1.05,
 },
};

/** Devuelve el perfil del trabajador si entra en el paso actual (null para el resto). */
export function perfilTrabajador(sala,a){
 if(sala!=='lucha'||!a)return null;
 return PERFILES[a.id]||null;
}

/** Construye una tira/tela paramétrica ceñida al cuerpo con pliegues suaves y color por vértice. */
function telaParam(nu,nv,punto,colorFn){
 const pos=[],uv=[],col=[],idx=[],c=new T.Color();
 for(let j=0;j<=nv;j++){
  const v=j/nv;
  for(let i=0;i<=nu;i++){
   const u=i/nu,[x,y,z]=punto(u,v);
   pos.push(x,y,z);uv.push(u,v);
   c.set(colorFn?colorFn(u,v):'#c6ae82');
   col.push(c.r,c.g,c.b);
  }
 }
 const r=nu+1;
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const a=j*r+i,b=a+1,d=(j+1)*r+i,e=d+1;
  idx.push(a,d,b,b,d,e);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 g.setIndex(idx);
 g.computeVertexNormals();
 return g.toNonIndexed();
}

/** Combina varias piezas (geometrías ya coloreadas o [geo, hex, pos, rot, esc]) en una sola malla -> 1 sola llamada de dibujo. */
function fundePrenda(partes,opts={}){
 const geos=[];const col=new T.Color();
 for(const item of partes){
  if(item.isBufferGeometry){
   let g=item.index?item.toNonIndexed():item;
   for(const k in g.attributes)if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);
   geos.push(g);continue;
  }
  const[geo0,hex,pos,rot,esc]=item;
  let g=geo0.index?geo0.toNonIndexed():geo0.clone();
  for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(rot?.[0]||0,rot?.[1]||0,rot?.[2]||0,rot?.[3]||'XYZ');
  q.setFromEuler(e);
  m.compose(new T.Vector3(...(pos||[0,0,0])),q,new T.Vector3(...(esc||[1,1,1])));
  g.applyMatrix4(m);
  col.set(hex);
  const n=g.attributes.position.count,c=new Float32Array(n*3);
  for(let i=0;i<n*3;i+=3){c[i]=col.r;c[i+1]=col.g;c[i+2]=col.b}
  g.setAttribute('color',new T.BufferAttribute(c,3));
  geos.push(g);
 }
 const uni=mergeGeometries(geos);
 for(const g of geos)g.dispose();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.06,envMapIntensity:1.15,side:T.DoubleSide,...opts});
 const mesh=new T.Mesh(uni,mat);
 mesh.castShadow=false;mesh.receiveShadow=true;
 return mesh;
}

/** Quita los triángulos de barba en una copia de la geometría de ropa (sin tocar la compartida por ligera.bin). */
function afeita(ropa){
 const g0=ropa.geometry,idx=g0.index,pos=g0.attributes.position,aQ=g0.attributes.aQ;
 if(!idx||!pos||!aQ)return;
 const arr=idx.array,out=[];
 for(let i=0;i<arr.length;i+=3){
  const a=arr[i],b=arr[i+1],c=arr[i+2];
  const ti=(aQ.getX(a)+aQ.getX(b)+aQ.getX(c))/3;
  if(ti>.14&&ti<.36){
   const y=(pos.getY(a)+pos.getY(b)+pos.getY(c))/3;
   const z=(pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/3;
   if(y<1.588&&z>-.008)continue;
  }
  out.push(a,b,c);
 }
 const g=g0.clone();
 g.setIndex(out);
 ropa.geometry=g;
}

/** Aplica tinte de piel suave al cuerpo sin crear texturas nuevas. */
function tinePiel(cuerpo,rgb){
 if(!cuerpo?.material||!rgb)return;
 const m=cuerpo.material,f=m.onBeforeCompile,u={value:new T.Vector3(...rgb)};
 m.onBeforeCompile=s=>{
  f(s);
  s.uniforms.pielT=u;
  s.fragmentShader=s.fragmentShader
   .replace('uniform float moj;','uniform float moj;uniform vec3 pielT;')
   .replace('diffuseColor.rgb*=.90+.13*r1+.09*r2;','diffuseColor.rgb*=(.90+.13*r1+.09*r2)*pielT;');
 };
 m.customProgramCacheKey=()=>'piel-tinte';
 m.needsUpdate=true;
}

/** Clámide / manto griego de lana cálida drapeado sobre el hombro izquierdo y la espalda, sujeto con fíbula de bronce. */
function creaHimation(){
 // spine02 en reposo: [0.018, 1.200, -0.040]; hombro izquierdo en x ≈ +0.16, y ≈ +0.195; cuello en x ≈ 0.02 (siempre despejado)
 const P=[];
 const lana='#c2aa7e',pliegue='#a99166',ribete='#344b61',bronce='#cfa04b',cuero='#4a2f1d';
 // 1. Paño continuo que pasa por encima del hombro izquierdo (u=0 pecho, u=0.5 cima del hombro, u=1 espalda)
 P.push(telaParam(18,10,(u,v)=>{
  // u ∈ [0,1] recorre de pecho delantero (z+) por encima del hombro (y+) hasta la espalda baja (z-)
  // v ∈ [0,1] recorre en anchura desde el borde interior (cerca del cuello, x=+0.085) hasta el borde exterior del hombro (x=+0.235)
  const ph=u*Math.PI; // 0 = delantero bajo, PI/2 = encima del hombro, PI = espalda baja
  const arco=Math.sin(ph); // 0 en extremos, 1 en cima del hombro
  const xBase=.085+v*.155-.045*(1-arco)*Math.cos(ph); // se ensancha suavemente en espalda y cruza algo en pecho
  const y=.198*arco-.125*(1-arco)+.012*(1-v)*arco;
  const z=.032+Math.cos(ph)*(.158+.015*(1-arco))+(u>.5?-.015*(u-.5):0);
  const onda=.007*Math.sin(v*Math.PI*4+u*3);
  return[xBase+onda,y,z+onda*(u<.5?1:-1)];
 },(u,v)=>v<.10||v>.90||u<.07||u>.93?ribete:Math.sin(v*Math.PI*4)>.15?lana:pliegue));

 // 2. Caída de capa por la espalda (del hombro izquierdo hacia el centro-derecho de la espalda)
 P.push(telaParam(12,8,(u,v)=>{
  const a=Math.PI*.55+u*Math.PI*.72; // espalda izquierda a derecha
  const y=.172-v*.35;
  const vuelo=.012+v*.024+.006*Math.sin(u*Math.PI*5);
  return[Math.sin(a)*(.195+vuelo),y,.028+Math.cos(a)*(.158+vuelo)];
 },(u,v)=>v>.87?ribete:Math.sin(u*Math.PI*5)>0?lana:pliegue));

 // 3. Fíbula (broche redondo de bronce) sobre la clavícula izquierda
 const fib=new T.CylinderGeometry(.024,.026,.014,12).rotateX(Math.PI/2);
 P.push([fib,bronce,[.125,.162,.125],[.25,.35,0],[1,1,1]]);

 // 4. Cinturón de cuero con hebilla de bronce en la cintura
 const cin=new T.TorusGeometry(.166,.022,7,20).rotateX(Math.PI/2);
 P.push([cin,cuero,[0,-.132,.042],[0,0,0],[1.04,1,.88]]);
 const heb=new T.BoxGeometry(.052,.038,.020);
 P.push([heb,bronce,[0,-.132,.188],[0,0,0],[1,1,1]]);
 return fundePrenda(P,{roughness:.86,metalness:.08});
}

/** Cinta atlética griega (taenia) plana y ceñida a la frente, con dos cintas cortas en la nuca (en coords de head). */
function creaTaenia(){
 const P=[];
 const rojo='#9a3329',bronce='#cfa04b',ocre='#d5b884';
 // banda plana ceñida al cráneo (altura 2,2 cm, pegada al pelo/frente)
 P.push(telaParam(24,2,(u,v)=>{
  const a=u*Math.PI*2;
  const rx=.096,rz=.108;
  const y=.046+(v-.5)*.022-.018*Math.cos(a); // ligeramente más alta en la frente, inclinada atrás
  return[Math.sin(a)*rx,y,-.006+Math.cos(a)*rz];
 },(u,v)=>v>.78||v<.22?bronce:rojo));
 // dos pequeñas cintas finas cayendo por la nuca
 for(const s of[-1,1]){
  const cola=new T.BoxGeometry(.018,.095,.005);
  P.push([cola,ocre,[s*.022,-.012,-.114],[.22,0,s*.14],[1,1,1]]);
 }
 return fundePrenda(P,{roughness:.66,metalness:.14});
}

/** Tahalí diagonal de cuero ceñido al pecho y cinturón ligero (en coords de spine02, sin subir nunca al cuello). */
function creaTahali(){
 const P=[];
 const cuero='#5c3a22',cueroCl='#744a2c',bronce='#cfa04b',lino='#d9c49c';
 // correa plana diagonal ceñida al contorno del torso (hombro derecho -> costado izquierdo)
 P.push(telaParam(26,2,(u,v)=>{
  const a=u*Math.PI*2;
  const yCen=.005+.128*Math.cos(a+1.15); // sube en hombro der (a ≈ -1.15) y baja en cadera izq (a ≈ +2.0)
  const y=Math.min(.162,yCen+(v-.5)*.042);
  const rx=.178+(y>.08?.012:0),rz=.142+(Math.cos(a)<0?.008:0);
  return[Math.sin(a)*rx,y,.035+Math.cos(a)*rz];
 },(u,v)=>v<.18||v>.82?cueroCl:cuero));
 // hebilla de bronce en el pecho
 const heb=new T.BoxGeometry(.044,.034,.014);
 P.push([heb,bronce,[-.03,.075,.176],[0,0,-.62],[1,1,1]]);
 // cinturón ligero de cuero con pequeño paño doblado en la cadera izquierda
 const cin=new T.TorusGeometry(.156,.018,7,20).rotateX(Math.PI/2);
 P.push([cin,cuero,[0,-.135,.040],[0,0,0],[1.02,1,.84]]);
 const pano=new T.BoxGeometry(.085,.19,.016);
 P.push([pano,lino,[.135,-.23,.075],[.05,.55,.08],[1,1,1]]);
 return fundePrenda(P,{roughness:.74,metalness:.14});
}

/** Aplica todos los rasgos visuales y prendas al trabajador ya montado (después de ligero()). */
export function visteVariado(P,perfil){
 if(!P||!perfil)return;
 const o=P.o;
 if(perfil.piel)tinePiel(o.cuerpo,perfil.piel);
 if(perfil.barba===false&&o.ropa)afeita(o.ropa);
 if(perfil.escala)o.o.scale.set(...perfil.escala);

 const anexos=[];
 if(perfil.prenda==='himation'){
  const m=creaHimation();o.o.add(m);
  anexos.push([m,J.spine02]);
 }else if(perfil.prenda==='joven'){
  const t=creaTaenia(),b=creaTahali();
  o.o.add(t,b);
  anexos.push([t,J.head],[b,J.spine02]);
 }
 if(anexos.length){
  const sigue=c=>{
   for(const[m,j]of anexos){
    m.position.set(c.X[j*3],c.X[j*3+1],c.X[j*3+2]);
    m.quaternion.set(c.G[j*4],c.G[j*4+1],c.G[j*4+2],c.G[j*4+3]);
   }
  };
  P.anexa=sigue;
  sigue(P.c);
 }
}
