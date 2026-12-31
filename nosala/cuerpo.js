// El cuerpo: de los giros de 21 articulaciones a las matrices de los huesos de la malla. Sin dibujar nada.
// Los giros son «desde el reposo»: identidad = el soldado tal como está modelado.
export const ART=['root','spine05','spine03','spine02','neck01','neck03','head','clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','clavicle.R','upperarm01.R','lowerarm01.R','wrist.R','upperleg01.L','lowerleg01.L','foot.L','upperleg01.R','lowerleg01.R','foot.R'];
export const PA=[-1,0,1,2,3,4,5,3,7,8,9,3,11,12,13,0,15,16,0,18,19],NJ=21;export const J=Object.fromEntries(ART.map((a,i)=>[a,i]));
// cuaterniones sueltos en vectores planos: (x,y,z,w) desde la casilla i
export const qmul=(o,k,a,i,b,j)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz};
export const qinv=(o,k,a,i)=>{o[k]=-a[i];o[k+1]=-a[i+1];o[k+2]=-a[i+2];o[k+3]=a[i+3]};
export const qnor=(a,i)=>{const l=1/(Math.hypot(a[i],a[i+1],a[i+2],a[i+3])||1);a[i]*=l;a[i+1]*=l;a[i+2]*=l;a[i+3]*=l};
export const qrot=(o,k,q,i,x,y,z)=>{const a=q[i],b=q[i+1],c=q[i+2],w=q[i+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[k]=x+w*tx+b*tz-c*ty;o[k+1]=y+w*ty+c*tx-a*tz;o[k+2]=z+w*tz+a*ty-b*tx};
export const qeje=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
// giro más corto que lleva la dirección a a la b (unitarias)
export const qde=(a,b)=>{const q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+a[0]*b[0]+a[1]*b[1]+a[2]*b[2]];if(q[3]<1e-5)return[1,0,0,0];qnor(q,0);return q};
export const slerp=(o,k,a,i,b,j,t)=>{let d=a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3];const s=d<0?-1:1;for(let c=0;c<4;c++)o[k+c]=a[i+c]*(1-t)+b[j+c]*t*s;qnor(o,k)};
const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
// ---- llevar una mano a un sitio del cuerpo ----
const cru=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],baseq=(a,b,c,d)=>{/* giro que lleva los ejes (a, b) a los (c, d); b y d, a escuadra de a y c */const e=cru(a,b),f=cru(c,d),m=(i,j)=>c[i]*a[j]+d[i]*b[j]+f[i]*e[j],t=m(0,0)+m(1,1)+m(2,2),q=[0,0,0,0];if(t>0){const s=Math.sqrt(t+1)*2;q[3]=s/4;q[0]=(m(2,1)-m(1,2))/s;q[1]=(m(0,2)-m(2,0))/s;q[2]=(m(1,0)-m(0,1))/s}else{const i=m(0,0)>m(1,1)&&m(0,0)>m(2,2)?0:m(1,1)>m(2,2)?1:2,j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(1+m(i,i)-m(j,j)-m(k,k))*2;q[i]=s/4;q[3]=(m(k,j)-m(j,k))/s;q[j]=(m(j,i)+m(i,j))/s;q[k]=(m(k,i)+m(i,k))/s}qnor(q,0);return q},esc=(a,b)=>{const k=pto(a,b);return nor([b[0]-a[0]*k,b[1]-a[1]*k,b[2]-a[2]*k])};
/** dedos y palma de la mano izquierda en reposo (dedos.js, H.fd y H.pal); la derecha, su espejo */
const FD=nor([.552,-.415,.723]),PAL=esc(FD,[-.688,-.717,.114]);
/** Los giros locales del brazo l para que la muñeca llegue a m y la mano mire a donde se dice. Todo contado desde la cadera, en el cuerpo en reposo, y con «lado» hacia fuera: así un brazo es el espejo del otro aunque no midan lo mismo.
 *  m = [lado, alto, delante] de la muñeca · codo = hacia dónde sale el codo · fd = hacia dónde van los dedos · pal = hacia dónde mira la palma. Devuelve [brazo, antebrazo, muñeca]
 *  en = desde dónde se cuenta, si no es desde la cadera: 'cabeza' (m, fd y pal giran con ella) u 'hombro' (a plomo, por doblado que vaya el cuerpo) */
