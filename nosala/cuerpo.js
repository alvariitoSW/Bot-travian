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
/** Esqueleto: juntas (21×3) y nombres de los huesos de la malla. */
export function esqueleto(juntas,huesos){const C=new Float32Array(juntas.flat()),nh=huesos.length,h=n=>huesos.indexOf(n);
 // de qué articulación cuelga cada hueso de la malla
 const de=n=>{const s=n.slice(-2);if(J[n]!==undefined)return J[n];if(/^pelvis/.test(n))return 0;if(n==='spine04')return 1;if(n==='spine01')return 3;if(n==='neck02')return 4;if(/^shoulder/.test(n))return J['clavicle'+s];if(/^upperarm/.test(n))return J['upperarm01'+s];if(/^lowerarm/.test(n))return J['lowerarm01'+s];if(/^upperleg/.test(n))return J['upperleg01'+s];if(/^lowerleg/.test(n))return J['lowerleg01'+s];return 0};
 const D_=huesos.map(de);
 // el retorcido del brazo se reparte a lo largo: cerca del hombro casi nada, en la muñeca todo
 const giros=[];for(const s of['.L','.R']){const H=J['upperarm01'+s],A=J['lowerarm01'+s],M=J['wrist'+s],CL=J['clavicle'+s],v=(a,b)=>nor([0,1,2].map(c=>C[b*3+c]-C[a*3+c]));
  giros.push({h:h('upperarm01'+s),a:H,ref:CL,eje:v(H,A),k:-.62},{h:h('upperarm02'+s),a:H,ref:CL,eje:v(H,A),k:-.12},{h:h('lowerarm01'+s),a:A,ref:H,eje:v(A,M),k:-.55},{h:h('lowerarm02'+s),a:A,ref:H,eje:v(A,M),k:-.12})}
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
