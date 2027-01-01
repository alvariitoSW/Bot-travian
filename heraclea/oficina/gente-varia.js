// Variación de trabajadores de HERACLEA (023). Paso 1: los dos primeros trabajadores de La lucha.
// Cambia piel, pelo/barba, altura/complexión, postura de reposo y prendas griegas ceñidas al cuerpo (clámide/himation, taenia, tahalí) con mínimo coste de dibujo.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {J} from '../../nosala/cuerpo.js';

/** Perfiles por id de trabajador (10 trabajadores distintos repartidos por las salas de HERACLEA). */
const PERFILES={
 tideo:{
  tinte:'#2c4157',       // quitón azul pizarra del Egeo (director de La lucha)
  pelo:[3.3,3.25,3.15],  // pelo y barba canosos (veterano)
  piel:[.83,.75,.68],    // piel curtida al sol
  escala:[1.06,1.05,1.06],
  barba:true,
  postura:'sentado',
  giroReposo:1.42,
  prenda:'himation',
  pulso:.88,
 },
 'guardia-chatgpt':{
  tinte:'#b88a50',       // quitón corto ocre-lino luminoso
  pelo:[1.65,1.12,.68],  // pelo castaño cálido
  piel:[1.09,1.03,.97],  // piel más clara (joven)
  escala:[.92,.94,.92],  // más bajo y estilizado
  barba:false,
  postura:'pie',
  desplaza:[.56,.14],
  giroReposo:2.55,
  prenda:'joven',
  pulso:1.05,
 },
 milon:{
  tinte:'#525d38',       // quitón verde olivo oscuro (atleta de La lucha)
  pelo:[.42,.34,.28],    // pelo oscuro denso
  piel:[.88,.79,.70],    // piel bronceada
  escala:[1.09,1.04,1.09], // hombros anchos y porte atlético
  barba:true,
  postura:'pie',
  desplaza:[-.54,.10],
  giroReposo:-1.9,
  prenda:'exomis',
  pulso:.94,
 },
 pericles:{
  tinte:'#733834',       // quitón púrpura-terracota (director de Movimientos)
  pelo:[2.5,2.42,2.30],  // entrecano distinguido
  piel:[.96,.90,.83],    // oliva mediterráneo
  escala:[1.05,1.06,1.05], // porte alto y sereno
  barba:true,
  postura:'sentado',
  giroReposo:1.15,
  prenda:'clamide',
  pulso:.84,
 },
 euclides:{
  tinte:'#bda884',       // quitón de lino crudo claro (geómetra en La caída)
  pelo:[1.05,.78,.52],   // castaño medio
  piel:[1.06,1.00,.93],  // piel clara
  escala:[.95,.98,.95],  // delgado
  barba:true,
  postura:'pie',
  desplaza:[.44,0],      // paralelo a la mesa, sin invadir el pasillo estrecho |x|<1.3
  giroReposo:2.25,
  prenda:'escriba',
  pulso:.96,
 },
 ictino:{
  tinte:'#295d5a',       // quitón verde mar del Egeo (director de La isla)
  pelo:[2.7,2.55,2.35],  // canoso cálido
  piel:[.85,.77,.69],    // curtido por el mar y el sol
  escala:[1.04,1.02,1.04],
  barba:true,
  postura:'sentado',
  giroReposo:1.35,
  prenda:'clamide',
  pulso:.90,
 },
 calicrates:{
  tinte:'#b5833e',       // quitón ocre azafrán (arquitecto joven en La isla)
  pelo:[.48,.36,.28],    // pelo oscuro
  piel:[.94,.87,.79],
  escala:[.94,.96,.94],
  barba:false,
  postura:'pie',
  desplaza:[.52,.10],
  giroReposo:2.40,
  prenda:'exomis',
  pulso:1.04,
 },
 arion:{
  tinte:'#244260',       // quitón índigo profundo (La historia)
  pelo:[2.9,2.8,2.65],   // cabello claro/plateado
  piel:[1.02,.96,.89],
  escala:[.98,1.01,.98],
  barba:true,
  postura:'sentado',
  giroReposo:1.28,
  prenda:'himation',
  pulso:.86,
 },
 polifemo:{
  tinte:'#3f464e',       // quitón gris basalto (director de Los monstruos)
  pelo:[.32,.28,.26],    // muy oscuro
  piel:[.82,.74,.67],
  escala:[1.10,1.06,1.10],
  barba:true,
  postura:'pie',
  desplaza:[.52,.08],
  giroReposo:2.35,
  prenda:'exomis',
  pulso:.82,
 },
 'ped-claude':{
  tinte:'#8c4734',       // quitón terracota cálido (Presidencia)
  pelo:[1.45,1.02,.65],
  piel:[1.00,.94,.87],
  escala:[1.01,1.02,1.01],
  barba:true,
  postura:'sentado',
  giroReposo:1.20,
  prenda:'escriba',
  pulso:.92,
 },
};

