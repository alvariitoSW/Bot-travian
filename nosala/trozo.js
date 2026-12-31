// Un trozo de mundo: 128 × 128 m. Cómo se guarda y cómo se abre. Lo usan el obrero (otro hilo), la página cuando no hay obrero, el horno y las pruebas. No toca la pantalla.
//  · Alturas cada medio metro, en centímetros; camino y por dónde se anda, cada medio metro; pasto, pasto con la ciudad a la vista y qué se pisa, cada metro.
//  · Las alturas traen una fila de más por un lado y dos por el otro: así un trozo sabe su inclinación y contesta en su borde sin preguntar al vecino.
//  · monta() es un generador: de una sentada en el obrero, o a raciones de un par de milisegundos en la página.
const {min,max,round,sqrt}=Math;
export const LT=128,RES=.5,NT=256,NA=259,NM=128,PASO=.01,BASE=-20,CEL=16,NIV_N=6,NIV_C=5; // LT: lado · NT, NM: puntos por lado a .5 y a 1 m · CEL: casillas de hierba de 8 m por lado · NIV: reducciones de cada textura
const TAM={lo:NA*NA,hi:NA*NA,cam:NT*NT,and:NT*NT,pas:NM*NM,pas2:NM*NM,pis:NM*NM,rui:NT*NT};export const CAPAS=Object.keys(TAM);
const zz=v=>v<0?-2*v-1:2*v,dz=v=>v&1?-(v+1>>1):v>>1;
/** alturas (enteros) → dos capas de restos: lo que cada una se aparta de lo que dirían sus tres vecinas. Casi todo son ceros y unos */
export const restos=(k,w,h)=>{const lo=new Uint8Array(w*h),hi=new Uint8Array(w*h);for(let j=0,q=0;j<h;j++)for(let i=0;i<w;i++,q++){const v=zz(k[q]-(i&&j?k[q-1]+k[q-w]-k[q-w-1]:i?k[q-1]:j?k[q-w]:0));lo[q]=v&255;hi[q]=v>>8}return[lo,hi]};
/** y al revés: restos → alturas en centímetros sobre BASE (así caben en 16 bits sin signo, que es como van a la tarjeta) */
export function* alturas(lo,hi,w,h){const A=new Uint16Array(w*h),b=round(-BASE/PASO);let a=new Int32Array(w),c=new Int32Array(w);for(let j=0,q=0;j<h;j++){let iz=0,di=0;for(let i=0;i<w;i++,q++){const v=dz(lo[q]|hi[q]<<8)+(j?i?iz+c[i]-di:c[i]:iz);di=c[i];a[i]=iz=v;A[q]=v+b}[a,c]=[c,a];if(j%64===63)yield}return A}
const uno=b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer().then(a=>new Uint8Array(a));
/** descomprime un trozo (o cualquier archivo nuestro): va por su cuenta, sin parar la página */
export const infla=uno;
export const parte=(d,ciudad)=>{const c={};let p=0;for(const k of CAPAS){if(k==='rui'&&!ciudad)break;c[k]=d.subarray(p,p+=TAM[k])}if(p!==d.length)throw new Error('trozo mal cortado');return c};
/** la mitad de grande, por medias: para que de lejos no haga aguas */
const mitad=(a,p,n,q)=>{const m=n>>1;for(let j=0;j<m;j++)for(let i=0;i<m;i++)for(let c=0;c<4;c++){const u=p+((j*2*n+i*2)*4+c);a[q+(j*m+i)*4+c]=(a[u]+a[u+4]+a[u+n*4]+a[u+n*4+4]+2)>>2}};
export const pesos=(n,niv)=>{let t=0;for(let l=0;l<niv;l++)t+=(n>>l)**2*4;return t};
/** d: lo descomprimido. Devuelve lo que se queda en memoria (A, cam, and, pas, pas2, pis, rui, cel) y lo que va a la tarjeta y se suelta (n, c) */
export function* monta(d,ciudad){const q=parte(d,ciudad),A=yield*alturas(q.lo,q.hi,NA,NA),pas2=q.pas2.slice();for(let k=0;k<pas2.length;k++)pas2[k]=pas2[k]+q.pas[k]&255;yield;return yield*arma({A,cam:q.cam.slice(),and:q.and.slice(),pas:q.pas.slice(),pas2,pis:q.pis.slice(),rui:q.rui?q.rui.slice():null})}
/** lo mismo, sacado de la copia gruesa: para alta mar, que no tiene trozo, y para cuando uno no llega a tiempo. G: la copia gruesa; u, v: qué trozo */
export function* deGruesa(G,u,v){const A=new Uint16Array(NA*NA),{w,h}=G,ci=(a,b)=>max(0,min(b-1,a));for(let j=0;j<NA;j++){const z=v*NT+j-1,z0=z>>2,f=(z&3)/4,b0=ci(z0,h)*w,b1=ci(z0+1,h)*w;for(let i=0;i<NA;i++){const x=u*NT+i-1,x0=x>>2,g=(x&3)/4,a0=ci(x0,w),a1=ci(x0+1,w),p=G.A[b0+a0]*(1-g)+G.A[b0+a1]*g,q=G.A[b1+a0]*(1-g)+G.A[b1+a1]*g;A[j*NA+i]=p*(1-f)+q*f+.5}if(j%64===63)yield}
 const c=(a,n,s)=>{const o=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++)o[j*n+i]=a[ci((v*n+j)>>s,h)*w+ci((u*n+i)>>s,w)];return o};const o={A,rui:null};for(const[k,n,s]of[['cam',NT,2],['and',NT,2],['pas',NM,1],['pas2',NM,1],['pis',NM,1]]){o[k]=c(G[k],n,s);yield}return yield*arma(o)}
