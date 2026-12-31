// Mejoras de Tanda 1 (005): templete clásico para el barco, vida de puerto en la plaza y taller de cartografía en la sala de la isla.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const mat=(color,map,opts={})=>new T.MeshStandardMaterial({color,map:map||null,roughness:.76,metalness:.06,emissive:color,emissiveIntensity:.22,...opts});
const matExt=(color,map,opts={})=>new T.MeshLambertMaterial({color,map:map||null,...opts});
const bas=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});
const este=(u,d)=>[-2.7-d,.1+u];

/** Funde las mallas estáticas por material en una sola llamada de dibujo y activa sombras en exterior. */
function fusiona(grp, sombra = true) {
 grp.userData.esPlazaProp = true;
 grp.updateMatrixWorld(true);
 const inv = grp.matrixWorld.clone().invert();
 const porMat = new Map(), quitar = [];
 grp.traverse(o => {
  if (!o.isMesh || !o.geometry || o.userData?.noFunde) return;
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
  const m = inv.clone().multiply(o.matrixWorld);
  g.applyMatrix4(m);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
  const arr = porMat.get(o.material) || [];
  arr.push(g);
  porMat.set(o.material, arr);
  quitar.push(o);
 });
 for (const o of quitar) { o.parent?.remove(o); o.geometry.dispose(); }
 for (const [m, arr] of porMat) {
  const mg = mergeGeometries(arr, false);
  for (const g of arr) g.dispose();
  if (!mg) continue;
  const mesh = new T.Mesh(mg, m);
  if (sombra && !m.isMeshBasicMaterial) { mesh.castShadow = true; mesh.receiveShadow = true; }
  grp.add(mesh);
 }
 return grp;
}

function anfora(mBarro,k=1){
 const pts=[[0,0],[.09,0],[.19,.18],[.23,.42],[.17,.62],[.07,.72],[.08,.86],[.12,.92],[.08,.93],[.05,.84],[.05,.72]].map(([r,y])=>new T.Vector2(r*k,y*k));
 const g=new T.Group(),c=new T.Mesh(new T.LatheGeometry(pts,14),mBarro);g.add(c);
 for(const s of[-1,1]){const a=new T.Mesh(new T.TorusGeometry(.09*k,.018*k,6,10,Math.PI),mBarro);a.position.set(s*.11*k,.70*k,0);a.rotation.z=-s*Math.PI/2;g.add(a)}
 return g;
}

function arbustoOlivo(mBar,mHo1,mHo2){
 const g=new T.Group();
 const mac=new T.Mesh(new T.LatheGeometry([[0,0],[.22,0],[.34,.28],[.32,.56],[.38,.62],[.31,.63],[.24,.54],[0,.54]].map(([r,y])=>new T.Vector2(r,y)),14),mBar);
 g.add(mac);
 const pts=[[0,.86,0,.32],[.20,.78,.14,.24],[-.22,.82,.10,.25],[.12,.80,-.20,.24],[-.16,.76,-.16,.22],[.04,1.06,.04,.22],[-.10,.98,.12,.18]];
 pts.forEach(([x,y,z,r],i)=>{const c=new T.Mesh(new T.DodecahedronGeometry(r,1),i%2?mHo2:mHo1);c.scale.set(1.1,.82,1.05);c.position.set(x,y,z);g.add(c)});
 return g;
}

function brasero(mBronce,mOro){
 const g=new T.Group();
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3,p=new T.Mesh(new T.CylinderGeometry(.024,.032,.96,7),mBronce);p.position.set(Math.cos(a)*.21,.46,Math.sin(a)*.21);p.rotation.z=Math.cos(a)*.14;p.rotation.x=-Math.sin(a)*.14;g.add(p)}
 const cu=new T.Mesh(new T.LatheGeometry([[0,.84],[.24,.88],[.34,1.02],[.31,1.04],[.20,.92],[0,.90]].map(([r,y])=>new T.Vector2(r,y)),16),mBronce);
 const br=new T.Mesh(new T.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI*.55),bas('#ff9c3b'));br.scale.set(1,.42,1);br.position.y=.94;
 const ha=new T.Mesh(new T.SphereGeometry(.30,10,8),bas('#ffb85c',{transparent:true,opacity:.24,depthWrite:false}));ha.position.y=1.08;
 const an=new T.Mesh(new T.TorusGeometry(.21,.016,6,14).rotateX(Math.PI/2),mOro);an.position.y=.52;
 g.add(cu,br,ha,an);return g;
}

