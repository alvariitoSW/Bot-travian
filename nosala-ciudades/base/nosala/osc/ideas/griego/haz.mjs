// node haz.mjs → bin/i_grk.bin (todas las piezas, cerca y lejos, con sus rincones) + puestas.json. Un proceso, ~1 min
import fs from 'node:fs';import {PIEZAS,hace} from './piezas.js';import * as M from './mallas.js';import * as ST from './sitio.js';import * as F from './forma.js';import {construyeCalzada} from './calzada.js';
const {hypot:H,min,max,floor,ceil,round,sqrt,cos,sin,abs}=Math,T0=Date.now(),R=Buffer,IDX={},trozos=[];let off=0;
const RAY=[...Array(18)].map((_,k)=>{const h=(k+.5)/18,r=sqrt(1-h*h),t=k*2.39996;return[cos(t)*r,h,sin(t)*r]});
const rincon=(G,base)=>{ // voxeles de 11 cm de la pieza de cerca; 18 rayos por punto
 const E=.11,P=base.P,mi=[1e9,1e9,1e9],ma=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){mi[i%3]=min(mi[i%3],P[i]);ma[i%3]=max(ma[i%3],P[i])}const n=[0,1,2].map(i=>ceil((ma[i]-mi[i])/E)+3),V=new Uint8Array(n[0]*n[1]*n[2]),id=(x,y,z)=>{const a=((x-mi[0])/E+1)|0,b=((y-mi[1])/E+1)|0,c=((z-mi[2])/E+1)|0;return a<0||b<0||c<0||a>=n[0]||b>=n[1]||c>=n[2]?-1:(c*n[1]+b)*n[0]+a};
 const I=base.I;for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,u=[0,1,2].map(i=>P[b+i]-P[a+i]),v=[0,1,2].map(i=>P[c+i]-P[a+i]),k=max(1,ceil(max(H(...u),H(...v),H(u[0]-v[0],u[1]-v[1],u[2]-v[2]))/(E*.8)));for(let p=0;p<=k;p++)for(let q=0;q<=k-p;q++){const w=id(P[a]+(u[0]*p+v[0]*q)/k,P[a+1]+(u[1]*p+v[1]*q)/k,P[a+2]+(u[2]*p+v[2]*q)/k);if(w>=0)V[w]=1}}
 const N=G.N,Q=G.P,A=new Uint8Array(Q.length/3),me=new Map();for(let i=0;i<A.length;i++){const x=Q[i*3],y=Q[i*3+1],z=Q[i*3+2],a=N[i*3],b=N[i*3+1],c=N[i*3+2],ky=round(x*14)+','+round(y*14)+','+round(z*14)+','+round(a*3)+round(b*3)+round(c*3);let r=me.get(ky);if(r===undefined){const ox=x+a*.17,oy=y+b*.17,oz=z+c*.17;let s=0,w=0;for(const d of RAY)for(const g of[1,-1]){const D=[d[0],d[1]*g,d[2]],q=D[0]*a+D[1]*b+D[2]*c;if(q<=.05)continue;let v=1;for(let t=.10;t<2.6;t+=max(.10,t*.16)){const Y=oy+D[1]*t;if(Y<-.02&&D[1]<0){v=.42+.3*min(1,t/1.5);break}const k=id(ox+D[0]*t,Y,oz+D[2]*t);if(k>=0&&V[k]){v=min(.8,t/2.6*.9);break}}s+=v*q;w+=q}r=s/w;me.set(ky,r)}A[i]=round(255*min(1,max(.04,r*1.06)))}return A};
