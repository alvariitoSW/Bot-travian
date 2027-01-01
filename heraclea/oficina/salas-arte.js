// Arte específico de cada sala de HERACLEA (023). Paso 1: La lucha (escudos colgados, madera, lanzas de práctica y marco del círculo de arena).
// Sigue la regla nosala-arte: piedra con hueco en almendra (3:1), dos tercios lisos y uno tallado, rojo solo en detalle mínimo (<1%), sombras azuladas, sin letras ni calaveras ni pinchos.
import * as T from 'three';

const oeste=(u,d)=>[2.7+d,.1-u];
const mat=(color,map,opts={})=>new T.MeshStandardMaterial({color,map:map||null,roughness:.76,metalness:.06,emissive:color,emissiveIntensity:.28,...opts});
const bas=(color,opts={})=>new T.MeshBasicMaterial({color,...opts});

/** Un solo atlas 1024×512 con 4 caras de escudo griego arcaico (2×2): todos los escudos comparten 1 llamada de dibujo tras junta(). */
function atlasEscudos(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
 x.fillStyle='#5c4530';x.fillRect(0,0,1024,512);
 const ronda=(cx,cy,R,f)=>{
  x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();
  f(cx,cy,R);
  // marcas sutiles de uso y golpes de entrenamiento
  x.strokeStyle='rgba(44,52,66,.22)';x.lineWidth=2.5;
  for(let i=0;i<7;i++){const a=i*1.17+.4,r0=R*(.18+(i%3)*.22),r1=r0+R*.22;x.beginPath();x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);x.lineTo(cx+Math.cos(a+.35)*r1,cy+Math.sin(a+.35)*r1);x.stroke()}
  // borde metálico repujado con remaches
  const gB=x.createRadialGradient(cx,cy,R*.82,cx,cy,R);
  gB.addColorStop(0,'rgba(92,66,36,0)');gB.addColorStop(.5,'rgba(174,132,68,.55)');gB.addColorStop(1,'rgba(76,56,34,.85)');
  x.fillStyle=gB;x.fillRect(cx-R,cy-R,R*2,R*2);
  x.strokeStyle='#b98d46';x.lineWidth=16;x.beginPath();x.arc(cx,cy,R-9,0,Math.PI*2);x.stroke();
  x.strokeStyle='#424856';x.lineWidth=3;x.beginPath();x.arc(cx,cy,R-18,0,Math.PI*2);x.stroke();
  x.fillStyle='#e2be76';
  for(let i=0;i<24;i++){const a=i*Math.PI/12;x.beginPath();x.arc(cx+Math.cos(a)*(R-10),cy+Math.sin(a)*(R-10),3.2,0,Math.PI*2);x.fill()}
  x.restore();
 };
 // 1 (arriba izq): Bronce batido con banda de olas en azul pizarra
 ronda(256,128,120,(cx,cy,R)=>{
  const g=x.createRadialGradient(cx-24,cy-22,10,cx,cy,R);
  g.addColorStop(0,'#d8b068');g.addColorStop(.55,'#a67b3c');g.addColorStop(1,'#6d4e29');
  x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  x.strokeStyle='#3d5263';x.lineWidth=14;x.beginPath();x.arc(cx,cy,R*.67,0,Math.PI*2);x.stroke();
  x.strokeStyle='#e4cca0';x.lineWidth=3.5;
  for(let i=0;i<16;i++){const a=i*Math.PI/8;x.beginPath();x.arc(cx+Math.cos(a)*R*.67,cy+Math.sin(a)*R*.67,10,a-.4,a+2.1);x.stroke()}
  x.fillStyle='#8c6430';x.beginPath();x.arc(cx,cy,R*.24,0,Math.PI*2);x.fill();
  x.strokeStyle='#e5c37b';x.lineWidth=4;x.beginPath();x.arc(cx,cy,R*.24,0,Math.PI*2);x.stroke();
 });
 // 2 (arriba der): Madera de cedro aceitada con rueda solar arcaica de 8 radios
 ronda(768,128,120,(cx,cy,R)=>{
  const g=x.createRadialGradient(cx-18,cy-18,12,cx,cy,R);
  g.addColorStop(0,'#8f5f36');g.addColorStop(.7,'#6a4224');g.addColorStop(1,'#472b16');
  x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  // vetas de tablas de madera
  x.strokeStyle='rgba(38,24,14,.28)';x.lineWidth=2;
  for(let dy=-R;dy<=R;dy+=22){x.beginPath();x.moveTo(cx-R,cy+dy);x.lineTo(cx+R,cy+dy);x.stroke()}
  // ocho radios en marfil ocre cálido
  x.fillStyle='#dcc699';
  for(let i=0;i<8;i++){const a=i*Math.PI/4;x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.moveTo(18,-6);x.lineTo(R*.76,-12);x.lineTo(R*.82,0);x.lineTo(R*.76,12);x.lineTo(18,6);x.closePath();x.fill();x.restore()}
  x.strokeStyle='#3d5263';x.lineWidth=6;x.beginPath();x.arc(cx,cy,R*.78,0,Math.PI*2);x.stroke();
  x.fillStyle='#c49547';x.beginPath();x.arc(cx,cy,R*.20,0,Math.PI*2);x.fill();
 });
 // 3 (abajo izq): Azul pizarra del Egeo con creciente ocre y ribete mínimo de tela roja
 ronda(256,384,120,(cx,cy,R)=>{
  const g=x.createRadialGradient(cx-20,cy-16,10,cx,cy,R);
  g.addColorStop(0,'#466a70');g.addColorStop(.65,'#2e4b52');g.addColorStop(1,'#21353c');
  x.fillStyle=g;x.fillRect(cx-R,cy-R,R*2,R*2);
  // creciente lunar ocre
  x.fillStyle='#e1c58d';x.beginPath();x.arc(cx-6,cy,R*.44,0,Math.PI*2);x.fill();
  x.fillStyle='#35565c';x.beginPath();x.arc(cx+18,cy-6,R*.38,0,Math.PI*2);x.fill();
  // aro geométrico exterior con 4 pequeños puntos de tela rojo oscuro (<1% total)
  x.strokeStyle='#cfb078';x.lineWidth=5;x.beginPath();x.arc(cx,cy,R*.72,0,Math.PI*2);x.stroke();
  x.fillStyle='#AD3027';
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;x.beginPath();x.arc(cx+Math.cos(a)*R*.72,cy+Math.sin(a)*R*.72,6,0,Math.PI*2);x.fill()}
 });
 // 4 (abajo der): Escudo de práctica en fresno claro cuarteado (sin adorno lujoso)
 ronda(768,384,120,(cx,cy,R)=>{
  x.fillStyle='#c4a373';x.fillRect(cx-R,cy-R,R*2,R*2);
  // dos cuadrantes teñidos de tierra tostada
  x.fillStyle='#8c5938';
  x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,0,Math.PI/2);x.closePath();x.fill();
  x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,Math.PI,Math.PI*1.5);x.closePath();x.fill();
  x.strokeStyle='rgba(58,42,26,.34)';x.lineWidth=3;
  for(let dx=-R;dx<=R;dx+=28){x.beginPath();x.moveTo(cx+dx,cy-R);x.lineTo(cx+dx,cy+R);x.stroke()}
  x.fillStyle='#725838';x.beginPath();x.arc(cx,cy,R*.18,0,Math.PI*2);x.fill();
 });
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

