// EL CAMINO del primer gigante: por dónde se pisa, metro a metro. Todo en lo local del gigante (mira a −x, +z la playa) salvo lo que diga «mundo».
// Emite la obra con las mismas herramientas de cocer.mjs y, a la vez, los números de ruta.js: lo que se pisa y lo que se dibuja no pueden ir cada uno por su lado.
import * as Q from './sitio.js';
const {M,T,RY,ap,GIG,KA,MIR}=Q,{sin,cos,PI,hypot:H,atan2,round,max,min,abs}=Math,A=GIG[0].A,K=KA(0);
export const HP=.18,PT=.30; // alto de peldaño que se busca · separación de travesaños
const inv=(A,p)=>{const q=p.map((v,i)=>v-A.t[i]);return[0,1,2].map(i=>A.m[i]*q[0]+A.m[3+i]*q[1]+A.m[6+i]*q[2])};
export const L=p=>ap(A,p),kl=(x,y,z)=>inv(A,ap(K,[x,y,z])); // de la carga a lo local del gigante
export const zc=x=>6.2-.026*x*x; // el eje de la calle, en la carga
export const Y={pie:1.5,p:[6.9,12.3,17.7,23.1],rel:26.75,cin:30.4,t:[34.7625,39.125,43.4875,47.85]};
export const PA={c:[.8,5],r:[7,7.2]},PB={c:[-1.5,-5],r:[6.6,6.6]},TUN={x:1.3,w:.95,h:2.65};
export const TIENDA=[-1.9,9.7],ENC=[-7.4]; // la casa de la cintura; la de la calle (x en la carga)
const B1=[-4.4,-10.4,-4.95];
export const borde=p=>{const q=Q.enMir(p),l=H(q[0],q[2])/2.6;return inv(A,ap(MIR,[q[0]/l,0,q[2]/l]))};
export const SUB=kl(-8.5,0,-9.4),BRA=[-5,43.3,9.4];
const lc=x=>kl(x,0,zc(x));
// el terreno del juego en el acantilado: el pescante de la escala larga (mundo)
export const PES={x:144.3,z:254.5,y0:2.3,y1:28.4,x1:151.4};
/** puntos de paso, en orden. r: cuánto se puede andar a los lados. e: el tramo que llega aquí es una escala de mano. mundo:1 = ya en coordenadas del mundo */
const x1=-5.2,x2=-9.6;
export const PASO=[
 {n:'despiertas',p:[103.5,0,258.5],mundo:1,suelo:1},{n:'arena',p:[119,0,257.5],mundo:1,suelo:1},
 {n:'pie del andamio',p:[x1,Y.pie,8.3],suelo:1},
 {n:'descansillo 1',p:[x1,Y.p[0],7.35],e:'pie',r:3},{n:'1 pie rampa',p:[-2.0,Y.p[0],7.35],r:3},{n:'1 gira rampa',p:[-1.5,Y.p[0],9.2],r:2.4},
 {n:'rampa de la rodilla',p:[-11.1,Y.p[1],9.2],r:2.4},{n:'descansillo 2',p:[-11.1,Y.p[1],7.35],r:3},{n:'2 este',p:[x1-1.3,Y.p[1],7.3],r:3},{n:'2 rodea',p:[x1-1.2,Y.p[1],8.75],r:3},{n:'2 al pie',p:[x1,Y.p[1],8.55],r:3},
 {n:'descansillo 3',p:[x1,Y.p[2],7.35],e:'muslo',r:3},{n:'3 pie rampa',p:[-2.0,Y.p[2],7.35],r:3},{n:'3 gira rampa',p:[-1.5,Y.p[2],9.2],r:2.4},
 {n:'rampa del faldon',p:[-11.1,Y.p[3],9.2],r:2.4},{n:'lo alto del andamio',p:[-11.1,Y.p[3],7.35],r:3},{n:'cabo este',p:[-3.65,Y.p[3],7.4],r:3},{n:'arranque',p:[-3.65,Y.p[3],9.4],r:2},
 {n:'relleno',p:[-11.1,Y.rel,9.4],r:2},{n:'vuelta',p:[-11.1,Y.rel,7.7],r:2},{n:'llegas a la cintura',p:[-4.9,Y.cin,7.7],r:2},
 {n:'calle de la cintura',p:[-3.2,Y.cin,6.9],r:3},{n:'boca del pasadizo',p:[TUN.x,Y.cin,6.9],r:4},{n:'dentro del gigante',p:[TUN.x,Y.cin,0],r:3.4},{n:'sale al mar',p:[TUN.x,Y.cin,-7.2],r:4},
 {n:'terraza del mar',p:[-5.8,Y.cin,-7.6],r:5},{n:'torre, abajo',p:[-8.0,Y.cin,-7.5],r:2},
 {n:'torre 1',p:[-16.3,Y.t[0],-7.5],r:2},{n:'torre 1b',p:[-16.3,Y.t[0],-9.2],r:2},{n:'torre 2',p:[-7.9,Y.t[1],-9.2],r:2},{n:'torre 2b',p:[-7.9,Y.t[1],-7.5],r:2},
 {n:'torre 3, junto a la cara',p:[-16.3,Y.t[2],-7.5],r:2},{n:'torre 3b',p:[-16.3,Y.t[2],-9.2],r:2},
 {n:'entrada al balcón',p:[-20.2,Y.t[2],-9.2],r:2},{n:'el balcón de la cara',p:[-20.2,Y.t[2],.4],r:2.2},
 {n:'pie de la subida',p:[-22.2,Y.t[2],.4],r:2},{n:'balcón alto',p:[-22.2,Y.t[3],-9.2],r:2},{n:'torre 4',p:[-7.9,Y.t[3],-9.2],r:2},
 {n:'puerta de la calle',p:lc(9.4),r:3},{n:'calle, primero',p:lc(6),r:5},{n:'calle, los dedos',p:lc(-.5),r:5.5},{n:'calle, fondo',p:lc(-7),r:5},{n:'la escala larga',p:kl(-9.7,0,3.2),r:3.5},
 {n:'soportal',p:kl(-10.4,0,.9),r:2.5},{n:'fin del soportal',p:kl(-10.4,0,-4.8),r:2.4},{n:'arranque del mirador',p:SUB,r:2.2},
 {n:'mirador',p:inv(A,ap(MIR,[0,0,.6])),r:3},{n:'baja al brazo',p:borde(BRA.map(v=>v)&&L(BRA)),r:2.4},{n:'hombro',p:BRA,r:2.4}];
