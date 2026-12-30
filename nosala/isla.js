// La isla de la loma: dónde está el borde, por dónde va el camino, cuánto mide la hierba. Solo números: corre también en Node.
import {cl,ss,lp,fb} from './terreno.js';
// el sol bajo (o la luna, que se pone por el mismo sitio), el viento y el árbol
export const ASTRO=[-.47,.172,-.86],VIE=[.83,.558],ARB=[15,-70];
// ---------- el terreno: metros desde el borde hacia dentro, y a partir de ahí el perfil del acantilado ----------
const smin=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)};
// las otras colinas (Haft Talar, «siete colinas»): x, z, ancho, fondo, alto
const CERROS=[[-62,-262,46,40,34],[-345,-330,90,64,52],[112,-240,66,52,60],[236,-300,92,74,84],[40,-455,120,60,54],[430,-430,170,110,112],[-265,-720,150,80,60],[-70,330,130,84,84],[210,430,170,96,104],[-300,190,120,90,88]];
// montones de piedras con un palo y tela roja: marcan el camino al que viene de tierra adentro
export const HITOS=[[16.6,38.5],[28.4,61]];
// el camino: alguien va al árbol, y por eso la hierba está pisada
export const CAM=[[34,72],[25,52],[12,36],[7,24],[4,14],[1,2],[-5,-10],[-12,-23],[-14,-36],[-7,-48],[3,-56],[12,-63.5]];
export const CUR=(()=>{const o=[];for(let i=0;i<CAM.length-1;i++){const a=CAM[Math.max(0,i-1)],b=CAM[i],c=CAM[i+1],d=CAM[Math.min(CAM.length-1,i+2)];for(let k=0;k<8;k++){const t=k/8,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(CAM.at(-1));return o})();
export const camino=(x,z)=>{let m=1e9;for(let i=0;i<CUR.length-1;i++){const[a,b]=CUR[i],[c,d]=CUR[i+1],ux=c-a,uz=d-b,k=cl(((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz)),q=(x-a-ux*k)**2+(z-b-uz*k)**2;if(q<m)m=q}return Math.sqrt(m)};
export const roto=(x,z)=>(fb(x*.021+3.1,z*.021+7.7,4)-.47)*34+(fb(x*.10,z*.10,3)-.44)*8;
export const borde=(x,z)=>smin(x+33+10*Math.sin(z*.029+.4),z+113+9*Math.sin(x*.035)-Math.max(0,x-62)*.62,22)+roto(x,z);
export const perfil=(d,H)=>d<-30?lp(-3.4,-14,ss(-30,-80,d)):d<-10?lp(-3.4,.5,ss(-30,-10,d)):d<-3?lp(.5,H*.17,ss(-10,-3,d)**1.4):d<3?lp(H*.17,H*.92,(d+3)/6):lp(H*.92,H,1-Math.exp(-(d-3)/6));
export const isla=(x,z)=>{const d=borde(x,z);let h=perfil(d,44+(x>0?.055*x:.06*x-.0034*x*x));if(d>0){const k=ss(0,14,d);h+=k*((fb(x*.036+1,z*.036,4)-.47)*5+(fb(x*.33,z*.33,2)-.37)*.22)+6.6*Math.exp(-((x-ARB[0])**2+(z-ARB[1])**2)/700)*ss(-2,8,d)+3.2*Math.exp(-((x-1)**2+(z-19)**2)/190)}return h};
// cada colina: cuánto se entra en ella desde su borde, y su altura
export const cerro=([a,b,w,f,H])=>{const u=(x,z)=>(1-Math.hypot((x-a)/w,(z-b)/f))*Math.min(w,f)+roto(x*.8+90,z*.8)*.9;return{a,b,w,f,H,u,h(x,z){const q=u(x,z);return perfil(q,H*(1+.10*Math.sin(x*.03+a)))+(q>0?(fb(x*.03,z*.03,3)-.45)*7*ss(0,16,q):0)}}},CE_=CERROS.map(cerro);
export const crudo=(x,z)=>{let h=isla(x,z);for(const c of CE_)if(Math.abs(x-c.a)<c.w+90&&Math.abs(z-c.b)<c.f+90)h=Math.max(h,c.h(x,z));return h};
export const QX=-90,QZ=-150,QL=220,QN=512,RES=QL/QN;
// cuánta hierba hay en un punto: de −1 (nada) a 1 (hasta el pecho)
export const mata=(x,z)=>{const d=borde(x,z),c=camino(x,z)+(fb(x*.5,z*.5,3)-.45)*1.5,ra=Math.hypot(x-ARB[0],z-ARB[1]);let g=ss(.36,.50,fb(x*.042+9,z*.042+2,3)+.06)*ss(15,27,d)*ss(1.3,3.8,c)*ss(13,24,ra);for(const[a,b]of HITOS){const q=Math.hypot(x-a,z-b);if(q<4)g=Math.min(g,lp(-.5,.5,ss(.7,4,q)))}if(c<1.8)g=Math.min(g,lp(-.36,.02,ss(1.02,1.8,c)));if(d<3.4+2.2*fb(x*.4,z*.4,2)||c<1.02||ra<3.6)g=-1;else if(g>=0&&ra<12)g=Math.min(g,.02);return g};
// dónde arde la hoguera de la primera noche
export const HOGUERA=[6.8,9.4];
// todo lo de la loma junto, para que loma.js pueda dibujar otro sitio con las mismas manos (cala.js da lo mismo con otros números)
export const LOMA={astro:{ocaso:ASTRO,noche:ASTRO,manana:[.47,.357,.86],alba:[.47,.058,.86]},ARB,HITOS,CUR,camino,borde,isla,CE_,crudo,mata,HOGUERA,QX,QZ,QL,QN,RES,lejos:[-700,-1000,1500],marZ:-1200,claro:[15,-70,18,45],lim:{x:112,z:61},humo:[110,-248],aves:['-58.,-74.','-20.,-150.','60.,-160.'],
 anillos:p=>[0,-44,.9,p?168:216,p?130:172,R=>R*(p?.040:.031)]};
