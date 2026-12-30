// Abrir los ojos en una playa. Vale para cualquier sitio ya cargado: párpados, la arena a un palmo, tu propia mano, la tos, ponerse en pie; y la cámara sale por la nuca y se queda detrás de ti.
//   const D=despierta(M,s,cam,{so,cu,corto,mira}); en cada cuadro, EN VEZ de cam.pon: if(D.paso(dt))ya manda el juego. D.tira() si hay que cortar.
//   s = caminante (andar.js), ya puesto donde despierta · cam = camara() de andar.js · so = la mesa de sonido · cu = el soldado (M.soldado()): si se da, se esconde y se viste solo · mira = hacia dónde miran los ojos tumbado (rumbo; sin él, el suyo)
//   mojado:true = sales del agua: ropa y capa oscuras y con brillo. D.seca(k) la va secando (k de 0 a 1); vale también después de acabar
import * as T from 'three';import {alt as altT,cl,ss,lp} from './terreno.js';import {sumaMar} from './ruidos-mar.js';
const V=T.Vector3,{hypot,sin,cos,PI,min,max,exp,abs,sqrt,floor}=Math;
// ---------- la mano: una derecha, abierta y floja, palma abajo; los dedos hacia +z, el pulgar hacia +x (es una izquierda si se refleja). En metros ----------
const MU=[0,.031,-.056],NU=[[.033,.033,.040],[.010,.036,.047],[-.014,.033,.042],[-.036,.027,.031]],LA=[[.043,.026,.020],[.048,.029,.021],[.044,.027,.021],[.034,.020,.018]],RA=[[.0098,.0086,.0078,.0066],[.0101,.0088,.0080,.0068],[.0095,.0083,.0075,.0064],[.0083,.0072,.0066,.0056]],DOB=[[.08,.30,.24],[.12,.33,.25],[.15,.36,.26],[.16,.36,.26]],ABRE=[.16,.03,-.10,-.24],PUL=[[.022,.024,-.034,.0150],[.049,.021,-.004,.0118],[.066,.016,.024,.0100],[.076,.0105,.047,.0078]];
/** geometría y huesos de la mano, con el antebrazo; se hace una vez y se guarda */
let HECHA=null;function forma(){if(HECHA)return HECHA;const D=[];NU.forEach((n,i)=>{const J=[n.slice()];let a=0,p=n;for(let k=0;k<3;k++){a+=DOB[i][k];const l=LA[i][k],c=[p[0]+sin(ABRE[i])*cos(a)*l,p[1]-sin(a)*l,p[2]+cos(ABRE[i])*cos(a)*l];J.push(c);p=c}D.push({J,r:RA[i]})});D.push({J:PUL.map(p=>p.slice(0,3)),r:PUL.map(p=>p[3]),pul:true});
 const sm=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},cap=(x,y,z,A,B,r0,r1,ap=1)=>{const bx=B[0]-A[0],by=(B[1]-A[1])*ap,bz=B[2]-A[2],px=x-A[0],py=(y-A[1])*ap,pz=z-A[2],h=cl((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return hypot(px-bx*h,py-by*h,pz-bz*h)-lp(r0,r1,h)};
 const COD=[-.012,.060,-.335],MEDIO=[-.004,.047,-.20];
 const f=(x,y,z)=>{ // palma: cuatro huesos fundidos, el talón de la mano y el bulto del pulgar
  let d=1;for(let i=0;i<4;i++)d=sm(d,cap(x,y,z,[MU[0]+(1.5-i)*.011,MU[1]-.003,MU[2]+.006],NU[i],.0175,.0138,1.06),.018);d=sm(d,cap(x,y,z,[.016,.018,-.036],[.030,.017,.012],.0135,.0095),.016);d=sm(d,cap(x,y,z,[-.024,.017,-.034],[-.031,.017,.010],.0115,.0090),.016);
  // antebrazo: se estrecha en la muñeca
  d=sm(d,sm(cap(x,y,z,[MU[0],MU[1]+.001,MU[2]],MEDIO,.0225,.0300,1.22),cap(x,y,z,MEDIO,COD,.0300,.0375,1.08),.03),.020);
  // tendones que se marcan en el dorso
  for(let i=0;i<4;i++)d=sm(d,cap(x,y,z,[MU[0]+(1.5-i)*.0085,MU[1]+.0150,MU[2]+.018],[NU[i][0],NU[i][1]+.0085,NU[i][2]-.004],.0010,.0026),.0090);
  let m=1;for(const g of D){let q=1;for(let k=0;k<3;k++){q=sm(q,cap(x,y,z,g.J[k],g.J[k+1],g.r[k],g.r[k+1]),.0035);if(k)q=sm(q,hypot(x-g.J[k][0],y-g.J[k][1]-.0012,z-g.J[k][2])-g.r[k]*1.05,.004)}m=min(m,sm(d,q,g.pul?.016:.0085))}return m};
 // de la función a la malla: redes de superficie, y la normal sale del gradiente
 const h=.0031,O=[-.062,-.006,-.345],N=[48,34,146],G=new Float32Array(N[0]*N[1]*N[2]),ix=(i,j,k)=>(k*N[1]+j)*N[0]+i;for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++){const x=O[0]+i*h,y=O[1]+j*h,z=O[2]+k*h;G[ix(i,j,k)]=z<-.33?.02:z<-.09&&(y<.004||abs(x)>.052)?.02:f(x,y,z)}
 const P=[],I=[],id=new Int32Array(G.length).fill(-1);for(let k=0;k<N[2]-1;k++)for(let j=0;j<N[1]-1;j++)for(let i=0;i<N[0]-1;i++){let n=0,sx=0,sy=0,sz=0,m=0;const c=q=>G[ix(i+(q&1),j+(q>>1&1),k+(q>>2&1))];for(let q=0;q<8;q++)if(c(q)<0)m|=1<<q;if(m===0||m===255)continue;for(const[a,b]of ARI){const u=c(a),v=c(b);if(u<0===v<0)continue;const t=u/(u-v);sx+=lp(a&1,b&1,t);sy+=lp(a>>1&1,b>>1&1,t);sz+=lp(a>>2&1,b>>2&1,t);n++}id[ix(i,j,k)]=P.length/3;P.push(O[0]+(i+sx/n)*h,O[1]+(j+sy/n)*h,O[2]+(k+sz/n)*h)}
 for(let k=1;k<N[2]-1;k++)for(let j=1;j<N[1]-1;j++)for(let i=1;i<N[0]-1;i++){const a=G[ix(i,j,k)]<0;for(const[e,q]of[[[1,0,0],[[0,0,0],[0,-1,0],[0,-1,-1],[0,0,-1]]],[[0,1,0],[[0,0,0],[0,0,-1],[-1,0,-1],[-1,0,0]]],[[0,0,1],[[0,0,0],[-1,0,0],[-1,-1,0],[0,-1,0]]]]){if(a===G[ix(i+e[0],j+e[1],k+e[2])]<0)continue;const w=q.map(o=>id[ix(i+o[0],j+o[1],k+o[2])]);if(w.some(x=>x<0))continue;a?I.push(w[0],w[1],w[2],w[0],w[2],w[3]):I.push(w[0],w[2],w[1],w[0],w[3],w[2])}}
 const n=P.length/3,NO=new Float32Array(n*3),C=new Float32Array(n*3),B=new Uint8Array(n*2),W=new Float32Array(n*2),ru=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)};
 for(let v=0;v<n;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2],e=.0011,g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=hypot(...g)||1;NO.set(g.map(q=>q/l),v*3);
  // a qué falange va: la más cercana, repartida en la juntura
  let b=0,w=1,b2=0,m=.009,uña=0,pl=0;D.forEach((g_,d)=>{for(let k=0;k<3;k++){const A=g_.J[k],Z=g_.J[k+1],q=[0,1,2].map(c=>Z[c]-A[c]),t=[x-A[0],y-A[1],z-A[2]],L=hypot(...q),u=(t[0]*q[0]+t[1]*q[1]+t[2]*q[2])/L,D_=cap(x,y,z,A,Z,g_.r[k],g_.r[k+1]);if(D_<m-.0002&&(k||!g_.pul||u>.004)&&u>-.006){m=D_;b=1+d*3+k;w=ss(-.006,.007,u);b2=k?b-1:0;pl=max(0,1-abs(u)/.0035)*(k?1:.4);uña=k===2?ss(L*.30,L*.42,u)*(g_.pul?.8*ss(.86,.97,NO[v*3+1]*.90+NO[v*3]*.42):ss(.55,.80,NO[v*3+1])):0}}});B[v*2]=b;B[v*2+1]=b2;W[v*2]=w;W[v*2+1]=1-w;
  const ar=ru(floor(x*900),floor(y*900),floor(z*900)),su=ss(.012,.003,y)*(z>-.08?1:.5),mo=.92+.10*sin(x*95+z*41)*sin(z*63-y*50),no=ss(.2,.9,NO[v*3+1]);let c=[.53*mo,.300*mo,.195*mo];c=c.map((q,i)=>q*lp(.80,1,no)*(1-pl*[.16,.24,.26][i]));if(b>0)c=c.map((q,i)=>q*[1.03,.95,.93][i]);if(uña>.02)c=c.map((q,i)=>lp(q,[.70,.47,.37][i],uña*.7));const gr=ss(lp(1.2,.3,su),1.3,ar+su*.5);c=c.map((q,i)=>lp(q,[.74,.60,.43][i],gr*.8));
  // una correa de cuero en la muñeca
  if(z<-.098&&z>-.128){const q=1-ss(.012,.015,abs(z+.113));c=c.map((k,i)=>lp(k,[.085,.045,.026][i]*(1+.5*ar*.4),q));if(q>.3){P[v*3]+=NO[v*3]*.0022;P[v*3+1]+=NO[v*3+1]*.0022;P[v*3+2]+=NO[v*3+2]*.0022}}C.set(c.map(q=>q*.86),v*3)}
 return HECHA={P:Float32Array.from(P),N:NO,C,B,W,I,D,n}}
