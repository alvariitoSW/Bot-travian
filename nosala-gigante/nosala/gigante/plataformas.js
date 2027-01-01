// Dos plataformas que responden en el primer gigante (sin tocar RUTA ni ESC, ni atascar al jugador):
//   1. Tablón que cede y cruje al pisarlo (en descansillo 2 -> 2 este, y otro en el pescante): 1 llamada de dibujo.
//   2. Cuerda que se mueve contigo al pasar o rozarla (tres sogas colgadas con contrapeso a lo largo del andamio y boca del pasadizo): 1 llamada de dibujo.
// Además: niebla baja en la cala (1 llamada instanciada, solo visible abajo, se disuelve antes de la calle dorada).
import * as T from 'three';
const {sin,cos,atan2,hypot,min,max,abs,exp,PI,random}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};

/** junta geometrías locales [geo, idGrupo] en una sola BufferGeometry con atributo aG */
function juntaG(L){
 let nv=0,ni=0;for(const[g]of L){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),G=new Float32Array(nv),I=new Uint16Array(ni);
 let vo=0,io=0;
 for(const[g,id]of L){
  const p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv?.array,c=g.attributes.position.count;
  P.set(p,vo*3);N.set(n,vo*3);
  if(u)U.set(u,vo*2);
  for(let i=0;i<c;i++)G[vo+i]=id;
  if(g.index){const idx=g.index.array;for(let i=0;i<idx.length;i++)I[io++]=idx[i]+vo}
  else for(let i=0;i<c;i++)I[io++]=vo+i;
  vo+=c;g.dispose();
 }
 const out=new T.BufferGeometry();
 out.setAttribute('position',new T.BufferAttribute(P,3));
 out.setAttribute('normal',new T.BufferAttribute(N,3));
 out.setAttribute('uv',new T.BufferAttribute(U,2));
 out.setAttribute('aG',new T.BufferAttribute(G,1));
 out.setIndex(new T.BufferAttribute(I,1));
 return out;
}

/** crea la geometría de un tablón doble con travesaños y amarres, ya colocada en el mundo en su posición de reposo */
function geoTablon(cx,cy,cz,yaw,len,wid){
 const L=[],c=cos(yaw),s=sin(yaw);
 const pon=(geo,lx,ly,lz)=>{
  geo.translate(lx,ly,lz);
  geo.rotateY(yaw);
  geo.translate(cx,cy,cz);
  return geo;
 };
 // 4 tablas desgastadas longitudinales con ligera separación e irregularidad
 const nT=4,step=wid/nT;
 for(let i=0;i<nT;i++){
  const zOff=-wid*.5+(i+.5)*step;
  const g=new T.BoxGeometry(len*(.96+.03*(i&1)),.062,step*.86);
  L.push([pon(g,0,.048+.005*(i%2),zOff),0]);
 }
 // 2 travesaños inferiores de refuerzo cerca de los extremos
 for(const xOff of[-len*.38,len*.38]){
  L.push([pon(new T.BoxGeometry(.13,.046,wid*.96),xOff,.018,0),0]);
 }
 // 2 bordes de aviso/desgaste en los cabos del tablón (se lee enseguida como puente suelto sobre el andamio)
 for(const xOff of[-len*.46,len*.46]){
  L.push([pon(new T.BoxGeometry(.09,.024,wid*.94),xOff,.082,0),0]);
 }
 return L;
}

