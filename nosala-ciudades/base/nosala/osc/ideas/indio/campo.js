// LOS ARROZALES OLVIDADOS, al lado de la hoja (v > 0): bancales de forma libre que siguen el borde, diques redondos, barro cuarteado; y el suelo de la ciudad (hierba y senda)
import * as F from './forma.js';import {crudo} from '../../../nosala-isla.js';import {CASAS} from './casas.js';
const {hypot:H,max,min,abs,floor,round,exp}=Math,{cl,lp,ss,ru2}=F;
const az=(i,j)=>{let h=Math.imul(i+71,374761393)+Math.imul(j+17,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
const FI=[6,15.5,24,34,45,56,67,79],U0=4,U1=128,NF=FI.length-1;
const CO=[...Array(NF)].map((_,i)=>{const o=[U0+(i?4*az(i,1):0)+(i>4?10:0)];while(o.at(-1)<U1-8-(i>4?14:0))o.push(o.at(-1)+12+11*az(i,o.length+3));return o});
/** (x,z) → coordenadas del arrozal: a lo largo U, desde el borde E, en metros, con la mano del que lo abrió a ojo */
export const ue=(x,z)=>{const[u,v]=F.uv(x,z);if(v<30)return[-99,-99];const e=(v-F.ancho(cl(u/F.L,.045,1),1))*.97;return[u+7*ru2(e*.055,3.3)+1.6*ru2(e*.2,u*.12),e+7*ru2(u*.035,1.7)+1.8*ru2(u*.13,e*.1+5)]};
const nat=(x,z)=>F.suelo(x,z,crudo(x,z));
// nivel de cada tabla: el del terreno en su centro, y las de al lado de la ciudad algo hundidas. clase: 0 barro, 1 rastrojo, 2 comida por la hierba, 3 con un charco
const inv=(U,E)=>{let u=U,e=E;for(let k=0;k<6;k++){const v=F.ancho(cl(u/F.L,.045,1),1)+e/.97,q=ue(...F.xz(u,v));u+=U-q[0];e+=E-q[1]}return F.xz(u,F.ancho(cl(u/F.L,.045,1),1)+e/.97)};
export const TABLAS=[];for(let i=0;i<NF;i++)for(let j=0;j<CO[i].length-1;j++){let s=0,n=0,lo=99;for(const a of[.25,.5,.75])for(const b of[.25,.5,.75]){const y=nat(...inv(lp(CO[i][j],CO[i][j+1],a),lp(FI[i],FI[i+1],b)));s+=y;n++;lo=min(lo,y)}const r=az(i*7+1,j*3+2);TABLAS.push({i,j,y:round((s/n*.6+lo*.4)/.12)*.12-.08,k:r<.40?0:r<.66?1:r<.86?2:3,c:inv((CO[i][j]+CO[i][j+1])/2,(FI[i]+FI[i+1])/2)})}
const EN=new Map(TABLAS.map(t=>[t.i*40+t.j,t]));const cual=(U,E)=>{let i=0;while(i<NF&&E>FI[i+1])i++;if(E<FI[0]||i>=NF)return null;const C=CO[i];if(U<C[0]||U>C.at(-1))return null;let j=0;while(U>C[j+1])j++;return EN.get(i*40+j)};
/** alto, distancia al dique, tabla. fuera del arrozal: null si está lejos */
export const tabla=(x,z)=>{if(x<560||x>775||z<-30||z>200)return null;const[U,E]=ue(x,z);if(U<U0-5||U>U1+22||E<FI[0]-5||E>FI[NF]+5)return null;const t=cual(U,E),n0=nat(x,z);
 const G=(b,d,a)=>{/* perfil del dique hasta la tabla b, a d metros */const la=b?b.y:null,rot=az(round(U*.11)+90,round(E*.11)+40)<.13?.15:1,al=(.34+.16*ru2(x*.22,z*.22)+.05*ru2(x*1.3,z*1.3))*rot;return[la,al]};
 if(t){const C=CO[t.i];const L=[[U-C[t.j],-1,0],[C[t.j+1]-U,1,0],[E-FI[t.i],0,-1],[FI[t.i+1]-E,0,1]];let y=t.y+.05*ru2(x*.35,z*.35)+.05*ru2(x*1.1,z*1.1),d=99;for(const[q,a,b]of L){if(q>3.4)continue;const o=a?cual(C[t.j+(a>0?1:0)]+a*.6,E):cual(U,b<0?FI[t.i]-.6:FI[t.i+1]+.6),[la,al]=G(o,q),top=max(t.y,la??n0)+al,an=1.05+.75*max(0,top-t.y-.4);y=max(y,lp(t.y,top,ss(an,.22,q)));d=d>8?q:min(d,q)-.0}
  return{y,d,t}}
 // por fuera: el dique del borde muere en el terreno
 let d=9,o=null;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])for(const r of[.6,1.2,1.8,2.4,3.2,4.2])if(r<d){const q=cual(U+a*r,E+b*r);if(q){d=r-.3;o=q}}if(!o)return null;const top=max(o.y,n0)+.34+.16*ru2(x*.22,z*.22);return{y:lp(n0-.12,max(top,n0),ss(1.9,.2,d)),d:-d,t:null}};
