// LA PUERTA. Una cabeza griega arcaica tallada en un pilar, de perfil, con un ojo por el que se ve el cielo.
// LOCAL: y=0 suelo · x: nariz (−) … nuca (+), hacia la rota · z: grueso; +z es la cara buena, la que mira a la cámara de la foto 1.
// DE LOCAL A MUNDO (GIRO=2.075−π/2=.504204, en three: rotation.y=GIRO, position=(410, suelo(410,30), 30)):
//   X = 410 + x·cosG + z·senG  ·  Y = suelo + y  ·  Z = 30 − x·senG + z·cosG      (cosG=.87557, senG=.48309)
// `mira` en (0,0,0) · `calla`, `raiz` y los tres trapos (misma y: el suelo de la rota) en local (5.4, 0) → mundo (414.728, 27.391) · `viga` en LUGAR.viga. Cada una apoya en SU suelo.
import {H,cl,lp,ss,fb,une,quita,elip,caja,tubo,almendra,poligono,HOJA,SOLES,aLocal} from './comun.js';
export const GIRO=2.075-Math.PI/2,LUGAR={mira:[0,0,0],calla:[5.4,0,0],raiz:[5.4,0,0],viga:[-3.5,0,3.4,.5]}; // [x, y, z, giro propio] en el local de `mira`; `viga` → mundo (408.578, 34.668) con rotation.y=GIRO+.5; y = suelo de cada punto
const sol=[aLocal(SOLES.oro,Math.PI/2-GIRO),aLocal(SOLES.ocaso,Math.PI/2-GIRO)],{abs,max,min,sqrt,sin,cos,atan2,PI,floor}=Math;
// curva suave por puntos [t,v]: Catmull-Rom sobre t creciente
const curva=V=>{const n=V.length;const T=[];const t0=V[0][0],t1=V[n-1][0],m=V.map((v,i)=>{const a=V[max(0,i-1)],b=V[min(n-1,i+1)];return(b[1]-a[1])/(b[0]-a[0])});for(let k=0;k<=256;k++){const t=lp(t0,t1,k/256);let i=0;while(i<n-2&&t>V[i+1][0])i++;const h=V[i+1][0]-V[i][0],u=(t-V[i][0])/h,u2=u*u,u3=u2*u;T.push((2*u3-3*u2+1)*V[i][1]+(u3-2*u2+u)*h*m[i]+(-2*u3+3*u2)*V[i+1][1]+(u3-u2)*h*m[i+1])}return t=>{const k=cl((t-t0)/(t1-t0))*256,i=min(255,k|0);return lp(T[i],T[i+1],k-i)}};
// tira en 3D que se afina: puntos [x,y,a,r]
const tira=(V,k=.05)=>{const c=[0,1,2].map(j=>[min(...V.map(v=>v[j]-v[3])),max(...V.map(v=>v[j]+v[3]))]);return p=>{const e=H(...[0,1,2].map(j=>max(c[j][0]-p[j],p[j]-c[j][1],0)));if(e>.3)return e;let d=9;for(let i=1;i<V.length;i++)d=min(d,tubo(p,V[i-1],V[i],V[i-1][3],V[i][3]));return d}};
// una tira de puntos sueltos pasada a curva de m tramos
const suave=(V,m=5)=>{const o=[];for(let i=0;i<V.length-1;i++)for(let k=0;k<m;k++){const u=k/m,a=V[max(0,i-1)],b=V[i],c=V[i+1],d=V[min(V.length-1,i+2)];o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u)))}o.push(V[V.length-1]);return o};
const n3=v=>{const l=H(...v);return v.map(x=>x/l)},pe=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];

// ── LA CARA ── plano de la cabeza: cada altura es un óvalo de xf(y) (frente) a la nuca, de medio ancho an(y)
const xf=curva([[2,-.62],[2.6,-.8],[3.3,-.98],[3.75,-1.06],[4.05,-1.1],[4.35,-1.09],[4.7,-1.06],[5.1,-1.1],[5.5,-1.2],[5.98,-1.2],[6.5,-1.18],[7.3,-1.18]]),an=curva([[2,.62],[3,.68],[3.7,.735],[4.2,.79],[4.7,.85],[5.2,.845],[5.7,.83],[6.5,.82],[7.3,.82]]);
const oval=(x,a,f,b,w,n=2.3)=>{const c=.12,u=x<c?(c-x)/(c-f):(x-c)/(b-c),m=x<c?n:4,k=(u**m+(a/w)**m)**(1/m);return k<.05?-.6:H(x-c,a)*(1-1/k)};
const EX=-.42,EY=5.2,TI=Math.tan(10*PI/180); // el ojo: su eje baja 10° hacia +z
const ceja=(x,y)=>H(x-EX,y-3.92)-1.76;
const craneo=(x,y,a)=>{let d=oval(x,a,xf(y),1.05,an(y));
 const e=H((x-EX)/1.1,(y-5.18)/.5);d+=.085*(1-ss(y>5.2?.62:.3,1.12,e))*ss(.02,-.1,ceja(x,y)); // cuenca, cortada por la ceja
 d-=.05*(1-ss(.1,1,H((x+.42)/.62,(y-4.62)/.34)));d+=.045*(1-ss(0,1,H((x+.28)/.42,(y-4.12)/.3))); // pómulo alto y mejilla que entra
 return d};
