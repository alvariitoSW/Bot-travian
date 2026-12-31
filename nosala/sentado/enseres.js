// Lo que queda de quien vivió dentro: el esqueleto sentado, la bocina, la cama, los cuencos, la muñeca, las lámparas de ofrenda. Bultos fundidos; todo por código.
import {talla} from './estatua.js';import {cl,lp,fb,ss} from '../terreno.js';import * as I from './interior.js';
const H=Math.hypot,{abs,max,min,sin,cos,PI}=Math,sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)};
const ca=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2||1));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
const el=(p,c,r)=>{const q=[(p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]];return(H(...q)-1)*min(...r)};
const hu=(p,a,b,r)=>min(ca(p,a,b,r),H(p[0]-a[0],p[1]-a[1],p[2]-a[2])-r*1.75,H(p[0]-b[0],p[1]-b[1],p[2]-b[2])-r*1.7); // un hueso con sus dos cabezas
/** esqueleto sentado con las piernas cruzadas y las manos en las rodillas: la postura del gigante. Mira a +z */
export function huesos(p){const m=[abs(p[0]),p[1],p[2]],s=p[0]>0;let d=1;
 // piernas cruzadas
 d=min(d,hu(m,[.09,.13,-.10],[.36,.17,.20],.017));d=min(d,hu(s?[p[0],p[1],p[2]]:[-p[0],p[1]-.035,p[2]-.03],[.36,.15,.20],[-.02,.055,.29],.014));d=min(d,ca(m,[.03,.045,.30],[.12,.03,.37],.018,.012));
 // pelvis y espalda, algo vencida
 d=min(d,max(el(m,[.085,.19,-.12],[.075,.085,.055]),-el(m,[.075,.205,-.085],[.05,.055,.04])));
 for(let i=0;i<14;i++){const t=i/13,y=.20+t*.40,z=-.135+.055*sin(t*2.6)*.6+t*t*.055;d=min(d,el(p,[.012*sin(t*3),y,z],[.021,.0125,.021]))}
 // costillas: aros caídos por delante
 for(let i=0;i<8;i++){const y=.335+i*.030,r=.105+.022*sin(i/7*PI),q=[m[0]/r,(p[2]+.045)/(r*.78)],a=Math.atan2(q[0],-q[1]),R=H(...q);if(a>2.55)continue;const dy=p[1]-(y-.035*(1-cos(a))*.75);d=min(d,H((R-1)*r*.85,dy)-.0058)}
 d=min(d,max(ca(p,[0,.40,.045],[0,.53,.03],.011),0-1));
 // hombros y brazos
 d=min(d,ca(m,[.02,.565,.025],[.155,.575,-.055],.0075));d=min(d,max(max(el(m,[.105,.50,-.130],[.050,.080,.010]),(m[0]-.105)*.8+(.50-m[1])*.55-.025),-1));
 d=min(d,hu(m,[.175,.555,-.06],[.235,.315,-.03],.0125));d=min(d,hu(m,[.235,.315,-.03],[.315,.225,.155],.0085));
 // manos sobre las rodillas; a la derecha le falta la punta del corazón
 for(let i=0;i<4;i++){const x=.295+i*.020,L=(!s&&i===1)?.030:.060;d=min(d,ca(m,[.312,.222,.165],[x,.215,.205],.005));d=min(d,ca(m,[x,.215,.210],[x+.003,.195,.210+L],.0052,.0042))}
 // cráneo, vencido hacia delante
 {const c=[p[0],p[1]-.70,p[2]-.0],k=.20,y=c[1]*cos(k)-c[2]*sin(k)*-1,z=c[2]*cos(k)-c[1]*sin(k),q=[abs(c[0]-.01),y,z];let h=el(q,[0,.035,-.015],[.070,.078,.092]);h=sm(h,el(q,[0,-.030,.045],[.046,.050,.045]),.02);h=sm(h,ca(q,[.045,-.005,.050],[.060,-.005,.0],.010),.008);h=max(h,-el(q,[.029,.005,.080],[.0195,.018,.026]));h=max(h,-el(q,[0,-.024,.092],[.0105,.017,.018]));h=max(h,-(abs(y+.0565)-.0022-(z<.05?0:0)));if(z>.055&&y<-.045&&y>-.072)h-=.0012*sin(q[0]*420);h=min(h,ca(q,[.050,-.045,.0],[.018,-.085,.066],.0105,.012));d=min(d,h)}
 return d}
