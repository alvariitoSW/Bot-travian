// Vida en la calle de los hombros (nadie a la vista: la gente huyó hacia abajo).
//   const V = vida(M, g, P);  cada cuadro: V.paso(dt, s)  ·  V.tira()
// Cinco llamadas en total, solo visibles arriba en la calle:
//   1 humo de hogar (horno + chimenea) · 2 tres gallinas que se apartan · 3 una cabra que se aparta
//   4 un cuenco de barro que aún gira en las losas · 5 una puerta de madera que se cierra sola en el viento
import * as T from 'three';
const {sin,cos,atan2,hypot,min,max,abs,exp,PI}=Math;
const ang=a=>atan2(sin(a),cos(a));

/** une piezas pequeñas [geometría, color RGB, parteId] en una sola BufferGeometry con aC (color) y aK (parte) */
function junta(L){
 let nv=0,ni=0;for(const[g]of L){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),K=new Float32Array(nv),I=new Uint16Array(ni);
 let vo=0,io=0;
 for(const[g,co,pk]of L){
  const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.position.count;
  P.set(p,vo*3);N.set(n,vo*3);
  for(let i=0;i<c;i++){C[(vo+i)*3]=co[0];C[(vo+i)*3+1]=co[1];C[(vo+i)*3+2]=co[2];K[vo+i]=pk}
  if(g.index){const idx=g.index.array;for(let i=0;i<idx.length;i++)I[io++]=idx[i]+vo}
  else for(let i=0;i<c;i++)I[io++]=vo+i;
  vo+=c;g.dispose();
 }
 const out=new T.BufferGeometry();
 out.setAttribute('position',new T.BufferAttribute(P,3));
 out.setAttribute('normal',new T.BufferAttribute(N,3));
 out.setAttribute('aC',new T.BufferAttribute(C,3));
 out.setAttribute('aK',new T.BufferAttribute(K,1));
 out.setIndex(new T.BufferAttribute(I,1));
 return out;
}
const xf=(g,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
 g.scale(sx,sy,sz);
 if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);
 g.translate(x,y,z);return g;
};

/** malla de gallina estilizada (parte 0 cuerpo, 1 cabeza/cuello/cresta/pico, 2 ala izq, 3 ala dcha, 4 pata izq, 5 pata dcha) */
function geoGallina(){
 const C=[.88,.62,.38],PE=[.97,.88,.74],CO=[.58,.36,.22],CR=[.82,.14,.10],PI_=[.92,.70,.24];
 const g=junta([
  [xf(new T.SphereGeometry(.14,8,6),0,.21,0,.94,.90,1.28),C,0],
  [xf(new T.ConeGeometry(.078,.18,6),0,.29,-.18,1,1,1,-.95,0,0),CO,0],
  [xf(new T.CylinderGeometry(.044,.060,.14,6),0,.31,.12,1,1,1,.25,0,0),PE,1],
  [xf(new T.SphereGeometry(.060,7,5),0,.40,.16,.90,.94,1.08),PE,1],
  [xf(new T.ConeGeometry(.028,.070,5),0,.39,.23,1,1,1,PI/2,0,0),PI_,1],
  [xf(new T.BoxGeometry(.020,.050,.072),0,.46,.155),CR,1],
  [xf(new T.BoxGeometry(.020,.032,.028),0,.355,.205),CR,1],
  [xf(new T.SphereGeometry(.092,6,5),.12,.22,-.01,.38,.78,1.18,0,0,-.18),CO,2],
  [xf(new T.SphereGeometry(.092,6,5),-.12,.22,-.01,.38,.78,1.18,0,0,.18),CO,3],
  [xf(new T.CylinderGeometry(.013,.013,.14,5),.05,.07,.01),PI_,4],
  [xf(new T.BoxGeometry(.048,.013,.068),.05,.006,.025),PI_,4],
  [xf(new T.CylinderGeometry(.013,.013,.14,5),-.05,.07,.01),PI_,5],
  [xf(new T.BoxGeometry(.048,.013,.068),-.05,.006,.025),PI_,5],
 ]);
 g.scale(1.24,1.24,1.24);
 return g;
}

