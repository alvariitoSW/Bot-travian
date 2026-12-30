// Actores: el soldado y los muertos. Andan con el banco de movimientos del juego y hacen gestos sueltos de captura.
import * as T from 'three';import {alt} from './terreno.js';import {banco,cuerpo} from './mov.js';import {NJ,J,qnor,qmul,qeje,slerp} from './cuerpo.js';import {gestos} from './gesto.js';import {capa} from './capa.js';import {abre} from './datos.js';
const V=T.Vector3,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function actor(B,GB,{x=0,z=0,g=0,capa:tela=false,retoque=false,veto='c',H=1}={}){
 const c=cuerpo(B,{x,z,g,alt}),ge=retoque?gestos(B):null,cp=tela?capa(B.E.C,alt):null,L2=new Float32Array(NJ*4),L3=new Float32Array(NJ*4),ant=new Float32Array(NJ*4),o={},o2={};let mez=0;
 const a={c,cp,ge,vx:0,vz:0,rum:null,tipo:null,ges:null,mira:null,alto:0,pisada:null,extra:null,niv:-9,
  /** tipos de paso que puede usar: 'v', 'l', 's'… */
  usa(t){a.tipo=t;a.vet=B.clips.map(k=>!t.includes(k[1]));return a},
  va(vx,vz,rum=null){a.vx=vx;a.vz=vz;a.rum=rum;return a},
  gesto(n,{r=1,esp=0,t0=0,queda=false,mz=.16}={}){const q=GB.ind.g[n];ant.set(c.L);const y0=c.oy,x0=c.ox,z0=c.oz;a.ges={n,q,t:t0,r,esp,queda,mz,y0,x0,z0,u:0};return a},
  paso(dt){const G=a.ges;if(G){G.t+=dt*G.r;G.u+=dt;const fm=G.q.n-1.01,f=G.t*30;if(f>=fm&&!G.queda){a.ges=null;mez=.22;ant.set(c.L);c.sx=c.x;c.sz=c.z;c.sg=c.g;c.svx=c.svz=c.sax=c.saz=c.sw=0;c.tb=0}
   {const f1=Math.min(fm,f),i=Math.floor(f1),u=f1-i,k=G.q.ini+i;GB.lee(k,G.esp,L2);GB.lee(k+1,G.esp,L3);for(let j=0;j<NJ*4;j++){L2[j]/=32767;L3[j]/=32767}for(let j=0;j<NJ;j++)slerp(L2,j*4,L2,j*4,L3,j*4,u);GB.av(k,G.esp,o);GB.av(k+1,G.esp,o2);for(const n of['vx','vz','om','x','y','z'])o[n]=o[n]*(1-u)+o2[n]*u;const w=cl(G.u/G.mz),s=w*w*(3-2*w);for(let j=0;j<NJ;j++)slerp(c.L,j*4,ant,j*4,L2,j*4,s);
    const v=f>=fm?0:G.r;c.vx=o.vx*v;c.vz=o.vz*v;c.om=o.om*v;c.ox=G.x0*(1-s)+o.x*s;c.oy=G.y0*(1-s)+o.y*s;c.oz=G.z0*(1-s)+o.z*s;c.con=o.c;const co=Math.cos(c.g),si=Math.sin(c.g);c.x+=(c.vx*co+c.vz*si)*dt;c.z+=(-c.vx*si+c.vz*co)*dt;c.g+=c.om*dt;c.sx=c.x;c.sz=c.z;c.sg=c.g;c.svx=c.svz=0}
   c.asienta(dt,{fijo:!/cae|salto|levanta|arrastra/.test(G.n),retoca:P=>{a.extra&&a.extra(P)}})}
  else{const v=Math.hypot(a.vx,a.vz);c.paso(dt,a.vx,a.vz,a.rum===null&&v>.05?Math.atan2(a.vx,a.vz):a.rum,{hv:.2,hg:.18,vetado:a.vet||(v<1.9?B.clips.map(k=>k[1]===veto):null)});if(mez>0){const s=1-mez/.22;mez-=dt;for(let j=0;j<NJ;j++)slerp(c.L,j*4,ant,j*4,c.L,j*4,s*s*(3-2*s))}
   c.asienta(dt,{retoca:P=>{if(ge)ge.haz(P,c,dt,{mirada:a.mira,alto:a.alto});a.extra&&a.extra(P)},pisada:(x,z,r,i)=>a.pisada&&a.pisada(x,z,r,i)})}
  c.niv=a.niv;cp&&cp.paso(dt,c);return a}};
 return a}
