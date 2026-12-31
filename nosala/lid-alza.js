// La mano que te levanta: el camino de tus ojos mientras tira de ti, y a qué segundo pasa cada cosa.
//   const AZ=alza({…}) · AZ.entra() al empezar la fase «mano» · AZ.paso(dt) en cada paso; devuelve true al acabar · AZ.deja() al irse: el sitio donde pisas pasa a ser donde están tus ojos
//   Todo va atado a UN reloj, s, que es el del gesto «tiende» (horno/lid/escenas.py) y está en SU suelo: x a su izquierda, z hacia ti. Si cambia el gesto, cambian OJO y HORA.
//   El camino es el de la cabeza de una persona a la que levantan de la mano (CMU 23_01, mocap.cs.cmu.edu): primero adelante, casi a la misma altura, hasta ponerla encima de los pies; y luego arriba. Subir en vertical es ir en ascensor.
import * as T from 'three';import {cl,ss,lp} from './terreno.js';import {prensa} from './lid-mano.js';
const {sin,cos,PI,hypot,atan2,abs,exp,min,max}=Math,ang=a=>atan2(sin(a),cos(a));
/** segundos del gesto: te coge, empieza a tirar, te suelta, te da la palmada (dos), y ya puede irse */
export const HORA={busca:.45,coge:1.05,tira:1.46,pie:2.16,paso:2.66,suelta:2.92,hombro:3.44,palma:4.18,habla:3.62,fin:4.72};
/** [s, x, alto, z, cabeceo, giro, ladeo] en su suelo. Entre medias, curva suave que pasa por todas */
export const OJO=[[0,-.068,.50,1.18,.25,0,0],[.9,-.068,.50,1.175,.30,0,.01],[1.12,-.066,.498,1.172,.33,-.05,.015],[1.42,-.062,.494,1.166,.32,-.06,-.012],[1.52,-.06,.500,1.140,.31,-.06,-.035],[1.68,-.052,.565,1.00,.31,-.05,-.06],[1.86,-.04,.735,.855,.30,-.04,-.05],[2.02,-.03,.905,.785,.26,-.02,-.02],[2.15,-.028,.990,.765,.235,0,.01],[2.26,-.03,1.010,.76,.22,.01,.025],[2.38,-.04,1.12,.745,.16,.01,.035],[2.54,-.06,1.38,.735,.08,.02,.03],[2.68,-.075,1.575,.74,.0,.01,.01],[2.80,-.085,1.650,.75,-.07,.0,-.01],[2.98,-.085,1.640,.765,-.13,.03,-.02],[3.18,-.075,1.605,.77,-.21,.13,-.015],[3.38,-.066,1.612,.77,-.31,.24,-.005],[3.45,-.058,1.599,.788,-.335,.245,.024],[3.62,-.064,1.614,.774,-.29,.20,.004],[3.9,-.064,1.625,.775,-.215,.14,0],[4.12,-.066,1.63,.775,-.22,.16,.002],[4.19,-.058,1.616,.794,-.25,.17,.028],[4.38,-.066,1.632,.777,-.17,.09,.0],[5.2,-.068,1.63,.78,-.12,-.02,0]];
const mira=s=>{const L=OJO;let i=0;while(i<L.length-2&&L[i+1][0]<=s)i++;const a=L[i],b=L[i+1],p=L[max(0,i-1)],q=L[min(L.length-1,i+2)],h=b[0]-a[0],k=cl((s-a[0])/h),r=[];for(let j=1;j<7;j++){const m0=i?(b[j]-p[j])/(b[0]-p[0])*h:0,m1=q!==b?(q[j]-a[j])/(q[0]-a[0])*h:0,k2=k*k,k3=k2*k;r.push((2*k3-3*k2+1)*a[j]+(k3-2*k2+k)*m0+(3*k2-2*k3)*b[j]+(k3-k2)*m1)}return r};
/** c: {W la vista, M, J() quien juega, RA él, eA su sitio, ST tus manos, ALTO} */
export function alza({W,M,J,RA,eA,ST,ALTO,BR,MA}){
 const PM=prensa({RA,BR,HORA,MA}),A={s:0,OJO,HORA,PM};let o=[0,0,0],Y=0,D=null;
 /** de su suelo al mundo */const al=(x,z)=>{const c=cos(o[2]),n=sin(o[2]);return[o[0]+x*c+z*n,o[1]-x*n+z*c]};
 A.entra=()=>{A.s=0;A.f=undefined;const j=J(),p=OJO[0];Y=W.yaw??j.g;
  // si no estaba de rodillas a tu lado (se ha saltado hasta aquí), se le pone
  const d=RA.D&&isFinite(RA.D.x)?RA.D:eA,g=ang(j.g+PI);let e=[d.x,d.z,d.g??g];o=e;{const q=al(p[1],p[3]);if(!(hypot(q[0]-W.p.x,q[1]-W.p.z)<.45)||abs(ang(e[2]-g))>.8){const c=cos(g),n=sin(g),x=p[1],z=p[3]-.2;o=[j.x-(x*c+z*n),j.z-(-x*n+z*c),g]}}
  eA.x=o[0];eA.z=o[1];eA.g=o[2];
  // desde donde están tus ojos ahora hasta el camino, en lo que tarda en alargar la mano
  const f=cos(Y),n=sin(Y),L=[],q0=al(p[1],p[3]),r0=[W.p.x-q0[0],W.p.y-M.alt(W.p.x,W.p.z)-p[2],W.p.z-q0[1],(W.pit||0)-p[4],ang((W.rumbo??Y)-(o[2]+PI)),W.rol||0];
  if(!(hypot(r0[0],r0[2])<.6&&abs(r0[1])<.6))r0.fill(0);
  for(let s=0;s<=5.2;s+=1/15){const[x,y,z,pi,yw,ro]=mira(s),w=1-ss(0,.85,s),q=al(x,z),X=q[0]+r0[0]*w-j.x,Z=q[1]+r0[2]*w-j.z;L.push([s,{alto:s>4?lp(y,ALTO,ss(4,4.6,s)):y+r0[1]*w,pit:pi+cl(r0[3],-.4,.4)*w,yaw:ang(o[2]+PI-Y)+yw+cl(r0[4],-.5,.5)*w,rol:ro+cl(r0[5],-.2,.2)*w,del:X*n+Z*f,lat:-X*f+Z*n},'l'])}
  W.rueda(L,{suave:.2,mira:.35});D=L;return{x:o[0],z:o[1],g:o[2]}};
 /** lo que hacen las manos: la tuya sube a su encuentro, se cierran a la vez y las abre él al soltarte */
 A.manos=dt=>{const s=A.s+=dt;ST.tenso=ss(HORA.coge+.02,HORA.tira-.08,s)*ss(HORA.pie+.25,HORA.pie-.15,s);ST.u=s<HORA.coge+.1?.55*cl((s-HORA.busca)/(HORA.coge+.05-HORA.busca)):s<HORA.suelta-.12?min(1,ST.u+dt*.5):max(0,min(ST.u,.46)-dt*1.7)/* y vuelve a tu costado: en guardia se te metía en su escudo */;RA.cierra=ss(HORA.coge-.17,HORA.coge+.03,s)*ss(HORA.suelta+.10,HORA.suelta-.06,s)+.30*ss(HORA.suelta+.15,HORA.hombro,s)*ss(4.7,4.4,s);return s};
 /** los dos se cogen por el antebrazo (lid-mano.js) */
 A.agarra=()=>{ST.prensa=PM.paso(A.s);/* antes de tirar mira dónde os tenéis cogidos; luego, a ti */RA.mira(A.s>HORA.coge-.1&&A.s<HORA.tira+.10?MA.p:null)};
 /** al irse, quien juega está donde sus ojos: nada salta y el paso que has dado cuenta */
 A.deja=()=>{PM.deja();ST.prensa=null;ST.tenso=0;const j=J(),q=D?.at(-1)?.[1];if(!q)return;const x=W.p.x,z=W.p.z;if(hypot(x-j.x,z-j.z)<.8){j.x=x;j.z=z;if(W._jx!==undefined){W._jx=x;W._jz=z}}D=null};
 /** y se va: vuelve la cabeza, gira y te rodea por tu derecha a metro y medio, con el escudo por fuera; se le oye cruzar por detrás y acaba a tu izquierda. Si pasa por delante, su escudo te tapa la vista entera */
 let paso_=0,pie_=0;A.aparta=(dt,G,anda,ante,yS,suena)=>{const n=G.rod||0,[dl,la,v,gi]=[[.62,1.34,1.75*ss(.0,.5,G.t),2.2+2.4*ss(.1,.5,G.t)],[-.75,1.35,1.6,4.5],[-1.35,-.85,1.7,4.5],[.70,-1.70,1.3,3.6]][n],p=ante(dl,la,0,yS),X=p.x,Z=p.z,x0=eA.x,z0=eA.z;if(anda(eA,X,Z,n<3?atan2(X-x0,Z-z0):yS,v,dt,gi)&&n<3)G.rod=n+1;
  paso_+=hypot(eA.x-x0,eA.z-z0);if(paso_>.62){paso_=0;pie_^=1;v_.set(eA.x,M.alt(eA.x,eA.z)+.1,eA.z);suena?.('barro',.55,v_);if(pie_)suena?.('arreo',.55,v_)}
  RA.mira(G.t<.10?W.p:n<3?ante(n?-2.5:.2,n?1.1:3,1.5,yS):null)};
 /** te agachas a por las armas: la espada (el barro no la suelta a la primera), el escudo, y arriba en ocho décimas, los ojos por delante */
 A.agacha=()=>{const L=[[0,{alto:ALTO,pit:-.62,yaw:-.12,del:0,rol:0}],/* se agacha hasta que la mano llega de verdad al suelo: antes se quedaba a medio metro, y al cogerla la espada crecía de golpe */[.92,{alto:.51,pit:-.74,del:.22,rol:.05}],[1.02,{alto:.50,yaw:-.10}],[1.12,{alto:.485,pit:-.75}],[1.30,{alto:.56,pit:-.72,rol:.02}],[1.58,{alto:.60,yaw:.16,pit:-.84,del:.20,rol:-.04}],[1.80,{alto:.585}],[1.98,{alto:.63,pit:-.82}]],s5=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
  for(let k=1;k<=12;k++){const u=k/12,a=s5(u),b=ss(0,.88,u);L.push([1.98+.92*u,{alto:lp(.63,ALTO,a)+.012*sin(PI*cl((u-.7)/.3))*(u>.7?1:0),pit:lp(-.82,-.05,b),yaw:lp(.16,0,b),del:lp(.20,0,a),rol:lp(-.04,0,a)},'l'])}W.rueda(L,{suave:.2})};
 /** las armas pesan: suben detrás de los ojos. t: segundos desde que te agachas */A.peso=t=>.85*ss(1.80,2.20,t)*(1-ss(2.45,3.12,t));
 /** lo tirado descansa entero: se busca la recta que toca el barro por dos sitios y no se hunde en ninguno; la punta, un dedo. a, b: de dónde a dónde va, por su eje x */
 A.echa=(o,a,b)=>{const X=new T.Vector3(1,0,0).applyQuaternion?.(o.quaternion);if(!X?.length)return;const h=hypot(X.x,X.z)||1,m0=X.y/h,L=[];for(let i=0;i<=16;i++){const l=lp(a,b,i/16);for(const d of[-.018,0,.018])L.push([l*h,M.alt(o.position.x+X.x*l-X.z/h*d,o.position.z+X.z*l+X.x/h*d)-(l>b-.09?.018*(l-b+.09)/.09:0)])}let me=1e9,m=m0,c=0;for(let k=-.30;k<=.30;k+=.01){let q=-9,s=0;for(const[l,y]of L)q=max(q,y-k*l);for(const[l,y]of L)s+=q+k*l-y;if(s<me){me=s;m=k;c=q}}
  o.position.y=c+.013;o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(-X.z/h,0,X.x/h),Math.atan(m)-Math.atan(m0)));o.updateMatrixWorld()};
 /** lo que hace el barro cuando se lleva algo suyo: tira, suelta de golpe y salpica. q: segundos desde que te agachas; x, e: la espada y el escudo tirados */
 let hb=9;const v_=new T.Vector3(),w_=new T.Vector3(),en=(o,x,y)=>{v_.set(x,y,0);v_.applyQuaternion?.(o.quaternion);v_.add(o.position);v_.y=M.alt(v_.x,v_.z)+.02;return v_};A.barro=(q,x,e,P,suena)=>{const pasa=t=>hb<t&&q>=t;if(q<hb)hb=-1;
  if(pasa(.34))suena('barro',.7);if(pasa(.72))suena('barro',.6);if(pasa(1.0))suena('coge',.4,x.position);
  if(pasa(1.30)){P.barro(en(x,.5,0),w_.set(0,1,0),.9);P.agua?.(v_,.35);suena('barro',1,v_);suena('charco',.6,v_);W.golpe({f:.09,sube:.2})}
  if(pasa(1.76)){for(const l of[-.3,0,.3])P.barro(en(e,l,.36-abs(l)*.5),w_.set(0,1,0),.6);suena('barro',1,e.position);suena('charco',.7,e.position);W.golpe({f:.12})}hb=q};
 return A}