/** malla de cabra mediterránea (parte 0 cuerpo/cola, 1 cuello/cabeza/cuernos/barba, 2 patas par A, 3 patas par B) */
function geoCabra(){
 const PE=[.92,.86,.74],MA=[.52,.36,.23],CU=[.24,.19,.16],PE2=[.78,.70,.58];
 const g=junta([
  [xf(new T.SphereGeometry(.26,9,7),0,.60,0,.78,.90,1.58),PE,0],
  [xf(new T.BoxGeometry(.29,.25,.42),0,.62,.14),MA,0],
  [xf(new T.ConeGeometry(.058,.17,5),0,.76,-.38,1,1,1,-.55,0,0),MA,0],
  [xf(new T.CylinderGeometry(.098,.125,.35,7),0,.80,.36,1,1,1,.55,0,0),PE,1],
  [xf(new T.BoxGeometry(.165,.165,.29),0,.96,.52,1,1,1,.22,0,0),PE2,1],
  [xf(new T.BoxGeometry(.115,.105,.15),0,.92,.66,1,1,1,.12,0,0),MA,1],
  [xf(new T.ConeGeometry(.034,.12,5),0,.83,.63,1,1,1,PI,0,0),PE,1],
  [xf(new T.ConeGeometry(.028,.24,5),.068,1.09,.44,1,1,1,-.55,0,-.22),CU,1],
  [xf(new T.ConeGeometry(.028,.24,5),-.068,1.09,.44,1,1,1,-.55,0,.22),CU,1],
  [xf(new T.BoxGeometry(.105,.034,.058),.125,.97,.45,1,1,1,0,0,-.35),MA,1],
  [xf(new T.BoxGeometry(.105,.034,.058),-.125,.97,.45,1,1,1,0,0,.35),MA,1],
  [xf(new T.CylinderGeometry(.036,.028,.48,6),.12,.24,.24),PE2,2],
  [xf(new T.CylinderGeometry(.038,.028,.48,6),-.12,.24,-.24),PE2,2],
  [xf(new T.CylinderGeometry(.036,.028,.48,6),-.12,.24,.24),PE2,3],
  [xf(new T.CylinderGeometry(.038,.028,.48,6),.12,.24,-.24),PE2,3],
 ]);
 g.scale(1.08,1.08,1.08);
 return g;
}

/** cuenco abierto de barro torneado (mismo perfil que arte.js, para girar sobre su canto en las losas) */
function geoCuenco(r=.19){
 const V=[[0,r*.48],[r*.35,r*.84],[r*.75,r],[r*.72,r*.90],[r*.20,r*.54],[r*.16,.001]],l=14,P=[],N=[],I=[];
 V.forEach(([y,ra],j)=>{
  const a=V[max(0,j-1)],b=V[min(V.length-1,j+1)],nr=b[0]-a[0],ny=-(b[1]-a[1]),ln=hypot(nr,ny)||1;
  for(let i=0;i<=l;i++){const h=i/l*2*PI,c=cos(h),q=sin(h);P.push(ra*c,y,ra*q);N.push(nr/ln*c,ny/ln,nr/ln*q)}
 });
 for(let j=0;j<V.length-1;j++)for(let i=0;i<l;i++){const a=j*(l+1)+i;I.push(a,a+l+1,a+l+2,a,a+l+2,a+1)}
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
 g.setIndex(I);return g;
}

/** hoja de puerta de tablas con travesaños (mismas medidas que arte.js:22, bisagra en x = 0) */
function geoPuerta(w=.70,al=2.10){
 const L=[];
 for(let i=0;i<4;i++)L.push([xf(new T.BoxGeometry(w*.242,al-.02*(i&1),.052),w*(.125+i*.25),al/2,0),[1,1,1],0]);
 for(const y of[.32,al*.52,al-.30])L.push([xf(new T.BoxGeometry(w*.94,.10,.04),w/2,y,.042),[1,1,1],0]);
 return junta(L);
}