const guarda=(n,G,A)=>{const c=G.P.length/3,B=R.alloc(c*24),im=[];for(let i=0;i<c;i++){const o=i*24;for(let k=0;k<3;k++)B.writeFloatLE(G.P[i*3+k],o+k*4);for(let k=0;k<3;k++)B.writeInt8(round(127*max(-1,min(1,G.N[i*3+k]))),o+12+k);const t=G.C[i*3]<0;B[o+15]=A[i];B[o+16]=G.K[i*4]+(t?8:0);B[o+17]=round(G.K[i*4+1]*255);B[o+18]=round(255*G.K[i*4+2]);B[o+19]=round(255*min(1,max(0,G.K[i*4+3])));for(let k=0;k<3;k++)B[o+20+k]=t?round(255*sqrt(min(1,-G.C[i*3+k]*.7))):round(255*sqrt(min(1,G.C[i*3+k])))}const J=c>65535?new Uint32Array(G.I):new Uint16Array(G.I);const jb=R.from(J.buffer),pad=(4-jb.length%4)%4;trozos.push(B,jb,R.alloc(pad));let r=0;for(let i=0;i<G.P.length;i+=3)r=max(r,H(G.P[i],G.P[i+1],G.P[i+2]));IDX[n]={o:off,n:c,i:G.I.length,g:c>65535?4:2,r:+r.toFixed(2)};off+=B.length+jb.length+pad};
const TM=[];const solo=process.argv[2];for(const n in PIEZAS){const a=hace(n),b=hace(n,1);guarda(n,a,rincon(a,a));guarda(n+'_l',b,rincon(b,a))}
const CS=JSON.parse(fs.readFileSync('casas.json'));
let CAL=null;
// ── la tapa: el relleno detrás de los cuartos. Nunca asoma por encima del muro que tiene delante; sube en rampa suave hasta la ladera y pasa por debajo de las casas ──
{const {en,LS,yd,RET,S0}=ST,G=M.saco(),K=11,X=[],Y=[],Q=[],baja=(e,y)=>{const[x,z]=F.xz(...e);for(const c of CS){const A=x-c.x,Z=z-c.z,a=A*cos(c.g)-Z*sin(c.g),b=A*sin(c.g)+Z*cos(c.g);if(abs(a)<c.w/2+1.4&&abs(b)<c.d/2+1.4)y=min(y,c.y-.25)}return y},N=floor(LS);
 for(let s=0;s<=N;s++){const h=S0(...en(s,-1.5));let i=5;while(i>0&&yd(s,i)>h+.4)i--;const y0=yd(s,i),y1=i<5?yd(s,i+1):y0,k=i<5?(h-y0)/(y1-y0):0,to=i===5?y0+.12:k<.12?y0+.05:k<.62?y0+1.1:y1+.05,E=F.FON(h)+2.4,o=max(0,i-1)*RET+.25;X.push([]);Y.push([]);Q.push(h<14.2);for(let j=0;j<=K;j++){const z=lp_(o,Math.max(E,o+1),j/K),e=en(min(s,LS),-z);X[s].push(e);Y[s].push(min(baja(e,S0(...e)-.05),to+.55*(z-o))+(j?.45*F.ru2(e[0]*.9,e[1]*.9)+.25*F.ru2(e[0]*2.3,e[1]*2.3):0))}}
 // nada más empinado que 40 grados: se acabaron las cuchillas
 for(let r=0;r<30;r++)for(let s=0;s<=N;s++)for(let j=0;j<=K;j++)for(const[a,b]of[[s-1,j],[s+1,j],[s,j-1],[s,j+1]])if(X[a]?.[b])Y[s][j]=min(Y[s][j],Y[a][b]+.8*H(X[s][j][0]-X[a][b][0],X[s][j][1]-X[a][b][1]));
 const id=[];for(let s=0;s<=N;s++){id.push([]);for(let j=0;j<=K;j++){const e=X[s][j],g=(a,b,c,d)=>{const p=X[a][b],q=X[c][d],l=H(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l,(Y[c][d]-Y[a][b])/l]},A=g(max(0,s-1),j,min(N,s+1),j),B=g(s,max(0,j-1),s,min(K,j+1)),de=A[0]*B[1]-A[1]*B[0]||1e-3,gu=(A[2]*B[1]-A[1]*B[2])/de,gv=(A[0]*B[2]-A[2]*B[0])/de,[x,z]=F.xz(...e),w=[-gu*F.A[0]-gv*F.B[0],1,-gu*F.A[1]-gv*F.B[1]],l=H(...w);G.P.push(x,Y[s][j],z);G.N.push(w[0]/l,w[1]/l,w[2]/l);G.K.push(1,.4,.2,0);G.C.push(.36,.325,.26);id[s].push(G.P.length/3-1);
  if(j>1&&j<K&&!Q[s]&&!Q[Math.min(N,s+1)]){const r=F.ru2(e[0]*1.7+4,e[1]*1.7);if(r>.12)TM.push([...e,.35+r,Y[s][j]]);if(s%3===0&&j%3===2&&r<.2)ST.P(r<-.1?'roca':'escombro_chico',e[0],e[1],Math.cos(s*2.1),Math.sin(s*2.1),{y:Y[s][j]-.06,e:.75})}}}
 for(let s=0;s<N;s++)if(!Q[s]&&!Q[s+1])for(let j=0;j<K;j++)M.cu(G,id[s][j],id[s][j+1],id[s+1][j+1],id[s+1][j]);
 function lp_(a,b,t){return a+(b-a)*t}
 // Sumar la calzada del tramo u=57..80 a la malla de mundo de tapa (0 llamadas de dibujo extra)
 const nTapa=G.P.length/3;
 CAL=construyeCalzada(ST);
 for(let i=0;i<CAL.G.P.length;i++)G.P.push(CAL.G.P[i]);
 for(let i=0;i<CAL.G.N.length;i++)G.N.push(CAL.G.N[i]);
 for(let i=0;i<CAL.G.K.length;i++)G.K.push(CAL.G.K[i]);
 for(let i=0;i<CAL.G.C.length;i++)G.C.push(CAL.G.C[i]);
 for(let i=0;i<CAL.G.I.length;i++)G.I.push(CAL.G.I[i]+nTapa);
 const aoTapa=new Uint8Array(nTapa+CAL.A.length);aoTapa.fill(215,0,nTapa);aoTapa.set(CAL.A,nTapa);
 guarda('tapa',G,aoTapa)}
