// EL PLANO DE LAS TRES CIUDADES · solo números; corre en Node y en el navegador. Ejes en metros: x norte, z este, y alto sobre el mar.
// alza(x,z,y): recibe el alto de la isla de hoy (crudo) y devuelve el de la isla grande. Al sur de x≈860 no cambia nada.
// En el juego: cambiar las dos rutas de import por './isla-nosala.js' y './terreno.js'.
import {crudo,largo} from '../../../nosala-isla.js';import {fb,cl,ss,lp} from '../../../terreno.js';
const {hypot:H,min,max,abs,sin,cos,exp,PI,sqrt}=Math;
export const CAJA2={x0:-128,z0:-640,nx:14,nz:9,lado:128}; // el mundo nuevo: 14 × 9 trozos (hoy 9 × 8, con z0=-512)
// ---------- dónde va cada ciudad. o: punto del boceto que se pone en «centro» · g: giro · dy: cuánto sube o baja ----------
export const CIUDADES={
 monte:{n:'El Monte Partido',boceto:'ciudad_b',pueblo:'griega',o:[549.5,101],centro:[549.5,101],g:0,e:1,dy:0},
 hoja:{n:'La Hoja de Agua',boceto:'ciudad_a',pueblo:'india',o:[568,154],centro:[1252,224],g:0,e:1,dy:0},
 familias:{n:'Las Cinco Familias',boceto:'ciudad_c',pueblo:'griega',o:[577.5,127],centro:[1308,-268],g:-50*PI/180,e:1,dy:0}};
/** del boceto al mundo. Es el mismo giro que PLANTA en el taller: x' = X·cos g + Z·sen g; z' = −X·sen g + Z·cos g */
export const mundo=(k,x,z)=>{const c=CIUDADES[k],X=(x-c.o[0])*c.e,Z=(z-c.o[1])*c.e,C=cos(c.g),S=sin(c.g);return[c.centro[0]+X*C+Z*S,c.centro[1]-X*S+Z*C]};
/** del mundo al boceto */
export const local=(k,x,z)=>{const c=CIUDADES[k],a=(x-c.centro[0])/c.e,b=(z-c.centro[1])/c.e,C=cos(c.g),S=sin(c.g);return[c.o[0]+a*C-b*S,c.o[1]+a*S+b*C]};
// ---------- la tierra nueva ----------
const EL=(x,z,a,b,r,t,p)=>(1-(abs((x-a)/r)**p+abs((z-b)/t)**p)**(1/p))*min(r,t);
const smax=(a,b,k)=>max(a,b)+max(0,k-abs(a-b))**2/(4*k);
const cap=(x,z,A,B,ra,rb)=>{const u=B[0]-A[0],v=B[1]-A[1],t=cl(((x-A[0])*u+(z-A[1])*v)/(u*u+v*v));return lp(ra,rb,t)-H(x-A[0]-u*t,z-A[1]-v*t)};
/** la barra: arena que el mar tapa y destapa. Metros desde su eje, y cuánto se ha recorrido */
export const BARRA=[[884,-176],[925,-198],[968,-226],[1012,-238],[1058,-246],[1092,-262]];
const lin=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],u=c-a,v=d-b,t=cl(((x-a)*u+(z-b)*v)/(u*u+v*v));m=min(m,H(x-a-u*t,z-b-v*t))}return m};
/** metros tierra adentro en la tierra nueva (negativo: mar) */
export const largo2=(x,z)=>{if(x<760)return-200;
 let m=EL(x,z,1345,-190,254,350,2.2);                     // el norte: campos de las familias
 m=smax(m,EL(x,z,1254,226,228,214,2.2),50);               // el noreste: la hoja y sus arrozales
 m=smax(m,cap(x,z,[850,258],[1100,262],62,96),40);        // el paso de las palmeras: une las dos mitades por el este
 return m+(fb(x*.0085+15,z*.0085+7,3)-.45)*70+(fb(x*.03+21,z*.03+6,3)-.45)*26};
/** la ría cegada: donde entraba el mar hasta el Muelle de las Familias. Hoy es arena llana */
export const RIA=[[1218,-178],[1178,-140],[1136,-104],[1088,-76],[1040,-60]];
/** el cerro de la cantera, partido por el lado de la ciudad */
export const CANTERA={c:[1500,-80],r:[92,88],alto:28,boca:[1472,-112],g:.62,largo:36,ancho:27,suelo:14};
const bajo2=(x,z,d)=>{if(d<0)return max(-14,d*.09);
 let h=d<26?d*.075:1.95+4.5*ss(26,90,d)+4.2*ss(90,190,d)+(fb(x*.014+12,z*.014+3,4)-.46)*8*ss(24,90,d);
 h+=7*exp(-(((x-1545)/60)**2+((z+300)/90)**2))*ss(8,60,d)+5*exp(-(((x-1180)/50)**2+((z+430)/55)**2))*ss(8,60,d)+4*exp(-(((x-1395)/45)**2+((z-20)/60)**2));
 const q=H((x-CANTERA.c[0])/CANTERA.r[0],(z-CANTERA.c[1])/CANTERA.r[1])*(1+.35*(fb(x*.03+3,z*.03,3)-.45));h+=CANTERA.alto*ss(1,.28,q)*ss(6,30,d);
 return h};