const nx=curva([[4.4,-1.66],[4.72,-1.67],[5.2,-1.475],[5.6,-1.31],[5.95,-1.2]]); // lomo de la nariz, recto con la frente
const nariz=(x,y,a)=>{const r=nx(y),w=lp(.155,.1,ss(4.6,5.3,y));let d=max(((a-w)-(x-r)*lp(.42,.55,ss(4.6,5.6,y)))*.85,(r-x)*.93,x+.9,y-5.95,(4.5+(x+1.63)*-.1-y));
 d=max(d,(4.56-(x+1.66)*.55-y)*.88);const ala=elip([x,y,a],[-1.25,4.61,.2],[.26,.15,.15]);d=une(d,max(ala,4.45-y),.06);return max(d,-elip([x,y,a],[-1.4,4.46,.13],[.13,.07,.06]))};
const labS=tira(suave([[-1.235,4.17,0,.1],[-1.215,4.19,.13,.1],[-1.09,4.17,.33,.085],[-.85,4.26,.57,.04]])),labI=tira(suave([[-1.2,3.96,0,.125],[-1.18,3.96,.14,.12],[-1.05,4.0,.33,.09],[-.85,4.225,.565,.035]]));
// bigote: media luna de canto vivo, 7 cm por encima de lo que haya debajo; se mide por el giro g alrededor del óvalo
const by=curva([[0,4.42],[.25,4.40],[.5,4.33],[.72,4.18],[.9,3.96],[1.02,3.72],[1.1,3.5]]),bh=curva([[0,.035],[.25,.07],[.5,.1],[.75,.11],[.95,.075],[1.1,.005]]);
const bigote=(x,y,a,c)=>{if(x>-.25||y<3.3||y>4.7)return 9;const g=atan2(a/.82,(.12-x)/1.22),m=(by(g+.06)-by(max(0,g-.06)))/(.06+min(g,.06)),v=(y-by(g))/sqrt(1+m*m),h=bh(g);return max((c-.075+.03*(v/h)**2)*.85,abs(v)-h,g-1.09)};
// ── LA BARBA ── cuña hacia delante; mechones en onda que dan la vuelta al frente, con valle en V, y cada uno acaba en punta
const bf=curva([[1.6,-1.8],[2,-1.79],[2.75,-1.62],[3.35,-1.42],[3.7,-1.24],[3.9,-1.1]]),bw=curva([[1.7,.6],[2,.64],[2.7,.77],[3.3,.85],[3.9,.885],[4.8,.9]]),borde=curva([[-1.4,3.82],[-1.0,3.78],[-.72,3.93],[-.45,3.9],[-.12,3.97],[.12,4.26],[.27,4.7],[.32,5.0]]),bajo=x=>1.9+.4*(x+1.75);
const mech=(x,y,a)=>atan2(a/bw(y),(.12-x)/(.12-bf(y)))/1.8; // 0 en el centro de la cara, 1 junto a la oreja
const NB=6,barba=(x,y,a)=>{if(y>5||x>.6)return max(y-4.9,x-.36);const s=mech(x,y,a),t=s*NB+.5+(.34*sin(y*3.5+.6)+.1*sin(y*7+1))*ss(-.02,.12,s)*ss(1.05,.8,s),l=abs(((t%1)+1)%1-.5)*2;return max(oval(x,a,bf(y),.7,bw(y),2.2)+(.1*l**4+.012*(1+cos(l*9.4)))*ss(-.02,.35,borde(x)-y+.1),(y-borde(x))*.8,x-.36,(bajo(x)+.2*l**2-y)*.8)};
// ── CARACOLES ── bola con surco en espiral: c centro, n eje (hacia fuera), R radio, paso del surco
const caracol=(c,n,R,w,mano=1)=>{n=n3(n);const e=n3(abs(n[1])<.9?[n[2],0,-n[0]]:[1,0,0]),u=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]];return p=>{const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],l=H(...q);if(l>R+.3)return l-R;const h=pe(q,n),s=R*Math.acos(cl(h/(l||1),-1,1)),g=atan2(pe(q,u)*mano,pe(q,e))/(2*PI),t=((s/w-g)%1+1)%1,k=abs(t-.5)*2*ss(w*.35,w*.85,s);return l-R-.12*R*(1-cl(s/R/1.2))+w*.36*k**3*(1-ss(1.5,2,s/R))}};
const sobre=(x,y,a,f)=>{let p=[x,y,a];for(let i=0;i<30;i++){const g=n3([f(p[0]+.02,y,p[2])-f(p[0]-.02,y,p[2]),0,f(p[0],y,p[2]+.02)-f(p[0],y,p[2]-.02)]),d=f(...p);p=[p[0]-g[0]*d*.8,y,p[2]-g[2]*d*.8];if(i>28)return[p,g]}};
const RIZ=[]; // en |z|: valen para los dos lados
[5.62,4.84,4.06,3.28,2.52].forEach((y,i)=>RIZ.push([[1.06,y,.5],[.32,0,1],.43,.175,i%2?1:1])); // nuca, cinco
[3.98,3.3,2.66].forEach(y=>RIZ.push([[.55,y+.02,.61],[-.1,0,1],.31,.14,1])); // segunda fila, tras la barba
for(const[x,a]of[[-1.3,.13],[-1.13,.42],[-.88,.62],[-.6,.76],[-.3,.84],[.0,.86],[.3,.86],[.6,.86]]){const[p,g]=sobre(x,5.84,a,(x,y,a)=>oval(x,a,xf(y),1.05,an(y)));RIZ.push([[p[0]-g[0]*.02,5.84,p[2]-g[2]*.02],g,.165,.1,1])} // flequillo
const rizos=RIZ.map(v=>[v[0],v[2],caracol(...v)]),NUCA=[5.24,4.45,3.67,2.9].map((y,i)=>[[1.17,y,0],.36,caracol([1.17,y,0],[1,0,0],.36,.16)]);
// ── OREJA ── fuera de la cara: hélice, hueco y lóbulo
const helice=tira(suave([[.44,4.98,.86,.05],[.5,5.2,.9,.06],[.7,5.33,.93,.07],[.86,5.2,.94,.075],[.86,4.95,.93,.07],[.74,4.7,.91,.065],[.6,4.55,.9,.085]])),antih=tira(suave([[.58,5.13,.88,.045],[.72,5.08,.89,.05],[.7,4.88,.89,.05],[.55,4.8,.89,.06]]));
const ojo=(x,y,z,m=0,ti=TI)=>{const t=min(1.15,abs(z)/.85),c=x-EX,Y=y-EY+z*ti;return almendra(c,Y+c*.05,.73+.1*t+m*1.3,.26+.08*t+m)};
// ── ALTO ── cinta, disco, tocado y viga
const cab=(x,a,y)=>oval(x,a,xf(y),1.12,an(y));
const ROTO=[[[-9,7.2],[2.02,7.2],[2.5,7.5],[2.32,7.74],[2.98,8.1],[2.98,8.4],[-9,8.4]],[[-9,7.2],[1.72,7.2],[2.12,7.56],[1.98,7.7],[2.5,7.92],[2.44,8.4],[-9,8.4]]]; // dos hojas de rotura: la de delante sale en punta
const voluta=(x,y,a,cx,cy,R,A)=>{const q=H(x-cx,y-cy),g=atan2(-(x-cx),y-cy)/(2*PI),w=R*.5,t=(((q/w+g)%1)+1)%1,l=abs(t-.5)*2;return min(max(q-R,a-A+.1*l**4*ss(.1,.2,q)),max(q-R*.2,a-A-.03))};
const cajon=(x,y,a,x1)=>max(-.95-x,x-x1,7.4-y,y-7.93,.745-a),signos=(x,y,z,o,x1)=>{const a=abs(z),d=max(-.95-x,x-x1,7.4-y,y-7.93);return d<.03&&a<.7805?[(z>0?x:-x)+o,HOJA.signos[0]+.12+(7.93-y),ss(.772,.752,a)*ss(.012,-.004,d)]:null};
const viga=(x,y,z)=>{const a=abs(z);let d=max(abs(y-7.65)-.45,a-.78,-1.6-x);
 d=max(d,-max(y-7.36,.73-a));d=min(d,max(abs(y-8.03)-.07,a-.83,-1.6-x)); // faja de abajo metida 5 cm; filete arriba
 d=max(d,-cajon(x,y,a,1.6));
 d=max(d,z>.12+.1*(y-7.6)?poligono(x+.3*(z-.4),y,ROTO[0]):poligono(x-.25*(z+.3),y,ROTO[1]));
 return min(d,voluta(x,y,a,-1.62,7.6,.5,.89))};
