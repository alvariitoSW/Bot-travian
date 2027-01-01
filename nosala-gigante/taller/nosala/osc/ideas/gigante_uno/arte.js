// LO QUE SE VE DE CERCA en el primer gigante: carpintería, menaje, plantas y las seis escenas mudas. Lo llama cocer.mjs después de camina().
// La historia, sin una palabra: comían, tejían y cocían pan cuando el gigante se movió. Se fueron corriendo hacia abajo, por donde tú subes; no hacia arriba.
//   1 el andamio: una cesta a medio bajar y un hatillo olvidado · 2 la mesa puesta, el taburete por el suelo y la cuna · 3 el telar con la tela a medias
//   4 la calle: el pan quemado en el horno, la carreta volcada y las tinajas rodadas cuesta abajo · 5 el altar, con su ojo hacia el ocaso · 6 la mano: el caballito de barro y las sogas cortadas
// Todo lo que va dentro de adorno() ni se pisa ni estorba. Lo demás es bulto de verdad: si cambia, `cocer.mjs solo` y la prueba.
import * as Q from './sitio.js';import {L,kl,zc,Y,TIENDA,ENC,PA,PB,TUN,TABLAS,PES} from './camino.js';
const {M,T,S,RX,RY,RZ,ap,gi,N,GIG,KA,MIR,MANO}=Q,{sin,cos,PI,hypot:H,atan2,abs,max,min,floor}=Math,A=GIG[0].A,K=KA(0);
const inv=(A,p)=>{const q=p.map((v,i)=>v-A.t[i]);return[0,1,2].map(i=>A.m[i]*q[0]+A.m[3+i]*q[1]+A.m[6+i]*q[2])};
export const arte=h=>{const{caj,palo,soga,tela,pon,telar,torno,ojal,adorno,cuerpo,crudo,TV,TE,CAL,ROCA,az,CAN,EXTRA,SO}=h;
 const BARRO=[1.3,.85,.6],BA2=[1.15,.95,.75],PUERTA=[.86,1.24,1.22],LOSA=[1.2,1.14,1.04],LOSB=[1.10,.98,.86],LAPA=[.80,.70,.54],VERDE=[.20,.36,.30],PAN=[.62,.36,.12];
 const q=(x,y,o)=>ap(K,[x,y,zc(x)+o]),kg=x=>Math.atan(-.052*x),enK=(x,o,y=0,g=0)=>M(K,T(x,y,zc(x)+o),RY(-kg(x)+g));
 const tinaja=(B,s,co=BARRO)=>pon('tinaja2',M(B,S(s)),0,co);
 // cuenco abierto, hatillo atado, cesta de mimbre, taburete de tres patas
 const cuenco=(B,r=.11,co=BARRO)=>torno(B,[[0,r*.5],[r*.35,r*.86],[r*.75,r],[r*.72,r*.9],[r*.2,r*.55],[r*.16,.001]],9,0,co);
 const hatillo=(B,r,co)=>{torno(B,[[0,.001],[.02,r*.8],[r*.45,r*1.08],[r*.95,r*.85],[r*1.3,r*.28],[r*1.42,r*.16],[r*1.62,r*.36],[r*1.66,.001]],9,2,co,1.18);torno(B,[[r*1.34,r*.22],[r*1.42,r*.25],[r*1.5,r*.22]],6,1,CAN)};
 const OJO=[1.12,1.0,.88];const cesta=(B,r=.3,co=CAN)=>{torno(B,[[0,.001],[.0,r*.72],[r*.35,r*.92],[r*.8,r],[r*.95,r*1.09],[r*.92,r*.94],[r*.3,r*.8],[r*.28,.001]],10,1,co)};
 const taburete=B=>{torno(B,[[.36,.001],[.36,.17],[.42,.18],[.42,.001]],8,1);for(let i=0;i<3;i++){const a=i*2.094;palo(ap(B,[cos(a)*.11,.37,sin(a)*.11]),ap(B,[cos(a)*.17,0,sin(a)*.17]),.022)}};
 // portada tallada: jambas con anillos y zapata de dos volutas (India), dintel con dentículos (Grecia). z: la cara de fuera
 const portada=(B,w,al,z,s=1)=>{for(const x of[-1,1]){const X=x*(w+.07);caj(B,[X,al/2,z],[.075,al/2,.075],1);for(const[y,k]of[[.07,.115],[.62,.098],[.70,.112],[.78,.098],[al-.52,.10],[al-.44,.115]])caj(B,[X,y,z],[k,y<.1?.07:.035,k],1);caj(B,[X,al-.10,z],[.21,.055,.085],1);caj(B,[X,al-.21,z],[.145,.055,.08],1)}
  caj(B,[0,al+.06,z],[w+.42,.10,.11],1);caj(B,[0,al+.245,z+s*.03],[w+.50,.045,.15],1);for(let i=0;i<9;i++)caj(B,[-(w+.36)+i*(w+.36)/4,al+.18,z+s*.06],[.042,.035,.09],1);caj(B,[0,.012,z],[w+.1,.022,.19],3,LOSB)};
 // hoja de puerta de tablas, azul gastado
 const hoja=(B,w,al,co=PUERTA)=>{for(let i=0;i<4;i++)caj(B,[w*(.125+i*.25),al/2-.02*az(i,w*9),0],[w*.121,al/2-.02*az(i,w*9),.026],1,co);for(const y of[.32,al*.52,al-.3])caj(B,[w/2,y,.042],[w*.47,.05,.02],1,co);for(const y of[.32,al-.3])for(const x of[.12,.5,.88])caj(B,[w*x,y,.066],[.017,.017,.008],0,TE[3])};
 const viga=(B,xs,y,z0,z1,r=.07)=>{for(const x of xs)palo(ap(B,[x,y,z0]),ap(B,[x+.03,y+.03,z1]),r)};
 const planta=(B,al,s=.5)=>{tinaja(M(B,T(0,0,0)),s*.62,BA2);const p=ap(B,[0,s*.72,0]);EXTRA.A.push(['taray',p[0],p[1],p[2],al])};
 const pega=(p,d,n=60)=>{let y=[...p];for(let i=0;i<n;i++){const v=cuerpo(y);if(v<.015){const e=.05,g=N([0,1,2].map(k=>{const a=[...y],b=[...y];a[k]+=e;b[k]-=e;return cuerpo(a)-cuerpo(b)}));return{p:y,n:g}}y=y.map((c,k)=>c+d[k]*max(.02,v*.7))}return null};
 const alNor=(p,n,g=0)=>M(Q.base(n,abs(n[1])<.9?[0,1,.01]:[1,0,0],p),RY(g));

 // ── 1 · LA PIERNA Y EL ANDAMIO ──
 adorno(()=>{
  // lapas y mejillones en la piedra, a la altura que tapa la marea: racimos, no lluvia
  for(let r=0;r<13;r++){const a=PI*(.06+.9*r/12),cx=-7,cz=3.7,y0=1.55+1.25*az(r,1),o=pega([cx+cos(a)*6,y0,cz+sin(a)*6],[-cos(a),0,-sin(a)]);if(!o)continue;for(let i=0;i<11;i++){const s=.10+.55*Math.sqrt(az(r,i)),t=i*2.4,q_=pega([o.p[0]+o.n[0]*.8-sin(a)*cos(t)*s,o.p[1]+sin(t)*s*1.3,o.p[2]+o.n[2]*.8+cos(a)*cos(t)*s],o.n.map(v=>-v));if(!q_)continue;const e=.05+.055*az(i,r,4);i%3?torno(alNor(q_.p,q_.n,i),[[-.01,e],[e*.75,e*.42],[e*.55,.001]],6,4,LAPA):torno(M(alNor(q_.p,q_.n,i),RX(.5)),[[-.02,e*.3],[e*.9,e*.55],[e*2.0,.001]],5,1,[.496,.288,.096].map(v=>v))}}
  // algas que cuelgan de los palos y de la piedra
  for(const[x,z]of[[-10.75,9.35],[-3.95,9.35],[-7.4,9.35],[-10.75,6.55]])for(let i=0;i<3;i++){const g=i*2.1+x,w=.10+.05*az(i,x),l=.7+.7*az(i,z),y=2.75-.5*az(i,x,z);tela((u,v)=>L([x+cos(g)*.15+(u-.5)*w*sin(g)*(1-v*.6),y-v*l,z+sin(g)*.15-(u-.5)*w*cos(g)*(1-v*.6)]),3,6,VERDE,0,i,9)}
  // ataduras: cada cruce del andamio, con sus vueltas de soga
  const N_=[...Y.p];for(const y of N_)for(const[x,z]of[[-10.75,9.35],[-3.95,9.35],[-7.4,9.35],[-10.75,6.55],[-3.95,6.55]]){if(x===-3.95&&z===6.55&&y>23)continue;torno(M(A,T(x,y-.34,z),RZ(.16)),[[-.10,.15],[-.05,.185],[0,.175],[.05,.19],[.11,.15]],8,1,CAN);if(az(x,y,z)<.45)soga([L([x+.17,y-.35,z+.05]),L([x+.22,y-.75,z+.06]),L([x+.2,y-1.05-.4*az(y,x),z+.05])],.016)}
  // la cesta a medio bajar: pescante, roldana y su soga atada a la baranda de arriba
  {const x=-7.1,z=10.55,y1=Y.p[2];palo(L([x,y1+2.0,8.55]),L([x,y1+2.2,z+.25]),.075);palo(L([x,y1,9.12]),L([x,y1+2.12,9.12]),.08);palo(L([x,y1+1.1,9.15]),L([x,y1+2.05,9.95]),.05);torno(M(A,T(x-.04,y1+1.98,z),RZ(PI/2)),[[-.05,.13],[-.02,.10],[.02,.10],[.05,.13]],9,1);
   const yb=Y.p[0]+1.35;soga([L([x,y1+1.86,z+.09]),L([x+.05,(y1+yb)/2,z+.09]),L([x,yb+.95,z+.09])],.022);soga([L([x,y1+1.98,z-.12]),L([x+.3,y1+1.45,9.6]),L([x+.55,y1+.98,9.27])],.022);const B=M(A,T(x,yb,z+.09),RZ(.13),RY(.6));cesta(B,.36);for(let i=0;i<4;i++){const a=i*PI/2;soga([ap(B,[cos(a)*.36,.33,sin(a)*.36]),L([x,yb+.98,z+.09])],.014)}
   hatillo(M(B,T(.08,.16,.05)),.2,TV[5]);cuenco(M(B,T(-.18,.34,.12),RZ(.7)),.12);}
  // en los rellanos: lo que se cayó con las prisas
  hatillo(M(A,T(-6.7,Y.p[2],8.9),RZ(.12)),.22,TV[3]);{const B=M(A,T(-7.5,Y.p[2],8.95),RY(.5));for(const s of[0,1])caj(M(B,T(s*.24,.018,s*.13),RY(s*.9)),[0,0,0],[.045,.016,.12],1,TE[3])}
  tinaja(M(A,T(-7.7,Y.p[0]+.17,8.95),RY(.4),RZ(1.5)),.46);cesta(M(A,T(-4.6,Y.p[1]+.2,6.95),RX(1.35)),.26);{const B=M(A,T(-7.0,Y.p[1],9.0));for(let i=0;i<5;i++)torno(M(B,T(.1*i+.05*sin(i*4),.012,.12*cos(i*3)),RY(i)),[[0,.035],[.03,.03],[.045,.001]],5,0,TE[0])}
  // red puesta a secar en el primer tramo
  {const f=(u,v)=>L([-10.45+2.3*u,Y.p[1]-.35-.35*sin(PI*u)-2.3*v*(.75+.25*sin(u*6)),6.42-.12*sin(v*3)]);for(let i=0;i<=9;i++)soga([0,.25,.5,.75,1].map(t=>f(i/9,t)),.011);for(let i=1;i<=6;i++)soga([0,.2,.4,.6,.8,1].map(t=>f(t,i/6)),.011);for(let i=0;i<5;i++)torno(M(T(...f(.1+i*.2,1)),S(1)),[[-.05,.001],[0,.055],[.05,.001]],6,1)}
 });

 // ── 2 · LA CINTURA: la mesa puesta ──
 const H1=M(A,T(TIENDA[0],Y.cin,TIENDA[1]));
 adorno(()=>{
  portada(H1,.70,2.28,-1.60,-1);portada(H1,.70,2.28,1.60,1);
  // la puerta, arrancada y caída hacia fuera, apoyada en la pared
  hoja(M(H1,T(-1.95,.02,-1.98),RY(.06),RX(.24)),.98,2.05);
  viga(H1,[-1.55,-.75,.75,1.55],2.86,-2.05,-1.3);viga(H1,[-1.55,-.75,.75,1.55],2.86,1.3,2.0);
  // vigas del techo por dentro y manojos de hierbas secas
  for(let i=0;i<5;i++)palo(ap(H1,[-1.6,2.36,-1.0+i*.5]),ap(H1,[1.6,2.36,-1.0+i*.5]),.055);
  for(let i=0;i<5;i++)torno(M(H1,T(-1.38+.14*i,1.92+.05*(i&1),-.98),RX(.1)),[[0,.075],[.18,.055],[.34,.018],[.42,.02]],5,i&1?2:1,i&1?[.56,.448,.256]:CAN);
  // sobre la mesa: pan partido, jarra; en el suelo, el taburete y un cuenco roto
  torno(M(H1,T(-1.27,.455,-.12)),[[0,.13],[.045,.14],[.075,.09],[.08,.001]],9,0,TE[0]);tinaja(M(H1,T(-1.18,.455,.42)),.22,BA2);for(let i=0;i<5;i++)cuenco(M(H1,T(-1.4+.27*(i&1),.456,-.52+i*.29)),.10,i&1?BA2:BARRO);
  taburete(M(H1,T(-.80,.17,-.62),RY(.7),RZ(1.45)));taburete(M(H1,T(-.86,0,.45)));for(let i=0;i<4;i++)caj(M(H1,T(-.72+.12*i,.012,.98+.07*sin(i*5)),RY(i*2),RX(.2)),[0,0,0],[.05,.008,.035],0,BARRO);
  // la cuna, vacía, con la manta colgando por un lado
  {const B=M(H1,T(1.12,0,1.0),RY(.12),RZ(-.07));for(const z of[-.36,.36]){for(let i=0;i<5;i++)caj(M(B,T(0,.10,z),RZ((i-2)*.24)),[(i-2)*.10,-.05,0],[.062,.03,.03],1);caj(B,[0,.42,z],[.24,.14,.025],1)}for(const x of[-1,1]){caj(M(B,T(x*.23,.36,0),RZ(-x*.2)),[0,0,0],[.018,.13,.36],1)}caj(B,[0,.24,0],[.2,.02,.36],1);tela((u,v)=>ap(B,[-.20+u*.58,.33-.62*max(0,u-.62)+.02*sin(v*9),-.28+v*.56]),9,6,TV[2],.0,3,9);torno(M(B,T(0,.31,-.24),RX(PI/2)),[[-.05,.05],[0,.07],[.05,.05]],6,2,TV[5],1.7)}
  // alfombra gastada en el umbral y nicho con candil
  tela((u,v)=>ap(H1,[-.52+u*1.04,.02+.012*sin(u*7+v*4),-.95+v*1.9]),7,10,TV[3],.15,5,9);
 });
 // el hogar: tres piedras y la olla
 adorno(()=>{const B=M(H1,T(1.32,0,-1.02));for(let i=0;i<5;i++){const a=i*1.26;caj(M(B,T(cos(a)*.24,.06,sin(a)*.24),RY(a),RX(.15)),[0,0,0],[.085,.075,.10],3,LOSB)}torno(B,[[.0,.22],[.03,.14],[.035,.001]],8,0,TE[3]);tinaja(M(B,T(0,.12,0)),.34,TE[3])});
 // plaza: macetas, y un poyo encalado junto a la casa
 adorno(()=>{planta(M(H1,T(1.72,0,-2.0)),.85,.62);planta(M(A,T(TUN.x+2.75,Y.cin,6.55)),1.1,.7);
  hatillo(M(A,T(-4.35,Y.cin,8.35),RZ(-.1)),.27,TV[0]);cuenco(M(A,T(-3.85,Y.cin+.1,8.1),RZ(1.9)),.12);
  // la boca del pasadizo: soga con lapas y cintas, a la altura de la frente no, por encima
  const f=t=>[TUN.x-1.5+3*t,Y.cin+2.95-.38*sin(PI*t),6.28];soga([0,.17,.33,.5,.67,.83,1].map(t=>L(f(t))),.028);for(let i=1;i<9;i++){const p=f(i/9);torno(M(A,T(...p),T(0,-.16,0)),[[0,.05],[.05,.045],[.10,.001]],6,4,LAPA);if(i%2)tela((u,v)=>L([p[0]+.06+(u-.5)*.07,p[1]-.02-v*(.35+.2*az(i,3)),p[2]+.02]),2,4,TV[i%4===1?1:5],0,i,9)}});

 // ── 3 · LA TERRAZA DEL MAR ──
 adorno(()=>{const B=M(A,T(3.6,Y.cin,-6.6),RY(-2.6));taburete(M(B,T(.2,.16,1.05),RY(1.9),RZ(1.5)));cesta(M(B,T(-.75,0,.95)),.24);for(let i=0;i<4;i++)torno(M(B,T(-.8+.13*(i&1),.2+.05*(i>1),.92+.12*(i>>1)),RX(i)),[[-.06,.02],[0,.07],[.06,.02]],7,2,TV[[1,3,5,0][i]]);
  // un ovillo que rodó hacia la escalera, dejando el hilo
  const P=[[-.6,.02,1.1],[-1.1,.015,1.6],[-1.5,.015,1.7],[-1.9,.015,2.3],[-2.6,.015,2.4]].map(p=>ap(B,p));soga(P,.009,TV[3]);torno(M(T(...P.at(-1)),T(0,.05,0)),[[-.06,.001],[-.03,.055],[.03,.055],[.06,.001]],7,2,TV[3]);
  planta(M(A,T(-4.6,Y.cin,-10.0)),.9,.6);planta(M(A,T(-2.4,Y.cin,-10.7)),.7,.5)});

 // ── 4 · LA CALLE ──
 // el empedrado: lajas irregulares, gastadas y claras por el centro; a un lado, el canal con su bordillo. Esto sí se pisa
 for(let i=0,x=-8.9;x<9.6;i++){const l=.50+.26*az(i,1);let o=-1.28+.1*az(i,9);for(let j=0;o<1.45;j++){const w=.42+.42*az(i,j,2),f=abs(o+w/2)<.62;if(az(i,j,5)>(f?.0:.13))caj(M(enK(x+l/2,o+w/2,-.052+.012*az(i,j,3)-(f?.012:0)),RX(.016*(az(i,j,6)-.5)),RZ(.02*(az(i,j,7)-.5))),[0,0,0],[l/2-.018,.075,w/2-.018],3,f?LOSA:az(i,j,4)>.6?ROCA:LOSB);o+=w}x+=l}
 for(let i=0;i<24;i++){const x=-8.6+i*.76,s=.33+.04*az(i,3);for(const o of[-1.38,-1.70])if(az(i,o)>.08)caj(M(enK(x+.38,o,0),RY(.05*(az(i,o,1)-.5))),[0,-.02,0],[s+.02,.075,.055],3,az(i,o,2)>.5?LOSA:ROCA);caj(enK(x+.38,-1.54),[0,-.075,0],[.39,.07,.12],3,[.46,.5,.35])}
 // fachadas: portadas talladas en las casas donde se entra, umbral y puerta
 const H2=M(K,T(ENC[0],0,zc(ENC[0])+3.1),RY(PI)),H3=M(K,T(4.5,0,zc(4.5)+3.15),RY(PI+.12));
 adorno(()=>{for(const B of[H2,H3]){portada(B,.70,2.28,1.60,1);viga(B,[-1.6,-.8,.8,1.6],2.86,1.3,2.05);for(let i=0;i<5;i++)palo(ap(B,[-1.6,2.36,-1.0+i*.5]),ap(B,[1.6,2.36,-1.0+i*.5]),.055)}
  hoja(M(H2,T(.86,.01,1.72),RY(-.16)),.7,2.1);/* la hoja de H3 la mueve vida.js cerrándose en el viento */
  // tiro de barro de un hogar encendido en la azotea de la calle (de ahí sale humo en vida.js)
  torno(M(K,T(4.2,3.45,zc(4.2)-2.2)),[[0,.20],[.36,.15],[.46,.17],[.48,.13]],9,0,BARRO);
  // pared pintada alrededor de la ventana y un estante con cuencos dentro
  for(const[B,k]of[[H2,1],[H3,2]]){caj(B,[-1.05,1.35,-1.12],[.45,.025,.11],1);for(let i=0;i<4;i++)cuenco(M(B,T(-1.38+i*.21,1.376,-1.12)),.085,i%2?BA2:BARRO)}
  // casa de las redes: una red a medio coser, colgada del techo al suelo, con su roto; boyas y remo
  {const f=(u,v)=>ap(H2,[1.30-.55*sin(PI*min(1,v*1.05))*.5-.10*sin(u*6+v*2),2.30-2.15*v-.18*sin(PI*u)*(1-v),-1.05+1.95*u]),ro=(u,v)=>H((u-.55)/.16,(v-.52)/.13)<1;for(let i=0;i<=10;i++)for(let j=0;j<8;j++){const u=i/10;if(!ro(u,(j+.5)/8))soga([f(u,j/8),f(u,(j+1)/8)],.011)}for(let j=1;j<=8;j++)for(let i=0;i<10;i++)if(!ro((i+.5)/10,j/8))soga([f(i/10,j/8),f((i+1)/10,j/8)],.011);palo(ap(H2,[1.32,2.32,-1.15]),ap(H2,[1.32,2.32,1.0]),.035);for(let i=0;i<7;i++)torno(M(T(...f(i/6,1)),S(1)),[[-.05,.001],[0,.055],[.05,.001]],7,1);taburete(M(H2,T(.62,0,.55)));tela((u,v)=>ap(H2,[.50+.26*u+.03*sin(v*6),.43-.30*max(0,v-.4)*1.6,.42+.3*v]),5,5,TE[3],.05,3)}
  palo(ap(H2,[1.52,.0,-1.05]),ap(H2,[1.35,2.2,-1.1]),.03);caj(M(H2,T(1.36,2.0,-1.09),RZ(.08)),[0,-.12,0],[.09,.26,.018],1);cesta(M(H2,T(-1.3,0,.75)),.3);for(let i=0;i<5;i++)torno(M(H2,T(-1.35+.12*(i%3),.22+.05*(i>2),.7+.1*(i&1)),RX(i)),[[-.06,.001],[0,.065],[.06,.001]],6,1);
  // el horno: los panes, quemados
  {const B=M(K,T(-1.9,-.05,zc(-1.9)-1.15),RY(.4),S(.9));for(let i=0;i<3;i++)torno(M(B,T(-.18+i*.2,.36,.95+.1*(i&1)),RX(.05)),[[0,.10],[.05,.11],[.08,.06],[.085,.001]],8,0,[.496,.288,.096]);palo(ap(B,[.95,.05,.80]),ap(B,[.80,1.5,.30]),.022);caj(M(B,T(.96,.18,.84),RX(-1.2)),[0,0,0],[.12,.015,.17],1)}
  // toldo de verdad: listado, con sus palos; y macetas en los poyos
  planta(enK(2.9,1.72),1.05,.7);planta(enK(-3.6,-1.55-.35),.8,.55);planta(enK(6.4,1.62),.8,.5);
  // guirnalda de fachada a fachada
  {const f=t=>q(-6.0+.5*t,3.55-.55*sin(PI*t),-1.6+3.1*t);soga([0,.17,.33,.5,.67,.83,1].map(f),.02);for(let i=1;i<12;i++){const p=f(i/12);tela((u,v)=>[p[0]+(u-.5)*.20*(1-v*.85),p[1]-.02-v*.28,p[2]+(u-.5)*.16*(1-v*.85)],3,3,TV[[1,5,3,5][i%4]],0,i,9)}}
  // el grano derramado y los cascos junto a la tinaja caída
  for(let i=0;i<9;i++){const a=i*2.4,r=.18+.32*az(i,8);caj(M(enK(3.35+cos(a)*r,-.72+sin(a)*r*.7,.032),RY(i),RX(.3*(az(i,2)-.5))),[0,0,0],[.055,.009,.04],0,i%3?BARRO:BA2)}torno(enK(3.3,-.85,.022),[[0,.34],[.035,.22],[.055,.001]],11,0,TE[0]);
 });
 // la carreta volcada, contra la pared: bulto de verdad
 {const B=M(enK(.85,-1.30,.60),RY(PI+.10),RX(1.28));for(let i=0;i<4;i++)caj(B,[0,0,-.36+i*.24],[.58,.022,.112],1);adorno(()=>{for(const s of[-1,1]){caj(B,[0,.16,s*.48],[.58,.13,.02],1);palo(ap(B,[-.5,-.06,s*.38]),ap(B,[1.35,-.04,s*.34]),.036)}palo(ap(B,[-.1,-.13,-.68]),ap(B,[-.1,-.13,.68]),.035);
  for(const s of[-1,1]){const R=M(B,T(-.1,-.13,s*.62),RX(PI/2));torno(R,[[-.03,.30],[-.03,.37],[.03,.37],[.03,.30],[-.03,.30]],14,1);torno(R,[[-.06,.07],[.06,.07],[.06,.001]],7,1);for(let i=0;i<3;i++){const a=i*PI/3;palo(ap(R,[cos(a)*.32,0,sin(a)*.32]),ap(R,[-cos(a)*.32,0,-sin(a)*.32]),.022)}}
  tinaja(M(enK(3.55,-1.02,.18),RY(.3),RZ(1.5)),.56);tinaja(M(enK(4.5,-.98,.14),RY(-.6),RZ(1.62)),.42,BA2);tinaja(M(enK(7.55,.85,.12),RY(1.2),RZ(1.55)),.36)})}

 // ── 5 · EL ALTAR ── junto al hueco de los dedos, mirando al ocaso: el sol entra por el ojo
 {const c=ap(K,[-3.25,0,zc(-3.25)+3.15]),B=M(T(c[0],c[1]-.06,c[2]),RY(atan2(SO[0],SO[2])));caj(B,[0,.06,-.02],[.72,.10,.50],3,LOSB);caj(B,[0,.40,0],[.44,.26,.28],3,ROCA);
  adorno(()=>{caj(B,[0,.20,0],[.50,.05,.34],3,LOSB);caj(B,[0,.68,0],[.52,.05,.36],3,LOSA);ojal(M(B,T(0,.73,.14)),.46,.86,.075,.44,.33,.125,3,OJO);caj(B,[0,1.63,.14],[.52,.045,.11],3,LOSA);for(const s of[-1,1])torno(M(B,T(s*.50,1.63,.14),RX(PI/2)),[[-.10,.001],[-.10,.075],[.10,.075],[.10,.001]],10,3,OJO);
   for(const[x,z,r]of[[-.34,-.16,.075],[.0,-.2,.10],[.33,-.17,.075]])cuenco(M(B,T(x,.73,z)),r,x?BARRO:BA2);for(let i=0;i<7;i++)torno(M(B,T(-.36+i*.12,.163,-.42+.05*sin(i*3)),RY(i)),[[0,.04],[.035,.026],[.04,.001]],6,4,LAPA);
   const f=t=>ap(B,[-.46+.92*t,1.56-.16*sin(PI*t),.04]);soga([0,.25,.5,.75,1].map(f),.014);for(let i=1;i<8;i++){const p=f(i/8);torno(M(T(...p),RX(i)),[[-.03,.001],[0,.042],[.03,.001]],6,2,TV[i&1?5:3])}tela((u,v)=>ap(B,[-.17+u*.34,.735-.0*v-(v>.3?(v-.3)*.55:0),-.27-(v>.3?.10:v*.33)]),4,7,TV[1],.0,2,9)})}

 // ── EL MIRADOR ── la piedra del ojo, en el pretil: por ella se ve El Ojo
 {const o=[1.22,0,1.62],p=ap(MIR,o),B=M(T(p[0],p[1],p[2]),RY(atan2(4-p[0],216-p[2])));caj(B,[0,.42,0],[.44,.44,.20],3,ROCA);adorno(()=>{caj(B,[0,.88,0],[.52,.05,.26],3,LOSA);ojal(M(B,T(0,.93,0)),.50,1.02,.09,.55,.42,.155,3,OJO);caj(B,[0,1.99,0],[.57,.05,.14],3,LOSA);for(const s of[-1,1])torno(M(B,T(s*.55,1.99,0),RX(PI/2)),[[-.13,.001],[-.13,.085],[.13,.085],[.13,.001]],10,3,OJO);cuenco(M(B,T(-.33,.93,-.17)),.085);
   for(let i=0;i<3;i++)tela((u,v)=>ap(B,[-.5+i*.035+(u-.5)*.10*(1-.25*v)+.025*sin(v*7+i*2)*v,1.93-v*(.88+.22*i),-.17-.02*i+.035*sin(u*PI*3+v*5+i)*v]),4,10,TV[[1,5,0][i]],.18,i,9)})}
 adorno(()=>{const m=(x,y,z)=>ap(MIR,[x,y,z]);for(const[x,z,s]of[[-1.75,1.0,.62],[-1.95,.45,.42]])tinaja(M(MIR,T(x,.0,z)),s,s>.5?BARRO:BA2);planta(M(MIR,T(-1.35,0,1.72)),.75,.5)});

 // ── 6 · LA MANO ── el caballito de barro, de cara al mar, con sus lapas en fila
 return{mano:()=>adorno(()=>{const X_=MANO[0]-5.0,Z_=MANO[2]+2.05;let y=MANO[1]+11;while(y>MANO[1]+6&&cuerpo([X_,y,Z_])>.0)y-=.02;/* sobre el dedo de fuera, a mano de quien baja */const B=M(A,T(X_,y+.03,Z_),RY(-2.2),S(1.7)),c=BARRO;torno(M(B,T(0,.17,-.11),RX(PI/2)),[[-.01,.001],[0,.045],[.10,.05],[.20,.05],[.23,.001]],8,0,c);torno(M(B,T(0,.18,.10),RX(.42)),[[0,.045],[.13,.032],[.15,.001]],7,0,c);torno(M(B,T(0,.31,.14),RX(1.75)),[[-.02,.001],[0,.032],[.09,.02],[.10,.001]],7,0,c);for(const x of[-1,1])for(const z of[-.085,.09])torno(M(B,T(x*.032,0,z)),[[0,.02],[.15,.022]],5,0,c);for(let i=0;i<6;i++)torno(M(B,T(.14+.07*i,.005,.04*sin(i*2)),RY(i)),[[0,.05],[.03,.034],[.05,.001]],6,4,LAPA)}),
  sogas:()=>adorno(()=>{const{x,z,y1}=PES;for(const[o,l]of[[-.66,1.6],[.70,3.4]]){torno(M(T(x+.35,y1-.17,z+o),RZ(PI/2)),[[-.10,.13],[-.05,.155],[0,.145],[.05,.155],[.10,.13]],8,1,CAN);soga([[x+.35,y1-.3,z+o],[x+.33,y1-.3-l*.5,z+o+.04],[x+.36,y1-.3-l,z+o]],.026);for(let k=0;k<4;k++)soga([[x+.36,y1-.3-l,z+o],[x+.36+.07*cos(k*1.6),y1-.5-l,z+o+.07*sin(k*1.6)]],.008)}hatillo(M(T(x+5.6,y1,z-1.05),RZ(.1)),.26,TV[5]);cesta(M(T(x+6.2,y1+.18,z+1.0),RY(.4),RX(1.4)),.27)})};
};