// lo que cada boceto espera encontrar debajo: llano suave, sin lomas
const PE=[[-60,11],[0,10.6],[60,11],[110,10.4],[160,8.6],[210,7],[250,6.2],[300,6]]; // el llano de ciudad_c
const llanoF=z=>{let i=0;while(i<PE.length-2&&z>PE[i+1][0])i++;return lp(PE[i][1],PE[i+1][1],ss(PE[i][0],PE[i+1][0],z))};
const pol=(x,z,V)=>{let d=1e9,s=1;for(let i=0,j=V.length-1;i<V.length;j=i++){const ex=V[j][0]-V[i][0],ey=V[j][1]-V[i][1],wx=x-V[i][0],wy=z-V[i][1],t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),bx=wx-ex*t,by=wy-ey*t;d=min(d,bx*bx+by*by);const a=z>=V[i][1],b=z<V[j][1],c=ex*wy>ey*wx;if(a&&b&&c||!a&&!b&&!c)s=-s}return s*sqrt(d)};
/** el borde de lo que ocupa cada ciudad, en el boceto (basto, para allanar; el fino está en plano.json) */
const CF=[[423,66],[430,176],[446,212],[450,262],[466,291],[552,298],[640,291],[694,279],[716,240],[729,190],[732,140],[720,104],[731,50],[722,2],[690,-32],[640,-34],[528,-44],[488,-22],[472,24],[440,40]];
export const ARROZ=[[1112,146],[1136,176],[1166,222],[1206,284],[1204,324],[1140,336],[1088,304],[1070,244],[1078,176]]; // arrozales del sur: se allanan en bancales de medio metro
export const alza=(x,z,y)=>{if(x<860&&!(x>800&&z>230))return y;const d=largo2(x,z);let h=y;
 if(d>-150){const n=bajo2(x,z,d);h=lp(n,max(y,n),1);if(y>-6&&n>-6){const k=1.6;h=smax(y,n,k)-(y>n+k||n>y+k?0:0)}}
 if(x>980){let q=pol(...local('familias',x,z),CF);if(q<46&&d>4){const[,b]=local('familias',x,z);h=lp(llanoF(b),h,ss(4,44,q))}
  const[a,b]=local('hoja',x,z),e=min(H((a-580)/150,(b-156)/112),.8+lin(a,b,[[440,45],[520,108]])/75);if(e<1.32&&d>4)h=lp(lp(7.6,11.4,ss(460,640,a)),h,ss(.98,1.3,e));
  q=lin(x,z,RIA);const w=lp(30,52,ss(1218,1050,x));if(q<w+26&&d>-30)h=lp(min(h,1.35+.5*(fb(x*.05,z*.05,3)-.4)),h,ss(w-14,w+24,q));
  q=pol(x,z,ARROZ);if(q<14&&d>8){const t=5.4+2.2*ss(1040,1160,x)+.5*0,f=(t)/.5;h=lp(Math.floor(f)*.5+.5*ss(.86,1,f-Math.floor(f)),h,ss(-2,12,q))}
  {const c=CANTERA,X=x-c.boca[0],Z=z-c.boca[1],C=cos(c.g),S=sin(c.g),u=X*C-Z*S,v=X*S+Z*C,r=1.6*Math.floor(3*fb(Math.floor(u/9)*.7+Math.floor(v/9)*1.9,3,1)),q=max(u-c.largo+r*2,-u-c.largo-22,abs(v+r)-c.ancho)+26;if(q<27){h=min(h,c.suelo+3.6*Math.floor(max(0,q-(u<-c.largo+8?99:0))/6.5))}}} // la cantera: gradas cortadas a escuadra
 if(x>860){const q=lin(x,z,BARRA);if(q<40){const b=.42-.055*max(0,q-7)-.0012*max(0,q-7)**2+.22*(fb(x*.06,z*.06,2)-.4);h=max(h,b)}} // la barra
 return h};
/** la isla grande, sin las ciudades talladas */
export const alto=(x,z)=>alza(x,z,crudo(x,z));
export {crudo,largo};
