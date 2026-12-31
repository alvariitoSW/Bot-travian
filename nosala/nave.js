// La nave del capitán: 42 metros, cincuenta remos y cuatro hombres en cada uno. Se le da a barco({nave:nave(gente)}) y ocupa el sitio del barco de la tormenta: mismo mar, mismo cielo, misma lluvia.
// Medidas: NAVE.md. Ejes: z a proa, y=0 el suelo de los remeros, x positiva a babor (la izquierda, mirando a proa). En calma el agua está en y=−0,70.
//   N.tapa(si) baja o sube la tapa del farol · N.corre(f) echa agua por el pasillo, de proa a popa · N.cana(−1..1) lleva la vara · N.rema(fase) · N.inclina(cabeceo, balanceo)
import * as T from 'three';import {gente,remo} from './boga4.js';import {frente} from './cabeceo.js';
const{sin,cos,abs,PI,min,max,pow,round,exp}=Math,ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t;
export const LARGO=21,CAJA=4,Z0=-13.1,Z1=12.1,ancho=z=>3.2*max(0,1-pow(abs(z/21.3),z<0?4.6:3.2))**.8+.08,borda=z=>z<0?.95+1.5*ss(-12.9,-14.7,z)+.9*max(0,(-z-14.7)/6.3)**2:.95+2*(max(0,z-8)/13)**1.8,fondo=z=>z<0?-1.9+2.5*(-z/21)**6:-1.9+1.05*(z/21)**8;
/** suelo de los remeros (en rampa hacia el pasillo), popa, proa · el farol · los ojos · la vara del timón */
export const rampa=x=>min(.60,.60-.262*(abs(x)-.98)),POPA=2.05,PROA=1.25,FAROL=[2.10,3.0,-14.35],OJOS=[-.6,3.75,-16.6],VARA=[3.25,-15.94];
const GL=`float bor(float z){float p=max(0.,(-z-14.7)/6.3);return z<0.?.95+1.5*(1.-smoothstep(-14.7,-12.9,z))+.9*p*p:.95+2.*pow(max(0.,z-8.)/13.,1.8);}
float fon(float z){return z<0.?-1.9+2.5*pow(-z/21.,6.):-1.9+1.05*pow(z/21.,8.);}
float fuera(vec3 p){float a=anc(p.z);if(p.y>.35&&p.z>-13.1&&p.z<12.1)a=4.;return abs(p.x)-a;}
// lo que tapan los hombres de delante: se tira una línea al farol y se mira si cruza una cabeza o unos hombros de las dos filas que hay en medio
float tapaF(vec3 p){if(p.z<-12.6)return 1.;const vec3 L=vec3(2.10,3.,-14.35);float s=1.,k=floor(p.z+12.5-.34);for(int i=0;i<2;i++){float j=k-float(i);if(j<-.5)break;float z=-12.5+j-.12;vec3 q=mix(p,L,(p.z-z)/(p.z-L.z));float X=abs(q.x)-.98,c=clamp(floor(X/.64+.5),0.,3.),dx=abs(X-.64*c),to=1.94-.167*c;s*=1.-.86*max(smoothstep(.29,.17,dx)*smoothstep(to-.18,to-.32,q.y),smoothstep(.16,.08,length(vec2(dx,q.y-to+.12))));}return s;}
// a estribor la luz llega de lejos: se le sube, que se vean las caras. En el suelo de popa, al pie del farol, se le baja, que no mande él
float estribor(vec3 w){vec3 l=(mN*vec4(w,1.)).xyz;return(1.+.9*smoothstep(.2,-1.4,l.x))*mix(.34,1.,max(smoothstep(-14.7,-13.4,l.z),smoothstep(2.3,3.0,l.y)));}
vec3 luzN(vec3 w,vec3 N,float ao,float so){return ao*(mix(vec3(.040,.066,.090),vec3(.100,.165,.205),N.y*.5+.5)+vec3(.20,.31,.33)*max(dot(N,LH)*.85+.15,0.)*.80+fl*vec3(.62,.80,1.12)*(max(dot(N,flD),0.)*.95+.13))+lum(w,N,.30)*so*mix(.55,1.,ao)*estribor(w);}
`;
export function nave(G){const u={fase:{value:0},inc:{value:new T.Vector2()},aq:{value:new T.Vector4(99,3,0,0)},moja:{value:new T.Vector4(99,0,0,0)},par:{value:new T.Vector4(0,99,0,0)},sus:{value:new T.Vector2()}},Y=gente(G,u);Y.FS=FS;
 const N={u,flota:{L:15,A:2.8,y:.70},
  /** la luz de este farol cae antes que la de la tormenta y no llega a la proa */
  glsl:s=>s.replace('p*.6)*1.4;','p*.6)*.42;').replace(',p)*.9+fl',',p)*.9*min(1.,80./p)+fl')/* un relámpago no deja la tabla blanca */.replace('return c+fl*vec3(.30,.40,.56)','return c*.80+fl*vec3(.24,.32,.45)').replace('float anc(float z){return 2.42*pow(max(0.,1.-pow(abs(z/14.3),3.1)),.8)+.07;}','float anc(float z){return 3.2*pow(max(0.,1.-pow(abs(z/21.3),z<0.?4.6:3.2)),.8)+.08;}').replace('R=15.,c=max(0.,1.-q/(R*R));s+=fg[i].w*c*c*4.6/(.55+q)','R=12.5,c=max(0.,1.-q/(R*R));s+=fg[i].w*c*c*10.8/(2.4+q)').replace('return s*vec3(1.,.43,.115);','return s*vec3(1.,.555,.255);')+(s.includes('float bor(')?GL.slice(GL.indexOf('float fuera(')):GL),
  corta:`float fu_=fuera(lo);if(hu>.5&&fu_<-.03&&abs(lo.z)<21.&&lo.y<bor(lo.z)+1.5&&lo.y>fon(lo.z)-9.)discard;`,
  palo:[[0,-1.9,0,.20],[0,0,0,.20],[0,3,0,.185],[0,6,0,.155],[0,8.9,0,.125],[0,9.05,0,.17],[0,9.2,0,.11],[0,9.6,0,.03]],
  // obenques, estays, brazas y drizas: ninguno por la línea de los ojos a la proa
  cabos(VER){const L=[],rg=(s,z)=>[s*(z>Z0&&z<Z1?3.93:ancho(z)-.05),(z>Z0&&z<Z1?.97:borda(z))+.03,z];for(const s of[-1,1]){for(const d of[-3.4,-2.2,-1.0,1.2,2.6])L.push({a:rg(s,2+d),b:[s*.10,8.7,0],r:.017,h:0,s});L.push({a:rg(s,-11.8),b:VER(.96*s),r:.013,h:.5},{a:rg(s,-5.5),b:VER(.62*s),r:.011,h:.4},{a:rg(s,9.5),b:VER(.9*s),r:.012,h:.35})}L.push({a:[0,3.3,20.6],b:[0,8.8,.1],r:.021,h:.08},{a:[0,5.0,-20.7],b:[0,8.8,-.1],r:.021,h:.08},{a:[-.22,.75,2.2],b:VER(.30),r:.012,h:.1},{a:[.24,.75,2.1],b:VER(-.35),r:.012,h:.1});return L},
  monta(X){const{malla,pinta,pon,nave:NA,palo,fanales}=X,B=malla(),mM=pinta({aq:u.aq,moja:u.moja},VS,FS,{side:2});N.mat=mM;let sd=11;const az=()=>(sd=sd*16807%2147483647)/2147483647;
   // ======== casco ========
   {const Z=[];for(let i=0;i<=56;i++)Z.push(lp(-20.95,20.95,(ss(-.12,1.12,i/56)-.0263)/.9474));for(const z of[Z0-.001,Z0,Z1,Z1+.001,-14.2,12.6])Z.push(z);Z.sort((a,b)=>a-b);const en=z=>z>=Z0&&z<=Z1;
    for(const s of[-1,1]){const quad=(q)=>s>0?B.c(q[0],q[1],q[2],q[3]):B.c(q[3],q[2],q[1],q[0]);
     const F=Z.map(z=>{const b=ancho(z),g=en(z)?.35:borda(z),g0=borda(z),k=fondo(z);return Array.from({length:9},(_,i)=>{const q=i/8*PI/2,y=min(g,lp(g0,k,sin(q)**1.15)),sq=min(1,pow(max(0,(g0-y)/(g0-k)),1/1.15)),x=b*max(0,1-sq*sq)**.275;return B.v([s*x,y,z],n3([s*(1.1-sq*.7),-.12-sq*.9,(z/21)**5*1.6]),[z,-y+g0*.4],5,lp(1,.55,i/8))})});
     for(let i=0;i<F.length-1;i++)for(let k=0;k<8;k++)quad([F[i][k],F[i+1][k],F[i+1][k+1],F[i][k+1]]);
     // por dentro: amuradas de popa y de proa
     for(const[a,b,y0]of[[-20.6,Z0,POPA-.1],[Z1,19.6,PROA-.1]]){const L=Z.filter(z=>z>=a&&z<=b).map(z=>[B.v([s*(ancho(z)-.10),borda(z),z],[-s,0,0],[z,0],5,.95),B.v([s*(ancho(z)-.10),y0-(z>-14.2&&z<-13?1.6:z>12&&z<12.6?.9:0),z],[-s,0,0],[z,1.2],5,.4)]);for(let i=0;i<L.length-1;i++)quad([L[i][0],L[i][1],L[i+1][1],L[i+1][0]])}
     for(const[a,b]of[[-20.8,Z0-.4],[Z1+.6,20.8]]){const L=Z.filter(z=>z>=a&&z<=b);B.tubo(L.map(z=>[s*(ancho(z)-.05),borda(z)+.03,z,.095]),8,1,{ap:1.25});for(let z=Math.ceil(a+1.2);z<b-.8;z+=.95)B.caja([s*(ancho(z)-.15),borda(z)-.26,z],[.10,.62,.13],1,{a:.75})}
     B.tubo(Z.filter(z=>abs(z)<20.6).map(z=>[s*(ancho(z)+.02),min(.18,borda(z)-.5)+.5*(abs(z)/21)**6,z,.075]),6,1);B.tubo(Z.filter(z=>abs(z)<20).map(z=>[s*(ancho(z)*.985+.01),-.22+.4*(abs(z)/21)**6,z,.06]),6,1);
     // ---- caja de remos: cara de fuera, cara de dentro, suelo, tapas en diagonal, puntales y regala ----
     const n=26,C=Array.from({length:n+1},(_,i)=>{const z=lp(Z0,Z1,i/n),b=ancho(z),v=(x,y,nn,g,a)=>B.v([s*x,y,z],n3([nn[0]*s,nn[1],0]),g,5,a);return[v(4,.95,[1,0],[z,0],1),v(4,.45,[1,0],[z,.5],.8),v(4,.45,[0,-1],[z,.5],.5),v(b-.02,.33,[0,-1],[z,1.2],.4),v(3.90,.95,[-1,0],[z,0],.8),v(3.90,.42,[-1,0],[z,.5],.5),v(3.90,.42,[-.2,1],[z,.5],.5),v(min(3.15,b-.02),rampa(3.15),[-.2,1],[z,1.2],.55)]});
     for(let i=0;i<n;i++){const a=C[i],b=C[i+1];quad([a[0],b[0],b[1],a[1]]);quad([a[2],b[2],b[3],a[3]]);quad([b[4],a[4],a[5],b[5]]);quad([b[6],a[6],a[7],b[7]])}
     B.caja([s*3.90,.97,(Z0+Z1)/2],[.27,.075,Z1-Z0+.1],1);
     for(const[z,zc]of[[Z0,-13.7],[Z1,12.9]]){const b=ancho(zc),v=(x,y,zz)=>B.v([s*x,y,zz],n3([s*.6,0,z<0?-.8:.8]),[x,y],5,.35),q=[v(4,.98,z),v(4,.42,z),v(b,.33,zc),v(b,.98,zc)];B.c(...q);const t=[B.v([s*4,.985,z],[0,1,0],[0,0],1),B.v([s*b,.985,zc],[0,1,0],[1,0],1),B.v([s*3.1,.985,z],[0,1,0],[1,1],1)];B.c(t[0],t[1],t[2],t[2])}
     for(let i=0;i<=25;i++){const z=-13+i*1;if(z>Z1)break;B.caja([s*3.86,.68,z],[.09,.54,.09],1,{a:.7});B.caja([s*(ancho(z)+.32),.30,z],[.80,.09,.08],1,{r:[0,0,s*.30],a:.6})}
     // toletes, con su estrobo de cuero
     for(let i=0;i<25;i++){const z=-12.5+i-.45;B.tubo([[s*3.90,.98,z+.09,.026],[s*3.90,1.17,z+.09,.018]],5,1);B.torno([[.055,-.05],[.075,0],[.055,.05]],7,[s*3.84,.73,z],3,{q:new T.Quaternion().setFromEuler(new T.Euler(0,0,s*1.4))})}
     // ---- suelo en rampa, bancos y apoyapiés ----
     {const P=[.70,.98,1.75,2.5,3.2],L=Array.from({length:14},(_,i)=>{const z=lp(-14.2,12.6,i/13);return P.map(x=>B.v([s*min(x,ancho(z)-.05),rampa(min(x,ancho(z)-.05)),z],[s*.25,.97,0],[z,x],0,x>3?.35:.7))});for(let i=0;i<13;i++)for(let k=0;k<4;k++)quad([L[i][k+1],L[i][k],L[i+1][k],L[i+1][k+1]])}
     for(let i=0;i<25;i++){const z=-12.5+i,x1=min(3.18,ancho(z)-.06),xm=(.74+x1)/2,l=(x1-.74)/cos(.257);B.caja([s*xm,1.03-.262*(xm-.98),z+.14],[l,.065,.30],1,{r:[0,0,-s*.257]});B.caja([s*xm,rampa(xm)+.09,z-.62],[l,.10,.07],1,{r:[0,0,-s*.257],a:.5});for(const x of[.80,x1-.12])B.caja([s*x,(1.0-.262*(x-.98)+rampa(x))/2,z+.10],[.06,1.0-.262*(x-.98)-rampa(x),.20],1,{a:.55})}
     // pasillo: brazola
     B.caja([s*.66,.63,-.8],[.09,.20,26.8],1,{a:.9});
     }
    const lla=(x0,x1,y,z0,z1,ao=1,k=10)=>{const L=[];for(let i=0;i<=k;i++){const z=lp(z0,z1,i/k),q=[x0,0,x1].map(x=>{x=Math.sign(x)*min(abs(x),ancho(z)-.06);return B.v([x,y,z],[0,1,0],[z,x+9],0,ao)});L.push(q)}for(let i=0;i<k;i++)for(let j=0;j<2;j++)B.c(L[i][j],L[i+1][j],L[i+1][j+1],L[i][j+1])};
    lla(-.62,.62,.60,-14.2,12.6,1,20);lla(-9,9,POPA,-20.5,-14.2);lla(-9,9,PROA,12.6,19.6);
    for(const[z,y0,y1,d]of[[-14.2,-.1,POPA,1],[12.6,-.1,PROA,-1]]){const b=ancho(z)-.05,q=[[-b,y1],[b,y1],[b,y0],[-b,y0]].map(([x,y])=>B.v([x,y,z],[0,0,d],[x,y+4],5,y>y0?.8:.35));B.c(...q)}
    B.caja([0,POPA-.066,-14.17],[5.64,.12,.10],1);for(let i=0;i<4;i++)B.caja([0,POPA-.29*(i+1),-14.06+.27*i],[1.16,.06,.30],1);
    // codaste con sus cinco plumas; roda y espolón
    B.tubo([[0,-1.2,-19.6,.2],[0,.4,-20.6,.22],[0,2,-21,.21],[0,4.2,-21,.17],[0,5.7,-20.1,.13],[0,6.4,-18.6,.10]],9,1,{ap:.8});for(let k=0;k<5;k++){const q=k/4,L=[];for(let i=0;i<=9;i++){const t=i/9;L.push([(q-.5)*.12,4.6+q*1.6+sin(1.2-q*.9-t*1.3)*t*2.1,-20.8+q*1.6+cos(1.2-q*.9-t*1.3)*t*2.3,.095*(1-t*.75)+.012])}B.tubo(L,6,1,{ap:2})}
    B.tubo([[0,-1.5,19.4,.2],[0,-.6,20.6,.21],[0,1.4,21.0,.21],[0,3.2,21.3,.21],[0,4.7,21.35,.20],[0,5.9,20.9,.18],[0,6.6,20.1,.15],[0,6.6,19.3,.12],[0,6.15,18.9,.095],[0,5.75,19.15,.07],[0,5.8,19.5,.05]],10,1,{ap:.8});for(const s of[-1,1])B.tubo([[s*1.5,borda(17.6)+.05,17.6,.10],[s*1.0,borda(19.4)+.22,19.4,.11],[s*.42,borda(20.6)+.55,20.6,.11],[0,borda(20.9)+.95,21.2,.10]],8,1,{ap:1.2});for(const y of[-.55,-.72,-.89])B.tubo([[0,y,19.6,.15],[0,y,20.6,.12],[0,y+.02,21.5,.05]],7,2,{ap:1.7});
    // caja del palo y fogonadura
    B.caja([0,.72,2],[.86,.24,.86],1);B.torno([[.23,.0],[.25,.05],[.25,.13],[.22,.17]],12,[0,.82,2],3);
    // bitas y cabos adujados en la popa y la proa
    for(const s of[-1,1])for(const z of[-15.4,13.4])B.tubo([[s*(ancho(z)-.42),z<0?POPA:PROA,z,.07],[s*(ancho(z)-.42),(z<0?POPA:PROA)+.42,z,.06]],8,1);
    for(const[x,y,z,R,n]of[[2.3,POPA,-18.4,.24,5],[1.5,PROA,14.3,.30,5],[-1.2,PROA,14.9,.24,4]])for(let k=0;k<n;k++){const L=[];for(let i=0;i<=18;i++){const a=i/18*2*PI;L.push([x+cos(a)*(R-k*.014+.012*sin(a*3+k)),y+.035+k*.055,z+sin(a)*(R-k*.014),.030])}B.tubo(L,6,3,{cierra:false,a:.65+.08*k})}
    // el poste del farol y su pescante; ánforas trincadas al pie del palo
    B.tubo([[FAROL[0]+.02,POPA,-14.30,.045],[FAROL[0]+.02,3.42,-14.30,.036]],8,1);B.tubo([[FAROL[0]+.02,3.38,-14.30,.02],[FAROL[0],3.44,-14.36,.018],[FAROL[0],3.30,-14.35,.012]],6,2);
   }
   const casco=N.casco=pon(B.geo(),mM,0,NA);
   // ======== el agua que corre por el pasillo: una lámina con grueso que baja hasta el pie de la escalera y rompe ========
   {const P=[],I=[],nx=10,nz=110;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)P.push(lp(-.61,.61,i/nx),0,lp(-14.1,12.6,j/nz));for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
    N.agua=pon(g,pinta({aq:u.aq},`uniform vec4 aq;varying vec3 w,lo;void main(){vec2 p=position.xz;float n=textureLod(tL,p*vec2(.35,.12)+vec2(0.,t*.35),0.).r,m=textureLod(tL,p*vec2(1.3,.45)+vec2(.3,t*.8),0.).g,b=p.y-aq.x-(n-.5)*1.3-.35*abs(p.x);
 // de pared a pared: una película fina con un bordo delante, y lo que rompe al pie de la escalera
 float a=aq.z*(smoothstep(-.05,.3,b)*(.010+.020*n)+.075*(.35+m)*exp(-(b-.35)*(b-.35)*5.))+.30*aq.w*smoothstep(.8,0.,abs(p.y+13.7))*(.3+m);vec3 q=vec3(p.x,.612+a,p.y);lo=q;w=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`uniform vec4 aq;varying vec3 w,lo;void main(){vec4 a=texture2D(tL,lo.xz*vec2(.62,.21)+vec2(0.,t*.42)),b=texture2D(tL,lo.xz*vec2(1.9,.72)+a.zw*.12+vec2(.3,t*.95)),c=texture2D(tL,lo.xz*vec2(4.6,2.1)+b.zw*.10+vec2(0.,t*1.5));float X=abs(lo.x),d=lo.z-aq.x,q=d-((a.r-.5)*2.1+(b.g-.5)*.5+(c.r-.5)*.12+.30*X)*(1.-.85*aq.w);if(q<0.)discard;
 vec3 Vv=normalize(cameraPosition-w),N=normalize(vec3(a.z*.30+b.z*.34+c.z*.12,1.,a.w*.22+b.w*.30+c.w*.12));float F=.03+.97*pow(1.-max(dot(N,Vv),0.),5.),so=tapaF(lo),vi=exp(-q/(aq.y*.62));
 // la espuma es un encaje: hilos finos que se abren al alejarse del frente, y un poco contra la brazola
 float hi=smoothstep(.070,.01,abs(b.g*.55+c.r*.45-.48)),es=clamp(smoothstep(.36,.0,q)*(.30+.8*c.r)*(1.-.7*aq.w)+hi*exp(-q*.55)*.62+smoothstep(.44,.61,X+(c.r-.5)*.2)*exp(-q*.45)*(.10+.6*hi)+aq.w*smoothstep(-13.2,-14.0,lo.z)*(.12+.6*hi+.4*c.r),0.,1.);
  vec3 R=reflect(-Vv,N);R.y=abs(R.y);vec3 o=vec3(.005,.016,.020)+cielo(R)*F*1.05+brillo(w,N,Vv,96.)*1.1*mix(.35,1.,so);o=mix(o,vec3(.42,.48,.50)*(luzN(w,normalize(N+vec3(0.,.5,0.)),1.,so)*1.08+.015)*(.55+.65*c.r),es);gl_FragColor=vec4(aire(o,w),min(1.,aq.z+aq.w)*vi*smoothstep(0.,.07,q)*mix(.22+.42*F,.90,es));`,{side:2,transparent:true,depthWrite:false}),3,NA);N.agua.visible=false}
   // ======== el mando: dos timones y la vara que los une ========
   const V=malla();V.tubo([[-2.12,0,0,.027],[-1,0,0,.0235],[0,0,0,.0225],[1,0,0,.0235],[2.12,0,0,.027]],9,1);for(const x of[-2.05,2.05])for(const d of[-.035,.0,.035])V.torno([[.034,-.017],[.045,0],[.034,.017]],8,[x+d,0,0],3,{q:new T.Quaternion().setFromEuler(new T.Euler(0,0,PI/2))});for(const x of[-.36,.36])V.tubo(Array.from({length:131},(_,i)=>{const a=i/130*13*2*PI;return[x-.066+.132*i/130+.0012*sin(i*.7),cos(a)*.0252,sin(a)*.0252,.0042]}),5,3,{cierra:false});
   const vara=N.vara=pon(V.geo(),mM,0,NA),timones=[-1,1].map(s=>{const m=malla(),c=cos(.436),q=sin(.436);m.tubo([[0,.75*c,.75*q,.052],[0,0,0,.055],[0,-3.0*c,-3.0*q,.05],[0,-4.6*c,-4.6*q,.03]],8,1);m.caja([0,-3.6*c,-3.6*q-.06],[.055,2.2,.62],1,{r:[.436,0,0]});m.caja([0,-3.6*c-.02,-3.6*q-.40],[.045,2.0,.10],1,{r:[.436,0,0],a:.7});m.tubo([[0,.60,.24,.030],[0,.68,1.4,.032],[0,.68,2.66,.026]],7,1);m.torno([[.075,-.09],[.09,0],[.075,.09]],9,[0,.05,0],3);const o=pon(m.geo(),mM,0,NA);o.position.set(s*2.05,2.6,-18.6);return o});
   // ======== el farol: el de la tormenta, colgado de su pescante, y la tapa que baja ========
   const TA=malla();TA.torno([[.108,-.17],[.112,-.165],[.112,.15],[.09,.17],[.02,.175]],14,[0,0,0],2);TA.tubo([[0,.17,0,.006],[0,.46,0,.006]],4,3);const tapa=pon(TA.geo(),mM,0,NA);let tk=0,tq=0;
   N.tapa=si=>{tq=si?1:0};
   // ======== la gente y los remos ========
   Y.monta(X,NA);X.REM.agua=Y.agua;let cx=0,cor=null;N.gente=Y;
   N.cana=x=>{cx=max(-1.5,min(1.5,x))};N.rema=f=>{u.fase.value=((f%1)+1)%1};N.inclina=(a,b)=>u.inc.value.set(a,b);/* 0..1: los hombres han oído algo a estribor */N.susto=(x,y=0)=>{u.sus.value.set(x,y)};
   /** un golpe de mar que entra por la proa: f = fuerza, v = metros por segundo */
   N.corre=(f=1,v=11.5)=>{cor={z:12.4,f,v}};N.punto=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(NA.matrixWorld);
   /** el remo de la primera fila de esa banda (1 babor, −1 estribor) va a su propia fase, y el del pasillo vuelve la cabeza g radianes. Sin nada, todos a una */
   N.aparte=(s=0,f=0,g=0)=>u.par.value.set(s,s?-12.5:99,((f%1)+1)%1,g);
   N.mueve=(dt,M)=>{M.fijo=false;tk+=(tq-tk)*(1-Math.exp(-dt*16));if(abs(tq-tk)<.004)tk=tq;const F=fanales[0];F.g.position.set(...FAROL).applyMatrix4(NA.matrixWorld);F.g.quaternion.setFromRotationMatrix(NA.matrixWorld);F.g.scale.setScalar(1.12);F.v=lp(1,.03,tk);tapa.position.set(FAROL[0],FAROL[1]+lp(.36,.0,tk),FAROL[2]);
    const th=Math.asin(cx/2.66),re=2.66*(1-cos(th));N.x=cx;/* lo que retrocede la vara al empujarla: los ojos, con ella */N.re=re;vara.position.set(cx,VARA[0],VARA[1]-re);for(const o of timones)o.rotation.y=th;
    Y.actualiza?.(dt,M,X.marEn);
    // con cabeceo.js, el agua la manda la proa al clavarse
    const cp=M.peso?.corre;if(cp){const q=cp.t,z=frente(q),lle=ss(-13.0,-14.0,z);u.aq.value.set(max(z,-13.9),6.5,cp.f*(1-ss(4.8,7.6,q)),lle*(1-ss(4.5,5.6,q)));if(u.moja.value.y<.02)u.moja.value.x=z;u.moja.value.x=min(u.moja.value.x,z);u.moja.value.y=1;N.agua.visible=q<7.6;/* al pasar entre los bancos salpica a los de los lados */if(z>-12.5&&z<4&&dt>0&&(N.tS=(N.tS||0)-dt)<0){N.tS=.17;N.nS=(N.nS||0)+1;const s=N.nS&1?1:-1;M.peso.rocio?.salta(N.punto(s*.5,.70,z+.2),[s*1.0,1.2+.4*(N.nS%3)*.5,-2.4],.16*cp.f,.8)}if(lle>.2&&N.ro!==cp){N.ro=cp;M.peso.rocio?.salta(N.punto(0,1.0,-13.7),[0,2.6*cp.f,-1.0],.55*cp.f,1.6)}}else if(M.peso)N.agua.visible=false;u.moja.value.y*=exp(-dt*.06);{const e=M.peso?.em;u.moja.value.z=e&&e.t>.55?max(u.moja.value.z,ss(.55,1.0,e.t)):u.moja.value.z*exp(-dt*.08)}
    if(cor){cor.z-=cor.v*dt;cor.v=max(3.2,cor.v-dt*2.2);const lle=ss(-13.0,-14.0,cor.z);u.aq.value.set(max(cor.z,-13.9),6.5,cor.f*(1-ss(-15,-24,cor.z)),lle*(1-ss(-14.6,-17.5,cor.z)));N.agua.visible=true;if(lle>.2&&!cor.r){cor.r=1;const p=N.punto(0,1.0,-13.7);M.salta(p,new T.Vector3(0,3.6*cor.f,-1.2),.55*cor.f)}if(cor.z<-24){cor=null;N.agua.visible=false}}};
   return casco}};
 return N}
const n3=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const VS='attribute vec2 aG,aM;varying vec3 w,nn,lo;varying vec2 G,M_;void main(){lo=(modelMatrix*vec4(position,1.)).xyz;lo=(mN*vec4(lo,1.)).xyz;G=aG;M_=aM;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}';
// la madera: tablas con su tono, juntas de brea, clavos, vetas, desgaste donde se pisa, sal en los cantos y agua encima
export const FS=`uniform vec4 aq,moja;varying vec3 w,nn,lo;varying vec2 G,M_;float az1(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(!gl_FrontFacing)N=-N;float ti=floor(M_.x+.001),ao=M_.y,p=60.,mo=.5;vec3 c;
 if(ti<.5||ti>4.5){bool su=ti<.5;float an=su?.215:.235,x=G.y/an,i=floor(x),f=fract(x),L=su?3.1:4.3,z=G.x/L+az1(i)*7.,j=floor(z),fz=fract(z),se=az1(i*3.1+j*17.);
  vec4 a=texture2D(tL,vec2(G.y*2.5+i*.37,G.x*.105+se)),b=texture2D(tL,vec2(G.y*8.,G.x*.6)+se),v=texture2D(tL,G.xy*.10+.3);
  c=mix(vec3(.058,.038,.025),vec3(.168,.118,.076),a.r*.75+b.g*.35)*(.66+.70*se);c=mix(c,vec3(.115,.112,.100)*(.7+.6*b.r),smoothstep(.45,.75,v.g)*.45);
  float ju=smoothstep(.0,.036,min(f,1.-f))*smoothstep(.0,.0035,min(fz,1.-fz));c*=mix(.22,1.,ju);
  // clavos de cobre en cada cuaderna, con su cerco
  vec2 cl_=vec2((fract(G.x/.95)-.5)*.95,(abs(f-.5)-.30)*an);float cd=length(cl_);c=mix(c,vec3(.10,.115,.085),smoothstep(.013,.008,cd));c*=mix(.62,1.,smoothstep(.010,.030,cd));
  float mj;vec2 g=vec2((f-.5)*.20+b.z*.06,a.w*.06);if(su){float pis=smoothstep(.55,.10,abs(lo.x))*smoothstep(1.2,.3,abs(lo.y-.6));c*=1.+.45*pis*a.r;float ag=smoothstep(.40,.58,texture2D(tL,lo.xz*vec2(.23,.11)+.2).g+.12*(1.-ju));
   // por donde ha pasado el agua la tabla queda oscura y brilla: el pasillo, y los bancos de estribor cuando rompe allí
   float mo_=moja.y*smoothstep(moja.x-.25,moja.x+.55,lo.z-(v.g-.5)*1.6)*smoothstep(.80,.60,abs(lo.x))*step(lo.y,1.)+moja.z*smoothstep(-.3,-1.1,lo.x+(v.r-.5))*smoothstep(-13.,-9.5,lo.z)*smoothstep(7.,3.,lo.z);mo_=min(1.,mo_);ag=max(ag,mo_*.96);c*=1.-.26*mo_;
   // sombra al pie de las bitas y del poste del farol
   if(lo.y>1.9)ao*=mix(.30,1.,smoothstep(.045,.26,min(length(vec2(abs(lo.x)-2.27,lo.z+15.4)),length(lo.xz-vec2(2.12,-14.30)))));mj=ag;g=g*(1.-.75*ag)+texture2D(tL,lo.xz*.55+vec2(t*.10,t*.35)).zw*.035;
   for(int k=0;k<2;k++){float fk=float(k);vec2 q=lo.xz*(8.5+fk*3.7)+fk*5.3,ii=floor(q);float h=az1(ii.x+ii.y*57.+fk*9.),T_=t*(1.7+h)+h*9.,u=fract(T_);vec2 r=fract(q)-.5-.25*(vec2(az1(h+floor(T_)),az1(h*3.+floor(T_)))-.5);float l=length(r);g+=r/(l+.01)*sin((l-u*.42)*48.)*smoothstep(.07,.0,abs(l-u*.42))*(1.-u)*(1.-u)*.13;}
   N=normalize(N+vec3(g.x,0.,g.y));if(lo.y<1.2){float en=mod(lo.z+12.5+.35,1.)-.35;ao*=1.-.55*smoothstep(.34,.05,abs(en-.10))*step(.7,abs(lo.x));}}
  else{float ch=smoothstep(.50,.72,texture2D(tL,vec2(G.x*.9,G.y*.10-t*.05)).r);mj=.35+.6*ch;c*=1.-.25*ch;N=normalize(N+vec3(g.y,g.x,g.y)*.8);
   // por debajo de la línea de flotación, brea negra y verdín
   float br=smoothstep(-.25,-.55,lo.y+.2*(v.r-.5));c=mix(c,vec3(.020,.024,.022)*(.7+.7*a.r)+vec3(.012,.026,.014)*v.g,br*step(abs(lo.x),4.2));}
  p=mix(60.,240.,mj);mo=mix(.45,1.25,mj);c*=mix(1.,.78,mj);}
 else if(ti<1.5){vec4 a=texture2D(tL,vec2(G.y*1.9+lo.x*.3,G.x*.17)),b=texture2D(tL,vec2(G.y*6.3,G.x*.8+lo.z*.3)),v=texture2D(tL,lo.zx*.21);c=mix(vec3(.048,.033,.022),vec3(.175,.124,.080),a.r*.8+b.g*.3);c=mix(c,vec3(.15,.145,.128)*(.6+.7*b.r),smoothstep(.50,.80,v.r)*.4);c*=mix(.55,1.,smoothstep(.40,.50,b.r+.15));N=normalize(N+vec3(b.z,b.w,a.z)*.10);p=44.;mo=.42;}
 else if(ti<2.5){vec4 a=texture2D(tL,lo.zy*2.3+lo.x);c=mix(vec3(.30,.185,.070),vec3(.10,.15,.115),smoothstep(.50,.68,a.g))*(.55+.7*a.r);N=normalize(N+vec3(a.z,a.w,a.z)*.12);p=80.;mo=1.8;}
 else if(ti<3.5){float f_=G.x*80.+G.y*110.,h=sin(f_)*smoothstep(1.8,.5,fwidth(f_));c=vec3(.165,.132,.090)*(.80+.18*h)*(.55+.9*texture2D(tL,lo.xz*3.).r);p=20.;mo=.3;}
 else{c=vec3(.24,.13,.075)*(.7+.5*texture2D(tL,G*1.5).r);p=70.;mo=.8;}
 float so=tapaF(lo);c*=luzN(w,N,ao,so);float F=.03+.60*pow(1.-max(dot(N,Vv),0.),5.);vec3 R=reflect(-Vv,N);R.y=abs(R.y);c+=(cielo(R)*F*.85*mix(1.,.30,min(1.,fl*1.6))+brillo(w,N,Vv,p)*.42*mix(.4,1.,so)*mix(1.,.45,min(1.,fl)))*mo*mix(.35,1.,ao);gl_FragColor=vec4(aire(c,w),1.);`;
