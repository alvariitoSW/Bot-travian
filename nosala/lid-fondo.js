// La batalla de detrás: parejas que se pelean entre la niebla, un grupo que cruza corriendo y caídos medio hundidos en el barro.
//   const F=await fondo(M,{lee,parejas:9,caidos:5});  cada cuadro: F.paso(dt)  ·  F.viveza de 0 (se rondan, casi nadie pega) a 1  ·  F.tr triángulos del último cuadro  ·  F.tira()
//   Opcional: F.oye=(que,x,y,z)=>…  avisa de cada golpe ('esc' contra escudo, 'carne', 'aire' tajo que no llega, 'cae' cuerpo al barro) por si alguien lo quiere sonar.
// Cómo va: los gestos se cuecen al cargar (giros → matrices de huesos, con el brazo del escudo ya en su sitio). Cada cuadro se mezclan en una fila por hombre de una textura de huesos y la tarjeta hace el resto.
// Los cuerpos salen de los del juego (ropa.bin y piel.bin), aligerados aquí mismo quitando aristas: 3 tallas. Cascos, escudos y armas son rejillas que cada tipo dobla a su manera (una textura de vértices): dos dibujos para todo.
import * as T from 'three';import {abre} from './datos.js';import {RUIDO} from './lid-piel.js';import {PANO} from './texturas.js';import {esqueleto,NJ,J,PA,qmul,qinv,qnor,qrot,qeje,qde,slerp} from './cuerpo.js';
const {sin,cos,PI,abs,exp,max,min,floor,sqrt,atan2,round}=Math,V3=T.Vector3,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t,ang=a=>atan2(sin(a),cos(a)),hypot=(a,b,c=0)=>sqrt(a*a+b*b+c*c);
const NH=36,NG=39,PASO=NG*12,FPS=30;// 36 huesos y tres que no lo son: escudo, arma y cabeza
const azar=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};

// ---------------------------------------------------------------- aligerar una malla: se quita la arista que menos se nota, una y otra vez; los puntos que quedan son de los de antes, con sus huesos y su normal
function aligera(P,I0,parte,W,B,pesa,metas){const n=P.length/3,ll=new Map(),un=new Int32Array(n);for(const v of I0){if(un[v])continue;const k=round(P[v*3]*2500)+'_'+round(P[v*3+1]*2500)+'_'+round(P[v*3+2]*2500)+'_'+parte[v];let q=ll.get(k);if(q===undefined)ll.set(k,q=v);un[v]=q+1}
 const I=[],T_=[],Qd=new Float64Array(n*10),vivo=[],edad=new Int32Array(n);for(let i=0;i<I0.length;i+=3){const a=un[I0[i]]-1,b=un[I0[i+1]]-1,c=un[I0[i+2]]-1;if(a===b||b===c||a===c)continue;const t=I.length/3;I.push(a,b,c);vivo.push(1);for(const v of[a,b,c])(T_[v]??=[]).push(t)}
 let nt=vivo.length;const nor=(a,b,c,o)=>{const x1=P[b]-P[a],y1=P[b+1]-P[a+1],z1=P[b+2]-P[a+2],x2=P[c]-P[a],y2=P[c+1]-P[a+1],z2=P[c+2]-P[a+2];o[0]=y1*z2-z1*y2;o[1]=z1*x2-x1*z2;o[2]=x1*y2-y1*x2;return hypot(o[0],o[1],o[2])},N=[0,0,0],N2=[0,0,0];
 const mete=(v,a,b,c,d,w)=>{const q=v*10;Qd[q]+=w*a*a;Qd[q+1]+=w*a*b;Qd[q+2]+=w*a*c;Qd[q+3]+=w*a*d;Qd[q+4]+=w*b*b;Qd[q+5]+=w*b*c;Qd[q+6]+=w*b*d;Qd[q+7]+=w*c*c;Qd[q+8]+=w*c*d;Qd[q+9]+=w*d*d};
 const ar=new Map();for(let t=0;t<nt;t++){const a=I[t*3],b=I[t*3+1],c=I[t*3+2],l=nor(a*3,b*3,c*3,N)||1e-12,x=N[0]/l,y=N[1]/l,z=N[2]/l,d=-(x*P[a*3]+y*P[a*3+1]+z*P[a*3+2]);for(const v of[a,b,c])mete(v,x,y,z,d,l*.5);for(const[u,v]of[[a,b],[b,c],[c,a]]){const k=min(u,v)*n+max(u,v);ar.has(k)?ar.set(k,-1):ar.set(k,t)}}
 // los bordes sueltos (bajo de la túnica, cuello) aguantan
 for(const[k,t]of ar)if(t>=0){const a=floor(k/n),b=k%n;nor(I[t*3]*3,I[t*3+1]*3,I[t*3+2]*3,N);const ex=P[b*3]-P[a*3],ey=P[b*3+1]-P[a*3+1],ez=P[b*3+2]-P[a*3+2];let x=N[1]*ez-N[2]*ey,y=N[2]*ex-N[0]*ez,z=N[0]*ey-N[1]*ex;const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;const d=-(x*P[a*3]+y*P[a*3+1]+z*P[a*3+2]),w=(ex*ex+ey*ey+ez*ez)*3;mete(a,x,y,z,d,w);mete(b,x,y,z,d,w)}
 const difH=(u,v)=>{let s=0;for(let i=0;i<4;i++){const w=W[u*4+i];if(!w)continue;let q=0;for(let j=0;j<4;j++)if(B[v*4+j]===B[u*4+i]&&W[v*4+j])q+=W[v*4+j];s+=abs(w-q)}return s/255};
 const co=(u,v)=>{const a=u*10,b=v*10,x=P[v*3],y=P[v*3+1],z=P[v*3+2],q=i=>Qd[a+i]+Qd[b+i],l=(P[u*3]-x)**2+(P[u*3+1]-y)**2+(P[u*3+2]-z)**2;return(max(0,q(0)*x*x+2*q(1)*x*y+2*q(2)*x*z+2*q(3)*x+q(4)*y*y+2*q(5)*y*z+2*q(6)*y+q(7)*z*z+2*q(8)*z+q(9))+l*l*.02+l*difH(u,v)*.0006)*pesa[u]};
 // montón
 const mo=[];const sube=e=>{let i=mo.length;mo.push(e);while(i){const p=(i-1)>>1;if(mo[p][0]<=e[0])break;mo[i]=mo[p];i=p}mo[i]=e},saca=()=>{const r=mo[0],e=mo.pop(),m=mo.length;if(m){let i=0;for(;;){let c=i*2+1;if(c>=m)break;if(c+1<m&&mo[c+1][0]<mo[c][0])c++;if(mo[c][0]>=e[0])break;mo[i]=mo[c];i=c}mo[i]=e}return r};
 const echa=(u,v)=>{const a=co(u,v),b=co(v,u);a<b?sube([a,u,v,edad[u],edad[v]]):sube([b,v,u,edad[v],edad[u]])};for(const k of ar.keys())echa(floor(k/n),k%n);
 const vec=new Set(),ve2=new Set(),foto=()=>{const o=[];for(let t=0;t<vivo.length;t++)if(vivo[t])o.push(I[t*3],I[t*3+1],I[t*3+2]);return o},S=[];
 for(const meta of metas){while(nt>meta&&mo.length){const[,u,v,eu,ev]=saca();if(edad[u]!==eu||edad[v]!==ev)continue;vec.clear();ve2.clear();for(const t of T_[u])if(vivo[t])for(let i=0;i<3;i++)vec.add(I[t*3+i]);for(const t of T_[v])if(vivo[t])for(let i=0;i<3;i++)ve2.add(I[t*3+i]);let com=0;for(const x of vec)if(ve2.has(x))com++;if(com>4)continue;
   let mal=false;for(const t of T_[u]){if(!vivo[t])continue;const a=I[t*3],b=I[t*3+1],c=I[t*3+2];if(a===v||b===v||c===v)continue;const l=nor(a*3,b*3,c*3,N),m=nor((a===u?v:a)*3,(b===u?v:b)*3,(c===u?v:c)*3,N2);if(m<1e-9||(N[0]*N2[0]+N[1]*N2[1]+N[2]*N2[2])<.25*l*m){mal=true;break}}if(mal)continue;
   for(const t of T_[u]){if(!vivo[t])continue;let q=0;for(let i=0;i<3;i++){if(I[t*3+i]===v)q=1}if(q){vivo[t]=0;nt--;continue}for(let i=0;i<3;i++)if(I[t*3+i]===u)I[t*3+i]=v;T_[v].push(t)}T_[u]=[];T_[v]=T_[v].filter(t=>vivo[t]);for(let i=0;i<10;i++)Qd[v*10+i]+=Qd[u*10+i];edad[u]=-1;edad[v]++;ve2.clear();for(const t of T_[v])for(let i=0;i<3;i++){const x=I[t*3+i];if(x!==v)ve2.add(x)}for(const x of ve2)echa(v,x)}S.push(foto())}
 return S}

// ---------------------------------------------------------------- el cuerpo: túnica y piel del juego en una sola malla; aP = de qué es cada punto (0 piel, 1 camisa, 2 falda, 3 ribete, 4 cinto, 5 clámide)
async function cuerpos(lee){const[R,S]=await Promise.all([abre(lee,'lid-ropa'),abre(lee,'lid-piel')]),gr=R.geo('ropa'),gp=S.geo('piel'),L=[[gr,R.ind.lejos,{camisa:1,falda:2,ribete:3,cinto:4}],[gp,S.ind.lejos,{brazos:0,manos:0,muslos:0,espinillas:0,pies:0,cara:0}]];
 const nt=L.reduce((a,[g])=>a+g.attributes.position.count,0),P=new Float32Array(nt*3),N=new Int8Array(nt*4),B=new Uint8Array(nt*4),W=new Uint8Array(nt*4),K=new Float32Array(nt),pe=new Float32Array(nt).fill(1),I=[];let o=0;
 for(const[g,gs,q]of L){const a=g.attributes,n=a.position.count,ix=g.index.array;P.set(a.position.array,o*3);N.set(a.normal.array,o*4);for(let i=0;i<n*4;i++){const x=a.aI.array[i];B[o*4+i]=x<NH?x:x<NH+15?24:31}/* los dedos, con la muñeca */W.set(a.aW.array,o*4);for(const[k,i,c]of gs){if(q[k]===undefined)continue;const w=k==='manos'?.22:k==='pies'?.5:k==='cara'?.8:k==='falda'?1.6:k==='ribete'||k==='cinto'?.7:1;for(let j=0;j<c;j+=3){const v=[ix[i+j],ix[i+j+1],ix[i+j+2]];
   // el muslo que la falda tapa siempre, fuera
   if(k==='muslos'&&min(...v.map(x=>a.position.array[x*3+1]))>.80)continue;
   // la tela trae forro: la cara de dentro sobra, que ya se pinta por los dos lados
   if(q[k]===1||q[k]===2){let s=0;for(const x of v){const X=a.position.array[x*3]-.018,Z=a.position.array[x*3+2]-.01,l=hypot(X,Z)||1;s+=(q[k]===1&&abs(X)>.18?1:(a.normal.array[x*4]*X+a.normal.array[x*4+2]*Z)/l/127)}if(s<-.6)continue}for(const x of v){I.push(x+o);K[x+o]=q[k];pe[x+o]=w}}}o+=n}
 const S3=aligera(P,I,K,W,B,pe,[2700,1300,560]);
 // la cabeza, para que cada casco siente bien
 const ca={x0:9,x1:-9,z0:9,z1:-9,y1:-9};for(const v of S3[0])if(!K[v]&&P[v*3+1]>1.54&&abs(P[v*3])<.2){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];ca.x0=min(ca.x0,x);ca.x1=max(ca.x1,x);ca.y1=max(ca.y1,y);if(y>1.56){ca.z0=min(ca.z0,z);ca.z1=max(ca.z1,z)}}
 return{P,N,B,W,K,S3,ca}}

