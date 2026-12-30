// El suelo de una isla entera. Sirve para cualquiera: recibe lo horneado (horno/isla/hornea.mjs) y dibuja solo lo que hace falta desde donde miras.
//  · El mundo se parte en casillas de 8 m con 16 × 16 cuadros; lejos, casillas de 16, 32, 64… con los mismos cuadros, más grandes. Están clavadas al mundo y sus vértices caen
//    justo en los puntos horneados: al andar, el suelo ni nada ni tiembla. Antes de pasar de un tamaño al siguiente, los vértices se deslizan hasta el dibujo del grande: ni salto ni rendija.
//  · Todas las casillas van en una sola llamada. Las que están bajo el mar o fuera de cuadro no se mandan.
//  · abreIsla() corre también en Node: de ahí salen la altura para los pies, por dónde se anda y qué se pisa.
const {max,min,hypot,sqrt,round,floor}=Math,cl=(x,a,b)=>max(a,min(b,x));
const infla=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
/** lee isla.bin → alturas y capas, con sus preguntas: alt, hierba, camino, anda, pisa */
export async function abreIsla(buf){const b=new Uint8Array(buf),L=new DataView(b.buffer,b.byteOffset).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(b.subarray(4,4+L))),d=await infla(b.subarray(4+L)),c=k=>d.subarray(I.capas[k][0],I.capas[k][0]+I.capas[k][1]),{n:N,m:M,x0:X0,z0:Z0,res:RES}=I;
 const lo=c('lo'),hi=c('hi'),K=new Int32Array(N*N),A=new Float32Array(N*N);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const v=lo[k]|hi[k]<<8,s=v&1?-(v+1>>1):v>>1;K[k]=s+(i&&j?K[k-1]+K[k-N]-K[k-N-1]:i?K[k-1]:j?K[k-N]:0);A[k]=K[k]*I.paso}
 const cam=c('cam'),anda=c('anda'),pas=c('pas'),pas2=c('pas2').map((v,k)=>v+pas[k]&255),pis=c('pis'),rui=c('rui'),e=c('lej'),lej=new Int16Array(e.slice().buffer),[cx,cz,cw,ch]=I.ciudad;
 const D={I,N,M,X0,Z0,RES,LADO:N*RES,A,cam,pas,pas2,pis,rui,lej,and:anda,ciudad:false,
  alt(x,z){const u=(x-X0)/RES,v=(z-Z0)/RES;if(!(u>=0&&v>=0&&u<N-1&&v<N-1))return-14;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*N+i,a=A[k]+(A[k+1]-A[k])*f,b=A[k+N]+(A[k+N+1]-A[k+N])*f;return a+(b-a)*g},
  hierba(x,z){const i=cl(round(x-X0),0,M-1),j=cl(round(z-Z0),0,M-1);return(D.ciudad?pas2:pas)[j*M+i]/20-1},
  camino(x,z){const i=cl(round((x-X0)/RES),0,N-1),j=cl(round((z-Z0)/RES),0,N-1);return 3-cam[j*N+i]/40},
  /** ¿se puede estar aquí? Ni pared, ni fondo del mar, ni un sitio del que no se vuelve */
  anda(x,z){const i=round((x-X0)/RES),j=round((z-Z0)/RES);return i>=0&&j>=0&&i<N&&j<N&&anda[j*N+i]===1},
  pisa(x,z){const y=D.alt(x,z);if(y<.02)return'agua';const i=cl(round(x-X0),0,M-1),j=cl(round(z-Z0),0,M-1),s=I.suelos[pis[j*M+i]];return D.camino(x,z)<1.1&&/hierba/.test(s)?'tierra':/^hierba/.test(s)?D.hierba(x,z)>.35?'hierba_alta':'hierba':s},
  /** metros de muro que asoman (0 si la ciudad no se ve todavía) */
  ruina:(x,z)=>D.ciudad?D.muros(x,z):0,/* lo que asoma, se vea ya o no */muros(x,z){const i=round((x-cx)/RES),j=round((z-cz)/RES);return i<0||j<0||i>=cw||j>=ch?0:rui[j*cw+i]/20}};return D}
