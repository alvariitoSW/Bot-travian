// La tablilla de cera: dos hojas de madera con bisagra. En una raya el mapa de lo que ya ha visto; en la otra, lo que ha aprendido. No para el juego: es una cosa que lleva encima.
import * as T from 'three';import {borde,camino,CUR,ARB,HITOS} from './isla.js';
const {hypot,sin,cos,max,min,floor,PI}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x));
const X0=-46,Z0=-108,LX=116,LZ=160,W=620,H=856,C=4,NX=LX/C,NZ=LZ/C; // el trozo de isla que cabe, y las casillas de lo visto
export const AN=.200,AL=AN*H/W;
const az=(()=>{let s=7;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
/** el contorno de la isla en tramos cortos */
const costa=(()=>{const L=[],d=2;const v=(x,z)=>borde(x,z);for(let z=Z0;z<Z0+LZ;z+=d)for(let x=X0;x<X0+LX;x+=d){const a=v(x,z),b=v(x+d,z),c=v(x+d,z+d),e=v(x,z+d),P=[];const p=(q,r,x1,z1,x2,z2)=>{if((q>0)!==(r>0)){const k=q/(q-r);P.push([x1+(x2-x1)*k,z1+(z2-z1)*k])}};p(a,b,x,z,x+d,z);p(b,c,x+d,z,x+d,z+d);p(c,e,x+d,z+d,x,z+d);p(e,a,x,z+d,x,z);if(P.length>=2)L.push([P[0],P[1]])}return L})();
export function tablilla({prep,e}){
 const o=new T.Group(),mad=prep(new T.MeshStandardMaterial({color:'#6b4526',roughness:.6,envMapIntensity:.9}),'tab-m');
 const lienzo=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},hoja=()=>{const c=lienzo(),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  // la cera no espera a la luna para leerse: lleva un poco de luz propia
  const m=prep(new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#b9b4c4',emissiveIntensity:.62,roughness:.42,envMapIntensity:.7}),'tab-c'),g=new T.Group();
  const caja=(w,h,d,x,y,z)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),mad);a.position.set(x,y,z);a.castShadow=true;g.add(a)};caja(AN+.026,AL+.026,.006,0,0,-.005);for(const s of[-1,1]){caja(.013,AL+.026,.010,s*(AN/2+.0065),0,0);caja(AN+.026,.013,.010,0,s*(AL/2+.0065),0)}
  const p=new T.Mesh(new T.PlaneGeometry(AN,AL),m);p.position.z=-.001;g.add(p);return{c,t,g,x:c.getContext('2d')}};
 const A=hoja(),B=hoja(),bi=new T.Group();B.g.position.x=-(AN/2+.016);A.g.position.x=AN/2+.016;bi.add(A.g);o.add(B.g,bi);for(const y of[-.075,.075]){const a=new T.Mesh(new T.TorusGeometry(.008,.0022,6,12),mad);a.position.set(0,y,-.002);a.rotation.x=PI/2;o.add(a)}
 const punzon=new T.Group();{const m=prep(new T.MeshStandardMaterial({color:'#d8cdb4',roughness:.5}),'tab-p'),a=new T.Mesh(new T.CylinderGeometry(.0032,.0010,.125,7),m);a.position.y=.0625;punzon.add(a);const b=new T.Mesh(new T.BoxGeometry(.012,.014,.003),m);b.position.y=.128;punzon.add(b)}o.add(punzon);o.visible=false;e.add(o);o.traverse(m=>{m.frustumCulled=false});
 const visto=new Uint8Array(NX*NZ);const px=(x,z)=>[(x-X0)/LX*W,(z-Z0)/LZ*H],vis=(x,z)=>visto[floor((z-Z0)/C)*NX+floor((x-X0)/C)]||0;
 // ---- dibujar rayando ----
 const cera=(x)=>{x.fillStyle='#4b2a1e';x.fillRect(0,0,W,H);for(let i=0;i<240;i++){x.fillStyle=`rgba(${az()<.5?'104,62,44':'34,18,14'},${.05+az()*.08})`;x.beginPath();x.ellipse(az()*W,az()*H,20+az()*90,6+az()*24,az()*3,0,7);x.fill()}};
 const raya=(x,P,g=3,a=.9)=>{g*=1.55;x.lineCap=x.lineJoin='round';for(const[dx,co,w]of[[1.6,`rgba(8,4,3,${a*.8})`,g+1.6],[0,`rgba(246,228,190,${a})`,g]]){x.strokeStyle=co;x.lineWidth=w;x.beginPath();P.forEach(([u,v],i)=>{i?x.lineTo(u+dx,v+dx):x.moveTo(u+dx,v+dx)});x.stroke()}};
 const tiembla=(P,k=1.6)=>P.map(([a,b],i)=>[a+sin(i*2.3+a)*k*.6,b+cos(i*1.7+b)*k*.6]);
 const letra=(x,s,u,v,t,al='left',a=.92)=>{x.font=`italic ${t}px Georgia,"Times New Roman",serif`;x.textAlign=al;x.fillStyle='rgba(8,4,3,.8)';x.fillText(s,u+1.6,v+1.6);x.fillStyle=`rgba(246,228,190,${a})`;x.fillText(s,u,v)};
 /** estado: {x,z,g} del soldado, oido = último sitio donde lo oyó (o null), arco = [x,z] si sabe dónde está */
 const mapa=(q)=>{const x=A.x;cera(x);
  for(const[a,b]of costa)if(vis((a[0]+b[0])/2,(a[1]+b[1])/2)>1||vis(a[0]+4,a[1])||vis(a[0]-4,a[1])||vis(a[0],a[1]+4)||vis(a[0],a[1]-4)){const p=px(...a),r=px(...b);raya(x,tiembla([p,r]),4,.95);const n=[-(r[1]-p[1]),r[0]-p[0]],l=hypot(...n)||1,s=borde(a[0]+n[0]/l*3,a[1]+n[1]/l*3)>0?-1:1;if((floor(a[0]*3+a[1]*7)&3)===0)raya(x,[[p[0]+n[0]/l*s*4,p[1]+n[1]/l*s*4],[p[0]+n[0]/l*s*13,p[1]+n[1]/l*s*13+3]],1.6,.6)}
  // matas y piedras, para que el trozo visto parezca un sitio
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const h_=sin(i*12.9898+j*78.233)*43758.5453,h=h_-floor(h_);if(visto[j*NX+i]<2||h>.17)continue;const X=X0+(i+.2+h*3.4)*C,Z=Z0+(j+.5)*C;if(borde(X,Z)<5||camino(X,Z)<3.5||hypot(X-ARB[0],Z-ARB[1])<15)continue;const[u,v]=px(X,Z);raya(x,[[u-7,v-9],[u-2,v+4]],1.5,.5);raya(x,[[u,v-13],[u,v+4]],1.5,.5);raya(x,[[u+7,v-9],[u+2,v+4]],1.5,.5)}
  for(const[X,Z,R]of q.piedras||[])if(R>.55&&vis(X,Z)&&hypot(X-ARB[0],Z-ARB[1])>5){const[u,v]=px(X,Z),r=5+R*3.4,c=[];for(let i=0;i<=8;i++)c.push([u+cos(PI+i/8*PI)*r*1.25,v+sin(PI+i/8*PI)*r]);c.push(c[0]);raya(x,c,2.2,.8)}
  let t=[];const suelta=()=>{if(t.length>1)raya(x,tiembla(t),2.6,.75);t=[]};CUR.forEach((p,i)=>{if(vis(...p)&&(i%6)<4)t.push(px(...p));else suelta()});suelta();
  {const[u,v]=px(...ARB);raya(x,[[u,v+12],[u-2,v-10]],5);raya(x,[[u-1,v],[u-16,v-16]],3);raya(x,[[u,v-3],[u+15,v-18]],3);const co=[];for(let i=0;i<=22;i++){const a=PI+i/22*PI;co.push([u+cos(a)*36+sin(i*2.1)*3,v-18+sin(a)*24+cos(i*2.7)*3])}raya(x,co,3.4);raya(x,[[u-36,v-18],[u-20,v-15],[u,v-20],[u+20,v-15],[u+36,v-18]],2.4);for(const k of[-22,-9,12,25])raya(x,[[u+k,v-15],[u+k+1,v+3]],1.6,.7)}
  for(const h of HITOS)if(vis(...h)){const[u,v]=px(...h);for(const[k,r]of[[0,7],[-9,5.5],[-16,4]]){const c=[];for(let i=0;i<=10;i++)c.push([u+cos(i*.63)*r*1.3,v+k+sin(i*.63)*r*.7]);raya(x,c,2)}}
  if(q.oido&&vis(q.oido.x,q.oido.z)){const[u,v]=px(q.oido.x,q.oido.z),c=[],d=[];for(let i=0;i<=16;i++){const a=i/16*PI;c.push([u-24+48*i/16,v-sin(a)*15]);d.push([u-24+48*i/16,v+sin(a)*13])}x.save();x.shadowColor='#a02018';raya(x,c,3.4);raya(x,d,3.4);x.restore();raya(x,[[u-15,v-17],[u+15,v+17]],5);raya(x,[[u+15,v-17],[u-15,v+17]],5)}
  {const[u,v]=px(q.x,q.z),f=[sin(q.g),cos(q.g)],n=[-f[1],f[0]];raya(x,[[u-f[0]*13+n[0]*10,v-f[1]*13+n[1]*10],[u+f[0]*17,v+f[1]*17],[u-f[0]*13-n[0]*10,v-f[1]*13-n[1]*10],[u-f[0]*6,v-f[1]*6],[u-f[0]*13+n[0]*10,v-f[1]*13+n[1]*10]],3.6,1)}A.t.needsUpdate=true};
 /* si no cabe todo, se escribe un poco más pequeño: lo último nunca se queda fuera */const notas=L=>{const x=B.x,al=L.reduce((a,[,s])=>a+58+s.length*52+34,-34),k=min(1,(H-84)/al);cera(x);let y=38+60*k;for(const[t,s]of L){letra(x,t,46,y,62*k);y+=58*k;for(const l of s){letra(x,l,46,y,44*k,'left',.84);y+=52*k}y+=34*k}B.t.needsUpdate=true};
 const M={o,punzon,AN,AL,/** marca lo que se ve desde aquí */mira(x,z,R=24){let n=0;for(let j=floor((z-R-Z0)/C);j<=floor((z+R-Z0)/C);j++)for(let i=floor((x-R-X0)/C);i<=floor((x+R-X0)/C);i++){if(i<0||j<0||i>=NX||j>=NZ)continue;const d=hypot(X0+(i+.5)*C-x,Z0+(j+.5)*C-z);if(d<R&&!visto[j*NX+i]){visto[j*NX+i]=d<R*.8?2:1;n++}else if(d<R*.8)visto[j*NX+i]=2}return n},olvida(){visto.fill(0)},mapa,notas,
  /** abre: 0 cerrada … 1 abierta */abre(k){bi.rotation.y=-(1-k)*(PI-.10)-.16*k;o.visible=k>.001}};
 return M}