const LASCA=[[[-1.15,.95,1.1],[-.6,.5,.62],.55,.2],[[1.12,1.0,1.1],[.5,.75,.45],.6,.16],[[-1.2,.98,-1.1],[-.5,.8,-.4],.6,.2],[[.88,1.75,.74],[.7,.1,.7],.45,.09],[[1.55,8.1,.83],[.25,.7,.7],.42,.12],[[.2,8.1,-.83],[-.2,.75,-.65],.5,.12],[[1.2,3.28,.93],[.55,-.15,.8],.52,.17],[[.72,5.2,-1],[.25,.35,-.9],.4,.1],[[-1.75,1.95,.25],[-.75,-.5,.4],.35,.1]].map(([c,n,r,h])=>[c,n3(n),r,h]);
const lasca=(d,p,rota)=>{for(const[c,n,r,h]of LASCA){if(rota&&c[1]>1.8)continue;const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],l=H(...q);if(l<r+.4)d=max(d,-max(-(pe(q,n)+h),l-r))}return d};

const rostro=(x,y,z,ti)=>{const a=abs(z),p=[x,y,z];const e=y>1.7?craneo(x,y,a):9;let c=max(e,2.35-y,y-6.6,(2.2-y+.2*x));
  // párpados y ceja: escalones que siguen la cara
  const o=ojo(x,y,z,0,ti);if(e<.4){c=une(c,max(e-.045,o-.115),.02);const up=y-EY+z*ti+(x-EX)*.1;c=une(c,max(e-.1,o-.09,-up-.02),.02); // borde de abajo fino, párpado de arriba más grueso
   const b=ceja(x,y),g=.06*(1-ss(.35,1,x));c=une(c,max(e-.075,abs(b)-g,x-.8,-1.45-x),.025)}
  c=une(c,une(labS([x,y,a]),labI([x,y,a]),.02),.03);c=quita(c,elip([x,y,a],[-.8,4.25,.66],[.06,.06,.12]),.05);
  c=une(c,barba(x,y,a),.02);c=une(c,bigote(x,y,a,c),.015);c=une(c,nariz(x,y,a),.03);
  // pelo: macizo, caracoles, y oreja delante
  c=min(c,caja([x,y,a],[.75,4.2,0],[.42,1.85,.66],.1));
  for(const[q,r,f]of rizos){const l=max(abs(x-q[0]),abs(y-q[1]),abs(a-q[2]))-r;c=l>.25?min(c,l):une(c,f([x,y,a]),.025)}for(const[q,r,f]of NUCA){const l=max(abs(x-q[0]),abs(y-q[1]),a)-r;c=l>.25?min(c,l):une(c,f(p),.025)}
  const h=elip([x,y,a],[.73,4.97,.82],[.26,.42,.1]);c=une(une(c,h,.02),min(helice([x-.06,y,a]),antih([x-.06,y,a])),.025);c=quita(c,elip([x,y,a],[.68,4.97,.95],[.1,.13,.09]),.02);
  return max(c,-o)};