// ---------- a partir de aquí, el dibujo ----------
/** las texturas del suelo y su trozo de GLSL. mapa(P) da (altura, hierba, camino, sol), igual que en loma.js; nor(P), la inclinación. sol: hacia dónde está, para la sombra de las paredes */
export function mapas(T,D,{sol=null}={}){const{N,M,A,X0,Z0,RES}=D,tx=(d,n,f,t,mip=false)=>{const q=new T.DataTexture(d,n,n,f,t);q.magFilter=T.LinearFilter;q.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;q.generateMipmaps=mip;q.needsUpdate=true;return q};
 const tA=tx(A,N,T.RedFormat,T.FloatType);tA.minFilter=tA.magFilter=T.NearestFilter;
 const n=new Uint8Array(N*N*4),c=new Uint8Array(M*M*4);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){const a=(A[i?k-1:k]-A[i<N-1?k+1:k])/(2*RES),b=(A[j?k-N:k]-A[j<N-1?k+N:k])/(2*RES),l=127/sqrt(a*a+b*b+1),u=min(M-1,i>>1),v=min(M-1,j>>1),p=v*M+u,p1=i&1&&u<M-1?p+1:p,p2=j&1&&v<M-1?M:0;n[k*4]=128+a*l;n[k*4+1]=128+b*l;n[k*4+2]=(D.pas[p]+D.pas[p1]+D.pas[p+p2]+D.pas[p1+p2])*1.5;n[k*4+3]=D.cam[k]*2}
 const tN=tx(n,N,T.RGBAFormat,T.UnsignedByteType,true);tN.anisotropy=4;
 // la sombra que dan las paredes a esta hora: desde cada punto (de dos en dos metros) se mira hacia el sol
 const m=M/2,B=new Float32Array(m*m).fill(1);if(sol){const h=hypot(sol[0],sol[2]),ux=sol[0]/h/RES,uz=sol[2]/h/RES,ta=sol[1]/h;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const y=A[j*4*N+i*4];if(y<-2)continue;let q=-1;for(let s=2.5;s<110;s+=2+s*.03){const a=i*4+ux*s|0,b=j*4+uz*s|0;if(a<0||b<0||a>=N||b>=N)break;q=max(q,(A[b*N+a]-y)/s)}B[j*m+i]=cl((ta+.03-q)/.07,0,1)}}
 for(let j=0,k=0;j<M;j++)for(let i=0;i<M;i++,k++){const u=min(m-1,i>>1),v=min(m-1,j>>1),u1=min(m-1,u+(i&1)),v1=min(m-1,v+(j&1));c[k*4]=255*(B[v*m+u]+B[v*m+u1]+B[v1*m+u]+B[v1*m+u1])/4;c[k*4+1]=D.pas2[k]*6;c[k*4+2]=D.pis[k]===1||D.pis[k]===2?255:0;c[k*4+3]=D.pis[k]===4?255:0}
 const tC=tx(c,M,T.RGBAFormat,T.UnsignedByteType,true);
 // la ciudad se enciende como una ola que sale de un punto: kC = (x, z, hasta dónde ha llegado)
 const un={tA:{value:tA},tN:{value:tN},tC:{value:tC},kC:{value:new T.Vector3(0,0,-99)}};
 const f=v=>Number.isInteger(v)?v+'.':String(v),glsl=`uniform highp sampler2D tA;uniform sampler2D tN,tC;uniform vec3 kC;const vec2 O0=vec2(${f(X0)},${f(Z0)});
float altF(vec2 P){vec2 q=clamp((P-O0)*${f(1/RES)},0.,${N-1}.-.001);ivec2 i=ivec2(q);vec2 f=q-vec2(i);return mix(mix(texelFetch(tA,i,0).r,texelFetch(tA,i+ivec2(1,0),0).r,f.x),mix(texelFetch(tA,i+ivec2(0,1),0).r,texelFetch(tA,i+ivec2(1,1),0).r,f.x),f.y);}
vec2 uvN(vec2 P){return(P-O0)*${f(1/(N*RES))}+${(.5/N).toFixed(8)};}vec2 uvC(vec2 P){return(P-O0)*${f(1/M)}+${(.5/M).toFixed(8)};}
float ola(vec2 P){return smoothstep(0.,7.,kC.z-distance(P,kC.xy));}
vec4 mapa(vec2 P){vec4 n=textureLod(tN,uvN(P),0.),c=textureLod(tC,uvC(P),0.);return vec4(altF(P),mix(n.b*2.125-1.,c.g*2.125-1.,ola(P)),smoothstep(1.05,2.3,n.a*3.1875),c.r);}
// lo mismo visto desde un punto de la pantalla, sin aguas de lejos: inclinación y (hierba, camino, arena, piedras). Es lo que pide aspecto.js
void terr(vec2 P,out vec3 N,out vec4 M){vec4 n=texture2D(tN,uvN(P)),c=texture2D(tC,uvC(P));N.xz=(n.xy*255.-128.)/127.;N.y=sqrt(max(.02,1.-dot(N.xz,N.xz)));M=vec4(mix(n.b*2.125-1.,c.g*2.125-1.,ola(P)),smoothstep(1.05,2.3,n.a*3.1875),c.b,c.a);}
`;return{un,glsl,tA,tN,tC,B,m,bytes:N*N*4+N*N*4*4/3+M*M*4*4/3}}
/** lo que el vértice del suelo tiene que hacer: pide «attribute vec4 no» (x, z, lado, nivel) y el uniforme uR (hasta dónde llega el nivel fino), y da el punto en el mundo */
export const CUADROS=16,suelo_v=`attribute vec4 no;uniform float uR;vec3 punto(){float K=${CUADROS}.;vec2 g=position.xz;float d=distance(no.xy+g*no.z,cameraPosition.xz),r=uR*exp2(no.w),k=clamp((d-r*.9)/(r*.09),0.,1.);g-=fract(g*K*.5)*2./K*k;vec2 P=no.xy+g*no.z;return vec3(P.x,altF(P),P.y);}`;
/** el suelo. mat: el material (con suelo_v dentro); uR: hasta dónde llega el nivel más fino, en metros; sube o baja la finura entera sin recompilar */
export function suelo(T,D,mat,{uR={value:32},tope=1500,agua=-.35}={}){/* menos de 24 no vale: dos tamaños vecinos dejarían de casar */const{N,A,X0,Z0,RES,LADO}=D,H=CUADROS*RES,NV=Math.log2(LADO/H)|0,P=[],I=[],K=CUADROS;for(let j=0;j<=K;j++)for(let i=0;i<=K;i++)P.push(i/K,0,j/K);for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=j*(K+1)+i,b=a+K+1;(i+j)&1?I.push(a,b,a+1,a+1,b,b+1):I.push(a,b,b+1,a,b+1,a+1)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const no=new T.InstancedBufferAttribute(new Float32Array(tope*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('no',no);g.instanceCount=0;const o=new T.Mesh(g,mat);o.frustumCulled=false;o.matrixAutoUpdate=false;
 // lo más bajo y lo más alto de cada casilla, de las pequeñas a la grande
 const py=[];{const n=N/K,a=new Float32Array(n*n*2);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let lo=1e9,hi=-1e9;for(let b=0;b<=K;b++)for(let c=0;c<=K;c++){const y=A[min(N-1,j*K+b)*N+min(N-1,i*K+c)];if(y<lo)lo=y;if(y>hi)hi=y}a[(j*n+i)*2]=lo;a[(j*n+i)*2+1]=hi}py.push(a);for(let l=1,m=n/2;l<=NV;l++,m/=2){const p=py[l-1],q=new Float32Array(m*m*2);for(let j=0;j<m;j++)for(let i=0;i<m;i++){let lo=1e9,hi=-1e9;for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){const k=((j*2+v)*m*2+i*2+u)*2;lo=min(lo,p[k]);hi=max(hi,p[k+1])}q[(j*m+i)*2]=lo;q[(j*m+i)*2+1]=hi}py.push(q)}}
 const fr=new T.Frustum(),Mx=new T.Matrix4(),caja=new T.Box3();let n=0,cx=0,cz=0;
 const ve=(l,i,j)=>{const s=H*2**l,m=N/K>>l,k=(j*m+i)*2,hi=py[l][k+1];if(hi<agua)return;const x=X0+i*s,z=Z0+j*s;caja.min.set(x,py[l][k],z);caja.max.set(x+s,hi,z+s);if(!fr.intersectsBox(caja))return;
  if(l){const dx=max(x-cx,0,cx-x-s),dz=max(z-cz,0,cz-z-s);if(hypot(dx,dz)<uR.value*2**(l-1)){for(let b=0;b<2;b++)for(let a=0;a<2;a++)ve(l-1,i*2+a,j*2+b);return}}
  if(n<tope){const a=no.array;a[n*4]=x;a[n*4+1]=z;a[n*4+2]=s;a[n*4+3]=l;n++}};
 return{o,py,get casillas(){return n},/** las casillas de ahora: [x, z, lado, nivel] */nodos:()=>Array.from({length:n},(_,i)=>Array.from(no.array.subarray(i*4,i*4+4))),elige(cam){Mx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(Mx);cx=cam.position.x;cz=cam.position.z;n=0;ve(NV,0,0);g.instanceCount=n;no.clearUpdateRanges();no.addUpdateRange(0,n*4);no.needsUpdate=true;return n}}}
/** las colinas de lejos: vienen en malla; una por colina, para no mandar las que no se ven. mat recibe position y normal */
export function lejanas(T,D,mat){const{c,na,nf}=D.I.lejos,q=D.lej,I=[];for(let k=0;k<na;k++)for(let i=0;i<nf-1;i++){const a=k*nf+i,b=(k+1)%na*nf+i;I.push(a,a+1,b,a+1,b+1,b)}return c.map((_,h)=>{const P=new Float32Array(na*nf*3);for(let i=0;i<P.length;i++)P[i]=q[h*P.length+i]/10;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,mat);o.matrixAutoUpdate=false;return o})}