// ---------------------------------------------------------------- los gestos: giros de 21 articulaciones por cuadro → 39 matrices, con el escudo en el antebrazo y el arma en el puño
/** abre un paquete de gestos (ges, esp, lid): cuadros sueltos, con los hombros arreglados igual que en mov.js */
const paquete=(ind,bin)=>{const n=ind.n,Q=new Int16Array(bin.slice(0,n*NJ*8)),A=new Int16Array(bin.slice(n*NJ*8,n*NJ*8+n*14)),q=[0,0,0,1],r=[0,0,0,1],c={};for(const k of ind.clips){c[k[0]]={ini:k[2],n:k[3],...(ind.g?.[k[0]]||{})};if(k[4])continue;for(const l of['.L','.R'])for(let f=k[2];f<k[2]+k[3];f++){const a=(f*NJ+J['clavicle'+l])*4,b=(f*NJ+J['upperarm01'+l])*4;for(let i=0;i<4;i++){q[i]=Q[a+i];r[i]=Q[b+i]}qmul(r,0,q,0,r,0);qnor(r,0);for(let i=0;i<4;i++){Q[a+i]=i===3?32767:0;Q[b+i]=round(r[i]*32767)}}}
 return{c,juntas:ind.juntas,suela:ind.suela,lee(f,L,o){const k=f*NJ*4,a=f*7;for(let i=0;i<NJ*4;i++)L[i]=Q[k+i]/32767;o.vx=A[a]/4000;o.vz=A[a+1]/4000;o.om=A[a+2]/3000;o.x=A[a+3]/16000;o.y=A[a+4]/16000;o.z=A[a+5]/16000;o.c=A[a+6]}}};
function cocina(PQ,huesos,agarre,cen){const E=esqueleto(PQ.juntas,huesos),C=E.C,G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),L=new Float32Array(NJ*4),r=[0,0,0,1],q=[0,0,0,1],o={},v=[0,0,0],w=[0,0,0];
 const de=j=>[X[j*3],X[j*3+1],X[j*3+2]],en=j=>[C[j*3],C[j*3+1],C[j*3+2]],me=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],un=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],gi=(j,p)=>{qrot(v,0,G,j*4,p[0],p[1],p[2]);return[...v]},fk=()=>E.fk(L,o.x,o.y,o.z,G,X);
 const local=(j,Q)=>{qinv(r,0,G,PA[j]*4);qmul(q,0,r,0,Q,0);qnor(q,0);for(let i=0;i<4;i++)L[j*4+i]=q[i]};
 const gira=(j,a,b)=>{const z=qde(un(a),un(b)),Q=[0,0,0,1];qmul(Q,0,z,0,G,j*4);qnor(Q,0);local(j,Q);fk()};
 /** gira una articulación en el mundo alrededor de un eje */const tuerce=(j,x,y,z,a)=>{const Q=[0,0,0,1];qmul(Q,0,qeje(x,y,z,a),0,G,j*4);local(j,Q);fk()};
 /** dos huesos hasta un punto, con el codo o la rodilla hacia polo */
 const ik=(a,b,c,meta,polo,k=1)=>{const S=de(a),l1=hypot(...me(en(b),en(a),-1)),l2=hypot(...me(en(c),en(b),-1));if(k<1)meta=me(de(c),me(meta,de(c),-1),k);let d=me(meta,S,-1);const l=hypot(...d),R=min(l,(l1+l2)*.995);d=un(d);const p=un(me(polo,d,-pe(polo,d))),x=(l1*l1-l2*l2+R*R)/(2*R),h=sqrt(max(1e-6,l1*l1-x*x)),m=me(me(S,d,x),p,h),f=me(S,d,R);gira(a,me(de(b),S,-1),me(m,S,-1));gira(b,me(de(c),de(b),-1),me(f,de(b),-1))};
 const T_={C,L,o,G,X,de,en,me,un,ik,tuerce,gi,fk,
  /** la muñeca del escudo a un punto dado en el pecho (coordenadas de reposo) */escudo(p,k=1){const c=J.spine02,m=me(de(c),gi(c,me(p,en(c),-1)));ik(J['upperarm01.L'],J['lowerarm01.L'],J['wrist.L'],m,gi(c,[.85,-.55,.05]),k)},
  arma(p,k=1,polo=[-.9,-.5,-.2]){const c=J.spine02,m=me(de(c),gi(c,me(p,en(c),-1)));ik(J['upperarm01.R'],J['lowerarm01.R'],J['wrist.R'],m,gi(c,polo),k)}};
 const CO=J['lowerarm01.L'],MU=J['wrist.L'],MD=J['wrist.R'],ag=agarre.slice(0,3),ej=un(agarre.slice(3)),fi=un(me([0,.4,1],ej,-pe([0,.4,1],ej)));
 /** lleva la hoja (o el asta) hacia una dirección, girando la muñeca */T_.apunta=(d,k=1)=>{const a=gi(MD,ej),b=un(d);gira(MD,a,un(me(a,me(b,a,-1),k)))};
 const pon=(M,k,x,y,z,p)=>{M[k]=x[0];M[k+1]=y[0];M[k+2]=z[0];M[k+3]=p[0];M[k+4]=x[1];M[k+5]=y[1];M[k+6]=z[1];M[k+7]=p[1];M[k+8]=x[2];M[k+9]=y[2];M[k+10]=z[2];M[k+11]=p[2]};
 /** cuece un gesto: retoca(u, t, T_) puede cambiar la postura antes de guardarla. rigido: el escudo va clavado al brazo (caídas) */
 return(nom,n,trae,{retoca,rigido=false,bucle=false,golpe=0,fin,sost,de0,inclina=.12}={})=>{const K={nom,n,bucle,golpe,fin:fin??(n-1)/FPS,sost,M:new Float32Array(n*PASO),v:new Float32Array(n*3),pie:new Float32Array(n*6),con:new Uint8Array(n),av:0};let nl=null;
  for(let f=0;f<n;f++){trae(f,L,o);fk();retoca&&retoca(f/max(1,n-1),f/FPS,T_);const k=f*PASO;E.matrices(G,X,K.M,k);K.v[f*3]=o.vx;K.v[f*3+1]=o.vz;K.v[f*3+2]=o.om;K.con[f]=o.c;for(const[l,i]of[['foot.L',0],['foot.R',3]]){const p=de(J[l]);K.pie[f*6+i]=p[0];K.pie[f*6+i+1]=p[1];K.pie[f*6+i+2]=p[2]}
   // el escudo: su eje va por el antebrazo y su cara, hacia delante
   const e=de(CO),m=de(MU),ax=un(me(e,m,-1)),pf=gi(J.spine02,[0,0,1]);let nn;const regla=()=>un(me(un(me([0,inclina,1],pf,.9)),ax,-pe(un(me([0,inclina,1],pf,.9)),ax)));if(rigido&&nl){qinv(r,0,G,CO*4);nn=gi(CO,nl);nn=un(me(nn,ax,-pe(nn,ax)))}else{nn=regla();if(rigido){qinv(r,0,G,CO*4);qrot(w,0,r,0,...nn);nl=[...w]}}
   pon(K.M,k+NH*12,ax,cr(nn,ax),nn,me(me(e,me(m,e,-1),.5),nn,.05));
   const x=gi(MD,ej),y=gi(MD,fi);pon(K.M,k+NH*12+12,x,y,cr(x,y),me(de(MD),gi(MD,me(ag,en(MD),-1))));
   const hx=gi(6,[1,0,0]),hy=gi(6,[0,1,0]),hz=gi(6,[0,0,1]);pon(K.M,k+NH*12+24,hx,hy,hz,me(de(6),gi(6,me(cen,en(6),-1))))}
  // cuánto avanza hasta que pega
  for(let f=0;f<min(n,round(golpe*FPS));f++)K.av+=K.v[f*3+1]/FPS;return K}}

// ---------------------------------------------------------------- cascos, escudos, armas: rejillas que cada tipo dobla
export const CHAPA={pilos:0,frigio:1,beocio:2,calcidico:3,pelo:4,aspis:5,pelta:6},PALO={xifos:0,kopis:1,lanza:2,maza:3,penacho:4};
function rejilla(nu,nv,tipos){const W=nu*(nv+1),H=tipos.length,A=new Float32Array(W*2*H*4),I=[];tipos.forEach((f,t)=>{for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++){const u=i/nu,v=j/nv,p=f(u,v,j),e=.004,a=f((u+e)%1,v,j),b=f((u+1-e)%1,v,j),c=f(u,min(1,v+e),j),d=f(u,max(0,v-e),j),x1=a[0]-b[0],y1=a[1]-b[1],z1=a[2]-b[2],x2=c[0]-d[0],y2=c[1]-d[1],z2=c[2]-d[2];let n=[y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2];let l=hypot(...n);if(l<1e-9){const g=f(u,.03,j);n=[g[0]*.2,abs(g[1])+.1,g[2]*.2];if(p.length>4)n=p.slice(4);l=hypot(...n)}const k=((t*W+j*nu+i)*2)*4;A.set([p[0],p[1],p[2],p[3],n[0]/l,n[1]/l,n[2]/l,v],k)}});
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;I.push(a,b,c,b,d,c)}
 const t=new T.DataTexture(A,W*2,H,T.RGBAFormat,T.FloatType);t.needsUpdate=true;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(W*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(W*3),3));g.setIndex(I);return{t,g,tr:I.length/3}}
// material (w): 0 bronce · 1 hierro · 2 madera · 3 cuero · 4 pintado · 5 pelo o fieltro (del color que lleve)
const tabla=(T_,v)=>{for(let i=1;i<T_.length;i++)if(v<=T_[i][0]||i===T_.length-1){const a=T_[i-1],b=T_[i],k=cl((v-a[0])/(b[0]-a[0]||1));return a.map((x,c)=>lp(x,b[c],k))}};
function chapas(ca){const ax=(ca.x1-ca.x0)/2+.012,az=(ca.z1-ca.z0)/2+.014,al=ca.alto+.012;
 // bajo del casco según hacia dónde: frente despejada, carrilleras y cubrenuca
 const bajo=(d,fr,me,nu)=>d<.62?fr:d<.80?lp(fr,me,(d-.62)/.18):d<1.45?me:d<1.75?lp(me,nu,(d-1.45)/.3):nu;
 const casco=(perfil,ba,ens=()=>[0,0,1])=>(u,v)=>{const g=u*2*PI,d=abs(ang(g)),y0=ba(d),[r,y]=perfil(v,y0),[dx,dz,k]=ens(v,g,d);return[sin(g)*ax*r*k+dx,y,cos(g)*az*r*k+dz,0]};
 const cupula=(h)=>(v,y0)=>{const c=.52;if(v<c){const a=v/c*PI/2;return[max(1e-4,sin(a)),lp(.03,h,cos(a))]}const k=(v-c)/(1-c);return[1+.03*sin(k*PI)-.10*k*(y0<-.05?1:0),lp(.03,y0,k)]};
 const AS=[[0,0,.115],[.18,.12,.113],[.38,.225,.094],[.56,.30,.068],[.72,.35,.034],[.80,.372,.012],[.88,.40,.016],[1,.425,.004]];
 return rejilla(20,6,[
  casco((v,y0)=>v<.86?[max(1e-4,(v/.86)**.60*1.03),lp(al*1.95,.030,(v/.86)**1.25)]:[lp(1.03,1.15,(v-.86)/.14),lp(.030,y0,(v-.86)/.14)],d=>d>2?-.002:.014),
  casco(cupula(al*1.34),d=>bajo(d,.045,-.115,-.07),(v,g,d)=>{const k=max(0,1-v/.42);return[0,.085*k**1.1,1+.10*sin(cl(v/.4)*PI)]}),
  casco((v,y0)=>v<.56?[max(1e-4,sin(v/.56*PI/2)*1.04),lp(.040,al*1.16,cos(v/.56*PI/2))]:[lp(1.04,1.82,(v-.56)/.44),lp(.040,y0,((v-.56)/.44)**.8)],d=>-.012-.040*ss(.5,1.5,d)+.016*cos(d*4)),
  casco(cupula(al*1.10),d=>bajo(d,.040,-.125,-.085)),
  casco((v,y0)=>{const c=.6,a=min(1,v/c)*PI/2,k=max(0,(v-c)/(1-c));return[max(1e-4,sin(a))*(1.03+.03*sin(v*19)),v<c?lp(.02,al*1.03,cos(a)):lp(.02,y0,k)]},d=>d<.85?.052:d<1.4?-.03:-.075,(v,g)=>[.004*sin(g*5+v*9),.004*sin(g*7+v*13),1]),
  (u,v)=>{const[,r,z]=tabla(AS,v),g=u*2*PI;return[sin(g)*max(r,1e-4),cos(g)*max(r,1e-4),z-.06,v>.74?0:4]},
  (u,v)=>{const g=u*2*PI,b=1-.62*exp(-((ang(g)/.55)**2)),r=max(1e-4,.40*v*b);return[sin(g)*r*1.08,cos(g)*r-.06,.05*sqrt(max(0,1-v*v*.95))-.03,v>.9?3:4]}].map((f,i)=>i===4?(u,v,j)=>{const p=f(u,v,j);p[3]=5;return p}:f))}
