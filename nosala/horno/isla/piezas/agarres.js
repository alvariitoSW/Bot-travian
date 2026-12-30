// Por dónde se trepa el Sentado. Cada agarre es una raya [a, b] en el mundo y n, hacia dónde mira la pared. Medidas del hilo de la escalada.
import {piedra,aMundo,gira,SENTADO} from './coloso.js';
const H=Math.hypot,E=.12,nor=p=>{const n=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=E;b[i]-=E;return piedra(a)-piedra(b)}),l=H(...n);return n.map(v=>v/l)};
/** toca la piedra viniendo de frente a la altura y */
const toca=(x,y,z0=16,dx=0,dz=-1)=>{let t=0;for(let i=0;i<200&&t<30;i++){const d=piedra([x+dx*t,y,z0+dz*t]);if(d<.02)return[x+dx*t,y,z0+dz*t];t+=Math.max(.03,d*.6)}return null};
// tramos: puntos (x, y) vistos de frente, o «anda» si se va de pie
const RUTAS={
 corto:{n:'Por el pecho',tramos:[{v:[[-5,3.4],[-5,6.2]],sube:'zócalo'},{v:[[-4.6,8.0],[-3.4,11.2]],sube:'las piernas cruzadas'},{anda:'el regazo',a:[-3,12.4,6],b:[-1.5,12.4,1.6]},{v:[[-1.4,13.4],[-1.6,20.4]],sube:'los pliegues del manto'},{v:[[-1.6,20.4],[-5.4,27.6]],sube:'el borde del manto, en diagonal'},{v:[[-5.4,27.6],[-5.2,28.6]],sube:'la clavícula'}]},
 largo:{n:'Por el brazo y la higuera',tramos:[{v:[[13,3.4],[13,6.2]],sube:'zócalo'},{v:[[12.6,8.0],[12.8,11.6]],sube:'la rodilla'},{anda:'la mano y el antebrazo, cuesta arriba',a:[12.7,14.9,7],b:[11.6,20.6,-1.6]},{v:[[10.7,21.2],[9.4,29.6]],sube:'el brazo, por las raíces de la higuera'}]}};
const PASO=.62;
export const agarres=()=>{const o={};for(const k in RUTAS){o[k]={n:RUTAS[k].n,tramos:[]};for(const t of RUTAS[k].tramos){if(t.anda){o[k].tramos.push({anda:t.anda,a:aMundo(t.a),b:aMundo(t.b)});continue}const L=[];for(let i=0;i<t.v.length-1;i++){const[a,b]=[t.v[i],t.v[i+1]],l=H(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/PASO));for(let j=i?1:0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n+(((j*7+(b[1]*3|0))%5)/4-.5)*.62,y=a[1]+(b[1]-a[1])*j/n,p=toca(x,y);if(!p){L.push(null);continue}const m=nor(p),q=H(m[0],m[2])||1,tx=[m[2]/q,-m[0]/q],w=.42+.20*Math.sin(x*7+y*3);if(m[1]>.62){L.push({repisa:1,p});continue}if(m[1]<-.42)continue;/* panza: ahí no hay agarre, se salta */L.push({a:[p[0]-tx[0]*w,y,p[2]-tx[1]*w],b:[p[0]+tx[0]*w,y,p[2]+tx[1]*w],n:m,p})}}
  o[k].tramos.push({sube:t.sube,L})}}return o};
export const enMundo=A=>Object.fromEntries(Object.entries(A).map(([k,r])=>[k,{n:r.n,tramos:r.tramos.map(t=>t.anda?t:{sube:t.sube,agarres:t.L.filter(g=>g&&!g.repisa).map(g=>({a:aMundo(g.a).map(r2),b:aMundo(g.b).map(r2),n:gira(g.n).map(r2)}))})}]));
const r2=v=>Math.round(v*100)/100;
/** cantos rotos por toda la fachada, de las mismas hiladas: los que valen para subir no se distinguen por color, sino porque llevan a algún sitio */
export const sueltos=(az,n=70)=>{const L=[];for(let i=0;i<n;i++){const x=(az()-.5)*34,f=Math.round((3+az()*27)/1.4)*1.4+(az()<.4?.7:0),p=toca(x,f);if(!p||p[2]<-6)continue;const m=nor(p);if(m[1]>.5||m[1]<-.5)continue;const q=H(m[0],m[2])||1,tx=[m[2]/q,-m[0]/q],w=.3+az()*az()*1.5;L.push({a:[p[0]-tx[0]*w,f,p[2]-tx[1]*w],b:[p[0]+tx[0]*w,f,p[2]+tx[1]*w],n:m,p})}return L};
export function cantos(S,A,trozo,az){const T=[...Object.values(A).flatMap(r=>r.tramos.flatMap(t=>t.L||[])),...sueltos(az)];for(const g of T){if(!g||g.repisa)continue;const c=aMundo([(g.a[0]+g.b[0])/2-g.n[0]*.02,g.a[1]-.24,(g.a[2]+g.b[2])/2-g.n[2]*.02]),d=gira([g.b[0]-g.a[0],0,g.b[2]-g.a[2]]);trozo(S,c[0],c[1],c[2],H(d[0],d[2])*.66,.13,.16,Math.atan2(d[2],d[0]),az)}}
