// Las manos vivas del soldado: una sola fuente para la muñeca, el antebrazo y los dedos. Sin dibujar nada.
//   pide(M,s,dt,…)  la llama gesto.js en cada paso: M = s.mano dice qué hace el cuerpo (corre, se agacha, tirita, se apoya…). Trae también su propio reloj, M.t
//   dedos(manos,muñeca) → {paso(so,s,dt)}: la llama piel.js al vestirlo. Junta lo que hace el cuerpo (s.mano) con lo que pide el capítulo (so.mano), decide y coloca
//   so.mano={L:{…},R:{…}} es lo que pide el capítulo, de 0 a 1: agarra · abierta · puno · nervio · prisa (lo deprisa que responden, 11 si no se dice)
//   y, si trabaja con las manos, dedo a dedo: h = 20 números, un hueso cada uno, los de tacto.js; hk, cuánto mandan sobre todo lo demás. q = [índice, corazón, anular, meñique, pulgar], más se cierran y menos se estiran. Con cualquiera de las dos, la muñeca la pone el capítulo
// Cada dedo tiene su sitio (−1 abierto · 0 colgando · 0,62 puño de correr · 1 puño) y llega a él por su cuenta: se cierran deprisa y se abren despacio, uno detrás de otro.
// La mano pesa: cuelga de la muñeca, llega tarde cuando el brazo cambia y se pasa un poco. El antebrazo acompaña el giro, y la mano no se mete en la túnica.
import {J,qmul,qnor} from './cuerpo.js';import {ejes,giros} from './tacto.js';
const {sin,cos,abs,min,max,exp,hypot,PI,tanh,sign}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t,G=PI/180,LA=['L','R'];
/** posturas nuevas (horno/ropa/vivas.py): pulgar a meñique, de la palma a la punta. La izquierda; la derecha es su espejo */
const VIVA={"floja":[[0.118,0.227,0.144,0.9559],[-0.002,-0.0051,-0.0023,1.0],[-0.0016,-0.0042,-0.0019,1.0],[0.0939,0.0008,-0.0482,0.9944],[0.091,-0.104,-0.1052,0.9848],[0.0457,-0.0522,-0.0528,0.9962],[0.057,-0.073,-0.1152,0.989],[0.1062,-0.1313,-0.1849,0.9681],[0.0491,-0.0619,-0.0928,0.9925],[0.0171,-0.1061,-0.1737,0.9789],[0.1005,-0.1374,-0.2579,0.9511],[0.04,-0.0589,-0.1295,0.989],[-0.0162,-0.1228,-0.2295,0.9654],[0.0804,-0.1287,-0.3247,0.9336],[0.035,-0.0589,-0.1595,0.9848]],"trote":[[0.1231,0.2322,0.149,0.9533],[-0.0064,-0.0165,-0.0076,0.9998],[-0.0047,-0.0121,-0.0055,0.9999],[0.2993,-0.1646,-0.1888,0.9207],[0.3004,-0.3434,-0.3475,0.8192],[0.1532,-0.1751,-0.1771,0.9563],[0.1722,-0.2204,-0.3477,0.8949],[0.2612,-0.3228,-0.4545,0.788],[0.1313,-0.1653,-0.2479,0.9455],[0.0673,-0.2228,-0.4469,0.8638],[0.2047,-0.2797,-0.5253,0.7771],[0.0881,-0.1298,-0.2853,0.9455],[-0.0106,-0.2074,-0.5052,0.8376],[0.1382,-0.2211,-0.5577,0.788],[0.0623,-0.1049,-0.2839,0.9511]],"prieto":[[0.1321,0.1572,0.1106,0.9724],[0.0226,0.0579,0.0266,0.9977],[-0.0,-0.0001,-0.0,1.0],[0.3629,-0.2231,-0.2287,0.8753],[0.3437,-0.3928,-0.3975,0.7547],[0.1877,-0.2146,-0.2171,0.9336],[0.2016,-0.2581,-0.4071,0.8526],[0.2894,-0.3576,-0.5035,0.7314],[0.1478,-0.1861,-0.2791,0.9304],[0.0745,-0.244,-0.502,0.8264],[0.2218,-0.3032,-0.5692,0.7314],[0.0991,-0.1461,-0.3212,0.9304],[-0.0152,-0.2199,-0.5549,0.8022],[0.1472,-0.2356,-0.5943,0.7547],[0.069,-0.1161,-0.3142,0.9397]],"lista":[[-0.2461,-0.1184,-0.0822,0.9585],[0.0509,0.1307,0.0599,0.9883],[0.0605,0.1553,0.0712,0.9834],[-0.0406,0.0616,0.0477,0.9961],[0.091,-0.104,-0.1052,0.9848],[0.0457,-0.0522,-0.0528,0.9962],[-0.0202,0.0258,0.0408,0.9986],[0.0737,-0.091,-0.1282,0.9848],[0.0421,-0.0531,-0.0796,0.9945],[-0.0262,0.0071,0.0484,0.9985],[0.0621,-0.0848,-0.1593,0.9816],[0.0283,-0.0417,-0.0916,0.9945],[-0.0424,-0.0033,0.0866,0.9953],[0.0467,-0.0747,-0.1884,0.9781],[0.0246,-0.0414,-0.112,0.9925]],"tensa":[[0.0388,0.2049,0.1049,0.9724],[-0.0051,-0.0132,-0.006,0.9999],[-0.0038,-0.0099,-0.0045,0.9999],[0.0113,0.0328,0.006,0.9994],[0.1962,-0.2243,-0.227,0.9272],[0.1089,-0.1245,-0.1259,0.9781],[0.0067,-0.0086,-0.0136,0.9998],[0.1793,-0.2216,-0.312,0.9063],[0.0907,-0.1142,-0.1713,0.9744],[-0.0043,-0.0383,-0.0436,0.9983],[0.1426,-0.1949,-0.3659,0.8988],[0.0654,-0.0964,-0.212,0.9703],[-0.022,-0.0551,-0.0602,0.9964],[0.1019,-0.163,-0.4113,0.891],[0.0488,-0.0821,-0.2223,0.9703]]};
/** cómo van las manos en cada gesto entero: [desde, hasta (segundos del gesto), izq puño, izq abierta, dcha puño, dcha abierta] */
const GESTO={coge:[[.12,.76,0,.2,0,.8],[.76,9,0,0,.9,0]],cogealto:[[.06,.46,0,.1,0,.7],[.46,9,0,0,.9,0]],tira:[[0,.66,0,.3,.9,0],[.66,.95,0,.3,0,1]],cae:[[.1,9,0,.5,0,.5]],levanta:[[0,1,0,.4,0,.4],[1,2.7,0,.12,0,.12]],caef:[[.1,9,0,.2,0,.2]],levantaf:[[0,1.7,0,.12,0,.12]],sienta:[[.6,3.2,0,.6,0,.6]],alza:[[0,1.2,0,.5,0,.5]],arrastra:[[0,99,.1,.7,.1,.7]]};
export const manoNueva=()=>({/** reloj */t:0,/** 0…1: anda · corre · esprinta · agachado · tirita o tiene miedo · sin aliento · algo le corta el paso */anda:0,corre:0,esp:0,agach:0,nervio:0,cansa:0,tope:0,/** fase del aliento */al:0,gesto:null,/** 0…1: el capítulo le mueve los brazos */ocupa:0,L:{puno:0,abre:0,agarra:0,apoya:0,/** la muñeca ya viene puesta por el cuerpo (mano en la cadera, palmas en la pared): aquí no se dobla */fija:0},R:{puno:0,abre:0,agarra:0,apoya:0,fija:0}});
/** lo que hace el cuerpo, contado a las manos. Lo llama gesto.js */
export function pide(M,s,dt,{po=0,tope=0,vado=0,agach=false,re=null,gw=0,cansado=0,frio=0,fatiga=0,al=0,ocupa=false}={}){M.t+=dt;const v=hypot(s.vx,s.vz),q=hypot(s.svx??s.vx,s.svz??s.vz),K=t=>1-exp(-dt*t);
 M.anda=cl(v/.9);const c=cl((max(q,v*.8)-1.75)/.7);M.corre+=(c-M.corre)*K(c>M.corre?12:8);M.esp+=(cl((v-3.7)/.9)-M.esp)*K(5);M.agach+=((agach?1:0)-M.agach)*K(5);M.nervio=frio;M.cansa=max(fatiga,cansado*.8);M.tope=tope;M.al=al;M.gesto=s.ges?.nom??null;M.reposo=gw>.1&&re?re:null;
 const g=s.ges&&GESTO[s.ges.nom]?.find(m=>s.ges.t>=m[0]&&s.ges.t<m[1]),ag=max(s.agarra?.L||0,s.agarra?.R||0,s.apoya?.L||0,s.apoya?.R||0);M.ocupa+=((ocupa&&ag<.12?1:0)-M.ocupa)*K(6);
 LA.forEach((l,i)=>{const m=M[l];let p=po,a=0;if(g){p=g[2+i*2];a=g[3+i*2]}else if(!s.ges){a=max(tope,vado*.45)*(1-po);if(gw>.1&&re){const c=re==='frio'?[.15,0]:re==='jarras'?[.30,0]:/^mar/.test(re)?[0,.25]:[0,.2];p=max(p,c[0]*gw);a=max(a,c[1]*gw)}}m.puno=p;m.abre=a;m.fija=s.ges?0:tope*(1-po);/* contra la pared, la muñeca ya la pone gesto.js */m.agarra=s.agarra?.[l]||0;m.apoya=s.apoya?.[l]||0})}