export const gira=(L,n,x,y,z)=>{const j=J[n]*4;for(const e of[qeje(1,0,0,x),qeje(0,0,1,z),qeje(0,1,0,y)]){qmul(L,j,e,0,L,j)}qnor(L,j)};
export async function reparto(M,lee){const js=async f=>JSON.parse(new TextDecoder().decode(await lee(f)));
 const mv=await js('mov.json'),mb=await lee('mov.bin'),m2=await js('mov2.json'),b2=await lee('mov2.bin'),gj=await js('ges.json'),gb=await lee('ges.bin'),ac=await js('acecha.json'),ab=await lee('acecha.bin');
 const A=await abre(async f=>f==='indice.json'?new TextEncoder().encode(JSON.stringify({...ac,a:{}})):ab);
 const tx=async(f,s)=>{const b=new Blob([await lee(f)],{type:'image/webp'}),im=await createImageBitmap(b,{colorSpaceConversion:'none'});const t=new T.Texture(im);t.flipY=false;t.generateMipmaps=true;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 const tC=await tx('ace_c.webp',1),tN=await tx('ace_n.webp');const U={bri:{value:.35},frio:{value:0},luz:{value:new V(.25,.55,.7)}};
 const bh=banco(mv,mb,M.D.ind.huesos),gh=banco({...gj,juntas:mv.juntas,suela:mv.suela},gb,M.D.ind.huesos);gh.ind=gj;const BK={};
 const deK=k=>BK[k]||(BK[k]=(()=>{const j=ac.j[k],mk=(i,b)=>{const B=banco({...i,juntas:j.juntas,suela:j.suela},b,ac.huesos),av=B.av;B.av=(f,e,o)=>{av(f,e,o);o.y*=j.cadera};B.ind=i;return B};return[mk(m2,b2),mk(gj,gb)]})());
 let nh_=0;
 function heroe(o={}){const s=M.soldado(),a=actor(bh,gh,{capa:true,retoque:true,...o});a.o=s.o;a.s=s;a.pinta=()=>s.viste(a.c,a.cp);a.piezas=s.o.children;return a}
 function muerto(k,o={}){const[B,G]=deK(k),a=actor(B,G,o),geo=A.geo(k),nh=ac.huesos.length,Mz=new Float32Array(nh*12),tex=M.tHue(nh*3),fr={value:o.frio??0};
  const mat=M.conPiel(new T.MeshStandardMaterial({map:tC,normalMap:tN,vertexColors:true,roughness:.82,metalness:0,side:2}),'muerto',tex,{f:s=>{Object.assign(s.uniforms,U,{frio:fr});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying vec4 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=aQ;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vQ;uniform float bri,frio;uniform vec3 luz;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.22,max(vQ.x,vQ.w*.8));').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float bo=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);totalEmissiveRadiance+=luz*frio*(bo*.5+.035)+vec3(.75,.95,1.)*vQ.x*bri;}')}});
  const m=new T.Mesh(geo,mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=M.fondo(tex);M.e.add(m);a.o=m;a.k=k;a.frio=fr;
  a.pinta=()=>{B.E.matrices(a.c.G,a.c.X,Mz);tex.image.data.set(Mz);tex.needsUpdate=true;m.position.set(a.c.x,a.c.ys-.008,a.c.z)};
  /** punto y eje de lo que agarra, en el mundo */
  a.mano=(s='R')=>{const b=ac.huesos.indexOf('wrist.'+s)*12,q=ac.j[k].mano[s],f=(v,w)=>new V(...[0,1,2].map(r=>Mz[b+r*4]*v[0]+Mz[b+r*4+1]*v[1]+Mz[b+r*4+2]*v[2]+w*Mz[b+r*4+3]));return[f(q.p,1).add(m.position),f(q.eje,0).normalize()]};
  if(o.lanza){const l=new T.Mesh(A.geo('lanza'),new T.MeshStandardMaterial({color:'#4a3a2a',roughness:.9}));l.castShadow=true;l.frustumCulled=false;M.e.add(l);const p0=a.pinta;a.lanza=l;a.pinta=()=>{p0();const[p,e]=a.mano();l.position.copy(p);l.quaternion.setFromUnitVectors(new V(0,1,0),e)}}
  return a}
 return{heroe,muerto,U,ac,bh,A}}