export function vida(M,g,P){
 const grp=new T.Group();grp.name='vida-calle';M.e.add(grp);
 const sue=(x,z,y0)=>P.dentro(x,z)?P.alt(x,z,y0+.35)??y0:y0;
 const pisa=(x,z,y0,r=.20)=>{
  const c=P.dentro(x,z)?P.choca(x,z,y0,r):{x,z};
  const y=sue(c.x,c.z,y0);
  return abs(y-y0)<.65?{x:c.x,z:c.z,y}:null;
 };

 // ── 1 · HUMO DE HOGAR (horno de pan + chimenea de azotea + hogar del fondo), una llamada instanciada ──
 const FOCOS=[
  [126.765,47.82,285.732,1.02,.92], // horno de pan (dedos.jpg): hilillo más limpio y estilizado
  [132.373,50.45,282.767,1.25,.98], // chimenea del hogar en la azotea de la calle (calle.jpg)
  [121.35,50.15,289.10,1.20,.85],   // humo de la casa del fondo
 ];
 const NP=56,gH=new T.InstancedBufferGeometry();
 gH.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
 gH.setIndex([0,1,2,1,3,2]);
 const aO=new Float32Array(NP*4),aP=new Float32Array(NP*4);
 for(let i=0;i<NP;i++){
  const f=FOCOS[i<22?0:i<40?1:2],ph=(i*0.618034)%1;
  aO.set([f[0],f[1],f[2],ph],i*4);
  aP.set([f[3]*(.42+.34*((i*37)%10)/10),f[4],(i*1.73)%6.283,4.2+1.9*((i*53)%10)/10],i*4);
 }
 gH.setAttribute('aO',new T.InstancedBufferAttribute(aO,4));
 gH.setAttribute('aP',new T.InstancedBufferAttribute(aP,4));
 gH.instanceCount=NP;
 const mH=M.As.pinta({},`attribute vec4 aO,aP;varying vec2 u;varying float ed,se,in_;void main(){
  float d=aP.w,s=fract(t/d+aO.w),sub=s*d,v=(.48+.52*racha(aO.xz));
  vec3 o=aO.xyz;o.y+=sub*(.82+.18*aP.x);
  o.xz+=VI*(sub*sub*.13+sub*.36)*v+vec2(sin(t*1.35+aP.z+s*4.5),cos(t*1.05+aP.z+s*3.8))*(.06+.24*s);
  float r=(.15+.72*pow(s,.76))*aP.x;
  vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  vec3 w=o+(right*position.x+up*position.y)*r;
  u=position.xy;ed=s;se=aP.z;in_=aP.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec2 u;varying float ed,se,in_;void main(){
  float r=length(u);if(r>1.)discard;
  vec2 q=u*.46+vec2(se*.19,ed*.46-t*.08);
  float n=texture2D(tL,q).r*.58+texture2D(tL,q*2.6+.3).g*.42;
  float bl=smoothstep(.96,.12,r+(n-.46)*.58);
  float al=bl*smoothstep(0.,.10,ed)*smoothstep(1.,.16,ed)*.54*in_;
  if(al<.01)discard;
  vec3 col=mix(vec3(.44,.43,.45)*(cCie*.85+cReb*.65),vec3(1.,.86,.66)*(cSol*.46+cCie*.50+cReb*.48),smoothstep(-.30,.52,u.y+.30*n));
  gl_FragColor=vec4(col,al);`,
 {transparent:true,depthWrite:false,side:2});
 const oHumo=new T.Mesh(gH,mH);oHumo.frustumCulled=false;oHumo.renderOrder=5;grp.add(oHumo);

 // ── 2 · TRES GALLINAS QUE SE APARTAN (una llamada instanciada) ──
 const gGa=new T.InstancedBufferGeometry();
 {const b=geoGallina();gGa.setAttribute('position',b.attributes.position);gGa.setAttribute('normal',b.attributes.normal);gGa.setAttribute('aC',b.attributes.aC);gGa.setAttribute('aK',b.attributes.aK);gGa.setIndex(b.index)}
 const NG=3,gaPos=new Float32Array(NG*4),gaEst=new Float32Array(NG*4),gaTin=new Float32Array(NG*3);
 gGa.setAttribute('aPo',new T.InstancedBufferAttribute(gaPos,4));
 gGa.setAttribute('aEs',new T.InstancedBufferAttribute(gaEst,4));
 gGa.setAttribute('aTi',new T.InstancedBufferAttribute(gaTin,3));
 gGa.instanceCount=NG;
 const mGa=M.As.pinta({},`attribute vec3 aC,aTi;attribute float aK;attribute vec4 aPo,aEs;varying vec3 w,nn,vC;varying float vSo;void main(){
  vec3 p=position,n=normal;float pa=aEs.x,pi=aEs.y,al=aEs.z;vSo=aEs.w;
  if(aK>.5&&aK<1.5){/* cabeza picoteando */float a=pi*.95;vec3 o=vec3(0.,.33,.11),d=p-o;p=o+vec3(d.x,d.y*cos(a)-d.z*sin(a),d.y*sin(a)+d.z*cos(a));n=vec3(n.x,n.y*cos(a)-n.z*sin(a),n.y*sin(a)+n.z*cos(a));}
  else if(aK>1.5&&aK<3.5){/* aleteo al apartarse */float s=aK<2.5?1.:-1.,a=al*.75*s;vec3 o=vec3(s*.12,.31,0.),d=p-o;p=o+vec3(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a),d.z);}
  else if(aK>3.5){/* pasos */float s=aK<4.5?1.:-1.;p.z+=sin(pa)*s*.065;p.y+=max(0.,cos(pa)*s)*.042;}
  float c=cos(aPo.w),s=sin(aPo.w);
  w=aPo.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
  nn=normalize(vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c));
  vC=aC*mix(vec3(1.),aTi,step(aK,.5)+step(1.5,aK)*step(aK,3.5));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `varying vec3 w,nn,vC;varying float vSo;void main(){vec3 N=normalize(nn);float nl=max(dot(N,L)*.80+.20,0.);vec3 o=vC*(cCie*(.48+.42*N.y)*.64+cReb*.66+cSol*vSo*nl*.48);gl_FragColor=vec4(aire(o,w),1.);`,{side:2});
 const oGa=new T.Mesh(gGa,mGa);oGa.frustumCulled=false;grp.add(oGa);
 const GALLINAS=[
  {hx:133.42,hz:283.62,x:133.42,y:46.48,z:283.62,g:-.75,tx:133.42,tz:283.62,f:0,p:0,pi:0,al:0,t:1.4,ti:[1.08,.96,.82]},
  {hx:132.45,hz:284.78,x:132.45,y:46.52,z:284.78,g:1.95,tx:132.45,tz:284.78,f:1.8,p:0,pi:0,al:0,t:1.9,ti:[.96,.68,.46]},
  {hx:124.55,hz:287.38,x:124.55,y:46.77,z:287.38,g:2.25,tx:124.55,tz:287.38,f:3.4,p:0,pi:0,al:0,t:1.9,ti:[1.06,.96,.82]},
 ];
 for(let i=0;i<NG;i++){const q=GALLINAS[i];q.y=sue(q.x,q.z,q.y);gaTin.set(q.ti,i*3)}

 // ── 3 · UNA CABRA QUE SE APARTA (una llamada) ──
 const gCa=geoCabra();
 const uCa={uP:{value:new T.Vector4(124.10,46.78,286.52,1.55)},uE:{value:new T.Vector4(0,0,0,0)},uSo:{value:.7}};
 const mCa=M.As.pinta(uCa,`attribute vec3 aC;attribute float aK;uniform vec4 uP,uE;varying vec3 w,nn,vC;void main(){
  vec3 p=position,n=normal;float pa=uE.x,cab=uE.y,gi=uE.z;
  if(aK>.5&&aK<1.5){/* cabeza mirando o comiendo */vec3 o=vec3(0.,.80,.30),d=p-o;float c1=cos(cab),s1=sin(cab),c2=cos(gi),s2=sin(gi);
   d=vec3(d.x,d.y*c1-d.z*s1,d.y*s1+d.z*c1);d=vec3(d.x*c2+d.z*s2,d.y,-d.x*s2+d.z*c2);p=o+d;}
  else if(aK>1.5){float s=aK<2.5?1.:-1.,a=sin(pa)*s*uE.w*.34;vec3 o=vec3(0.,.52,0.),d=p-o;p=o+vec3(d.x,d.y*cos(a)-d.z*sin(a),d.y*sin(a)+d.z*cos(a));}
  float c=cos(uP.w),s=sin(uP.w);
  w=uP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
  nn=normalize(vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c));vC=aC;
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `uniform float uSo;varying vec3 w,nn,vC;void main(){vec3 N=normalize(nn);float nl=max(dot(N,L)*.80+.20,0.);vec3 o=vC*(cCie*(.48+.42*N.y)*.64+cReb*.66+cSol*uSo*nl*.46);gl_FragColor=vec4(aire(o,w),1.);`,{side:2});
 const oCa=new T.Mesh(gCa,mCa);oCa.frustumCulled=false;grp.add(oCa);
 const cabra={hx:124.10,hz:286.52,x:124.10,y:sue(124.10,286.52,46.78),z:286.52,g:1.55,tx:124.10,tz:286.52,pa:0,v:0,gi:0,cab:.10,t:2.6};

 // ── 4 · UN CUENCO QUE AÚN GIRA EN LAS LOSAS AL BORDE DEL SOL (una llamada, barro de aspecto.js) ──
 const CU_X=134.55,CU_Z=282.58;
 const mCu=g.suelta(0,[1.62,.96,.58]);
 mCu.luz(g.luzEn(CU_X,46.43,CU_Z)||{sol:.96,cielo:.88});
 const oCu=new T.Mesh(geoCuenco(.21),mCu);
 const cuY=sue(CU_X,CU_Z,46.43);
 oCu.position.set(CU_X,cuY+.014,CU_Z);
 grp.add(oCu);

 // ── 5 · UNA PUERTA DE MADERA QUE SE CIERRA EN EL VIENTO (la hoja de H3, bisagra exacta en [134.074, 46.51, 285.937]) ──
 const mPu=g.suelta(1,[.92,1.26,1.22]);
 mPu.luz(g.luzEn(134.074,46.51,285.937)||{sol:.72,cielo:.82});
 const oPu=new T.Mesh(geoPuerta(.70,2.10),mPu);
 // Eje local +X cerrado apunta a [-0.929, 0, 0.369]; en Three RY(yaw) rota (1,0,0) a (cos yaw, 0, -sin yaw) → yaw0 = atan2(-0.369, -0.929)
 const yawPu0=atan2(-.369,-.929);
 oPu.position.set(134.074,46.51,285.937);
 oPu.rotation.order='YXZ';
 grp.add(oPu);

 let T_=0,puA=1.36,puV=0,cuA=0,cuT=0,armado=false;
 const paso=(dt,s)=>{
  const activo=s.y>36&&s.x>108&&s.x<148&&s.z>272&&s.z<302;
  grp.visible=activo;
  if(!activo)return;
  T_+=dt;
  // al entrar a la calle por primera vez se reinicia el momento "acaba de pasar": la puerta se cierra y el cuenco sigue girando
  const cercaCalle=hypot(s.x-133.5,s.z-284.5)<9.5;
  if(cercaCalle&&!armado){armado=true;puA=1.36;puV=-.20;cuT=0}
  else if(!cercaCalle&&armado&&hypot(s.x-133.5,s.z-284.5)>16){armado=false}

  // puerta que se cierra despacio con el viento y rebota suave contra el quicio
  {const brisa=.20+.12*sin(T_*.95)+.07*sin(T_*2.2);
   puV+=(-1.12*(puA-brisa)-.88*puV)*dt;puA+=puV*dt;
   if(puA<.06){puA=.06;puV=abs(puV)*.48}
   if(puA>1.55){puA=1.55;puV=-abs(puV)*.3}
   oPu.rotation.y=yawPu0-puA}

  // cuenco que aún gira y cabecea sobre el borde en las losas
  {cuT+=dt;const en=max(.30,exp(-cuT*.055)),w=4.4+6.8*en,inc=(.24+.34*en)*(.90+.10*sin(cuT*3.1));
   cuA+=w*dt;
   oCu.position.set(CU_X+.034*en*cos(cuA*.7),cuY+.014+.056*sin(inc),CU_Z+.034*en*sin(cuA*.7));
   oCu.rotation.set(sin(cuA)*inc,cuA*.35,cos(cuA)*inc,'YXZ')}

  // gallinas: picotean grano y se apartan con aleteo cuando el jugador se acerca
  for(let i=0;i<NG;i++){
   const q=GALLINAS[i],dx=q.x-s.x,dz=q.z-s.z,ds=hypot(dx,dz);
   let huye=ds<3.4,vel=0;
   if(huye){
    // se aparta hacia fuera y hacia el lado de la calle (lejos del jugador)
    const ux=dx/(ds||1),uz=dz/(ds||1),ld=(i&1?1:-1);
    const nx=q.x+(ux*.85-uz*.52*ld)*1.8,nz=q.z+(uz*.85+ux*.52*ld)*1.8;
    const p=pisa(nx,nz,q.y,.18);
    if(p){q.tx=p.x;q.tz=p.z}
    vel=2.15;q.al+=(1-q.al)*(1-exp(-dt*12));q.pi*=exp(-dt*14);
   }else{
    q.al*=exp(-dt*6);q.t-=dt;
    if(q.t<=0){
     q.t=1.4+1.6*((i*37+Math.floor(T_*3))%10)/10;
     const a=T_*1.3+i*2.1,r=.45+.65*((i*17+Math.floor(T_))%7)/7;
     const p=pisa(q.hx+cos(a)*r,q.hz+sin(a)*r,q.y,.18);
     if(p){q.tx=p.x;q.tz=p.z}
    }
    vel=.58;
   }
   const mx=q.tx-q.x,mz=q.tz-q.z,ml=hypot(mx,mz);
   if(ml>.10){
    const paso_=min(ml,vel*dt),p=pisa(q.x+mx/ml*paso_,q.z+mz/ml*paso_,q.y,.18);
    if(p){q.x=p.x;q.y=p.y;q.z=p.z;q.g+=ang(atan2(mx,mz)-q.g)*(1-exp(-dt*8));q.p+=dt*(huye?20:9)}
    else{q.tx=q.x;q.tz=q.z}
    q.pi*=exp(-dt*10);
   }else if(!huye){
    // picoteo rítmico en las losas
    const pk=max(0,sin(T_*5.5+q.f)*sin(T_*2.1+q.f*1.3));
    q.pi+=(pk-q.pi)*(1-exp(-dt*14));
   }
   const lq=g.luzEn(q.x,q.y+.25,q.z);
   gaPos.set([q.x,q.y,q.z,q.g],i*4);
   gaEst.set([q.p,q.pi,q.al*(.5+.5*sin(T_*24+i*2)),lq?lq.sol:.6],i*4);
  }
  gGa.attributes.aPo.needsUpdate=gGa.attributes.aEs.needsUpdate=true;

  // cabra: mastica tranquila y se aparta a un lado cuando el jugador se acerca
  {const q=cabra,dx=q.x-s.x,dz=q.z-s.z,ds=hypot(dx,dz);
   let huye=ds<3.4,vel=0;
   if(huye){
    const ux=dx/(ds||1),uz=dz/(ds||1);
    const p=pisa(q.x+(ux*.78+uz*.62)*2.1,q.z+(uz*.78-ux*.62)*2.1,q.y,.30)||pisa(q.x+ux*1.8,q.z+uz*1.8,q.y,.30);
    if(p){q.tx=p.x;q.tz=p.z}
    vel=1.70;
   }else{
    q.t-=dt;
    if(q.t<=0){
     q.t=2.4+2.0*((Math.floor(T_*2)%7)/7);
     const a=T_*.7+1.1,p=pisa(q.hx+cos(a)*.85,q.hz+sin(a)*.85,q.y,.30);
     if(p){q.tx=p.x;q.tz=p.z}
    }
    vel=.45;
   }
   const mx=q.tx-q.x,mz=q.tz-q.z,ml=hypot(mx,mz);
   if(ml>.14){
    const paso_=min(ml,vel*dt),p=pisa(q.x+mx/ml*paso_,q.z+mz/ml*paso_,q.y,.30);
    if(p){q.x=p.x;q.y=p.y;q.z=p.z;q.g+=ang(atan2(mx,mz)-q.g)*(1-exp(-dt*5));q.pa+=dt*(huye?13:6);q.v+=(1-q.v)*(1-exp(-dt*8))}
    else{q.tx=q.x;q.tz=q.z;q.v*=exp(-dt*8)}
   }else{q.v*=exp(-dt*6)}
   // cuando para, gira la cabeza hacia ti con curiosidad
   const miraG=ds<8?max(-.65,min(.65,ang(atan2(s.x-q.x,s.z-q.z)-q.g))):sin(T_*.6)*.25;
   q.gi+=(miraG-q.gi)*(1-exp(-dt*4));
   q.cab+=((huye?-.12:.12+.08*sin(T_*2.2))-q.cab)*(1-exp(-dt*5));
   const lc=g.luzEn(q.x,q.y+.5,q.z);uCa.uSo.value=lc?lc.sol:.65;
   uCa.uP.value.set(q.x,q.y,q.z,q.g);uCa.uE.value.set(q.pa,q.cab,q.gi,q.v)}
 };

 const tira=()=>{
  M.e.remove(grp);
  for(const o of[oHumo,oGa,oCa,oCu,oPu]){o.geometry.dispose();o.material.dispose()}
 };
 return{paso,tira,grp};
}
