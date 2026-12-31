// El taller: la plaza con la fachada, el vestíbulo con una puerta por tema y tres salas, la caída (al norte), la isla (al este) y la lucha (al oeste). Medidas, por dónde se anda y dónde está cada mesa. La piedra y la luz las pinta la sala de la biblioteca (biblioteca/sala.js).
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {sala as pinta,rutas} from '../biblioteca/sala.js';
const X=5,Z0=-7.7,Z1=8,SA=-8.15,EZ=.1;export const alt=()=>0;/** a qué distancia deja de andar: el cuerpo aún da medio paso */export const frena=.45;
/** las salas laterales se dibujan como la del norte y se giran al este (isla) o al oeste (lucha) */const este=(x,z,g=0)=>({x:X+Z0-z,z:EZ+x,g:g-Math.PI/2}),oeste=(x,z,g=0)=>({x:-X-Z0+z,z:EZ-x,g:g+Math.PI/2}),mesas=(a,F,G=(x,z,g)=>({x,z,g}))=>F.flatMap(z=>[G(-a,z,Math.PI/2),G(a,z,-Math.PI/2)]);
/** x,z: centro de la mesa · g: hacia dónde mira quien se sienta · solo: pantalla grande, sin nadie */
export const PUESTOS={claude:{x:0,z:-18.6,g:0,peana:0,solo:true,l:'caida'},codex:{x:-4.3,z:15.2,g:.42,peana:-1,l:'fuera'},antigravity:{x:4.3,z:15.2,g:-.42,peana:1,l:'fuera'},isla:{...este(0,-21.9),peana:0,solo:true,l:'isla'},lucha:{...oeste(0,-21.9),peana:0,solo:true,l:'lucha'},/* el barco, en la plaza, de espaldas al mar */barco:{x:-7.6,z:19.6,g:1.25,peana:0,solo:true,poste:true,l:'fuera'}};
/** la mesa de la maqueta, en medio de la sala de la isla, y el círculo de arena en medio de la lucha */export const MAQ={...este(0,-15.5),maq:true,l:'isla'};export const ARENA={...oeste(0,-15.5),l:'lucha'};
/** de la mesa al mundo: u, hacia un lado; d, hacia delante */
export const en=(p,u,d)=>[p.x+Math.cos(p.g)*u+Math.sin(p.g)*d,p.z-Math.sin(p.g)*u+Math.cos(p.g)*d];
/** las salas: mesas contra la pared (quien trabaja mira a su tabla), dónde te paras al entrar y al salir, y cuánto te vuelves hacia las mesas */
export const SALAS={caida:{mesa:'claude',nombre:'La sala de la caída',corto:'La caída',mesas:mesas(3,[-10.1,-12.6,-15.1,-17.6]),entra:{x:.8,z:-9.0,g:Math.PI},gira:.62,sale:[0,-4.6,0]},isla:{mesa:'isla',nombre:'La sala de la isla',corto:'La isla',mesas:mesas(3.75,[-10.1,-12.6,-18.4,-20.9],este),entra:este(0,-10.1,Math.PI),gira:0,sale:[1.6,EZ,-Math.PI/2]},lucha:{mesa:'lucha',nombre:'La sala de la lucha',corto:'La lucha',mesas:mesas(3.75,[-10.1,-12.6,-18.4,-20.9],oeste),entra:oeste(0,-10.1,Math.PI),gira:0,sale:[-1.6,EZ,Math.PI/2]}};
/** las puertas cerradas del vestíbulo: cuatro al oeste y cuatro al este */
export const PUERTAS=[[-1,-5.9],[1,-5.9],[-1,-2.9],[1,-2.9],[-1,3.1],[1,3.1],[-1,6.1],[1,6.1]].map(([l,z])=>({x:l*X,z,g:-l*Math.PI/2,puerta:true,l:'entrada'}));export const PUERTA_ISLA={x:X,z:EZ};export const PUERTA_LUCHA={x:-X,z:EZ};
/** los letreros de la fachada: a qué tema lleva cada uno */
export const LETREROS=[['d-mov','Movimientos',-10.9,4.64,8.2],['d-isla','La isla',10.9,4.64,8.2],['d-historia','Historia',-8.65,10.39,2.9],['d-sonido','Sonido',8.65,10.39,2.9],['d-lucha','La lucha',-7.85,15.84,-5.1],['d-monstruos','Monstruos',7.85,15.84,-5.1]];
export const donde=(x,z)=>x>X+.2?'isla':x<-X-.2?'lucha':z<Z0-.15?'caida':z>Z1+.2?'fuera':'entrada';
/** ¿se ve ese suelo desde aquí sin una pared en medio? de un sitio a otro solo se pasa por el hueco de la puerta */
export const seVe=(ax,az,bx,bz)=>{const a=donde(ax,az),b=donde(bx,bz);if(a===b)return true;const cz=(z,m)=>{if((az-z)*(bz-z)>=0)return true;const k=(z-az)/(bz-az);return Math.abs(ax+(bx-ax)*k)<m},cx=x=>{if((ax-x)*(bx-x)>=0)return true;const k=(x-ax)/(bx-ax);return Math.abs(az+(bz-az)*k-EZ)<.78};return cz(Z0-.15,1.45)&&cz(Z1+.2,1.8)&&cx(X+.2)&&cx(-X-.2)};
const PU=Object.values(PUESTOS).filter(p=>!p.solo),RED=[[-2.07,-7.32,.3],[2.07,-7.32,.3],[-2.35,7.35,.36],[2.35,7.35,.36],[-3.4,12.6,.5],[3.4,12.6,.5],...[-4.5,-2.35,2.35,4.5].map(x=>[x,11.3,.45]),...[-4.4,-1.4,1.6,4.6].flatMap(z=>[[-4.8,z,.24],[4.8,z,.24]]),...PU.map(p=>[...en(p,p.peana*1.62,.12),.3]),...[-1.5,-.75,0,.75,1.5].map(u=>[...en(PUESTOS.barco,u,-1.4),.35])];
const cerca=(x,z,r)=>{for(const[a,b,c]of RED)if((x-a)**2+(z-b)**2<(c+r)**2)return true;return false};
export const ocupa=(x,z,r=.22)=>{
 if(x>X-.1-r&&Math.abs(z-EZ)<.76-r&&x<X+1)return false;/* la puerta de la isla */
 if(x>X){const u=z-EZ,d=X+Z0-x;return d>SA-.12-r||d<-22.3+r||Math.abs(u)>2.05-r||Math.abs(u)<1.12+r&&Math.abs(d+15.5)<1.12+r}
 if(x<-X+.1+r&&Math.abs(z-EZ)<.76-r&&x>-X-1)return false;/* la puerta de la lucha */
 if(x<-X){const u=EZ-z,d=x+X+Z0;return d>SA-.12-r||d<-22.3+r||Math.abs(u)>2.05-r||Math.hypot(u,d+15.5)<1.15+r}
 if(z<Z0+.4+r&&Math.abs(x)<1.42-r&&z>SA-.4)return false;/* la de la caída */
 if(z<SA)return Math.abs(x)>1.3-r||z<-19+r||z>SA-.15-r&&Math.abs(x)>1.42-r;
 if(z>Z1-.35){if(z<Z1+.45+r&&Math.abs(x)>1.75-r||z<Z1+4&&Math.abs(x)>4.7-r||Math.abs(x)>9||z>26.4)return true}else if(Math.abs(x)>X-.1-r||z<Z0+.4+r)return true;
 for(const p of PU){const a=x-p.x,b=z-p.z,u=Math.cos(p.g)*a-Math.sin(p.g)*b,d=Math.sin(p.g)*a+Math.cos(p.g)*b;if(Math.abs(u)<(d>-.9?1.1:1.75)+r&&d>-1.65-r&&d<.5+r)return true}return cerca(x,z,r)};