const jamba=(p,rota)=>{const[x,y,z]=p,a=abs(z);let d=9;
 // basa: dos gradas de canto vivo y un toro; el fuste, algo hinchado y con las esquinas matadas
 if(y<2.9||!rota){const t=.03*(1-((y-1.7)/.9)**2);
  d=max(abs(x)-.86-t,a-.7-t,(abs(x)+a-1.44-t+.3*ss(1.75,2.35,y))*.707,.6-y,y-2.7);
  d=min(d,max(caja([x,y,z],[0,.02,0],[1.13-.04*y,.83,1.1-.04*y],.02),(abs(x)+a-2.09)*.707));
  d=min(d,max(H(max(abs(x)-.86,0),max(a-.72,0))-.2+0,abs(y-.9)-.09));d=min(d,H(max(H(max(abs(x)-.8,0),max(a-.64,0))-.13,0),y-1.05)-.075);
  // la sal: un bocado a ras de hierba, hondo y desigual, más del lado del mar (−z)
  if(y<1.1){const u=x*1.2+z*.9,h=ss(.36,.58,fb(x*1.15+5+rota*3,z*1.15+3+y*.35,3));d+=ss(-.6,-.3,y)*(.05+(z<0?.3:.2)*h)*ss(.62,.3,y+.12*sin(u*2.1)-.1*h)*.8+.05*max(0,fb(x*2.7+z*1.9,y*4+z,3)-.5)*3*ss(.95,.5,y)*ss(-.35,-.1,y)}}
 if(y>1.5&&y<6.9)d=min(d,rostro(x,y,z,TI));
 if(!rota&&y>5.6){// cinta de canto vivo; la piedra se abomba a los lados; disco en la sien
  const o=cab(x,a,y);let c=max(o-.125,abs(y-6.215)-.185);c=min(c,max(o-.165,abs(abs(y-6.215)-.165)-.035));
  c=min(c,max(H(x-.12,y-6.215)-.29,a-1.02),elip([x,y,a],[.12,6.215,1.0],[.11,.11,.1]));c=max(c,-max(abs(H(x-.12,y-6.215)-.19)-.03,.98-a));
  const g=.17*ss(6.55,7.15,y)**1.6-.03;c=min(c,max(o-g,6.38-y,y-7.12)*.9,max(o-.2,abs(y-7.14)-.08));d=min(d,c)}
 if(!rota&&y>6.6)d=min(d,viga(x,y,z));
 return lasca(d,p,rota)};
