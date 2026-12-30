// La hora, de 0 a 24: desde dónde llega la luz y de qué color es todo. Son solo números que cambian: del día a la noche no se carga ni se vuelve a montar nada.
//   const H=hora(T);  H.pon(7.6)  ·  por cuadro: H.anda(dt), si H.ritmo (horas por segundo) no es cero  ·  H.un son los uniformes que usan los materiales
// El sol sale por el este (+z), pasa por el sur (−x) y se pone por el oeste (−z). La luna, llena, hace el mismo camino de noche. La luz cambia de dueño cuando los dos dan cero: no hay salto.
const {sin,cos,PI,max,min,hypot}=Math,ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// hora · luz · cielo que rellena · horizonte lejos de la luz · horizonte hacia la luz · cielo a media altura · cielo arriba · exposición · noche (0–1). Colores en lineal
const C=[
 [0,   [.30,.42,.74],[.022,.044,.108],[.030,.050,.092],[.10,.14,.22],[.018,.034,.075],[.006,.012,.032],1.5,1],
 [4.9, [.30,.42,.74],[.022,.044,.108],[.030,.050,.092],[.10,.14,.22],[.018,.034,.075],[.006,.012,.032],1.5,1],
 [5.6, [.9,.5,.4],[.10,.13,.24],[.17,.17,.29],[.55,.28,.24],[.08,.11,.23],[.020,.035,.10],1.25,.5],
 [6.3, [1.75,.72,.40],[.24,.28,.44],[.42,.40,.54],[1.05,.55,.36],[.21,.29,.48],[.06,.11,.27],1.06,.05],
 [7.6, [2.15,1.68,1.10],[.26,.33,.44],[.60,.70,.80],[1.02,.90,.76],[.36,.53,.76],[.13,.29,.56],1,0],
 [12,  [2.45,2.22,1.85],[.28,.38,.54],[.58,.72,.86],[.84,.88,.90],[.28,.49,.78],[.09,.24,.54],.96,0],
 [16,  [2.35,1.85,1.22],[.27,.35,.48],[.58,.68,.80],[1.0,.88,.70],[.32,.50,.75],[.11,.27,.55],.98,0],
 [17.5,[2.2,.95,.42],[.23,.28,.42],[.45,.42,.52],[1.15,.62,.30],[.24,.32,.50],[.07,.13,.30],1.04,.05],
 [18.3,[1.2,.45,.25],[.11,.15,.27],[.19,.19,.31],[.62,.30,.20],[.09,.13,.27],[.025,.045,.13],1.22,.45],
 [19.2,[.30,.42,.74],[.026,.050,.12],[.036,.058,.105],[.11,.15,.24],[.021,.038,.083],[.007,.014,.037],1.48,1],
 [24,  [.30,.42,.74],[.022,.044,.108],[.030,.050,.092],[.10,.14,.22],[.018,.034,.075],[.006,.012,.032],1.5,1]];
export function hora(T){const V=T.Vector3,v=()=>({value:new V()}),un={L:v(),cSol:v(),cCie:v(),hA:v(),hS:v(),z1:v(),z2:v(),noc:{value:0}},K=['cSol','cCie','hA','hS','z1','z2'],sol=new V(),lun=new V();
 const H={un,h:7.6,ritmo:0,fuerza:1,expo:1,/** 0 de día, 1 de noche */get noche(){return un.noc.value},sol,luna:lun,
  pon(h){H.h=h=((h%24)+24)%24;let i=1;while(C[i][0]<h)i++;const a=C[i-1],b=C[i],k=(h-a[0])/(b[0]-a[0]);K.forEach((n,j)=>un[n].value.set(...a[j+1].map((x,q)=>x+(b[j+1][q]-x)*k)));H.expo=a[7]+(b[7]-a[7])*k;un.noc.value=a[8]+(b[8]-a[8])*k;
   const o=(h-6)/12*PI,p=(h-18)/12*PI;sol.set(-.669*sin(o),.743*sin(o),cos(o)).normalize();lun.set(-.55*sin(p),.80*sin(p),cos(p)).normalize();const fs=ss(-.005,.085,sol.y),fl=ss(.02,.16,lun.y),dia=fs>0;un.L.value.copy(dia?sol:lun);un.L.value.y=max(.012,un.L.value.y);H.fuerza=dia?fs:fl;un.cSol.value.multiplyScalar(H.fuerza);return H},
  anda(dt){if(H.ritmo)H.pon(H.h+H.ritmo*dt);return H}};return H.pon(7.6)}