export function alcanza(C,L,l,{m,codo,fd,pal,en}){const s=l==='L'?1:-1,H=J['upperarm01.'+l],A=J['lowerarm01.'+l],M=J['wrist.'+l],es=v=>[v[0]*s,v[1],v[2]],c=j=>[C[j*3],C[j*3+1],C[j*3+2]],men=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],ej=c(0)[0];
 let Q=[0,0,0,1],X=c(0),pj=0;const v=[0,0,0];for(const j of[1,2,3,J['clavicle.'+l],H]){qrot(v,0,Q,0,...men(c(j),c(pj)));X=[X[0]+v[0],X[1]+v[1],X[2]+v[2]];if(j!==H)qmul(Q,0,Q,0,L,j*4);pj=j}
 let T=[ej+m[0]*s,m[1],m[2]];if(en){let O=X,q=[0,0,0,1];const gi=a=>{const o=[0,0,0];qrot(o,0,q,0,...es(a));return o};if(en==='hombro'){qinv(q,0,L,0);codo=es(gi(codo))}else{O=c(0);let p=0;for(const j of[1,2,3,4,5,6]){qrot(v,0,q,0,...men(c(j),c(p)));O=[O[0]+v[0],O[1]+v[1],O[2]+v[2]];qmul(q,0,q,0,L,j*4);p=j}}
  /* la cara no está justo encima del cuello: 13 mm hacia su izquierda */const d=gi(en==='cabeza'?[m[0]+.013*s,m[1],m[2]]:m);T=[O[0]+d[0],O[1]+d[1],O[2]+d[2]];fd=es(gi(fd));pal=es(gi(pal))}
 const u0=men(c(A),c(H)),f0=men(c(M),c(A)),a=Math.hypot(...u0),b=Math.hypot(...f0),h0=nor(cru(u0,f0)),d=men(T,X),D=Math.min(Math.hypot(...d),(a+b)*.995),n=nor(d),k=esc(n,es(codo)),x=(a*a-b*b+D*D)/(2*D),y=Math.sqrt(Math.max(1e-6,a*a-x*x)),u1=nor([n[0]*x+k[0]*y,n[1]*x+k[1]*y,n[2]*x+k[2]*y]),f1=nor([n[0]*(D-x)-k[0]*y,n[1]*(D-x)-k[1]*y,n[2]*(D-x)-k[2]*y]),h1=nor(cru(u1,f1));
 const qu=baseq(nor(u0),h0,u1,h1),qa=baseq(nor(f0),h0,f1,h1),e=nor(es(fd)),qm=baseq(es(FD),es(PAL),e,esc(e,es(pal))),i=[0,0,0,1],r=[0,0,0,1],o=[];
 // lo que gira la mano sobre el eje del antebrazo lo gira el antebrazo entero, no la muñeca
 qinv(i,0,qa,0);qmul(r,0,qm,0,i,0);let g=2*Math.atan2(r[0]*f1[0]+r[1]*f1[1]+r[2]*f1[2],r[3]);if(g>Math.PI)g-=2*Math.PI;if(g<-Math.PI)g+=2*Math.PI;qmul(qa,0,qeje(...f1,g),0,qa,0);
 const loc=(q,p)=>{const z=[0,0,0,1];qinv(z,0,p,0);qmul(z,0,z,0,q,0);qnor(z,0);o.push(z)};loc(qu,Q);loc(qa,qu);loc(qm,qa);return o}
