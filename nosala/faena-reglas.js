// Las cuentas de la faena, sin dibujar nada (corre en Node): a qué ritmo cae el hacha, cómo se dobla y se parte una rama, por dónde vuela una lanza y cómo rueda un palo.
const {min,max,abs,hypot,sin,cos,sqrt,atan2,round,ceil,PI}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
/** golpe bueno (la suma de los «da» de oficio.js) que pide cada cosa: rama = las varas del pino; gorda = lo que da leña; tabla = la del casco */
export const PIDE={rama:2.25,gorda:4.1,tabla:2.2,tronco:7.2};// tronco: da leña a la mitad y al final
/** Dónde cae el siguiente tajo de la muesca y cuánto cunde. G = los de antes ({h,t,k}); h = a qué altura apunta (m), t = inclinación −1…1. Cambiar de inclinación hace saltar la cuña de en medio; repetir el mismo corte la clava y saca poco → {vale, h} */
export function tajada(G,h,t){const a=G[G.length-1],b=G[G.length-2];let v=1;if(a){const d=abs(a.t-t);v=lp(.80,1.24,ss(.10,.75,d));if(b&&d<.12&&abs(b.t-t)<.12)v=.74}const f=G.reduce((m,g)=>g.k>m.k?g:m,{k:0,h:0}),l=abs(h-f.h);if(f.k)v*=lp(1,.70,ss(.022,.055,l));return{vale:v,h:f.k?lp(h,f.h,cl(.25+.75*f.k)):h}}
/** Tirar de algo que se resiste: se arrastra, cede de golpe y hay que volver a tirar. j.da(d) arrastra (1 = un tirón entero) · j.suelta() · j.paso(dt) → true cuando cede; j.p = 0…1 de este tirón, j.v = lo que se ve, con su temblor */
export function jala({vuelve=.32,flojo=4.5}={}){const j={p:0,v:0,vv:0,t:9,n:0,tira:false,da(d){if(d>0)j.t=0;j.p=cl(j.p+d*lp(1,.62,j.p),0,1.02)},suelta(){j.tira=false},paso(dt){j.t+=dt;if(!j.tira&&j.t>.14)j.p=max(0,j.p-dt*flojo*.5);const x=j.v-j.p,w=26,e=Math.exp(-w*dt),q=(j.vv+w*x)*dt;j.vv=(j.vv-w*q)*e;j.v=j.p+(x+q)*e;if(j.p>=1){j.n++;j.p=vuelve;return true}return false}};return j}
/** lo que se recuerda en la partida: k = lo que lleva cada sitio, idos = los que ya no están, sueltas = lo que ha quedado tirado por la arena */
export const memoria=E=>{const f=E.faena??={};f.k??={};f.idos??=[];f.sueltas??=[];return f};
/** un golpe más en un sitio: → {k: 0…1 de la cuña, parte} */
export function hiende(f,id,da,pide){const v=f.k[id]=round(((f.k[id]||0)+da)*1e3)/1e3;return{k:cl(v/pide),parte:v>=pide-1e-6}}

