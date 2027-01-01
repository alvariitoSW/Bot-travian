// La capa: tela de verdad, calculada en cada cuadro. Cuelga de los hombros, pesa, coge aire al correr y no atraviesa el cuerpo.
import {J,qrot} from './cuerpo.js';
// de hombro a hombro por detrás del cuello, sobre la malla en reposo
const ANC=[[-.1175,1.3708,.0278],[-.1432,1.4027,-.0057],[-.1307,1.4372,-.065],[-.0923,1.4575,-.0856],[-.0463,1.4683,-.0702],[.0007,1.478,-.0646],[.0503,1.4631,-.0689],[.1014,1.4547,-.0845],[.1527,1.4357,-.0612],[.15,1.4038,-.0139],[.1182,1.3685,.0094]];
// bultos del cuerpo: articulación, extremos en reposo y grosor de cada extremo
const BUL=[['spine05',[.018,.97,-.005],[.018,1.18,-.01],.175,.160],['spine03',[.018,1.18,-.01],[.018,1.42,-.03],.160,.140],
 // omóplatos y hombreras, de lado a lado; y la cadera con el faldar
 ['spine02',[-.150,1.385,-.075],[.180,1.385,-.075],.085,.085],['spine02',[-.165,1.300,-.070],[.200,1.300,-.070],.115,.112],['spine02',[-.150,1.215,-.050],[.185,1.215,-.050],.120,.115],['root',[-.060,.93,-.040],[.100,.93,-.040],.168,.168],
 ['upperleg01.L',[.095,.90,-.02],[.110,.70,-.02],.172,.182],['upperleg01.R',[-.060,.90,-.02],[-.075,.70,-.02],.172,.182],['upperleg01.L',[.125,.80,-.01],[.160,.50,.01],.140,.105],['upperleg01.R',[-.088,.80,-.01],[-.104,.50,.01],.140,.105],
 ['lowerleg01.L',[.166,.495,-.01],[.211,.09,-.04],.090,.070],['lowerleg01.R',[-.106,.495,-.01],[-.137,.09,-.04],.090,.070],['upperarm01.L',[.196,1.378,-.012],[.353,1.193,.016],.105,.075],['upperarm01.R',[-.168,1.378,-.012],[-.334,1.173,.014],.105,.075],['head',[.018,1.60,.0],[.018,1.68,.0],.135,.135]].map(b=>[J[b[0]],b[1],b[2],b[3],b[4]]);