/** El hombro acompaña al brazo: al subirlo sube la clavícula, unos 34 grados con el brazo arriba del todo, y al echarlo hacia delante se adelanta. La mano no se mueve de donde estaba ni cambia de giro: lo pone el codo. Cambia los giros locales L. k = cuánto, de 0 a 1 */
const sua=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},qT=[0,0,0,1],Qh=[0,0,0,1],Qa=[0,0,0,1],Qm=[0,0,0,1],Qn=[0,0,0,1],vt=[0,0,0];
export function escapula(C,L,k=1){for(const l of['L','R']){const s=l==='L'?1:-1,K=J['clavicle.'+l],H=J['upperarm01.'+l],A=J['lowerarm01.'+l],M=J['wrist.'+l],dif=(a,b)=>[C[a*3]-C[b*3],C[a*3+1]-C[b*3+1],C[a*3+2]-C[b*3+2]],gi=(q,v)=>{qrot(vt,0,q,0,...v);return[...vt]},mas=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],men=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  // todo visto desde el pecho
  qmul(Qh,0,L,K*4,L,H*4);qmul(Qa,0,Qh,0,L,A*4);qmul(Qm,0,Qa,0,L,M*4);const kh=dif(H,K),h=gi(L.subarray?L.subarray(K*4,K*4+4):L.slice(K*4,K*4+4),kh),u=gi(Qh,dif(A,H)),f=gi(Qa,dif(M,A)),a=Math.hypot(...u),b=Math.hypot(...f),d=nor(u),t=Math.acos(Math.max(-1,Math.min(1,-d[1])))*180/Math.PI,up=34*k*sua(28,165,t),at=18*k*sua(60,170,t),pro=13*k*sua(.45,1,d[2])*sua(20,60,t);if(up+pro<.05)continue;
  const G=Math.PI/180;qmul(Qn,0,qeje(0,1,0,-pro*s*G),0,qeje(0,0,1,up*s*G),0);qmul(Qn,0,Qn,0,qeje(...nor(kh),-at*s*G),0);qmul(Qn,0,Qn,0,L,K*4);qnor(Qn,0);const h1=gi(Qn,kh),m=men(mas(h,mas(u,f)),h1),D=Math.min(Math.hypot(...m),(a+b)*.998),n=nor(m);
  // el codo, hacia el lado al que ya doblaba
  let e=men(mas(h,u),h1);const p=pto(e,n);e=e.map((x,i)=>x-n[i]*p);const le=Math.hypot(...e);if(le<1e-5)continue;e=e.map(x=>x/le);const x=(a*a-b*b+D*D)/(2*D),y=Math.sqrt(Math.max(0,a*a-x*x)),u1=[0,1,2].map(i=>n[i]*x+e[i]*y),f1=[0,1,2].map(i=>n[i]*D-u1[i]);
  qmul(Qh,0,qde(d,nor(u1)),0,Qh,0);qmul(Qa,0,qde(nor(f),nor(f1)),0,Qa,0);for(let i=0;i<4;i++)L[K*4+i]=Qn[i];qinv(qT,0,Qn,0);qmul(L,H*4,qT,0,Qh,0);qinv(qT,0,Qh,0);qmul(L,A*4,qT,0,Qa,0);qinv(qT,0,Qa,0);qmul(L,M*4,qT,0,Qm,0);for(const j of[H,A,M])qnor(L,j*4)}return L}