const ARI=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
/** mano(M,{izq}) → {o (malla suelta, sin meter en la escena), dedos(q)}: q = cuánto se dobla de más cada dedo [índice, corazón, anular, meñique, pulgar], en radianes por juntura; negativo, se estira */
export function mano(M,{izq=false,rug=.55,largo=1}={}){const F=forma(),g=new T.BufferGeometry(),P=F.P.slice(),N=F.N.slice();if(largo!==1)for(let i=2;i<P.length;i+=3)if(P[i]<-.14)P[i]=-.14+(P[i]+.14)*largo;g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(F.C,3));g.setIndex(F.I);
 const o=new T.Mesh(g,M.prep(new T.MeshStandardMaterial({vertexColors:true,roughness:rug,envMapIntensity:.9}),'mano'));o.frustumCulled=false;o.castShadow=o.receiveShadow=true;if(izq)o.scale.x=-1;
 const Mx=Array.from({length:16},()=>new T.Matrix4()),R=new T.Matrix4(),Q=new T.Matrix4(),eje=new V(),m=new Float32Array(16*12);
 const dedos=q=>{Mx[0].identity();F.D.forEach((d,i)=>{for(let k=0;k<3;k++){const A=d.J[k],b=1+i*3+k,a=(q[i]||0)*(d.pul?[.25,.5,.9]:[.55,1,.75])[k];if(d.pul)eje.set(.45,0,-.9).normalize();else eje.set(cos(ABRE[i]),0,-sin(ABRE[i]));R.makeRotationAxis(eje,a);R.setPosition(A[0]-(R.elements[0]*A[0]+R.elements[4]*A[1]+R.elements[8]*A[2]),A[1]-(R.elements[1]*A[0]+R.elements[5]*A[1]+R.elements[9]*A[2]),A[2]-(R.elements[2]*A[0]+R.elements[6]*A[1]+R.elements[10]*A[2]));Mx[b].multiplyMatrices(Mx[k?b-1:0],R)}});
  Mx.forEach((M_,b)=>{const e=M_.elements;m.set([e[0],e[4],e[8],e[12],e[1],e[5],e[9],e[13],e[2],e[6],e[10],e[14]],b*12)});
  for(let v=0;v<F.n;v++){const a=F.B[v*2];if(!a)continue;const b=F.B[v*2+1],w=F.W[v*2],u=F.W[v*2+1],x=F.P[v*3],y=F.P[v*3+1],z=F.P[v*3+2],i=F.N[v*3],j=F.N[v*3+1],k=F.N[v*3+2];for(let r=0;r<3;r++){const A=a*12+r*4,Z=b*12+r*4;P[v*3+r]=w*(m[A]*x+m[A+1]*y+m[A+2]*z+m[A+3])+u*(m[Z]*x+m[Z+1]*y+m[Z+2]*z+m[Z+3]);N[v*3+r]=w*(m[A]*i+m[A+1]*j+m[A+2]*k)+u*(m[Z]*i+m[Z+1]*j+m[Z+2]*k)}}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};
 return{o,dedos,tira(){o.removeFromParent();g.dispose();o.material.dispose()}}}