/** construye las tres cuerdas colgantes con contrapeso de madera en una sola malla dinámica (N_SEG segmentos verticales por cuerda) */
const ROPE_SEG=10,ROPE_RAD=6;
function creaCuerdasMesh(def,mat){
 const vertsPerRing=ROPE_RAD,ringsPerRope=ROPE_SEG+1,knots=12;
 const vRope=ringsPerRope*vertsPerRing+knots;
 const totV=def.length*vRope;
 const pos=new Float32Array(totV*3),nor=new Float32Array(totV*3),uv=new Float32Array(totV*2);
 const idx=[];
 for(let r=0;r<def.length;r++){
  const base=r*vRope;
  for(let s=0;s<ROPE_SEG;s++){
   for(let j=0;j<ROPE_RAD;j++){
    const a=base+s*ROPE_RAD+j,b=base+s*ROPE_RAD+(j+1)%ROPE_RAD;
    const c=base+(s+1)*ROPE_RAD+j,d=base+(s+1)*ROPE_RAD+(j+1)%ROPE_RAD;
    idx.push(a,c,b,b,c,d);
   }
  }
  // octaedro/cilindro simple de nudo-contrapeso en el cabo inferior (12 vértices: dos anillos de 6)
  const kb=base+ringsPerRope*vertsPerRing;
  for(let j=0;j<6;j++){
   const j1=(j+1)%6;
   idx.push(kb+j,kb+6+j,kb+j1,kb+j1,kb+6+j,kb+6+j1);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.BufferAttribute(nor,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setIndex(idx);
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;
 mesh.name='gigante-cuerdas-vivas';
 return{mesh,geo,pos,nor,uv,vRope,ringsPerRope};
}

/** actualiza los vértices de las cuerdas según su ángulo actual (ax, az) y ondulación */
function pintaCuerdas(cm,def,est,t){
 const{pos,nor,uv,vRope,ringsPerRope}=cm;
 for(let r=0;r<def.length;r++){
  const d=def[r],e=est[r],base=r*vRope,L=d.len,rad=d.rad;
  let lastX=d.x,lastY=d.y-L,lastZ=d.z;
  for(let s=0;s<=ROPE_SEG;s++){
   const f=s/ROPE_SEG,bend=f*f;
   // péndulo principal + ligero látigo del extremo inferior
   const ox=sin(e.ax)*L*f+sin(e.wx)*L*.18*bend*sin(f*PI);
   const oz=sin(e.az)*L*f+sin(e.wz)*L*.18*bend*sin(f*PI);
   const drop=L*f-(ox*ox+oz*oz)/(2*max(L,.5));
   const cx=d.x+ox,cy=d.y-drop,cz=d.z+oz;
   if(s===ROPE_SEG){lastX=cx;lastY=cy;lastZ=cz}
   for(let j=0;j<ROPE_RAD;j++){
    const a=j/ROPE_RAD*2*PI,nx=cos(a),nz=sin(a),vi=(base+s*ROPE_RAD+j)*3,ui=(base+s*ROPE_RAD+j)*2;
    pos[vi]=cx+nx*rad;pos[vi+1]=cy;pos[vi+2]=cz+nz*rad;
    nor[vi]=nx;nor[vi+1]=0;nor[vi+2]=nz;
    uv[ui]=j/ROPE_RAD;uv[ui+1]=f*L*2.2;
   }
  }
  // nudo grueso / contrapeso en el extremo inferior de la cuerda
  const kb=base+ringsPerRope*ROPE_RAD,kr=rad*2.65,kh=.17;
  for(let ring=0;ring<2;ring++){
   const ry=lastY+(ring===0?.02:-kh);
   for(let j=0;j<6;j++){
    const a=j/6*2*PI,nx=cos(a),nz=sin(a),vi=(kb+ring*6+j)*3,ui=(kb+ring*6+j)*2;
    pos[vi]=lastX+nx*kr;pos[vi+1]=ry;pos[vi+2]=lastZ+nz*kr;
    nor[vi]=nx;nor[vi+1]=ring===0?.35:-.35;nor[vi+2]=nz;
    uv[ui]=j/6;uv[ui+1]=ring*.5;
   }
  }
 }
 cm.geo.attributes.position.needsUpdate=true;
 cm.geo.attributes.normal.needsUpdate=true;
 cm.geo.attributes.uv.needsUpdate=true;
}

/** crea la niebla baja de la cala: una sola llamada instanciada de velos suaves al ras del agua y de los tobillos del gigante */
function creaNieblaCala(M){
 const NF=26,gN=new T.InstancedBufferGeometry();
 gN.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
 gN.setIndex([0,1,2,1,3,2]);
 const aO=new Float32Array(NF*4),aP=new Float32Array(NF*4);
 // bandas bajas repartidas por la cala: alrededor de los pies, junto al acantilado oeste y sobre la orilla
 const pts=[
  [124,2.1,266,22,4.4],[134,2.4,271,23,4.6],[118,1.9,259,24,4.4],[110,1.8,254,26,4.6],
  [139,2.5,262,22,4.4],[128,3.4,274,21,4.0],[115,2.8,270,25,4.6],[103,1.8,264,26,4.6],
  [131,1.6,256,23,4.2],[144,2.6,252,22,4.4],[122,4.2,267,20,3.8],[136,4.4,270,19,3.8],
  [107,3.1,272,25,4.4],[98,2.0,252,28,4.8],[126,1.5,262,21,4.0],[141,2.0,269,23,4.4],
  [114,3.8,261,22,3.8],[132,5.2,269,19,3.6],[120,4.8,276,21,3.8],[95,2.5,262,28,4.6],
  [147,3.2,258,22,4.0],[128,2.8,282,23,4.4],[112,1.7,247,26,4.6],[135,1.6,248,24,4.2],
  [124,5.8,268,18,3.4],[108,4.5,268,22,3.8]
 ];
 for(let i=0;i<NF;i++){
  const[x,y,z,rw,rh]=pts[i];
  aO.set([x,y,z,(i*0.618034)%1],i*4);
  aP.set([rw,rh,(i*2.37)%6.283,.13+.07*((i*31)%7)/7],i*4);
 }
 gN.setAttribute('aO',new T.InstancedBufferAttribute(aO,4));
 gN.setAttribute('aP',new T.InstancedBufferAttribute(aP,4));
 gN.instanceCount=NF;
 const mN=M.As.pinta({},`attribute vec4 aO,aP;varying vec2 u;varying float vA,vS,vH;varying vec3 vW;void main(){
  vec3 o=aO.xyz;
  // deriva lenta con el viento por la cala, subiendo suavemente si sube la marea
  o.y=max(o.y,nM+.85+aO.w*1.9);
  o.xz+=vec2(sin(t*.12+aP.z),cos(t*.09+aP.z*1.3))*2.8+VI*sin(t*.07+aO.w*6.28)*2.2;
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
  vec3 w=o+right*(position.x*aP.x)+vec3(0.,position.y*aP.y,0.);
  float ds=distance(w,cameraPosition);
  // se aparta si la cámara está muy cerca para no tapar los pies ni dar saltos
  float cer=smoothstep(5.5,16.5,ds)*smoothstep(185.,95.,ds);
  // desaparece por encima de 11 m y si el observador ya está arriba en la calle dorada
  float baj=smoothstep(26.,13.,cameraPosition.y)*smoothstep(12.5,2.2,w.y);
  u=position.xy;vA=aP.w*cer*baj;vS=aP.z;vH=w.y;vW=w;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec2 u;varying float vA,vS,vH;varying vec3 vW;void main(){
  if(vA<.004)discard;
  vec2 q=u*vec2(.72,.92);
  float r2=dot(q,q);if(r2>1.)discard;
  vec2 uv=u*vec2(.30,.46)+vec2(vS*.17-t*.014,vS*.11+t*.006);
  float n=texture2D(tL,uv).r*.62+texture2D(tL,uv*2.3+.37).g*.38;
  // campana gaussiana suave: nunca muestra cantos de rectángulo
  float bl=exp(-r2*4.2)*smoothstep(1.,.35,r2)*smoothstep(1.,-.45,u.y);
  float al=bl*vA*(.65+.55*n);
  if(al<.006)discard;
  // color de bruma marina #5D8B93 con un toque cálido del horizonte hacia el sol (nosala-arte, nunca niebla negra)
  vec3 vd=normalize(vW-cameraPosition);
  float sol_=pow(max(dot(vd,L),0.),3.);
  vec3 base=mix(vec3(.36,.52,.56)*(cCie*.85+vec3(.24)),hor(vd)*vec3(.92,.90,.88),.45+.30*sol_);
  vec3 col=base+cSol*sol_*.14*(1.-noc);
  gl_FragColor=vec4(col,al);`,
 {transparent:true,depthWrite:false,side:2});
 const mesh=new T.Mesh(gN,mN);
 mesh.frustumCulled=false;
 mesh.renderOrder=4;
 mesh.name='gigante-niebla-cala';
 return mesh;
}

/** crea las dos plataformas que responden + la niebla baja de la cala; paso(dt, s, viento, so, reg) */
export function plataformas(M,g,so,reg){
 const grp=new T.Group();grp.name='gigante-plataformas';M.e.add(grp);

 // ---- 1 · TABLÓN QUE CEDE Y CRUJE (dos puentes sueltos sobre la pasarela, una sola llamada) ----
 // A: centro del tramo descansillo 2 [134.901, 10.9, 267.947] -> 2 este [132.205, 10.9, 269.477] (se ve justo delante en rodilla.jpg)
 // B: tramo aéreo del pescante [151.2, 28.4, 254.5] -> cuelgas la escala [144.9, 28.4, 254.5]
 const yawA=atan2(267.947-269.477,132.205-134.901); // ángulo local +X alineado con la pasarela
 const TAB=[
  {id:'tablon-rodilla',x:133.55,y:10.9,z:268.71,yaw:yawA,len:1.95,wid:1.26,dip:0,vDip:0,rol:0,vRol:0,en:false,cd:0,crujeCd:0},
  {id:'tablon-pescante',x:148.0,y:28.4,z:254.5,yaw:0,len:2.10,wid:1.30,dip:0,vDip:0,rol:0,vRol:0,en:false,cd:0,crujeCd:0},
 ];
 const geoT=juntaG([
  ...geoTablon(TAB[0].x,TAB[0].y,TAB[0].z,TAB[0].yaw,TAB[0].len,TAB[0].wid).map(([gg])=>[gg,0]),
  ...geoTablon(TAB[1].x,TAB[1].y,TAB[1].z,TAB[1].yaw,TAB[1].len,TAB[1].wid).map(([gg])=>[gg,1]),
 ]);
 // material de madera del gigante con desplazamiento uniforme por grupo (uDip: vec4(dip0, rol0, dip1, rol1))
 const uDip={value:new T.Vector4(0,0,0,0)};
 const uCen0={value:new T.Vector4(TAB[0].x,TAB[0].y,TAB[0].z,TAB[0].yaw)};
 const uCen1={value:new T.Vector4(TAB[1].x,TAB[1].y,TAB[1].z,TAB[1].yaw)};
 const mTab=M.As.pinta({...g.un,uDip,uCen0,uCen1},
  `attribute float aG;uniform vec4 uDip,uCen0,uCen1;varying vec3 w,nn,vC;varying vec4 k;varying vec2 R;varying float vT,vH;
  void main(){
   vec3 p=position,n=normal;
   float id=step(.5,aG);
   vec4 cen=mix(uCen0,uCen1,id);
   float dip=mix(uDip.x,uDip.z,id),rol=mix(uDip.y,uDip.w,id);
   // rota e inclina el tablón alrededor de su centro al ceder bajo el peso
   vec3 d=p-cen.xyz;
   float c=cos(cen.w),s=sin(cen.w);
   float lx=d.x*c-d.z*s,lz=d.x*s+d.z*c;
   // flexión parabólica en el centro + ligero balanceo lateral
   float flex=dip*(1.-clamp((lx*lx)/1.35,0.,.78));
   float dy=flex+lz*rol;
   p.y+=dy;
   n=normalize(n+vec3(-s*rol,0.,c*rol));
   w=p;nn=n;vC=vec3(1.06,.92,.76);vT=0.;vH=0.;
   R=vec2(lx*.7+lz*.4,d.y*3.);
   k=vec4(.78,.68,0.,0.);
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `uniform vec3 uPi;varying vec3 w,nn,vC;varying vec4 k;varying vec2 R;varying float vT,vH;
  void main(){
   vec3 N=normalize(nn);
   float fi=texture2D(tL,vec2(R.x*.55+R.y*.1,R.y*2.4+R.x*.2)).r;
   float f2=texture2D(tL,vec2(R.x*.18+.4,R.x*5.2+R.y*1.2)).g;
   vec3 c=mix(vec3(.135,.092,.062),vec3(.375,.285,.195),smoothstep(.20,.80,fi))*vC;
   c*=1.-.55*smoothstep(.58,.70,f2);
   c*=1.-.42*smoothstep(.65,.08,length((w-uPi)*vec3(1.,1.6,1.)));
   float so_=k.y*nube(w.xz);
   vec3 o=c*(cCie*(.52+.48*N.y)*.82+cReb*.95+cSol*vec3(1.10,.98,.82)*so_*max(dot(N,L)*.88+.18,0.)*1.15);
   gl_FragColor=vec4(aire(o,w),1.);`,{side:2});
 const oTab=new T.Mesh(geoT,mTab);
 oTab.frustumCulled=false;
 oTab.name='gigante-tablones-vivos';
 grp.add(oTab);

 // ---- 2 · CUERDA QUE SE MUEVE CONTIGO (tres sogas colgantes con contrapeso en el lado libre de la pasarela, una sola llamada) ----
 // 1: descansillo 1 -> 1 oeste (lado abierto hacia el mar)
 // 2: descansillo 2 -> 2 este (borde libre junto al tablón que cede, sin tocar nunca la piedra de la pierna)
 // 3: boca del pasadizo (cuelga en el umbral oscuro al entrar dentro del gigante)
 const CUE=[
  {id:'cuerda-andamio-1',x:132.15,y:10.65,z:268.25,len:4.25,rad:.032,py:5.5},
  {id:'cuerda-rodilla-2',x:132.95,y:16.05,z:267.95,len:4.35,rad:.034,py:10.9},
  {id:'cuerda-pasadizo', x:126.15,y:32.35,z:274.12,len:2.45,rad:.032,py:29.0},
 ];
 const estC=CUE.map((_,i)=>({ax:0,az:0,vx:0,vz:0,wx:0,wz:0,cd:0,ph:i*1.9}));
 const mCue=g.suelta(1,[1.65,1.45,1.15]);
 mCue.luz({sol:.65,cielo:.85});
 const cm=creaCuerdasMesh(CUE,mCue);
 grp.add(cm.mesh);

 // ---- 3 · NIEBLA BAJA EN LA CALA (1 llamada instanciada) ----
 const oNie=creaNieblaCala(M);
 grp.add(oNie);

 let T_=0,px0=0,pz0=0,ini=false;
 pintaCuerdas(cm,CUE,estC,0);

 const paso=(dt,s,vi=0)=>{
  T_+=dt;
  const vx=ini?(s.x-px0)/max(dt,1e-3):0,vz=ini?(s.z-pz0)/max(dt,1e-3):0;
  px0=s.x;pz0=s.z;ini=true;
  const vel=hypot(vx,vz);

  // niebla baja solo cuando se está por debajo de la calle de los hombros (0 llamadas arriba)
  oNie.visible=s.y<32&&s.x<154;

  // actualizar los dos tablones que ceden
  let tabActivo=false;
  for(let i=0;i<TAB.length;i++){
   const b=TAB[i];
   b.cd=max(0,b.cd-dt);b.crujeCd=max(0,b.crujeCd-dt);
   const dx=s.x-b.x,dz=s.z-b.z,c=cos(b.yaw),sn=sin(b.yaw);
   const lx=dx*c-dz*sn,lz=dx*sn+dz*c;
   const encima=abs(lx)<b.len*.56&&abs(lz)<b.wid*.58&&abs(s.y-b.y)<.65;
   if(encima)tabActivo=true;
   // al pisarlo por primera vez: golpe de peso hacia abajo y crujido propio
   if(encima&&!b.en&&b.cd<=0){
    b.vDip-=.78+.22*min(vel,2.5);
    b.vRol+=cl(lz,-.5,.5)*1.4;
    b.cd=.45;b.crujeCd=.55;
    so?.pon('gig_tablon',{x:b.x,y:b.y,z:b.z,vol:.88,tono:.92+.14*random()});
    so?.pon('cruje',{x:b.x,y:b.y,z:b.z,vol:.32,tono:.82+.12*random()});
    reg?.('gig_tablon',{id:b.id,x:b.x,y:b.y,z:b.z,vol:.88});
   }else if(encima&&vel>.45&&b.crujeCd<=0){
    // al caminar sobre el tablón sigue cediendo y quejándose suavemente
    b.vDip-=.28;
    b.crujeCd=.85+random()*.45;
    so?.pon('gig_tablon',{x:b.x,y:b.y,z:b.z,vol:.52,tono:.98+.18*random()});
    reg?.('gig_tablon',{id:b.id,x:b.x,y:b.y,z:b.z,vol:.52});
   }else if(!encima&&b.en&&b.cd<=0){
    // al soltar el peso rebota suave hacia arriba con un quejido corto
    b.vDip+=.42;
    so?.pon('cruje',{x:b.x,y:b.y,z:b.z,vol:.24,tono:1.08+.12*random()});
    reg?.('cruje',{id:b.id,x:b.x,y:b.y,z:b.z,vol:.28});
   }
   b.en=encima;
   const targetDip=encima?-.088-.018*sin(T_*11)*min(1,vel*.6):0;
   const targetRol=encima?cl(lz*.11,-.085,.085):0;
   b.vDip+=(68*(targetDip-b.dip)-9.5*b.vDip)*dt;
   b.dip=cl(b.dip+b.vDip*dt,-.125,.025);
   b.vRol+=(55*(targetRol-b.rol)-8.5*b.vRol)*dt;
   b.rol=cl(b.rol+b.vRol*dt,-.12,.12);
  }
  oTab.visible=s.y<36;
  uDip.value.set(TAB[0].dip,TAB[0].rol,TAB[1].dip,TAB[1].rol);

  // actualizar las tres cuerdas que se mueven contigo
  const verCue=s.y<37&&s.x<152;
  cm.mesh.visible=verCue;
  if(verCue){
   for(let i=0;i<CUE.length;i++){
    const d=CUE[i],e=estC[i];
    e.cd=max(0,e.cd-dt);
    // posición actual del tramo a altura del pecho del jugador
    const fP=cl((d.y-(s.y+1.05))/d.len,0,1);
    const rx=d.x+sin(e.ax)*d.len*fP,rz=d.z+sin(e.az)*d.len*fP;
    const dx=rx-s.x,dz=rz-s.z,dist=hypot(dx,dz);
    const cercaY=s.y+1.6>d.y-d.len-.4&&s.y<d.y+.3;
    // brisa suave natural en la cuerda
    const brisaX=(.018+.032*vi)*sin(T_*1.35+e.ph),brisaZ=(.014+.024*vi)*cos(T_*1.05+e.ph);
    // si el jugador pasa cerca (< 1.55 m), la cuerda se aparta y se mece con su movimiento
    if(cercaY&&dist<1.55){
     const kEmp=ss(1.55,.22,dist),ux=dist>.05?dx/dist:1,uz=dist>.05?dz/dist:0;
     const imp=(1.65+min(vel,2.5)*1.4)*kEmp;
     e.vx+=(ux*imp+vx*.45*kEmp)*dt*2.4;
     e.vz+=(uz*imp+vz*.45*kEmp)*dt*2.4;
     if(e.cd<=0&&(vel>.35||dist<.88)){
      e.cd=.85+random()*.35;
      const vol=cl(.48+.36*kEmp,0,.86),tono=.88+.22*cl(vel/2.5)+.08*random();
      so?.pon('gig_cuerda',{x:d.x,y:d.py+1.4,z:d.z,vol,tono});
      so?.pon('jarcia',{x:d.x,y:d.py+1.4,z:d.z,vol:vol*.28,tono:tono*.95});
      reg?.('gig_cuerda',{id:d.id,x:d.x,y:d.py+1.4,z:d.z,vol});
     }
    }
    const w2=9.81/max(d.len*.75,1.2);
    e.vx+=(-w2*(e.ax-brisaX)-1.15*e.vx)*dt;
    e.vz+=(-w2*(e.az-brisaZ)-1.15*e.vz)*dt;
    e.ax=cl(e.ax+e.vx*dt,-.42,.42);
    e.az=cl(e.az+e.vz*dt,-.42,.42);
    e.wx+=(e.ax-e.wx)*(1-exp(-dt*5.5));
    e.wz+=(e.az-e.wz)*(1-exp(-dt*5.5));
   }
   pintaCuerdas(cm,CUE,estC,T_);
  }

  return{tabActivo,tabDip:TAB[0].dip,tabDip2:TAB[1].dip,cuerdaAng:max(abs(estC[0].ax)+abs(estC[0].az),abs(estC[1].ax)+abs(estC[1].az),abs(estC[2].ax)+abs(estC[2].az))};
 };

 const tira=()=>{
  M.e.remove(grp);
  oTab.geometry.dispose();mTab.dispose();
  cm.geo.dispose();mCue.dispose();
  oNie.geometry.dispose();oNie.material.dispose();
 };
 return{paso,tira,grp,TAB,CUE,estC};
}