export const LIBRE={ocupa:(x,z)=>ocupa(x,z,.12),fuera:(x,z)=>z<-20||z>27.5||x>21||x<-21,alto:()=>0};
export const camino=rutas(ocupa,21,-19.6,27);
const CLARO=1.22,FK=2.2;
/** abre el hueco de la puerta oeste en sala.glb si aún no se ha horneado con Blender */
function abrePuertaOeste(escena,fuera){
 const vA=new T.Vector3(),vB=new T.Vector3(),vC=new T.Vector3(),enHueco=v=>v.x>-5.22&&v.x<-4.91&&v.y>-.05&&v.y<2.46&&v.z>EZ-.79&&v.z<EZ+.79;
 escena.traverse(o=>{if(!o.isMesh||fuera[o.name]||!o.geometry?.attributes?.position||o.geometry.type==='SphereGeometry')return;const g=o.geometry,pos=g.attributes.position,idx=g.index;o.updateMatrixWorld(true);const mw=o.matrixWorld;
  if(idx){const arr=idx.array,keep=[];let quita=0;for(let i=0;i<arr.length;i+=3){vA.fromBufferAttribute(pos,arr[i]).applyMatrix4(mw);vB.fromBufferAttribute(pos,arr[i+1]).applyMatrix4(mw);vC.fromBufferAttribute(pos,arr[i+2]).applyMatrix4(mw);if(enHueco(vA)&&enHueco(vB)&&enHueco(vC))quita++;else keep.push(arr[i],arr[i+1],arr[i+2])}if(quita){g.setIndex(keep);g.computeBoundingSphere()}}
  else{const keep=[];let quita=0;for(let i=0;i<pos.count;i+=3){vA.fromBufferAttribute(pos,i).applyMatrix4(mw);vB.fromBufferAttribute(pos,i+1).applyMatrix4(mw);vC.fromBufferAttribute(pos,i+2).applyMatrix4(mw);if(enHueco(vA)&&enHueco(vB)&&enHueco(vC))quita++;else keep.push(i,i+1,i+2)}if(quita){g.setIndex(keep);g.computeBoundingSphere()}}
 });
}
/** sala oeste provisional con luz en tiempo real (se oculta sola cuando sala.glb ya traiga la sala horneada) */
async function salaLuchaProvisional(piedra,aniso){
 const cg=new T.TextureLoader(),tx=(f,rep=1)=>cg.loadAsync(piedra+f+'.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/rep,1/rep);t.anisotropy=aniso;return t});
 const [tSuelo,tMuro,tMarmol,tMadera,tGreca]=await Promise.all([tx('suelo',3.2),tx('muro',3),tx('marmol',2),tx('madera',1.6),tx('greca',.24)]);
 // textura sutil de arena rastrillada para el círculo central
 const ac=document.createElement('canvas');ac.width=ac.height=256;const ax=ac.getContext('2d');ax.fillStyle='#d5ae78';ax.fillRect(0,0,256,256);
 for(let r=12;r<126;r+=10){ax.strokeStyle=r%20?'rgba(155,112,62,.25)':'rgba(248,224,180,.26)';ax.lineWidth=3;ax.beginPath();ax.arc(128,128,r,0,7);ax.stroke()}
 for(let i=0;i<600;i++){ax.fillStyle=i%2?'rgba(120,86,48,.16)':'rgba(255,238,200,.18)';ax.fillRect((i*97)%256,(i*53)%256,2,2)}
 const tArena=new T.CanvasTexture(ac);tArena.colorSpace=T.SRGBColorSpace;tArena.anisotropy=aniso;
 const em={emissive:'#261d14',emissiveIntensity:.24};
 const M={
  suelo:new T.MeshStandardMaterial({map:tSuelo,color:'#f6ecda',roughness:.76,metalness:.03,...em}),
  muro:new T.MeshStandardMaterial({map:tMuro,color:'#faf1e0',roughness:.86,metalness:.02,...em}),
  rojo:new T.MeshStandardMaterial({map:tMuro,color:'#a83c2a',roughness:.84,metalness:.03,emissive:'#280d08',emissiveIntensity:.22}),
  ia1:new T.MeshStandardMaterial({map:tMuro,color:'#c25d3e',roughness:.82,metalness:.03,emissive:'#2e140c',emissiveIntensity:.22}),
  marmol:new T.MeshStandardMaterial({map:tMarmol,color:'#f7f1e6',roughness:.54,metalness:.05,...em}),
  madera:new T.MeshStandardMaterial({map:tMadera,color:'#a87446',roughness:.80,metalness:.04,emissive:'#21140b',emissiveIntensity:.20}),
  techo:new T.MeshStandardMaterial({map:tMadera,color:'#bd9260',roughness:.84,metalness:.02,...em}),
  greca:new T.MeshStandardMaterial({map:tGreca,color:'#f7eee0',roughness:.80,metalness:.04,...em}),
  oro:new T.MeshStandardMaterial({color:'#e4ae50',roughness:.34,metalness:.55,emissive:'#382508',emissiveIntensity:.25}),
  bronce:new T.MeshStandardMaterial({color:'#b57636',roughness:.30,metalness:.66,emissive:'#2b1908',emissiveIntensity:.22}),
  hierro:new T.MeshStandardMaterial({color:'#c6ccd2',roughness:.26,metalness:.76,emissive:'#1c2024',emissiveIntensity:.20}),
  cuero:new T.MeshStandardMaterial({color:'#623922',roughness:.88,metalness:.05}),
  papiro:new T.MeshStandardMaterial({color:'#ebd3a0',roughness:.9,metalness:.0,...em}),
  arena:new T.MeshStandardMaterial({map:tArena,color:'#ecc88f',roughness:.94,metalness:.0,...em}),
  barro:new T.MeshStandardMaterial({color:'#b05b38',roughness:.84,metalness:.04}),
  hoja:new T.MeshStandardMaterial({color:'#3e703a',roughness:.84,metalness:.02})
 };
 // grupo raíz en coordenadas locales de la sala (como oficina3d.py: z de SA=-8.15 a SB=-23.4, x de -RI a +RI) girado con gira(-X, EZ, -1)
 const G=new T.Group();G.position.set(-X-Z0,0,EZ);G.rotation.y=Math.PI/2;
 const caja=(x0,x1,y0,y1,z0,z1,m,p=G)=>{const o=new T.Mesh(new T.BoxGeometry(Math.abs(x1-x0),Math.abs(y1-y0),Math.abs(z1-z0)),M[m]);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);p.add(o);return o};
 const cyl=(r0,r1,h,x,y,z,m,seg=20,p=G)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r0,h,seg),M[m]);o.position.set(x,y+h/2,z);p.add(o);return o};
 const RI=3.75,FI=-23.4,SH=4.1,DL=.78,HL=2.45,hs=1.35,TI=-15.5,MI=[-10.1,-12.6,-18.4,-20.9];
 // suelo y alfombra central con cenefa de oro
 const pisoGeo=new T.PlaneGeometry(RI*2,Math.abs(FI-(Z0+.15)));{const u=pisoGeo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*RI*2,u.getY(i)*Math.abs(FI-(Z0+.15)))}
 const piso=new T.Mesh(pisoGeo,M.suelo);piso.rotation.x=-Math.PI/2;piso.position.set(0,.002,(FI+Z0+.15)/2);G.add(piso);
 caja(-.8,.8,0,.008,FI+.5,Z0+.3,'ia1');for(const l of[-1,1])caja(Math.min(l*.8,l*.9),Math.max(l*.8,l*.9),0,.012,FI+.5,Z0+.3,'oro');
 // muros: fondo, laterales y pared de entrada con el hueco abierto
 const TR=[[0,.95,'rojo'],[.95,3.1,'muro'],[3.1,3.35,'greca'],[3.35,SH,'muro']];
 for(const[y0,y1,m]of TR){
  caja(-RI,RI,y0,y1,FI-.08,FI,m);
  for(const l of[-1,1])caja(l>0?RI:-RI-.08,l>0?RI+.08:-RI,y0,y1,FI,SA,m);
  if(y1<=HL){caja(-RI,-DL,y0,y1,SA,SA+.08,m);caja(DL,RI,y0,y1,SA,SA+.08,m)}
  else if(y0<HL){caja(-RI,-DL,y0,HL,SA,SA+.08,m);caja(DL,RI,y0,HL,SA,SA+.08,m);caja(-RI,RI,HL,y1,SA,SA+.08,m)}
  else caja(-RI,RI,y0,y1,SA,SA+.08,m);
 }
 // zócalos y molduras de mármol
 for(const l of[-1,1]){caja(Math.min(l*RI,l*(RI-.06)),Math.max(l*RI,l*(RI-.06)),.93,1.0,FI,SA,'marmol');caja(Math.min(l*RI,l*(RI-.09)),Math.max(l*RI,l*(RI-.09)),0,.15,FI,SA,'marmol')}
 // paso del umbral (une x=-5 del vestíbulo con SA=-8.15 de la sala)
 for(const l of[-1,1])caja(Math.min(l*DL,l*(DL+.18)),Math.max(l*DL,l*(DL+.18)),0,HL+.18,SA,Z0+.06,'marmol');
 caja(-DL,DL,HL,HL+.18,SA,Z0+.06,'marmol');
 // techo con lucernario central y vigas de madera
 const za=FI+1.7,zb=-9.6;
 for(const[x0,x1,z0,z1]of[[-RI,-hs,FI,SA],[hs,RI,FI,SA],[-hs,hs,FI,za],[-hs,hs,zb,SA]])caja(x0,x1,SH,SH+.12,z0,z1,'techo');
 for(const[x0,x1,z0,z1]of[[-hs-.14,-hs+.03,za-.14,zb+.14],[hs-.03,hs+.14,za-.14,zb+.14],[-hs,hs,za-.14,za+.03],[-hs,hs,zb-.03,zb+.14]])caja(x0,x1,SH-.26,SH+.18,z0,z1,'marmol');
 for(let z=FI+.5;z<=SA-.4;z+=1.2)for(const l of[-1,1])caja(Math.min(l*hs,l*RI),Math.max(l*hs,l*RI),SH-.18,SH,z-.07,z+.07,'madera');
 // ocho escritorios contra las paredes
 const esc=(cx,cz,g,k)=>{const eg=new T.Group();eg.position.set(cx,0,cz);eg.rotation.y=g;G.add(eg);
  const w=.86,h=.484,cy=1.86,gr=.05;
  for(const[a0,a1,y0,y1]of[[-w-gr,-w,-h-gr,h+gr],[w,w+gr,-h-gr,h+gr],[-w,w,h,h+gr],[-w,w,-h-gr,-h]])caja(a0,a1,cy+y0,cy+y1,0,.09,'oro',eg);
  caja(-.96,.96,2.46,2.84,0,.12,'madera',eg);
  caja(-1.0,1.0,.70,.76,.04,.82,'madera',eg);
  for(const l of[-1,1])caja(Math.min(l*.90,l*.96),Math.max(l*.90,l*.96),0,.70,.1,.76,'marmol',eg);
  caja(-.90,.90,.12,.70,.1,.14,'ia1',eg);
  const lados=k===0?[-1,1]:g<0?[1]:[-1];
  for(const l of lados){caja(l*1.25-.09,l*1.25+.09,0,1.18,0,1.0,'muro',eg);caja(l*1.25-.12,l*1.25+.12,1.18,1.25,0,1.04,'marmol',eg)}
  cyl(.19,.17,.08,0,0,1.38,'madera',14,eg);cyl(.05,.05,.28,0,.08,1.38,'madera',10,eg);cyl(.2,.2,.08,0,.36,1.38,'madera',14,eg);
  caja(.38,.80,.762,.774,.34,.66,'ia1',eg);caja(.40,.78,.774,.788,.36,.64,'papiro',eg);caja(-.2,.2,.762,.782,.38,.64,'papiro',eg);
 };
 MI.forEach((z,i)=>{esc(-RI,z,Math.PI/2,i);esc(RI,z,-Math.PI/2,i)});
 // pantalla grande del fondo, columnas y macetas
 const w=1.62,h=.911,cy=1.98,gr=.08;
 for(const[a0,a1,y0,y1]of[[-w-gr,-w,-h-gr,h+gr],[w,w+gr,-h-gr,h+gr],[-w,w,h,h+gr],[-w,w,-h-gr,-h]])caja(a0,a1,cy+y0,cy+y1,FI,FI+.12,'oro');
 caja(-1.75,1.75,3.12,3.5,FI,FI+.14,'madera');
 for(const l of[-1,1]){const u=l*2.15;caja(u-.2,u+.2,0,.12,FI+.05,FI+.45,'marmol');cyl(.15,.115,3.42,u,.12,FI+.25,'marmol',18);caja(u-.2,u+.2,3.54,SH,FI+.05,FI+.45,'marmol');
  for(const[mx,mz,mk]of[[l*2.68,FI+.62,.8],[l*2.55,SA-.45,.75]]){cyl(.18*mk,.30*mk,.52*mk,mx,0,mz,'barro',14);const cop=new T.Mesh(new T.DodecahedronGeometry(.32*mk,1),M.hoja);cop.position.set(mx,.72*mk,mz);G.add(cop)}
 }
 // ---------- círculo de arena con escudo y espada en su soporte, en medio ----------
 const ar=new T.Group();ar.position.set(0,0,TI);G.add(ar);
 // bordillo de mármol y aro dorado
 const bord=new T.Mesh(new T.RingGeometry(1.03,1.15,40).rotateX(-Math.PI/2),M.marmol);bord.position.y=.14;ar.add(bord);
 const bordExt=new T.Mesh(new T.CylinderGeometry(1.15,1.17,.14,40,1,true),M.marmol);bordExt.position.y=.07;ar.add(bordExt);
 const bordInt=new T.Mesh(new T.CylinderGeometry(1.03,1.03,.05,40,1,true),M.marmol);bordInt.position.y=.115;ar.add(bordInt);
 const aro=new T.Mesh(new T.TorusGeometry(1.04,.016,10,40).rotateX(Math.PI/2),M.oro);aro.position.y=.142;ar.add(aro);
 // arena compacta
 const sueloArena=new T.Mesh(new T.CylinderGeometry(1.03,1.03,.11,40),M.arena);sueloArena.position.y=.055;ar.add(sueloArena);
 // soporte de madera y bronce en el centro
 const sop=new T.Group();sop.position.y=.11;ar.add(sop);
 cyl(.32,.28,.09,0,0,0,'marmol',20,sop);
 caja(-.26,.26,.09,.15,-.14,.14,'madera',sop);
 caja(-.06,.06,.15,1.08,-.05,.05,'madera',sop);
 caja(-.26,.26,.76,.83,-.05,.05,'madera',sop);
 for(const l of[-1,1])caja(l*.24-.03,l*.24+.03,.76,.90,-.04,.04,'bronce',sop);
 // escudo redondo griego (aspis) apoyado en el soporte
 const escu=new T.Group();escu.position.set(-.09,.62,.11);escu.rotation.set(-.18,.22,0);sop.add(escu);
 M.bronce.side=T.DoubleSide;
 const copa=new T.Mesh(new T.SphereGeometry(.415,32,16,0,Math.PI*2,0,Math.PI/2),M.bronce);copa.rotation.x=Math.PI/2;copa.scale.set(1,.24,1);escu.add(copa);
 const env=new T.Mesh(new T.CircleGeometry(.41,32),M.madera);env.rotation.y=Math.PI;env.position.z=-.005;escu.add(env);
 const bordeEsc=new T.Mesh(new T.TorusGeometry(.41,.03,12,32),M.oro);escu.add(bordeEsc);
 const umbo=new T.Mesh(new T.SphereGeometry(.10,18,10),M.oro);umbo.scale.set(1,1,.45);umbo.position.z=.098;escu.add(umbo);
 const blason=new T.Mesh(new T.RingGeometry(.17,.23,28),M.rojo);blason.position.z=.094;escu.add(blason);
 // espada griega (xiphos) en el soporte, junto al escudo
 const esp=new T.Group();esp.position.set(.26,.72,.02);esp.rotation.set(.08,-.15,-.16);sop.add(esp);
 const hoja=new T.Mesh(new T.BoxGeometry(.055,.68,.012),M.hierro);hoja.position.y=-.10;esp.add(hoja);
 const punta=new T.Mesh(new T.ConeGeometry(.039,.14,4),M.hierro);punta.rotation.set(Math.PI,Math.PI/4,0);punta.scale.set(1,1,.25);punta.position.y=-.51;esp.add(punta);
 const nervio=new T.Mesh(new T.BoxGeometry(.012,.64,.018),M.oro);nervio.position.y=-.08;esp.add(nervio);
 const guarda=new T.Mesh(new T.BoxGeometry(.16,.028,.036),M.bronce);guarda.position.y=.24;esp.add(guarda);
 const puno=new T.Mesh(new T.CylinderGeometry(.018,.021,.15,10),M.cuero);puno.position.y=.33;esp.add(puno);
 const pomo=new T.Mesh(new T.SphereGeometry(.032,12,10),M.oro);pomo.position.y=.42;esp.add(pomo);
 // luz provisional cálida para que se vea bien sin hornear en Blender
 for(const[lx,ly,lz,en_,dist]of[[0,3.6,-11.2,24,16],[0,3.7,TI,28,17],[0,3.6,-19.8,24,16]]){const pl=new T.PointLight('#ffe4bc',en_,dist,1.3);pl.position.set(lx,ly,lz);G.add(pl)}
 return G;
}
export const sala=(piedra,obra)=>{const f=pinta(piedra,{obra,alto:alt,agua:false,claro:[0,-.8,1.7,4.4,4.7],dos:true,claridad:CLARO,colores:{ia1:'#b2563c',ia2:'#1d7566',ia3:'#36609f',ia4:'#7a4f86',cera:'#2a2622',papiro:'#d8bd86',arena:'#cfa874',bronce:'#8a5a2a'}});
 return Object.assign(async c=>{const[M,g,t]=await Promise.all([f(c),new GLTFLoader().loadAsync(obra+'fuera.glb'),new T.TextureLoader().loadAsync(obra+'fuera.webp')]);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=c.aniso;t.needsUpdate=true;M.fuera={};const L=[];g.scene.traverse(o=>{if(o.isMesh)L.push(o)});for(const o of L){const v=o.geometry.attributes.color;o.material=new T.MeshBasicMaterial(v?{vertexColors:true,side:2}:{map:t,side:2});o.material.color.setScalar(v?3.9*CLARO:FK*CLARO);M.fuera[o.name]=o}M.e.add(g.scene);
  // si sala.glb aún no tiene horneada la sala oeste, abrimos su puerta y montamos la sala provisional
  const bPiso=new T.Box3();for(const o of M.piso)bPiso.expandByObject(o);
  if(bPiso.min.x>-7){abrePuertaOeste(M.e,M.fuera);M.luchaProv=await salaLuchaProvisional(piedra,c.aniso);M.e.add(M.luchaProv)}
  return M},f)};