function lampara(mBronce,mOro,h=3.24,techo=4.05){
 const g=new T.Group();
 const cad=new T.Mesh(new T.CylinderGeometry(.009,.009,techo-h,6),mBronce);cad.position.y=h+(techo-h)/2;
 const plat=new T.Mesh(new T.LatheGeometry([[0,h-.06],[.18,h],[.24,h+.09],[.20,h+.11],[0,h+.05]].map(([r,y])=>new T.Vector2(r,y)),14),mOro);
 const luz=new T.Mesh(new T.SphereGeometry(.09,10,8),bas('#ffe4a3'));luz.position.y=h+.08;
 const halo=new T.Mesh(new T.SphereGeometry(.22,10,8),bas('#ffd478',{transparent:true,opacity:.22,depthWrite:false}));halo.position.y=h+.09;
 g.add(cad,plat,luz,halo);return g;
}

function rollo(mPapiro,mOro,l=.36,r=.034){
 const g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(r,r,l,10).rotateZ(Math.PI/2),mPapiro),e=new T.Mesh(new T.CylinderGeometry(r*.34,r*.34,l*1.16,8).rotateZ(Math.PI/2),mOro);
 g.add(c,e);return g;
}

/** Mapa antiguo dibujado en lienzo para las paredes laterales de la sala de la isla. */
function mapaPared(){
 const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');
 x.fillStyle='#e8d5ae';x.fillRect(0,0,512,320);
 x.strokeStyle='#8c6838';x.lineWidth=10;x.strokeRect(10,10,492,300);
 x.strokeStyle='#b4935e';x.lineWidth=2;x.strokeRect(22,22,468,276);
 // líneas de rumbo náutico
 x.strokeStyle='rgba(120,92,52,.22)';x.lineWidth=1.5;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;x.beginPath();x.moveTo(256,160);x.lineTo(256+Math.cos(a)*260,160+Math.sin(a)*200);x.stroke()}
 // silueta costera de Nosala en tinta sepia y aguada turquesa
 x.fillStyle='rgba(48,116,112,.22)';x.fillRect(24,24,464,272);
 x.fillStyle='#d9bc86';x.strokeStyle='#634423';x.lineWidth=3;
 x.beginPath();x.moveTo(118,176);x.bezierCurveTo(132,96,216,74,292,88);x.bezierCurveTo(372,102,418,146,386,204);x.bezierCurveTo(354,250,248,258,168,236);x.bezierCurveTo(126,224,108,202,118,176);x.closePath();x.fill();x.stroke();
 // curvas de nivel y cala
 x.strokeStyle='rgba(110,72,34,.45)';x.lineWidth=1.6;
 for(const[cx,cy,rx,ry]of[[248,156,82,48],[254,152,50,28],[260,148,22,12]]){x.beginPath();x.ellipse(cx,cy,rx,ry,-.18,0,Math.PI*2);x.stroke()}
 x.fillStyle='#8d3324';x.beginPath();x.arc(260,148,5,0,7);x.fill();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