/** el manto que le queda: cae por la espalda y un hombro */
export const manto=p=>{const y=p[1],an=Math.atan2(p[0],-(p[2]+.03));let c=el(p,[0,.40,-.06],[.215,.30,.135]);c=sm(c,ca([abs(p[0]),y,p[2]],[.03,.60,-.055],[.17,.575,-.06],.040,.045),.06);c=sm(c,el(p,[.02,.02,-.13],[.36,.13,.24]),.12);c+=(.012*sin(an*13+2*sin(y*7))+.006*sin(an*31+y*20))*ss(.62,.40,y);let q=abs(c-.018)-.0062;const bo=.05*sin(p[0]*17+y*9)+.03*sin(y*31+p[0]*40);q=max(q,(p[2]-(-.02+(p[0]>0?.10*ss(.25,.55,y):-.05*ss(.2,.5,y))+bo*.6))*.7);q=max(q,(y-.625-(p[0]>0?.03:-.03))*.8);q=max(q,-y);q=max(q,(.075-H((p[0]+.12)*.8,(y-.30)*.7,(p[2]+.2)*.2))*.6);return q};
export const cuenco=p=>max(max(el(p,[0,.075,0],[.088,.078,.088]),-el(p,[0,.098,0],[.074,.070,.074])),p[1]-.083);
export const lampara=p=>{let d=max(max(el(p,[0,.030,0],[.056,.034,.056]),-el(p,[0,.054,0],[.042,.026,.042])),p[1]-.046);return min(d,max(max(ca(p,[.035,.030,0],[.078,.038,0],.018,.013),-ca(p,[.03,.052,0],[.09,.054,0],.010)),p[1]-.050))};
export const tinaja=p=>{const y=p[1],r=H(p[0],p[2]);let d=el(p,[0,.27,0],[.225,.27,.225]);d=sm(d,max(r-.10,abs(y-.55)-.055),.05);d=min(d,H(r-.108,(y-.598))-.018);d=max(d,-ca(p,[0,.50,0],[0,.75,0],.078));return max(d,-y)+.0025*sin(y*150)*ss(.38,.34,abs(y-.05))};
/** bocina de bronce: metro y medio, boca de campana */
export const bocina=p=>{const R=x=>{const t=cl((x+.55)/1.1);return .017+.012*t+.12*Math.pow(t,7)},t=cl((p[0]+.55)/1.1),q=H(p[1]-.05*t*t,p[2]);let d=max((q-R(p[0]))*(t>.8?.6:1),abs(p[0])-.55);if(p[0]>.36)d=max(d,-(q-R(p[0])+.021)*.6);for(const a of[-.50,-.2,.15])d=min(d,H(p[0]-a,q-R(a))-.007);return d};
/** la muñeca: un palo, trapo y pelo de esparto */
export const muneca=p=>{const m=[abs(p[0]),p[1],p[2]];let d=el(p,[0,.185,0],[.030,.034,.028]);d=sm(d,ca(p,[0,.06,0],[0,.15,0],.034,.020),.012);d=sm(d,ca(p,[0,.005,0],[0,.06,0],.052,.032),.015);d=sm(d,ca(m,[.015,.135,0],[.072,.095,.012],.012,.009),.006);return d+.0016*sin(p[1]*260)*ss(.145,.13,p[1])};
export const estera=p=>{const d=[abs(p[0])-.40,abs(p[1]-.02-.012*sin(p[2]*5)*sin(p[0]*4))-.012,abs(p[2])-.88];return H(...d.map(v=>max(v,0)))+min(max(...d),0)-.006+.003*sin(p[0]*150)*sin(p[2]*90)};
export const manta=p=>{const d=[abs(p[0]-.03*sin(p[2]*7))-.30,abs(p[1]-.075)-.045-.012*sin(p[0]*19+p[2]*3),abs(p[2])-.23];return H(...d.map(v=>max(v,0)))+min(max(...d),0)-.02};
export const estaca=p=>ca(p,[0,0,0],[.0,.10,.42],.032,.026)+.003*sin(p[2]*80);
export const concha=p=>{const a=Math.atan2(p[0],p[2]),r=H(p[0],p[2]);return max(abs(el(p,[0,0,0],[.045,.022,.040]))-.003,-p[1])+.0012*sin(a*22)*ss(0,.02,r)};
export const taba=p=>max(sm(ca(p,[-.012,.010,0],[.012,.010,0],.010),el(p,[0,.010,0],[.011,.013,.009]),.004),-1);
const T=(f,c,paso)=>talla(f,c,paso*(f===huesos?1.25:f===lampara?2:f===manto?2.4:1.6));
/** lo pone todo. M = lo que devuelve dentro.js. pin: p => altura del suelo */
export function pon(M,{atada=true}={}){const{cosa,T:Th}=M,su=(x,z,y0)=>{let y=y0+.6;while(y>y0-1.2&&I.piedra([x,y,z],'lengua')>.015)y-=Math.max(.006,I.piedra([x,y,z],'lengua')*.6);return y};
 const B='#b9a888',BA='#a4603a',TE='#6e2f28',MA='#6b4a2e',ES='#b59a62';
 // el último: en el mirador, mirando al mar
 {const x=14.75,z=-25.35,g=Math.atan2(.82,-.57),y=su(x,z,19.2);cosa(T(huesos,[-.40,.40,.0,.82,-.24,.42],.0085),'#cdbd9c',[x,y,z],g);cosa(T(manto,[-.44,.44,-.01,.70,-.44,.16],.0085),TE,[x,y,z],g,{});M.ultimo=[x,y,z,g];
  cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),BA,[x-.30,su(x-.30,z+.50,19.2),z+.50],0)}
 // el cuarto
 {const y=su(13.35,-26.3,10.6);cosa(T(estera,[-.45,.45,-.02,.07,-.93,.93],.018),ES,[13.3,y,-26.25],.05);cosa(T(manta,[-.4,.4,-.0,.18,-.3,.3],.014),TE,[13.3,y+.02,-26.75],.2);
  cosa(T(tinaja,[-.28,.28,-.01,.64,-.28,.28],.016),BA,[10.55,su(10.55,-26.7,10.6),-26.7],1);cosa(T(tinaja,[-.28,.28,-.01,.64,-.28,.28],.016),'#8d5232',[11.05,su(11.05,-26.95,10.6),-26.95],2);
  cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),BA,[12.45,su(12.45,-25.7,10.6),-25.7],0);cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),'#7d4a30',[12.65,su(12.65,-25.45,10.6)+.035,-25.45],0,{rx:PI*.94});
  cosa(T(bocina,[-.6,.6,-.17,.24,-.17,.17],.0062),'#b98a3c',[12.4,su(12.4,-23.2,10.95)+.13,-23.12],.0,{rug:.38,met:1,k:'metal'})}
 // el escondite
 {const y=su(-9.55,-24.35,10.6);cosa(T(muneca,[-.1,.1,-.06,.24,-.07,.07],.006),'#9a7b52',[-9.55,y+.06,-24.35],1.2,{rx:-.25});for(const[a,b,c]of[[-9.25,-24.05,0],[-9.18,-24.13,1],[-9.32,-24.17,2.2]])cosa(T(taba,[-.03,.03,-.005,.03,-.02,.02],.004),'#cdbd9c',[a,su(a,b,10.6),b],c);cosa(T(concha,[-.06,.06,-.01,.03,-.05,.05],.004),'#d8c3a8',[-9.45,su(-9.45,-24.75,10.6),-24.75],.7)}
 // lámparas de ofrenda, a los pies del gigante: las trajo la gente de la ciudad
 {const t=T(lampara,[-.07,.10,-.01,.06,-.07,.07],.009),n=130,m=cosa(t,BA,[0,0,0],0,{n}),q=new Th.Object3D();let s=11;const az=()=>(s=(s*16807)%2147483647)/2147483647;const L=[];let i=0,vu=0;while(i<n&&vu++<900){const f=az(),x=-2.9+(az()+az()-1)*4.6,z=-20.9+f*f*2.6;if(L.some(a=>H(a[0]-x,a[1]-z)<.14))continue;L.push([x,z]);const y=su(x,z,2.6);q.position.set(x,y-.004,z);const ca=az()<.18;q.rotation.set(ca?2.4:(az()-.5)*.2,az()*6.3,0);q.scale.setScalar(.85+az()*.5);q.updateMatrix();m.setMatrixAt(i++,q.matrix)}m.count=i;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}
 // las sogas
 cosa(T(estaca,[-.06,.06,-.06,.17,-.06,.48],.012),MA,[10.35,11.75,-25.05],-PI/2);
 const S=I.SOGA,pan=(a,b,h,n=6)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return a.map((v,k)=>v+(b[k]-v)*t-(k===1?h*4*t*(1-t):0))});
 const lazo=[],suelta=[];const X=S.boca[0],vu=(dy,dz=0)=>[[X+.90,11.93+dy*.3,-25.22],[X+.62,11.93+dy*.7,-24.86+dz],[X+.32,11.93+dy,-24.62+dz],[X,11.93+dy,-24.555+dz],[X-.32,11.93+dy,-24.62+dz],[X-.62,11.93+dy*.7,-24.86+dz],[X-.90,11.93+dy*.3,-25.22]];
 lazo.push(M.soga([[10.02,11.84,-25.05],...pan([9.6,11.95,-25.08],S.agujero,.0,2),...pan(S.agujero,vu(.07)[0],.12,8).slice(1),...vu(.07).slice(1),...pan(vu(.07)[6],S.anilla,.03,4).slice(1)],.042));
 for(const d of[-.05,-.17])lazo.push(M.soga([[X+.93,11.95,-25.5],...vu(d,d<-.1?-.02:.01),[X-.93,11.95,-25.5]],.042)); // tres vueltas: le tapan la boca
 
 // al soltarla se corre dos metros y medio: el nudo gordo topa en el agujero del cuarto y la soga cuelga por delante del pecho. Tirando de ella se vuelve a atar
 const cae=k=>{const a=[S.agujero[0],S.agujero[1],S.agujero[2]],b=S.anilla;return[[10.02,11.84-.5*k,-25.05],[9.2,11.98,-25.1],a,...Array.from({length:17},(_,i)=>{const t=(i+1)/18,w=4*t*(1-t);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-3.6*k*w,a[2]+(b[2]-a[2])*t+w*lp(.45,2.3,Math.min(1,k*1.6))]}),b]};
 suelta.push(M.soga(cae(1),.042));let cay=null;
 /** la caída, de 0 (atada) a 1 (colgando): para el momento en que la sueltas */M.cae=k=>{for(const l of lazo)l.visible=k<=0;for(const l of suelta)l.visible=k>=1;if(cay){M.e.remove(cay);cay.geometry.dispose();cay=null}if(k>0&&k<1)cay=M.soga(cae(k),.042)};
 // la que baja al suelo, enrollada hasta que la echas
 const baja=M.soga([[-6.75,11.2,-24.4],[-6.75,10.7,-22.75],[-6.75,10.2,-22.3],[-6.75,7,-22.3],[-6.75,4,-22.3]],.05);baja.visible=false;M.echa=(v=true)=>baja.visible=v;
 // el tramo de la anilla a la losa se mueve con ella
 const tir=M.soga([[0,0,0],[.3,0,0],[.6,0,0],[1,0,0]],.055),LARGO=10.7;const tira=x=>{const a=S.anilla,b=[I.LENGUA.x+x-.60,10.6,I.LENGUA.z],l=H(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=x<-1.295?.06:Math.sqrt(max(.01,3*l*(LARGO-l)/8));tir.geometry.dispose();tir.geometry=new Th.TubeGeometry(new Th.CatmullRomCurve3(pan(a,b,h,14).map(p=>new Th.Vector3(...p))),60,.055,7)};
 M.desata=(v=true)=>{for(const l of lazo)l.visible=!v;for(const l of suelta)l.visible=v};M.desata(!atada);
 cosa(T(p=>H(H(p[1],p[2])-.10,p[0])-.017,[-.03,.03,-.13,.13,-.13,.13],.009),'#8a6a35',[S.anilla[0]+.0,S.anilla[1]-.02,S.anilla[2]],.5,{rug:.45,met:1,k:'metal'});
 const cu=[M.soga([...Array.from({length:26},(_,i)=>[I.LENGUA.x-.55-0+.02*sin(i),19.3+i*.2,I.LENGUA.z])],.06),M.soga([...Array.from({length:26},(_,i)=>[I.LENGUA.x+.55-0+.02*cos(i),19.3+i*.2,I.LENGUA.z])],.06)];
 /** corre la losa: x en metros desde su sitio */M.cuelga=x=>{M.cosas.lengua.position.x=x;for(const c of cu)c.position.x=x;tira(x)};
 M.cuelga(atada?-1.3:M.vaiven||0);

 // ---- DETALLE ARQUITECTÓNICO Y PARKOUR ESTILO UNCHARTED ----
 // 1. Dos braseros votivos de bronce a los pies del gigante + tambores de columna caídos en la arena
 const braseroG=new Th.CylinderGeometry(.34,.18,.42,10),braseroM=new Th.MeshStandardMaterial({color:'#6f532d',metalness:.78,roughness:.48});
 const brasaM=new Th.MeshStandardMaterial({color:'#3a1608',emissive:'#e85a14',emissiveIntensity:1.15,roughness:.9});
 const brasas=[];
 for(const[bx,bz]of[[-6.1,-19.1],[.25,-19.25]]){
  const by=su(bx,bz,2.6);
  const copa=new Th.Mesh(braseroG,braseroM);copa.position.set(bx,by+.42,bz);copa.castShadow=copa.receiveShadow=true;M.e.add(copa);
  const pie=new Th.Mesh(new Th.CylinderGeometry(.12,.22,.34,8),braseroM);pie.position.set(bx,by+.16,bz);M.e.add(pie);
  const carb=new Th.Mesh(new Th.SphereGeometry(.24,8,6),brasaM);carb.scale.set(1,.32,1);carb.position.set(bx,by+.58,bz);M.e.add(carb);
  const pt=new Th.PointLight('#ff7c2e',1.8,7.5,1.8);pt.position.set(bx,by+.92,bz);M.e.add(pt);
  brasas.push({carb,pt,ph:bx*1.7});
 }
 // tambores de columna arcaica acanalada medio enterrados en la arena de la sala
 const colG=new Th.CylinderGeometry(.42,.44,.86,14),colM=new Th.MeshStandardMaterial({color:'#967c5c',roughness:.92,metalness:0});
 for(const[cx,cz,rx,ry,rz]of[[-4.9,-15.2,.18,.4,1.38],[2.9,-16.8,1.42,.8,.22],[-1.1,-13.6,1.52,-.5,.12]]){
  const cy=su(cx,cz,2.8);const tambor=new Th.Mesh(colG,colM);tambor.position.set(cx,cy+.22,cz);tambor.rotation.set(rx,ry,rz);tambor.castShadow=tambor.receiveShadow=true;M.e.add(tambor);
 }
 // 2. Salientes de piedra tallada con veta de cal/desgaste claro (lectura visual natural de parkour sin carteles)
 const calM=new Th.MeshStandardMaterial({color:'#c9bba0',roughness:.95,metalness:0});
 const flojaM=new Th.MeshStandardMaterial({color:'#b49772',roughness:.96,metalness:0});
 const salientes=[
  {p:[-2.9,4.62,-21.74],s:[2.5,.11,.16],m:calM},       // borde del regazo
  {p:[-.85,7.35,-24.90],s:[1.02,.13,.22],m:calM},      // atajo parkour 1
  {p:[.30,8.65,-25.06],s:[1.10,.12,.22],m:flojaM},     // atajo parkour 2 (quebradizo)
  {p:[5.78,18.1,-20.7],s:[.16,.12,2.2],m:calM}         // canto mirador
 ];
 for(const q of salientes){
  const m=new Th.Mesh(new Th.BoxGeometry(...q.s),q.m);m.position.set(...q.p);m.receiveShadow=true;M.e.add(m);
 }
 // 3. Banderolas / telas votivas antiguas mecidas por la racha marina
 const telas=[];const telaM=new Th.MeshStandardMaterial({color:'#8b3828',roughness:.92,side:Th.DoubleSide});
 for(const[tx,ty,tz,w,h,rot]of[[-5.4,9.8,-22.2,.44,2.2,.25],[.8,10.2,-24.8,.38,1.9,-.18],[6.2,19.1,-21.6,.40,1.7,.6]]){
  const g=new Th.PlaneGeometry(w,h,2,7);g.translate(0,-h/2,0);
  const mesh=new Th.Mesh(g,telaM);mesh.position.set(tx,ty,tz);mesh.rotation.y=rot;M.e.add(mesh);
  telas.push({mesh,base:new Float32Array(g.attributes.position.array),ph:tx*.9});
 }
 // 4. Sistema dinámico de polvo de piedra y gravilla al agarrar, saltar, crujir o hacer rápel
 const NP=96,pPos=new Float32Array(NP*3),pVel=new Float32Array(NP*3),pVida=new Float32Array(NP);
 for(let i=0;i<NP;i++)pPos[i*3+1]=-999;
 const pGeo=new Th.BufferGeometry();pGeo.setAttribute('position',new Th.BufferAttribute(pPos,3));
 const pMat=new Th.PointsMaterial({color:'#d9c5a2',size:.11,transparent:true,opacity:.78,depthWrite:false});
 const pPts=new Th.Points(pGeo,pMat);pPts.frustumCulled=false;M.e.add(pPts);
 let pCur=0,tEn=0;
 M.polvo=(pos,n=10,fuerza=1)=>{
  if(!pos)return;
  for(let i=0;i<n;i++){
   const k=(pCur++)%NP,a=Math.random()*6.283,r=.08+Math.random()*.24;
   pPos[k*3]=pos[0]+cos(a)*r;pPos[k*3+1]=pos[1]+(Math.random()-.3)*.18;pPos[k*3+2]=pos[2]+sin(a)*r;
   pVel[k*3]=cos(a)*(.35+Math.random()*.75)*fuerza;
   pVel[k*3+1]=(.3+Math.random()*.9)*fuerza;
   pVel[k*3+2]=sin(a)*(.35+Math.random()*.75)*fuerza;
   pVida[k]=.45+Math.random()*.65;
  }
 };
 return{mueve(E,dt,racha=0){
  tEn+=dt;
  for(const b of brasas){const f=.86+.14*sin(tEn*7.3+b.ph)+.08*sin(tEn*13.1);b.pt.intensity=1.65*f;b.carb.material.emissiveIntensity=1.05*f}
  for(const te of telas){
   const a=te.mesh.geometry.attributes.position.array,b=te.base,v=.16+racha*.65;
   for(let i=0;i<a.length;i+=3){const y=-b[i+1],w=y*y*.16;a[i+2]=b[i+2]+sin(tEn*(2.6+racha*4)+y*2.4+te.ph)*w*v;a[i]=b[i]+cos(tEn*1.9+y*2+te.ph)*w*.35*v}
   te.mesh.geometry.attributes.position.needsUpdate=true;
  }
  let dirty=false;
  for(let i=0;i<NP;i++){
   if(pVida[i]>0){
    pVida[i]-=dt;dirty=true;
    if(pVida[i]<=0){pPos[i*3+1]=-999;continue}
    pVel[i*3+1]-=5.4*dt;
    pPos[i*3]+=pVel[i*3]*dt;pPos[i*3+1]+=pVel[i*3+1]*dt;pPos[i*3+2]+=pVel[i*3+2]*dt;
   }
  }
  if(dirty)pGeo.attributes.position.needsUpdate=true;
 }}}