export const suelo=(x,z,y)=>{const q=tabla(x,z);if(!q)return y;return q.t?min(y,q.y)-.45:lp(min(y,q.y)-.40,y,ss(1.6,3.4,-q.d))};
const GR=new Map();for(const o of CASAS)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=(floor(o[0]/16)+i)*999+floor(o[1]/16)+j;(GR.get(k)||GR.set(k,[]).get(k)).push(o)}
const casa=(x,z)=>{let m=99;for(const o of GR.get(floor(x/16)*999+floor(z/16))||[]){const a=x-o[0],b=z-o[1],c=Math.cos(o[4]),s=Math.sin(o[4]);m=min(m,max(abs(a*c-b*s)-o[2]/2,abs(a*s+b*c)-o[3]/2))}return m};
const lejos=(x,z)=>x<395||x>775||z<-30||z>325;
export const senda=(x,z)=>{if(lejos(x,z))return 99;const q=tabla(x,z);if(q)return q.t?.4:99;return min(F.calle(x,z)+.9,F.plaza(x,z)*.6+.8,casa(x,z)*.55+.75)};
export const hierba=(x,z,g)=>{if(lejos(x,z))return g;if(tabla(x,z)?.t)return-1;const[u,v]=F.uv(x,z),f=F.fuera(u,v);if(f>30&&!(u<0&&F.dep(u,v)<34))return g;const e=F.agua(x,z),V=F.cual(x,z);if(F.dep(u,v)<.6&&u<F.MURO.u)return F.dep(u,v)>-3.2?.9:-1;if(u>F.MURO.u-2&&u<F.MURO.u+6&&abs(v)<21)return-1;if(e<(V?V.pre:1)+.2&&u>F.MURO.u)return V&&V.seco&&e<-.3?.5:-1;if(F.dar(u,v)<2.6)return-1;const n=ru2(x*.12,z*.12)+.6*ru2(x*.35,z*.35);if(f>-2)return max(g,.25+.5*n);
 if(casa(x,z)<1.0+1.4*(n+.5))return-1;const c=F.calle(x,z),p=F.plaza(x,z);if(p<.5||c<.2)return-1;if(u<34&&abs(v)<44)return-1;return n<-.16?(u>.85*F.L?.25:-1):.16+.75*(n+.16)};
