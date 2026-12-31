// El cielo de Nosala, noviembre de 325 a.C. Solo cuentas: corre en Node, sin three.
// Mundo: +x este, +y arriba, +z sur. «norte» gira el cielo si en tu isla el este no es +x (radianes, positivo = el este del cielo va hacia +z).
// dia: 0 = la noche del 15 al 16 de noviembre. hora: horas locales; pasada la medianoche, sigue: 25 = la una.
import D from './cielo-datos.js';
const R=Math.PI/180,b64=s=>typeof atob==='function'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):Uint8Array.from(Buffer.from(s,'base64'));
const B=new Int16Array(b64(D.e).buffer);
/** Matriz 3×3 por filas: de estrella (ecuador de la fecha) a mundo. Vale para Matrix3.set(...giro(d,h)) */
export function giro(dia,hora,norte=0){const t=(D.lst0+360.98564736*(dia+hora/24))%360*R,c=Math.cos(t),s=Math.sin(t),f=D.lat*R,cf=Math.cos(f),sf=Math.sin(f),e=[-s,c,0],a=[c*cf,s*cf,sf],u=[c*sf,s*sf,-cf],cn=Math.cos(norte),sn=Math.sin(norte);
 return[...e.map((x,i)=>x*cn-u[i]*sn),...a,...e.map((x,i)=>x*sn+u[i]*cn)]}
export const aplica=(M,v)=>[0,3,6].map(k=>M[k]*v[0]+M[k+1]*v[1]+M[k+2]*v[2]);
/** Color de una estrella por su índice B−V: azul, blanca, dorada, roja. Suavizado para que se note y no parezca un árbol de Navidad */
export function color(bv){const P=[[-.4,[.48,.66,1]],[0,[.72,.84,1]],[.4,[1,.96,.90]],[.8,[1,.84,.60]],[1.4,[1,.64,.34]],[2.1,[1,.44,.20]]];for(let i=1;i<P.length;i++)if(bv<=P[i][0]||i===P.length-1){const a=P[i-1],b=P[i],t=Math.min(1,Math.max(0,(bv-a[0])/(b[0]-a[0])));return a[1].map((x,k)=>x+(b[1][k]-x)*t)}}
/** Las n más brillantes: dir (n×3), mag (n), col (n×3) */
export function estrellas(n=1500){n=Math.min(n,D.n);const dir=new Float32Array(n*3),mag=new Float32Array(n),col=new Float32Array(n*3);for(let i=0;i<n;i++){const x=B[i*4]/32767,y=B[i*4+1]/32767,z=B[i*4+2]/32767,l=Math.hypot(x,y,z),q=B[i*4+3]&65535;dir.set([x/l,y/l,z/l],i*3);mag[i]=(q>>8)/20-2;col.set(color((q&255)/100-.4),i*3)}return{n,dir,mag,col}}
export const dirDe=(ra,de)=>[Math.cos(de*R)*Math.cos(ra*R),Math.cos(de*R)*Math.sin(ra*R),Math.sin(de*R)];
const mez=(a,b,t)=>[(a[0]+(((b[0]-a[0]+540)%360)-180)*t+360)%360,a[1]+(b[1]-a[1])*t];
/** Dónde están sol, luna y planetas (dirección «de estrella», como las demás). fase: 0 nueva, 180 llena */
export function astros(dia,hora){const d=Math.max(0,Math.min(59.9,dia+hora/24)),o={};for(const k in D.astros)if(k!=='luna'){const q=Math.max(0,d-.75),i=Math.floor(q),L=D.astros[k];o[k]={dir:dirDe(...mez(L[i],L[i+1],q-i)),mag:D.mag[k]}}
 const q=d*4,i=Math.floor(q),L=D.astros.luna;o.luna={dir:dirDe(...mez(L[i],L[i+1],q-i)),fase:(L[i][2]+(((L[i+1][2]-L[i][2]+540)%360)-180)*(q-i)+360)%360};return o}
/** Constelaciones: puntos (dirección), líneas y las cuatro que se ganan, en orden */
export const figuras=D.figuras.map(f=>{const p=f.i.map(i=>{const v=[B[i*4],B[i*4+1],B[i*4+2]],l=Math.hypot(...v);return v.map(x=>x/l)});const c=[0,1,2].map(k=>p.reduce((a,x)=>a+x[k],0)),l=Math.hypot(...c),C=c.map(x=>x/l),m=Math.hypot(C[0],C[1]),O=[C[1]/m,-C[0]/m,0],N=[-C[2]*C[0]/m,-C[2]*C[1]/m,m];
 // O = hacia el oeste (a la derecha mirando al sur), N = hacia el norte. plano: coordenadas en el papel, en centésimas
 const plano=p.map(x=>{const d=x[0]*C[0]+x[1]*C[1]+x[2]*C[2];return[(x[0]*O[0]+x[1]*O[1])/d*100,(x[0]*N[0]+x[1]*N[1]+x[2]*N[2])/d*100]});return{n:f.n,p,l:f.l,g:f.g,C,O,N,plano}});
export const via=D.gal; // polo norte y centro de la Vía Láctea
export const altura=(M,v)=>Math.asin(M[3]*v[0]+M[4]*v[1]+M[5]*v[2])/R;
export const LAT=D.lat;