/** Los momentos de cada golpe del gesto, sacados del json y de por dónde va la mano: a = el golpe de antes, G = en guardia, T = arriba del todo, I = pega, S = empieza a sacarla. mano(f) → [x,y,z] del puño derecho en ese cuadro */
export function llaves(golpes,mano,F=30){const R=[];for(let i=0;i+1<golpes.length;i++){const a=golpes[i],I=golpes[i+1],p=mano(round(I*F));let T=I,m=-1;for(let f=ceil((a+(I-a)*.45)*F);f<I*F;f++){const q=mano(f),d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(d>m){m=d;T=f/F}}R.push({a,T,I,G:a+.395*(T-a),S:.17*(T-a)})}return R}
/** El hacha en marcha. h.da() = un toque · h.man(v) = mantener y soltar · h.deja() = se va (true si puede) · for(const e of h.paso(dt)) e.t: 'sube' | 'golpe' (e.f) | 'saca' | 'baja' | 'fin'. h.tc = segundo del gesto; h.w = cuánto manda el gesto; queda = no se va solo aunque se pare a mirar · h.salto = ha cambiado de sitio en el gesto (hay que fundir) */
export function tajo(K,{queda=false}={}){const h={fase:'nada',t:0,tc:K[0].G,w:0,k:0,n:0,f:.62,carga:0,pide:0,mano:false,salto:false,u:0,cont:0},E=[],pasa=(f,d=0)=>{h.fase=f;h.t=0;h.dur=d;h.u=0};
 h.da=()=>{h.pide=1};h.man=v=>{h.mano=v;if(v)h.pide=1};h.vivo=()=>h.fase!=='nada'&&h.fase!=='sale';
 h.deja=()=>{if(h.fase==='baja'||h.fase==='clava')return false;if(h.fase!=='nada')pasa('sale');h.pide=0;h.mano=false;return true};
 h.paso=dt=>{E.length=0;h.salto=false;h.t+=dt;const c=K[h.k],u=h.u=h.dur?cl(h.t/h.dur):1;
  if(h.fase==='nada'||h.fase==='guardia'||h.fase==='sale'){h.tc=c.G+.018*sin(h.t*2.1);if(h.pide){if(h.fase!=='guardia'){h.k=0;h.cont=0}h.pide=0;h.carga=0;h.tc=K[h.k].G;pasa('sube',h.cont?.30:.42);E.push({t:'sube',n:h.cont})}else if(h.fase==='guardia'&&h.t>2.1&&!queda)pasa('sale')}
  else if(h.fase==='sube'){h.tc=lp(c.G,c.T,u*u*(3-2*u));if(u>=1){h.f=.62;if(h.mano)pasa('alto');else{pasa('baja',.19);E.push({t:'baja'})}}}
  else if(h.fase==='alto'){h.carga+=dt;h.tc=c.T+.010*sin(h.t*5);if(!h.mano){h.f=.62+.38*ss(0,.55,h.carga);pasa('baja',lp(.19,.150,ss(0,.55,h.carga)));E.push({t:'baja'})}}
  else if(h.fase==='baja'){h.tc=lp(c.T,c.I,u**1.65);if(u>=1){h.tc=c.I;h.n++;h.cont++;E.push({t:'golpe',f:h.f,n:h.n});pasa('clava',.13)}}
  else if(h.fase==='clava'){h.tc=c.I+.02*u;if(u>=1){const i=h.k+1<K.length?h.k+1:0;if(!i)h.salto=true;h.k=i;pasa('saca',h.pide||h.mano?.22:.36);E.push({t:'saca'})}}
  else if(h.fase==='saca'){h.tc=lp(c.a+c.S,c.G,u*(2-u));if(u>=1)pasa('guardia')}
  const m=h.vivo()?1:0;h.w=cl(h.w+dt*(m?1/.30:-1/.30));if(h.fase==='sale'&&h.w<=0){pasa('nada');E.push({t:'fin'})}return E};return h}

/** con qué velocidad sale para caer en b: la parábola baja; si no llega, lo más lejos que da */
export function arco(a,b,v,g=9.8){const dx=b[0]-a[0],dz=b[2]-a[2],d=max(.01,hypot(dx,dz)),y=b[1]-a[1],D=v**4-g*(g*d*d+2*y*v*v),t=D>=0?atan2(v*v-sqrt(D),g*d):PI*.235,c=cos(t)*v;return[dx/d*c,sin(t)*v,dz/d*c]}