export const DESVIOS=[
 {n:'la casa de la mesa puesta',de:'calle de la cintura',L:[[TIENDA[0],Y.cin,6.9],[TIENDA[0],Y.cin,9.4],[TIENDA[0],Y.cin,12.1]],r:2.6},
 {n:'la proa del balcón de la cara',de:'el balcón de la cara',L:[[-20.2,Y.t[2],.4],[-20.2,Y.t[2],1.5],[-20.2,Y.t[2],2.4]],r:1.8},
 {n:'la casa de las redes',de:'calle, fondo',L:[kl(ENC[0],0,zc(ENC[0])),kl(ENC[0],0,zc(ENC[0])+3.1),kl(ENC[0],0,zc(ENC[0])+4.9)],r:2.6}];
const g0=atan2(-A.m[2],-A.m[8]); // cara a −z local
/** escalas de mano (Leandro 039: solo pie y muslo en la pierna; rodilla y faldón se sustituyen por rampas). */
export const ESC=[['pie',x1,Y.pie],['muslo',x1,Y.p[1]]].map(([id,x,y])=>({id,pie:L([x,y,7.9]),alto:5.4,paso:PT,ancho:.5,mira:g0,entra:L([x,y,8.35]),sale:L([x,y+5.4,7.3])}))
 .concat([{id:'larga',cuerda:1,cuelga:1,pie:[PES.x,PES.y0,PES.z],alto:26.1,paso:PT,ancho:.5,mira:PI/2,entra:[PES.x-.45,PES.y0,PES.z],sale:[PES.x+.6,PES.y1,PES.z]}]);
/** TRAMOS de escalera/rampa: [de, a, medio ancho, clase, barandas (−1 izquierda, 1 derecha)] */
export const TRAMOS=[
 [[-2.1,Y.p[0],9.2],[-10.5,Y.p[1],9.2],.72,'m',[-1,1]],[[-2.1,Y.p[2],9.2],[-10.5,Y.p[3],9.2],.72,'m',[-1,1]],
 [[B1[0],Y.p[3],9.4],[B1[1],Y.rel,9.4],.7,'m',[-1,1]],[[B1[1],Y.rel,7.7],[B1[2],Y.cin,7.7],.7,'m',[-1,1]],
 [[-8.6,Y.cin,-7.5],[-15.6,Y.t[0],-7.5],.7,'m',[-1,1]],[[-15.6,Y.t[0],-9.2],[-8.6,Y.t[1],-9.2],.7,'m',[-1,1]],[[-8.6,Y.t[1],-7.5],[-15.6,Y.t[2],-7.5],.7,'m',[-1,1]],
 [[-22.2,Y.t[2],-.4],[-22.2,Y.t[3],-8.5],.72,'m',[-1,1]],
 [borde(L(SUB)),SUB,.95,'m',[-1,1]],[BRA,borde(L(BRA)),.92,'m',[-1,1]]];
/** tablados: [x0,x1,z0,z1,y] */
const plArr=y=>[[-6.3,-.7,6.6,7.82,y],[-6.3,x1-.55,7.82,9.3,y],[x1+.55,-.7,7.82,10.0,y]];
export const TABLAS=[...plArr(Y.p[0]),
 [-12.0,-10.5,6.6,10.0,Y.p[1]],[-10.5,-3.8,6.6,8.05,Y.p[1]],[-6.9,-3.8,8.05,9.55,Y.p[1]],
 ...plArr(Y.p[2]),
 [-12.0,-10.5,6.6,10.0,Y.p[3]],[-10.5,-2.9,6.6,8.05,Y.p[3]],[-4.4,-2.9,8.05,10.15,Y.p[3]],
 [-12,-10.4,6.95,10.15,Y.rel],[-5.05,-3.6,6.95,8.45,Y.cin],
 [-8.6,-6.4,-8.3,-6.75,Y.cin],[-17.2,-15.6,-9.95,-6.75,Y.t[0]],[-8.6,-7.1,-9.95,-6.75,Y.t[1]],[-17.2,-15.6,-9.95,-6.75,Y.t[2]],[-8.6,-5.4,-9.95,-6.9,Y.t[3]],
 [-21.2,-17.2,-9.95,-8.55,Y.t[2]],[-21.2,-19.3,-8.55,-.4,Y.t[2]],[-23.1,-19.3,-.4,1.3,Y.t[2]],[-21.3,-19.3,1.3,3.1,Y.t[2]],
 [-23.1,-21.4,-10.0,-8.45,Y.t[3]],[-21.4,-8.6,-9.95,-8.45,Y.t[3]]];