// la rota: corte limpio de delante a atrás con dos escalones; la nariz, partida
const CC=[[[-2.4,1],[-2.4,6.1],[-1.16,5.66],[-1.02,5.34],[-.6,5.2],[-.3,5.0],[.02,4.72],[.1,4.3],[.5,4.1],[.58,3.62],[.95,3.38],[1.05,2.9],[1.9,2.5],[1.9,1]],[[-2.4,1],[-2.4,6.0],[-1.2,5.5],[-1.08,5.2],[-.6,5.05],[-.4,4.8],[-.08,4.55],[.02,4.15],[.42,3.95],[.52,3.5],[1.0,3.2],[1.08,2.8],[1.9,2.4],[1.9,1]]];
const corteC=(x,y,z)=>{const k=z>.2+.12*x?0:1;return poligono(x+(k?-.12:.2)*z,y-.03*z,CC[k])};
const callaF=p=>{const[x,y,z]=p;let d=jamba(p,1);if(y>4.3&&y<5)d=max(d,-((x+1.5)*.9+(y-4.55)*.35+.12*z)); // la punta de la nariz, mellada
 return y>2?max(d,corteC(x,y,z)):d};

// ── LA HOJA ── perímetro medido sobre el óvalo de la cinta, en espejo: la soga y las olas no saltan
const AR=(()=>{const T=[0];let q;for(let i=0;i<=200;i++){const t=i/200*PI,c=-cos(t),s=sin(t);let r=.3;for(let k=0;k<40;k++)r-=oval(.12+c*r,s*r,-1.2,1.12,.82);const p=[c*r,s*r];if(q)T.push(T[i-1]+H(p[0]-q[0],p[1]-q[1]));q=p}return(x,a)=>{const k=atan2(a,-(x-.12))/PI*200,i=min(199,k|0);return lp(T[i],T[i+1],k-i)}})();
const cincel=(x,y,z,f)=>{const[T,k]=y>7?[8.3,1]:y>2.38?[5,.93]:[2.38,.77];return[(x+Math.sign(x)*(.75-min(.75,abs(z))))*k+3,HOJA.cincel[0]+cl((T-y)*k,0,2.49),f]}; // sin módulo: v no salta dentro de una zona
const franja=(p,n,rota)=>{const[x,y,z]=p,a=abs(z),bo=(y,a,b,m=.06)=>ss(a,a+m,y)*ss(b,b-m,y);
 if(!rota){if(y>7.19)return signos(x,y,z,5.2,1.6)||cincel(x,y,z,.35*ss(.6,.3,abs(n[2]))*ss(7.2,7.24,y)*ss(-.95,-.8,x));
  if(y>6.44)return[AR(x,a)*1.35+1.7,HOJA.olas[0]+(7.1-y)*1.4,bo(y,6.47,7.06)*ss(.55,.3,abs(n[1]))];
  if(y>6.02)return[AR(x,a)*1.55+.4,HOJA.soga[0]+(6.375-y)*1.55,bo(y,6.075,6.355,.03)*ss(.31,.36,H(x-.12,y-6.215))*ss(.5,.2,abs(n[1]))]}
 if(rota&&corteC(x,y,z)>-.03)return cincel(x,y,z,.4);
 if(y>1.85&&x<.36&&y<borde(x)+.02&&barba(x,y,a)<.03){return[mech(x,y,a)*2.6+.3,HOJA.barba[0]+.02+cl(borde(x)-y,0,1.36),.5*ss(0,.12,borde(x)-y)*ss(bajo(x)+.25,bajo(x)+.4,y)*ss(1.34,1.2,borde(x)-y)]}
 return cincel(x,y,z,y<2.38?.4*ss(2.3,2.0,y):0)};