function palos(ca){const al=ca.alto,az=(ca.z1-ca.z0)/2;
 // cada tabla: v, a lo largo (x), ancho (y), grueso (z), desvío (y), material
 const palo=Q=>(u,v)=>{const[,x,a,b,d,m]=tabla(Q,v),g=u*2*PI;return[x,cos(g)*max(a,1e-4)+d,sin(g)*max(b,1e-4),round(m)]},n=8,q=L=>L.map((a,i)=>[i/n,...a]);
 return rejilla(5,n,[
  palo(q([[-.075,.010,.010,0,0],[-.058,.021,.019,0,0],[-.045,.013,.012,0,2],[.045,.014,.012,0,2],[.062,.052,.016,0,0],[.085,.020,.006,0,1],[.36,.030,.006,0,1],[.50,.026,.005,0,1],[.63,.001,.001,0,1]])),
  palo(q([[-.070,.028,.014,-.022,2],[-.045,.014,.012,-.004,2],[.045,.015,.012,0,2],[.060,.034,.014,-.004,0],[.10,.019,.006,0,1],[.28,.022,.006,.018,1],[.44,.034,.006,.002,1],[.56,.030,.005,-.032,1],[.66,.002,.001,-.060,1]])),
  palo(q([[-.95,.001,.001,0,0],[-.80,.015,.015,0,0],[-.79,.014,.014,0,2],[1.10,.013,.013,0,2],[1.12,.018,.018,0,1],[1.16,.014,.010,0,1],[1.21,.032,.007,0,1],[1.30,.021,.006,0,1],[1.42,.001,.001,0,1]])),
  palo(q([[-.09,.001,.001,0,2],[-.085,.018,.018,0,2],[.05,.016,.016,0,2],[.24,.022,.021,0,2],[.40,.038,.034,.006,2],[.50,.054,.048,.004,2],[.57,.056,.052,-.004,2],[.63,.036,.036,0,2],[.65,.001,.001,0,2]])),
  // el penacho: crin de caballo de la frente a la nuca, sobre el casco (eje de la cabeza)
  (u,v)=>{const a=lp(-.75,2.25,v),g=u*2*PI,R=max(al*1.10,az*1.12)+.004,h=.012+.060*sin(PI*cl(v*1.0))**.6,c=cos(g)*.5+.5,r=R+h*c*1.0,e=.013*sin(g)*(1.15-c*.4);return[e,cos(a)*r*1.02-.0,-sin(a)*r+.0,5]}])}

// ---------------------------------------------------------------- materiales
// contraluz: el sol, detrás, enciende el borde de lo que tapa. Vale para carne, tela y chapa
const BORDE=`{vec3 vi_=normalize(vFogW);float at_=pow(max(dot(vi_,solD),0.),3.),bo_=pow(1.-saturate(abs(dot(normal,geometryViewDir))),2.2)*smoothstep(-.35,.55,dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=directionalLights[0].color*at_*bo_*(diffuseColor.rgb*.45+.030)*BORDE_*den_;reflectedLight.directDiffuse*=mix(.15,1.,den_);reflectedLight.directSpecular*=den_;reflectedLight.indirectSpecular*=mix(.2,1.,den_);reflectedLight.indirectDiffuse*=LLENA_;
// el metal devuelve el cielo de verdad, con su horizonte: de ahí el brillo de los cascos
if(met_>.3){vec3 R_=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);float ho=smoothstep(-.10,.06,R_.y);R_.y=max(R_.y,.01);vec3 ci=min(textureLod(tCieF,pano(R_),1.5+bru_*7.).rgb,vec3(9.))*ho+vec3(.030,.024,.019);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,ci*mix(material.specularColor,vec3(1.),.10*bo_)*1.8,met_*den_);}}`;
const REL='vec3 relieve(vec3 n,vec3 p,float h){vec3 X_=dFdx(p),Y_=dFdy(p),A_=cross(Y_,n),B_=cross(n,X_);float d_=dot(X_,A_);vec3 g_=dFdx(h)*A_+dFdy(h)*B_;g_*=min(1.,.75*abs(d_)/(length(g_)+1e-12));return normalize(abs(d_)*n-sign(d_)*g_);}';
const LUZ=`#include <lights_fragment_end>\n#ifdef USE_FOG\n${BORDE}\n#endif\n`;
const cuerpoS=s=>{s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aP;attribute vec4 aV,aA;attribute vec3 aT;varying vec3 vB,vT;varying vec4 vV;varying float vP,vS;`)
 .replace('#include <begin_vertex>',`#include <begin_vertex>
vB=position;vT=aT;vV=aV;vP=aP;vS=aA.w;{float to=step(.5,aP)*step(aP,1.5)*step(abs(position.x-.018),.20),fa=step(1.5,aP)*step(aP,2.5);float co=step(.5,aV.x)*step(aV.x,2.5);
transformed+=normal*(.016*to*co+.014*fa*co*smoothstep(.66,.70,position.y)+.011*step(aP,.5)*step(.5,aV.y)*smoothstep(.10,.12,position.y)*smoothstep(.52,.49,position.y));}`)
 .replace('#include <project_vertex>',`if(aP>4.5){if(aV.w<.5)transformed=vec3(0.,-9.,0.);else{float ucl=floor((aP-5.)*100.+.5)/3.-1.,alz=1.462-.085*ucl*ucl,v=alz-position.y;vec4 a=vec4(position.x,alz,position.z,1.);vec3 s0=vec3(dot(hA_,a),dot(hB_,a),dot(hC_,a)),ab=-vec3(hA_.y,hB_.y,hC_.y),at=-vec3(hA_.z,hB_.z,hC_.z);vec3 g=normalize(mix(ab,vec3(0.,-1.,0.),.55*min(1.,v*3.))+aA.xyz*min(1.,v*2.2));
transformed=s0+g*v*.95+at*(.02+.05*v)+at*.075*cos((aP-5.)*314.16)*v*(.6+.5*sin(aV.z*40.+aP*90.))+g*v*.10*sin(aP*170.+aV.z*9.);transformed.y=max(transformed.y,.03);}}
#include <project_vertex>`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#define BORDE_ 1.5
#define LLENA_ .92
varying vec3 vB,vT;varying vec4 vV;varying float vP,vS;uniform vec3 solD;uniform sampler2D tCieF;${PANO}float alt_=0.,bru_=.9,met_=0.,den_=1.;`+RUIDO+REL).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 p=vB;float se=vV.z*17.,r1=rui(p*vec3(5.,7.,5.)+se),r2=rui(p*vec3(21.,17.,21.)+se),r3=rui(p*vec3(75.,60.,75.));float a=atan(p.x-.018,p.z+.02),lado=abs(p.x-.018);int P=int(vP+.5);vec3 c;
vec3 lino=vec3(.33,.275,.195),bro=vec3(.56,.36,.155);
if(P==0){c=vec3(.300,.158,.092)*(.72+.45*r1)*(.88+.2*r3);bru_=.50;alt_=.002*r2;c*=mix(1.,.42,smoothstep(.54,.68,p.y)*step(p.y,.80));
 if(p.y>1.44){float ba=smoothstep(1.545,1.520,p.y+.25*max(0.,.05-p.z))*smoothstep(-.02,.05,p.z)*smoothstep(1.44,1.47,p.y);c=mix(c,vec3(.045,.028,.018),ba*.92);float oj=smoothstep(.016,.004,abs(p.y-1.573))*smoothstep(.055,.075,p.z);c*=1.-.72*oj;c=mix(c,vec3(.04,.026,.018),smoothstep(1.610,1.632,p.y+.6*max(0.,.03-p.z)));}
 if(p.y<.095){c=mix(vec3(.09,.050,.028),c,smoothstep(.45,.6,rui(p*vec3(9.,38.,38.))));}
 else if(p.y<.505&&p.y>.105&&vV.y>.5){c=bro*(.55+.7*r2);met_=1.;bru_=.30+.25*r3;alt_=.006*r1;}
}else if(P<=3){
 float tr=sin(a*17.+3.*r1+p.y*3.)*.5+.5,pl=sin(p.y*34.+a*2.5+7.*r1)*.5+.5;c=vT*(.62+.62*r1)*(.86+.28*r3);
 if(P==1){alt_=.014*pl*r1+.004*r2;c*=.72+.34*pl;
  if(vV.x>.5&&vV.x<1.5&&lado<.205){c=lino*(.55+.6*r1)*(.8+.35*r3);float y=p.y;float li=smoothstep(.010,.004,abs(y-1.12))+smoothstep(.010,.004,abs(y-1.03))+smoothstep(.009,.003,abs(lado-.118))*step(1.17,y);float fr=smoothstep(.035,.030,abs(y-1.075));c=mix(c,vT*.9,fr*.85);c*=1.-.75*min(1.,li);alt_=.003*r2-.004*li;bru_=.75;}
  else if(vV.x>1.5&&vV.x<2.5&&lado<.205){float y=p.y,f=step(0.,p.z);float pe=exp(-pow((y-1.27)/.055,2.)-pow((lado-.075)/.060,2.)),ab=(1.-smoothstep(.0,.012,lado))+(.6*smoothstep(.012,.0,abs(y-1.13))+.6*smoothstep(.012,.0,abs(y-1.06)))*step(lado,.085);alt_=(.016*pe-.006*ab)*f+.010*exp(-pow((lado-.07)/.05,2.))*(1.-f)+.004*r2;c=bro*(.50+.75*r2)*(1.-.35*ab*f);met_=1.;bru_=.24+.26*r3+.15*r1;}
  else if(vV.x>2.5&&p.x<.05+.10*(p.y-1.05)/.4&&p.y>1.02){c=vec3(.300,.158,.092)*(.72+.45*r1);bru_=.48;float f=step(0.,p.z);alt_=.012*exp(-pow((p.y-1.29)/.05,2.)-pow((lado-.07)/.06,2.))*f+.006*exp(-pow((lado-.08)/.05,2.))*(1.-f);c*=.82+.3*smoothstep(1.2,1.3,p.y);}
 }else if(P==2){den_=mix(.06,1.,smoothstep(.655,.71,p.y));alt_=.020*tr*smoothstep(.98,.70,p.y)+.004*r2;c*=.55+.60*tr;c*=1.-.35*smoothstep(.57,.52,p.y)*r2;
  if(vV.x>.5&&vV.x<2.5&&p.y>.690+.012*sin(a*40.)){float k=abs(fract(a*3.02)-.5)*2.,ra=smoothstep(.90,.74,k);c=mix(vec3(.03,.022,.016),(vV.x<1.5?lino:vec3(.20,.105,.055))*(.6+.55*r1)*(.85+.3*r3),ra);c=mix(c,vT*.8,step(p.y,.722)*ra);alt_=.0025*ra;bru_=.72;}
 }else{c=vT*.45;alt_=.004*r2;}
}else if(P==4){c=vec3(.085,.043,.022)*(.7+.6*r2);bru_=.5;if(p.z>.05&&lado<.03){c=bro*.8;met_=1.;bru_=.35;}}
else{float tr=sin(p.x*38.+3.*r1)*.5+.5;float cq=fract(vV.z*7.3);c=cq<.36?vec3(.17,.115,.078):cq<.68?vec3(.105,.118,.145):vT*.50+.012;c*=1.*(.6+.6*r1)*(.30+.85*tr);alt_=.018*tr+.003*r2;}
float oc=mix(.45,1.,smoothstep(.0,.11,abs(p.y-1.46)+.6*max(0.,p.z)))*mix(.62,1.,smoothstep(.02,.16,lado+step(p.y,.6)+step(.95,p.y)));c*=mix(1.,oc,step(.5,3.-abs(float(P)-1.)));
// barro: de los pies para arriba, y a salpicones
float ba=max(smoothstep(.66,.10,p.y+.40*(r1-.5)+.16*(r2-.5)-.32*vS),max(smoothstep(.72-.14*vS,.84-.14*vS,r1*.55+r2*.45),smoothstep(.35,1.,vS)*smoothstep(.62,.35,r1*.6+r2*.4)));ba*=.93;
c=mix(c,vec3(.058,.041,.028)*(.6+.8*r3),ba);met_*=1.-ba;bru_=mix(bru_,.36+.25*r2,ba);alt_+=ba*.004*r3;if(P>0&&P!=4&&met_<.5)bru_=min(bru_,.80);/* por dentro de la ropa no entra el sol */if(!gl_FrontFacing&&P>0&&P<5){c*=.10;met_=0.;den_=0.;}diffuseColor.rgb=c;}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=bru_;').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;')
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=relieve(normal,-vViewPosition,alt_*CERCA_);').replace('#include <lights_fragment_end>',LUZ).replace('void main() {','#define CERCA_ smoothstep(26.,8.,length(vViewPosition))\nvoid main() {')};
const hierroS=(tG)=>s=>{s.uniforms.tG={value:tG};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform highp sampler2D tG;attribute vec4 aG;attribute vec3 aT;varying vec3 vB,vT;varying vec4 vG;varying float vM,vR;')
 .replace('#include <beginnormal_vertex>','vec4 g1_=texelFetch(tG,ivec2(gl_VertexID*2,int(aG.x+.5)),0),g2_=texelFetch(tG,ivec2(gl_VertexID*2+1,int(aG.x+.5)),0);vec3 objectNormal=g2_.xyz;').replace('#include <begin_vertex>','vec3 transformed=g1_.xyz;vB=g1_.xyz;vM=g1_.w;vT=aT;vG=aG;vR=g2_.w;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
#define BORDE_ 3.2
#define LLENA_ 1.0
varying vec3 vB,vT;varying vec4 vG;varying float vM,vR;uniform vec3 solD;uniform sampler2D tCieF;${PANO}float alt_=0.,bru_=.5,met_=0.,den_=1.;`+RUIDO+REL).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 p=vB;float se=vG.y*31.,r1=rui(p*9.+se),r2=rui(p*34.+se),r3=rui(p*120.);vec3 bro=vec3(.66,.42,.18),c;int m=int(vM+.5);bool den=!gl_FrontFacing;
if(m==0){c=bro*(.50+.75*r2);c=mix(c,vec3(.10,.15,.11),smoothstep(.60,.80,r1)*.55);met_=1.-.5*smoothstep(.60,.80,r1);bru_=.15+.20*r3+.20*r1;alt_=.010*r1+.003*r2;if(vG.x<4.5&&fract(vG.y*13.7)<.40){c=vec3(.66,.64,.60)*(.55+.6*r2);c=mix(c,vec3(.16,.085,.045),smoothstep(.62,.80,r1)*.6);}if(vG.w>.5){c=vec3(.13,.085,.05)*(.6+.7*r2);met_=0.;bru_=.85;}}
else if(m==1){c=vec3(.60,.59,.57)*(.6+.5*r2);met_=1.;bru_=.22+.25*r3;}
else if(m==2){c=vec3(.17,.105,.06)*(.6+.7*rui(p*vec3(12.,90.,90.)));bru_=.7;}
else if(m==3){c=vec3(.11,.062,.035)*(.6+.7*r2);bru_=.6;}
else if(m==5){c=vT*(.5+.8*rui(p*vec3(60.,20.,20.)+se));bru_=.75;alt_=.006*r2;}
else{// el escudo pintado: fondo de un color y una figura sencilla, gastada hasta el bronce
 vec2 q=p.xy/.36;float r=length(q),a=atan(q.x,q.y),f=0.;float k=vG.y*6.;vec3 fo=vT,fi=mix(vec3(.60,.52,.37),vec3(.05,.042,.036),step(.35,dot(vT,vec3(.4,.5,.1))));
 if(k<1.){float n=8.;float g=abs(mod(a+PI/n,2.*PI/n)-PI/n);f=smoothstep(.02,-.02,r*cos(g)-.16-.52*max(0.,1.-g*3.6)*.9);}
 else if(k<2.){f=smoothstep(.02,-.02,abs(r-.62)-.05)+smoothstep(.02,-.02,r-.22);}
 else if(k<3.){f=smoothstep(.02,-.02,max(length(q-vec2(0.,.05))-.62,.50-length(q-vec2(0.,.26))));}
 else if(k<4.){f=smoothstep(.02,-.02,abs(q.x)-.12)*step(r,.94);}
 else if(k<5.){f=step(0.,q.x);}
 else{f=smoothstep(.03,-.03,abs(fract(r*2.2-a*.4775)-.5)-.2)*step(r,.9);}
 c=mix(fo,fi,clamp(f,0.,1.));c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.80)*(.50+.45*r1)*(.85+.25*r3);bru_=.42+.25*r2;float ga=smoothstep(.68,.74,r2*.7+r1*.3)*.8+smoothstep(.035,.0,abs(rui(vec3(q.x*2.1+q.y*7.+se,q.y*1.3-q.x*.6,4.))-.5))*step(.52,r2)+smoothstep(.030,.0,abs(rui(vec3(p.xy*vec2(6.,23.)+se,1.))-.5))*step(.55,r1);ga=min(1.,ga);c=mix(c,bro*.55,ga);met_=ga*.9;bru_=mix(bru_,.35,ga);alt_=.010*r1-.0025*ga;}