/** Los párpados: un hueco con forma de ojo en una hoja negra. pon(k): 0 cerrados … 1 abiertos del todo (y desaparece) */
export function parpados(){const d=document.createElement('div'),h=document.createElement('div');d.setAttribute('aria-hidden','true');Object.assign(d.style,{position:'fixed',inset:'0',overflow:'hidden',pointerEvents:'none',zIndex:4});Object.assign(h.style,{position:'absolute',left:'50%',top:'50%',width:'190vmax',borderRadius:'50%',boxShadow:'0 0 0 260vmax #000, inset 0 0 7vmin 5vmin #000',transform:'translate(-50%,-50%)',willChange:'height'});d.append(h);document.body.append(d);let u=-1;return{pon(k){k=cl(k);if(abs(k-u)<.002)return;u=k;d.style.display=k>=.995?'none':'';h.style.height=(k<.004?0:lp(4,230,k**1.5))+'vh';h.style.visibility=k<.004?'hidden':'';d.style.background=k<.004?'#000':'none'},tira(){d.remove()}}}
export function despierta(M,s,cam,{so=null,cu=null,corto=false,mira=null,mojado=false}={}){
 if(so?.viste){cu||=so;so=null}sumaMar(so);const alt=M.alt||altT,C=M.cam,lz=M.r.domElement,pa=parpados(),ma=M.vestuario?M.vestuario.piel.suelto():mano(M,{rug:.5}),yaw0=mira??s.g,X0=s.x,Z0=s.z,y0=alt(X0,Z0),fov1=C.aspect<1?62:50,fov0=C.aspect<1?70:60;M.e.add(ma.o);pa.pon(0);if(cu)cu.o.visible=false;
 // guion: [segundo, cuánto se abren los ojos]. El largo, dos intentos y a la tercera; el corto, de un golpe
 const K=corto?{ojos:[[0,0],[.55,0],[1.0,.55],[1.25,.15],[1.6,1]],blur:[[0,7],[1.0,5],[2.0,0]],tos:[1.5],alza:1.75,pie:3.7,mira:4.25,sale:5.9,am:.35}:{ojos:[[0,0],[1.7,0],[2.5,.30],[2.95,.26],[3.5,0],[4.1,0],[4.8,.62],[5.5,.55],[5.75,.06],[6.1,.8],[6.9,1]],blur:[[0,12],[3,9],[4.8,6],[6.2,3],[7.4,0]],tos:[7.1,7.9],alza:8.4,pie:11.4,mira:13.5,sale:15.4,am:1};
 const va=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,u]=L[i],[b,v]=L[i+1];return lp(u,v,ss(a,b,t))};
 // de tumbado a en pie: [cuánto lleva, alto de los ojos, giro de lado, cabeceo, adelante, rumbo de más]
 const PO=[[0,.125,1.38,-.02,0,0],[.20,.20,1.05,-.32,.02,-.05],[.42,.52,.46,-.72,.10,-.12],[.62,.86,.14,-.50,.12,.02],[.80,1.22,-.05,-.36,.06,.05],[1,1.60,0,-.02,0,0]],pose=u=>{let i=0;while(i<PO.length-2&&u>PO[i+1][0])i++;const a=PO[i],b=PO[i+1],k=ss(a[0],b[0],u);return a.map((x,j)=>lp(x,b[j],k))};
 const e_=new T.Euler(),q0=new T.Quaternion(),q1=new T.Quaternion(),p1=new V(),D_=new V(),bx=new V(),by=new V(),bz=new V(),mm=new T.Matrix4();const cer=C.near;C.near=.03;C.updateProjectionMatrix();let t=0,to=0,bl=-1,hT=0,gx=0,gy=0;
 const y1_=new V(0,1,0),z1_=new V(0,0,1);
 // la mano se queda donde la deja el cuerpo: delante de la cara, viniendo del pecho
 {const f=[sin(yaw0),cos(yaw0)],l=[-cos(yaw0),sin(yaw0)],a=.37,b=.02,x=X0+f[0]*a+l[0]*b,z=Z0+f[1]*a+l[1]*b,d=.06,n=new V((alt(x-d,z)-alt(x+d,z))/(2*d),1,(alt(x,z-d)-alt(x,z+d))/(2*d)).normalize();ma.o.position.set(x,alt(x,z)-.003,z);bz.set(-l[0]*.84+f[0]*.46,0,-l[1]*.84+f[1]*.46);bz.addScaledVector(n,-bz.dot(n)).normalize();bx.crossVectors(n,bz);mm.makeBasis(bx,n,bz);ma.o.quaternion.setFromRotationMatrix(mm);
  // de canto, apoyada en el meñique: así se le ven los cinco dedos. Y con algo de luz de la arena, que está a contraluz
  if(M.vestuario){ma.o.quaternion.premultiply(q0.setFromAxisAngle(y1_,-.45)).multiply(q0.setFromAxisAngle(z1_,.66));ma.o.position.y+=.010;const m=ma.o.material;m.emissiveMap=m.map;m.emissive.setScalar(.22);const c=ma.o.children[0]?.material;if(c){c.emissive.set('#2a1509');c.emissiveIntensity=.5}}}
 let telas=null;const moja=k=>{if(!cu)return;telas||=cu.o.children.filter(o=>o.material?.color&&o!==cu.cuerpo&&o!==cu.ropa&&o!==cu.pelo&&o!==cu.conCapa).map(o=>[o.material,o.material.color.clone(),o.material.roughness]);if(M.vestuario)M.vestuario.piel.un.moj.value=k;for(const[m,c,r]of telas){m.color.copy(c).multiplyScalar(lp(1,.52,k));m.roughness=r*lp(1,.62,k)}};
 const R={fin:false,mano:ma,seca:k=>moja(1-k),get t(){return t},dura:K.sale,
  /** mirar alrededor mientras se está en pie y antes de que salga la cámara */
  gira(a,b){if(t>K.pie-.4){gx=cl(gx-a,-1.2,1.2);gy=cl(gy+b,-.5,.5)}},
  paso(dt){if(R.fin)return true;const a=t;t+=dt;const en=x=>a<x&&t>=x;
   if(cu){s.paso(dt,0,0,false,-99);cu.viste(s.c,s.tela);if(mojado&&!telas)moja(1)}
   pa.pon(va(K.ojos,t));{const b=va(K.blur,t)+.9*max(0,to-.4);if(abs(b-bl)>.25||b<.1&&bl>0){bl=b<.1?0:b;lz.style.filter=bl?`blur(${bl.toFixed(1)}px)`:''}}
   for(const x of K.tos)if(en(x)){to=1;so?.pon('tos',{})}if(en(K.tos.at(-1)+1.05))so?.pon('boquea',{vol:.7});to=max(0,to-dt*2.6);
   // los dedos: primero nada, luego uno, luego arañan la arena
   const g1=corto?.9:4.5,g2=corto?1.3:5.9;if(en(g1+.1)||en(g2+.2))so?.pon('roza_arena',{vol:.8});{const v=ss(0,.5,t-g1)*ss(1.5,.9,t-g1),w=ss(0,.45,t-g2)*(1-.35*ss(.7,1.3,t-g2)),q=[0,1,2,3,4].map(i=>-.10+.035*sin(t*1.1+i)+v*(i<2?.32*sin((t-g1)*6-i*.9)**2:.06)+w*lp(.36,.24,i/4)*ss(i*.07,.4+i*.07,t-g2));ma.dedos(q)}
   // el cuerpo
   const u=cl((t-K.alza)/(K.pie-K.alza)),z=pose(u),re=sin(t*1.7)*.004*(1+to),c=to>0?sin((1-to)*17)*to**2:0,mi=K.pie<t?K.am*(.62*sin((t-K.pie)/(K.mira-K.pie)*2*PI)*ss(K.mira+.2,K.mira-.5,t)):0,yw=yaw0+z[5]+mi+gx+lp(0,s.g-yaw0,ss(.6,1,u)),ro=z[2]+.03*c,pi=z[3]+.07*c+.02*sin(t*1.7)*(1-u)-gy,x=X0+sin(yaw0)*z[4],zz=Z0+cos(yaw0)*z[4],pasos=u>.02&&u<1?.018*sin(u*24)*(1-u):0;
   if(u>.05)ma.o.visible=u<.42;if(en(K.alza+(K.pie-K.alza)*.3)||en(K.alza+(K.pie-K.alza)*.75))so?.pon('paso',{vol:.7});
   e_.set(pi,yw+PI,ro,'YXZ');q0.setFromEuler(e_);const y=max(alt(x,zz)+.11,lp(y0,alt(x,zz),1)+z[1]+re+.012*c+pasos);
   // y la salida por la nuca: hasta donde la quiere la cámara del juego
   const k=ss(K.mira,K.sale,t);if(k>0){if(!hT){hT=1;cam.li=false;cam.yaw=s.g+gx;cam.pit=.12;cam.d=cam.dist}cam.pon(dt,s,-99,1.42);p1.copy(C.position);q1.copy(C.quaternion);C.position.set(x,y,zz).lerp(p1,k);C.quaternion.copy(q0).slerp(q1,ss(0,.8,k));if(cu)cu.o.visible=hypot(C.position.x-s.x,C.position.z-s.z)>.62}
   else{C.position.set(x,y,zz);C.quaternion.copy(q0)}
   const f=lp(fov0,fov1,k);if(abs(C.fov-f)>.05){C.fov=f;C.updateProjectionMatrix()}
   if(t>=K.sale){R.tira();if(cu)cu.o.visible=true;return R.fin=true}return false},
  tira(){pa.tira();ma.tira();lz.style.filter='';C.near=cer;C.updateProjectionMatrix();R.fin=true}};
 // recién salido del mar anda derrengado (andar.js, «cansado»): medio minuto cabizbajo y a paso corto, y se le pasa según se seca
 if(mojado){s.cansado=1;const seca=R.seca;R.seca=k=>{seca(k);s.cansado=cl(1.15-k*1.5)}}
 return R}
