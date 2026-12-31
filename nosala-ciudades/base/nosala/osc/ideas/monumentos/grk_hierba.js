// COPIA hecha por trae.py de ideas/griego/planta.js
import * as F from '../griego/forma.js';
const {ru2,ss}=F,h1=(x,z)=>ru2(x*.13,z*.13)+.5*ru2(x*.41+3,z*.41);
// tierra y hierba se mezclan en una franja de unos 3 m, con flecos: nada de bordes de mapa
const cae=(n,d,k)=>F.lp(-.85,k,ss(-.30,.30,n+d));
export const hierba=(x,z,g)=>{if(x<380||x>745||z<-160||z>335)return g;const[u,v]=F.uv(x,z),r=Math.hypot(u,v),n=.8*ru2(x*.10,z*.10)+.55*ru2(x*.27+3,z*.27)+.35*ru2(x*.9,z*.9+5);
 if(u>56.8&&u<81.2&&(Math.abs(v-F.eje(Math.min(u,118)))<5.4||(u>65&&u<74&&v-F.eje(u)>0&&v-F.eje(u)<6.5)))return -.85;
 const hu=F.hueco(u,v),p=F.plaza2(u,v),c=F.calle2(u,v),fl=F.fila(u,v);
 if(fl){const t=Math.abs(((fl[1]*F.NF)%1)-.5)*2*1,ab=ru2(u*.09+11,v*.09-7); // 0 en la cepa, 1 en medio de la calle; tramos abandonados tomados por la hierba
  return F.lp(-.42,.32+.22*n,ss(.16,.66,t+.52*n+.58*ss(-.12,.24,ab)))}
 const o=(()=>{const[b,m]=F.bancal(u,v);if(b>0||m<4.5)return Math.max(-.02,cae(n,.74+.32*ss(2.2,.3,m),.42+.30*n));if(r<100&&!(u>50&&Math.abs(v)<40))return cae(n,.24,.30+.3*n);if(u>50&&u<150&&Math.abs(v)<60)return cae(n,.22,.26+.3*n);return g>-.3?Math.min(g,F.lp(g,cae(n,.4,.4+.3*n),ss(150,100,r))):g})();
 let q=o;const en=(d,w,h)=>{q=F.lp(h,q,ss(-w,w,d+1.6*n))};
 if(hu>-3&&u<66)en(-hu-.5,2,cae(n,-.02,.28));en(p-.5,2.2,cae(n,p>-5?.10:-.06,.30));en(c-.2,1.3,cae(n,-.16,.24));
 en(F.calle(x,z)-.4,1.4,-.8);en(F.puerto(x,z)-1,1.5,-.8);return q};
