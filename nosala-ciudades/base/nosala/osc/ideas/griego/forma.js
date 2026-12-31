// El terreno del rincón: el monte partido de siempre, con su boca abierta en calle, la plaza llana y la loma del olivar en bancales
import * as B from './forma_b.js';export * from './forma_b.js';
const {hypot:H,abs,max,min,cos,sin,PI,atan2,floor}=Math,{ss,lp,cl,ru2,uv,xz}=B;
export const eje=u=>4.5+6*sin((u-58)*.052)-3*ss(84,112,u);         // por dónde va la calle (v), de la plaza (u=58) al campo (u=112)
export const calle2=(u,v)=>u<54||u>150?99:abs(v-eje(min(u,118)))-2.3-.5*ru2(u*.3,v*.3);
export const plaza2=(u,v)=>{const x=(u-33)/24,y=(v-2)/17;return(H(x,y)-1-.22*ru2(u*.12+3,v*.12))*17};
// olivar: tres bancales alrededor de una loma
export const OL={u:114,v:74,R:[34,24.5,15],h:1.62};
export const radio=(i,t)=>OL.R[i]*(1+.17*(ru2(cos(t)*1.6+i*3+5,sin(t)*1.6+9))*2)*(1+.12*cos(2*t+.6));
export const bancal=(u,v)=>{const a=u-OL.u,b=v-OL.v,r=H(a,b),t=atan2(b,a);if(r>60)return[0,99];let h=0,m=99;for(let i=0;i<3;i++){const d=r-radio(i,t);h+=OL.h*ss(.35,-.35,d)+.5*ss(5,.4,d)*(d>0?1:0)*.0;m=min(m,abs(d))}return[h+.5*ss(-9,-14,r-radio(2,t)),m]};
// la viña: parcelas entre muretes, [u,v] de las cuatro esquinas
export const VI=[[[58,60],[78,58],[79,76],[57,78]],[[57,80],[77,78],[76,98],[58,99]],[[60,40],[78,41],[78,56],[59,58]]];
export const enVina=(u,v)=>VI.some(P=>{let s=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],c=(b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0]);s+=c>0?1:-1}return abs(s)===4});
// las filas: 10 por parcela, a lo largo de v. [parcela, a, b] con a de 0 a 1 entre filas y b a lo largo; null fuera
export const NF=10,fila=(u,v)=>{for(let i=0;i<VI.length;i++){const Q=VI[i];let b=(v-Q[0][1])/(Q[3][1]-Q[0][1]),l,r;for(let k=0;k<2;k++){l=lp(Q[0][0],Q[3][0],b);r=lp(Q[1][0],Q[2][0],b);const a=(u-l)/(r-l);b=(v-lp(Q[0][1],Q[1][1],a))/(lp(Q[3][1],Q[2][1],a)-lp(Q[0][1],Q[1][1],a))}const a=(u-l)/(r-l);if(a>=0&&a<=1&&b>=0&&b<=1)return[i,a,b]}return null};
export const suelo=(x,z,y,sc)=>{let h=B.suelo(x,z,y,sc);const[u,v]=uv(x,z);if(u<-30||u>175||abs(v)>135)return h;
 if(sc)return h;
 const p=plaza2(u,v),hu=B.hueco(u,v);if(p<7&&(hu>-1||u>50))h=lp(12.25+.10*ru2(u*.3,v*.3),h,ss(0,6,p)*(hu>0&&hu<4?.6:1));
 if(u>50&&u<150){const d=abs(v-eje(min(u,118))),n=lp(12.25,lp(10.7,y,ss(104,140,u)),ss(54,106,u))+.22*ru2(u*.12,v*.12);h=lp(n-.12*ss(2.6,1.8,d),h,max(ss(15,25,d),ss(58,50,u)))}
 const[b,m]=bancal(u,v);if(b>0||m<9){h=lp(10.6,h,ss(20,48,H(u-OL.u,v-OL.v)-14))+b}
 if(u>50&&u<90&&v>34&&v<106){const k=ss(0,8,min(u-50,90-u,v-34,106-v));h=lp(h,min(h,10.3)+.25*ru2(u*.14,v*.14)+2.7*ss(84,58,u),k)}
 return h};