// brazos, manos y espada: la capa les cae siempre por encima, nunca la atraviesan. La mano llega hasta la punta de los dedos y va holgada: abierta y balanceándose, los dedos se colaban en el doblez de la orilla
const BRA=[['root',[-.060,.93,-.040],[.100,.93,-.040],.168,.168],['upperleg01.L',[.095,.90,-.02],[.110,.70,-.02],.172,.182],['upperleg01.R',[-.060,.90,-.02],[-.075,.70,-.02],.172,.182],['upperarm01.L',[.196,1.378,-.012],[.353,1.193,.016],.104,.106],['upperarm01.R',[-.168,1.378,-.012],[-.334,1.173,.014],.104,.106],['lowerarm01.L',[.353,1.193,.016],[.478,1.064,.204],.085,.060],['lowerarm01.R',[-.334,1.173,.014],[-.478,1.064,.204],.066,.055],['wrist.L',[.478,1.064,.204],[.577,.989,.334],.090,.130],['wrist.R',[-.478,1.064,.204],[-.577,.989,.334],.120,.140],['wrist.R',[-.52,.975,.25],[-.172,1.379,.69],.050,.040]].map(b=>[J[b[0]],b[1],b[2],b[3],b[4]]);
const ESC={c:[.493,1.167,.159],n:[.678,.722,.136],r:.335},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const CENTRA=.08;export const W=19,H=16,SF=3,FW=(W-1)*SF+1,FH=H*2-1,LARGO=.92;
/** C = juntas en reposo; alt(x,z) = suelo */
export function capa(C,alt){const n=W*H,P=new Float32Array(n*3),Q=new Float32Array(n*3),N=new Float32Array(n*3),A=new Float32Array(W*3),A0=new Float32Array(W*3),R=[],lx=new Float32Array(H),ly=LARGO/(H-1);let sk=null,vivo=false,sinE=false,rE=ESC.r,fE=.06,t=0,tum=0,fuB=1;
 // hacia fuera del cuerpo
 const signo=-1;
 for(let j=0;j<H;j++){const u=j/(H-1);lx[j]=(.54+.16*u**.8)/(W-1)*(1.30-.12*u)}
 for(let i=0;i<W;i++){const u=i/(W-1)*(ANC.length-1),k=Math.min(ANC.length-2,Math.floor(u)),f=u-k,pl=.017*Math.sin(i/(W-1)*Math.PI*2*4.5+.4);R.push([0,1,2].map(c=>ANC[k][c]*(1-f)+ANC[k+1][c]*f+(c===2?-pl-.006:0)))}
 const v=[0,0,0],B=BUL.map(()=>new Float32Array(8)),BR=BRA.map(()=>new Float32Array(12)),FU=new Float32Array(3),V0=new Float32Array(3),V1=new Float32Array(3),DV=new Float32Array(3),E=new Float32Array(6),AA=new Float32Array(3),T1=new Float32Array(6),T2=new Float32Array(6);
 const lleva=(s,j,p,o,k)=>{qrot(v,0,s.G,j*4,p[0]-C[j*3],p[1]-C[j*3+1],p[2]-C[j*3+2]);o[k]=s.x+s.X[j*3]+v[0];o[k+1]=s.ys+s.X[j*3+1]+v[1];o[k+2]=s.z+s.X[j*3+2]+v[2]};
 const SK=new Float32Array(12),cuerpo=s=>{/* con el zurrón a la espalda (mochila.js), la tela queda debajo de él */sk=s.saco||null;if(sk){lleva(s,3,[.01,1.452,0],SK,0);qrot(SK,3,s.G,12,0,0,-1);qrot(SK,6,s.G,12,0,1,0);qrot(SK,9,s.G,12,1,0,0)}sinE=!!s.sinEscudo/* con las manos libres no hay escudo que la aparte */;BUL.forEach((b,i)=>{lleva(s,b[0],b[1],B[i],0);lleva(s,b[0],b[2],B[i],3);B[i][6]=b[3];B[i][7]=b[4]});BRA.forEach((b,i)=>{lleva(s,b[0],b[1],BR[i],0);lleva(s,b[0],b[2],BR[i],3);BR[i][6]=b[3];BR[i][7]=b[4]});
  // «fuera» es hacia la espalda, en llano
  qrot(FU,0,s.G,12,0,0,-1);{const l=Math.hypot(FU[0],FU[2])||1;FU[0]/=l;FU[1]=0;FU[2]/=l;/* muy doblado hacia delante, la espalda mira arriba y «detrás de los brazos» no quiere decir nada (hasta se daba la vuelta): los brazos cuelgan y la tela descansa en la espalda */fuB=cl((l-.30)/.25)}for(const b of BR){b[8]=b[0]*FU[0]+b[2]*FU[2];b[9]=b[3]*FU[0]+b[5]*FU[2];b[10]=b[0]*FU[2]-b[2]*FU[0];b[11]=b[3]*FU[2]-b[5]*FU[0]}
  const f=J['lowerarm01.L'];lleva(s,f,ESC.c,E,0);qrot(E,3,s.G,f*4,...ESC.n);/* otro escudo, puesto por quien lo lleva: centro, hacia fuera, radio y lo que se queda la tela por detrás (lid-fuera.js) */if(s.escudo){for(let c=0;c<6;c++)E[c]=s.escudo[c];rE=s.escudo[6];fE=s.escudo[7]}else{rE=ESC.r;fE=.06}
  // detrás de la espalda: dos planos, alto y bajo
  lleva(s,3,[.018,1.35,-.03],T1,0);qrot(T1,3,s.G,12,0,.05,-1);lleva(s,1,[.018,1.0,0],T2,0);qrot(T2,3,s.G,4,0,0,-1);tum=cl(((T1[4]+T2[4])/2-.66)/.14)*cl((.52-s.X[1])/.08);if(s.echado)tum=Math.max(tum,cl(((T1[4]+T2[4])/2-.30)/.30)*s.echado)/* echado = de bruces sobre un lomo (monta.js) *//* 0 de pie o agachado, 1 tumbado: la espalda mira al cielo y la cadera está baja (al doblarse a coger algo también mira al cielo, pero con la cadera alta) */};
 const anclas=(s,o)=>{for(let i=0;i<W;i++)lleva(s,3,R[i],o,i*3)};
 const cose=s=>{cuerpo(s);anclas(s,A);A0.set(A);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=(j*W+i)*3,u=j/(H-1);qrot(v,0,s.G,12,(i/(W-1)-.5)*.34*u,0,-.06*Math.min(1,u*6)-.12*u);P[k]=A[i*3]+v[0];P[k+1]=A[i*3+1]-u*LARGO*.97;P[k+2]=A[i*3+2]+v[2]}Q.set(P);vivo=true;for(let k=0;k<50;k++)paso(1/60,s,true)};
 const un=(a,b,l,k,fl=k)=>{const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],L=Math.sqrt(x*x+y*y+z*z)||1e-6,wa=a<W*3?0:1,wb=b<W*3?0:1,s=wa+wb;if(!s)return;const d=(L-l)/L*(L<l?fl:k)/s;if(wa){P[a]+=x*d;P[a+1]+=y*d;P[a+2]+=z*d}if(wb){P[b]-=x*d;P[b+1]-=y*d;P[b+2]-=z*d}};
 const choca=()=>{for(let k=W;k<n;k++){const a=k*3,j=(k/W|0)/(H-1),i=k%W,tc=Math.abs(i/(W-1)*2-1);let x=P[a],y=P[a+1],z=P[a+2];
   // planos de la espalda (los bordes se libran arriba, donde la capa pasa por encima del hombro)
   {const h=Math.min(1,j*1.5),m1=.02-.05*h-.22*cl((tc-.35)/.65)*Math.max(0,1-j*3.4),d=(x-T1[0])*T1[3]+(y-T1[1])*T1[4]+(z-T1[2])*T1[5];if(h<1&&d<m1){const q=(m1-d)*(1-h);x+=T1[3]*q;y+=T1[4]*q;z+=T1[5]*q}const m2=-.02-.12*j-.05*tc,e=(x-T2[0])*T2[3]+(y-T2[1])*T2[4]+(z-T2[2])*T2[5];if(e<m2){const q=(m2-e)*h*.7;x+=T2[3]*q;y+=T2[4]*q;z+=T2[5]*q}}
   if(tum>0){const hx=T1[0]-T2[0],hy=T1[1]-T2[1],hz=T1[2]-T2[2],hl=Math.hypot(hx,hy,hz)||1,ex=hx/hl,ey=hy/hl,ez=hz/hl;{/* va hacia los pies; de la cintura abajo solo se guía en llano, y cae por su peso sobre los muslos */const l=j*LARGO*.93,w=.06*tum,wy=w*cl(1.25-l/hl*1.25);x+=(A[i*3]-ex*l-x)*w;y+=(A[i*3+1]-ey*l-y)*wy;z+=(A[i*3+2]-ez*l-z)*w}const sx=ey*T1[5]-ez*T1[4],sy=ez*T1[3]-ex*T1[5],sz=ex*T1[4]-ey*T1[3],la=Math.abs((x-T1[0])*sx+(y-T1[1])*sy+(z-T1[2])*sz),al=(x-T2[0])*ex+(y-T2[1])*ey+(z-T2[2])*ez,u=cl(al/hl),nx=T2[3]+(T1[3]-T2[3])*u,ny=T2[4]+(T1[4]-T2[4])*u,nz=T2[5]+(T1[5]-T2[5])*u,m=(.145-.025*u+/* pasada la cadera, el plano se acaba: la tela cae */Math.min(0,al+.04)*1.1)*Math.sqrt(Math.max(0,1-(la/.34)**2)),d1=(x-T2[0]-ex*al)*nx+(y-T2[1]-ey*al)*ny+(z-T2[2]-ez*al)*nz;if(la<.34&&d1<m&&al<hl+.02&&m>-.02){const q=(m-d1)*tum;x+=nx*q;y+=ny*q;z+=nz*q;for(const c of[0,1,2])Q[a+c]+=(P[a+c]-Q[a+c])*.85*tum}}
   if(sk&&j<.66){const dx=x-SK[0],dy=y-SK[1],dz=z-SK[2],l=Math.abs(dx*SK[9]+dy*SK[10]+dz*SK[11])/sk.w,u=dx*SK[6]+dy*SK[7]+dz*SK[8];if(l<1.12&&u<.02&&u>-sk.H*.98){const e=dx*SK[3]+dy*SK[4]+dz*SK[5],m=.168+.05*l*l*l;if(e>m){const q=(m-e)*Math.min(1,(1.12-l)/.14);x+=SK[3]*q;y+=SK[4]*q;z+=SK[5]*q;Q[a]+=SK[3]*q*.8;Q[a+1]+=SK[4]*q*.8;Q[a+2]+=SK[5]*q*.8}}}
   if(!sinE){const dx=x-E[0],dy=y-E[1],dz=z-E[2],h=dx*E[3]+dy*E[4]+dz*E[5];if(h>-fE&&h<(fE>.07?.45:.26)&&dx*dx+dy*dy+dz*dz-h*h<rE*rE){const q=-fE-h;x+=E[3]*q;y+=E[4]*q;z+=E[5]*q}}
   for(let c=0;c<B.length;c++){const b=B[c],ax=b[3]-b[0],ay=b[4]-b[1],az=b[5]-b[2],px=x-b[0],py=y-b[1],pz=z-b[2],u=cl((px*ax+py*ay+pz*az)/(ax*ax+ay*ay+az*az)),r=(b[6]+(b[7]-b[6])*u)*(c>4&&c<12?1-.34*tum:1)+.010,dx=px-ax*u,dy=py-ay*u,dz=pz-az*u,l2=dx*dx+dy*dy+dz*dz;if(l2<r*r){const l=Math.sqrt(l2)||1e-6,q=(r-l)/l;x+=dx*q;y+=dy*q;z+=dz*q}}
   // brazos: en los tres últimos centímetros del borde el empuje entra poco a poco; de golpe, la orilla de la tela temblaba
   if(j>.12&&tum<1&&fuB>0){const pl=x*FU[2]-z*FU[0];let pf=x*FU[0]+z*FU[2],p0=pf;for(let c=0;c<BR.length;c++){const b=BR[c],ax=b[11]-b[10],ay=b[4]-b[1],u=cl(((pl-b[10])*ax+(y-b[1])*ay)/(ax*ax+ay*ay+1e-6)),r=b[6]+(b[7]-b[6])*u,dx=pl-b[10]-ax*u,dy=y-b[1]-ay*u,d2=dx*dx+dy*dy;if(d2>=r*r)continue;const h=b[8]+(b[9]-b[8])*u+Math.sqrt(r*r-d2);if(pf<h&&pf>h-.40)pf+=(h-pf)*Math.min(1,(r-Math.sqrt(d2))/.03)}if(pf>p0){const q=Math.min(pf-p0,.08)*(1-tum)*fuB;x+=FU[0]*q;z+=FU[2]*q;Q[a]+=FU[0]*q*.7;Q[a+2]+=FU[2]*q*.7}}
   P[a]=x;P[a+1]=y;P[a+2]=z}};
 function paso(dt,s,quieta){t+=dt;const g=-9.8*dt*dt,ra=1+.55*Math.sin(t*.9)+.35*Math.sin(t*2.3+1)+.2*Math.sin(t*5.1),vi=s.vie,wx=quieta?0:vi?vi[0]*(.7+.3*ra):.40*ra,wz=quieta?0:vi?vi[1]*(.7+.3*ra):.55*ra,am=quieta?.9:.992-.03*tum,niv=s.niv??-99;V0[0]=(A[27]-AA[0])/dt;V0[1]=(A[28]-AA[1])/dt;V0[2]=(A[29]-AA[2])/dt;AA[0]=A[27];AA[1]=A[28];AA[2]=A[29];
  // la tela no recibe el tirón entero al arrancar o al girar: parte del empuje se lo da el cuerpo
  if(!quieta)for(let i=0;i<3;i++){const s_=V1[i];V1[i]+=(V0[i]-V1[i])*Math.min(1,dt*25);DV[i]=cl((V1[i]-s_)*.55,-.3,.3)*(i===1?.3:1)*dt}else V1.set(V0);
  for(let k=W;k<n;k++){const a=k*3;let vx=(P[a]-Q[a])*am+DV[0],vy=(P[a+1]-Q[a+1])*am+DV[1],vz=(P[a+2]-Q[a+2])*am+DV[2];const moja=P[a+1]<niv;if(!quieta){const ex=vx-V0[0]*dt,ey=vy-V0[1]*dt,ez=vz-V0[2]*dt,e=Math.sqrt(ex*ex+ey*ey+ez*ez)/dt,k_=moja?.10:Math.min(.12,dt*(.8+1.6*Math.max(0,e-1.2)));if(moja){vx*=1-k_;vy*=1-k_;vz*=1-k_}else{vx-=ex*k_;vy-=ey*k_*.5;vz-=ez*k_}}const l=Math.sqrt(vx*vx+vy*vy+vz*vz),mx=8*dt;if(l>mx){const q=mx/l;vx*=q;vy*=q;vz*=q}
   // el aire empuja según le da de plano o de canto
   const rx=wx-vx/dt,ry=-vy/dt,rz=wz-vz/dt,nn=N[a]*rx+N[a+1]*ry+N[a+2]*rz,re=1+.35*Math.sin(k*.61+t*7.3)*Math.sin(k*.17+t*3.1),f=nn*Math.min(6,Math.abs(nn)+.5)*.50*dt*dt*re*(1-.75*tum)*(s.aire??1)+(s.ondea?s.ondea*dt*dt*(k/W/H)*(17*Math.sin(t*13-(k/W|0)*.62+(k%W)*.10)+8*Math.sin(t*7.7-(k/W|0)*.38-(k%W)*.21)):0),q=.10*(s.aire??1)*dt*dt*Math.sqrt(rx*rx+ry*ry+rz*rz);
   Q[a]=P[a];Q[a+1]=P[a+1];Q[a+2]=P[a+2];P[a]+=vx+N[a]*f+rx*q;P[a+1]+=vy+(moja?g*Math.max(-.12,1-(niv-P[a+1])*9):g)+N[a+1]*f+ry*q;P[a+2]+=vz+N[a+2]*f+rz*q}
  for(let i=0;i<W*3;i++){Q[i]=P[i];P[i]=A[i]}
  // doblado hacia delante (agachado), la espalda es un tejado y la tela se escurría entera a un lado: la lana agarra y se queda repartida a los dos
  {const e=(W-1)*3;qrot(v,0,s.G,12,0,1,0);const f=cl((.80-v[1])/.2)*CENTRA*Math.min(2,dt*95);if(f>0){let lx_=A[e]-A[0],lz_=A[e+2]-A[2];const l=Math.hypot(lx_,lz_)||1;lx_/=l;lz_/=l;const cx=(A[0]+A[e])/2,cz=(A[2]+A[e+2])/2;for(let j=2;j<H;j++)for(let i=0;i<W;i++){const a=(j*W+i)*3,d=((i/(W-1)-.5)*(l+.30*j/(H-1))-(P[a]-cx)*lx_-(P[a+2]-cz)*lz_)*f;P[a]+=lx_*d;P[a+2]+=lz_*d;Q[a]+=lx_*d*.8;Q[a+2]+=lz_*d*.8}}}
  for(let it=0;it<5;it++){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=(j*W+i)*3;if(i<W-1&&j)un(a,a+3,lx[j],1,.06);if(j<H-1)un(a,a+W*3,ly,1);if(i<W-1&&j<H-1){const D=Math.hypot(lx[j],ly);un(a,a+W*3+3,D,.35,.05);un(a+3,a+W*3,D,.35,.05)}if(j<H-2)un(a,a+W*6,ly*2,.18);if(i<W-2&&j)un(a,a+6,lx[j]*1.93,.07,.02)}
   if(it===2||it===4)choca()}
  // ningún hilo se estira más que su largo, y nada se mete en la arena
  for(let j=1;j<H;j++)for(let i=0;i<W;i++){const a=(j*W+i)*3,x=P[a]-A[i*3],y=P[a+1]-A[i*3+1],z=P[a+2]-A[i*3+2],l=Math.sqrt(x*x+y*y+z*z),m=ly*j*1.02;if(l>m){const q=m/l;P[a]=A[i*3]+x*q;P[a+1]=A[i*3+1]+y*q;P[a+2]=A[i*3+2]+z*q}if(j>H-6){const s_=alt(P[a],P[a+2])+.02;if(P[a+1]<s_){P[a+1]=s_;Q[a]+=(P[a]-Q[a])*.5;Q[a+2]+=(P[a+2]-Q[a+2])*.5}}}
  normales(P,W,H,N)}
 const normales=(p,w,h,o)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(j*w+Math.min(w-1,i+1))*3,b=(j*w+Math.max(0,i-1))*3,c=(Math.min(h-1,j+1)*w+i)*3,d=(Math.max(0,j-1)*w+i)*3,x1=p[a]-p[b],y1=p[a+1]-p[b+1],z1=p[a+2]-p[b+2],x2=p[c]-p[d],y2=p[c+1]-p[d+1],z2=p[c+2]-p[d+2];const x=y2*z1-z2*y1,y=z2*x1-x2*z1,z=x2*y1-y2*x1,l=Math.sqrt(x*x+y*y+z*z)||1,m=(j*w+i)*3;o[m]=x/l;o[m+1]=y/l;o[m+2]=z/l}};
 // de la tela de cálculo a la que se ve: suavizada, más fina y con los pliegues que hace la tela que sobra a lo ancho
 const S=new Float32Array(n*3),F=new Float32Array(FW*H*3),K=new Float32Array(n),Z=new Float32Array(FW*H),NF=new Float32Array(FW*FH*3);
 const PES=[0,1,2].map(k=>{const t=k/SF;return[(-t+2*t*t-t*t*t)/2,(2-5*t*t+3*t*t*t)/2,(t+4*t*t-3*t*t*t)/2,(-t*t+t*t*t)/2]});
 const ONDA=new Float32Array(FW*FH);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const u=i/(FW-1),v=j/(FH-1);ONDA[j*FW+i]=2*Math.PI*6.2*u+1.1*Math.sin(u*5.3+1.3)+.55*Math.sin(v*2.6+u*7.1)+.5*v}
 return{P,W,H,get vivo(){return vivo},olvida(){vivo=false},
  paso(dt,s){if(!vivo||Math.hypot(P[0]-s.x,P[2]-s.z)>1.5){cose(s);return}const m=Math.max(1,Math.min(4,Math.ceil(dt/.0105)));cuerpo(s);A0.set(A);anclas(s,T3);for(let q=1;q<=m;q++){const u=q/m;for(let i=0;i<W*3;i++)A[i]=A0[i]*(1-u)+T3[i]*u;paso(dt/m,s,false)}A.set(T3)},
  /** posiciones, normales y sombra de los pliegues, contadas desde (ox,oy,oz) */
  pinta(pos,nor,col,ox,oy,oz){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const a=(j*W+i)*3,l=i?a-3:a,r=i<W-1?a+3:a,u=j?a-W*3:a,d=j<H-1?a+W*3:a,o=[ox,oy,oz];for(let c=0;c<3;c++)S[a+c]=(j?P[a+c]*.6+(P[l+c]+P[r+c]+P[u+c]+P[d+c])*.1:P[a+c]*.6+(P[l+c]+P[r+c])*.2)-o[c]}
   for(let j=0;j<H;j++){
    // cuánta tela sobra en esta fila, por tramos
    for(let i=0;i<W;i++){const a=(j*W+Math.max(0,i-2))*3,b=(j*W+Math.min(W-1,i+2))*3;let l=0;for(let q=a;q<b;q+=3)l+=Math.hypot(P[q+3]-P[q],P[q+4]-P[q+1],P[q+5]-P[q+2]);K[i]=cl(1-l/((b-a)/3*lx[j]),0,.5)}
    for(let i=0;i<FW;i++){const b=Math.min(W-1,i/SF|0),t=i-b*SF,w=PES[t],r=j*W,a0=(r+Math.max(0,b-1))*3,a1=(r+b)*3,a2=(r+Math.min(W-1,b+1))*3,a3=(r+Math.min(W-1,b+2))*3,d=(j*FW+i)*3;for(let c=0;c<3;c++)F[d+c]=S[a0+c]*w[0]+S[a1+c]*w[1]+S[a2+c]*w[2]+S[a3+c]*w[3];Z[j*FW+i]=K[b]+(K[Math.min(W-1,b+1)]-K[b])*t/SF}}
   const w=FW*3;for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const d=(j*FW+i)*3,b=((j>>1)*FW+i)*3;if(j&1){const u=j>1?b-w:b,e=j<FH-2?b+2*w:b+w;for(let q=0;q<3;q++)pos[d+q]=(-F[u+q]+9*F[b+q]+9*F[b+w+q]-F[e+q])/16}else{pos[d]=F[b];pos[d+1]=F[b+1];pos[d+2]=F[b+2]}}
   normales(pos,FW,FH,NF);
   for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const m=j*FW+i,d=m*3,b=(j>>1)*FW+i,z=j&1?(Z[b]+Z[b+FW])/2:Z[b],v=j/(FH-1),bo=Math.min(1,Math.min(i,FW-1-i)/4+.25),on=Math.sin(ONDA[m]),am=.044*Math.sqrt(z)*(.30+.70*Math.min(1,v*2.6))*bo,h=am*(on+.95)*signo;pos[d]+=NF[d]*h;pos[d+1]+=NF[d+1]*h;pos[d+2]+=NF[d+2]*h;
    // los valles de los pliegues, más oscuros; las crestas, más claras
    col[d]=col[d+1]=col[d+2]=cl(1+on*Math.min(.42,am*22)-.05,.42,1.3)}
   normales(pos,FW,FH,nor)}};
}
const T3=new Float32Array(W*3);
