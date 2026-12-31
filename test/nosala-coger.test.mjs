// La mano llega a la cosa (coger.js): desde cualquier lado y distancia, cuando la cosa se mueve la mano está encima; no se tarda más que antes, ni se le planta
// encima, ni se mete en una peña; y quien se arrepiente a tiempo no se lleva nada. Corre en Node, sin dibujar.
import fs from 'fs';import {bancoDe} from '../nosala/mov.js';import {caminante} from '../nosala/andar.js';import {usa} from '../nosala/terreno.js';import {J,qrot} from '../nosala/cuerpo.js';import {toma} from '../nosala/coger.js';import {ropero} from './nosala-mallas.mjs';
const D=new URL('../nosala/datos/',import.meta.url),lee=async f=>{const b=fs.readFileSync(new URL(f,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},{hypot,sin,cos,max,min,abs,atan2}=Math;
let mal=0,cu=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++};usa((x,z)=>z*cu);const B=await bancoDe(lee,JSON.parse(fs.readFileSync(new URL('indice.json',D))).huesos,['coge','cogealto']);
const K=B.E.C,W=J['wrist.R'],A=J['lowerarm01.R'],E=J['upperarm01.R'],DD=[0,1,2].map(k=>K[W*3+k]-K[A*3+k]),LL=hypot(...DD);
/** el centro del puño derecho, como lo ve el juego */const mano=c=>{const q=[0,0,0];qrot(q,0,c.G,W*4,...DD.map(v=>v/LL*.075));return{x:c.x+c.X[W*3]+q[0],y:c.ys+c.X[W*3+1]+q[1],z:c.z+c.X[W*3+2]+q[2]}};
const libre={ocupa:()=>false,fuera:()=>false};
/** coge una cosa puesta a d metros, a y del suelo, girada g respecto a él. corta: a los cuántos segundos empuja el pulgar */
const coge=({d=.9,g=0,y=.05,ob=libre,ritmo=1.2,dt=1/60,gi=0,corta=0,ropa=0,quieto=.8}={})=>{const s=caminante(B,ob,{x:0,z:0,g:gi,armado:false,tela:!!ropa}),c=s.c,V=ropa&&ropero();for(let i=0;i<quieto/dt;i++){s.paso(dt,0,0,0,-99);V&&V.paso(c,dt)}
 const q={x:c.x+sin(gi+g)*d,z:c.z+cos(gi+g)*d};q.y=q.z*cu+y;const a=toma(s,q,{ob,ritmo}),r={ya:0,lejos:9,fin:0,va:0,ab:0,co:0,pi:0,te:0,s,c,a};let p=null,pg=c.g;
 for(let i=1;i<=3/dt;i++){const t=i*dt,em=corta&&t>=corta;if(c.corta(em)&&a.ya<0)r.deja=t;if(em&&a.ya>.10&&c.ges)c.suelta();s.paso(dt,em?sin(gi)*-1:0,em?cos(gi)*-1:0,0,-99);if(V){V.paso(c,dt);if(i%4===0&&c.ges){const m=V.brazo('R');r.pi=max(r.pi,m.pierna)}}const h=mano(c);if(a.llega(dt,()=>h)){r.ya=t;r.lejos=hypot(h.x-q.x,h.y-q.y,h.z-q.z);r.tor=abs(atan2(sin(atan2(q.x-c.x,q.z-c.z)-c.g),cos(atan2(q.x-c.x,q.z-c.z)-c.g)));r.cu=hypot(q.x-c.x,q.z-c.z)}
  if(p){r.va=max(r.va,hypot(h.x-p.x,h.y-p.y,h.z-p.z)/dt);r.gi=max(r.gi||0,abs(atan2(sin(c.g-pg),cos(c.g-pg)))/dt)}p=h;pg=c.g;if(ob.ocupa(c.x,c.z,.2))r.ab++;if(!c.ges){r.fin=t;break}}
 if(corta){let t=r.fin;for(let i=0;i<120&&s.v<.7;i++){s.paso(dt,sin(gi)*-1,cos(gi)*-1,0,-99);t+=dt}r.anda=t-corta}return r};
const R2=v=>v.toFixed(2),cm=v=>(v*100).toFixed(0)+' cm',DON=[];for(const d of[.25,.6,.9,1.25])for(const g of[0,.8,-.8,1.57,-1.57,3.1])DON.push({d,g});
{const R=DON.flatMap(o=>[1/60,1/30].map(dt=>coge({...o,dt,gi:o.d*7}))),L=max(...R.map(r=>r.lejos)),F=R.filter((r,i)=>abs(DON[i>>1].g)<2),T=max(...F.map(r=>r.ya)),E_=R.filter((r,i)=>abs(DON[i>>1].g)>2);
 vale(L<.15,`del suelo, desde ${DON.length} sitios y a 30 y a 60 cuadros: cuando la cosa se mueve, la mano está encima (lo peor, a ${cm(L)})`);
 vale(T<.60,`   y no se tarda más que antes, que eran 0,60 s (lo más, ${R2(T)}; de espaldas, dos décimas más: ${R2(max(...E_.map(r=>r.ya)))})`);vale(max(...F.map(r=>r.fin))<1.15,`   ni en volver a mandar, que eran 1,15 s (${R2(max(...F.map(r=>r.fin)))})`);
 vale(max(...R.map(r=>r.gi))<8,`   se vuelve deprisa pero sin latigazo (${R2(max(...R.map(r=>r.gi)))} rad/s)`);vale(min(...R.filter(r=>r.ya).map(r=>r.cu))>.25,`   y no se le planta encima (el cuerpo, a ${cm(min(...R.map(r=>r.cu)))} como poco)`)}
for(const[n,y]of[['una flecha clavada, una tea',.46],['el arco colgado',.60]]){const R=DON.map(o=>coge({...o,y,ritmo:1.25})),L=max(...R.map(r=>r.lejos));vale(L<.15&&R.every(r=>r.a.n==='cogealto'),`${n} (a ${cm(y)} del suelo): se coge sin agacharse del todo, y la mano llega (${cm(L)})`);const T=v=>max(...R.filter((r,i)=>abs(DON[i].g)>2===v).map(r=>r.ya));vale(T(false)<.62&&T(true)<.82,`   y no se tarda más que antes, que eran 0,62 s (${R2(T(false))}; de espaldas, ${R2(T(true))})`)}
{let L=0;for(const c of[-.3,-.15,.15,.3]){cu=c;for(const g of[0,1.57,3.1])L=max(L,...[.6,1.25].map(d=>coge({d,g}).lejos))}cu=0;vale(L<.17,`en cuesta, arriba y abajo, también (${cm(L)})`)}
{// una peña al lado: ni se mete en ella ni deja de llegar
 let ab=0,L=0;for(const a of[0,.6,1.2,2,2.6,3.14,-1,-2]){const x=sin(a)*.62,z=.9+cos(a)*.62,ob={ocupa:(X,Z,q=.28)=>(X-x)**2+(Z-z)**2<(.4+q)**2,fuera:()=>false};if(ob.ocupa(0,0))continue;const r=coge({d:.9,ob});ab+=r.ab;L=max(L,r.lejos)}vale(!ab&&L<.20,`con una peña al lado no se mete en ella, y la mano llega (${cm(L)})`)}
{// quien se arrepiente antes de tocarla no se la lleva, y se va; quien ya la tiene, se va con ella
 const a=coge({corta:.12}),b=coge({corta:.5}),c=coge({corta:.42});vale(!a.ya&&a.anda<.6,`empuja a la décima: la deja y se va (anda en ${R2(a.anda)} s)`);vale(b.ya>0&&b.anda<.75,`empuja con ella en la mano: se la lleva y se va (${R2(b.anda)} s)`);vale(c.ya>0&&c.anda<1,`empuja cuando ya la toca: la coge y se va (${R2(c.anda)} s)`)}
{// el brazo que coge no se mete en la pierna, aunque la cosa esté más alta o más baja de lo que esperaba el gesto
 let p=0,q=0;for(const y of[.02,.12,.3])p=max(p,coge({y,ropa:1,d:.9,g:.5}).pi);for(const y of[.46,.6])q=max(q,coge({y,ropa:1,d:.9,g:-.5}).pi);vale(p<1.5&&q<1.5,`el brazo que coge no se mete en la pierna (${p.toFixed(1)} y ${q.toFixed(1)} cm)`)}
if(mal){console.log(mal+' cosas mal');process.exit(1)}console.log('todo bien');
