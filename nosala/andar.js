// Andar por la playa: obstáculos, agua, pasos sin patinar y cámara detrás. No dibuja; mueve al soldado y a la cámara.
import {alt,ALTA,cl,ss,lp} from './terreno.js';
const X0=-32,Z0=-52,C=.25,W=256,H=384;
// casillas ocupadas: lo que queda entre la rodilla y la cabeza de alguien que anda por ahí
export function obstaculos(P,I){const g=new Uint8Array(W*H);const pon=(x,y,z)=>{const i=Math.floor((x-X0)/C),j=Math.floor((z-Z0)/C);if(i<0||j<0||i>=W||j>=H)return;const h=y-alt(x,z);if(h>.30&&h<1.75)g[j*W+i]=1};
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,L=Math.max(Math.hypot(P[b]-P[a],P[b+2]-P[a+2],P[b+1]-P[a+1]),Math.hypot(P[c]-P[a],P[c+2]-P[a+2],P[c+1]-P[a+1]),Math.hypot(P[c]-P[b],P[c+2]-P[b+2],P[c+1]-P[b+1])),n=Math.min(40,Math.ceil(L/.15));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;pon(P[a]*w+P[b]*u+P[c]*v,P[a+1]*w+P[b+1]*u+P[c+1]*v,P[a+2]*w+P[b+2]*u+P[c+2]*v)}}
 const ob={g,ocupa(x,z,r=.28){for(let j=Math.floor((z-r-Z0)/C);j<=Math.floor((z+r-Z0)/C);j++)for(let i=Math.floor((x-r-X0)/C);i<=Math.floor((x+r-X0)/C);i++){if(i<0||j<0||i>=W||j>=H)return true;if(!g[j*W+i])continue;const qx=cl(x,X0+i*C,X0+(i+1)*C),qz=cl(z,Z0+j*C,Z0+(j+1)*C);if((x-qx)**2+(z-qz)**2<r*r)return true}return false}};
 // desde cada casilla, por dónde se llega a la arena seca rodeando las cosas: por ahí empuja el agua cuando sube
 const N=W*H,lejos=new Int32Array(N).fill(-1),cola=new Int32Array(N);let a=0,b=0;const cx=i=>X0+(i%W+.5)*C,cz=i=>Z0+((i/W|0)+.5)*C;const pared=new Uint8Array(N);for(let i=0;i<N;i++){pared[i]=ob.ocupa(cx(i),cz(i),.3)?1:0;if(!pared[i]&&alt(cx(i),cz(i))>ALTA-.35){lejos[i]=0;cola[b++]=i}}
 const V8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];const abre=ciego=>{while(a<b){const i=cola[a++],x=i%W,y=i/W|0;for(const[dx,dy]of V8){const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(lejos[j]>=0||pared[j]&&!ciego)continue;if(!ciego&&dx&&dy&&(pared[y*W+u]||pared[v*W+x]))continue;lejos[j]=lejos[i]+1;cola[b++]=j}}};abre(false);
 // los huecos cerrados (dentro del casco) también tienen salida
 a=0;abre(true);
 ob.sale=(x,z)=>{const i=cl(Math.floor((x-X0)/C),0,W-1),j=cl(Math.floor((z-Z0)/C),0,H-1);let k=lejos[j*W+i],q=[0,1];for(const[dx,dy]of V8){const u=i+dx,v=j+dy;if(u<0||v<0||u>=W||v>=H)continue;const l=lejos[v*W+u];if(l>=0&&l<k){k=l;q=[X0+(u+.5)*C-x,Z0+(v+.5)*C-z]}}const L=Math.hypot(...q)||1;return[q[0]/L,q[1]/L]};
 return ob}
