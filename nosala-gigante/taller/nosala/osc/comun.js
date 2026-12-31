// Lo común a las piezas nuevas: operaciones, direcciones del sol y la hoja de relieves. Solo números; corre en Node.
import {cl,lp,fb,ss} from '../terreno.js';export{cl,lp,fb,ss};import {ISLA5} from '../sitio5.js';
export const H=Math.hypot;
export const une=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)},quita=(a,b,k)=>-une(-a,b,k),corta=(a,b,k)=>-une(-a,-b,k); // unir, restar b, quedarse con lo común
export const elip=(p,c,r)=>{const q=[(p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]],k=H(...q),g=H(q[0]/r[0],q[1]/r[1],q[2]/r[2]);return k<1e-6?-Math.min(...r):k*(k-1)/g};
export const caja=(p,c,b,r=0)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-b[i]+r);return H(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r};
export const tubo=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
export const almendra=(x,y,a,b)=>{const R=(a*a+b*b)/(2*b),k=R-b;return Math.max(H(x,y-k),H(x,y+k))-R}; // el ojo: medio largo a, medio alto b
export const poligono=(x,y,V)=>{let d=1e9,s=1;for(let i=0,j=V.length-1;i<V.length;j=i++){const ex=V[j][0]-V[i][0],ey=V[j][1]-V[i][1],wx=x-V[i][0],wy=y-V[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*t,by=wy-ey*t;d=Math.min(d,bx*bx+by*by);const a=y>=V[i][1],b=y<V[j][1],c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s}return s*Math.sqrt(d)};
// el sol, en el mundo: +x norte, +z este
const n=v=>{const l=H(...v);return v.map(x=>x/l)};export const SOLES={oro:n([.47,.172,.86]),ocaso:n(ISLA5.astro.ocaso)};
/** del mundo a lo local de una pieza girada `mira` (0 norte, π/2 este; local +z hacia donde mira, +x a su izquierda) */
export const aLocal=(v,mira)=>{const g=Math.PI/2-mira,c=Math.cos(g),s=Math.sin(g);return[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c]};
/** la hoja de relieves, 10 × 10 m. v0 = alto donde empieza cada franja contando desde arriba; v crece hacia abajo */
export const HOJA={olas:[0,1],procesion:[1,1.6],soga:[2.6,.5],caracoles:[3.1,1.2],petalos:[4.3,1],signos:[5.3,.8],barba:[6.1,1.4],cincel:[7.5,2.5]};
