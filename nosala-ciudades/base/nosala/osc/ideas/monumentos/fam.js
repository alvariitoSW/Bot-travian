// LAS CINCO FAMILIAS, provisional: la traza del boceto (ciudad_c) con las casas griegas nuevas. Solo números; corre en Node y en el navegador.
import * as C from '../ciudad_c/forma.js';import * as P from './plano.js';
const {hypot:H,atan2,cos,sin,min,max,abs,floor,PI}=Math,lp=(a,b,t)=>a+(b-a)*t;
let sem=5;const rn=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},az=(a,b)=>a+(b-a)*rn(),el=L=>L[floor(rn()*L.length)];
// el suelo del boceto con los escalones hechos cuesta: sin cortes rojos de seis metros
const G0=new Map(),GB=new Map(),g0=(i,j)=>{const k=i*4096+j;let v=G0.get(k);if(v===undefined)G0.set(k,v=C.G(i*2,j*2));return v},PS=[];for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const w=Math.exp(-(a*a+b*b)/7);if(H(a,b)<4.3)PS.push([a,b,w])}const SW=PS.reduce((a,p)=>a+p[2],0);
const gb=(i,j)=>{const k=i*4096+j;let v=GB.get(k);if(v===undefined){v=0;for(const[a,b,w]of PS)v+=w*g0(i+a,j+b);GB.set(k,v/=SW)}return v};
export const suelo=(x,z)=>{const u=x/2,v=z/2,i=floor(u),j=floor(v),a=u-i,b=v-j,y=lp(lp(gb(i,j),gb(i+1,j),a),lp(gb(i,j+1),gb(i+1,j+1),a),b);const k=C.ZQ(x)-z;return k<9&&k>-60?lp(C.G(x,z),y,max(0,min(1,(k-3)/6))):y};
const T=[[.74,.69,.585],[.62,.45,.22],[.25,.36,.33],[.50,.27,.18],[.20,.31,.40]]; // el color de cada familia, solo en el enlucido que queda
const AN={casa_rasa_a:7.4,casa_rasa_b:5.6,casa_media_a:7.2,casa_media_b:5.4,casa_tejada:7.6,casa_entera:5.6,torre_casa:4.8};
/** D: planta.json del boceto. fuera(X,Z mundo): donde no van casas */
export const puestas=(D,g0_,fuera,y)=>{sem=77;const L=[],w=(a,b)=>P.mundo('familias',a,b),pon=(n,a,b,g,o={})=>{const[x,z]=w(a,b);if(fuera(x,z,o.r||4))return;L.push([n,x,o.y??y(x,z)+(o.dy||0),z,g+g0_,o.e||1,o.ey||1,o.vx||0,o.vz||0,...(o.t||[.5,.42,.33]),rn()])};
 for(const c of D.casas)for(const q of c.cs||[c.q]){const m=[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/q.length),e0=H(q[1][0]-q[0][0],q[1][1]-q[0][1]),e1=H(q[2][0]-q[1][0],q[2][1]-q[1][1]),A=(e0+H(q[3][0]-q[2][0],q[3][1]-q[2][1]))/2,B=(e1+H(q[3][0]-q[0][0],q[3][1]-q[0][1]))/2;let g=atan2(-(q[1][1]-q[0][1]),q[1][0]-q[0][0]);if(rn()<.5)g+=PI;const r=rn(),an=min(A,B)>6.2;const n=r<.34?(an?'casa_rasa_a':'casa_rasa_b'):r<.62?(an?'casa_media_a':'casa_media_b'):r<.80?'casa_tejada':r<.93?'casa_entera':'torre_casa';const e=max(.78,min(1.2,A/AN[n]));
  const E=[0,1,2,3].map(k=>{const[x,z]=w(...q[k]);return y(x,z)}),hi=max(...E),lo=min(...E),Y=lp(lo,hi,.72);pon(n,...m,g,{y:Y,e,t:(c.b<0?T[0]:T[c.b]).map(v=>v*az(.9,1.1)),r:max(A,B)/2+1});if(Y-lo>.6)pon('bancal',...m,g,{y:Y,e:max(A/8.2,B/7.2,e*AN[n]/8.4),ey:min(4,(Y-lo+.6)/3)/max(A/8.2,B/7.2,e*AN[n]/8.4),r:max(A,B)/2+1});
  if(rn()<.35)pon(el(['escombro_chico','sillares_caidos','tambor_suelto','tinaja_rota']),m[0]+az(-1,1)*(A/2+2),m[1]+az(-1,1)*(B/2+2),az(0,6.3),{dy:-.05,r:.5})}
 for(const s of D.solares||[]){const q=s.q,m=[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/4);pon('escombro',...m,az(0,6),{r:2})}
 // la plaza: losas, un pórtico caído, altar y estelas
 for(let a=548;a<606;a+=4)for(let b=80;b<192;b+=4)if(C.dPol(a,b,C.PLAZA)<-1.5&&rn()<.72)pon('losas',a,b,floor(rn()*4)*PI/2,{r:1.6});
 for(const[n,a,b,g]of[['estoa_en_pie',563,158,1.45],['altar',577,146,.3],['pozo',571,166,1],['estela',582,154,.4],['estela_rota',588,150,.9],['pedestal',584,160,.3],['banco',574,152,1.2],['columna_caida',590,162,.8],['estela',592,170,2],['gran_columna_caida',577,176,.5],['sillares_caidos',586,172,1],['tinaja',568,150,1],['tambor_suelto',581,166,1]])pon(n,a,b,g,{r:1.5});
 return L};
/** sembrados: cebada seca en franjas, cada familia la suya; y calles sin hierba */
export const hierba=(x,z,g,M)=>{const[a,b]=P.local('familias',x,z),c=C.dPol(a,b,C.CONTORNO);if(c<9){if(b>C.ZQ(a)-9)return-1;if(C.dPol(a,b,C.PLAZA)<.5)return Math.sin(a*1.9)*Math.sin(b*1.7)>.75?.15:-1;for(const s of C.SENDAS)if(s(a,b))return-.45;const n=Math.sin(a*.23+Math.sin(b*.17)*2)*Math.sin(b*.27);return .20+.42*max(-.55,n)}return g};