const ang=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
export function caminante(D,ob,{x=0,z=0,g=0,huella=()=>{}}={}){
 const A=D.clips.andar,R=D.clips.correr,mA=A.perfil.reduce((a,b)=>a+b)/A.n,VA=mA*1.32,VR=2.85*1.12,zA=mA*A.dur,zR=2.85*R.dur;const ap=D.ind.a.andar.apoyo,ar=D.ind.a.correr.apoyo,DF=ar[0][0]/R.n-ap[0][0]/A.n;
 const s={x,z,y:alt(x,z),g,v:0,fa:0,tq:0,giro:0,vg:0,agua:0,lib:1,saca:false,w:{quieto:1,andar:0,correr:0},f:{quieto:0,andar:0,correr:0},VA,VR,
  paso(dt,ox,oz,corre,niv){const L=Math.hypot(ox,oz),h=niv-alt(s.x,s.z);s.agua=h;const fr=1-.72*ss(.05,.85,h);let meta=L>.05?(corre?VR:VA)*fr:0;
   // si la marea le llega al pecho, sale él solo hacia la arena
   if(h>1.12)s.saca=true;else if(h<.95)s.saca=false;if(s.saca&&ob.sale){[ox,oz]=ob.sale(s.x,s.z);meta=cl(.9+(h-1.05)*5,.9,2.4)}const va=s.saca&&ob.sale?1:L;
   if(va>.05){const d=ang(Math.atan2(ox,oz)-s.g),mx=(s.v>2?6.5:8.5)*dt,p=cl(d*(1-Math.exp(-dt*11)),-mx,mx);s.vg=lp(s.vg,p/dt,1-Math.exp(-dt*8));s.g=ang(s.g+p);if(Math.abs(d)>1.7)meta*=.25;if(s.saca)s.g=ang(s.g+d*(1-Math.exp(-dt*5)))}else s.vg=lp(s.vg,0,1-Math.exp(-dt*8));
   s.giro=lp(s.giro,cl(s.vg*.10,-.45,.45),1-Math.exp(-dt*6));
   s.v=meta>s.v?Math.min(meta,s.v+dt*6.5):Math.max(meta,s.v-dt*9);
   // «lib» es cuánto avanza de verdad: contra una pared, las piernas se paran
   const vv=s.v*s.lib,k=cl((vv-VA)/(VR-VA)),a=cl(vv/(VA*.55));s.w.quieto=1-a;s.w.andar=a*(1-k);s.w.correr=a*k;
   // la fase sale de lo andado: el pie apoyado se queda donde cayó
   const f0=s.fa,n=A.n,q=((f0%1+1)%1)*n,i=Math.floor(q)%n,pe=lp(A.perfil[i],A.perfil[(i+1)%n],q-Math.floor(q))/mA,inst=s.v*lp(pe,1,k);const zan=lp(zA,zR,k);s.fa+=vv*dt/zan;s.tq+=dt;
   s.f.andar=s.fa;s.f.correr=s.fa+DF;s.f.quieto=s.tq/D.clips.quieto.dur;
   // pasos: huella donde se apoya cada pie
   if(s.v>.3){const cj=Math.cos(s.g),sj=Math.sin(s.g);ap.forEach(([fr_,px,pz],lado)=>{const c=fr_/n;if(Math.floor(s.fa-c)!==Math.floor(f0-c)){const lx=lp(px,ar[lado][1],k),lz=lp(pz,ar[lado][2],k)+.06;huella(s.x+lx*cj+lz*sj,s.z-lx*sj+lz*cj,s.g,lado===0,niv)}})}
   // mover, resbalando por los obstáculos
   let mx=Math.sin(s.g)*inst*dt,mz=Math.cos(s.g)*inst*dt;const ax=s.x,az=s.z,pide=Math.hypot(mx,mz);const hon=(x,z)=>niv-alt(x,z)>1.05&&niv-alt(x,z)>h;const no=(x,z)=>ob.ocupa(x,z)&&!ob.ocupa(s.x,s.z)||hon(x,z)||Math.abs(x)>30||z>40||z<-50;
   if(!no(s.x+mx,s.z+mz)){s.x+=mx;s.z+=mz}else if(Math.abs(mx)>pide*.05&&!no(s.x+mx,s.z))s.x+=mx;else if(Math.abs(mz)>pide*.05&&!no(s.x,s.z+mz))s.z+=mz;
   if(pide>1e-4)s.lib=lp(s.lib,cl(Math.hypot(s.x-ax,s.z-az)/pide),1-Math.exp(-dt*12));else s.lib=1;
   // último recurso: si algo lo encierra y el agua sigue subiendo, lo saca flotando
   if(h>1.3&&s.lib<.3&&ob.sale){const[ux,uz]=ob.sale(s.x,s.z);s.x+=ux*1.6*dt;s.z+=uz*1.6*dt}
   const y=alt(s.x,s.z);s.y=lp(s.y,y,1-Math.exp(-dt*18))}};return s}
export function camara(cam,ob){const c={yaw:Math.PI,pit:.16,alza:0,dist:3.7,d:3.7,x:0,y:0,z:0,li:false,
 pon(dt,s,niv,al=1.62){const sx=s.x,sy=s.y+al,sz=s.z,k=1-Math.exp(-dt*14),ky=1-Math.exp(-dt*7);if(!c.li){c.x=sx;c.y=sy;c.z=sz;c.li=true}c.x=lp(c.x,sx,k);c.z=lp(c.z,sz,k);c.y=lp(c.y,sy,ky);
  const sy_=Math.sin(c.yaw),cy_=Math.cos(c.yaw),rayo=p=>{const cp=Math.cos(p),dx=-sy_*cp,dy=Math.sin(p),dz=-cy_*cp;for(let q=.3;q<=c.dist;q+=.2){const x=c.x+dx*q,y=c.y+dy*q,z=c.z+dz*q;if(y-alt(x,z)<1.8&&ob.ocupa(x,z,.16)||y<alt(x,z)+.28)return Math.max(.6,q-.25)}return c.dist};
  // si detrás hay algo, la cámara mira por encima en vez de pegarse a la espalda
  let al_=0;if(rayo(c.pit)<c.dist*.8){let m=0;for(let e=0;e<=1.01;e+=.1){const p=Math.min(1.3,c.pit+e),d=rayo(p);if(d>m+.15){m=d;al_=p-c.pit}if(d>=c.dist*.8)break}}c.alza=lp(c.alza,al_,1-Math.exp(-dt*(al_>c.alza?12:2.5)));
  const pt=c.pit+c.alza,D=rayo(pt),cp=Math.cos(pt),dx=-sy_*cp,dy=Math.sin(pt),dz=-cy_*cp;
  c.d=D<c.d?lp(c.d,D,1-Math.exp(-dt*18)):lp(c.d,D,1-Math.exp(-dt*3));const lx=.42*Math.cos(c.yaw),lz=-.42*Math.sin(c.yaw);const px=c.x+dx*c.d-lx,pz=c.z+dz*c.d-lz,py=Math.max(c.y+dy*c.d,alt(px,pz)+.3,niv+.3);cam.position.set(px,py,pz);cam.lookAt(c.x-lx-dx*6,c.y-dy*6,c.z-lz-dz*6)}};return c}
