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