/** Devuelve el perfil del trabajador si tiene variante definida (null para el resto). */
export function perfilTrabajador(sala,a){
 if(!a)return null;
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

/** Clámide ligera de arquitecto/estadista prendida en el hombro derecho con broche de bronce (1 sola malla, ceñida al torso sentado). */
function creaClamide(){
 const P=[];
 const tela='#d7c49e',sombra='#bca67d',borde='#265452',bronce='#d4a64c';
 // Paño sobre hombro derecho cruzando ligeramente al pecho (sin faldón bajo que se separe al sentarse)
 P.push(telaParam(16,8,(u,v)=>{
  const ph=u*Math.PI,arco=Math.sin(ph);
  const xBase=-.072-v*.148+.048*(1-arco)*Math.cos(ph);
  const y=.194*arco-.062*(1-arco)+.010*(1-v)*arco;
  const z=.024+Math.cos(ph)*(.136+.008*(1-arco));
  const onda=.005*Math.sin(v*Math.PI*4+u*2.8);
  return[xBase+onda,y,z+onda*(u<.5?1:-1)];
 },(u,v)=>v<.11||v>.89||u<.08||u>.92?borde:Math.sin(v*Math.PI*4)>0?tela:sombra));
 // Fíbula de bronce en la clavícula derecha
 const fib=new T.CylinderGeometry(.024,.026,.014,12).rotateX(Math.PI/2);
 P.push([fib,bronce,[-.116,.160,.116],[.22,-.32,0],[1,1,1]]);
 // Borde de cuello/pecho sutil que une el broche hacia el hombro izquierdo (visible desde ambos perfiles)
 P.push(telaParam(12,3,(u,v)=>{
  const x=-.115+u*.245;
  const y=.142-.038*Math.sin(u*Math.PI)+(v-.5)*.032;
  const z=.128+.020*Math.sin(u*Math.PI);
  return[x,y,z];
 },(u,v)=>v<.22||v>.78?borde:tela));
 return fundePrenda(P,{roughness:.84,metalness:.08});
}

/** Banda tejida de escriba/geómetra con estuche cilíndrico de bronce para rollo de papiro (1 sola malla). */
function creaEscriba(){
 const P=[];
 const faja='#8f392c',oro='#d6a952',cuero='#5b3a22',pap='#e8d5ad';
 P.push(telaParam(22,3,(u,v)=>{
  const a=u*Math.PI*2;
  const y=-.125+(v-.5)*.075;
  return[Math.sin(a)*.174,y,.040+Math.cos(a)*.146];
 },(u,v)=>v<.20||v>.80?oro:faja));
 // pequeño estuche de rollo colgado a la cadera izquierda
 const tub=new T.CylinderGeometry(.028,.028,.22,10);
 P.push([tub,cuero,[.175,-.20,.055],[.18,.22,.28],[1,1,1]]);
 const rol=new T.CylinderGeometry(.022,.022,.05,8);
 P.push([rol,pap,[.148,-.09,.072],[.18,.22,.28],[1,1,1]]);
 const aro=new T.TorusGeometry(.030,.006,6,12).rotateX(Math.PI/2);
 P.push([aro,oro,[.165,-.15,.062],[.18,.22,.28],[1,1,1]]);
 return fundePrenda(P,{roughness:.76,metalness:.14});
}

/** Exomis artesanal/atlético: correa diagonal tejida + cinturón ancho con tachuelas de bronce (1 sola malla). */
function creaExomis(){
 const P=[];
 const cuero='#4d311e',tela='#967a4e',bronce='#cfa14b';
 P.push(telaParam(24,2,(u,v)=>{
  const a=u*Math.PI*2;
  const yCen=.005+.124*Math.cos(a-1.15);
  const y=Math.min(.160,yCen+(v-.5)*.048);
  const rx=.180+(y>.08?.012:0),rz=.144+(Math.cos(a)<0?.008:0);
  return[Math.sin(a)*rx,y,.035+Math.cos(a)*rz];
 },(u,v)=>v<.22||v>.78?cuero:tela));
 const cin=new T.TorusGeometry(.168,.024,7,20).rotateX(Math.PI/2);
 P.push([cin,cuero,[0,-.132,.042],[0,0,0],[1.05,1,.88]]);
 for(const dx of[-.08,0,.08]){
  const tac=new T.CylinderGeometry(.014,.014,.012,8).rotateX(Math.PI/2);
  P.push([tac,bronce,[dx,-.132,.190],[0,0,0],[1,1,1]]);
 }
 return fundePrenda(P,{roughness:.78,metalness:.14});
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
 }else if(perfil.prenda==='clamide'){
  const m=creaClamide();o.o.add(m);
  anexos.push([m,J.spine02]);
 }else if(perfil.prenda==='escriba'){
  const m=creaEscriba();o.o.add(m);
  anexos.push([m,J.spine02]);
 }else if(perfil.prenda==='exomis'){
  const m=creaExomis();o.o.add(m);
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
