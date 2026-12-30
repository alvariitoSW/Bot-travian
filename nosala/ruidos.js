// Lo que suena en la noche del Ciego y no salió de ninguna grabación: se calcula al entrar. Todo propio. Funciones puras (Float32Array), para poder medirlas en Node.
//   ruidos(sr) → {nombre: {m: [muestras…], n: [dB, metros, cuánto pierde, fina, variación, importancia]}}
const {sin,cos,exp,PI,min,max,abs,random,round,floor,tanh,sqrt}=Math,P2=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const nuevo=(sr,s)=>new Float32Array(round(sr*s));
/** filtro de dos polos (resonante) que se puede mover en marcha */
const reso=sr=>{let a=0,b=0;return(x,f,q)=>{const r=exp(-PI*q/sr),c=2*r*cos(P2*f/sr);const y=(1-r)*sqrt(1-2*r*cos(2*P2*f/sr)+r*r)*x+c*a-r*r*b;b=a;a=y;return y}};
const paso=sr=>{let y=0;return(x,f)=>y+=(x-y)*(1-exp(-P2*f/sr))};
const norma=(B,k=.9)=>{let m=0;for(const v of B)m=max(m,abs(v));if(m>0)for(let i=0;i<B.length;i++)B[i]*=k/m;return B};
const curva=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,...A]=L[i],[b,...B]=L[i+1]||L[i];const u=ss(a,b,t);return A.map((v,k)=>lp(v,B[k],u))};
/** una garganta: pulsos graves y rotos por cuatro cavidades. F = [[seg, f1, f2, f3, volumen, aire], …]; T = [[seg, tono]] */
export const voz=(sr,F,T,{gr=.5,cab=.80,ronco=.35}={})=>{const D=F[F.length-1][0],B=nuevo(sr,D+.25),r=[0,1,2,3].map(()=>reso(sr)),lo=paso(sr),hi=paso(sr),br=paso(sr);let ph=0,n=0,ji=1,k0=1,ant=0;
 for(let i=0;i<B.length;i++){const t=i/sr,[f1,f2,f3,v,ai]=curva(F,min(t,D)),[f0]=curva(T,min(t,D));ph+=f0*ji/sr;if(ph>=1){ph-=1;n++;ji=1+(random()-.5)*.09;k0=(n&1?1-gr:1)*(1+(random()-.5)*.35)}
  // el pulso: se abre despacio y se cierra de golpe; uno de cada dos sale más flojo, y eso es el gruñido
  const o=ph<.62?ph/.62:0,g=o>0?o*o*(1-o)*6.75:0,ru=(random()*2-1),x_=k0*(g-.36)*2.2,x=(x_-.985*ant)*9+ru*ai*(.25+.75*g)+ronco*ru*g*.5+x_*.05;ant=x_;const c=cab;
  let y=r[0](x,f1*c,70+f1*.06)*1.0+r[1](x,f2*c,95)*.62+r[2](x,f3*c,150)*.30+r[3](x,3100*c,260)*.16;const vol=v*(t>D?exp(-(t-D)*26):1);y=tanh(y*4+x_*.16)*vol;const g_=lo(y+3.2*(y-br(y,420)),5200);B[i]=g_-hi(g_,95)}
 return norma(B)};
