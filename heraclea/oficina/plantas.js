// Las plantas de HERACLEA por fuera: por dónde se sube desde la plaza, qué altura hay en cada punto y la puerta de cada departamento.
// La fachada (datos/fuera.glb) ya traía los pórticos y la escalera del centro; aquí van las dos escaleras de los lados, el suelo que faltaba y las puertas.
import * as T from 'three';
const {abs,min,max}=Math;
/** altura de cada planta · el templo tiene además tres escalones */
export const Y=[0,5.75,11.2,16.65],NOMBRE=['Planta baja','Planta 1','Planta 2','El templo'];const TE=.84,XA=16.4,XB=18.8,ZA=12.4,ZB=4;
/** la puerta de cada tema. z: la pared del fondo de su pórtico. sala: a cuál da; sin sala, se abre su cuaderno */
export const DEP=[{id:'d-mov',t:'Movimientos',sala:'caida',x:-10.9,n:0,z:4.5},{id:'d-isla',t:'La isla',sala:'isla',x:10.9,n:0,z:4.5},{id:'d-historia',t:'Historia',sala:'historia',x:-7.72,n:1,z:-.8},{id:'d-sonido',t:'Sonido',x:7.72,n:1,z:-.8},{id:'d-lucha',t:'La lucha',sala:'lucha',x:-7.85,n:2,z:-8.8},{id:'d-monstruos',t:'Monstruos',sala:'monstruos',x:7.85,n:2,z:-8.8},{id:'d-pedidos',t:'Presidencia',sala:'pedidos',x:0,n:3,z:-18}].map(d=>({...d,y:Y[d.n]+(d.n===3?TE:0),ante:[d.x,d.z+1.35]}));
const tramo=(z,a,b,p,q)=>p+(q-p)*max(0,min(1,(a-z)/(a-b)));
/** altura del suelo por fuera. Solo vale fuera: debajo de las terrazas están las salas */
export const altura=(x,z)=>{const a=abs(x);if(z>=ZA||z>4.4&&a<XA-.1)return 0;if(a>XA-.1&&z>ZB)return tramo(z,ZA,ZB,0,Y[1]);if(z>2.4||a>2.36&&z>-2.6)return Y[1];if(z>-4)return tramo(z,2.4,-4,Y[1],Y[2]);if(z>-5.6||a>2.36&&z>-10.4)return Y[2];if(z>-12)return tramo(z,-5.6,-12,Y[2],Y[3]);return a<7.4?tramo(z,-13.9,-14.74,Y[3],Y[3]+TE):Y[3]};
export const planta=(x,z)=>{const y=altura(x,z);return y>Y[3]-1?3:y>Y[2]-1?2:y>Y[1]-1?1:0};
const COL=[];for(const[k,a,b,z]of[[0,5.6,16.2,7.9],[1,2.7,14.6,2.6],[2,2.7,13,-5.4]]){const n=max(5,Math.round((b-a)/1.95)+1);for(let i=0;i<n;i++)COL.push([a+.35+i*(b-a-.7)/(n-1),z,.27])}for(let i=3;i<6;i++)COL.push([-5.9+i*2.36,-15.5,.45]);for(let i=1;i<5;i++)COL.push([5.9,-15.5-i*2.1,.45]);
for(const p of[[5.05,12.15,.4],[9.45,25.2,.4],[5.3,10.5,.55],[10.45,17,.45],[10.45,17.8,.45],[10.45,18.6,.45],[10.45,19.5,.55],[6,26.85,.3],[12.2,26.85,.3],[15.4,8.65,.36],[6.3,8.65,.36]])COL.push(p);
/** ¿hay algo en ese punto de fuera? r: lo que ocupa quien pasa. La plaza por delante de la entrada (|x| < 5,2) la sabe sala.js */
export const tapa=(x,z,r=.22)=>{const a=abs(x);for(const[c,d,e]of COL)if((a-c)**2+(z-d)**2<(e+r)**2)return true;
 if(z>=ZA)return z>26.4||a>(z<14.6?XB:16.7)-r;
 if(a>XA&&z>2.7)return a<XA+r&&z>ZB-.1||a>XB-r||z<2.7+r;
 if(z>4.4){/* los pórticos de abajo */if(a<5.2)return true;if(z>8.9)return a<5.6||a>16.3-r;return z<4.5+r||a<6.0+r||a>15.8-r}
 if(z>2.4)return z>3.98-r*.4||a>14.6&&z<2.7+r;
 if(z>-.8&&a>2.36)return z<-.8+r||a<3.1+r||a>14.2-r;
 if(z>-4)return a>2-r;
 if(z>-5.6)return a>2&&z>-4.02-r*.4||a>13-r;
 if(z>-8.8&&a>2.36)return z<-8.8+r||a<3.1+r||a>12.6-r;
 if(z>-12)return a>2-r;
 if(z>-13.9)return a>11.3-r||a>2&&z>-12-r*.4;
 return a>5.6-r||z<-18+r};
