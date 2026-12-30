// El mundo de trepar cuando la piedra no son cajas sino una función de distancia (la talla del Sentado): las mismas preguntas que contesta mundo() en trepa.js.
// Solo números: corre también en Node.
import {RIEL,prepara} from './trepa.js';
const {hypot,min,max,abs,cos,sin,PI,floor}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x));
/** la distancia, guardada en una rejilla de paso «r» que se llena según hace falta: preguntar cuesta diez veces menos */
export function rejilla(piedra,[x0,x1,y0,y1,z0,z1],r=.12){const nx=floor((x1-x0)/r)+2,ny=floor((y1-y0)/r)+2,nz=floor((z1-z0)/r)+2,B=16,bx=Math.ceil(nx/B),by=Math.ceil(ny/B),bz=Math.ceil(nz/B),bl=new Array(bx*by*bz);
 const v=(i,j,k)=>{const n=((k>>4)*by+(j>>4))*bx+(i>>4),b=bl[n]??=new Float32Array(B*B*B).fill(NaN),q=((k&15)*B+(j&15))*B+(i&15);let d=b[q];if(d!==d)d=b[q]=piedra([x0+i*r,y0+j*r,z0+k*r]);return d};
 return p=>{const a=(p[0]-x0)/r,b=(p[1]-y0)/r,c=(p[2]-z0)/r;if(a<0||b<0||c<0||a>=nx-2||b>=ny-2||c>=nz-2)return piedra(p);const i=floor(a),j=floor(b),k=floor(c),u=a-i,w=b-j,t=c-k,A=(y,z)=>v(i,y,z)*(1-u)+v(i+1,y,z)*u;return(A(j,k)*(1-w)+A(j+1,k)*w)*(1-t)+(A(j,k+1)*(1-w)+A(j+1,k+1)*w)*t}}
/** d(p) = distancia; H = agarres; R = descansos; mas = suelo por debajo de todo; quita(p) = piezas que se abren (puertas): distancia de lo que hoy está puesto */
export function mundoPiedra({d:d0,H,R,fondo=-60,puestas=()=>99}){const d=p=>min(d0(p),puestas(p)),HH=prepara(H),ME=.012;
 const baja=(x,z,y,L)=>{/* cae desde y hasta tocar */let q=y,n=0;while(y-q<L&&n++<70){const e=d([x,q,z]);if(e<ME)return q;q-=max(.02,e*.92)}return null};
 const W={S:[],H:HH.filter(h=>!RIEL.includes(h.tipo)),RI:HH.filter(h=>RIEL.includes(h.tipo)),R,d,y:0,t:0,mueve(t){W.t=t;for(const h of W.H)h.anima?.(h,t)},
  alt(x,z,y=W.y){let q=y+.45;if(d([x,q,z])<.03){q=y+.2;if(d([x,q,z])<.03)return y+.6}const h=baja(x,z,q,40);return h===null?fondo:h},
  ocupa(x,z,r=.28,y=W.y){return d([x,y+.62,z])<r*.85||d([x,y+1.05,z])<r||d([x,y+1.52,z])<r*.85},
  /** si el cuerpo ha quedado metido en la piedra (al bajar un escalón alto), lo que hay que apartarlo */
  saca(x,z,y=W.y,r=.29){for(let k=0;k<6;k++){let m=null,md=0;for(const h of[.62,1.05,1.52]){const e=(h===1.05?r:r*.86)-d([x,y+h,z]);if(e>md){md=e;m=h}}if(m===null)break;const g=[d([x+.05,y+m,z])-d([x-.05,y+m,z]),d([x,y+m,z+.05])-d([x,y+m,z-.05])],l=hypot(...g);if(l<1e-4)break;const q=min(md+.004,.10);x+=g[0]/l*q;z+=g[1]/l*q}return[x,z]},
  apoyo(x,z,y=W.y,L=.92){let n=0;for(let k=0;k<8;k++){const X=x+.13*cos(k*PI/4),Z=z+.13*sin(k*PI/4);if(baja(X,Z,y+.4,L)!==null)n++}return n},
  dentro(x,y,z,m=0){return d([x,y,z])<m*.6?{q:'piedra'}:null},
  rayo(p,v,L){let t=0;for(let n=0;n<60&&t<L;n++){const e=d([p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t]);if(e<.008)return t;t+=max(.012,e*.9)}return null},
  /** hacia dónde sale la piedra en p */
  norma(p,e=.05){const g=[0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return d(a)-d(b)}),l=hypot(...g)||1;return g.map(x=>x/l)},
  ...caminos};return W}
import {caminos} from './trepa.js';
/** una pared rugosa por la que se trepa libre: se siembra de apoyos pequeños pegados a la piedra. e = {a,b,c,d (esquinas: a abajo izq., b abajo der., c arriba der., d arriba izq.), n} */
export function siembra(e,d,{alto=.50,ancho=.62}={}){const L=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),D=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nv=max(1,Math.round(D(e.a,e.d)/alto)),nu=max(1,Math.round(D(e.a,e.b)/ancho)),o=[],ha=(i,j)=>{const s=sin(i*127.1+j*311.7+7)*43758.5;return s-floor(s)};
 for(let j=0;j<=nv;j++)for(let i=0;i<(nu>1?nu+(j%2?0:1):1);i++){const u=cl((i+(j%2&&nu>1?.5:0)+(ha(i,j)-.5)*.3)/max(1,nu)),v=cl(j/nv+(ha(j,i+9)-.5)*.12/nv*2),p=L(L(e.a,e.b,u),L(e.d,e.c,u),v);let n=e.n.length===3?[e.n[0],e.n[2]]:e.n,l=hypot(...n);n=[n[0]/l,n[1]/l];
  // se pega a la piedra: desde fuera hacia dentro
  let t=-.8,ok=false;for(let k=0;k<40&&t<1;k++){const q=d([p[0]-n[0]*t,p[1],p[2]-n[1]*t]);if(q<.01){ok=true;break}t+=max(.015,q*.9)}if(!ok)continue;const c=[p[0]-n[0]*(t-.02),p[1],p[2]-n[1]*(t-.02)],r=[n[1],-n[0]];o.push({a:[c[0]-r[0]*.24,c[1]+(ha(i,j+3)-.5)*.10,c[2]-r[1]*.24],b:[c[0]+r[0]*.24,c[1]+(ha(i+5,j)-.5)*.10,c[2]+r[1]*.24],n,relieve:true,de:e.id})}return o}