// las vocales de siempre (f1, f2, f3)
const A=[760,1280,2500],E=[480,1900,2550],I=[300,2250,2950],O=[480,880,2450],U=[330,760,2300],N_=[250,1100,2300],R_=[430,1250,1650];
const di=(L)=>{let t=0;const F=[];for(const[f,d,v=1,a=.05]of L){F.push([t,...f,v,a]);t+=d;F.push([t-.045,...f,v,a])}F.push([t,...L[L.length-1][0],0,.05]);F.unshift([0,...L[0][0],0,.05]);F[1][0]=.05;return F};
function*horno(sr){const R={},pon=(n,cfg,...m)=>R[n]={m,n:cfg};
 // ---- el soldado ----
 {const B=nuevo(sr,1.05);let ph=0;const br=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr,f=t<.44?lp(1250,1950,ss(.02,.34,t))+30*sin(t*38):lp(2050,1380,ss(.52,.98,t)),v=t<.44?ss(0,.05,t)*ss(.44,.36,t):.95*ss(.50,.56,t)*ss(1.02,.80,t);ph+=f/sr;B[i]=v*(sin(P2*ph)*.8+.10*sin(2*P2*ph)+br((random()*2-1),f,260)*1.6)}pon('silbo',[-11,3,.7,0,.03,8],norma(B))}yield;
 {const B=nuevo(sr,.5),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=sin(P2*(118*t-40*t*t))*exp(-t*13)*(1-exp(-t*900))*.8+sin(P2*236*t+.4*sin(P2*31*t))*exp(-t*20)*.35+a(random()*2-1,1500-1600*t,700)*exp(-t*17)*1.4+(random()*2-1)*exp(-t*180)*.5}pon('cuerda',[-2,2,1,0,.05,7],norma(B))}yield;
 {const B=nuevo(sr,.95),a=reso(sr),b=reso(sr);let p=0;for(let i=0;i<B.length;i++){const t=i/sr;if(random()<(26+90*t)/sr)p=.5+random()*.5;p*=.994;const x=(random()*2-1)*p;B[i]=(a(x,310+260*t,60)+b(x,900+500*t,110)*.5)*ss(0,.1,t)*ss(.95,.8,t)}pon('tensa',[-17,1.5,1,0,.06,3],norma(B))}yield;
 for(const[n,f,d]of[['clava',190,16],['madera',420,30]]){const B=nuevo(sr,.4),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=sin(P2*f*t*(1-t*.6))*exp(-t*d)+a((random()*2-1),f*4.2,300)*exp(-t*d*2.2)*2.2+sin(P2*f*2.76*t)*exp(-t*d*1.8)*.4}pon(n,n==='clava'?[0,3,1,0,.06,6]:[-14,1.5,1,0,.05,3],norma(B))}yield;
 {const m=[];for(let q=0;q<2;q++){const B=nuevo(sr,.8),L=Array.from({length:17},()=>[random()**1.4*.6,2300+random()*3600,.3+random()*.7]);for(let i=0;i<B.length;i++){const t=i/sr;let y=0;for(const[t0,f,v]of L)if(t>t0)y+=v*sin(P2*f*(t-t0))*exp(-(t-t0)*70);B[i]=y}m.push(norma(B))}pon('conchas',[-6,2,1,1,.06,5],...m)}yield;
 {const B=nuevo(sr,.55),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=a(random()*2-1,2100+500*sin(t*23),900)*(.35+.65*max(0,sin(t*44)))*ss(0,.03,t)*ss(.55,.4,t)}pon('rasca',[-25,1,1,0,.1,1],norma(B))}yield;
 {const B=nuevo(sr,.7),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=a(random()*2-1,lp(300,900,ss(0,.3,t)),500)*ss(0,.12,t)*exp(-max(0,t-.15)*7)}pon('llamarada',[-7,2,1,0,.06,5],norma(B))}yield;
 pon('nadie',[-3,3,.8,0,.01,9],voz(sr,di([[N_,.09,.5],[A,.24,1],[[420,1700,2600],.06,.35],[I,.05,.7],[E,.22,.8,.10]]),[[0,128],[.18,138],[.7,102]],{gr:.05,cab:1,ronco:.12}));yield;
 // ---- el gigante ----
 {const m=[];for(let q=0;q<3;q++){const B=nuevo(sr,.75),a=reso(sr),h=reso(sr),f=46+q*4;for(let i=0;i<B.length;i++){const t=i/sr;B[i]=sin(P2*(f*t+7*exp(-t*22)))*exp(-t*8.5)*(1-exp(-t*200))*.62+a(random()*2-1,560-300*t,500)*exp(-t*13)*3.4+h((random()*2-1),1900-900*t,1500)*exp(-t*9)*ss(0,.03,t)*(.4+.6*sin(t*70+q)**2)*1.5+sin(P2*(178*t-90*t*t))*exp(-t*26)*.55}m.push(norma(B))}pon('pisada',[3,5,.95,0,.06,6],...m)}yield;
 {const B=nuevo(sr,1.2),a=reso(sr),h=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=sin(P2*(38*t+10*exp(-t*18)))*exp(-t*5)*(1-exp(-t*300))*.62+a(random()*2-1,760-440*min(1,t*2),600)*exp(-t*8)*4+sin(P2*(150*t-60*t*t))*exp(-t*17)*.7+h(random()*2-1,2300-1100*min(1,t),1700)*exp(-t*6)*ss(.02,.12,t)*.8}pon('mazazo',[8,6,.8,0,.05,9],norma(B))}yield;
 {const B=nuevo(sr,.6),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr,v=exp(-(((t-.30)/.12)**2));B[i]=a(random()*2-1,180+520*v,220)*v}pon('zumba',[3,4,.9,1,.05,7],norma(B))}yield;
 pon('quien',[6,6,.55,1,.02,9],voz(sr,di([[[320,2000,2700],.05,.25,.5],[I,.11],[E,.20,1],[N_,.10,.6],[A,.17],[I,.12,.8],[A,.13],[I,.52,1,.09]]),[[0,60],[.35,72],[.75,62],[1.05,88],[1.4,80]]));yield;
 pon('carnero',[4,6,.55,1,.02,9],voz(sr,di([[[500,1300,2400],.05,.25,.5],[A,.22],[R_,.07,.6],[N_,.09,.6],[E,.30],[R_,.05,.4],[O,.55,.9,.10]]),[[0,62],[.45,82],[.8,70],[1.3,96]],{gr:.34}));yield;
 pon('tuno',[7,6,.55,1,.02,10],voz(sr,di([[U,.26],[N_,.08,.6],[O,.26],[E,.14],[R_,.06,.6],[E,.12],[[400,1500,2500],.09,.45,.4],[N_,.05,.5],[I,.18],[A,.20],[R_,.08,.7],[N_,.07,.6],[E,.24],[R_,.05,.4],[O,.50,1,.12]]),[[0,74],[.5,66],[1.3,84],[2.3,52]],{gr:.62}));yield;
 pon('nadie_e',[5,6,.55,1,.02,10],voz(sr,di([[N_,.16,.5],[A,.55,1,.09],[[420,1700,2600],.10,.35],[I,.09,.7],[E,.80,.8,.16]]),[[0,56],[.4,64],[1.6,44]],{gr:.45}));yield;
 {const m=[];for(let q=0;q<2;q++){const V=voz(sr,[[0,...O,0,.2],[.18,...A,.8,.5],[.7,820,1200,2500,1,.8],[1.5,700,1050,2400,1,.7],[2.1,...O,.5,.4],[2.4,...U,0,.2]],[[0,66],[.4,118+q*14],[1.3,104],[2.4,50]],{gr:.7,cab:.72,ronco:1.1});m.push(V)}pon('rugido',[11,8,.6,1,.05,10],...m)}yield;
 {const m=[];for(let q=0;q<3;q++)m.push(voz(sr,di([[A,.12,1,.6],[[640,1100,2400],.30,.8,.4],[U,.22,.4,.3]]),[[0,120+q*12],[.2,96],[.7,58]],{gr:.55,cab:.74,ronco:.9}));pon('dolor',[7,6,.7,1,.06,9],...m)}yield;
 {const m=[];for(let q=0;q<2;q++){const B=voz(sr,[[0,...O,0,1.2],[.5,520,1100,2400,.30,1.6],[.95,...O,0,1.2],[1.15,...U,0,1.2],[1.7,430,900,2300,.22,1.8],[2.3,...U,0,1]],[[0,48],[1,44],[2.3,41]],{gr:.6,cab:.72,ronco:1.6});m.push(B)}pon('aliento',[-3,3,1.1,1,.05,4],...m)}yield;
 // olfatear no: escuchar. Un chasquido de lengua, para oír lo que vuelve
 {const B=nuevo(sr,.5);for(const t0 of[0,.19])for(let i=floor(t0*sr);i<B.length;i++){const t=i/sr-t0;B[i]+=sin(P2*(1150*t-900*t*t))*exp(-t*95)+sin(P2*310*t)*exp(-t*60)*.7}pon('lengua',[2,5,.7,1,.04,7],norma(B))}yield;
 // ---- la noche: grillos. Callan cuando él está cerca ----
 {const D=6,B=nuevo(sr,D);for(let g=0;g<7;g++){const f=3900+random()*900,v=.25+random()*.75,T=round(D/(.42+random()*.35)),pe=D/T,ph=random()*pe,nn=3+floor(random()*2);for(let k=0;k<T;k++)for(let q=0;q<nn;q++){const t0=ph+k*pe+q*.032,i0=round(t0*sr);for(let i=0;i<.022*sr;i++){const t=i/sr;B[(i0+i)%B.length]+=v*sin(P2*f*t)*sin(PI*t/.022)**2}}}const o=norma(B,.5);pon('grillos',[-20,1,0,0,0,0],o);R.grillos.lazo=true}yield;
 return R}
let hechos=null;
/** los hace antes de que hagan falta, uno cada vez que cede() devuelve el paso */
export const cueceNoche=async cede=>{if(hechos)return;const g=horno(24000);let r;while(!(r=g.next()).done)await cede();hechos=r.value};
export const ruidos=(sr=24000)=>{if(hechos&&sr===24000)return hechos;const g=horno(sr);let r;do r=g.next();while(!r.done);return r.value};
