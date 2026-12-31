// El terreno y las medidas, sin dibujar nada
import {P} from './planta.json.js';
const {hypot:H,abs,max,min,cos,sin,sqrt,PI,atan2,floor,round}=Math;export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const h2=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
export const ru2=(x,y)=>{const i=floor(x),j=floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lp(lp(h2(i,j),h2(i+1,j),a),lp(h2(i,j+1),h2(i+1,j+1),a),b)-.5};
export const C=P.centro,A=(()=>{const x=P.hacia[0]-C[0],z=P.hacia[1]-C[1],l=H(x,z);return[x/l,z/l]})(),B=[-A[1],A[0]]; // u → peña; v
export const xz=(u,v)=>[C[0]+u*A[0]+v*B[0],C[1]+u*A[1]+v*B[1]],uv=(x,z)=>{x-=C[0];z-=C[1];return[x*A[0]+z*A[1],x*B[0]+z*B[1]]};
const curva=(K,n=5)=>{const o=[];for(let i=0;i<K.length-1;i++){const a=K[max(0,i-1)],b=K[i],c=K[i+1],d=K[min(K.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}o.push(K.at(-1));return o};
export const CALLES=P.calles.map(c=>({...c,L:curva(c.uv?c.K.map(([u,v,w])=>[...xz(u,v),w]):c.K)}));
// distancia al borde de una línea con ancho (negativa dentro) y el ancho y lo recorrido allí
const linea=(L,x,z,M=99)=>{let d=M,q=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],ex=b[0]-a[0],ez=b[1]-a[1],t=cl(((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez)),e=H(x-a[0]-ex*t,z-a[1]-ez*t)-lp(a[2],b[2],t)/2;if(e<d){d=e;q=i+t}}return[d,q]};
export const calle=(x,z)=>{let d=99;for(const c of CALLES)d=min(d,linea(c.L,x,z)[0]);return d};
const gir=(o,x,z)=>{x-=o.x;z-=o.z;const c=cos(o.g),s=sin(o.g);return[x*c+z*s,-x*s+z*c]};
export const plaza=(x,z)=>{let d=99;for(const o of P.plazas){const[a,b]=gir(o,x,z),k=1+.25*ru2(a*.2+o.x,b*.2);d=min(d,(H(a/o.a,b/o.b)-k)*min(o.a,o.b))}return d};
export const puerto=(x,z)=>{const o=P.puerto,[a,b]=gir(o,x,z);return(H(a/o.a,(b+4*(a/o.a)**2-1)/o.b)-1-.2*ru2(a*.13,b*.13))*o.b}; // riñón
// ── el corte ── distancia con signo al borde (positiva dentro del hueco)
export const COR=P.corte;export const hueco=(u,v)=>{if(u<-22||u>80||abs(v)>62)return-20;let d=1e9,s=-1;const V=COR,n=V.length;for(let i=0;i<n-1;i++){const a=V[i],b=V[i+1],ex=b[0]-a[0],ey=b[1]-a[1],t=cl(((u-a[0])*ex+(v-a[1])*ey)/(ex*ex+ey*ey));d=min(d,H(u-a[0]-ex*t,v-a[1]-ey*t))}for(let i=0,j=n-1;i<n;j=i++){const a=V[i],b=V[j];if(a[1]>v!==b[1]>v&&u<(b[0]-a[0])*(v-a[1])/(b[1]-a[1])+a[0])s=-s}return s*d};
const smax=(a,b,k)=>{const h=cl(.5+.5*(a-b)/k);return lp(b,a,h)+k*h*(1-h)};
/** el monte entero, como estaba antes del derrumbe: y = alto del llano allí */
export const monte=(x,z,y)=>{const[u,v]=uv(x,z),t=atan2(v,u),r=H(u,v);if(r>200)return y;
 const R=69*(1+.10*sin(2*t+.7)+.07*sin(3*t+2)+.10*ru2(cos(t)*2+5,sin(t)*2));let m=0;const q=r/R;if(q<1)m=31.5*ss(1.02,.22,q);
 let l=0;for(const g of P.lenguas){const[d]=linea2(g,x,z);l=smax(l,d,.001+2.5*ss(0,3,max(l,d)))}
 let h=y+lomas(x,z)*ss(1,4,8-max(m,l)-4)+smax(m,l,.001+5*ss(0,6,max(m,l)));h=min(h,P.cima+.6*ru2(x*.1,z*.1));h+=1.1*ru2(x*.09+4,z*.09)*cl(h-y,0,3)/3;
 const e=3.1,k=(h-y)/e,f=k-floor(k);return lp(h,y+(floor(k)+ss(.35,.65,f))*e,.45*ss(1,5,h-y)*ss(P.cima-.3,P.cima-3,h))};
/** lomas de verdad, sin ciudad */export const lomas=(x,z)=>{let h=0;for(const[a,b,r,k]of P.lomas){const c=cos(a*1.7),s=sin(a*1.7),X=x-a,Z=z-b;h=max(h,k*ss(1,0,H((X*c+Z*s)/1.5,(Z*c-X*s)/.8)/r*(1+.5*ru2(x*.03+a,z*.03))))}return h};
/** un claro entre nubes: el sol entra en el derrumbe y lo demás queda en sombra */export const nube=(x,z)=>{const[u,v]=uv(x,z),d=H((u-6)/(u<6?20:52),(v-3)/40)*(1+.35*ru2(x*.03,z*.03));return lp(1,.24,ss(.85,1.3,d))};
const linea2=(g,x,z)=>{let b=0;const K=g.K;for(let i=0;i<K.length-1;i++){const p=K[i],q=K[i+1],ex=q[0]-p[0],ez=q[1]-p[1],t=cl(((x-p[0])*ex+(z-p[1])*ez)/(ex*ex+ez*ez)),d=H(x-p[0]-ex*t,z-p[1]-ez*t)/(lp(p[2],q[2],t)*(1+.35*ru2(x*.05,z*.05+9)));if(d<1.12)b=max(b,lp(g.alto[i],g.alto[i+1],t)*ss(1.12,.3,d))}return[b]};
export const SUE=12.2,FON=h=>lp(2.6,7.8,ss(17,34,h)); // el suelo del hueco · cuánto se mete el terreno tras las casas cortadas
const cono=(u,v)=>{const l=P.loma,a=(u-l.u)/l.a,b=(v-l.v)/l.b;return l.alto*ss(1.05,.0,H(a,b)*(1+.3*ru2(u*.12,v*.12)))};
export const suelo=(x,z,y,sinCorte)=>{if(x<415||x>745||z<-60||z>335)return y;const[u,v]=uv(x,z);let h=monte(x,z,y);const hu=hueco(u,v);
 if(!sinCorte&&hu>-FON(h)&&u<72){const f=SUE+1.3*ru2(x*.12,z*.12)+1.7*ss(9,0,hu)*ss(.1,.5,ru2(x*.07+3,z*.07)+.45);h=lp(min(h,f),h,ss(54,66,u))}
 const lo=cono(u,v);if(lo>0){const e=linea(CALLES[5].L,x,z)[0];h=max(h,y+lo*ss(-1,7,e))}
 const c=calle(x,z);if(c<.8&&(sinCorte||!(hu>-6)))h-=ss(.8,-.6,c)*(c<0&&FOSO(x,z)<0?1.9:.55);
 const p=puerto(x,z);if(p<3)h=lp(h,6.6-P.puerto.hondo+.5*ru2(x*.2,z*.2),ss(.2,-1.1,p));return h};
const FOSO=(x,z)=>linea(CALLES[4].L,x,z)[0];
/** dormida: una loma larga y torcida, con dos jorobas y bultos menores donde están los barrios. Tapa también la boca */
const JO=[[-2,2,31,58,1.0],[-26,44,19,46,.9],[14,-52,15.5,44,.85],[-58,-34,9,40,1],[-20,92,7,36,.8],[30,-92,6,34,.8]]; // u,v, alto, radio, largo
export const manto=(x,z,y)=>{if(x<415||x>745||z<-60||z>335)return y;const[u,v]=uv(x,z);if(H(u,v)>200)return y;let m=0;
 const wu=u+9*ru2(x*.028+3,z*.028),wv=v+12*ru2(x*.022,z*.022+5);for(const[a,b,k,r,l]of JO){const d=H((wu-a)*l,(wv-b)*.86)/(r*1.74);if(d<1){const e=k*ss(1,0,d);m=smax(m,e,.001+5*ss(0,7,max(m,e)))}}
 for(const g of P.lenguas){const[d]=linea2(g,x,z),e=d*1.1;m=smax(m,e,.001+4*ss(0,6,max(m,e)))}
 const c=cono(u,v)*.9;let h=smax(m,c,4*ss(0,6,max(m,c))+.001);h=max(h,lomas(x,z)*.999);
 return y+h+(4*ru2(x*.036+7,z*.036)+1.1*ru2(x*.10,z*.10))*ss(1,9,h)};