export const quitaArbol=(x,z)=>{const[u,v]=F.uv(x,z);return F.fuera(u,v)<6||F.dep(u,v)<34&&u<20||!!tabla(x,z)};
/** lo que crece y lo que se quedó allí */
export const puebla=({pie,az:A,pr,elige,agua})=>{let nr=0,nj=0;
 for(const t of TABLAS){const u0=CO[t.i][t.j],u1=CO[t.i][t.j+1],e0=FI[t.i],e1=FI[t.i+1];
  if(t.k===1||t.k===2){const p=t.k===1?3.1:2.5;for(let a=u0+1.6;a<u1-1;a+=p)for(let b=e0+1.6;b<e1-1;b+=p){if(!pr(t.k===1?.62:.8))continue;const[x,z]=inv(a+A(-.5,.5),b+A(-.5,.5)),q=tabla(x,z);if(!q?.t||q.d<.7)continue;const jun=t.k===2&&pr(.45);pie(jun?'juncos':'rastrojo',x,q.t.y-.03,z,A(6),{e:+A(jun?.55:.8,jun?.95:1.15).toFixed(2),...(t.k===2&&!jun?{co:[.80,.98,.62]}:{co:[1.05,1,.92]})});jun?nj++:nr++}}
  if(t.k===3){const Y=t.y+.035;for(let a=u0+.3;a<u1-.3;a+=1.5)for(let b=e0+.3;b<e1-.3;b+=1.5){const c=[[a,b],[min(a+1.5,u1),b],[min(a+1.5,u1),min(b+1.5,e1)],[a,min(b+1.5,e1)]].map(q=>{const[x,z]=inv(...q);return[x,Y,z]});agua(...c,0,1,.2,.10)}
   for(let k=0;k<5;k++){const[x,z]=inv(A(u0+1.5,u1-1.5),pr(.5)?e0+1.6:e1-1.6);pie('juncos',x,t.y-.05,z,A(6),{e:+A(.6,.95).toFixed(2)})}const[x,z]=inv((u0+u1)/2,(e0+e1)/2);pie('loto',x,Y+.01,z,A(6),{e:.8})}
  // sobre el dique: hierba seca, alguna palma, la compuerta de losa en su portillo
  for(let a=u0;a<u1;a+=2.3){if(!pr(.62))continue;const[x,z]=inv(a,e0+A(-.4,.4)),q=tabla(x,z);if(q?.t)pie('rastrojo',x,q.y-.06,z,A(6),{e:+A(.45,.8).toFixed(2),co:[.92,1,.70]})}
  for(let b=e0+1;b<e1;b+=2.6){if(!pr(.5))continue;const[x,z]=inv(u0+A(-.4,.4),b),q=tabla(x,z);if(q?.t)pie('rastrojo',x,q.y-.06,z,A(6),{e:+A(.45,.75).toFixed(2),co:[.92,1,.70]})}
  if((t.i+t.j)%2===0){const[x,z]=inv(lp(u0,u1,.42),e0),[x2,z2]=inv(lp(u0,u1,.42),e0+1);pie('compuerta',x,(t.y+(tabla(x,z)?.y??t.y))/2-.28,z,Math.atan2(x2-x,z2-z),{e:.9})}
  if(pr(.42)){const[x,z]=inv(u0,e0),q=tabla(x,z);if(q)pie(elige(['palmira','palmira','datilera','pipal']),x,q.y-.12,z,A(6),{e:+A(.75,1.1).toFixed(2)})}}
 // al pie del muro del ojo: juncos y hierba seca, como en el boceto
 for(let v=-24;v<=24;v+=1.5)for(const u of[-4.2,-2.4,-.4,2.2,5]){if(abs(v-F.eje(0))<8.5||!pr(u<-1?.62:.25))continue;const[x,z]=F.xz(u+A(-.6,.6),v+A(-.6,.6));if(F.agua(x,z)<2.6||casa(x,z)<.6)continue;const j=u<-1&&pr(.45);pie(j?'juncos':'rastrojo',x,F.alto(x,z)-.03,z,A(6),{e:+A(.6,.95).toFixed(2),co:[.95,1,.75]})}
 // la casa del que guardaba el arroz, y lo que dejó
 {const t=EN.get(3*40+2)||TABLAS[9],[x,z]=t.c,y=t.y-.06;t.k=0;pie('casaG',x,y,z,2.3,{e:.95,co:[1.04,.95,.82]});pie('tinajas',x+3.4,y+.1,z-2.2,1);pie('escombro',x-3.2,y,z+2.4,2)}
 {const[x,z]=inv(CO[1][4]??70,FI[1]);const q=tabla(x,z);pie('ruinaF',x,(q?.y??10)-.3,z,-.8,{e:.9,co:[.98,.90,.80]})}
 console.log('arrozal: tablas',TABLAS.length,'rastrojos',nr,'juncos',nj)};
/** la malla de los arrozales: rejilla de medio metro, luego adelgazada (haz.mjs) */
export const rejilla=(p=.5)=>{const x0=575,x1=775,z0=-30,z1=195,NX=round((x1-x0)/p)+1,NZ=round((z1-z0)/p)+1,id=new Int32Array(NX*NZ).fill(-1),P=[],R=[],A=[],Y=new Float32Array(NX*NZ).fill(-99);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=x0+i*p,z=z0+j*p,q=tabla(x,z);if(!q||(!q.t&&-q.d>2.9))continue;id[j*NX+i]=P.length/3;Y[j*NX+i]=q.y;P.push(x,q.y-(q.t?0:ss(1.5,2.9,-q.d)*.3),z);const D=q.t?q.d:0,ba=q.t?ss(.95,1.7,D):0;R.push(x,z,ba*(q.t?.k===2?.25:1));A.push(q.t?lp(1,lp(.74,1,ss(1.0,2.6,D)),ss(.2,.9,D)):.95)}
 const I=[];for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const a=id[j*NX+i],b=id[j*NX+i+1],c=id[j*NX+NX+i],d=id[j*NX+NX+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
 const N=new Float32Array(P.length);for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],u=[0,1,2].map(k=>P[b+k]-P[a+k]),v=[0,1,2].map(k=>P[c+k]-P[a+k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)N[q+k]+=n[k]}for(let i=0;i<N.length;i+=3){const l=H(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}
 return{P:new Float32Array(P),N,A:new Float32Array(A),R:new Float32Array(R),I:new Uint32Array(I)}};
