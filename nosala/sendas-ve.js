// Lo que se ve de una senda. No añade ni triángulos, ni dibujos, ni lecturas: escribe en las texturas que el suelo y la hierba ya leen (suelo.js, tN y tC), por cuadros de 8 m, y le pone un fondo a la hierba pisada (aspecto.js, tP).
//   const V=vistaSendas(M,S)  M = isla-bella · S = sendas.js · V.paso(dt,x,z) por imagen · V.todo() de golpe
import {BASE,PASO} from './trozo.js';
const {round,floor,max,min,hypot,sqrt}=Math,cl=(x,a,b)=>max(a,min(b,x)),lin=(T,x)=>{for(let i=1;i<T.length;i++)if(x<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return T[T.length-1][1]};
/** suma → cuánta hierba quita, a cuántos metros queda el camino (0,42 = en medio) y cuánto se queda tumbada */
export const VE={hierba:[[0,0],[1,.42],[3,.95],[6,1.55],[12,1.8]],camino:[[0,3],[1,2.35],[2,1.75],[3,1.32],[6,.50],[12,.42]],tumba:[[0,0],[1,.62],[3,.85],[6,1]]};
const TA=k=>Float32Array.from({length:241},(_,i)=>lin(VE[k],i/20)),tH=TA('hierba'),tC=TA('camino'),tT=TA('tumba');
export function vistaSendas(M,S,{pedreras=[],calvas=[]}={}){const D=M.IS,mp=M.mapas,B=16,{X0,Z0,G}=D,cola=new Set(),NT=256,W=4*NT,mod=(a,n)=>((a%n)+n)%n;
 const suelta=(x,z)=>{let m=0;for(const[a,b,r]of pedreras){const d=hypot(x-a,z-b)+1.6*Math.sin(x*.9+z*.4)+1.1*Math.sin(z*1.3-x*.5);m=max(m,cl((r-d)/2.2,0,1))}return m},
 /* sitios donde la hierba no llega: el suelo del callejón. [función que da de 0 a 1] */calva=(x,z)=>{let m=0;for(const f of calvas)m=max(m,f(x,z));return m};
 const mitad=(a,n)=>{const m=n>>1,o=new Uint8Array(m*m*4);for(let j=0;j<m;j++)for(let i=0;i<m;i++)for(let c=0;c<4;c++){const u=(j*2*n+i*2)*4+c;o[(j*m+i)*4+c]=(a[u]+a[u+4]+a[u+n*4]+a[u+n*4+4]+2)>>2}return o},sube=(t,a,n,x,y,l)=>{for(let i=0;i<l&&n>=1;i++){mp.parche(t,i,x,y,n,n,a);if(n===1)break;a=mitad(a,n);n>>=1;x>>=1;y>>=1}};
 const punto=(o,p,x,z,gr,i,j)=>{/* gr: de la copia gruesa, que guarda un punto cada dos metros */const e=gr?2:.5,a=(D.alt(x-e,z)-D.alt(x+e,z))/(2*e),b=(D.alt(x,z-e)-D.alt(x,z+e))/(2*e),l=127/sqrt(a*a+b*b+1);let s=0;if(gr){for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)s=max(s,S.lee(i*4+u,j*4+v))}else s=S.lee(i,j);const su=suelta(x,z),ca=calva(x,z),h=G_('pas',x,z)*6-round(120*max(tH[s],1.5*su,2.2*ca)),c=max(G_('cam',x,z),(3-tC[s])*40*(1-.8*ca))*2;o[p]=128+a*l;o[p+1]=128+b*l;o[p+2]=cl(h,0,255);o[p+3]=cl(c,0,240)},
 G_=(k,x,z)=>k==='pas'?(D.capa(k,x-.25,z-.25,128)+D.capa(k,x+.25,z+.25,128))/2:D.capa(k,x,z,NT);
 const pinta=k=>{const bi=k%4096,bj=floor(k/4096),i0=bi*B,j0=bj*B,ti=floor(i0/NT),tj=floor(j0/NT);if(ti<0||tj<0||ti>=D.nx||tj>=D.nz)return;
  if(mp.puesto[mod(tj,4)*4+mod(ti,4)]===tj*D.nx+ti&&D.T[tj*D.nx+ti]){const o=new Uint8Array(B*B*4);for(let j=0;j<B;j++)for(let i=0;i<B;i++)punto(o,(j*B+i)*4,X0+(i0+i)*.5,Z0+(j0+j)*.5,false,i0+i,j0+j);sube('n',o,B,mod(i0,W),mod(j0,W),6);
   if(pedreras.length||calvas.length){let hay=false;const m=B/2,q=new Uint8Array(m*m*4);for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=X0+i0*.5+i,z=Z0+j0*.5+j,p=(j*m+i)*4,s=D.capa('pis',x,z,128),su=max(suelta(x,z),calva(x,z)*.7);if(su>0)hay=true;q[p]=cl(D.capa('pas2',x,z,128)*6-200*su,0,255);q[p+1]=s===1||s===2?255:0;q[p+2]=max(s===4?255:0,255*su);q[p+3]=cl(-D.alt(x,z)/14,0,1)*255}if(hay)sube('c',q,m,mod(i0/2,W/2),mod(j0/2,W/2),5)}}
  {const m=B/4,o=new Uint8Array(m*m*4);for(let j=0;j<m;j++)for(let i=0;i<m;i++)punto(o,(j*m+i)*4,X0+(i0+i*4)*.5,Z0+(j0+j*4)*.5,true,i0/4+i,j0/4+j);sube('ng',o,m,i0/4,j0/4,3)}};
 // lo que ya estaba sembrado en un trozo se pone cuando el trozo llega a la tarjeta
 const zonas=[];for(const[x,z,r]of pedreras)zonas.push([x,z,r+3]);const deTrozo=(i,j)=>{for(let b=0;b<16;b++)for(let a=0;a<16;a++){const k=(j*16+b)*4096+i*16+a;if(S.M.has(k)||deZona.has(k))cola.add(k)}},deZona=new Set();
 const zona=(x,z,r)=>{for(let b=floor((z-r-Z0)/8);b<=floor((z+r-Z0)/8);b++)for(let a=floor((x-r-X0)/8);a<=floor((x+r-X0)/8);a++){deZona.add(b*4096+a);cola.add(b*4096+a)}};for(const q of zonas)zona(...q);
 mp.alPoner=k=>deTrozo(k%D.nx,floor(k/D.nx));for(const k of S.M.keys())cola.add(k);S.sucio.clear();
 const H=M.As.huella,{PN,PL}=H,pa=PL/PN;let fila=0,t=0,n=0;const filas=(x,z,m)=>{for(let q=0;q<m;q++){const j=fila;fila=(fila+1)%PN;let zz=(j+.5)*pa;zz+=round((z-zz)/PL)*PL;for(let i=0;i<PN;i++){let xx=(i+.5)*pa;xx+=round((x-xx)/PL)*PL;H.fondo[j*PN+i]=255*tT[min(240,round(S.suma(xx,zz)*20))]}}};
 return{suelta,zona,pend:()=>cola.size,filas,/** por imagen: como mucho dos cuadros */paso(dt,x,z){t+=dt;n=0;filas(x,z,8);if(t>.6){t=0;for(const k of S.sucio)cola.add(k);S.sucio.clear()}for(const k of cola){pinta(k);cola.delete(k);if(++n>=2)break}},
  todo(x,z){for(const k of S.sucio)cola.add(k);S.sucio.clear();for(const k of cola)pinta(k);const c=cola.size;cola.clear();if(x!==undefined)filas(x,z,PN);return c}}}