const q=ST.mete(CS),nc=ST.cuestas(CS);
const J=R.from(JSON.stringify({IDX}));let hd=R.alloc(4);hd.writeUInt32LE(J.length+(4-J.length%4)%4);fs.writeFileSync(new URL('../../bin/i_grk.bin',import.meta.url),R.concat([hd,J,R.alloc((4-J.length%4)%4,32),...trozos]));
const f=v=>+v.toFixed(3);fs.writeFileSync('puestas.json',JSON.stringify({L:ST.L.map(o=>[o.n,f(o.x),f(o.y),f(o.z),f(o.g),f(o.e),f(o.ey),f(o.vx),f(o.vz),...o.t.map(f),f(o.s),o.k]),OLIVOS:ST.OLIVOS.map(([u,v,h])=>[...F.xz(u,v),ST.S(u,v),h].map(f)),PARRAS:ST.PARRAS.map(([u,v,h])=>[...F.xz(u,v),ST.S(u,v),h].map(f)),MATAS:[...ST.MATAS.map(([u,v,h])=>[...F.xz(u,v),ST.S(u,v),h].map(f)),...TM.map(([u,v,h,y])=>[...F.xz(u,v),y,h].map(f))],HIERBA_CALLE:CAL.HIERBA_CALLE.map(r=>r.map(f)),HUECOS_CALLE:CAL.HUECOS_UV.map(r=>r.map(f))}));
let tc=0,tl=0;for(const o of ST.L){tc+=IDX[o.n].i/3;tl+=IDX[o.n+'_l'].i/3}console.log('piezas',Object.keys(PIEZAS).length,'puestas',ST.L.length,'casas',q,'cuestas',nc,'matas',ST.MATAS.length+TM.length,'calzada_tris',CAL.G.I.length/3|0,'hierba_calle',CAL.HIERBA_CALLE.length,'tris todo cerca',tc|0,'todo lejos',tl|0,'bin MB',(off/1e6).toFixed(1),((Date.now()-T0)/1000).toFixed(0)+'s');
