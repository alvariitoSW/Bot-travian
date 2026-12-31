// La flota, de noche: cada antorcha es un barco. Se ve la llama y su reflejo roto; la silueta, con el rayo. Una ola puede taparla entera.
// Cada luz se tapa y se destapa como con una tapa (tarda, y queda una rayita) o se apaga de golpe (nada queda). Los barcos van todos en un dibujo; las llamas, en otro.
import * as T from 'three';import {ancho,borda,fondo} from './cabeceo.js';
const {sin,cos,PI,max,min,abs,exp,hypot,atan,atan2,round,sqrt}=Math,V=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/** rumbo desde los ojos (° a la derecha) y metros: MAR-Y-CUADRO.md */
export const LUCES=[['izq3',-16.2,150],['izq2',-5,165],['izq1',-3.4,250],['delante',2.5,300],['dcha1',12.5,82],['dcha2',22.5,84],['dcha3',8,240]];
const OJO=[-.6,-16.6],FAR=new V(0,3.9,-18);/* dónde lleva la luz cada barco: en la popa, a 4,6 m del agua */
const silueta=M=>{const m=M.malla(),n=17,Z=Array.from({length:n+1},(_,i)=>-20.6+41.4*i/n);
 const F=Z.map(z=>{const b=ancho(z),g=borda(z),k=fondo(z);return[[-b*.1,g-.5],[-b+.12,g-.45],[-b,g],[-b*1.0,lz(g,k,.45)],[-b*.62,lz(g,k,.86)],[0,k],[b*.62,lz(g,k,.86)],[b,lz(g,k,.45)],[b,g],[b-.12,g-.45],[b*.1,g-.5]].map(([x,y])=>m.v([x,y,z],[x/b,y<0?-.4:.5,0],[0,0],0,1))});for(let i=0;i<n;i++)for(let k=0;k<10;k++)m.c(F[i][k],F[i+1][k],F[i+1][k+1],F[i][k+1]);
 for(const s of[-1,1])m.caja([s*3.55,.70,-.5],[.9,.5,25.2],0);m.caja([0,1.9,-17],[4.2,.3,6],0);
 m.tubo([[0,.4,-20.6,.24],[0,2.4,-21,.24],[0,4.4,-20.9,.2],[0,5.9,-19.9,.16],[0,6.6,-18.2,.10]],5,0,{cierra:false});for(let k=0;k<3;k++)m.tubo([[(k-1)*.12,4.9+k*.5,-20.6+k*.4,.14],[(k-1)*.3,6.4+k*.25,-19.3+k*.3,.13],[(k-1)*.34,6.9-k*.05,-17.4+k*.2,.03]],4,0,{ap:2.2,cierra:false});
 m.tubo([[0,-1,20.2,.2],[0,1.6,21,.2],[0,3.6,21,.17],[0,4.7,20.2,.08]],5,0,{cierra:false});m.tubo([[0,-.5,20,.28],[0,-.35,22.6,.12]],5,0,{cierra:false});
 m.tubo([[0,-1.2,2,.21],[0,5,1.8,.18],[0,11.5,1.6,.12]],6,0);
 m.tubo([-6.4,-4.4,-2.4,0,2.4,4.4,6.4].map((x,i)=>[x*.99,7.4-.012*x*x,1.7+x*.14,[.10,.30,.34,.30,.34,.30,.10][i]]),6,0);
 // jarcia: cintas finas, que desde lejos son rayas
 const cinta=(a,b,r)=>{const q=[[r,0,0],[0,0,r]];for(const d of q){const v=[a,b].flatMap(p=>[-1,1].map(s=>m.v(p.map((x,i)=>x+s*d[i]),[0,0,1],[0,0],0,1)));m.c(v[0],v[1],v[3],v[2])}};cinta([0,11,1.6],[0,4.4,20.4],.035);cinta([0,11,1.6],[0,5.2,-20.4],.035);for(const s of[-1,1]){cinta([0,10.2,1.6],[s*3.9,.95,-1.6],.03);cinta([0,10.2,1.6],[s*3.9,.95,5.0],.03);cinta([s*6.2,7.0,1.7],[s*2.6,2.4,-15],.025)}
 // timones
 for(const s of[-1,1]){m.tubo([[s*2.05,3.4,-18.2,.07],[s*2.3,-1.2,-20.2,.07]],3,0,{cierra:false});m.caja([s*2.3,-1.4,-20.3],[.08,2.0,.7],0,{r:[.4,0,0]})}
 // la gente: cabezas y hombros, una fila por banda, y cuatro de pie
 for(const s of[-1,1])for(let i=0;i<20;i++){const z=-12.2+i*1.22,x=s*(1.3+.5*((i*7)%3)/2);m.tubo([[x,.7,z,.30],[x,1.45,z+.08,.27],[x,1.82,z-.04,.12]],4,0,{cierra:false})}for(const[x,z,y]of[[.7,-16.4,2.05],[-.3,14.6,1.25],[.2,-5,.6],[-1.4,-17.2,2.05]])m.tubo([[x,y,z,.2],[x,y+1.35,z,.27],[x,y+1.75,z,.11]],4,0,{cierra:false});
 // remos: x, y desde el tolete; el tolete va en aG (banda, z) y la fase en aM
 for(const s of[-1,1])for(let i=0;i<22;i++){const z=-12.6+i*1.1,fa=.5+.5*sin(i*12.9+s),q=(x,y,k)=>m.v([s*x,y,k],[0,1,0],[s,z],1,fa),a=[q(0,.05,-.05),q(0,-.05,.05),q(5.7,.03,.03),q(5.7,-.03,-.03)],b=[q(5.6,0,-.13),q(5.6,0,.13),q(7.15,0,.13),q(7.15,0,-.13)];m.c(a[0],a[1],a[3],a[2]);m.c(b[0],b[1],b[2],b[3])}
 const g=m.geo();return g};