/** Construye un escudo hoplita convexo (aspis) mapeado al cuadrante q (0..3) del atlas compartido. */
function escudo(r,q,mEsc,mBr,mMad){
 const g=new T.Group();
 // cúpula suave en +Z: disco polar radial de 24×4 anillos
 const seg=24,rings=4,pos=[],nor=[],uv=[],idx=[];
 const qx=q%2,qy=q>>1,u0=qx*.5+.025,u1=qx*.5+.475,v0=(1-qy)*.5+.03,v1=(1-qy)*.5+.47;
 const uc=(u0+u1)*.5,vc=(v0+v1)*.5,ur=(u1-u0)*.5,vr=(v1-v0)*.5,H=r*.24;
 pos.push(0,0,H);nor.push(0,0,1);uv.push(uc,vc);
 for(let j=1;j<=rings;j++){
  const t=j/rings,rr=r*t,zz=H*(1-t*t),dz=-2*H*t/r,nl=Math.hypot(dz,1);
  for(let i=0;i<seg;i++){
   const a=i*Math.PI*2/seg,ca=Math.cos(a),sa=Math.sin(a);
   pos.push(ca*rr,sa*rr,zz);nor.push(-dz*ca/nl,-dz*sa/nl,1/nl);uv.push(uc+ca*t*ur,vc+sa*t*vr);
  }
 }
 for(let i=0;i<seg;i++)idx.push(0,1+i,1+(i+1)%seg);
 for(let j=1;j<rings;j++){
  const o0=1+(j-1)*seg,o1=1+j*seg;
  for(let i=0;i<seg;i++){const n=(i+1)%seg;idx.push(o0+i,o1+i,o1+n,o0+i,o1+n,o0+n)}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(idx);
 g.add(new T.Mesh(geo,mEsc));
 // aro de bronce en el labio exterior y umbo central
 const aro=new T.Mesh(new T.TorusGeometry(r-.012,.024,7,24),mBr);g.add(aro);
 const umbo=new T.Mesh(new T.CylinderGeometry(r*.12,r*.18,.04,12).rotateX(Math.PI/2),mBr);umbo.position.z=H+.008;g.add(umbo);
 // trasera de madera del escudo para que tenga grosor real visto de perfil
 const tras=new T.Mesh(new T.CylinderGeometry(r*.96,r*.96,.03,18).rotateX(Math.PI/2),mMad);tras.position.z=-.015;g.add(tras);
 return g;
}

/** Ménsula de piedra con muesca en almendra (3 veces más larga que alta, dos tercios lisos y uno tallado). */
function mensula(mPie,mBr){
 const g=new T.Group();
 const base=new T.Mesh(new T.BoxGeometry(.18,.34,.14),mPie);g.add(base);
 const cor=new T.Mesh(new T.BoxGeometry(.22,.10,.18),mPie);cor.position.set(0,.14,.02);g.add(cor);
 // pieza oscura de bronce embutida con proporción almendra 3:1 en el tercio superior
 const alm=new T.Mesh(new T.CylinderGeometry(.022,.022,.04,10).rotateX(Math.PI/2),mBr);
 alm.scale.set(3.0,1.0,1.0);alm.position.set(0,.05,.065);g.add(alm);
 return g;
}

/** Lanza de entrenamiento (asta de fresno, punta roma de práctica, regatón de bronce). */
function lanza(L,mMad,mBr){
 const g=new T.Group();
 const asta=new T.Mesh(new T.CylinderGeometry(.016,.019,L,7),mMad);asta.position.y=L/2;g.add(asta);
 const reg=new T.Mesh(new T.ConeGeometry(.021,.16,7).rotateX(Math.PI),mBr);reg.position.y=.08;g.add(reg);
 const pun=new T.Mesh(new T.CylinderGeometry(.024,.020,.14,8),mBr);pun.position.y=L-.07;g.add(pun);
 const bot=new T.Mesh(new T.SphereGeometry(.025,8,6),mBr);bot.position.y=L+.005;g.add(bot);
 return g;
}

/** Espada corta de madera de entrenamiento (xiphos de práctica). */
function espadaMadera(mMad,mBr){
 const g=new T.Group();
 const hoja=new T.Mesh(new T.BoxGeometry(.055,.018,.58),mMad);hoja.position.z=.29;g.add(hoja);
 const guar=new T.Mesh(new T.BoxGeometry(.14,.026,.035),mBr);guar.position.z=0;g.add(guar);
 const emp=new T.Mesh(new T.CylinderGeometry(.017,.019,.13,7).rotateX(Math.PI/2),mMad);emp.position.z=-.07;g.add(emp);
 const pomo=new T.Mesh(new T.SphereGeometry(.026,8,6),mBr);pomo.position.z=-.14;g.add(pomo);
 return g;
}

function lampara(mBr,mOro,h=3.26,techo=4.05){
 const g=new T.Group();
 const cad=new T.Mesh(new T.CylinderGeometry(.009,.009,techo-h,6),mBr);cad.position.y=h+(techo-h)/2;
 const plat=new T.Mesh(new T.LatheGeometry([[0,h-.06],[.18,h],[.24,h+.09],[.20,h+.11],[0,h+.05]].map(([r,y])=>new T.Vector2(r,y)),14),mOro);
 const luz=new T.Mesh(new T.SphereGeometry(.085,10,8),bas('#ffe4a3'));luz.position.y=h+.08;
 g.add(cad,plat,luz);return g;
}

/** Decora únicamente La lucha: escudos hoplitas colgados, madera y armeros de práctica, respetando yeso, carteles y paso. */
export function adornaLucha(M){
 const tx=M.tx,g=new T.Group();
 // Solo 6 materiales compartidos -> junta(g) los funde en ~6 llamadas de dibujo para toda la sala.
 const mMad=mat('#6d4022',tx?.madera,{roughness:.76,emissiveIntensity:.34});
 const mBr=mat('#76522d',null,{roughness:.44,metalness:.52,emissiveIntensity:.28});
 const mOro=mat('#cfa04b',null,{roughness:.38,metalness:.48,emissiveIntensity:.34});
 const mPie=mat('#dfd0b6',tx?.marmol,{roughness:.70,emissiveIntensity:.38});
 const mEsc=new T.MeshStandardMaterial({map:atlasEscudos(),roughness:.60,metalness:.26,emissive:'#3b2e1f',emissiveIntensity:.22});

 // 1. PAÑO CENTRAL NORTE (u = +3.64, d ∈ [-14.2, -16.8], mira hacia +Z, muy visible desde la puerta)
 {
  const[vx,vz]=oeste(3.66,-15.5);
  // viga horizontal de cedro bajo los escudos sobre dos ménsulas de piedra con muesca en almendra
  const viga=new T.Mesh(new T.BoxGeometry(2.86,.11,.08),mMad);viga.position.set(vx,1.52,vz);g.add(viga);
  for(const dd of[-14.35,-16.65]){
   const[mx,mz]=oeste(3.66,dd),me=mensula(mPie,mBr);me.position.set(mx,1.34,mz);g.add(me);
  }
  // dos escudos hoplitas colgados arriba, con amplio yeso limpio entre ambos y sin lanzas delante
  for(const[dd,y,r,q]of[[-14.48,2.20,.43,0],[-16.52,2.16,.40,2]]){
   const[sx,sz]=oeste(3.60,dd),es=escudo(r,q,mEsc,mBr,mMad);
   es.position.set(sx,y,sz);es.rotation.x=.09;g.add(es);
  }
  // armero compacto de madera centrado entre los dos escudos (u = +3.36, muy lejos del pasillo |u| <= 2.05)
  const[rx,rz]=oeste(3.36,-15.5);
  const rack=new T.Group();rack.position.set(rx,0,rz);
  const base=new T.Mesh(new T.BoxGeometry(.88,.08,.30),mMad);base.position.y=.04;rack.add(base);
  for(const dx of[-.38,.38]){const p=new T.Mesh(new T.BoxGeometry(.065,1.12,.075),mMad);p.position.set(dx,.56,-.06);rack.add(p)}
  const tr=new T.Mesh(new T.BoxGeometry(.88,.07,.10),mMad);tr.position.set(0,1.06,-.05);rack.add(tr);
  const tr2=new T.Mesh(new T.BoxGeometry(.82,.055,.07),mMad);tr2.position.set(0,.44,-.06);rack.add(tr2);
  // 4 lanzas de entrenamiento ordenadas en el centro, sin tapar ninguno de los dos escudos colgados
  for(const[dx,L,rz_]of[[-.24,1.98,.03],[-.08,1.90,-.02],[.08,2.04,.02],[.24,1.94,-.03]]){
   const l=lanza(L,mMad,mBr);l.position.set(dx,.06,-.02);l.rotation.set(.04,0,rz_);rack.add(l);
  }
  // un escudo de práctica de fresno apoyado limpiamente junto al pie del armero
  const ep=escudo(.34,3,mEsc,mBr,mMad);ep.position.set(.68,.35,.06);ep.rotation.set(-.20,-.28,0);rack.add(ep);
  g.add(rack);
 }

 // 2. PAÑO CENTRAL SUR (u = -3.64, d ∈ [-14.2, -16.8], mira hacia -Z, asimétrico para naturalidad)
 {
  const[sx,sz]=oeste(-3.60,-15.5);
  // cruceta de cedro y dos ménsulas bajo un gran escudo solar protagonista
  const hBar=new T.Mesh(new T.BoxGeometry(2.48,.10,.08),mMad);hBar.position.set(sx,1.56,sz+.07);g.add(hBar);
  for(const dd of[-14.55,-16.45]){
   const[mx,mz]=oeste(-3.66,dd),me=mensula(mPie,mBr);me.position.set(mx,1.38,mz);me.rotation.y=Math.PI;g.add(me);
  }
  const hero=escudo(.47,1,mEsc,mBr,mMad);hero.position.set(sx,2.22,sz);hero.rotation.order='YXZ';hero.rotation.set(.09,Math.PI,0);g.add(hero);
  // dos lanzas de madera colgadas en horizontal bajo el escudo protagonista
  for(const[y,dz]of[[1.62,-.02],[1.47,-.02]]){
   const l=lanza(2.40,mMad,mBr);l.position.set(sx+1.20,y,sz+dz);l.rotation.z=Math.PI/2;g.add(l);
  }
  // banco bajo de armero (piedra y tablón de cedro) con dos espadas de práctica y escudo apoyado
  const[bx,bz]=oeste(-3.32,-15.5);
  const banco=new T.Group();banco.position.set(bx,0,bz);
  const tab=new T.Mesh(new T.BoxGeometry(1.52,.08,.46),mMad);tab.position.y=.44;banco.add(tab);
  for(const dx of[-.56,.56]){const pata=new T.Mesh(new T.BoxGeometry(.16,.40,.38),mPie);pata.position.set(dx,.20,0);banco.add(pata)}
  const e1=espadaMadera(mMad,mBr);e1.position.set(-.34,.49,.02);e1.rotation.y=1.22;banco.add(e1);
  const e2=espadaMadera(mMad,mBr);e2.position.set(.26,.49,-.04);e2.rotation.y=1.74;banco.add(e2);
  const ep2=escudo(.33,3,mEsc,mBr,mMad);ep2.position.set(-.94,.35,-.04);ep2.rotation.order='YXZ';ep2.rotation.set(-.22,Math.PI+.32,0);banco.add(ep2);
  g.add(banco);
 }

 // 3. ESQUINAS DE ENTRADA (d = -8.45, u = ±3.46): par discreto de lanzas pegado a la pared nada más cruzar la puerta
 for(const s of[-1,1]){
  const[ex,ez]=oeste(s*3.46,-8.45);
  const st=new T.Group();st.position.set(ex,0,ez);
  const pe=new T.Mesh(new T.CylinderGeometry(.14,.17,.09,10),mPie);pe.position.y=.045;st.add(pe);
  const aro=new T.Mesh(new T.TorusGeometry(.12,.018,6,12).rotateX(Math.PI/2),mBr);aro.position.y=.76;st.add(aro);
  const pt=new T.Mesh(new T.CylinderGeometry(.024,.028,.76,7),mMad);pt.position.set(0,.40,s*-.10);st.add(pt);
  for(const[dx,rz_,L]of[[-.04,.06,2.16],[.05,-.05,2.08]]){
   const l=lanza(L,mMad,mBr);l.position.set(dx,.05,0);l.rotation.set(-s*.03,0,rz_);st.add(l);
  }
  g.add(st);
 }

 // 4. MARCO DE BRONCE EN EL CÍRCULO DE ARENA CENTRAL (estrictamente dentro del radio 1.15 de ocupa())
 {
  const[ax,az]=oeste(0,-15.5);
  const borde=new T.Mesh(new T.TorusGeometry(1.11,.024,7,36).rotateX(Math.PI/2),mBr);borde.position.set(ax,.088,az);g.add(borde);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,cl=new T.Mesh(new T.CylinderGeometry(.028,.036,.038,8),mOro);
   cl.position.set(ax+Math.cos(a)*1.11,.10,az+Math.sin(a)*1.11);g.add(cl);
  }
 }

 // 5. CUATRO LÁMPARAS DE BRONCE JUNTO AL LUCERNARIO (cálidas, dejan el cielo abierto)
 for(const[u,d]of[[-1.42,-12.5],[1.42,-12.5],[-1.42,-18.5],[1.42,-18.5]]){
  const[lx,lz]=oeste(u,d),lp=lampara(mBr,mOro,3.26,4.05);lp.position.set(lx,0,lz);g.add(lp);
 }

 M.e.add(g);
 return g;
}