/** Un palo rígido suelto: dos puntas y lo que hay en medio. alt(x,z) = suelo; choca(p,r) → [nx,ny,nz,hondo] | null. v.P = [a,b] · v.lanza(va,vb) · v.paso(dt) → el golpe más fuerte contra algo (m/s) · v.quieta */
export function varilla(a,b,{r=.02,alt=()=>0,choca=null,roza=.10,bota=.26}={}){const P=[[...a],[...b]],Q=[[...a],[...b]],h=1/120,L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let ac=0,qu=0;const v={P,L,quieta:false,t:0,lanza(va,vb){for(const[i,w]of[[0,va],[1,vb]])for(let e=0;e<3;e++)Q[i][e]=P[i][e]-w[e]*h},
  paso(dt){let fu=0;if(v.quieta)return 0;ac=min(ac+dt,.1);v.t+=dt;while(ac>=h){ac-=h;const V=P.map((p,i)=>p.map((x,e)=>x-Q[i][e]));for(let i=0;i<2;i++)for(let e=0;e<3;e++){Q[i][e]=P[i][e];P[i][e]+=V[i][e]*.9985-(e===1?9.8*h*h:0)}
   for(let s=0;s<=1.001;s+=.25){const w=[1-s,s],D=w[0]*w[0]+w[1]*w[1],c=[0,1,2].map(e=>P[0][e]*w[0]+P[1][e]*w[1]);const da=(n,hon)=>{const vn=n.reduce((m,q,e)=>m+q*(V[0][e]*w[0]+V[1][e]*w[1]),0)/h;fu=max(fu,-vn);for(let i=0;i<2;i++){const k=w[i]/D;for(let e=0;e<3;e++)P[i][e]+=n[e]*hon*k;/* roza y rebota */const f=roza*w[i];for(let e=0;e<3;e++){const t=P[i][e]-Q[i][e],nn=n[e]*n.reduce((m,q,z)=>m+q*(P[i][z]-Q[i][z]),0);Q[i][e]+=(t-nn)*f}if(vn<-.9&&w[i]>.2)for(let e=0;e<3;e++)Q[i][e]=Q[i][e]-n[e]*(-vn*bota*h+max(0,n.reduce((m,q,z)=>m+q*(Q[i][z]-P[i][z]),0)))}};
    const y=alt(c[0],c[2])+r;if(c[1]<y)da([0,1,0],y-c[1]);const k=choca?.(c,r);if(k)da([k[0],k[1],k[2]],k[3])}
   for(let n=0;n<2;n++){const d=[0,1,2].map(e=>P[1][e]-P[0][e]),l=hypot(...d)||1,k=(l-L)/l*.5;for(let e=0;e<3;e++){P[0][e]+=d[e]*k;P[1][e]-=d[e]*k}}
   const m=max(...P.map((p,i)=>hypot(...p.map((x,e)=>x-Q[i][e]))))/h;qu=m<.09?qu+h:0;if(qu>.22||v.t>7){v.quieta=true;break}}return fu}};return v}
/** La rama que cede: primero se queja y se va venciendo, luego cae entera girando en lo que la sujeta. D = hacia dónde sube, F = [x,z] hacia dónde cae. b.d = su dirección ahora · b.paso(dt) → true cuando se suelta · b.vb = lo deprisa que va la punta */
export function vence(D,F,L){const l=hypot(F[0],F[1])||1,f=[F[0]/l,0,F[1]/l],p=f[0]*D[0]+f[2]*D[2],e=[f[0]-p*D[0],-p*D[1],f[2]-p*D[2]],m=hypot(...e)||1;for(let i=0;i<3;i++)e[i]/=m;const b={d:[...D],a:0,w:0,t:0,L,vb:[0,0,0],paso(dt){b.t+=dt;const y=b.d[1],s=sqrt(max(0,1-y*y));b.w+=dt*14.7/L*(s+.05)*lp(.16,1,ss(.15,.75,b.t));b.a+=b.w*dt;const c=cos(b.a),q=sin(b.a);for(let i=0;i<3;i++){b.d[i]=D[i]*c+e[i]*q;b.vb[i]=(e[i]*c-D[i]*q)*b.w*L}return b.d[1]<.42}};return b}