const ao=[.06,.18,.5];
// ── EL TROZO CAÍDO ── 2,5 m de viga; el rizo, clavado en la hierba; sube 23° y enseña la cara tallada
const ROTV=[[[-9,7.2],[.42,7.2],[.05,7.5],[.3,7.72],[-.12,8.1],[-.12,8.5],[-9,8.5]],[[-9,7.2],[.1,7.2],[.22,7.45],[-.2,7.75],[.02,7.9],[-.05,8.5],[-9,8.5]]];
const giraV=p=>{const x=p[0]+.95,y=p[1]-.2,z=p[2],c=cos(.4),s=sin(.4),u=x*c+y*s,v=-x*s+y*c,k=cos(.22),q=-sin(.22);return[u-1.62,v*k+z*q+7.6,-v*q+z*k]};
const vigaF=p=>{const[x,y,z]=giraV(p),a=abs(z);let d=max(abs(y-7.65)-.45,a-.78,-1.6-x);d=max(d,-max(y-7.36,.73-a));d=min(d,max(abs(y-8.03)-.07,a-.83,-1.6-x));d=max(d,-cajon(x,y,a,-.2));
 d=max(d,z>-.1+.2*(y-7.6)?poligono(x+.25*z,y,ROTV[0]):poligono(x-.3*z,y,ROTV[1]));d=min(d,voluta(x,y,a,-1.62,7.6,.5,.89));const q=n3([-.3,.75,.6]);d=max(d,-max(-((x+.75)*q[0]+(y-8.1)*q[1]+(z-.83)*q[2]+.12),H(x+.75,y-8.1,z-.83)-.42));return max(d,-.75-p[1])};
// ── LA RAÍZ ── en el local de la rota. Nace a la derecha, cruza la cara buena, monta sobre el corte y baja por detrás; cuatro brazos. [x,y,z,r]
const pega=(V,m=7)=>{let o=suave(V,m).map(v=>[...v]);const g=p=>{const e=.12;return n3([0,1,2].map(j=>{const a=[...p],b=[...p];a[j]+=e;b[j]-=e;return callaF(a)-callaF(b)}))};
 for(let k=0;k<3;k++){for(const v of o)if(v[1]>.15){for(let i=0;i<6;i++){const d=callaF(v)-v[3]*.4,n=g(v),h=cl(d,-.15,.15)*.8*ss(1.1,.5,abs(d))*ss(.1,.7,v[1]);v[0]-=n[0]*h;v[1]-=n[1]*h;v[2]-=n[2]*h}}o=o.map((v,i)=>i&&i<o.length-1?v.map((w,j)=>(o[i-1][j]+2*w+o[i+1][j])/4):v)}return o};
const TRONCO=pega([[2.2,-.5,2.05,.46],[1.75,.2,1.6,.34],[1.35,.95,1.2,.26],[.95,1.75,.95,.23],[.85,2.45,.9,.22],[.72,3.1,.9,.21],[.62,3.75,.5,.21],[.55,3.9,-.2,.2],[.45,3.4,-.95,.19],[.35,2.5,-.95,.19],[.25,1.5,-.9,.19],[.6,.7,-1.3,.21],[1.0,-.5,-1.75,.27]]);
const T=k=>TRONCO[min(TRONCO.length-1,k)],BRAZOS=[
 pega([[...T(26).slice(0,3),.15],[.15,2.25,.85,.14],[-.3,1.55,.8,.125],[-.8,1.25,.7,.115],[-1.0,1.1,-.1,.11],[-.9,.9,-1.0,.11],[-1.25,.2,-1.45,.1],[-1.5,-.4,-1.7,.1]]),
 pega([[...T(44).slice(0,3),.13],[.05,4.55,-.05,.12],[-.3,4.95,-.4,.11],[-.65,4.4,-.9,.09],[-.95,3.2,-.85,.08],[-1.15,2.5,-.8,.05],[-1.2,2.1,-.7,.03]]),
 pega([[...T(10).slice(0,3),.17],[1.0,.7,1.25,.15],[.55,.35,1.25,.13],[.05,.1,1.4,.12],[-.4,-.1,1.6,.12],[-.8,-.4,1.8,.12]]),
 pega([[...T(40).slice(0,3),.15],[.6,3.45,.1,.14],[1.15,3.0,-.05,.14],[1.55,2.4,-.2,.14],[1.2,1.5,-.35,.15],[1.4,.6,-.7,.17],[1.9,-.5,-1.1,.2]]),
 pega([[...T(33).slice(0,3),.1],[.5,3.3,.95,.085],[.3,2.85,.95,.07],[.2,2.4,.9,.05],[.1,2.05,.8,.03]])];