const este=(u,d)=>[-2.7-d,.1+u];

/** Textura compartida (1 sola llamada de dibujo) de fresco griego arcaico sobrio para La historia (sin letras). */
function texturaFresco(){
 const c=document.createElement('canvas');c.width=1024;c.height=460;const x=c.getContext('2d');
 // fondo estuco índigo-mar envejecido
 const g=x.createLinearGradient(0,0,0,460);
 g.addColorStop(0,'#213c54');g.addColorStop(.62,'#2c4f67');g.addColorStop(1,'#1e3649');
 x.fillStyle=g;x.fillRect(0,0,1024,460);
 // banda superior e inferior de ocre y terracota con olas arcaicas
 x.fillStyle='#c9a362';x.fillRect(0,0,1024,38);x.fillRect(0,422,1024,38);
 x.fillStyle='#8c402c';x.fillRect(0,38,1024,14);x.fillRect(0,408,1024,14);
 x.strokeStyle='#1d3548';x.lineWidth=4;
 for(let px=22;px<1024;px+=48){
  x.beginPath();x.arc(px,19,12,0,Math.PI*1.35);x.stroke();
  x.beginPath();x.arc(px,441,12,Math.PI,Math.PI*2.35);x.stroke();
 }
 // silueta de horizonte isleño en ocre apagado
 x.fillStyle='#b8945e';
 x.beginPath();x.moveTo(0,335);x.quadraticCurveTo(160,248,320,310);x.quadraticCurveTo(490,220,660,295);x.quadraticCurveTo(850,245,1024,315);x.lineTo(1024,408);x.lineTo(0,408);x.closePath();x.fill();
 // franja de mar estilizado
 x.fillStyle='#1d4356';x.fillRect(0,332,1024,76);
 x.strokeStyle='#dcc38e';x.lineWidth=3.5;
 for(let y=348;y<=392;y+=22){x.beginPath();for(let px=0;px<=1024;px+=32)x.quadraticCurveTo(px+16,y-7,px+32,y);x.stroke()}
 // nave griega arcaica (birreme) en terracota y ocre al centro
 x.fillStyle='#8f3e29';
 x.beginPath();x.moveTo(355,318);x.quadraticCurveTo(512,356,675,316);x.lineTo(695,286);x.quadraticCurveTo(512,320,340,292);x.closePath();x.fill();
 // mástil y vela cuadrada de lino con franja ocre
 x.strokeStyle='#e5cfa0';x.lineWidth=8;x.beginPath();x.moveTo(512,315);x.lineTo(512,132);x.stroke();
 x.fillStyle='#e5d2a7';
 x.beginPath();x.moveTo(426,158);x.quadraticCurveTo(512,140,598,158);x.quadraticCurveTo(618,225,588,266);x.quadraticCurveTo(512,248,436,266);x.quadraticCurveTo(410,222,426,158);x.closePath();x.fill();
 x.fillStyle='#9b3d2b';x.fillRect(434,200,156,16);
 // sol arcaico y dos ramas de olivo a los lados
 x.fillStyle='#e4be6c';x.beginPath();x.arc(170,138,34,0,Math.PI*2);x.fill();
 x.strokeStyle='#d4b678';x.lineWidth=3;
 for(const sx of[115,905]){
  x.beginPath();x.moveTo(sx,322);x.quadraticCurveTo(sx+(sx<500?18:-18),220,sx,126);x.stroke();
  for(let k=0;k<6;k++){
   const y=148+k*28,dir=k%2?1:-1;
   x.fillStyle='#a8b087';x.beginPath();x.ellipse(sx+dir*16,y,14,5,dir*.45,0,Math.PI*2);x.fill();
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

/** Rollo de papiro sencillo para las mesas de La historia. */
function rolloPapiro(mPap,mOro,L=.44,r=.034){
 const g=new T.Group();
 const c=new T.Mesh(new T.CylinderGeometry(r,r,L,9).rotateZ(Math.PI/2),mPap);g.add(c);
 for(const s of[-1,1]){const t=new T.Mesh(new T.CylinderGeometry(r*1.12,r*1.12,.024,9).rotateZ(Math.PI/2),mOro);t.position.x=s*(L/2-.01);g.add(t)}
 return g;
}

/** Escultura arcaica de piedra caliza: guerrero cayendo sobre peana baja para La caída. */
function esculturaCaida(mPie,mBr){
 const g=new T.Group();
 // peana escalonada de piedra cálida
 const b1=new T.Mesh(new T.BoxGeometry(.96,.18,.78),mPie);b1.position.y=.09;g.add(b1);
 const b2=new T.Mesh(new T.BoxGeometry(.78,.54,.60),mPie);b2.position.y=.45;g.add(b2);
 const b3=new T.Mesh(new T.BoxGeometry(.84,.08,.66),mPie);b3.position.y=.76;g.add(b3);
 const cin=new T.Mesh(new T.BoxGeometry(.80,.035,.62),mBr);cin.position.y=.69;g.add(cin);
 // figura tallada en caliza clara: postura dinámica en caída, apoyando mano y rodilla
 const fig=new T.Group();fig.position.set(0,.80,0);fig.rotation.y=.42;
 const torso=new T.Mesh(new T.CylinderGeometry(.13,.11,.46,10),mPie);torso.position.set(.04,.46,.04);torso.rotation.set(.48,0,-.34);fig.add(torso);
 const cab=new T.Mesh(new T.SphereGeometry(.095,10,8),mPie);cab.position.set(.16,.71,.16);fig.add(cab);
 const cre=new T.Mesh(new T.BoxGeometry(.03,.12,.16),mBr);cre.position.set(.16,.79,.15);cre.rotation.x=.22;fig.add(cre);
 // pierna doblada en apoyo + pierna extendida atrás
 const p1=new T.Mesh(new T.CylinderGeometry(.062,.052,.42,8),mPie);p1.position.set(-.10,.20,.08);p1.rotation.set(.42,0,.38);fig.add(p1);
 const p2=new T.Mesh(new T.CylinderGeometry(.058,.046,.46,8),mPie);p2.position.set(-.22,.14,-.14);p2.rotation.set(1.08,0,.22);fig.add(p2);
 // brazo izquierdo tendido al suelo amortiguando la caída + brazo derecho equilibrando
 const br1=new T.Mesh(new T.CylinderGeometry(.044,.036,.44,8),mPie);br1.position.set(.20,.26,.20);br1.rotation.set(.68,0,-.46);fig.add(br1);
 const br2=new T.Mesh(new T.CylinderGeometry(.044,.036,.38,8),mPie);br2.position.set(-.08,.58,-.12);br2.rotation.set(-.58,0,.62);fig.add(br2);
 // escudo arcaico pequeño de piedra apoyado en la base
 const esc=new T.Mesh(new T.CylinderGeometry(.24,.24,.04,14).rotateX(Math.PI/2),mPie);esc.position.set(-.24,.24,.12);esc.rotation.set(-.25,.55,0);fig.add(esc);
 g.add(fig);
 return g;
}

/** 1. LA CAÍDA (Movimientos): banda discreta rojo oscuro sobre yeso claro, escultura de soldado cayendo y lámparas cálidas. */
function adornaCaida(M){
 const tx=M.tx,g=new T.Group();
 const mPie=mat('#d9c5a3',tx?.marmol,{roughness:.68,emissiveIntensity:.36});
 const mRojo=mat('#8b2e26',null,{roughness:.76,emissiveIntensity:.28});
 const mBr=mat('#76522d',null,{roughness:.44,metalness:.52,emissiveIntensity:.28});
 const mOro=mat('#cfa04b',null,{roughness:.38,metalness:.48,emissiveIntensity:.34});
 // banda discreta rojo oscuro (terracota honda) visible sobre el yeso claro, justo bajo la greca
 for(const s of[-1,1]){
  const f=new T.Mesh(new T.BoxGeometry(.05,.13,10.6),mRojo);f.position.set(s*2.94,2.94,-14.0);g.add(f);
  const f2=new T.Mesh(new T.BoxGeometry(.055,.035,10.6),mOro);f2.position.set(s*2.93,2.86,-14.0);g.add(f2);
 }
 // friso rojo sobre la pantalla del fondo
 const fb=new T.Mesh(new T.BoxGeometry(5.6,.14,.05),mRojo);fb.position.set(0,3.66,-19.86);g.add(fb);
 const fb2=new T.Mesh(new T.BoxGeometry(5.6,.035,.06),mOro);fb2.position.set(0,3.57,-19.85);g.add(fb2);
 // escultura del soldado cayendo en piedra a la izquierda del fondo (despejada de escritorios, fuera del paso |x|<1.3)
 const est=esculturaCaida(mPie,mBr);est.position.set(-1.76,0,-18.55);est.rotation.y=.32;g.add(est);
 // estela tallada con muesca en almendra y plomada de bronce a la derecha del fondo
 const st=new T.Group();st.position.set(1.76,0,-18.55);st.rotation.y=-.26;
 const sb=new T.Mesh(new T.BoxGeometry(.68,.18,.54),mPie);sb.position.y=.09;st.add(sb);
 const sc=new T.Mesh(new T.BoxGeometry(.46,1.16,.24),mPie);sc.position.y=.76;st.add(sc);
 const cap=new T.Mesh(new T.BoxGeometry(.56,.10,.32),mPie);cap.position.y=1.38;st.add(cap);
 const alm=new T.Mesh(new T.CylinderGeometry(.046,.046,.05,12).rotateX(Math.PI/2),mBr);alm.scale.set(2.8,1,1);alm.position.set(0,1.04,.13);st.add(alm);
 const plom=new T.Mesh(new T.ConeGeometry(.042,.15,8).rotateX(Math.PI),mOro);plom.position.set(0,.74,.15);st.add(plom);
 const hilo=new T.Mesh(new T.CylinderGeometry(.007,.007,.30,6),mBr);hilo.position.set(0,.93,.15);st.add(hilo);
 g.add(st);
 // cuatro lámparas cálidas de bronce bajo las vigas del lucernario
 for(const[x,z]of[[-1.24,-11.4],[1.24,-11.4],[-1.24,-15.8],[1.24,-15.8]]){
  const lp=lampara(mBr,mOro,3.30,4.05);lp.position.set(x,0,z);g.add(lp);
 }
 M.e.add(g);return g;
}

/** 2. LA ISLA (refuerzo sobre adornaIsla): friso verde mar y ocre + pilastras de caliza enmarcando los vanos de la maqueta. */
function adornaIslaArte(M){
 const tx=M.tx,g=new T.Group();
 const mMar=mat('#255c5a',null,{roughness:.74,emissiveIntensity:.30});
 const mOcre=mat('#cfa24b',null,{roughness:.54,metalness:.22,emissiveIntensity:.32});
 const mPie=mat('#e4d6bd',tx?.marmol,{roughness:.66,emissiveIntensity:.38});
 for(const s of[-1,1]){
  // banda superior verde mar del Egeo con filete ocre a lo largo de ambas paredes
  const[fx,fz]=este(s*3.65,-15.5);
  const banda=new T.Mesh(new T.BoxGeometry(13.6,.15,.045),mMar);banda.position.set(fx,2.95,fz);g.add(banda);
  const hilo=new T.Mesh(new T.BoxGeometry(13.6,.035,.055),mOcre);hilo.position.set(fx,2.86,fz);g.add(hilo);
  // pilastras bajas de caliza con muesca en almendra verde mar flanqueando los mapas centrales
  for(const dd of[-13.85,-17.15]){
   const[px,pz]=este(s*3.58,dd);
   const pil=new T.Mesh(new T.BoxGeometry(.22,2.76,.14),mPie);pil.position.set(px,1.38,pz);g.add(pil);
   const cap=new T.Mesh(new T.BoxGeometry(.30,.12,.20),mPie);cap.position.set(px,2.78,pz);g.add(cap);
   const alm=new T.Mesh(new T.CylinderGeometry(.032,.032,.04,10).rotateX(Math.PI/2),mMar);
   alm.scale.set(2.8,1,1);alm.position.set(px,2.45,pz-s*.075);g.add(alm);
  }
 }
 M.e.add(g);return g;
}

/** 3. LOS MONSTRUOS (zOff = LEJOS.monstruos): fragmento monumental roto de hueso/rostro gigante en el centro, piedra oscura y braseros. */
function adornaMonstruos(M,zOff){
 const tx=M.tx,g=new T.Group();
 const mBas=mat('#2f353d',tx?.muro,{roughness:.88,emissiveIntensity:.24});
 const mPiz=mat('#454d58',tx?.marmol,{roughness:.80,emissiveIntensity:.26});
 const mHue=mat('#cfc1a4',tx?.marmol,{roughness:.76,emissiveIntensity:.34});
 const mBr=mat('#614429',null,{roughness:.48,metalness:.48,emissiveIntensity:.26});
 const mBra=bas('#ff943d');
 const pos=(u,d)=>{const[x,z]=oeste(u,d);return[x,z+zOff]};

 // A. CENTRO MONUMENTAL (estrictamente dentro de radio 1.05 del círculo central): base de basalto + frente colosal partida y costillas fósiles curvas
 {
  const[cx,cz]=pos(0,-15.5);
  const cen=new T.Group();cen.position.set(cx,0,cz);
  // losa oscura de basalto cubriendo la base clara del centro
  const losa=new T.Mesh(new T.CylinderGeometry(1.03,1.06,.24,20),mBas);losa.position.y=.12;cen.add(losa);
  const aro=new T.Mesh(new T.TorusGeometry(1.03,.035,7,28).rotateX(Math.PI/2),mPiz);aro.position.y=.24;cen.add(aro);
  // fragmento tallado de cabeza/frente colosal ciclópea (bóveda curva + arco superciliar + puente nasal + órbita hundida)
  const cab=new T.Group();cab.position.set(-.05,.24,.02);cab.rotation.set(.18,.52,-.14);
  const cran=new T.Mesh(new T.SphereGeometry(.46,14,10,0,Math.PI*2,0,Math.PI*.66),mHue);cran.scale.set(1.02,1.18,.88);cran.position.set(0,.28,0);cab.add(cran);
  const pom=new T.Mesh(new T.CylinderGeometry(.34,.42,.26,12),mHue);pom.position.set(0,.15,.04);cab.add(pom);
  // arco superciliar saliente y tabique nasal arcaico
  const ceja=new T.Mesh(new T.TorusGeometry(.30,.072,7,14,Math.PI*.72),mHue);ceja.position.set(0,.44,.14);ceja.rotation.set(.25,0,.44);cab.add(ceja);
  const nar=new T.Mesh(new T.BoxGeometry(.11,.26,.16),mHue);nar.position.set(0,.30,.36);nar.rotation.x=-.12;cab.add(nar);
  // órbita única ciclópea en piedra oscura hundida
  const orb=new T.Mesh(new T.SphereGeometry(.12,10,8),mBas);orb.scale.set(1.35,.78,.55);orb.position.set(0,.43,.36);cab.add(orb);
  cen.add(cab);
  // cuatro costillas fósiles gigantes (curvas orgánicas con TubeGeometry) emergiendo alrededor del coloso
  for(const[ang,r0,h,arc]of[[-.72,.44,.86,.58],[.58,.46,.94,.62],[2.15,.42,.76,.52],[3.05,.45,.82,.56]]){
   const ca=Math.cos(ang),sa=Math.sin(ang);
   const pts=[
    new T.Vector3(ca*(r0+.30),.20,sa*(r0+.30)),
    new T.Vector3(ca*(r0+.38),.24+h*.48,sa*(r0+.38)),
    new T.Vector3(ca*(r0+.14),.24+h*.88,sa*(r0+.14)),
    new T.Vector3(ca*(r0-.14),.24+h*arc,sa*(r0-.14)),
   ];
   const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.056,7,false),mHue);
   cen.add(tube);
  }
  // escombros tallados de piedra oscura al pie
  for(const[dx,dz,rx,ry,rz]of[[.58,.36,.24,.16,.20],[-.52,-.42,.28,.18,.22],[.34,-.56,.20,.14,.18],[-.46,.46,.22,.14,.19]]){
   const r=new T.Mesh(new T.DodecahedronGeometry(Math.max(rx,ry,rz)*.6,0),mPiz);r.scale.set(1,.62,1);r.position.set(dx,.26,dz);r.rotation.set(.2,.7,.15);cen.add(r);
  }
  g.add(cen);
 }

 // B. PAREDES DE PIEDRA OSCURA, MONOLITOS Y BRASEROS LATERALES (vanos centrales u = ±3.62, d = -15.5)
 for(const s of[-1,1]){
  // banda superior pizarra oscura en toda la sala
  const[fx,fz]=pos(s*3.65,-15.5);
  const banda=new T.Mesh(new T.BoxGeometry(13.6,.22,.05),mBas);banda.position.set(fx,2.94,fz);g.add(banda);
  // paño central de basalto oscuro enmarcado por dos pilastras monolíticas
  const pano=new T.Mesh(new T.BoxGeometry(2.86,2.20,.06),mBas);pano.position.set(fx,1.72,fz);g.add(pano);
  for(const dd of[-14.0,-17.0]){
   const[px,pz]=pos(s*3.56,dd);
   const pil=new T.Mesh(new T.BoxGeometry(.28,2.92,.20),mPiz);pil.position.set(px,1.46,pz);g.add(pil);
   const cap=new T.Mesh(new T.BoxGeometry(.36,.14,.26),mBas);cap.position.set(px,2.94,pz);g.add(cap);
  }
  // brasero alto de bronce con luz cálida lateral sobre pedestal oscuro
  const[bx,bz]=pos(s*3.18,-15.5);
  const br=new T.Group();br.position.set(bx,0,bz);
  const ped=new T.Mesh(new T.CylinderGeometry(.22,.28,.76,10),mBas);ped.position.y=.38;br.add(ped);
  const pie=new T.Mesh(new T.CylinderGeometry(.07,.11,.46,8),mBr);pie.position.y=.99;br.add(pie);
  const cuen=new T.Mesh(new T.LatheGeometry([[0,1.18],[.24,1.22],[.30,1.34],[.25,1.37],[0,1.27]].map(([r,y])=>new T.Vector2(r,y)),12),mBr);br.add(cuen);
  const brasa=new T.Mesh(new T.SphereGeometry(.14,10,8),mBra);brasa.scale.set(1,.48,1);brasa.position.y=1.32;br.add(brasa);
  g.add(br);
 }
 // dos lámparas sobrias de bronce bajo el lucernario
 for(const[u,d]of[[-1.42,-13.0],[1.42,-18.0]]){
  const[lx,lz]=pos(u,d),lp=lampara(mBr,mPiz,3.26,4.05);lp.position.set(lx,0,lz);g.add(lp);
 }
 M.e.add(g);return g;
}

/** 4. LA HISTORIA (zOff = LEJOS.historia): mesas de rollos, paredes azul profundo, frescos griegos arcaicos y lámparas. */
function adornaHistoria(M,zOff){
 const tx=M.tx,g=new T.Group();
 const mAzul=mat('#1d3b54',null,{roughness:.76,emissiveIntensity:.30});
 const mOro=mat('#d4a74e',null,{roughness:.42,metalness:.44,emissiveIntensity:.34});
 const mMad=mat('#693f23',tx?.madera,{roughness:.76,emissiveIntensity:.34});
 const mPap=mat('#e8d5ad',null,{roughness:.84,emissiveIntensity:.42});
 const mBr=mat('#6e4e2d',null,{roughness:.44,metalness:.50,emissiveIntensity:.28});
 const mFres=new T.MeshBasicMaterial({map:texturaFresco(),toneMapped:false});
 const pos=(u,d)=>{const[x,z]=oeste(u,d);return[x,z+zOff]};

 // A. BORDILLO DE BRONCE Y AZUL ENMARCANDO LA HOGUERA DE HISTORIAS CENTRAL
 {
  const[cx,cz]=pos(0,-15.5);
  const aro=new T.Mesh(new T.TorusGeometry(1.09,.032,7,32).rotateX(Math.PI/2),mAzul);aro.position.set(cx,.245,cz);g.add(aro);
  const aro2=new T.Mesh(new T.TorusGeometry(1.13,.018,6,32).rotateX(Math.PI/2),mOro);aro2.position.set(cx,.26,cz);g.add(aro2);
 }

 // B. BANDAS AZUL PROFUNDO, FRESCOS ARCAICOS Y MESAS DE ROLLOS EN LOS VANOS CENTRALES
 for(const s of[-1,1]){
  const[fx,fz]=pos(s*3.65,-15.5);
  const banda=new T.Mesh(new T.BoxGeometry(13.6,.18,.045),mAzul);banda.position.set(fx,2.95,fz);g.add(banda);
  const hilo=new T.Mesh(new T.BoxGeometry(13.6,.035,.055),mOro);hilo.position.set(fx,2.85,fz);g.add(hilo);
  // fresco griego arcaico enmarcado en bronce dorado
  const mar=new T.Mesh(new T.BoxGeometry(2.58,1.22,.06),mOro);mar.position.set(fx,2.14,fz);g.add(mar);
  const lie=new T.Mesh(new T.PlaneGeometry(2.44,1.10),mFres);lie.position.set(fx,2.14,fz+s*.038);lie.rotation.y=s>0?0:Math.PI;g.add(lie);
  // mesa larga de cedro para rollos de papiro y tablillas bajo cada fresco (fuera del pasillo |u|<=2.05)
  const[mx,mz]=pos(s*3.18,-15.5);
  const mesa=new T.Group();mesa.position.set(mx,0,mz);
  const tab=new T.Mesh(new T.BoxGeometry(2.16,.08,.62),mMad);tab.position.y=.76;mesa.add(tab);
  const reb=new T.Mesh(new T.BoxGeometry(2.22,.03,.66),mOro);reb.position.y=.72;mesa.add(reb);
  for(const dx of[-.88,.88]){const p=new T.Mesh(new T.BoxGeometry(.11,.72,.50),mMad);p.position.set(dx,.36,0);mesa.add(p)}
  // papiro desplegado en el centro + rollos apilados a los lados + tintero de bronce
  const hoja=new T.Mesh(new T.BoxGeometry(.74,.014,.42),mPap);hoja.position.set(0,.81,0);mesa.add(hoja);
  for(const[dx,dy,dz,ry]of[[-.66,.83,.05,.18],[-.52,.83,-.06,-.12],[-.59,.88,0,.05],[.58,.83,.04,-.22],[.72,.83,-.05,.10]]){
   const rl=rolloPapiro(mPap,mOro,.40,.032);rl.position.set(dx,dy,dz);rl.rotation.y=Math.PI/2+ry;mesa.add(rl);
  }
  const tin=new T.Mesh(new T.CylinderGeometry(.04,.05,.09,10),mBr);tin.position.set(.26,.85,.14);mesa.add(tin);
  g.add(mesa);
 }
 // cuatro lámparas cálidas
 for(const[u,d]of[[-1.42,-12.5],[1.42,-12.5],[-1.42,-18.5],[1.42,-18.5]]){
  const[lx,lz]=pos(u,d),lp=lampara(mBr,mOro,3.26,4.05);lp.position.set(lx,0,lz);g.add(lp);
 }
 M.e.add(g);return g;
}

/** 5. PRESIDENCIA · TUS PEDIDOS (zOff = LEJOS.pedidos): ágora baja de mármol y bronce (no tapa la pantalla) y exedras curvas de piedra. */
function adornaPedidos(M,zOff){
 const tx=M.tx,g=new T.Group();
 const mMar=mat('#ebe1cc',tx?.marmol,{roughness:.56,emissiveIntensity:.42});
 const mTeal=mat('#184845',null,{roughness:.74,emissiveIntensity:.30});
 const mOro=mat('#dcb258',null,{roughness:.38,metalness:.50,emissiveIntensity:.36});
 const mBr=mat('#6f4f2d',null,{roughness:.44,metalness:.52,emissiveIntensity:.30});
 const pos=(u,d)=>{const[x,z]=oeste(u,d);return[x,z+zOff]};

 // A. CENTRO DE ÁGORA DE MÁRMOL Y BRONCE (altura total ~1,16 m para dejar 100% libre el tablón Kanban del fondo)
 {
  const[cx,cz]=pos(0,-15.5);
  const ag=new T.Group();ag.position.set(cx,0,cz);
  const p1=new T.Mesh(new T.CylinderGeometry(.98,1.03,.24,24),mMar);p1.position.y=.12;ag.add(p1);
  const p2=new T.Mesh(new T.CylinderGeometry(.70,.76,.12,24),mMar);p2.position.y=.30;ag.add(p2);
  const aro=new T.Mesh(new T.TorusGeometry(.98,.024,7,32).rotateX(Math.PI/2),mOro);aro.position.y=.24;ag.add(aro);
  // tambor bajo de columna dórica estriada + capitel
  const col=new T.Mesh(new T.CylinderGeometry(.25,.29,.42,12),mMar);col.position.y=.57;ag.add(col);
  const cap=new T.Mesh(new T.CylinderGeometry(.36,.26,.10,16),mMar);cap.position.y=.83;ag.add(cap);
  const aba=new T.Mesh(new T.BoxGeometry(.70,.07,.70),mMar);aba.position.y=.91;ag.add(aba);
  // copa/brújula de bronce y aro dorado de consejo en lo alto (techo ~1,16 m)
  const copa=new T.Mesh(new T.LatheGeometry([[0,.94],[.27,.97],[.33,1.09],[.28,1.11],[0,1.02]].map(([r,y])=>new T.Vector2(r,y)),16),mBr);ag.add(copa);
  const corona=new T.Mesh(new T.TorusGeometry(.31,.022,8,20).rotateX(Math.PI/2),mOro);corona.position.y=1.10;ag.add(corona);
  const aguja=new T.Mesh(new T.ConeGeometry(.026,.18,8),mOro);aguja.position.y=1.16;ag.add(aguja);
  g.add(ag);
 }

 // B. EXEDRAS (BANCOS CURVOS CONTINUOS DE MÁRMOL) Y PILASTRAS EN LOS VANOS CENTRALES
 for(const s of[-1,1]){
  const[fx,fz]=pos(s*3.65,-15.5);
  const banda=new T.Mesh(new T.BoxGeometry(13.6,.18,.045),mTeal);banda.position.set(fx,2.95,fz);g.add(banda);
  const hilo=new T.Mesh(new T.BoxGeometry(13.6,.04,.055),mOro);hilo.position.set(fx,2.85,fz);g.add(hilo);
  // pilastras blancas de mármol con detalle dorado flanqueando las exedras
  for(const dd of[-13.95,-17.05]){
   const[px,pz]=pos(s*3.58,dd);
   const pil=new T.Mesh(new T.BoxGeometry(.24,2.80,.16),mMar);pil.position.set(px,1.40,pz);g.add(pil);
   const cap=new T.Mesh(new T.BoxGeometry(.32,.11,.22),mOro);cap.position.set(px,2.82,pz);g.add(cap);
  }
  // exedra griega curva continua en 7 tramos solapados (sin huecos) + filete dorado
  const[bx,bz]=pos(s*3.22,-15.5);
  const ban=new T.Group();ban.position.set(bx,0,bz);
  const segs=7,R=1.95;
  for(let k=0;k<segs;k++){
   const t=(k/(segs-1)-.5)*1.12;
   const dx=Math.sin(t)*R,dz=s*(Math.cos(t)*R-R*.93);
   const asiento=new T.Mesh(new T.BoxGeometry(.46,.10,.46),mMar);
   asiento.position.set(dx,.46,dz);asiento.rotation.y=-s*t;ban.add(asiento);
   const franja=new T.Mesh(new T.BoxGeometry(.46,.025,.48),mOro);
   franja.position.set(dx,.40,dz);franja.rotation.y=-s*t;ban.add(franja);
   const resp=new T.Mesh(new T.BoxGeometry(.46,.22,.10),mMar);
   resp.position.set(dx,.61,dz-s*.19);resp.rotation.y=-s*t;ban.add(resp);
   if(k===0||k===3||k===6){
    const pata=new T.Mesh(new T.BoxGeometry(.20,.42,.38),mMar);
    pata.position.set(dx,.21,dz);pata.rotation.y=-s*t;ban.add(pata);
   }
  }
  g.add(ban);
 }
 // cuatro lámparas cálidas de Presidencia
 for(const[u,d]of[[-1.42,-12.5],[1.42,-12.5],[-1.42,-18.5],[1.42,-18.5]]){
  const[lx,lz]=pos(u,d),lp=lampara(mBr,mOro,3.26,4.05);lp.position.set(lx,0,lz);g.add(lp);
 }
 M.e.add(g);return g;
}

/** 6. FAROLES SUTILES EN LAS PUERTAS DEL VESTÍBULO: luz cálida cuando la sala tiene algo esperando tu revisión hoy. */
function creaFaroles(M){
 const g=new T.Group();
 const mBr=mat('#6d4e2d',null,{roughness:.44,metalness:.52,emissiveIntensity:.28});
 const pos=[
  ['caida',-1.66,2.42,-7.30,0],
  ['isla',4.78,2.42,1.06,-Math.PI/2],
  ['lucha',-4.78,2.42,1.06,Math.PI/2],
  ['pedidos',3.25,2.62,-6.94,0],
 ];
 const luces={};
 for(const[id,x,y,z,ry]of pos){
  const f=new T.Group();f.position.set(x,y,z);f.rotation.y=ry;
  const br=new T.Mesh(new T.BoxGeometry(.08,.24,.10),mBr);f.add(br);
  const aro=new T.Mesh(new T.TorusGeometry(.09,.016,6,12).rotateX(Math.PI/2),mBr);aro.position.set(0,.02,.12);f.add(aro);
  const mLuz=new T.MeshBasicMaterial({color:'#6e5e46',toneMapped:false});
  const glo=new T.Mesh(new T.SphereGeometry(.075,10,8),mLuz);glo.position.set(0,.06,.12);f.add(glo);
  luces[id]={mat:mLuz,mesh:glo};
  g.add(f);
 }
 M.e.add(g);
 return{
  grupo:g,
  actualiza(pendientes,t){
   for(const id in luces){
    const on=!!pendientes[id],l=luces[id];
    if(on){
     const p=.88+.12*Math.sin(t*2.6);
     l.mat.color.setRGB(1.0*p,.83*p,.38*p);
     l.mesh.scale.setScalar(1+.08*Math.sin(t*2.6));
    }else{
     l.mat.color.set('#5a4e3c');
     l.mesh.scale.setScalar(.86);
    }
   }
  }
 };
}

/** Construye todo el arte diferenciado de las 6 salas de HERACLEA y los faroles de aviso del vestíbulo. */
export function adornaSalas(M,LEJOS={historia:-60,monstruos:-120,pedidos:-180}){
 return{
  caida:adornaCaida(M),
  isla:adornaIslaArte(M),
  lucha:adornaLucha(M),
  monstruos:adornaMonstruos(M,LEJOS.monstruos??-120),
  historia:adornaHistoria(M,LEJOS.historia??-60),
  pedidos:adornaPedidos(M,LEJOS.pedidos??-180),
  faroles:creaFaroles(M),
 };
}