if(den&&(m==4||m==0)&&vG.x>4.5){float ta=abs(fract(p.x*9.)-.5);c=vec3(.15,.092,.052)*(.55+.7*rui(p*vec3(70.,7.,9.)))*(.45+.55*smoothstep(.02,.07,ta));met_=0.;bru_=.7;alt_=0.;}
float ba=smoothstep(.66-.30*vG.z,.80-.30*vG.z,r1*.6+r2*.4+(vG.x>4.5?-.30*p.y:0.));c=mix(c,vec3(.060,.043,.030)*(.6+.8*r3),ba*.94);met_*=1.-ba;bru_=mix(bru_,.42,ba);diffuseColor.rgb=c;}`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=bru_;').replace('#include <metalnessmap_fragment>','float metalnessFactor=met_;')
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=relieve(normal,-vViewPosition,alt_*smoothstep(26.,8.,length(vViewPosition)));').replace('#include <lights_fragment_end>',LUZ)};

// ---------------------------------------------------------------- de repuesto: mientras no haya lid.json (o le falte un gesto), la guardia, los pasos y los golpes se arman aquí con brazos de actor y piernas calculadas
const PI2=2*PI,ES=[.02,1.22,.40],AR=[-.36,1.22,.14];
const planta=(K,yaw,k)=>{const j=J[k],Q=qeje(0,1,0,yaw),r=[0,0,0,1],q=[0,0,0,1];qinv(r,0,K.G,PA[j]*4);qmul(q,0,r,0,Q,0);qnor(q,0);for(let i=0;i<4;i++)K.L[j*4+i]=q[i];K.fk()};
/** piernas en guardia: pie izquierdo delante. pi, pd = [x, alto, z] de cada tobillo desde la raíz */
const piernas=(K,pi,pd,baja=.10,cx=0,cz=0)=>{K.o.x=.018+cx;K.o.y=.95-baja;K.o.z=cz;K.fk();const y0=.088;K.ik(J['upperleg01.L'],J['lowerleg01.L'],J['foot.L'],[pi[0],y0+pi[1],pi[2]],[.22,0,1]);K.ik(J['upperleg01.R'],J['lowerleg01.R'],J['foot.R'],[pd[0],y0+pd[1],pd[2]],[-.5,0,1]);planta(K,.12,'foot.L');planta(K,-.75,'foot.R')};
const PIZ=[.17,0,.25],PDE=[-.15,0,-.27];
const enGuardia=(K,t,{al=0,gi=-.42,do_=.16,sube=0}={})=>{K.L.fill(0);for(let j=0;j<NJ;j++)K.L[j*4+3]=1;K.o.vx=K.o.vz=K.o.om=0;K.o.c=15;K.o.x=.018;K.o.y=.95;K.o.z=0;K.fk();const w=sin(t*PI2/2),w2=sin(t*PI2/1.333+1);
 for(const[j,k]of[[1,.4],[2,.3],[3,.3]]){K.tuerce(j,0,1,0,(gi+.05*w)*k);K.tuerce(j,1,0,0,(do_+.03*w2)*k)}K.tuerce(4,0,1,0,-gi*.5);K.tuerce(6,0,1,0,-gi*.4);K.tuerce(6,1,0,0,-.04);return[w,w2]};
const brazosG=(K,w,w2,{es=ES,ar=AR}={})=>{K.escudo([es[0]+.012*w,es[1]+.018*w2,es[2]]);K.arma([ar[0],ar[1]+.02*w,ar[2]+.03*w2]);const c=J['wrist.R'];/* la hoja, arriba y adelante */K.apunta([.18+.05*w,.78,.60+.08*w2])};
export const REPUESTO={guardia:[120,(K,t)=>{const[w,w2]=enGuardia(K,t);piernas(K,PIZ,PDE,.105+.015*w2,.015*w,.03*w);brazosG(K,w,w2)},{bucle:true}],
 ...Object.fromEntries([['ronda_iz',.62,0],['ronda_de',-.62,0],['ronda_at',0,-.60],['ronda_ad',0,.72]].map(([n,vx,vz])=>[n,[30,(K,t)=>{const[w,w2]=enGuardia(K,t*2);const pie=(h,f)=>{let u=(t+f)%1;const s=.60,A=s/2;let k,y=0;if(u<s)k=A-u;else{const q=(u-s)/(1-s);k=lp(A-s,A,q*q*(3-2*q));y=.075*sin(q*PI)}return[h[0]+vx*k,y,h[2]+vz*k,u<s]},a=pie(PIZ,0),b=pie(PDE,.5);piernas(K,a,b,.10+.02*sin(t*PI2*2),vx*.03,vz*.03);brazosG(K,w,w2);K.o.vx=vx;K.o.vz=vz;K.o.c=(a[3]?3:0)|(b[3]?12:0)},{bucle:true}]])),
 vigila:[120,(K,t)=>{const w=sin(t*PI2/4),[a,b]=enGuardia(K,t,{gi:-.15,do_:.05});K.tuerce(3,0,1,0,.22*w);K.tuerce(6,0,1,0,.65*w);piernas(K,[.17,0,.10],[-.14,0,-.12],.045,.02*w,0);brazosG(K,a,b,{es:[.10,1.12,.36],ar:[-.40,1.04,.12]})},{bucle:true}],
 grita:[66,(K,t)=>{const k=ss(.1,.5,t)*(1-ss(1.6,2.1,t)),[a,b]=enGuardia(K,t,{gi:-.2,do_:.10-.32*k});K.tuerce(6,1,0,0,-.28*k);piernas(K,PIZ,PDE,.09-.04*k);brazosG(K,a,b,{es:[lp(.02,.20,k),lp(1.22,1.24,k),lp(.40,.30,k)],ar:[-.36-.06*k,1.22+(.50+.09*sin(t*10))*k,.14+(-.02+.05*cos(t*10))*k]});K.apunta([.05,1,.12*sin(t*14)*k],k)},{}],
 para:[27,(K,t)=>{const k=ss(0,.14,t)*(1-ss(.55,.85,t)),h=ss(.15,.22,t)*(1-ss(.30,.7,t)),[a,b]=enGuardia(K,t,{gi:-.5,do_:.16+.12*k-.30*h});const s=-.20*ss(.17,.36,t);const r=-.20*ss(.14,.34,t),r2=-.20*ss(.36,.62,t);piernas(K,[PIZ[0],.06*sin(PI*cl((t-.36)/.26)),PIZ[2]+r2-s],[PDE[0],.06*sin(PI*cl((t-.14)/.2)),PDE[2]+r-s],.11+.07*k,0,-.05*h);brazosG(K,a,b,{es:[.02,lp(1.22,1.42,k)-.03*h,.40+.03*k-.12*h],ar:[-.40,1.10,.02]});K.o.vz=t>.17&&t<.36?-.20*6*((t-.17)/.19)*(1-(t-.17)/.19)/.19:0},{golpe:.17}]};
const LUNGE=(tg,A)=>t=>{const u=cl(t/(tg*1.05)),s=A*u*u*(3-2*u),v=t<tg*1.05?A*6*u*(1-u)/(tg*1.05):0,z=ss(.22*tg,.85*tg,t)*A,y=.09*sin(PI*cl((t-.22*tg)/(.63*tg))),z2=ss(tg+.03,tg+.32,t)*A,y2=.07*sin(PI*cl((t-tg-.03)/.29));return[s,v,[PIZ[0],y,PIZ[2]+z-s],[PDE[0],y2,PDE[2]+z2-s]]};

// qué gesto de lid.json sirve para cada cosa
const DE_LID={guardia:'guardia',ronda_iz:'ronda_iz',ronda_de:'ronda_de',ronda_at:'ronda_at',ronda_ad:'ronda_ad',tajo:'tajo',reves:'reves',alto:'alto',punta:'punta',segundo:'segundo',para:'para_esc',encaja:'encaja_cuerpo',encaja2:'encaja_pierna',abierto:'abierto',cae_a:'cae_a',cae_b:'cae_b',cae_c:'cae_c',grita:'grita',vigila:'vigila',al_suelo:'al_suelo',alza:'alza',cubre:'cubre',carga:'carga'},GIRAN=['guardia','ronda_iz','ronda_de','ronda_at','ronda_ad','vigila','cubre'];
/** el trozo de una carrera que se repite sin salto */
const lazo=(P,c,mi,ma)=>{const a=new Float32Array(NJ*4),b=new Float32Array(NJ*4),o={};let mj=1e9,r=[0,mi];for(let n=mi;n<=min(ma,c.n-3);n++)for(let i=1;i+n<c.n-1;i+=2){let d=0;for(const h of[0,3]){P.lee(c.ini+min(i+h,c.n-n-1),a,o);const y=o.y,z=o.c;P.lee(c.ini+min(i+h,c.n-n-1)+n,b,o);for(let j=0;j<NJ*4;j+=4){const q=abs(a[j]*b[j]+a[j+1]*b[j+1]+a[j+2]*b[j+2]+a[j+3]*b[j+3]);d+=1-q}d+=abs(y-o.y)*2+(z===o.c?0:.02)}if(d<mj){mj=d;r=[i,n]}}return r};
export async function gestosDe(M,lee,cen){const js=b=>JSON.parse(new TextDecoder().decode(b)),[a,b,pi,c,d]=await Promise.all([lee('ges.json').then(js),lee('ges.bin'),lee('lid-piel.json').then(js),lee('esp.json').then(js),lee('esp.bin')]);let PL=null;
 try{const[x,y]=await Promise.all([lee('lid.json').then(js),lee('lid.bin')]);if(x.n&&y.byteLength>=x.n*NJ*8)PL=paquete(x,y)}catch{}
 const PQ=paquete(a,b),PE=paquete(c,d),co=cocina(PQ,M.D.ind.huesos,pi.manos.R.agarre,cen),R={},nada=()=>{},de=(P,k,i0=0)=>(f,L,o)=>P.lee(P.c[k].ini+i0+f,L,o);
 // lo de repuesto
 for(const k in REPUESTO){const[n,f,o]=REPUESTO[k];R[k]=co(k,n,nada,{retoca:(u,t,K)=>f(K,t),...o})}
 const golpea=(n,k,A,ex)=>{const q=PQ.c[k],lu=LUNGE(q.golpe,A);R[n]=co(n,q.n,de(PQ,k),{golpe:q.golpe,fin:q.fin,retoca(u,t,K){const[,v,a,b]=lu(t);K.o.vx=0;K.o.vz=v;K.o.om=0;K.o.c=(a[1]>.01?0:3)|(b[1]>.01?0:12);piernas(K,a,b,.10+.06*ss(.4*q.golpe,q.golpe,t)*(1-ss(q.golpe,q.fin,t)),0,.10*ss(.3*q.golpe,q.golpe,t));K.escudo(ES,.85);ex&&ex(K,t,q.golpe)}})};
 golpea('tajo','tajo2',.42);golpea('reves','tajo1',.36);golpea('segundo','tajo1',.22);
 golpea('alto','tajo2',.40,(K,t,g)=>{const k=ss(0,.5*g,t)*(1-ss(.62*g,g*.95,t)),m=ss(.62*g,g*.95,t)*(1-ss(g+.15,g+.4,t));K.arma([-.24,1.62,.02],k,[-.8,.3,.3]);K.apunta([.25,.85,-.55],k);K.arma([-.05,1.30,.50],m);K.apunta([.10,-.15,1],m)});
 golpea('punta','lanzada',.45,(K,t,g)=>{const k=ss(0,.45*g,t)*(1-ss(.60*g,g*.95,t)),m=ss(.60*g,g*.95,t)*(1-ss(g+.12,g+.45,t));K.arma([-.38,1.42,-.10],k,[-.9,.2,-.4]);K.arma([-.12,1.42,.52],m);K.apunta([.06,-.05,1],max(k,m))});
 const tal=(n,k,o={})=>R[n]=co(n,PQ.c[k].n,de(PQ,k),{golpe:PQ.c[k].golpe,fin:PQ.c[k].fin,...o});const conE=k=>(u,t,K)=>K.escudo(ES,k*(1-ss(.0,.35,u)));tal('encaja','daño',{retoca:(u,t,K)=>K.escudo(ES,.6)});tal('encaja2','retrocede',{retoca:(u,t,K)=>K.escudo(ES,.7)});tal('cae_a','cae',{rigido:true,retoca:conE(1)});tal('cae_b','cae2',{rigido:true,retoca:conE(.8)});tal('cae_c','cae',{rigido:true,retoca:conE(1)});tal('levanta','levanta',{rigido:true});
 // correr: escudo recogido delante
 for(const[n,k]of[['corre','v104_48'],['corre2','v104_37']]){const q=PE.c[k],[i,m]=lazo(PE,q,30,54);R[n]=co(n,m,de(PE,k,i),{bucle:true,retoca:(u,t,K)=>{K.o.om=0;K.o.vx=0;K.escudo([.10,1.14,.36],.72)}})}
 const lid=[];if(PL)for(const k in DE_LID){const q=PL.c[DE_LID[k]];if(!q)continue;const L=GIRAN.includes(k);let i=0,n=q.n;if(L&&q.sost){i=round(q.sost[0]*FPS);n=max(8,min(q.n-i,round((q.sost[1]-q.sost[0])*FPS)))}R[k]=co(k,n,de(PL,DE_LID[k],i),{bucle:L,golpe:q.golpe||0,fin:q.fin,rigido:/^cae|suelo|alza/.test(k)});lid.push(k)}
 R.lid=lid;return R}

const TELA=[[[.40,.040,.026],[.50,.425,.300],[.30,.085,.040]],[[.040,.098,.250],[.385,.235,.095],[.110,.140,.060]]],CRIN=[[.55,.50,.42],[.03,.026,.024],[.30,.045,.03]];
export async function fondo(M,{lee,parejas=12,caidos=5,corren=4,semilla=5,figuras=[4,8]}={}){const CU=await cuerpos(lee),ca=CU.ca,cen=[(ca.x0+ca.x1)/2,ca.y1-.088,(ca.z0+ca.z1)/2];ca.alto=.088;const G=await gestosDe(M,lee,cen),{conPiel}=M.piel,az=azar(semilla*7919+11),basura=[],R2=(a,b)=>a+(b-a)*az();
 const NF=parejas*2+corren+6,NM=NF+caidos,H=[],SU=[];// hombres (los caídos, al final) y cosas sueltas
 // ---- mallas ----
 const hTex=new T.DataTexture(new Float32Array(NH*3*4*NM),NH*3,NM,T.RGBAFormat,T.FloatType);hTex.needsUpdate=true;basura.push(hTex);
 const gC=(()=>{const{P,N,B,W,K,S3}=CU,m=new Map(),I=S3[0];for(const v of I)if(!m.has(v))m.set(v,m.size);
  // la clámide: una rejilla que cuelga de los hombros
  const cw=7,ch=6,sp=M.D.ind.huesos.indexOf('spine01'),n0=m.size,n=n0+cw*ch,p=new Float32Array(n*3),q=new Int8Array(n*4),b=new Uint8Array(n*4),w=new Uint8Array(n*4),k=new Float32Array(n),CI=[];for(const[v,i]of m){p.set(P.subarray(v*3,v*3+3),i*3);q.set(N.subarray(v*4,v*4+4),i*4);b.set(B.subarray(v*4,v*4+4),i*4);w.set(W.subarray(v*4,v*4+4),i*4);k[i]=K[v]}
  for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const u=i/(cw-1)*2-1,v=j/(ch-1),o=n0+j*cw+i,g=u*1.55;p[o*3]=.018+(.185+.05*v)*sin(g);p[o*3+1]=1.462-.085*u*u-v*.80;p[o*3+2]=-.012-(.105+.03*v)*cos(g);q[o*4]=127*sin(g);q[o*4+2]=-127*cos(g);b[o*4]=sp;w[o*4]=255;k[o]=5+i*.01;if(i<cw-1&&j<ch-1)CI.push(o,o+1,o+cw,o+1,o+cw+1,o+cw)}
  const A={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(q,4,true),aI:new T.BufferAttribute(b,4),aW:new T.BufferAttribute(w,4,true),aP:new T.BufferAttribute(k,1)};return S3.map((s,t)=>{const g=new T.BufferGeometry();for(const x in A)g.setAttribute(x,A[x]);const I=s.map(v=>m.get(v)),c=I.length;I.push(...CI);if(t===0)I.push(...S3[2].map(v=>m.get(v)));g.setIndex(I);g.setDrawRange(0,c+CI.length);g.userData={n:c+CI.length,s0:c+CI.length,sn:t===0?S3[2].length:0};return g})})();
 const din=(n,k)=>new T.InstancedBufferAttribute(new Float32Array(n*k),k).setUsage(T.DynamicDrawUsage),mate=conPiel(new T.MeshStandardMaterial({roughness:1,metalness:1,envMapIntensity:1.15,side:2}),'lid-fondo-cuerpo',hTex,{gente:true,f:s=>{s.uniforms.solD=M.U.L;s.uniforms.tCieF=M.U.tCie;cuerpoS(s)}}),fon=M.piel.fondo(hTex,true);basura.push(mate,fon);
 const cuerpo=gC.map((g,t)=>{const at={aF:din(NM,1),aV:din(NM,4),aA:din(NM,4),aT:din(NM,3)};for(const k in at)g.setAttribute(k,at[k]);const m=new T.InstancedMesh(g,mate,NM);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.receiveShadow=t===0;m.castShadow=t===0;m.name='lid-fondo-'+t;if(t===0){m.customDepthMaterial=fon;const{n,s0,sn}=g.userData;m.onBeforeShadow=()=>g.setDrawRange(s0,sn);m.onBeforeRender=()=>g.setDrawRange(0,n)}M.e.add(m);basura.push(g);return{m,at,tr:g.userData.n/3,ts:g.userData.sn/3,n:0}});
 const pieza=(rj,N,clave)=>{const g=rj.g,at={aG:din(N,4),aT:din(N,3)};for(const k in at)g.setAttribute(k,at[k]);const m=new T.InstancedMesh(g,M.prep(new T.MeshStandardMaterial({roughness:1,metalness:1,envMapIntensity:1.5,side:2}),'lid-fondo-hierro',s=>{s.uniforms.solD=M.U.L;s.uniforms.tCieF=M.U.tCie;hierroS(rj.t)(s)}),N);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.name=clave;M.e.add(m);basura.push(g,rj.t,m.material);return{m,at,tr:rj.tr,n:0,N}},CH=pieza(chapas(ca),NM*2+4,'lid-fondo-chapa'),PA=pieza(palos(ca),NM*2+4,'lid-fondo-palo');
 // ---- sombra larga hacia ti y mancha bajo los pies: una tira por hombre, que oscurece el suelo ----
 const SO=(()=>{const g=new T.PlaneGeometry(1,1,1,5),at={aS:din(NM,4),aH:din(NM,4)};for(const k in at)g.setAttribute(k,at[k]);const mt=M.sueltos({fogDensity:{value:.03}},new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12,
   vertexShader:`attribute vec4 aS,aH;uniform vec3 L;uniform float fogDensity;varying vec2 u;varying vec4 h;void main(){u=vec2(position.x*2.,position.y+.5);h=aH;vec2 d=-normalize(L.xz),s=vec2(-d.y,d.x);float La=aS.w>0.?4.6:1.5,l=u.y*La-(aS.w>0.?.38:.75);vec2 p=aS.xy+d*l+s*u.x*(aS.w>0.?.46:1.05);float k=l/3.4,y=k<.5?mix(aH.x,aH.y,max(k,0.)*2.):mix(aH.y,aH.z,k*2.-1.);vec4 v=viewMatrix*vec4(p.x,y+.025,p.y,1.);h.w=aH.w*exp(-fogDensity*fogDensity*dot(v.xyz,v.xyz));h.x=l;h.y=aS.w;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec2 u;varying vec4 h;void main(){float o;if(h.y>0.){float w=.36+.09*h.x,x=abs(u.x)*.46,b=.05+.045*h.x;float pi=smoothstep(b,.0,abs(x-.13)-.055)*.8,cu=smoothstep(w,.10,x);o=mix(pi,cu,smoothstep(.2,1.6,h.x))*exp(-max(h.x,0.)*.42)*smoothstep(1.,.70,u.y)*smoothstep(-.38,.02,h.x)*.62;o=max(o,.74*exp(-(x*x*14.+h.x*h.x*8.)));o*=smoothstep(1.,.55,abs(u.x));}else{vec2 q=vec2(u.x,u.y*2.-1.);o=.80*smoothstep(1.,.15,length(q));}gl_FragColor=vec4(vec3(1.-o*h.w*vec3(.96,.93,.90)),1.);}`})),m=new T.InstancedMesh(g,mt,NM);m.frustumCulled=false;m.count=0;m.renderOrder=1;m.name='lid-fondo-sombras';M.e.add(m);basura.push(g,mt);return{m,at,mt,n:0}})();
 // ---- lo que salta: barro y agua, contra el sol ----
 const NP=420,GO=(()=>{const g=new T.BufferGeometry(),p=new Float32Array(NP*3),v=new Float32Array(NP*4).fill(-99),c=new Float32Array(NP*4),tt={value:0};for(const[n,a,q]of[['position',p,3],['aV',v,4],['aC',c,4]])g.setAttribute(n,new T.BufferAttribute(a,q).setUsage(T.DynamicDrawUsage));
  const mt=M.sueltos({tt,fogDensity:{value:.03},cS:{value:M.sol.color}},new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 aV,aC;uniform float tt,fogDensity;uniform vec2 uRes;uniform vec3 L,cS;varying vec4 q;varying vec3 c;
void main(){float s=tt-aV.w,k=s/aC.z;if(k<0.||k>1.){gl_Position=vec4(0.,0.,2.,0.);gl_PointSize=0.;return;}vec3 p=position+aV.xyz*(1.-exp(-1.1*s))/1.1;p.y-=4.9*s*s;float en=step(p.y,aC.w);p.y=max(p.y,aC.w);vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz),px=aC.y*projectionMatrix[1][1]*.5/uRes.y/d;vec3 di=normalize(p-cameraPosition);float at=pow(max(dot(di,L),0.),3.);
 c=aC.x<.5?vec3(.040,.029,.021)*(1.+at):mix(vec3(.16,.15,.14),cS*2.4,.10+.90*at*at);vec3 vl=vec3(aV.x,aV.y-9.8*s,aV.z);vec2 e=(viewMatrix*vec4(vl,0.)).xy;q=vec4(aC.x,exp(-fogDensity*fogDensity*d*d)*(1.-en*aC.x)*smoothstep(1.,.75,k)*min(1.,px/1.3),atan(e.y,e.x),aC.x<.5?1.:.30);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*(aC.x<.5?1.:1.9),1.3,60.);}`,
   fragmentShader:`uniform vec2 uRes;varying vec4 q;varying vec3 c;void main(){vec2 u=gl_PointCoord*2.-1.;u.y=-u.y;float a=cos(q.z),b=sin(q.z);u=vec2(a*u.x+b*u.y,-b*u.x+a*u.y);u.y/=q.w;float o=smoothstep(1.,.45,length(u)+.22*sin(u.x*4.+q.z*7.)*(1.-q.x));o*=q.y*mix(.95,.60,q.x);if(o<.01)discard;gl_FragColor=vec4(c,o);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})),m=new T.Points(g,mt);m.frustumCulled=false;m.renderOrder=6;m.visible=false;m.name='lid-fondo-gotas';M.e.add(m);basura.push(g,mt);let k=0,hasta=0;
  return{m,mt,tt,/** qué: 0 terrón, 1 agua */echa(q,x,y,z,vx,vy,vz,ta,du,su){const j=k++%NP;p[j*3]=x;p[j*3+1]=y;p[j*3+2]=z;v[j*4]=vx;v[j*4+1]=vy;v[j*4+2]=vz;v[j*4+3]=tt.value;c[j*4]=q;c[j*4+1]=ta;c[j*4+2]=du;c[j*4+3]=su;hasta=max(hasta,tt.value+du);m.visible=true;for(const n in g.attributes)g.attributes[n].needsUpdate=true},paso(dt){tt.value+=dt;if(tt.value>hasta)m.visible=false}}})();
 const alt=M.alt,charco=(x,z)=>M.hondo?M.hondo(x,z)>.004:false;
 /** un pie que pisa fuerte o un cuerpo que cae: n cosas, con fuerza f y hacia dónde iba (vx,vz) */
 const salta=(x,z,n,f,vx=0,vz=0,r=.08,gr=1)=>{const y=alt(x,z),w=charco(x,z);for(let i=0;i<n;i++){const a=az()*PI2,q=az()<(w?.80:.35)?1:0,s=f*(.5+.9*az());GO.echa(q,x+sin(a)*r,y+.03,z+cos(a)*r,sin(a)*s*.75+vx*.45,(1.1+1.7*az())*s,cos(a)*s*.75+vz*.45,(q?.024+.034*az():.022+.058*az()*az())*gr,.45+.55*az(),y-.02)}};
 // ---- hombres ----
 const hombre=(ba,o={})=>{const i=H.length,te=TELA[ba],lz=o.lanza??az()<.30,ve=[0,1,2,3,1,0][floor(az()*6)],h={i,x:0,z:0,y:0,g:0,ba,c:G.guardia,t:az()*3,rit:1,esc:1,emp:0,te_:0,mz:0,mv:6,fi:new Float32Array(PASO),pr:new Float32Array(PASO),k:R2(.95,1.05),est:'lucha',q:0,con:0,hun:0,tm:0,vis:false,lo:2,d:99,p:null,ya:0,yx:1e9,yz:0,ay:[0,0,0],ax:0,az:0,mat:null,
   arma:lz?PALO.lanza:az()<.16?PALO.maza:az()<.4?PALO.kopis:PALO.xifos,casco:[CHAPA.pilos,CHAPA.frigio,CHAPA.beocio,CHAPA.calcidico,CHAPA.pilos,CHAPA.frigio,CHAPA.pelo][floor(az()*7)],fie:0,escudo:az()<.10?-1:az()<.24?CHAPA.pelta:CHAPA.aspis,ces:R2(.88,1.02),ve,gr:ve&&ve<3&&az()<.6?1:0,sem:az(),capa:ve!==3&&az()<.34?1:0,te:te[floor(az()*3)].map(x=>x*R2(.85,1.15)),pin:(az()<.5?TELA[ba][0]:TELA[ba][floor(az()*3)]).map(x=>x*.78),cr:CRIN[floor(az()*3)],pen:0,suc:R2(.05,.55)};if(h.casco===CHAPA.pilos&&az()<.4)h.fie=1;h.pen=h.casco===CHAPA.calcidico||h.casco===CHAPA.frigio&&az()<.25?1:0;Object.assign(h,o);H.push(h);return h};
 const fila=h=>{const c=h.c,n=c.n,M_=c.M,O=h.fi;let f=h.t*FPS,i,j;if(c.bucle){f=(f%n+n)%n;i=floor(f)%n;j=(i+1)%n}else{f=cl(f,0,n-1);i=floor(f);j=min(n-1,i+1)}const u=f-floor(f),a=i*PASO,b=j*PASO,v=1-u;if(h.mz>0){const k=h.mz*h.mz*(3-2*h.mz),A=v*(1-k),B=u*(1-k),P=h.pr;for(let m=0;m<PASO;m++)O[m]=A*M_[a+m]+B*M_[b+m]+k*P[m]}else for(let m=0;m<PASO;m++)O[m]=v*M_[a+m]+u*M_[b+m];return i};
 const haz=(h,n,rit=1,fun=.17,desde=0)=>{const c=G[n]||G.guardia;if(h.c===c&&c.bucle)return;fila(h);h.pr.set(h.fi);h.mz=1;h.mv=1/fun;h.c=c;h.t=c.bucle?az()*c.n/FPS:desde;h.rit=rit;h.esc=1;h.emp=0;h.te_=0},libre=h=>h.c.bucle||h.t>=h.c.fin-.02;
 const mueve=(h,dt)=>{h.mz=max(0,h.mz-dt*h.mv);const c=h.c,i=c.bucle?floor(h.t*FPS)%c.n:min(c.n-1,floor(h.t*FPS));if(c.bucle||i<c.n-1){const s=sin(h.g),k=cos(h.g),e=h.esc*h.rit*dt,vx=c.v[i*3]*e,vz=c.v[i*3+1]*e+(h.te_>h.t?h.emp*dt:0);h.x+=vx*k+vz*s;h.z+=vz*k-vx*s;h.g+=c.v[i*3+2]*h.rit*dt}h.t+=dt*h.rit;if(c.bucle&&h.t>1e3)h.t%=c.n/FPS;
  // pisadas que salpican
  const co=c.con[i];if(h.vis&&h.d<30){for(let l=0;l<2;l++){const m=l?12:3;if(co&m&&!(h.con&m)&&h.mz<.6){const f=i*6+l*3,s=sin(h.g),k=cos(h.g),X=c.pie[f],Z=c.pie[f+2]+.08,co_=/corre/.test(c.nom);if(co_||az()<.6)salta(h.x+X*k+Z*s,h.z+Z*k-X*s,co_?9:4,co_?1.15:.62,co_?s*2.2:0,co_?k*2.2:0)}}}h.con=co};
 const PJ=[],SITIOS=[[-6.6,-9.2],[5.6,-10.4],[-1.8,-14.6],[11.6,-13.6],[-13.4,-14],[4.2,-20.5],[-7.4,-22],[14.5,-5.2],[19.5,-1.5],[12.5,2.6],[2.6,12.6],[-8.6,10.2],[-17.5,-5],[17.5,-21],[9.5,-28],[13,5],[-12,7]],mira=(h,g,dt,v=4)=>{h.g+=cl(ang(g-h.g),-v*dt,v*dt)*.8};
 const F={tr:0,viveza:1,oye:null,G,H,PJ,llamadas:0,_:{salta}};
 for(let k=0;k<parejas;k++){const[x,z]=SITIOS[k%SITIOS.length],p={k,cx:x,cz:z,hx:x,hz:z,a:null,b:null,est:'ronda',t:R2(.1,1.6),d:2,gi:az()<.5?1:-1,cu:floor(R2(4,20)),turno:az()<.5?0:1,cola:[]},g=-atan2(x,z)*0+R2(-.5,.5)+(az()<.5?0:PI);p.a=hombre(0);p.b=hombre(1);for(const h of[p.a,p.b])h.p=p;p.d=p.a.arma===2||p.b.arma===2?2.65:2.15;const s=p.d/2;p.a.x=x-cos(g)*s;p.a.z=z+sin(g)*s;p.b.x=x+cos(g)*s;p.b.z=z-sin(g)*s;p.a.g=atan2(p.b.x-p.a.x,p.b.z-p.a.z);p.b.g=p.a.g+PI;PJ.push(p)}
 const CO=[];for(let k=0;k<corren;k++){const h=hombre(k%2?0:0,{lanza:k===0});h.est='corre';CO.push(h)}const RE=[];for(let k=0;k<6;k++){const h=hombre(k%2);h.est='fuera';RE.push(h)}
 const grupo={t:1.5,on:false,x1:0,z1:0};
 // ---- caídos, medio hundidos: dos cerca, los demás repartidos ----
 const CAI=[[-3.7,-3.5,2.55,'cae_a'],[7.6,-3.5,-2.3,'cae_b'],[-1.6,-10.4,-1.2,'cae_c'],[7.6,-7.7,1.9,'cae_a'],[-9.3,-6.4,.2,'cae_b'],[2.6,-15.5,2.9,'cae_a'],[-5.2,-17.5,1.1,'cae_b']];const nn=new V3(),qq=new T.Quaternion(),q2=new T.Quaternion(),up=new V3(0,1,0),pp=new V3(),sc=new V3();
 const suelta=(ch,tipo,x,y,z,rx,ry,rz,k,te,sem,suc=.55)=>{const m=new T.Matrix4().compose(pp.set(x,y,z),qq.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),sc.setScalar(k));SU.push({ch,tipo,m:m.elements.slice(),x,z,te,sem,suc})};
 for(let k=0;k<caidos;k++){const[x,z,g,n]=CAI[k%CAI.length],h=hombre(k%2,{est:'yace',ve:[1,0,2,1,0][k%5],capa:0,suc:.85,casco:[1,4,3,0,2][k%5],escudo:-1,arma:-1,gr:k===2?1:0});h.te=h.te.map(x=>x*.55+.012);h.cr=h.cr.map(x=>x*.3+.012);h.x=x;h.z=z;h.g=g;h.c=G[n];h.t=99;fila(h);// apoyado en el suelo de verdad: por el tronco
  const M_=h.fi,ro=[M_[13*12+3]+M_[13*12]*.018+M_[13*12+1]*1.1,M_[13*12+11]+M_[13*12+8]*.018+M_[13*12+9]*1.1],d=.7,X=x+ro[0]*cos(g)+ro[1]*sin(g),Z=z+ro[1]*cos(g)-ro[0]*sin(g);h.cx=X;h.cz=Z;nn.set((alt(X-d,Z)-alt(X+d,Z))/(2*d),1,(alt(X,Z-d)-alt(X,Z+d))/(2*d)).normalize();q2.setFromUnitVectors(up,nn).multiply(qq.setFromAxisAngle(up,g));const y=(alt(X,Z)*2+alt(x,z)+alt(2*X-x,2*Z-z))/4-.085;pp.set(-ro[0],0,-ro[1]).applyQuaternion(q2).add(sc.set(X,y,Z));const p2=pp.clone();h.mat=new T.Matrix4().compose(p2,q2,sc.setScalar(1)).elements.slice();h.y=y;
  const a=g+(k%2?-1.55:1.55),r=1.15;if(k!==3)suelta(0,k===1?CHAPA.pelta:CHAPA.aspis,X+sin(a)*r,alt(X+sin(a)*r,Z+cos(a)*r)-.035,Z+cos(a)*r,-1.22+.16*sin(k*3),atan2(-X,-Z)+.5*sin(k*5),.12,.96,h.te,az());if(k%2===0)suelta(1,k===2?PALO.lanza:PALO.xifos,X-sin(a)*.9,alt(X-sin(a)*.9,Z-cos(a)*.9)+.03,Z-cos(a)*.9,0,k*2.1,.04,1,h.te,az())}
 const PEL=['tajo','reves','alto','punta'];
 const huye=(h)=>{h.est='fuera';h.p=null;RE.push(h)};
 /** a pega a b: la zancada se ajusta para llegar, y b empieza a responder a tiempo */
 const ataca=(p,a,b,n)=>{if(a.arma===PALO.lanza)n=az()<.8?'punta':'alto';if(a.arma===PALO.maza&&n==='punta')n='alto';const rit=R2(.92,1.12);haz(a,n,rit,.14);const c=a.c,tg=(c.golpe||.5)/rit,D=hypot(b.x-a.x,b.z-a.z),al=a.arma===PALO.lanza?1.80:1.17,fa=max(-.25,D-al);if(c.av>.12)a.esc=cl(fa/c.av,.35,2.2);else{a.emp=fa/tg;a.te_=c.golpe||.5}
  let r;p.cu--;if(p.cu<=0&&F.viveza>.15)r='cae';else{const u=az();r=b.escudo<0?(u<.5?'esq':u<.8?'encaja':'encaja2'):u<.60?'para':u<.76?'encaja':u<.84?'encaja2':u<.90&&G.al_suelo&&G.alza?'al_suelo':u<.93&&G.abierto?'abierto':'esq'}
  const nr=r==='cae'?['cae_a','cae_b','cae_c'][floor(az()*3)]:r==='esq'?'ronda_at':r,cr=G[nr],an=r==='cae'?.06:r==='esq'?.35:min(tg-.02,cr.golpe||.1);if(r==='para'&&G.cubre&&tg>.45)p.cola.push([tg-.42,()=>haz(b,'cubre',1,.16)]);p.cola.push([max(.01,tg-an),()=>{haz(b,nr,1,r==='cae'?.10:.12);if(r==='esq')b.q=.55;if(r==='al_suelo'){b.est='cae';p.est='rodilla';p.t=R2(.7,1.6)}if(r==='cae'){b.est='cae';p.est='caido';p.t=R2(1.2,2.8)}}],[tg,()=>{const x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=alt(x,z)+1.25,q=r==='para'?'esc':r==='esq'?'aire':'carne';F.oye&&F.oye(q,x,y,z);if(b.vis&&b.d<26&&r!=='esq'){const g=a.g;for(let i=0;i<7;i++)GO.echa(az()<.45?1:0,b.x*.65+a.x*.35,y,b.z*.65+a.z*.35,sin(g)*R2(-.6,1.6)+R2(-1.1,1.1),R2(.2,2.2),cos(g)*R2(-.6,1.6)+R2(-1.1,1.1),R2(.014,.034),R2(.4,.8),y-1.3)}}]);
  if(r==='cae'){const td=tg+(cr.golpe||.7)*.95;p.cola.push([td,()=>{const s=sin(b.g),k=cos(b.g),e=/a|c/.test(nr.slice(-1))?-.6:.6;salta(b.x+s*e,b.z+k*e,34,1.5,0,0,.40,1.5);salta(b.x,b.z,14,1.0,0,0,.25,1.2);M.pisa&&hypot(b.x,b.z)<11&&M.pisa(b.x+s*e,b.z+k*e,2,b.g);F.oye&&F.oye('cae',b.x,alt(b.x,b.z),b.z)}],[tg+.75,()=>{if(libre(a))haz(a,az()<.55?'grita':'vigila',1,.25)}]);p.sig=null}
  else if(r==='al_suelo')p.sig=null;
  else{const u=az(),v=F.viveza;p.t=u<.30*v?tg+R2(.12,.3):u<.62*v?tg+R2(.45,.7):tg+R2(.6,2.2)/max(.12,v);p.sig=u<.30*v?a:u<.62*v?b:null}};
 const entra=(p,quien)=>{const h=RE.shift();if(!h)return false;const g=az()<.5?-1:1;h.est='llega';h.p=p;h.ba=quien;h.hun=0;h.x=p.cx+g*R2(4,9);h.z=p.cz>-4?p.cz-g*R2(10,14):min(-25,p.cz-R2(8,12));h.c=G.corre;h.t=az();h.rit=R2(.72,.9);h.esc=1;h.mz=0;h.g=atan2(p.cx-h.x,p.cz-h.z);if(quien)p.b=h;else p.a=h;p.cu=floor(R2(8,20));p.d=p.a.arma===2||p.b.arma===2?2.65:2.15;return true};
 const pareja=(p,dt)=>{for(let i=p.cola.length;i--;){const c=p.cola[i];if((c[0]-=dt)<=0){p.cola.splice(i,1);c[1]()}}
  // nadie se arrima a quien mira: el sitio de la pareja se aparta
  const C=M.cam.position,dc=hypot(p.hx-C.x,p.hz-C.z),r=9.8;let ox=p.hx,oz=p.hz;if(dc<r){ox=C.x+(p.hx-C.x)/(dc||1)*r;oz=C.z+(p.hz-C.z)/(dc||1)*r}{const l=hypot(ox,oz);if(l<10.2){ox*=10.2/l;oz*=10.2/l}}p.cx=ox;p.cz=oz;
  const{a,b}=p,v=F.viveza;if(p.est==='caido'){const g=a.est==='cae'||a.est==='muerto'?b:a,m=g===a?b:a;if(m.est==='cae'&&m.t>=m.c.fin){m.est='muerto';m.tm=0}if(g.c.nom==='grita'&&libre(g))haz(g,'vigila',1,.3);p.t-=dt*max(.05,v);if(p.t<=0&&m.est==='muerto'){if(entra(p,m===b?1:0)){m.p=null;p.est='llega'}else p.t=2}return}
  const dx=b.x-a.x,dz=b.z-a.z,D=hypot(dx,dz)||1,ga=atan2(dx,dz);
  if(p.est==='rodilla'){const m=a.est==='cae'?a:b,g=m===a?b:a;if(libre(g)&&!g.c.bucle)haz(g,'ronda_at',1,.25);if(m.c.nom==='al_suelo'&&m.t>=m.c.fin){p.t-=dt;if(p.t<=0)haz(m,'alza',1.1,.2)}else if(m.c.nom!=='al_suelo'&&libre(m)){m.est='lucha';haz(m,'guardia',1,.25);p.est='ronda';p.t=R2(.2,.8)}return}
  if(p.est==='llega'){const n=a.est==='llega'?a:b,g=n===a?b:a,gn=n===a?ga:ga+PI,go=gn+PI;mira(n,gn,dt,3);if(D<7){mira(g,go,dt);if(g.c.nom==='vigila'||g.c.nom==='grita'&&libre(g))haz(g,'guardia',1,.3)}else if(libre(g)&&!g.c.bucle)haz(g,'vigila',1,.3);if(D<p.d+.9){n.est='lucha';haz(n,az()<.6?'ronda_ad':'guardia',1,.22);n.q=.4;p.est='ronda';p.t=R2(.3,.9)}return}
  // se rondan
  const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,ex=ox-mx,ez=oz-mz,el=hypot(ex,ez),em=el>.35?min(.22,el*.12)*dt/el:0;
  for(let w=0;w<2;w++){const h=w?b:a,g=w?ga+PI:ga,li=libre(h);if(h.c.bucle||h.t<(h.c.golpe||0))mira(h,g,dt,h.c.bucle?4:2.2);else if(li)mira(h,g,dt);if(li){h.q-=dt;h.x+=ex*em;h.z+=ez*em;if(!h.c.bucle||h.q<=0){const e=D-p.d;let n='guardia';if(e>.28)n='ronda_ad';else if(e<-.30)n='ronda_at';else if(p.gi)n=p.gi>0?'ronda_iz':'ronda_de';haz(h,n,n==='guardia'?1:R2(.85,1.1),h.c.bucle?.25:.22);h.q=R2(.35,.8)}}}
  if(az()<dt*.5){const e=ang(2*(ga-atan2(mx-C.x,mz-C.z)-PI/2))/2;p.gi=abs(e)>.5?(e>0?1:-1):az()<.45?0:az()<.5?1:-1}p.t-=dt;
  if(p.t<=0&&libre(a)&&libre(b)&&D<p.d+.75&&!p.cola.length){let q=p.sig;p.sig=null;const se=!!q;if(!q){if(az()<.65)p.turno^=1;q=p.turno?b:a}if(v<=.02){p.t=1;return}ataca(p,q,q===a?b:a,se&&az()<.6?'segundo':G.carga&&D>1.9&&q.escudo>=0&&az()<.16?'carga':PEL[floor(az()*4)])}
  // el mismo sigue pegando aunque el otro aún encaje
  else if(p.t<=0&&p.sig&&libre(p.sig)&&!p.cola.length){const q=p.sig;p.sig=null;ataca(p,q,q===a?b:a,'segundo')}
  if(!libre(a)&&!libre(b))return;if(D<1.05){const e=(1.05-D)*dt*3/D;a.x-=dx*e;a.z-=dz*e;b.x+=dx*e;b.z+=dz*e}};
 const corre=dt=>{if(!grupo.on){grupo.t-=dt*max(.02,F.viveza);if(grupo.t>0){return}grupo.on=true;const s=az()<.5?-1:1,z0=R2(-27,-18),z1=R2(-25,-13.5);grupo.x1=-s*36;grupo.z1=z1;CO.forEach((h,k)=>{h.x=s*(30+k*2.3+az()*1.2);h.z=z0+(k%2?1.3:-.6)*R2(.7,1.2);h.dz=h.z-z0;h.c=k%2?G.corre:G.corre2;h.t=az()*2;h.rit=R2(.78,.92);h.esc=1;h.mz=0;h.est='corre';h.g=s>0?-PI/2:PI/2})}
  let vi=0;for(const h of CO){if(h.est!=='corre'){continue}const dx=grupo.x1-h.x,dz=grupo.z1+h.dz-h.z;if(abs(dx)<2){h.est='lejos';continue}vi++;let g=atan2(dx,dz);for(const o of H){if(o===h||o.est==='fuera'||o.est==='lejos'||o.est==='corre')continue;const ex=h.x-(o.cx??o.x),ez=h.z-(o.cz??o.z),l=hypot(ex,ez);if(l<2.6){const la=sin(h.g)*ez-cos(h.g)*ex;g+=(la>0?-1:1)*(2.6-l)*.45}}mira(h,g,dt,2.4);mueve(h,dt)}if(!vi){grupo.on=false;grupo.t=R2(5,13)}};
 // ---- a la tarjeta ----
 const fr=new T.Frustum(),mp=new T.Matrix4(),esf=new T.Sphere(new V3(),2.3),Lz=[0,0,0];
 const mete=(q,A,L,o,k,vx=null)=>{// matriz del hombre (columnas) × pieza 3×4 (filas), con talla k
  const E=q.m.instanceMatrix.array,n=q.n*16;for(let c=0;c<4;c++){const s=c<3?k:1,x=L[o+c],y=L[o+4+c],z=L[o+8+c],w=c===3?1:0;E[n+c*4]=(A[0]*x+A[4]*y+A[8]*z)*s+A[12]*w;E[n+c*4+1]=(A[1]*x+A[5]*y+A[9]*z)*s+A[13]*w;E[n+c*4+2]=(A[2]*x+A[6]*y+A[10]*z)*s+A[14]*w;E[n+c*4+3]=w}},pinta=(q,t,s,d,f,c)=>{const g=q.at.aG.array,n=q.n*4;g[n]=t;g[n+1]=s;g[n+2]=d;g[n+3]=f;q.at.aT.array.set(c,q.n*3);q.n++};
 const TOPE=44500,CE=[],/* por distancia y en el sitio: el sort de la casa deja una lista por cuadro */ordena=L=>{for(let i=1;i<L.length;i++){const h=L[i];let j=i-1;while(j>=0&&L[j].d>h.d){L[j+1]=L[j];j--}L[j+1]=h}},CALVO=[.035,.024,.016],FI=figuras;let nFi=0;const mh=new Float32Array(16);mh[5]=1;mh[15]=1;const la=new Float32Array(12);
 const sube=()=>{const C=M.cam;mp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);fr.setFromProjectionMatrix(mp);const ex=C.matrixWorld.elements,cx=ex[12],cz=ex[14],ta=Math.tan(C.fov*PI/360)/.554;for(const q of cuerpo)q.n=0;CH.n=PA.n=SO.n=0;let r=0;const Z=hTex.image.data;
  // el reparto de detalle: todos empiezan en la talla pequeña y suben los más cercanos mientras quede cuenta de triángulos
  {CE.length=0;let tr=TOPE-SU.length*CH.tr;for(const h of H){if(h.est==='fuera'||h.est==='lejos')continue;const ya=h.est==='yace',px=ya?h.cx:h.x,pz=ya?h.cz:h.z;esf.center.set(px,(h.y||0)+.95,pz);if(!fr.intersectsSphere(esf)){h.lo=2;continue}h.d=hypot(px-cx,pz-cz)*ta-(h.lo<2?.7:0);h.lo=2;tr-=cuerpo[2].tr+CH.tr*(h.escudo>=0?2:1)+PA.tr*((h.pen?1:0)+(h.arma>=0?1:0))+10;CE.push(h)}ordena(CE);let n1=0;
   for(const h of CE){const ya=h.est==='yace',l=ya?(h.d<7.5?0:h.d<13?1:2):h.d<16&&n1<6?1:2;if(l===2)continue;const c=cuerpo[l].tr+cuerpo[l].ts*(l===0?1:0)-cuerpo[2].tr;if(c>tr)continue;tr-=c;h.lo=l;if(!ya)n1++}}
  for(const h of H){if(h.est==='fuera'||h.est==='lejos'){h.vis=false;continue}const ya=h.est==='yace',px=ya?h.cx:h.x,pz=ya?h.cz:h.z;if(!ya&&(abs(h.x-h.yx)>.06||abs(h.z-h.yz)>.06)){h.yx=h.x;h.yz=h.z;h.ya=alt(h.x,h.z);if(abs(h.x-h.ax)+abs(h.z-h.az)>.4){h.ax=h.x;h.az=h.z;const L=M.U.L.value,l=hypot(L.x,L.z)||1;for(let k=0;k<3;k++)h.ay[k]=alt(h.x-L.x/l*1.7*k,h.z-L.z/l*1.7*k)}}if(!ya){const y=h.ya-.022-h.hun;h.y=h.nac?h.y+(y-h.y)*.35:y;h.nac=1}
   esf.center.set(px,h.y+.95,pz);h.d=hypot(px-cx,pz-cz)*ta;h.vis=fr.intersectsSphere(esf);if(!h.vis)continue;if(!ya)fila(h);const O=h.fi;{const o=r*NH*12;for(let i=0;i<NH*12;i++)Z[o+i]=O[i]}let A=h.mat;if(!A){const s=sin(h.g)*h.k,c=cos(h.g)*h.k;mh[0]=c;mh[2]=-s;mh[5]=h.k;mh[8]=s;mh[10]=c;mh[12]=h.x;mh[13]=h.y;mh[14]=h.z;A=mh}
   const li=h.lo;const q=cuerpo[li],n=q.n++,a=q.at;q.m.instanceMatrix.array.set(A,n*16);a.aF.array[n]=r;a.aV.array[n*4]=h.ve;a.aV.array[n*4+1]=h.gr;a.aV.array[n*4+2]=h.sem;a.aV.array[n*4+3]=h.capa;a.aA.array[n*4+3]=h.suc;
   // la clámide se queda atrás y flamea
   {const co=h.est==='corre'||h.est==='llega',t=GO.tt.value;a.aA.array[n*4]=.10*sin(t*2.1+h.sem*9);a.aA.array[n*4+1]=co?.10*sin(t*9+h.sem*7):0;a.aA.array[n*4+2]=ya?0:(co?-1.25-.25*sin(t*7.3+h.sem*20):-.16-.10*sin(t*1.7+h.sem*20))}
   a.aT.array.set(h.te,n*3);r++;
   const ho=(NH+2)*12;mete(CH,A,O,ho,1);pinta(CH,h.casco,h.sem,h.suc*.8,h.fie,h.fie?h.cr:h.casco===CHAPA.pelo?CALVO:h.te);if(h.pen){mete(PA,A,O,ho,1);pinta(PA,PALO.penacho,h.sem,h.suc*.5,0,h.cr)}
   if(h.escudo>=0){mete(CH,A,O,NH*12,h.ces);pinta(CH,h.escudo,h.sem,h.suc,0,h.pin)}
   if(h.arma>=0){const o=(NH+1)*12;if(h.arma===PALO.lanza&&h.est!=='cae'&&h.est!=='muerto'){// el asta, siempre hacia delante
     const b=h.est==='corre'||h.est==='llega'?.55:.16,k=.86;let x=O[o]*(1-k)+.10*k,y=O[o+4]*(1-k)*.5+b*k,z=O[o+8]*(1-k)*.3+k,l=hypot(x,y,z);x/=l;y/=l;z/=l;const m=hypot(x,z),ux=-x*y/m,uy=m,uz=-z*y/m;la[0]=x;la[4]=y;la[8]=z;la[1]=ux;la[5]=uy;la[9]=uz;la[2]=y*uz-z*uy;la[6]=z*ux-x*uz;la[10]=x*uy-y*ux;la[3]=O[o+3];la[7]=O[o+7];la[11]=O[o+11];mete(PA,A,la,0,1)}else mete(PA,A,O,o,h.arma===PALO.maza?1:1.06);pinta(PA,h.arma,h.sem,h.suc*.4,0,h.te)}
   {const s=SO.n++*4,S=SO.at.aS.array,B=SO.at.aH.array;S[s]=px;S[s+1]=pz;S[s+2]=0;const tum=ya||h.est==='muerto'||h.est==='cae'&&h.t>.9;S[s+3]=tum?-1:1;B[s]=ya?h.y+.07:h.ay[0];B[s+1]=ya?h.y+.07:h.ay[1];B[s+2]=ya?h.y+.07:h.ay[2];B[s+3]=h.hun?max(0,1-h.hun*4):1}}
  for(const s of SU){const d=hypot(s.x-cx,s.z-cz);esf.center.set(s.x,0,s.z);if(!fr.intersectsSphere(esf))continue;const q=s.ch?PA:CH;q.m.instanceMatrix.array.set(s.m,q.n*16);pinta(q,s.tipo,s.sem,s.suc,0,s.te)}
  // el reflejo de los más cercanos en los charcos lo pinta el campo, si sabe
  if(M.figura){let n=0;CE.length=0;for(const h of H)if(h.vis&&h.est!=='yace'&&h.est!=='muerto'&&h.est!=='cae'&&h.d<24)CE.push(h);ordena(CE);for(;n<FI[1];n++){const h=CE[n],i=FI[0]+n;if(h){for(let k=0;k<3;k++)Lz[k]=h.te[k]*.22+.012;M.figura(i,h.x,h.z,1.74*h.k,.25,Lz,false)}else if(n<nFi)M.figura(i,0,900,.1,.01,Lz,false)}nFi=min(CE.length,FI[1])}
  hTex.needsUpdate=true;let tr=0,ll=0;for(const q of LI){q.m.count=q.n;q.m.visible=q.n>0;if(!q.n)continue;ll++;q.m.instanceMatrix.needsUpdate=true;for(const k in q.at)q.at[k].needsUpdate=true;tr+=q.n*(q.tr||10);if(q.ts){tr+=q.n*q.ts;ll++}}if(GO.m.visible)ll++;F.tr=tr;F.llamadas=ll;const fo=M.e.fog?.density??.03;SO.mt.uniforms.fogDensity.value=fo;GO.mt.uniforms.fogDensity.value=fo};
 const LI=[...cuerpo,CH,PA,SO];
 F.paso=dt=>{dt=min(dt,.1);GO.paso(dt);for(const p of PJ){pareja(p,dt);if(p.a.est!=='muerto')mueve(p.a,dt);if(p.b.est!=='muerto')mueve(p.b,dt)}corre(dt);for(const h of H)if(h.est==='muerto'){h.tm+=dt;h.mz=0;if(!h.p&&h.tm>(RE.length>2?22:9)){h.hun+=dt*.035;if(h.hun>.34){h.hun=0;huye(h)}}}sube()};
 F.tira=()=>{if(M.figura)for(let n=0;n<nFi;n++)M.figura(FI[0]+n,0,900,.1,.01,Lz,false);nFi=0;for(const q of LI){q.m.removeFromParent();q.m.dispose()}GO.m.removeFromParent();for(const x of basura)x.dispose();basura.length=0;H.length=PJ.length=SU.length=0;F.paso=()=>{};F.tr=0};
 for(let i=0;i<60;i++)F.paso(1/20);return F}