/** barandas sueltas: líneas por el canto */
const ya=Y.p,baArr=y=>[[[-.75,y,6.65],[-.75,y,9.95],[-2.05,y,9.95]],[[-6.25,y,6.65],[-6.25,y,9.25],[x1-.6,y,9.25]]];
const rim=(P,a,b,n,k=.985)=>[...Array(n+1)].map((_,i)=>{const g=(a+(b-a)*i/n);return[P.c[0]+P.r[0]*k*cos(g),Y.cin,P.c[1]+P.r[1]*k*sin(g)]});
export const BARRAS=[...baArr(ya[0]),
 [[-10.55,ya[1],9.95],[-11.95,ya[1],9.95],[-11.95,ya[1],6.65]],[[-10.4,ya[1],8.0],[-6.9,ya[1],8.0],[-6.9,ya[1],9.5],[-3.85,ya[1],9.5],[-3.85,ya[1],6.65]],
 ...baArr(ya[2]),
 [[-10.55,ya[3],9.95],[-11.95,ya[3],9.95],[-11.95,ya[3],6.65]],[[-10.4,ya[3],8.0],[-4.45,ya[3],8.0]],[[-2.95,ya[3],6.65],[-2.95,ya[3],10.1],[-4.3,ya[3],10.1]],
 [[-10.4,Y.rel,10.1],[-11.85,Y.rel,10.1],[-11.85,Y.rel,7.0],[-10.4,Y.rel,7.0]],rim(PA,.05,.62,4),rim(PA,2.36,2.5,1),rim(PB,-.35,-1.5,6),rim(PB,-1.5,-2.62,6),
 [[-15.7,Y.t[0],-6.8],[-17.15,Y.t[0],-6.8],[-17.15,Y.t[0],-9.9],[-15.7,Y.t[0],-9.9]],
 [[-15.7,Y.t[2],-8.25],[-15.7,Y.t[2],-9.9],[-21.15,Y.t[2],-9.9],[-21.15,Y.t[2],-.45]],
 [[-15.7,Y.t[2],-6.8],[-17.15,Y.t[2],-6.8],[-17.15,Y.t[2],-8.5],[-19.35,Y.t[2],-8.5],[-19.35,Y.t[2],3.05],[-21.25,Y.t[2],3.05],[-21.25,Y.t[2],1.3],[-23.05,Y.t[2],1.3],[-23.05,Y.t[2],-.4]],
 [[-22.95,Y.t[3],-8.5],[-23.05,Y.t[3],-9.95],[-5.6,Y.t[3],-9.95]],[[-21.45,Y.t[3],-8.5],[-8.5,Y.t[3],-8.5]],
 [[-8.5,Y.t[1],-9.9],[-7.15,Y.t[1],-9.9],[-7.15,Y.t[1],-6.8],[-8.5,Y.t[1],-6.8]],[[-8.5,Y.t[3],-6.95],[-7.1,Y.t[3],-6.95]]];
const N=Q.N,X=Q.X;
/** la escalera del brazo: sigue el lomo de la piedra sin hundirse ni pasarse de cuesta, y la parte en peldaños iguales. Devuelve [{x,y,z,g,l}] y los puntos de paso */
export const brazo=(cuerpo,crudo)=>{const S0=[-.4-Q.LEAN[0]*11.2,7.6],HA=Q.MANO,E=[(S0[0]+HA[0]+2.7)/2+1.0,(S0[1]+HA[2])/2+2.2],V=[[BRA[0]-.35,BRA[2]-.1],E,[HA[0]+2.4,HA[2]],[HA[0]-3,HA[2]-.1],[HA[0]-10.6,HA[2]+.2]],
  P=[];for(let i=1;i<V.length;i++){const a=V[i-1],b=V[i],l=H(b[0]-a[0],b[1]-a[1]),n=round(l/.05);for(let j=i>1?1:0;j<=n;j++)P.push([a[0]+(b[0]-a[0])*j/n,0,a[1]+(b[1]-a[1])*j/n])}
  // que no haga esquinas: se alisa la línea
  for(let k=0;k<60;k++)for(let i=1;i<P.length-1;i++)for(const c of[0,2])P[i][c]=(P[i-1][c]+P[i+1][c])/2*.5+P[i][c]*.5;
  const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+H(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]));
  const cae=(x,z)=>{let y=46;for(let q=0;q<200;q++){const d=cuerpo([x,y,z]);if(d<.02)return y;y-=max(.03,d*.6);if(y<28)break}return -99};
  const su=P.map((p,i)=>{const w=L([p[0],0,p[2]]),a=P[max(0,i-3)],b=P[min(P.length-1,i+3)],l=H(b[0]-a[0],b[2]-a[2]),n=[-(b[2]-a[2])/l,(b[0]-a[0])/l];return max(...[-.72,-.36,0,.36,.72].map(o=>cae(p[0]+n[0]*o,p[2]+n[1]*o)-(o?.12:0)),crudo(w[0],w[2])-A.t[1])}),y=[...su];y[0]=BRA[1];
  for(let i=y.length-2;i>=0;i--)y[i]=max(y[i],y[i+1]);          // al bajar nunca se sube
  for(let i=1;i<y.length;i++)y[i]=max(y[i],y[i-1]-(s[i]-s[i-1])*.6); // ni más de 31 grados
  y[0]=BRA[1];for(let i=y.length-2;i>=0;i--)y[i]=min(max(y[i],y[i+1]),BRA[1]);
  const fin=y.length-1,alto=y[0]-y[fin],n=round(alto/HP),h=alto/n,cor=[0];for(let k=1,i=0;k<=n;k++){while(i<fin&&y[i]>y[0]-h*(k-.02))i++;cor.push(k===n?min(i,fin):i)}
  const R=[];for(let k=1;k<=n;k++){const a=cor[k-1],b=max(cor[k],a+1),m=(a+b)>>1,q=min(fin,b),dx=P[q][0]-P[a][0],dz=P[q][2]-P[a][2];R.push({x:(P[a][0]+P[q][0])/2,z:(P[a][2]+P[q][2])/2,y:y[0]-h*(k-1)-(k>1?0:0),g:atan2(dx,dz),l:H(dx,dz),su:su[m]})}
  return{R,h,L:H,fin:[P[fin][0],y[fin],P[fin][2]],pasos:[.25,.5,.75].map(t=>{const r=R[Math.floor(t*R.length)];return[r.x,r.y,r.z]})}};