/** Sustituye el tablón moderno del barco por un templete portuario de mármol, cedro, bronce y teja. */
export function templeteBarco(g,tx){
 const sub=new T.Group();
 const mMar=matExt('#c5b3a0',tx?.marmol),mMad=matExt('#6f4528',tx?.madera),mTej=matExt('#a84d2b',tx?.muro),mOro=matExt('#c99a44'),mBar=matExt('#ad5d38',tx?.muro);
 const caja=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);sub.add(o);return o};
 caja(4.06,.14,.84,mMar,0,.07,-1.42);caja(3.76,.12,.64,mMar,0,.20,-1.42);
 caja(3.38,2.44,.12,mMad,0,2.04,-1.45);
 caja(3.42,.09,.18,mOro,0,2.94,-1.40);caja(3.42,.09,.18,mOro,0,1.02,-1.40);
 caja(.09,1.98,.18,mOro,-1.68,1.98,-1.40);caja(.09,1.98,.18,mOro,1.68,1.98,-1.40);
 caja(3.30,.72,.28,mMar,0,.62,-1.43);caja(3.34,.07,.32,mOro,0,.99,-1.43);
 for(const s of[-1,1]){
  const x=s*1.82;
  caja(.42,.12,.42,mMar,x,.32,-1.40);
  const col=new T.Mesh(new T.CylinderGeometry(.125,.148,2.92,14),mMar);col.position.set(x,1.84,-1.40);sub.add(col);
  const ani=new T.Mesh(new T.CylinderGeometry(.148,.148,.055,14),mOro);ani.position.set(x,3.26,-1.40);sub.add(ani);
  const cap=new T.Mesh(new T.CylinderGeometry(.21,.135,.16,14),mMar);cap.position.set(x,3.36,-1.40);sub.add(cap);
  caja(.44,.09,.44,mMar,x,3.47,-1.40);
 }
 caja(4.14,.18,.52,mMar,0,3.60,-1.40);
 caja(4.36,.11,.66,mMar,0,3.74,-1.38);
 const sh=new T.Shape();sh.moveTo(-2.12,0);sh.lineTo(2.12,0);sh.lineTo(0,.62);sh.closePath();
 const tim=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.46,bevelEnabled:false}),mMad);tim.position.set(0,3.79,-1.64);sub.add(tim);
 for(const s of[-1,1]){
  const fal=new T.Mesh(new T.BoxGeometry(2.34,.09,.78),mTej);fal.position.set(s*1.08,4.11,-1.38);fal.rotation.z=-s*.286;sub.add(fal);
  const ac=new T.Mesh(new T.ConeGeometry(.09,.24,8),mOro);ac.position.set(s*2.14,3.90,-1.36);sub.add(ac);
 }
 const acC=new T.Mesh(new T.ConeGeometry(.12,.32,8),mOro);acC.position.set(0,4.58,-1.36);sub.add(acC);
 // ánforas apoyadas limpiamente junto a la grada (sin morder la esquina)
 const a1=anfora(mBar,.86);a1.position.set(-2.30,0,-1.32);a1.rotation.z=-.06;sub.add(a1);
 const a2=anfora(mBar,.72);a2.position.set(2.28,0,-1.36);a2.rotation.z=.08;sub.add(a2);
 fusiona(sub,true);
 g.add(sub);
}

/** Detalles vivos en la plaza y el muelle, siempre fuera del paso de ocupa(). */
export function vidaPlaza(M){
 const tx=M.tx,g=new T.Group(),mMar=matExt('#c5b3a0',tx?.marmol),mBar=matExt('#a85834',tx?.muro),mBr=matExt('#5a3f26'),mOro=matExt('#c89942'),mCuer=matExt('#b29666',tx?.muro),mHo1=matExt('#455e32'),mHo2=matExt('#607447');
 for(const[x,z]of[[-5.05,12.15],[5.05,12.15],[-9.45,25.2],[9.45,25.2]]){const b=brasero(mBr,mOro);b.position.set(x,0,z);g.add(b)}
 for(const x of[-12.2,-6.0,6.0,12.2]){
  const n=new T.Mesh(new T.CylinderGeometry(.17,.22,.56,12),mMar);n.position.set(x,.28,26.85);g.add(n);
  const c=new T.Mesh(new T.SphereGeometry(.18,12,8),mMar);c.scale.set(1,.5,1);c.position.set(x,.56,26.85);g.add(c);
  for(const y of[.16,.24,.32]){const r=new T.Mesh(new T.TorusGeometry(.215,.032,7,14).rotateX(Math.PI/2),mCuer);r.position.set(x,y,26.85);g.add(r)}
 }
 for(const[x,z,k,rz]of[[-5.48,10.7,.92,.06],[-5.14,10.3,.74,-.09],[5.48,10.7,.88,-.07],[5.16,10.3,.70,.08]]){const a=anfora(mBar,k);a.position.set(x,0,z);a.rotation.z=rz;g.add(a)}
 // bancos de piedra y macetones con olivo frondoso en los márgenes exteriores de la plaza (|x| > 9.5)
 for(const s of[-1,1]){
  const bx=s*10.45,bz=17.8;
  const as=new T.Mesh(new T.BoxGeometry(.64,.10,2.2),mMar);as.position.set(bx,.48,bz);g.add(as);
  for(const dz of[-.76,.76]){const p=new T.Mesh(new T.BoxGeometry(.54,.44,.16),mMar);p.position.set(bx,.22,bz+dz);g.add(p)}
  const ol=arbustoOlivo(mBar,mHo1,mHo2);ol.position.set(bx,0,bz+1.7);g.add(ol);
 }
 fusiona(g,true);
 M.e.add(g);return g;
}

