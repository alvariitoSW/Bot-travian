// Lo que suena de día y se hace con las manos: la tela, el agua, el pedernal, el pez. Calculado, sin grabaciones. Mismo trato que ruidos.js: ruidosDia(sr) → {nombre:{m:[muestras…],n:[dB, metros, cuánto pierde, fina, variación, importancia]}}
const {sin,cos,exp,PI,min,max,abs,random,round,sqrt}=Math,P2=2*PI,ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
const nuevo=(sr,s)=>new Float32Array(round(sr*s)),ru=()=>random()*2-1;
const reso=sr=>{let a=0,b=0;return(x,f,q)=>{const r=exp(-PI*q/sr),c=2*r*cos(P2*f/sr),y=(1-r)*sqrt(1-2*r*cos(2*P2*f/sr)+r*r)*x+c*a-r*r*b;b=a;a=y;return y}};
const norma=(B,k=.9)=>{let m=0;for(const v of B)m=max(m,abs(v));if(m>0)for(let i=0;i<B.length;i++)B[i]*=k/m;return B};
// una burbuja: un tono que sube y se apaga
const burbuja=(B,sr,t0,f,v,d=.06)=>{let p=0;for(let i=max(0,round(t0*sr));i<B.length;i++){const t=i/sr-t0;if(t>d*3)break;p+=f*(1+t*6)/sr;B[i]+=v*sin(P2*p)*exp(-t/d*2)*(1-exp(-t*900))}};
function*horno(sr){const R={},pon=(n,cfg,...m)=>R[n]={m,n:cfg};
 // la tela al sacudirla: el aire que la hincha y el chasquido del borde
 {const m=[];for(let k=0;k<2;k++){const B=nuevo(sr,.85),a=reso(sr),b=reso(sr),h=reso(sr),tc=.30+.05*k;for(let i=0;i<B.length;i++){const t=i/sr,v=ss(0,.22,t)*exp(-max(0,t-.24)*7),r=ru();B[i]=a(r,lp(210,620,ss(0,.30,t)),260)*v*1.5+b(r,1500+500*sin(t*31),1300)*v*.30*(.6+.4*sin(t*57+k))+(t>tc?h(ru(),2400,1700)*exp(-(t-tc)*46)*1.1+sin(P2*92*(t-tc))*exp(-(t-tc)*30)*.5:0)}m.push(norma(B))}pon('tela_sacude',[-6,2,1,0,.06,5],...m)}yield;
 {const B=nuevo(sr,.7),a=reso(sr),b=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr,r=ru();B[i]=a(r,320-120*t,300)*ss(0,.10,t)*exp(-t*6)*1.4+b(r,2600,2000)*(exp(-(((t-.12)/.07)**2))+.5*exp(-(((t-.34)/.10)**2)))*.25}pon('tela_posa',[-13,2,1,0,.06,3],norma(B))}yield;
 // atar: fibras que se aprietan, a tirones
 {const B=nuevo(sr,.62),a=reso(sr),b=reso(sr);let p=0;for(let i=0;i<B.length;i++){const t=i/sr,u=max(0,sin(t*18))*ss(.62,.45,t);if(random()<(30+210*u)/sr)p=.4+random()*.6;p*=.991;B[i]=a(ru()*p,640+300*u,110)+b(ru()*p,1900,500)*.4}pon('ata',[-15,1.5,1,0,.08,3],norma(B))}yield;
 // piedra contra piedra
 for(const[n,f0,db]of[['chispa',2950,-7],['lasca',2300,-9]]){const m=[];for(let k=0;k<3;k++){const B=nuevo(sr,.26),L=[f0*(1+.07*k),f0*1.63,f0*2.31],a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;let y=0;L.forEach((f,j)=>y+=sin(P2*f*t+j)*exp(-t*(70+45*j))*(.8-.2*j));B[i]=y+a(ru(),1500,1400)*exp(-t*85)*2.2+ru()*exp(-t*420)*.8+(n==='chispa'?a(ru(),4200,2500)*exp(-t*17)*.25*ss(.01,.03,t):0)}m.push(norma(B))}pon(n,[db,1.5,1,0,.05,5],...m)}yield;
 // no se juntan: dos golpes flojos de madera
 {const B=nuevo(sr,.3);for(const[t0,v]of[[0,1],[.12,.6]])for(let i=round(t0*sr);i<B.length;i++){const t=i/sr-t0;B[i]+=v*(sin(P2*330*t)*exp(-t*55)+sin(P2*790*t)*exp(-t*80)*.5)}pon('no',[-18,1.5,1,0,.04,2],norma(B))}yield;
 // beber: tres tragos y el agua en el barro
 {const B=nuevo(sr,1.5),a=reso(sr);for(let k=0;k<3;k++){const t0=.12+k*.42;for(let j=0;j<3;j++)burbuja(B,sr,t0+j*.035+random()*.01,190+60*j+20*k,.8-.2*j,.045);for(let i=round(t0*sr);i<B.length;i++){const t=i/sr-t0;if(t>.2)break;B[i]+=a(ru(),700,500)*exp(-t*28)*.35}}for(let k=0;k<16;k++)burbuja(B,sr,random()*1.35,900+random()*900,.10,.02);pon('bebe',[-11,1.5,1,0,.04,5],norma(B))}yield;
 // morder y mascar
 {const m=[];for(let k=0;k<2;k++){const B=nuevo(sr,.62),a=reso(sr),b=reso(sr);for(const[t0,v]of[[.02,1],[.24,.5],[.42,.38]]){let p=0;for(let i=round(t0*sr);i<B.length;i++){const t=i/sr-t0;if(t>.14)break;if(random()<420/sr)p=random();p*=.985;B[i]+=v*(a(ru()*p,900+300*k,500)+b(ru()*p,2600,900)*.6)*ss(0,.01,t)*ss(.14,.05,t)}}m.push(norma(B))}pon('muerde',[-15,1.5,1,0,.06,4],...m)}yield;
 // el arpón entra en el agua, y el pez colea
 {const m=[];for(let k=0;k<2;k++){const B=nuevo(sr,.9),a=reso(sr),b=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr,r=ru();B[i]=a(r,lp(1500,480,ss(0,.18,t)),700)*exp(-t*13)*ss(0,.008,t)*2+b(r,3300,2400)*ss(.03,.10,t)*exp(-t*7)*.45}for(let j=0;j<22;j++)burbuja(B,sr,.05+random()*.6,420+random()*1300,.16+.2*random(),.03);m.push(norma(B))}pon('chapuz',[-5,2,1,0,.05,6],...m)}yield;
 {const B=nuevo(sr,1.0),a=reso(sr);for(let k=0;k<9;k++){const t0=k*.095+random()*.02,v=1-k*.085;for(let i=round(t0*sr);i<B.length;i++){const t=i/sr-t0;if(t>.09)break;B[i]+=v*(a(ru(),620+90*(k&1),420)*exp(-t*50)*2+sin(P2*150*t)*exp(-t*60)*.4)}}pon('colea',[-12,1.5,1,0,.05,4],norma(B))}yield;
 // huyen: un remolino corto
 {const B=nuevo(sr,.4),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=a(ru(),900-900*t,400)*exp(-(((t-.07)/.05)**2))}for(let j=0;j<7;j++)burbuja(B,sr,.06+random()*.2,500+random()*700,.10,.025);pon('huyen',[-17,2,1,0,.1,2],norma(B))}yield;
 // soplar a la yesca, y el humo que prende
 {const B=nuevo(sr,1.0),a=reso(sr),b=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr,v=ss(0,.18,t)*ss(1,.5,t),r=ru();B[i]=(a(r,520,420)+b(r,1700,1100)*.5)*v}pon('sopla',[-15,1.5,1,0,.05,4],norma(B))}yield;
 {const B=nuevo(sr,1.2);let p=0;for(let i=0;i<B.length;i++){const t=i/sr;if(random()<(20+90*t)/sr)p=(.3+.7*random())*(random()<.5?-1:1);p*=.965;B[i]=p*ss(0,.1,t)*ss(1.2,.9,t)}pon('prende_y',[-14,1.5,1,0,.05,4],norma(B))}yield;
 // el palo que se posa y la llamarada (los mismos de la noche, que aquí aún no se ha cargado)
 {const f=420,d=30,B=nuevo(sr,.4),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=sin(P2*f*t*(1-t*.6))*exp(-t*d)+a(ru(),f*4.2,300)*exp(-t*d*2.2)*2.2+sin(P2*f*2.76*t)*exp(-t*d*1.8)*.4}pon('madera',[-14,1.5,1,0,.05,3],norma(B))}yield;
 {const B=nuevo(sr,.7),a=reso(sr);for(let i=0;i<B.length;i++){const t=i/sr;B[i]=a(random()*2-1,lp(300,900,ss(0,.3,t)),500)*ss(0,.12,t)*exp(-Math.max(0,t-.15)*7)}pon('llamarada',[-7,2,1,0,.06,5],norma(B))}yield;
 return R}
let hechos=null;
/** los hace antes de que hagan falta, uno cada vez que cede() devuelve el paso */
export const cueceDia=async cede=>{if(hechos)return;const g=horno(24000);let r;while(!(r=g.next()).done)await cede();hechos=r.value};
export const ruidosDia=(sr=24000)=>{if(hechos&&sr===24000)return hechos;const g=horno(sr);let r;do r=g.next();while(!r.done);return r.value};