/** dibuja el camino entero */
export const camina=(h)=>{const{caj,palo,soga,tela,pon,colada,casa,cama,telar,cuerpo,crudo,LEJ,TV,TE,CAL,ROCA,az}=h,MA=undefined,PI2=[1.2,1.14,1.04],PI1=[1.10,.98,.86];
 const cajaL=(x0,x1,y0,y1,z0,z1,t=1,co)=>caj(A,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],t,co);
 const baranda=(P,al=1)=>{let an=null;P.forEach((p,i)=>{if(i){const a=P[i-1],l=H(...p.map((v,j)=>v-a[j])),n=max(1,round(l/1.7));for(let k=i>1?1:0;k<=n;k++){const q=a.map((v,j)=>v+(p[j]-v)*k/n),b=L(q),t=L([q[0]+.05*sin(q[0]*7),q[1]+al+.1*sin(q[2]*5+q[0]*3),q[2]+.04*sin(q[2]*9)]);palo([b[0],b[1]-.35,b[2]],t,.05);if(an){for(const[f,c]of[[1,.12],[.55,.08]])soga([0,.5,1].map(u=>{const A_=an[0].map((v,j)=>v+(an[1][j]-v)*f),B_=b.map((v,j)=>v+(t[j]-v)*f);return A_.map((v,j)=>v+(B_[j]-v)*u-(j===1?c*sin(PI*u):0))}),.03)}an=[b,t]}}})};
 // tornapunta: del borde a la piedra, hacia dentro y abajo
 const puntal=(x,y,z,hx=1.3,r=.1,baj=3)=>{let q=null;const d=N([hx-x,-baj,-z]);for(let t=0;t<14;t+=.15){const p=[x+d[0]*t,y-.15+d[1]*t,z+d[2]*t];if(cuerpo(p)<-.25){q=p;break}}if(q)palo(L([x,y-.15,z]),L(q),r,1,MA,5);return!!q};
 // tablados
 for(const[x0,x1,z0,z1,y]of TABLAS){if(LEJ){cajaL(x0,x1,y-.12,y,z0,z1);continue}const lx=x1-x0>z1-z0||z1-z0<1.6,W=lx?x1-x0:z1-z0,n=max(1,round(W/.32));for(let i=0;i<n;i++){const a=(lx?x0:z0)+W*i/n+.012,b=(lx?x0:z0)+W*(i+1)/n-.012,o=.09*(az(i,x0,z0)-.5);lx?cajaL(a,b,y-.07,y,z0-.04+o,z1+.04+o):cajaL(x0-.04+o,x1+.04+o,y-.07,y,a,b)}
  for(const t of[.12,.88])lx?palo(L([x0,y-.15,z0+(z1-z0)*t]),L([x1,y-.15,z0+(z1-z0)*t]),.08):palo(L([x0+(x1-x0)*t,y-.15,z0]),L([x0+(x1-x0)*t,y-.15,z1]),.08)}
 // escaleras de madera
 for(const[a,b,w,,ba]of TRAMOS){const S=N([b[0]-a[0],0,b[2]-a[2]]),s=[-S[2],0,S[0]],D=H(b[0]-a[0],b[2]-a[2]),dy=b[1]-a[1],n=round(abs(dy)/HP),hp=dy/n,f=(t,o,u=0)=>[a[0]+S[0]*D*t+s[0]*o,a[1]+dy*t+u,a[2]+S[2]*D*t+s[2]*o];
  if(LEJ)caj(Q.M(A,Q.base(X(s,N([S[0]*D,dy,S[2]*D])).map(v=>-v),N([S[0]*D,dy,S[2]*D]),f(.5,0,-.1))),[0,0,0],[max(w,.95),.08,H(D,dy)/2]);
  else for(let i=1;i<=n;i++){const t=(i-.5)/n,y=dy>0?a[1]+hp*i:a[1]+hp*(i-1);if(dy<0&&i===1)continue;caj(M(A,T(a[0]+S[0]*D*t,y-.035,a[2]+S[2]*D*t),RY(atan2(S[0],S[2]))),[0,0,0],[w+.04*(az(i,D)-.5),.035,D/n/2+.02])}
  for(const o of[-1,1]){palo(L(f(-.01,o*(w-.06),-.16)),L(f(1.0,o*(w-.06),-.16)),.09);if(ba.includes(o))baranda([f(.02,o*w,0),f(.98,o*w,0)],1)}}
 // escalas de mano: largueros que asoman un metro arriba, travesaños cada 0,30
 for(const e of ESC){if(e.id==='larga')continue;const s=[cos(e.mira),0,-sin(e.mira)],p=(y,o)=>[e.pie[0]+s[0]*o,e.pie[1]+y,e.pie[2]+s[2]*o];for(const o of[-1,1])palo(p(-.25,o*e.ancho/2),p(e.alto+1.05,o*e.ancho/2),.045,1,MA,5);if(!LEJ)for(let i=1;i*e.paso<=e.alto+.001;i++)palo(p(i*e.paso,-e.ancho/2-.05),p(i*e.paso,e.ancho/2+.05),.024,1,MA,5);
  if(!LEJ)for(const y of[1.2,3.9])for(const o of[-1,1])soga([p(y,o*.31),[p(y,o*.31)[0]+sin(e.mira)*.05,p(y,0)[1]+.05,p(y,o*.31)[2]+cos(e.mira)*.05],p(y+.1,o*.2)],.03)}
 // el andamio aligerado con dos rampas abiertas (Leandro 039): postes exteriores finos y tornapuntas clavadas a la piedra de la pierna
 {const top=Y.p[3];
  for(const[x,z,y0,y1]of[[-11.95,9.95,Y.p[1]-1.8,Y.rel],[-.75,9.95,.4,Y.p[2]],[-3.95,6.70,.4,top]])palo(L([x,y0,z]),L([x,y1,z]),.10,1,MA,6);
  palo(L([-11.95,Y.p[1]-1.8,9.95]),L([-10.5,Y.p[1]-4.2,7.8]),.085);
  // ménsulas cortas en lo alto del andamio (sin palo suelto hasta la playa)
  palo(L([-2.95,top-.10,10.05]),L([-3.95,top-2.0,6.70]),.085);
  // apoyos interiores clavados a la piedra en cada nivel y bajo las rampas
  for(const y of[Y.p[0],Y.p[2]]){
   puntal(-.8,y,9.8,-5.5,.095,2.4);
   puntal(-5.8,y,6.65,-6.8,.095,2.2);
  }
  for(const y of[Y.p[1],Y.p[3]]){
   puntal(-11.8,y,9.8,-7.5,.095,2.6);
   puntal(-10.5,y,6.65,-7.2,.095,2.2);
   puntal(-4.2,y,6.65,-6.8,.095,2.2);
  }
  // pequeña señal de tela en el remate de las dos escalas que quedan (pie y muslo)
  for(const[x,y]of[[x1,Y.p[0]],[x1,Y.p[2]]])tela((u,v)=>L([x+.32+u*.26,y+.95-v*.85,7.86+.06*sin(v*6+u*3)]),4,6,TV[5],.28,y)}
 // puntales de los descansillos y de la torre
 for(const[x,z,y,b]of[[-16.9,-9.8,Y.t[0],14],[-16.9,-6.9,Y.t[0],14],[-7.4,-9.8,Y.t[1],5],[-16.9,-6.9,Y.t[2],7],[-12,-6.9,Y.t[2]-1.7,5],[-7.0,-9.6,Y.t[3],5],[-6.4,-7.2,Y.t[3],4],[-13,-9.2,Y.t[0]-1.3,14]])puntal(x,y,z,.5,.12,b);
 for(const[x,z]of[[-15.7,-6.75],[-15.7,-9.95],[-8.5,-6.7],[-8.5,-9.95],[-17.15,-9.95],[-17.15,-6.75]])palo(L([x,x<-8.6?Y.t[0]-.6:Y.cin-1.2,z]),L([x,(z<-9?Y.t[3]:x<-15?Y.t[2]:Y.t[3])+1.05,z]),.12,1,MA,6);
 for(const[a,b]of[[[-15.7,Y.t[0]+.2,-9.95],[-8.5,Y.t[1]-.3,-9.98]],[[-15.7,Y.t[2]-.3,-6.7],[-8.5,Y.t[1]+2.6,-6.68]]])palo(L(a),L(b),.07);
 // el balcón de la cara y su escalera exterior cuelgan de la corona (Ictino 039)
 for(const z of[-6,-1.2,2.4])for(const x of[-21.1,-19.4])soga([L([x,Y.t[2],z]),L([-18.6,55.4,z*.45])],.04);
 for(const[x,y,z,tx,tz]of[[-21.45,Y.t[3],-8.45,-18.6,-5.2],[-12.5,Y.t[3],-8.45,-12.5,-5.2],[-23.0,Y.t[2],1.25,-22.2,1.25]])soga([L([x,y,z]),L([tx,55.4,tz])],.04);
 for(const z of[-5,1])puntal(-19.4,Y.t[2],z,-9,.11,5);
 puntal(-15.0,Y.t[3],-8.5,-9,.11,5);puntal(-21.4,Y.t[3],-8.5,-11,.11,6);palo(L([-23.0,Y.t[2]-.15,-9.9]),L([-23.0,Y.t[3]+.95,-9.9]),.10,1,MA,6);palo(L([-23.0,Y.t[2]-.15,-9.9]),L([-21.15,Y.t[2]-.15,-9.9]),.10,1,MA,6);
 // parada frente a la cara: banco bajo mirando al rostro y tinajas arrimadas a la proa (dejan paso libre)
 {const B=M(A,T(-19.55,Y.t[2],2.45));for(const[x,z,s]of[[.02,.32,.34],[-.26,.42,.24],[.12,-.08,.22],[-.18,.12,.18]])pon('tinaja2',M(B,T(x,0,z),Q.S(s)),0,[1.3,.85,.6]);tela((u,v)=>ap(B,[-1.45+u*1.7,.02,.45-v*1.0]),6,4,TV[0],.1,4)}
 {const B=M(A,T(-19.55,Y.t[2],.45),RY(PI/2));caj(B,[0,.40,0],[.72,.045,.18]);for(const s of[-1,1])caj(B,[s*.52,.19,0],[.055,.19,.15])}
 // LA CINTURA: losas llanas, dos casas con calle en medio, y el pasadizo
 const losas=(P,s)=>{if(LEJ)return;for(let x=P.c[0]-P.r[0];x<P.c[0]+P.r[0];x+=1.02)for(let j=0;j<8;j++){const z=(3.6+j*1.0)*s+(((x*7|0)&1)*.4),q=H((x+.5-P.c[0])/P.r[0],(z-P.c[1])/P.r[1]);if(q>.93||abs(z)<5.2)continue;/* la cama de tierra que cierra las juntas */caj(A,[x+.5,Y.cin-.12,z],[.54,.08,.54],3,PI1);caj(M(A,T(x+.5,Y.cin-.06,z),RY(.04*(az(x,j)-.5))),[0,0,0],[.49,.06,.485],3,az(x,j,3)>.5?PI2:PI1)}};losas(PA,1);losas(PB,-1);
 if(!LEJ)for(let i=0;i<13;i++)caj(A,[TUN.x,Y.cin-.06,-6+i*1.0],[TUN.w+.12,.06,.485],3,i%2?PI1:PI2);
 pon('g1_tunel',M(A,T(TUN.x,Y.cin,0)),3,ROCA);const H1=M(A,T(TIENDA[0],Y.cin,TIENDA[1]));pon('g1_casah',H1,4,CAL[0]);casa('cubo',M(H1,T(.35,3.0,.15),RY(PI+.12),Q.S(.66)),7101,0,'k_');casa('fb',M(A,T(3.75,Y.cin-.1,9.95),RY(PI-.12),Q.S(.76)),7102,1);casa('cupula',M(A,T(5.9,Y.cin-.1,5.6),RY(-1.9),Q.S(.72)),7103,0);
 // la mesa puesta: cinco cuencos y nadie
 {caj(H1,[-1.27,.42,.1],[.3,.035,.8]);for(const[x,z]of[[-1.5,-.6],[-1.05,-.6],[-1.5,.8],[-1.05,.8]])palo(ap(H1,[x,0,z]),ap(H1,[x,.4,z]),.035);for(let i=0;i<5;i++)pon('tinaja2',M(H1,T(-1.4+.27*(i&1),.455,-.5+i*.3),Q.S(.11)),0,[1.2,.8,.55]);cama(M(H1,T(1.17,0,-.1),Q.S(.84,.95,.95)),TV[3]);pon('tinaja2',M(H1,T(1.35,0,.98),Q.S(.5)),0,[1.3,.85,.6])}
 // sombra de tela sobre la calle: el camino pasa por debajo y acaba en la boca del pasadizo
 tela((u,v)=>L([-1.2+3.4*u,Y.cin+3.15-.35*sin(PI*v)-.1*sin(u*9),5.3+v*3.1]),14,12,TV[0],.1,2);colada(L([-3.9,Y.cin+4.7,4.6]),L([-3.6,Y.cin+4.2,8.3]),71);
 for(const s of[-1,1])pon('tinaja2',M(A,T(TUN.x+s*2.0,Y.cin,6.3),Q.S(.8-.1*s)),0,[1.3,.85,.6]);
 {const B=M(A,T(TUN.x+1.75,Y.cin+.45,0));for(let i=0;i<7;i++){const x=.15*(i&1),z=-.75+i*.25,s=.2+.1*az(i,5);palo(ap(B,[x,-.1,z]),ap(B,[x-.02,s+.12,z]),.05,3,PI1,6);palo(ap(B,[x-.02,s+.1,z]),ap(B,[x-.05,s+.25,z]),.04,3,PI1,6)}}
 // LA TERRAZA DEL MAR: un telar con la tela a medias, un banco que mira al agua
 telar(M(A,T(3.6,Y.cin,-6.6),RY(-2.6)));{const B=M(A,T(-3.2,Y.cin,-10.1),RY(.1));caj(B,[0,.42,0],[.95,.05,.2]);for(const s of[-1,1])caj(B,[s*.7,.19,0],[.06,.19,.17])}pon('tinaja2',M(A,T(-1.7,Y.cin,-10.3),Q.S(.6)),0,[1.15,.95,.75]);colada(L([-1.2,Y.cin+4.4,-5.0]),L([-6.9,Y.cin+4.3,-6.75]),75);
 for(const B of BARRAS)baranda(B);
 // LA CALLE DEL HOMBRO: fachadas a los dos lados (en la carga)
 {const C=(t,x,lado,s,k,o0=0)=>{const g=Math.atan(-.052*x),o=lado*(1.7+o0+(t==='larga'?1.5:t==='boveda'?2.5:t==='fa'||t==='fb'?2.3:1.95)*s);casa(t,M(K,T(x-sin(g)*o,-.1,zc(x)+o*cos(g)),RY(-g+(lado>0?PI:0)),Q.S(s)),7200+k,2)};
  C('fb',6.9,-1,.94,1);C('fa',1.0,-1,.98,2);C('fa',-4.7,-1,.9,3);C('dos',8.6,1,.72,6,.3);
  const g=Math.atan(-.052*ENC[0]),H2=M(K,T(ENC[0],0,zc(ENC[0])+3.1),RY(PI));pon('g1_casah',H2,4,[.66,.79,.86]);{const H3=M(K,T(4.5,0,zc(4.5)+3.15),RY(PI+.12));pon('g1_casah',H3,4,CAL[0]);casa('cubo',M(H3,T(-.3,3.0,.1),RY(.1),Q.S(.62)),7105,0,'k_');telar(M(H3,T(-.98,0,.1),RY(PI/2),Q.S(.85)));pon('tinaja2',M(H3,T(1.3,0,-.7),Q.S(.7)),0,[1.3,.85,.6])}for(let i=0;i<5;i++)pon('tinaja2',M(H2,T(-1.36+.08*(i&1),0,-.75+i*.38),Q.S(.42-.05*(i%3))),0,[1.2,.8,.55]);
  {const f=(u,v)=>ap(K,[ENC[0]-1.5+3.0*u,2.35-.35*sin(PI*u)-1.5*v*(.6+.4*sin(u*7)),zc(ENC[0])+4.72+.05*v]);for(let i=0;i<=9;i++)soga([0,.33,.66,1].map(t=>f(i/9*.4,t)),.012)}
  // balcones que se pisan: el de esta casa y el de la cintura
  for(const[B,z]of[[H2,-1.55],[H1,1.55]]){const s=z<0?-1:1;for(let i=0;i<5;i++)caj(B,[0,-.035,z+s*(.16+i*.32)],[1.5,.035,.15]);for(const x of[-1.45,1.45]){palo(ap(B,[x*.9,-.12,z-s*.4]),ap(B,[x*.9,-.12,z+s*1.6]),.08);palo(ap(B,[x*.9,-1.9,z-s*.3]),ap(B,[x*.9,-.15,z+s*1.4]),.08)}const p=(x,y,o)=>ap(B,[x,y,z+s*o]);for(const[x,o]of[[-1.45,.1],[-1.45,1.55],[0,1.55],[1.45,1.55],[1.45,.1]])palo(p(x,-.2,o),p(x,1.0,o),.05);for(const y of[.55,.98])soga([[-1.45,.1],[-1.45,1.55],[1.45,1.55],[1.45,.1]].map(([x,o])=>p(x,y,o)),.032)}
  // pretil de sogas en el hueco de los dedos, telas cruzadas y vasijas
  const rk=(x,o=0)=>kl(x,0,zc(x)+4.05-o);baranda([rk(-4.9),rk(-3.4),rk(-1.8),rk(-.2),rk(1.4),rk(2.0)]);
  baranda([kl(-9.5,0,6.6),kl(-11.2,0,5.4),kl(-12.3,0,3.4),kl(-12.75,0,1.2)]);
  const q=(x,y,o)=>ap(K,[x,y,zc(x)+o]);
  for(const[x,k]of[[3.6,0],[-2.2,2]])tela((u,v)=>q(x+(u-.5)*2.8,3.5-.5*sin(PI*v)-.08*sin(u*11),-1.75+3.5*v),14,12,TV[k],.12,k+3);
  colada(q(6.9,5.0,-1.7),q(6.4,4.4,1.9),81);colada(q(-5.6,5.2,-1.7),q(-6.2,4.5,1.7),84);
  pon('horno',M(K,T(-1.9,-.05,zc(-1.9)-1.15),RY(.4),Q.S(.9)),4,[.72,.50,.34]);
  for(const[x,o,s]of[[2.5,-1.25,.9],[-1.0,-1.2,.62],[-6.35,-1.2,.8],[-6.8,-1.0,.5],[5.9,1.35,.8],[1.7,1.55,.7],[-4.6,1.6,.9]])pon('tinaja2',M(K,T(x,-.05,zc(x)+o),RY(x*3),Q.S(s)),0,[1.3,.85,.6]);
  // el soportal: techo, sombra y, colgada a la entrada, la escala larga
  pon('g1_pasaje',M(K,T(-10.4,0,-1.95)),4,CAL[2]);casa('cubo',M(K,T(-9.9,3.45,-2.4),RY(.3),Q.S(.8)),7301,0,'k_');
  // telas viejas que tapan el valle hasta que se llega al mirador
  const a=SUB,b=borde(L(SUB)),d=N([b[0]-a[0],0,b[2]-a[2]]),s=[-d[2],0,d[0]],sg=(s[0]*.57+s[2]*.82)>0?1:-1,pp=(t,o,y)=>[a[0]+(b[0]-a[0])*t+s[0]*o*sg,a[1]+(b[1]-a[1])*max(0,t)+y,a[2]+(b[2]-a[2])*t+s[2]*o*sg];
  for(const t of[-1.7,-1.1,-.5,.1,.98])palo(L(pp(t,1.12,-.3)),L(pp(t,1.12,2.9)),.06,1,MA,5);for(const[a_,b_]of[[-1.7,-1.1],[-1.1,-.5],[-.5,.1],[.1,.98]])soga([0,.25,.5,.75,1].map(u=>L(pp(a_+(b_-a_)*u,1.12,2.72-.42*sin(PI*u)))),.03);
  // telas viejas del mirador: pliegues hondos que caen desde los nudos, bajo deshilachado con tiras colgando y remiendos cosidos a dos caras bien visibles (sin tocar el camino ni destapar El Ojo antes de tiempo)
  const REM_={0:3,1:3,3:5,5:0};
  for(const[t0,t1,k]of[[-1.7,-1.09,0],[-1.1,-.49,5],[-.5,.11,3],[.1,.98,1]]){
   const pl=(u,v)=>{const nudo=min(1,min(u,1-u)*6),f1=sin(u*PI*9+k*1.3)*.155,f2=sin(u*PI*17+v*1.6+k*2.7)*.052;return[t0+(t1-t0)*u,1.12+(f1+f2)*v*(.18+.82*nudo)+.05*sin(v*PI)*v,(2.72-.42*sin(PI*u))*(1-v)-.14*v+(.055*sin(u*19+k*3))*v*v]};
   tela((u,v)=>L(pp(...pl(u,v))),16,13,TV[k],.28,k,9);
   if(!LEJ){
    // remiendo cosido de otro color a dos caras (±0.032 m) con malla fina en el centro visible de la cortina turquesa (u=0.52..0.82)
    const pk=k===1?5:(REM_[k]??0),u0=k===1?.52:.24+.12*(k%3),v0=k===1?.36:.30+.12*((k+1)%3),uw=k===1?.30:.28,vh=k===1?.28:.26;
    for(const df of[-.032,.032])tela((u,v)=>{const q=pl(u0+u*uw,v0+v*vh);return L(pp(q[0],q[1]+df,q[2]))},k===1?12:9,7,TV[pk],0,k+21,9);
    // flecos y tiras deshilachadas colgando del bajo
    for(let f=0;f<5;f++){const uf=.11+.195*f+.025*sin(k*3+f),wf=.032+.014*(f&1),lf=.24+.24*((f+k)%3)*.5;tela((u,v)=>{const q=pl(uf+(u-.5)*wf,.93+v*.07);return L(pp(q[0],q[1]+.024*sin(v*5+f),q[2]-v*lf))},2,3,TV[k],0,k*7+f,9)}
   }
  }
  if(!LEJ)for(let i=0;i<6;i++){const p=pp(-.04-i*.075,0,-.035);caj(M(A,T(...p),RY(atan2(d[0],d[2]))),[0,0,0],[.98,.035,.155])}
  for(const x of[-1,1])tela((u,v)=>ap(K,[-10.4+x*(1.0+.0*u)+.05*sin(v*5),2.45-v*2.2,-4.75-u*.5]),4,9,TV[3],.2,x+3)}
 // EL BRAZO
 const br=brazo(cuerpo,crudo);{let k=0;const mano=[];for(const r of br.R){const D=M(A,T(r.x,r.y,r.z),RY(r.g));if(!LEJ){const f=min(1.6,max(.35,r.y-r.su+.3));caj(D,[0,-f/2,0],[.8,f/2,r.l/2+.03],3,k%2?PI2:PI1)}for(const s of[-1,1])if(k%4===0)mano.push([s,ap(D,[s*.76,-.4,0]),ap(D,[s*.78,1.0,0])]);k++}for(const s of[-1,1]){let an=null;for(const[q,b,t]of mano)if(q===s){palo(b,t,.045);if(an)for(const f of[1,.55])soga((f<1?[0,1]:[0,.5,1]).map(u=>{const m=an[0].map((v,j)=>v+(an[1][j]-v)*f),w=b.map((v,j)=>v+(t[j]-v)*f);return m.map((v,j)=>v+(w[j]-v)*u-(j===1?.1*sin(PI*u):0))}),.028);an=[b,t]}}
  if(LEJ)for(let i=0;i<br.R.length;i+=8){const r=br.R[i],q=br.R[min(i+8,br.R.length-1)],a=[r.x,r.y-.2,r.z],b=[q.x,q.y-.2,q.z];palo(L(a),L(b),.5,3,PI2)}}
 // EL PESCANTE, en lo alto del acantilado (mundo)
 {const{x,z,y1,x1}=PES,W=(a,b,c,d,e,f)=>caj(T(0,0,0),[(a+b)/2,(c+d)/2,(e+f)/2],[(b-a)/2,(d-c)/2,(f-e)/2]),n=round((x1-x-.25)/.32);for(let i=0;i<n;i++){const a=x+.25+i*(x1-x-.25)/n;W(a+.01,a+(x1-x-.25)/n-.01,y1-.07,y1,z-.8,z+.8)}for(const s of[-1,1]){palo([x-.1,y1-.17,z+s*.62],[x1+.6,y1-.17,z+s*.62],.11,1,MA,6);let q=null;for(let t=0;t<12;t+=.1){const p=[x+1.2+t*.7,y1-.2-t*.72];if(crudo(p[0],z)>p[1]+.3){q=p;break}}if(q)palo([x+1.2,y1-.2,z+s*.62],[q[0],q[1],z+s*.62],.11,1,MA,6);for(const[a,b]of[[x+.35,y1],[x+2.6,y1],[x+4.8,y1],[x1-.2,y1]])palo([a,b-.2,z+s*.78],[a,b+1.0,z+s*.78],.05);for(const f of[1,.55])soga([x+.35,x+2.6,x+4.8,x1-.2].map(a=>[a,y1+f,z+s*.78]),.03);palo([x+.02,y1-.3,z+s*.3],[x+.02,y1+1.1,z+s*.3],.08,1,MA,6)}
  tela((u,v)=>[x+.35+.0*u,y1+1.9-v*1.0-.3*u,z-.8-u*1.5+.1*sin(v*4)],8,6,TV[5],.3,9);palo([x+.35,y1-.2,z-.78],[x+.35,y1+2.0,z-.78],.05)}
 return br};
const mu=o=>o.mundo?o.p:L(o.p);
/** todos los trozos por los que se anda, en el mundo: [a,b] */
export const TODO=[...PASO.slice(1).map((o,i)=>[mu(PASO[i]),mu(o)]),...DESVIOS.flatMap(d=>d.L.slice(1).map((p,i)=>[L(d.L[i]),L(p)]))];