/** dónde se toca el suelo de fuera, para ir: las terrazas, las escaleras y las paredes, que llevan al pie de lo que tapan */
function toques(){const L=[],m=new T.MeshBasicMaterial({visible:false}),pon=(p,q,va)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(q);const o=new T.Mesh(g,m);o.va=va;o.updateMatrixWorld();L.push(o)},
 llano=(x0,x1,z0,z1,y0,y1=y0)=>pon([[x0,y1,z0],[x1,y1,z0],[x1,y0,z1],[x0,y0,z1]],[0,2,1,0,3,2]),muro=(x0,x1,y0,y1,z,va)=>pon([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[0,1,2,0,2,3],va);
 llano(-19,19,4.5,27,0);for(const s of[-1,1]){const[a,b]=[s*XA,s*XB].sort((p,q)=>p-q);llano(a,b,ZB,ZA,0,Y[1]);const[c,d]=[s*2.36,s*14.6].sort((p,q)=>p-q);llano(c,d,-.8,2.4,Y[1]);const[e,f]=[s*2.36,s*13].sort((p,q)=>p-q);llano(e,f,-8.8,-5.6,Y[2])}
 llano(-XB,XB,2.4,ZB,Y[1]);llano(-2,2,-4,2.4,Y[1],Y[2]);llano(-13,13,-5.6,-4,Y[2]);llano(-2,2,-12,-5.6,Y[2],Y[3]);llano(-11.4,11.4,-13.9,-12,Y[3]);llano(-6,6,-18,-14.3,Y[3]+TE);
 const al=(z,m)=>p=>[max(-m,min(m,p.x)),z];muro(-16.2,16.2,0,7,4.5,p=>abs(p.x)<5.3?null:[p.x,5.6]);muro(-14.6,14.6,Y[1],Y[2]-.2,-.8,al(.5,13.6));muro(-13,13,Y[2],Y[3]-.2,-8.8,al(-7.5,12));muro(-6,6,Y[3],26,-18,al(-16.9,4.6));return L}
/** monta lo que se ve: escaleras, suelos y puertas. letra(w,h,f) dibuja en un lienzo y devuelve su textura */
export function monta(M,{letra,foto,temas,estado}){const G=new T.Group(),tx=M.tx;
 // las puertas: jambas de mármol, dos hojas de madera, el nombre encima y a los lados lo último de ese departamento
 const caja=(w,h,f,c,map)=>new T.Mesh(new T.BoxGeometry(w,h,f),new T.MeshBasicMaterial({color:new T.Color(...c),map:map||null})),PU=[],ma=[.95,.84,.68],mo=[.78,.50,.32];
 for(const d of DEP){const g=new T.Group(),t=temas.find(t=>t.id===d.id),al=d.n===3?3.7:2.75,an=d.n===3?1.8:1.5;g.position.set(d.x,d.y,d.z+(d.n===3?.02:.02));for(const s of[-1,1]){const j=caja(.24,al+.12,.2,ma,tx.marmol);j.position.set(s*(an/2+.12),(al+.12)/2,.08);const h=caja(an/2-.02,al-.04,.07,mo,tx.madera);h.position.set(s*an/4,al/2,.05);g.add(j,h);for(const y of[.18,.5,.82]){const c=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshBasicMaterial({color:'#e2b045'}));for(const u of[-.22,.22]){const e=c.clone();e.position.set(s*an/4+u*an*.5,al*y,.1);g.add(e)}}}
  const di=caja(an+.8,.26,.3,ma,tx.marmol);di.position.set(0,al+.2,.1);g.add(di);
  if(d.n<3){const[tt,co]=t?estado(t):['',''],le=new T.Mesh(new T.PlaneGeometry(2.9,.72),new T.MeshBasicMaterial({toneMapped:false}));le.position.set(0,al+.72,.06);g.add(le);d.rotula=(tt,co)=>{le.material.map?.dispose();le.material.map=letra(1024,254,(x,w,h)=>{x.fillStyle='#12302f';x.fillRect(0,0,w,h);x.strokeStyle='#e2b76a';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffdf9a';x.font='600 104px Georgia,serif';x.fillText(d.t,w/2,94);x.fillStyle=co||'#f8efdc';x.font='600 56px "Segoe UI",system-ui,sans-serif';x.fillText(tt,w/2,194)});le.material.needsUpdate=true};d.rotula(tt,co);
   if(t)for(const[i,s]of[[0,-1],[1,1]]){const o=t.medios[i];if(!o)continue;const f=new T.Group(),mr=caja(1.98,1.35,.05,[.9,.6,.26]),pa=new T.Mesh(new T.PlaneGeometry(1.84,1.21),new T.MeshBasicMaterial({color:'#0e2221',toneMapped:false}));pa.position.z=.04;f.add(mr,pa);f.position.set(s*2.35,1.75,.05);g.add(f);foto(o.foto).then(i=>{pa.material.map=letra(640,420,(x,w,h)=>{const k=max(w/i.width,h/i.height);x.drawImage(i,(w-i.width*k)/2,(h-i.height*k)/2,i.width*k,i.height*k)});pa.material.color.set('#fff');pa.material.needsUpdate=true}).catch(()=>{})}}
  else{const le=new T.Mesh(new T.PlaneGeometry(3.4,.62),new T.MeshBasicMaterial({toneMapped:false,map:letra(1024,186,(x,w,h)=>{x.fillStyle='#12302f';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffdf9a';x.font='600 112px Georgia,serif';x.fillText(d.t,w/2,98)})}));le.position.set(0,al+.75,.07);g.add(le)}
  const ca=new T.Mesh(new T.BoxGeometry(d.n===3?3.6:3,al+1.2,.5),new T.MeshBasicMaterial({visible:false}));ca.position.set(0,(al+1.2)/2,.2);g.add(ca);d.caja=ca;PU.push(d);G.add(g)}
 G.updateMatrixWorld(true);
 M.e.add(G);return{G,PU,toques:toques()}}