const marco=V=>{let u=[.3,.1,.9],o=[null];for(let i=1;i<V.length;i++){const D=n3([0,1,2].map(j=>V[i][j]-V[i-1][j])),k=pe(u,D);u=n3(u.map((v,j)=>v-D[j]*k));o.push([u,[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]]])}return o};
const TUB=[TRONCO,...BRAZOS].map(V=>({V,F:marco(V),c:[0,1,2].map(j=>[min(...V.map(v=>v[j]-v[3])),max(...V.map(v=>v[j]+v[3]))])}));
const raizF=p=>{let d=9;TUB.forEach(({V,F,c},n)=>{const e=H(...[0,1,2].map(j=>max(c[j][0]-p[j],p[j]-c[j][1],0)));if(e>.35){d=min(d,e+.05);return}let b=9,s=0,q=null;for(let i=1;i<V.length;i++){const A=V[i-1],B=V[i],t=tubo(p,A,B,A[3],B[3]);if(t<b){b=t;q=[A,B];s=i}}
  if(b<.12){const[A,B]=q,D=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=H(...D),h=cl(((p[0]-A[0])*D[0]+(p[1]-A[1])*D[1]+(p[2]-A[2])*D[2])/(l*l)),r=lp(A[3],B[3],h),o=[0,1,2].map(j=>p[j]-A[j]-D[j]*h),[u,w]=F[s],f=atan2(pe(o,w),pe(o,u))+(s+h)*.06;b+=r*(.45*(1-abs(sin(f*1.5))**.6)-.14+.1*sin((s+h)*.4+n*2)+.14*sin((s+h)*.22+n)*sin(f+n))} // tendones que se retuercen
  d=une(d,b,.13)});return max(d,-.6-p[1])};
// ── LOS TRAPOS ── vuelta ceñida a la raíz, nudo y dos cabos; láminas de 4 cm. k: índice en el tronco (o brazo b)
const cabo=(o,V,W,w0,w1,f)=>{const P=suave(V.map(v=>v.map((c,j)=>c+o[j])),5),S=[];let L=0;for(let i=1;i<P.length;i++){const D=P[i].map((c,j)=>c-P[i-1][j]),l=H(...D),t=D.map(v=>v/l),n=n3([t[1]*W[2]-t[2]*W[1],t[2]*W[0]-t[0]*W[2],t[0]*W[1]-t[1]*W[0]]),b=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]];S.push([P[i-1],t,n,b,l,L]);L+=l}
 return p=>{let d=9;S.forEach(([a,t,n,b,l,s],i)=>{const q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],u=pe(q,t),v=pe(q,b),k=(s+u)/L,g=f*(sin(v*17+k*4)+.5*sin(v*8-k*6+1))*ss(.03,.3,k)*ss(1.5,.7,k),w=lp(w0,w1,ss(0,.5,k))-.05*sin(k*13+v*4)*k;if(k>.78&&(1-k)*L<.34*abs(sin(v*24+1))*ss(.02,.12,abs(v)+.05)){d=min(d,H(pe(q,q)**.5-l*.5>0?.05:.03));return}d=min(d,H(max(abs(u-l/2)-l/2,0),max(abs(v)-w,0),max(abs(pe(q,n)-g)-.02,0))+min(0,max(abs(v)-w,abs(pe(q,n)-g)-.02)))});return d*.8}};
const trapo=(V,k,dir,cabos)=>{const A=V[k-1],B=V[k],D=n3([B[0]-A[0],B[1]-A[1],B[2]-A[2]]),c=[A[0],A[1],A[2]],r=A[3];let g=n3(dir.map((v,j)=>v-D[j]*pe(dir,D)));const o=c.map((v,j)=>v+g[j]*(r+.05)),C=cabos.map(([P,W,a,b,f])=>cabo(o,P,W,a,b,f)),e=n3([g[1]*D[2]-g[2]*D[1],g[2]*D[0]-g[0]*D[2],g[0]*D[1]-g[1]*D[0]]);
 return p=>{const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],h=pe(q,D),s=q.map((v,j)=>v-D[j]*h),R=H(...s),f=atan2(pe(s,e),pe(s,g));let d=max(R-r-.045-.012*cos(h*46+f),r-.05-R,abs(h+.03*sin(f*2))-.13)*.8;const m=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];d=une(d,elip([pe(m,e),pe(m,D),pe(m,g)],[0,0,.02],[.1,.085,.075]),.03);for(const x of C)d=une(d,x(p),.02);return d}};