/** Esqueleto: juntas (21×3) y nombres de los huesos de la malla. */
export function esqueleto(juntas,huesos){const C=new Float32Array(juntas.flat()),nh=huesos.length,h=n=>huesos.indexOf(n);
 // de qué articulación cuelga cada hueso de la malla
 const de=n=>{const s=n.slice(-2);if(J[n]!==undefined)return J[n];if(/^pelvis/.test(n))return 0;if(n==='spine04')return 1;if(n==='spine01')return 3;if(n==='neck02')return 4;if(/^shoulder/.test(n))return J['clavicle'+s];if(/^upperarm/.test(n))return J['upperarm01'+s];if(/^lowerarm/.test(n))return J['lowerarm01'+s];if(/^upperleg/.test(n))return J['upperleg01'+s];if(/^lowerleg/.test(n))return J['lowerleg01'+s];return 0};
 const D_=huesos.map(de);
 // el retorcido del brazo se reparte a lo largo: cerca del hombro casi nada, en la muñeca todo
 const giros=[];for(const s of['.L','.R']){const H=J['upperarm01'+s],A=J['lowerarm01'+s],M=J['wrist'+s],CL=J['clavicle'+s],v=(a,b)=>nor([0,1,2].map(c=>C[b*3+c]-C[a*3+c]));
  giros.push({h:h('upperarm01'+s),a:H,ref:CL,eje:v(H,A),k:-.62},{h:h('upperarm02'+s),a:H,ref:CL,eje:v(H,A),k:-.12},{h:h('lowerarm01'+s),a:A,ref:H,eje:v(A,M),k:-.82},{h:h('lowerarm02'+s),a:A,ref:H,eje:v(A,M),k:-.38})}
 for(const s of['.L','.R']){const H=J['upperleg01'+s],R=J['lowerleg01'+s];giros.push({h:h('upperleg01'+s),a:H,ref:0,eje:nor([0,1,2].map(c=>C[R*3+c]-C[H*3+c])),k:-.5})}
 const E={C,nh,huesos,h,
  /** giros de mundo G (21×4) y sitios X (21×3), desde los locales L y la cadera (x,y,z) */
  fk(L,x,y,z,G,X){for(let c=0;c<4;c++)G[c]=L[c];X[0]=x;X[1]=y;X[2]=z;for(let j=1;j<NJ;j++){const p=PA[j];qmul(G,j*4,G,p*4,L,j*4);qrot(X,j*3,G,p*4,C[j*3]-C[p*3],C[j*3+1]-C[p*3+1],C[j*3+2]-C[p*3+2]);X[j*3]+=X[p*3];X[j*3+1]+=X[p*3+1];X[j*3+2]+=X[p*3+2]}},
  /** matrices 3×4 de los huesos de la malla, en M desde la casilla o */
  matrices(G,X,M,o=0){const t=[0,0,0];const pon=(b,q,i,a)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],m=o+b*12;M[m]=1-2*(y*y+z*z);M[m+1]=2*(x*y-z*w);M[m+2]=2*(x*z+y*w);M[m+4]=2*(x*y+z*w);M[m+5]=1-2*(x*x+z*z);M[m+6]=2*(y*z-x*w);M[m+8]=2*(x*z-y*w);M[m+9]=2*(y*z+x*w);M[m+10]=1-2*(x*x+y*y);const cx=C[a*3],cy=C[a*3+1],cz=C[a*3+2];M[m+3]=X[a*3]-(M[m]*cx+M[m+1]*cy+M[m+2]*cz);M[m+7]=X[a*3+1]-(M[m+4]*cx+M[m+5]*cy+M[m+6]*cz);M[m+11]=X[a*3+2]-(M[m+8]*cx+M[m+9]*cy+M[m+10]*cz)};
   for(let b=0;b<nh;b++)pon(b,G,D_[b]*4,D_[b]);
   // la mano del escudo va firme con el antebrazo: agarra el asa
   {const w=h('wrist.L');if(w>=0&&E.asa)pon(w,G,J['lowerarm01.L']*4,J['lowerarm01.L'])}
   const r=[0,0,0,1],q=[0,0,0,1];for(const g of giros){if(g.h<0)continue;qinv(r,0,G,g.ref*4);qmul(r,0,r,0,G,g.a*4);let an=2*Math.atan2(r[0]*g.eje[0]+r[1]*g.eje[1]+r[2]*g.eje[2],r[3]);if(an>Math.PI)an-=2*Math.PI;if(an<-Math.PI)an+=2*Math.PI;const e=qeje(...g.eje,an*g.k);qmul(q,0,G,g.a*4,e,0);pon(g.h,q,0,g.a)}}};
 return E}
/** el hueso de los dedos de un pie: el del pie, doblado «an» radianes hacia arriba por la bisagra b (mov.js). Lee la matriz del pie en M desde f y escribe en Z desde o */
export function dedosPie(M,f,b,an,Z,o){const q=qeje(...b.eje,-an),x=q[0],y=q[1],z=q[2],w=q[3],R=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],t=[0,1,2].map(i=>b.o[i]-R[i*3]*b.o[0]-R[i*3+1]*b.o[1]-R[i*3+2]*b.o[2]);
 for(let i=0;i<3;i++){const a=f+i*4,k=o+i*4;for(let j=0;j<3;j++)Z[k+j]=M[a]*R[j]+M[a+1]*R[3+j]+M[a+2]*R[6+j];Z[k+3]=M[a]*t[0]+M[a+1]*t[1]+M[a+2]*t[2]+M[a+3]}}
/** reparte los puntos de delante del pie entre el hueso del pie y el de los dedos. de = [[hueso del pie, hueso nuevo, bisagra]…]. Cambia I y W donde toque */
export function calza(P,I,W,de){let n=0;for(let v=0;v<P.length/3;v++)for(const[f,d,b]of de){let c=-1;for(let k=0;k<4;k++)if(I[v*4+k]===f&&W[v*4+k]>0)c=k;if(c<0)continue;const u=(P[v*3]-b.o[0])*b.va[0]+(P[v*3+2]-b.o[2])*b.va[2],x=Math.max(0,Math.min(1,(u+.012)/.026)),w=x*x*(3-2*x);if(w<=0||P[v*3+1]>.09)continue;const t=W[v*4+c],m=Math.round(t*w);if(m>=t){I[v*4+c]=d;n++;continue}let k=0;for(let q=0;q<4;q++)if(q!==c&&(k===c||W[v*4+q]<W[v*4+k]))k=q;if(k===c)k=(c+1)%4;W[v*4+c]=t-m+W[v*4+k];I[v*4+k]=d;W[v*4+k]=m;n++}return n}