function* arma(o){const{A,cam,pas,pas2,pis,rui}=o,n=new Uint8Array(pesos(NT,NIV_N)),c=new Uint8Array(pesos(NM,NIV_C)),e=PASO/(2*RES);
 for(let j=0,k=0;j<NT;j++){const v=min(NM-1,j>>1),v1=min(NM-1,v+(j&1));for(let i=0;i<NT;i++,k+=4){const o=(j+1)*NA+i+1,a=(A[o-1]-A[o+1])*e,b=(A[o-NA]-A[o+NA])*e,l=127/sqrt(a*a+b*b+1),u=min(NM-1,i>>1),u1=min(NM-1,u+(i&1));n[k]=128+a*l;n[k+1]=128+b*l;n[k+2]=(pas[v*NM+u]+pas[v*NM+u1]+pas[v1*NM+u]+pas[v1*NM+u1])*1.5;n[k+3]=cam[j*NT+i]*2}if(j%32===31)yield}
 for(let k=0,p=0;k<NM*NM;k++,p+=4){const s=pis[k];c[p]=pas2[k]*6;c[p+1]=s===1||s===2?255:0;c[p+2]=s===4?255:0;/* hondura: 14 m → 255 */c[p+3]=max(0,min(255,-(A[((k/NM|0)*2+1)*NA+k%NM*2+1]*PASO+BASE)*18.2))}yield;
 for(let l=1,p=0,w=NT;l<NIV_N;l++){const s=p+w*w*4;mitad(n,p,w,s);p=s;w>>=1;yield}for(let l=1,p=0,w=NM;l<NIV_C;l++){const s=p+w*w*4;mitad(c,p,w,s);p=s;w>>=1}yield;
 // las casillas de hierba: cuánta hay (sin ciudad y con ella) y entre qué alturas
 const cel=new Float32Array(CEL*CEL*4);for(let j=0;j<CEL;j++)for(let i=0;i<CEL;i++){let g=-1,g2=-1,lo=1e9,hi=-1e9;for(let b=0;b<=8;b++)for(let a=0;a<=8;a++){const u=i*8+a,v=j*8+b,m=min(NM-1,v)*NM+min(NM-1,u),h=pas[m]/20-1,h2=pas2[m]/20-1;if(h>g)g=h;if(h2>g2)g2=h2;if(h>-.35||h2>-.35){const y=A[(v*2+1)*NA+u*2+1]*PASO+BASE;if(y<lo)lo=y;if(y>hi)hi=y}}cel.set([g,g2,lo,hi],(j*CEL+i)*4)}
 return Object.assign(o,{cel,n,c})}
/** de una sentada */
export const deUna=g=>{let r=g.next();while(!r.done)r=g.next();return r.value};
/** todo seguido: del archivo al trozo montado */
export const abreTrozo=async(b,ciudad)=>deUna(monta(await uno(b),ciudad));
// ---------- la copia gruesa: el mundo entero cada dos metros ----------
/** horizonte: desde cada punto (de 4 en 4 m), lo alto que asoma el terreno en ocho direcciones (0 = +x, y girando hacia +z), como tangente entre 0 y 2. Con esto el sol se mueve y la sombra de las paredes va detrás, sin volver a calcular nada */
export function* horizonte(A,w,h,res,ciego=0){const W=w>>1,H=h>>1,a=new Uint8Array(W*H*4),b=new Uint8Array(W*H*4),D=[];for(let q=0;q<8;q++){const c=Math.cos(q*Math.PI/4),s=Math.sin(q*Math.PI/4),L=[];for(let r=5;r<300;r*=1.17)L.push([round(c*r/res),round(s*r/res),r]);D.push(L)}
 const b0=round(-BASE/PASO),mar=b0-200;for(let j=0;j<H;j++){for(let i=0;i<W;i++){const x=i*2,z=j*2,y=A[z*w+x];if(y<mar)continue;const p=(j*W+i)*4,y0=max(y,b0);for(let q=0;q<8;q++){let m=0;for(const[u,v,r]of D[q]){const X=x+u,Z=z+v;if(X<0||Z<0||X>=w||Z>=h)break;const t=(A[Z*w+X]-y0)/r;if(t>m)m=t}(q<4?a:b)[p+(q&3)]=min(255,m*PASO*127.5)}}if(j%4===3)yield}return[a,b,W,H]}