/** Enriquece la sala de la isla (sin tocar La caída ni añadir personas que no trabajen). */
export function adornaIsla(M){
 const tx=M.tx,g=new T.Group();
 const mMar=mat('#e4d8c4',tx?.marmol,{roughness:.62,emissiveIntensity:.42}),mMad=mat('#7c4c2a',tx?.madera,{roughness:.74,emissiveIntensity:.38}),mBar=mat('#be6842',tx?.muro,{roughness:.84,emissiveIntensity:.36}),mBr=mat('#6d4d2f',null,{roughness:.44,metalness:.5,emissiveIntensity:.32}),mOro=mat('#d6a84e',null,{roughness:.38,metalness:.48,emissiveIntensity:.36}),mPap=mat('#e6d3ab',null,{roughness:.82,emissiveIntensity:.42}),mT=bas('#246664');
 // 1. Rosa de los vientos de bronce y turquesa en el suelo alrededor de la maqueta (rasante, se pisa)
 const[mx,mz]=este(0,-15.5);
 const aro=new T.Mesh(new T.RingGeometry(1.66,1.80,48).rotateX(-Math.PI/2),bas('#cfa24b'));aro.position.set(mx,.014,mz);g.add(aro);
 const aro2=new T.Mesh(new T.RingGeometry(1.52,1.64,48).rotateX(-Math.PI/2),mT);aro2.position.set(mx,.013,mz);g.add(aro2);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,pun=new T.Mesh(new T.ConeGeometry(i%2?.05:.085,.28,4).rotateX(Math.PI/2),bas(i%2?'#e4d8c4':'#cfa24b'));
  pun.scale.set(1,.12,1);pun.position.set(mx+Math.sin(a)*1.86,.016,mz+Math.cos(a)*1.86);pun.rotation.y=a;g.add(pun);
 }
 // 2. Cuatro lámparas de bronce colgadas junto al lucernario (dejando el cielo abierto y limpio)
 for(const[u,d]of[[-1.42,-12.5],[1.42,-12.5],[-1.42,-18.5],[1.42,-18.5]]){
  const[x,z]=este(u,d),l=lampara(mBr,mOro,3.26,4.05);l.position.set(x,0,z);g.add(l);
 }
 // 3. Cartas náuticas enmarcadas en los vanos centrales, pedestales con maquetas de estudio y mesas de rollos (fuera del pasillo |u|<=2.05)
 const mMap=new T.MeshBasicMaterial({map:mapaPared(),toneMapped:false});
 for(const s of[-1,1]){
  const[px,pz]=este(s*3.26,-15.5);
  const pe=new T.Mesh(new T.CylinderGeometry(.22,.28,.96,14),mMar);pe.position.set(px,.48,pz);g.add(pe);
  const ta=new T.Mesh(new T.BoxGeometry(.64,.08,.64),mMar);ta.position.set(px,1.0,pz);g.add(ta);
  const ba=new T.Mesh(new T.BoxGeometry(.46,.06,.46),mMad);ba.position.set(px,1.07,pz);g.add(ba);
  const te=new T.Mesh(new T.BoxGeometry(.28,.22,.20),mBar);te.position.set(px,1.21,pz);g.add(te);
  const cu=new T.Mesh(new T.CylinderGeometry(.07,.085,.34,10),mMar);cu.position.set(px-.10,1.27,pz+s*.08);g.add(cu);
  // carta náutica colgada sobre la peana, contra la pared lateral (u = ±3.66)
  const[cx,cz]=este(s*3.66,-15.5);
  const mr=new T.Mesh(new T.BoxGeometry(1.78,1.14,.06),mOro);mr.position.set(cx,2.14,cz);g.add(mr);
  const li=new T.Mesh(new T.PlaneGeometry(1.64,1.02),mMap);li.position.set(cx,2.14,cz-s*.036);li.rotation.y=s>0?Math.PI:0;g.add(li);
  // mesas bajas de planos y rollos de papiro junto a cada peana
  for(const dd of[-14.3,-16.7]){
   const[ax,az]=este(s*3.28,dd),ar=new T.Mesh(new T.BoxGeometry(.78,.56,.52),mMad);ar.position.set(ax,.28,az);g.add(ar);
   const tp=new T.Mesh(new T.BoxGeometry(.84,.05,.58),mOro);tp.position.set(ax,.58,az);g.add(tp);
   for(let k=0;k<3;k++){const rl=rollo(mPap,mOro,.40,.032);rl.position.set(ax-.16+k*.16,.63+(k===1?.05:0),az);rl.rotation.y=Math.PI/2+(k-1)*.18;g.add(rl)}
  }
  // ánforas junto a la entrada y el fondo de la sala
  for(const[d,k]of[[-8.9,.96],[-22.55,.92]]){
   const[ax,az]=este(s*3.18,d),an=anfora(mBar,k);an.position.set(ax,0,az);g.add(an);
  }
 }
 M.e.add(g);return g;
}
