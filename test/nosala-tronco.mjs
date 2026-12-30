// Cuánto se meten el antebrazo y la mano en el tronco vestido (túnica y cinto). Lo usa nosala-manos.test.mjs. No dibuja: viste la malla de verdad, dedos incluidos.
// La túnica se guarda como una silueta por alturas (cada centímetro) y rumbos (cada 7,5 grados). Un punto a 1 está justo en la tela; a 0, en mitad de la barriga.
import fs from 'fs';import {dedos} from '../nosala/dedos.js';
const D=new URL('../nosala/datos/',import.meta.url),lee=n=>{const b=fs.readFileSync(new URL(n+'.bin',D));return{ind:JSON.parse(fs.readFileSync(new URL(n+'.json',D))),bin:b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
const malla=(A,k)=>{const g=A.ind.g[k],n=g.n,P=new Uint16Array(A.bin,g.p,n*4),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=P[(i/3|0)*4+i%3]*g.e[i%3]+g.mi[i%3];return{n,p,I:new Uint8Array(A.bin,g.si,n*4),W:new Uint8Array(A.bin,g.sw,n*4),t:new Uint16Array(A.bin,g.i,g.t*3)}};
const Y0=.86,Y1=1.40,DY=.01,NY=Math.round((Y1-Y0)/DY)+1,NA=48,CX=.018,CZ=.015,NH=36;
const piel=lee('piel'),ropa=lee('ropa'),hu=piel.ind.huesos,P=malla(piel,'piel'),R=malla(ropa,'ropa'),TRO=/^(root|pelvis|spine)/;
/** la silueta de la túnica en reposo, y de qué huesos cuelga cada altura */
const sil=new Float32Array(NY*NA),pesa=Array.from({length:NY},()=>new Float64Array(NH));
{const tr=new Float32Array(R.n);for(let i=0;i<R.n;i++)for(let k=0;k<4;k++)if(TRO.test(hu[R.I[i*4+k]]))tr[i]+=R.W[i*4+k]/255;
 const pon=(x,y,z)=>{const j=Math.round((y-Y0)/DY);if(j<0||j>=NY)return;const a=Math.floor((Math.atan2(z-CZ,x-CX)/2/Math.PI+1)*NA)%NA,r=Math.hypot(x-CX,z-CZ);if(r>sil[j*NA+a])sil[j*NA+a]=r};
 for(const[k,a,c]of ropa.ind.grupos)if(k!=='ribete')for(let i=a;i<a+c;i+=3){const v=[R.t[i],R.t[i+1],R.t[i+2]];if(Math.min(...v.map(q=>tr[q]))<(k==='falda'?.3:.6))continue;for(let u=0;u<=6;u++)for(let w=0;w<=6-u;w++){const f=[u/6,w/6,1-(u+w)/6],q=[0,1,2].map(c=>v.reduce((s,x,n)=>s+R.p[x*3+c]*f[n],0));pon(...q)}
  for(const x of v){const j=Math.round((R.p[x*3+1]-Y0)/DY);if(j>=0&&j<NY)for(let k=0;k<4;k++)if(TRO.test(hu[R.I[x*4+k]]))pesa[j][R.I[x*4+k]]+=R.W[x*4+k]}}
 for(let j=0;j<NY;j++)for(let a=0;a<NA;a++)if(!sil[j*NA+a]){let d=1;while(d<NA/2&&!sil[j*NA+(a+d)%NA]&&!sil[j*NA+(a-d+NA)%NA])d++;sil[j*NA+a]=sil[j*NA+(a+d)%NA]||sil[j*NA+(a-d+NA)%NA]}
 for(let j=0;j<NY;j++){if(!pesa[j].some(x=>x))pesa[j]=pesa[j-1]||Array.from(pesa[pesa.findIndex(w=>w.some(x=>x))]);const s=pesa[j].reduce((a,b)=>a+b,0);pesa[j]=pesa[j].map(x=>x/s)}}
const inv=m=>{const[a,b,c,,d,e,f,,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,q=1/(a*A+b*B+c*C);return[A*q,(c*h-b*i)*q,(b*f-c*e)*q,B*q,(a*i-c*g)*q,(c*d-a*f)*q,C*q,(b*g-a*h)*q,(a*e-b*d)*q]};
/** tronco(E): E = el esqueleto (s.c.E). mide(s,dt) viste un cuadro y devuelve, de cada lado, {ro: lo más dentro (1 = la tela), cm: centímetros metidos, toca: cm de lo que tenga más cerca de la mano a la tela, apoyo: cm del centro de la palma a la tela, palma: hacia dónde mira, en el mundo} */
export function tronco(){const VI=dedos(piel.ind.manos,piel.ind['muñeca'],hu),so={mano:{L:{},R:{}}},Mz=new Float32Array(NH*12),Z=new Float32Array((NH+30)*12),L={L:[],R:[]},mano=new Set();
 for(const[k,a,c]of piel.ind.grupos)if(k==='manos'||k==='brazos'){const v=new Set(P.t.subarray(a,a+c));for(const i of v){let w=0;for(let k=0;k<4;k++){const h=P.I[i*4+k];if(h>=NH||/^(wrist|lowerarm)/.test(hu[h]))w+=P.W[i*4+k]/255}if(w>.95){L[P.p[i*3]>0?'L':'R'].push(i);if(k==='manos')mano.add(i)}}}
 for(const l of['L','R'])L[l]=L[l].filter((_,i)=>i%3===0);
 const sk=new Float64Array(12);
 return{L,mide(s,dt){s.E.matrices(s.G,s.X,Mz);VI.paso(so,s,Mz,Z,NH*12,dt);Z.set(Mz);
  const B=pesa.map(w=>{const m=new Float64Array(12);for(let h=0;h<NH;h++)if(w[h])for(let k=0;k<12;k++)m[k]+=Mz[h*12+k]*w[h];return{m,i:inv(m)}}),o={};
  /** de un punto del mundo: [distancia al eje del tronco, dónde está la tela en ese rumbo, el punto en el cuerpo en reposo] */
  const hondo=p=>{let j=Math.max(0,Math.min(NY-1,Math.round((p[1]-Mz[7]-Y0)/DY))),r=null;for(let n=0;n<3;n++){const{m,i:I}=B[j],a=p[0]-m[3],b=p[1]-m[7],c=p[2]-m[11];r=[I[0]*a+I[1]*b+I[2]*c,I[3]*a+I[4]*b+I[5]*c,I[6]*a+I[7]*b+I[8]*c];const k=Math.round((r[1]-Y0)/DY);if(k<0||k>=NY)return null;if(k===j)break;j=k}
   const a=((Math.atan2(r[2]-CZ,r[0]-CX)/2/Math.PI+1)*NA-.5)%NA,a0=Math.floor(a),f=a-a0;return[Math.hypot(r[0]-CX,r[2]-CZ),sil[j*NA+a0]*(1-f)+sil[j*NA+(a0+1)%NA]*f,r]};
  for(const l of['L','R']){const q=o[l]={ro:9,cm:-99,toca:99,en:'',y:0};for(const i of L[l]){sk.fill(0);for(let k=0;k<4;k++){const w=P.W[i*4+k]/255;if(w){const h=P.I[i*4+k]*12;for(let c=0;c<12;c++)sk[c]+=Z[h+c]*w}}
    const x=P.p[i*3],y=P.p[i*3+1],z=P.p[i*3+2],p=[sk[0]*x+sk[1]*y+sk[2]*z+sk[3],sk[4]*x+sk[5]*y+sk[6]*z+sk[7],sk[8]*x+sk[9]*y+sk[10]*z+sk[11]];
    const h=hondo(p);if(!h)continue;const[d,su,r]=h;if(d/su<q.ro){q.ro=d/su;q.en=mano.has(i)?'mano':'antebrazo';q.y=r[1];q.x=r[0];q.z=r[2]}q.cm=Math.max(q.cm,(su-d)*100);if(mano.has(i))q.toca=Math.min(q.toca,(d-su)*100)}
   const H=VI.H[l],w=H.wr,v=H.pal;q.palma=[0,4,8].map(c=>Mz[w+c]*v[0]+Mz[w+c+1]*v[1]+Mz[w+c+2]*v[2]);
   // el centro de la palma: 7 cm más allá de la muñeca, en la piel
   {const e=H.w.map((x,c)=>x+H.fd[c]*.07+v[c]*.022),h=hondo([0,4,8].map(c=>Mz[w+c]*e[0]+Mz[w+c+1]*e[1]+Mz[w+c+2]*e[2]+Mz[w+c+3]));q.apoyo=h?(h[0]-h[1])*100:99}}
  return o}}}