const cerca=(V,y,a=0)=>{let k=1;for(let i=1;i<V.length*(a||.5);i++)if(abs(V[i][1]-y)<abs(V[k][1]-y))k=i;return k};
const Z=[.25,.1,1],TR=trapo(BRAZOS[0],cerca(BRAZOS[0],1.95),[-.2,.2,1],[[[[0,0,.03],[-.18,.04,.16],[-.46,-.04,.30],[-.80,-.0,.18],[-1.16,-.12,.32],[-1.52,-.10,.2],[-1.84,-.28,.32],[-2.08,-.40,.24]],[.2,1,.15],.05,.16,.028],[[[0,0,.03],[-.12,-.12,.15],[-.36,-.36,.24],[-.66,-.46,.18],[-.95,-.7,.26]],[.7,.8,0],.05,.14,.03]]),
 TO=trapo(TRONCO,cerca(TRONCO,1.1),Z,[[[[0,0,.02],[-.05,-.1,.12],[-.1,-.32,.13],[-.17,-.55,.17]],[1,-.1,.2],.04,.085,.02],[[[0,0,.02],[.06,-.1,.11],[.04,-.28,.12],[.0,-.42,.15]],[1,.1,-.1],.04,.08,.02]]),
 TV=[trapo(TRONCO,cerca(TRONCO,2.5),Z,[[[[0,0,.02],[-.05,-.12,.14],[-.12,-.4,.16],[-.2,-.72,.22],[-.26,-1.0,.2]],[1,-.2,.2],.05,.15,.03],[[[0,0,.02],[.08,-.1,.13],[.1,-.34,.15],[.06,-.62,.2]],[1,.1,-.1],.05,.12,.03]]),
 trapo(BRAZOS[3],cerca(BRAZOS[3],2.3),[1,.1,.5],[[[[0,0,.02],[.1,-.1,.05],[.13,-.34,.06],[.14,-.68,.02]],[-.4,-.1,1],.04,.12,.025],[[[0,0,.02],[.1,-.1,-.06],[.12,-.3,-.08],[.1,-.5,-.1]],[-.4,.1,1],.04,.1,.025]])];
const t0={ao:[.05,.12,.3],sol,suelo:0,margen:2.4,franja:()=>null};
export const piezas={
 mira:{f:p=>jamba(p,0),caja:[-2.3,3.3,-1,8.3,-1.3,1.3],paso:.021,tris:36000,franja:(p,n)=>franja(p,n,0),ao,sol,suelo:0,margen:2.4},
 calla:{f:callaF,caja:[-2,1.75,-1,6.2,-1.3,1.3],paso:.022,tris:10000,franja:(p,n)=>franja(p,n,1),ao,sol,suelo:0,margen:2.4},
 viga:{f:vigaF,caja:[-1.75,1.6,-.95,2.1,-1.4,1.4],paso:.025,tris:3000,ao,sol:sol.map(v=>aLocal(v,PI/2-LUGAR.viga[3])),suelo:0,margen:2.4,
  franja:(p,n)=>{const[x,y,z]=giraV(p);return signos(x,y,z,1.1,-.2)||cincel(x,y,z,.35*ss(-1,-.8,x)*ss(.6,.3,abs(n[2])))}},
 raiz:{f:raizF,caja:[-2,2.7,-.8,5.6,-2.3,2.6],paso:.03,tris:6000,...t0,ao},
 trapo_rojo:{f:TR,caja:[-3,.7,.9,2.6,.3,1.8],paso:.013,tris:1500,...t0},trapo_rosa:{f:TO,caja:[.6,1.9,.2,1.6,.7,2],paso:.013,tris:260,...t0},
 trapo_viejo:{f:p=>min(TV[0](p),TV[1](p)),caja:[-.2,2.2,1.2,3,-.8,1.8],paso:.015,tris:640,...t0}};
export {rostro,curva as curva_,borde,barba,mech,cab,oval,TI,EX,EY,jamba,callaF,tira,suave,viga,n3,pe,curva,cincel,sol,ao};