// ---- cuentas sueltas ----
const nor=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],men=(a,b,k=1)=>[a[0]-k*b[0],a[1]-k*b[1],a[2]-k*b[2]];
const dir=(M,i,v)=>[M[i]*v[0]+M[i+1]*v[1]+M[i+2]*v[2],M[i+4]*v[0]+M[i+5]*v[1]+M[i+6]*v[2],M[i+8]*v[0]+M[i+9]*v[1]+M[i+10]*v[2]],pun=(M,i,v)=>[M[i]*v[0]+M[i+1]*v[1]+M[i+2]*v[2]+M[i+3],M[i+4]*v[0]+M[i+5]*v[1]+M[i+6]*v[2]+M[i+7],M[i+8]*v[0]+M[i+9]*v[1]+M[i+10]*v[2]+M[i+11]];
/** gira el hueso i alrededor de una recta que pasa por p con dirección u */
const R=new Float64Array(9),gira=(M,i,p,u,a)=>{if(abs(a)<1e-5)return;const c=cos(a),s=sin(a),t=1-c,[x,y,z]=u;R[0]=t*x*x+c;R[1]=t*x*y-s*z;R[2]=t*x*z+s*y;R[3]=t*x*y+s*z;R[4]=t*y*y+c;R[5]=t*y*z-s*x;R[6]=t*x*z-s*y;R[7]=t*y*z+s*x;R[8]=t*z*z+c;for(let k=0;k<4;k++){const e=k===3,X=M[i+k]-(e?p[0]:0),Y=M[i+4+k]-(e?p[1]:0),Z=M[i+8+k]-(e?p[2]:0);M[i+k]=R[0]*X+R[1]*Y+R[2]*Z+(e?p[0]:0);M[i+4+k]=R[3]*X+R[4]*Y+R[5]*Z+(e?p[1]:0);M[i+8+k]=R[6]*X+R[7]*Y+R[8]*Z+(e?p[2]:0)}};
/** q ← q hacia la postura P (la juntura h), t de 0 a 1 */
const hacia=(q,P,h,t)=>{const k=h*4,s=q[0]*P[k]+q[1]*P[k+1]+q[2]*P[k+2]+q[3]*P[k+3]<0?-t:t,r=1-t;q[0]=q[0]*r+P[k]*s;q[1]=q[1]*r+P[k+1]*s;q[2]=q[2]*r+P[k+2]*s;q[3]=q[3]*r+P[k+3]*s;const l=1/hypot(q[0],q[1],q[2],q[3]);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l};
/** la falda de la túnica, a cada altura: medio ancho, fondo por detrás y por delante (cuerpo en reposo) */
const FALDA=[[.60,.262,-.150,.185],[.70,.262,-.156,.190],[.80,.236,-.141,.175],[.90,.207,-.122,.163],[1.0,.178,-.095,.150]];
export function dedos(man,mun,huesos,ind=null){const h=n=>huesos.indexOf(n),EJ=ind?{L:ejes(ind,'L'),R:ejes(ind,'R')}:null,QH=new Float64Array(60),jh=[0,0,0],q=new Float64Array(4),A=new Float32Array(12),B=new Float32Array(12),X=man.L.j.length*3,H={};
 for(const l of LA){const m=man[l],p={};for(const k in m.p)p[k]=Float32Array.from(m.p[k].flat());for(const k in VIVA)p[k]=Float32Array.from(VIVA[k].flat(),(x,i)=>l==='R'&&(i%4===1||i%4===2)?-x:x);
  const j=m.j,w=mun[l],fd=nor(men(j[6],w)),t0=men(j[3],j[12]),tr=nor(men(t0,fd,dot(t0,fd)));let pal=cruz(fd,tr);{const P=p.puno,b=nor(men(j[7],j[6])),k=6*4,Q=[P[k],P[k+1],P[k+2]],c=cruz(Q,b),d=cruz(Q,c);if(dot([2*(P[k+3]*c[0]+d[0]),2*(P[k+3]*c[1]+d[1]),2*(P[k+3]*c[2]+d[2])],pal)<0)pal=men([0,0,0],pal)}
  H[l]={l,s:l==='L'?1:-1,p,j,w,fd,tr,pal,/* doblar hacia la palma y ladear hacia el pulgar */ef:cruz(fd,pal),el:cruz(fd,tr),wr:h('wrist.'+l)*12,mu:h('upperleg02.'+l)*12,a1:h('lowerarm01.'+l)*12,a2:h('lowerarm02.'+l)*12,h1:h('upperarm01.'+l)*12}}
 const raiz=h('root')*12;
 /** encadena los 15 huesos de una mano desde su muñeca. pon(f,i,k) deja en q el giro de la juntura; si devuelve un punto, se gira por ahí */
 const cadena=(c,M,Z,o,pon)=>{for(let f=0;f<5;f++){for(let k=0;k<12;k++)A[k]=M[c.wr+k];for(let i=0;i<3;i++){const k=f*3+i,j=pon(f,i,k)||c.j[k],x=q[0],y=q[1],z=q[2],w=q[3];B[0]=1-2*(y*y+z*z);B[1]=2*(x*y-z*w);B[2]=2*(x*z+y*w);B[4]=2*(x*y+z*w);B[5]=1-2*(x*x+z*z);B[6]=2*(y*z-x*w);B[8]=2*(x*z-y*w);B[9]=2*(y*z+x*w);B[10]=1-2*(x*x+y*y);for(let r=0;r<12;r+=4)B[r+3]=j[r>>2]-B[r]*j[0]-B[r+1]*j[1]-B[r+2]*j[2];
    const O=o+k*12;for(let r=0;r<12;r+=4){const a=A[r],b=A[r+1],e=A[r+2];Z[O+r]=a*B[0]+b*B[4]+e*B[8];Z[O+r+1]=a*B[1]+b*B[5]+e*B[9];Z[O+r+2]=a*B[2]+b*B[6]+e*B[10];Z[O+r+3]=a*B[3]+b*B[7]+e*B[11]+A[r+3]}for(let r=0;r<12;r++)A[r]=Z[O+r]}}};
 /** lo que manda tacto.js: cada hueso por su cuenta, y girando por el centro del dedo, no por el dorso */
 const toca=(l,k,t,h=H,e=EJ)=>{hacia(q,QH,k,t);const a=h[l].j[k],b=e[l].J[k];jh[0]=lp(a[0],b[0],t);jh[1]=lp(a[1],b[1],t);jh[2]=lp(a[2],b[2],t);return jh};
 const quieta=manoNueva();
 const nueva=()=>{let n=7;const az=()=>{n=(n*16807)%2147483647;return n/2147483647};for(let i=0;i<4;i++)az();const e={az,t0:null,lib:1,corrio:0,ev:null,prox:1.2,ul:'',lado:0,sac:null,sacT:0};for(const l of LA)e[l]={u:new Float64Array(5),v:new Float64Array(5),ag:new Float64Array(5),ob:new Float64Array(5),li:0,te:0,k:1,fl:0,la:0,tw:0,ap:0,ob_:0,W:null,V:null,x:[0,0,0],xv:[0,0,0],me:0};return e};
 // lo que hace una mano cuando no hace nada: [cuánto dura, cada dedo, cuánto dobla la muñeca, cuánto gira el antebrazo], con u = segundos desde que empezó
 const bu=(t,a,b)=>t<=a||t>=b?0:sin(PI*(t-a)/(b-a))**2,RATO={
  uno:[1.1,(u,f,k)=>f===k?.42*bu(u,0,.95):f===k+1?.14*bu(u,.1,1):0],
  rueda:[1.25,(u,f)=>f?.46*bu(u,(4-f)*.11,(4-f)*.11+.72):.16*bu(u,.35,1.1)],
  frota:[1.9,(u,f)=>{const e=ss(0,.3,u)*ss(1.9,1.5,u);return f===0?e*(.26+.16*sin(u*13.5)):f===1?e*(.30-.09*sin(u*13.5)):f===2?.20*e:0}],
  cierra:[2.1,(u,f)=>.66*ss(0,.42+.03*(4-f),u)*ss(1.55+.10*f,.72+.08*f,u),u=>5*bu(u,0,1.2)],
  estira:[1.7,(u,f)=>-.62*ss(0,.30,u)*ss(1.5,.62+.05*f,u),u=>-17*ss(0,.35,u)*ss(1.4,.6,u)],
  gira:[1.9,(u,f)=>-.12*bu(u,.1,1.6),u=>-6*bu(u,0,1.7),u=>-22*ss(0,.55,u)*ss(1.8,.95,u)]},NOM=Object.keys(RATO);
 const D0=[0,-.05,0,.04,.07],ABRE=[3.0,5.6,4.4,3.7,3.2],CIE=[9,12.5,13.5,14.5,15.5];
 /** un cuadro: mueve antebrazos y muñecas en Mz y escribe los 30 huesos de los dedos en Z desde la casilla o. s = el cuerpo (mov.js) o nada, si se viste con un movimiento ya hecho */
 function paso(so,s,Mz,Z,o,dtr){const e=so.vivas??=nueva(),M=s?.mano?.t!==undefined?s.mano:null,I=M||quieta;let dt=dtr;if(M){dt=e.t0===null?0:M.t-e.t0;if(dt<0||dt>.5)dt=0;e.t0=M.t}else quieta.t+=dtr/2;dt=min(dt,.12);const t=I.t,K=k=>1-exp(-dt*k),r=I.corre,esp=I.esp,an=I.anda*(1-r)*(1-.4*I.agach),C=s?.E?.C;
  const ges=!!I.gesto;e.lib+=((ges?0:1)-e.lib)*K(ges?9:4);
  // ---- cada cuánto hace algo una mano, y cuál. Nunca las dos a la vez ----
  {const ca=r<.05&&!ges&&I.anda<.9&&!I.ocupa;if(r>.6)e.corrio+=dt;else if(I.anda<.25&&e.corrio>0){if(e.corrio>1.6&&!e.sac&&e.az()<.62)e.sac={i:e.az()<.5?0:1,t:-.75-.5*e.az()};e.corrio=0}
   if(e.sac&&(e.sac.t+=dt)>1.05||r>.3)e.sac=null;
   if(e.ev){e.ev.t+=dt;if(e.ev.t>RATO[e.ev.q][0]||!ca){e.ev=null;e.prox=.8+2.5*e.az()}}else if(ca&&!e.sac&&(e.prox-=dt)<0){e.lado=e.az()<.72?1-e.lado:e.lado;let n=NOM[e.az()*NOM.length|0];if(n===e.ul)n=NOM[(NOM.indexOf(n)+1)%NOM.length];if(I.agach>.5&&n==='cierra')n='uno';e.ul=n;e.ev={q:n,i:e.lado,t:0,k:1+(e.az()*3.99|0)}}}
  LA.forEach((l,i)=>{const c=H[l],E=e[l],m=I[l],P=so.mano?.[l]||{},ag=max(P.agarra||0,m.agarra),apo=m.apoya,ab=max(P.abierta||0,m.abre,apo)*(1-ag),pu=max(P.puno||0,m.puno)*(1-ag)*(1-apo),ne=max(I.nervio,P.nervio||0),hk=EJ&&P.h?cl(P.hk??1):0,obra=max(hk,P.q?1:0),ev=e.ev?.i===i&&ag<.2&&!obra?RATO[e.ev.q]:null,sa=e.sac?.i===i&&e.sac.t>0&&ag<.2&&!obra?e.sac.t:0;E.ob_+=(obra-E.ob_)*K(14);
   E.k+=((1-max(ag,apo,I.ocupa,obra))-E.k)*K(9);const li=E.k*e.lib,D=l==='L'?0:1;
   // ---- el brazo: delante o detrás, y la muñeca ----
   let fw=0,dF=0;if(s&&C&&s.X){const pw=pun(Mz,c.wr,c.w),je=J['lowerarm01.'+l]*3,pe=[s.X[je],s.X[je+1],s.X[je+2]],jh=J['upperarm01.'+l]*3,u=nor(men(pw,pe)),ra=((pw[0]-s.X[jh])*sin(s.g)+(pw[2]-s.X[jh+2])*cos(s.g))/.26;E.me+=(ra-E.me)*K(1.4);fw=cl(ra-E.me,-1,1);
    // la mano pesa: su centro va detrás de donde lo lleva el brazo, con un muelle. En el mundo, para que cuente también cómo se mueve él
    const fd=dir(Mz,c.wr,c.fd),W=[pw[0]+fd[0]*.085+(s.x||0),pw[1]+fd[1]*.085+(s.ys||0),pw[2]+fd[2]*.085+(s.z||0)];
    if(dt>0){const T=E.W&&hypot(W[0]-E.W[0],W[1]-E.W[1],W[2]-E.W[2])<.6?[(W[0]-E.W[0])/dt,(W[1]-E.W[1])/dt,(W[2]-E.W[2])/dt]:null;if(T&&E.V){const n=Math.ceil(dt/.009),d=dt/n,om=lp(16.5,24,max(r,I.agach*.4)),z=.36;for(let k=0;k<3;k++){const a=cl((T[k]-E.V[k])/dt,-45,45);for(let y=0;y<n;y++){E.xv[k]+=d*(-om*om*E.x[k]-2*z*om*E.xv[k]-a);E.x[k]+=d*E.xv[k]}}}else if(!T){E.x=[0,0,0];E.xv=[0,0,0]}E.W=W;E.V=T||[0,0,0]}
    const pal=dir(Mz,c.wr,c.pal),tr=dir(Mz,c.wr,c.tr),gr=.30*9.8/280*(1-r*.3);
    dF=tanh((dot(E.x,pal)-gr*pal[1])/.085/.36)*.33;const dL=tanh((dot(E.x,tr)-gr*tr[1])/.085/.17)*.15;
    // a dónde quiere ir sin contar el peso, en grados: doblar hacia la palma, ladear hacia el pulgar, girar la palma hacia atrás
    let fl=lp(D?1:4,2,an),la=-3,tw=lp(D?5:13,D?12:22,an)+7*fw*an;fl=lp(fl,lp(-13,-7,esp),r);la=lp(la,3,r);tw=lp(tw,lp(9,4,esp)+13*fw,r);/* escondido, la palma mira al suelo y la mano cuelga blanda, no abierta como para parar un balón */fl=lp(fl,D?-3:3,I.agach*(1-r));tw=lp(tw,D?44:52,I.agach*(1-r));
    fl+=(2.4*sin(t*.43+i*2)+1.2*sin(t*.97+i))*(1-an)*(1-r);tw+=3.2*sin(t*.31+i*3)*(1-an)*(1-r);if(ne>.01){fl-=6*ne;fl+=1.5*ne*sin(t*52+i*2)*(.55+.45*sin(t*1.9+i))}if(I.cansa>.05)fl+=3*I.cansa*sin(I.al);
    if(ev){const w=e.ev.t;fl+=ev[2]?.(w)||0;tw+=ev[3]?.(w)||0}
    const su=(1-(m.fija||0))*(1-E.ob_),y=K(9);E.fl+=(fl*li-E.fl)*y;E.la+=(la*li-E.la)*y;E.tw+=(tw*li-E.tw)*y;let sF=0,sT=0;if(sa){const k=ss(0,.12,sa)*ss(.98,.35,sa);sF=k*.40*sin(sa*27);sT=k*.16*sin(sa*27+.9)}
    // ---- la mano no se mete en la túnica: el antebrazo se aparta lo justo desde el codo ----
    let pus=0,nx=0,nz=0;for(const[a_,b_]of[[.10,.018],[.125,.032+.030*cl(E.u[3]*1.6+E.te*1.4)]]){const p=pun(Mz,c.wr,[c.w[0]+c.fd[0]*a_+c.pal[0]*b_,c.w[1]+c.fd[1]*a_+c.pal[1]*b_,c.w[2]+c.fd[2]*a_+c.pal[2]*b_]);
     for(const b of[raiz,c.mu]){// arriba la falda va con la cadera; abajo, con el muslo
      const d0=p[0]-Mz[b+3],d1=p[1]-Mz[b+7],d2=p[2]-Mz[b+11],y=Mz[b+1]*d0+Mz[b+5]*d1+Mz[b+9]*d2,x=(Mz[b]*d0+Mz[b+4]*d1+Mz[b+8]*d2-.018)*c.s,z=Mz[b+2]*d0+Mz[b+6]*d1+Mz[b+10]*d2;if(y<.50||x<0||(b===raiz?y<.80||y>1.05:y>.90))continue;
      let k=0;while(k<FALDA.length-2&&y>FALDA[k+1][0])k++;const m=FALDA[k],n=FALDA[k+1],w=cl((y-m[0])/(n[0]-m[0])),/* de arriba, la falda es más cuadrada que un óvalo */ax=lp(m[1],n[1],w)+.020,z0=lp(m[2],n[2],w),z1=lp(m[3],n[3],w),ro=1-Math.abs((z-(z0+z1)/2)/((z1-z0)/2+.020))**3,fu=ro>0?(ax*Math.cbrt(ro)-x)*ss(1.05,.95,y):0;
      if(fu>pus){pus=fu;const e0=Mz[b]*c.s,e2=Mz[b+8]*c.s,l_=hypot(e0,e2);nx=e0/l_;nz=e2/l_}}}
    E.ap+=(min(.34,pus/.34)*(ges?.3:1)*(1-ag)*(1-apo)*su-E.ap)*K(16);
    if(E.ap>1e-4){const ej=nor(cruz(u,nx||nz?[nx,0,nz]:(E.n||[c.s,0,0])));if(nx||nz)E.n=[nx,0,nz];for(const k of[c.a1,c.a2,c.wr])gira(Mz,k,pe,ej,E.ap)}
    const p2=pun(Mz,c.wr,c.w),u2=nor(men(p2,pe)),gi=(E.tw*G*su+sT)*c.s,vi=e.lib*E.k;gira(Mz,c.wr,p2,u2,gi);gira(Mz,c.a2,p2,u2,gi*.72);gira(Mz,c.a1,p2,u2,gi*.30);
    gira(Mz,c.wr,p2,nor(dir(Mz,c.wr,c.ef)),(E.fl*G+(dF*(.25+.75*vi))*(1-.8*ag))*su+sF);gira(Mz,c.wr,p2,nor(dir(Mz,c.wr,c.el)),(E.la*G+dL*(.25+.75*vi)*(1-.8*ag))*su)}
   // ---- los dedos ----
   E.li+=(max(I.agach*(1-r)*.22,I.tope*.8)*(1-ag)-E.li)*K(6);E.te+=(.5*ne*(1-r*.5)*(1-ag)-E.te)*K(5);
   const br=.030*sin(I.al)*(.4+I.cansa*1.6),pr=P.prisa?P.prisa*1.25:0;let mx=0;
   for(const f of[1,2,3,4,0]){const uF=D0[f]*(1-r)+(D?-.06:-.15);let u=uF+.045*sin(t*(.37+.09*f)+f*1.7+i*2.4)+.025*sin(t*(.83+.05*f)+f*2.9+i)+br;
    u=lp(u,uF+.24+.20*fw,an);u=lp(u,lp(.60,.90,esp)+.07*fw,r);u-=.35*dF*(1-r);u=lp(u,.6*u+.26+.05*f,I.agach*(1-r));u+=.16*ne;if(sa)u-=.45*ss(0,.1,sa)*ss(1,.6,sa);if(ev)u+=ev[1](e.ev.t,f,e.ev.k);
    u=lp(u,-.85,ab);u=lp(u,.96,pu);if(f===0)u=min(u,mx+.12);
    // cierran deprisa y abren despacio, cada uno a lo suyo; con prisa (coger algo), todos a la vez
    const d=u-E.u[f],le=ab>.1||ev||sa?2.6:lp(1,1.9,an),w=max(pr,d>0?CIE[f]:ABRE[f]*le),x=-d,g_=exp(-w*dt),k=(E.v[f]+w*x)*dt;E.u[f]=u+(x+k)*g_;E.v[f]=(E.v[f]-w*k)*g_;if(f)mx+=E.u[f]*(f<3?.5:0);
    // y la que lleva algo, de vez en cuando afloja un dedo y lo vuelve a asentar
    const rea=ag>.6&&e.ev?.i===i&&(f===e.ev.k||f===e.ev.k+1)?ag*(1-.30*bu(e.ev.t,0,.8)):ag;E.ag[f]+=(rea-E.ag[f])*K((P.prisa||11)*(rea>E.ag[f]?1+.10*(4-f):1-.10*(4-f)))}
   const ob=P.q,pinta=(h,ej,Z,o)=>{const p=h[l].p;if(hk)giros(ej[l],P.h,QH);cadena(h[l],Mz,Z,o+(l==='L'?0:15*12),(f,i_,k)=>{let u=E.u[f];if(ne>.01)u+=.05*ne*sin(t*(47+f*3)+f*1.9+i)*(.5+.5*sin(t*(1.3+.2*f)+f*2+i));// la punta llega un poco después que el nudillo
     const a=k*4;q[0]=p.floja[a];q[1]=p.floja[a+1];q[2]=p.floja[a+2];q[3]=p.floja[a+3];const w=i_?1:.92;if(u<0)hacia(q,p.abierta,k,min(1,-u));else if(u<.62)hacia(q,p.trote,k,min(1,u*w/.62));else{hacia(q,p.trote,k,1);hacia(q,p.prieto,k,min(1,(u-.62)/.38))}
     if(E.li>.004)hacia(q,p.lista,k,E.li*(1-.6*cl(u-.1)));if(E.te>.004)hacia(q,p.tensa,k,E.te);if(E.ag[f]>.004)hacia(q,p.agarra,k,min(1,E.ag[f]));if(ob){const v=ob[(f+4)%5];if(v>0)hacia(q,p.puno,k,min(1,v/1.35));else if(v<0)hacia(q,p.abierta,k,min(1,-v/.32))}if(hk)return toca(l,k,hk,h,ej)})};
   pinta(H,EJ,Z,o);/* otro cuerpo con los mismos huesos y sus propios nudillos hace lo mismo a la vez */if(so.otra)pinta(so.otra.de.H,so.otra.de.EJ,so.otra.Z,so.otra.o)})}
 /** la mano de sus propios ojos (despierta.js, tormenta.js): dedos sueltos [índice, corazón, anular, meñique, pulgar]; más, se cierran; menos, se estiran. O los 20 de tacto.js */
 const fija=(l,v,t,Mz,Z,o)=>{const de20=EJ&&v.length>5;if(de20)giros(EJ[l],v,QH);cadena(H[l],Mz,Z,o+(l==='L'?0:15*12),(f,i,k)=>{if(de20){q[0]=q[1]=q[2]=0;q[3]=1;return toca(l,k,1)}const p=H[l].p,a=k*4;q[0]=p.suelta[a];q[1]=p.suelta[a+1];q[2]=p.suelta[a+2];q[3]=p.suelta[a+3];if(i<2)hacia(q,p.puno,k,.06+.05*sin(t*(.7+.13*f)+f*1.7));const u=v[(f+4)%5];if(u>0)hacia(q,p.puno,k,min(1,u/1.35));else if(u<0)hacia(q,p.abierta,k,min(1,-u/.32))})};
 return{paso,fija,H,EJ}}