const lz=(a,b,t)=>a+(b-a)*t;
export const flota=(M,{luces=LUCES}={})=>{const n=luces.length,U=M.peso.U;
 const NEG={value:0};/* 1 = los cascos se recortan, negros, contra el cielo */
 const L=luces.map(([nombre,b,R],i)=>({nombre,i,b,R,x:OJO[0]-sin(b*PI/180)*R,z:OJO[1]+cos(b*PI/180)*R,tapa:0,meta:0,seg:.5,viva:1,arr:0,hundido:false,k:1,ve:1,p:new V()}));
 // ---- los barcos ----
 const gS=silueta(M),aB=new T.InstancedBufferAttribute(new Float32Array(n*2),2);gS.setAttribute('aB',aB);
 const S=new T.InstancedMesh(gS,M.pinta({neg:NEG},`attribute vec2 aG,aM,aB;varying vec3 w,nn,lo;varying float kl_;void main(){vec3 q=position,N=normal;if(aM.x>.5){float f=fract(t/2.6+aB.y+aM.y*.07),pu=smoothstep(.0,.06,f)-smoothstep(.42,.50,f),an=.175*cos(f*6.2832)*aG.x,ba=mix(-.115,-.262,pu)*aG.x;q.xy=mat2(cos(ba),sin(ba),-sin(ba),cos(ba))*q.xy;q.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xz;q+=vec3(aG.x*3.9,.72,aG.y);}lo=q;kl_=aB.x;mat4 m=modelMatrix*instanceMatrix;vec4 W_=m*vec4(q,1.);w=W_.xyz;nn=mat3(m)*N;gl_Position=projectionMatrix*viewMatrix*W_;}`,
 `uniform float neg;varying vec3 w,nn,lo;varying float kl_;void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(!gl_FrontFacing)N=-N;float r=min(1.,fl*2.6);vec3 c=mix(vec3(.034,.056,.069),vec3(.030,.043,.052),r)*(.78+.34*N.y+.22*sin(lo.y*9.)*step(abs(lo.x),3.6))+fl*vec3(.034,.046,.054)*smoothstep(.3,1.,N.y);
 vec3 d=lo-vec3(${FAR.toArray().map(x=>x.toFixed(2))});c+=kl_*vec3(1.,.40,.10)*.26/(1.6+dot(d,d))*(.5+.5*max(0.,dot(N,normalize(mat3(1.)*-d))));c=aire(c,w);vec3 dv=-Vv;/* sin rayo se funde con lo que tiene detrás: queda la luz */vec3 no=mix(vec3(.013,.026,.034),cielo(vec3(dv.x,max(dv.y,0.),dv.z))*.93,smoothstep(-.012,.004,dv.y))*(1.-.62*neg);gl_FragColor=vec4(mix(no+kl_*vec3(1.,.40,.10)*.22/(.9+dot(d,d)),c,.05+.95*r),clamp(max(max(r*3.,neg),.72+kl_*.9/(.5+dot(d,d))),0.,1.));`,{side:2,transparent:true}),n);S.frustumCulled=false;S.renderOrder=1;S.instanceMatrix.setUsage(T.DynamicDrawUsage);M.e.add(S);
 // ---- las llamas: gota y halo en el mismo cuadrado. Nunca menos de «puntos» puntos ----
 const gL=new T.BufferGeometry();gL.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));gL.setIndex([0,1,2,1,3,2]);const aP=new T.InstancedBufferAttribute(new Float32Array(n*4),4),aK=new T.InstancedBufferAttribute(new Float32Array(n*4),4);gL.setAttribute('aP',aP);gL.setAttribute('aK',aK);const px={value:4};
 const Q=new T.InstancedMesh(gL,M.pinta({px,uRes:M.U.uRes},`uniform float px;attribute vec4 aP,aK;varying vec2 u;varying vec4 K;varying float ni,se;void main(){u=position.xy;K=aK;se=aP.w;vec4 c=viewMatrix*vec4(aP.xyz,1.);float l=-c.z,s=max(.56,px*.62*l*uRes.y*2./projectionMatrix[1][1]);ni=exp(-l*.0011);c.xy+=position.xy*s*6.;gl_Position=aK.x<.004?vec4(0.,0.,2.,0.):projectionMatrix*c;}`,
 `varying vec2 u;varying vec4 K;varying float ni,se;void main(){vec2 q=u*6.;float n=texture2D(tL,vec2(q.x*.10+se*3.,q.y*.07-t*.55+se)).r-.45,ab=1.-K.y;q.x+=n*.55*smoothstep(-.6,1.4,q.y)+K.z*max(0.,q.y+.6);
 float y=(q.y+1.1)/2.7,wi=.98*sqrt(max(0.,y))*pow(max(0.,1.-y),.62)*1.45,ll=smoothstep(1.,.45,abs(q.x)/max(wi,.02))*step(0.,y)*step(y,1.);ll*=1.-smoothstep(-.06,.06,y-ab*1.06);
 float r=length(u),ha=(pow(max(0.,1.-r),3.4)*.34+pow(max(0.,1.-r*2.6),2.)*.55)*ab*ab;vec3 c=mix(vec3(2.0,.48,.05),vec3(5.0,2.3,.62),smoothstep(.15,.9,ll)*smoothstep(1.,.1,y))*ll+vec3(1.,.36,.085)*ha;
 float ra=smoothstep(.28,.05,abs(q.y+.95))*smoothstep(.62,.15,abs(q.x))*smoothstep(.75,1.,K.y);c+=vec3(.80,.27,.060)*ra;gl_FragColor=vec4(c*K.x*ni,1.);`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),1);Q.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);Q.count=n;Q.frustumCulled=false;Q.renderOrder=6;M.e.add(Q);
 const te=U.tR.value,D=te.image.data,m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),po=new V(),es=new V(),R0=new Float32Array(3072),c_=(i)=>typeof i==='string'?L.find(l=>l.nombre===i):L[i];
 const X={L,S,Q,neg:NEG,triangulos:gS.index.count/3,/** cosas que tapan reflejos: {x,z,radio} (las rocas) */tapan:[],luz:c_,
  puntos(p){px.value=p},
  /** se cierra de arriba abajo, en «seg» segundos; queda una rayita. El barco sigue ahí */
  tapa(i,seg=.5){const l=c_(i);l.meta=1;l.seg=seg},destapa(i,seg=.4){const l=c_(i);l.meta=0;l.seg=seg},
  /** de golpe, en un cuadro, con su reflejo. hundido: además ya no hay barco, y deja un círculo blanco de «hueco» metros */
  apaga(i,{hundido=false,hueco=14}={}){const l=c_(i);l.viva=0;if(hundido){l.hundido=true;if(hueco){U.esp.value[2].set(l.x+(l.dx||0),l.z+13,hueco*.62,1);X.tH=0}}},
  /** algo tira de él: u de 0 a 1. La popa sube, se tuerce y cae */
  arrastra(i,u){c_(i).arr=cl(u,0,2.4)},
  enciende(i){Object.assign(c_(i),{viva:1,tapa:0,meta:0,arr:0,hundido:false})},
  reinicia(){for(const l of L)Object.assign(l,{viva:1,tapa:0,meta:0,arr:0,hundido:false,py:undefined});U.esp.value[2].w=0;X.tH=null},tH:null,
  mueve(dt){const t=M.W.t.value,o=M.cam.position,k5=1-exp(-dt*3);R0.fill(0);if(X.tH!=null){X.tH+=dt;U.esp.value[2].w=ss(0,.35,X.tH)*(1-.55*ss(2.5,8,X.tH))}
   for(const l of L){const cz=l.z-FAR.z,h=(a,b)=>M.marEn(l.x+a,cz+b),a=h(0,15),b=h(0,0),c=h(0,-15),d=h(3,0),f=h(-3,0),y=(a+b*2+c)/4,pi=atan((a-c)/30)*.85,ro=atan((d-f)/6)*.6;if(l.py===undefined||dt<=0){l.py=y;l.pp=pi;l.pr=ro}else{l.py+=(y-l.py)*k5;l.pp+=(pi-l.pp)*k5;l.pr+=(ro-l.pr)*k5}
    if(l.tapa!==l.meta)l.tapa=l.meta>l.tapa?min(1,l.tapa+dt/l.seg):max(0,l.tapa-dt/l.seg);
    // lo que tira tira de la proa: la popa se levanta, el casco se tumba y todo se va abajo
    const u=l.arr,su=ss(0,.5,u),to=ss(.25,1.05,u),ba=ss(.5,1,u),mas=max(0,u-1);e.set(-l.pp+.23*su+.26*ba+.12*mas,.40*to,l.pr-1.02*to-.2*mas);q.setFromEuler(e);po.set(l.x,l.py+.70-4.2*ba*ba-.25*su-9*mas,cz+1.5*to);es.setScalar(l.hundido?0:1);m4.compose(po,q,es);S.setMatrixAt(l.i,m4);
    l.p.copy(FAR).applyMatrix4(m4);if(l.hundido)l.p.set(l.x,l.py,l.z);
    const pa=1+.12*(sin(t*(13+l.i*1.7)+l.i*2)*.6+sin(t*(21-l.i)+l.i*5)*.4),ci=l.tapa<.02?1:(1-l.tapa)**1.3,k=l.viva*l.k*pa;aP.setXYZW(l.i,l.p.x,l.p.y,l.p.z,l.i*.37+.1);aK.setXYZW(l.i,k,l.tapa,.5*to,0);aB.setXY(l.i,l.viva*ci*pa,l.i*.29);
    // ¿le llega la vista por encima de las olas, y sin rocas delante?
    const dx=l.p.x-o.x,dz=l.p.z-o.z,R=hypot(dx,dz);let li=9;for(let j=2;j<11;j++){const v=j/11.3;li=min(li,o.y+(l.p.y-o.y)*v-M.marEn(o.x+dx*v,o.z+dz*v))}let ve=ss(-.5,.7,li);for(const r of X.tapan)if(!r.oculta){const ax=r.x-o.x,az=r.z-o.z,A=hypot(ax,az);if(A<R){const g=abs(atan2(ax*dz-az*dx,ax*dx+az*dz));ve*=ss(r.radio*.72/A,r.radio*1.1/A,g)}}l.ve=ve;
    const I=k*ci*ve*(R<100?1:.36);if(I>.004){const c0=(atan2(-dx,dz)/(2*PI)+.5)*1024-.5;for(let j=-14;j<=14;j++){const i=round(c0)+j,g=(i-c0)*.3516,w=((i%1024)+1024)%1024;R0[w*3]=max(R0[w*3],I*exp(-g*g/.16));const an=I*exp(-g*g/.95)*.85;if(an>R0[w*3+1])R0[w*3+1]=an;R0[w*3+2]=max(R0[w*3+2],R/420)}}}
   for(let i=0;i<1024;i++){D[i*4]=min(255,R0[i*3]*200);D[i*4+1]=min(255,R0[i*3+1]*200);D[i*4+2]=min(255,R0[i*3+2]*255);D[i*4+3]=255}te.needsUpdate=true;S.instanceMatrix.needsUpdate=aB.needsUpdate=aP.needsUpdate=aK.needsUpdate=true}};
 M.flotaOtros=X;return X};
