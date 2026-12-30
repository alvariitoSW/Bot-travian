// Hornea la isla una vez: alturas, pasto, camino, qué se pisa, por dónde se anda, la ciudad y las colinas de lejos → datos/isla.bin
//   node nosala/horno/isla/hornea.mjs            (tarda alrededor de un minuto)
// Formato: 4 bytes con el largo de la cabecera, la cabecera en JSON y lo demás comprimido (deflate). Lo lee suelo.js (abreIsla).
import fs from 'node:fs';import zlib from 'node:zlib';import {mata,sobre} from '../../ciudad-forma.js';import * as N from '../../isla-mas.js';import {cerro} from '../../isla.js';
const {hypot,abs,max,min,round,cos,sin,PI}=Math,t0=Date.now();
export const X0=-64,Z0=-512,RES=.5,Q=2048,PASO=.01,M=Q/2; // 1.024 × 1.024 m; altura cada medio metro, en centímetros
const A=new Float32Array(Q*Q),k_=new Int16Array(Q*Q);// primero, a saltos de 4 m: en alta mar no hace falta mirar más
const G_=Q/8+1,G=new Float32Array(G_*G_);for(let j=0;j<G_;j++)for(let i=0;i<G_;i++)G[j*G_+i]=N.crudo(X0+i*4,Z0+j*4);
for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const k=(j>>3)*G_+(i>>3),a=G[k],b=G[k+1],c=G[k+G_],d=G[k+G_+1];if(max(a,b,c,d)<-4){const f=(i&7)/8,g=(j&7)/8;A[j*Q+i]=max(-14,(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g)}else A[j*Q+i]=max(-14,N.crudo(X0+i*RES,Z0+j*RES))}
// el fondo del mar se alisa (donde se juntan la loma y la cala tenía escalones, y se veían por el agua clara) y acaba hondo en el borde del mapa, para que no se note
{const B=new Float32Array(Q*Q),bo=k=>min(k%Q,Q-1-k%Q,k/Q|0,Q-1-(k/Q|0))*RES;for(let k=0;k<Q*Q;k++)if(A[k]<-1){const t=min(1,bo(k)/34);A[k]=-14+(A[k]+14)*t*t*(3-2*t)}for(let v=0;v<60;v++){const d=v<30?8:3;B.set(A);for(let j=d;j<Q-d;j++)for(let i=d;i<Q-d;i++){const k=j*Q+i;if(B[k]<-1)A[k]=min(-1,(B[k]*2+B[k-d]+B[k+d]+B[k-d*Q]+B[k+d*Q])/6)}}}
for(let k=0;k<Q*Q;k++){const y=A[k];k_[k]=round(y/(y<-2.5?.1:PASO))*(y<-2.5?10:1);A[k]=k_[k]*PASO}
console.log('alturas',((Date.now()-t0)/1000).toFixed(0)+' s');
// lo que se guarda no es la altura, sino lo que se aparta de lo que dirían sus tres vecinos: casi todo son ceros y unos
const zz=v=>v<0?-2*v-1:2*v,lo=new Uint8Array(Q*Q),hi=new Uint8Array(Q*Q);for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const k=j*Q+i,a=i?k_[k-1]:0,b=j?k_[k-Q]:0,c=i&&j?k_[k-Q-1]:0,v=zz(k_[k]-(i&&j?a+b-c:a+b));lo[k]=v&255;hi[k]=v>>8}
// camino: metros hasta él, hasta 3, de cuarenta en cuarenta avos
const cam=new Uint8Array(Q*Q);for(let j=0;j<Q;j++)for(let i=0;i<Q;i++)if(A[j*Q+i]>0)cam[j*Q+i]=max(0,round((3-N.camino(X0+i*RES,Z0+j*RES))*40));
// por dónde se anda: sin paredes, sin fondo del mar, y solo lo que está unido a la cala (así no hay sitio del que no se vuelva)
const pasa=new Uint8Array(Q*Q),al=(i,j)=>A[j*Q+i];for(let j=1;j<Q-1;j++)for(let i=1;i<Q-1;i++){const x=X0+i*RES,z=Z0+j*RES,g=hypot(al(i+1,j)-al(i-1,j),al(i,j+1)-al(i,j-1));pasa[j*Q+i]=al(i,j)>-.8&&(g<.95||N.trepa(x,z)<2)?1:0}
// un hilo de una casilla no es un paso: se pide sitio para el cuerpo
const an=new Uint8Array(Q*Q);for(let j=1;j<Q-1;j++)for(let i=1;i<Q-1;i++){const k=j*Q+i;an[k]=pasa[k]&pasa[k+1]&pasa[k-1]&pasa[k+Q]&pasa[k-Q]}
const anda=new Uint8Array(Q*Q);{const s=N.S.cala,c=[round((s.z-Z0)/RES)*Q+round((s.x-X0)/RES)];anda[c[0]]=1;for(let h=0;h<c.length;h++){const k=c[h];for(const d of[1,-1,Q,-Q])if(an[k+d]&&!anda[k+d]){anda[k+d]=1;c.push(k+d)}}console.log('se anda',(c.length*.25/1e4).toFixed(2),'ha')}
// a un metro: pasto (−1…1), lo mismo con la ciudad a la vista, y qué se pisa
export const SUELOS=['agua','mojada','arena','tierra','piedras','hierba','hierba_alta','roca'];
const pas=new Uint8Array(M*M),pas2=new Uint8Array(M*M),pis=new Uint8Array(M*M),q8=g=>round((max(-1,min(1,g))+1)*20);
for(let j=0;j<M;j++)for(let i=0;i<M;i++){const k=j*M+i,x=X0+i,z=Z0+j,y=al(i*2,j*2);if(y<.02)continue;N.VISTA.ciudad=false;const co=N.trepa(x,z)<2.6;/* la cornisa de subida es roca pelada */pas[k]=co?0:q8(N.pasto(x,z));pis[k]=co?SUELOS.indexOf('roca'):SUELOS.indexOf(N.pisa(x,z));const C=N.CIUDAD;if(x>=C.x0-1&&x<=C.x1+1&&z>=C.z0-1&&z<=C.z1+1){N.VISTA.ciudad=true;pas2[k]=q8(mata(x,z))}else pas2[k]=pas[k]}N.VISTA.ciudad=false;for(let k=M*M;k--;)pas2[k]=(pas2[k]-pas[k])&255;
console.log('pasto',((Date.now()-t0)/1000).toFixed(0)+' s');
// la ciudad: lo que asoma, cada medio metro (de cinco en cinco centímetros)
const CI=[N.CIUDAD.x0-4,N.CIUDAD.z0-4,round((N.MUELLE.x+8-N.CIUDAD.x0)/RES),round((N.CIUDAD.z1+8-N.CIUDAD.z0)/RES)],rui=new Uint8Array(CI[2]*CI[3]);for(let j=0;j<CI[3];j++)for(let i=0;i<CI[2];i++)rui[j*CI[2]+i]=min(255,round(sobre(CI[0]+i*RES,CI[1]+j*RES)*20));
// las otras colinas, en malla: vueltas de 40 puntos en 15 alturas. Se buscan los bordes a la misma distancia hacia dentro, para que la pared no salga a dientes
const NI=[-14,-9,-6,-3.2,-1.2,.8,2.6,5,10,18,30],DE=[1,.66,.33,0],na=40,nf=NI.length+DE.length-1,lej=[];
for(const o of N.OTRAS){const c=cerro(o),mm=min(c.w,c.f),V=[];for(let k=0;k<na;k++){const g=k/na*2*PI,X=q=>c.a+cos(g)*c.w*q,Z=q=>c.b+sin(g)*c.f*q,R=[];let t=1.9,l=0;while(l<NI.length&&t>0){const u=c.u(X(t),Z(t));if(u>=NI[l]){R.push(t);l++}else t-=max(.003,min(.02,(NI[l]-u)/mm*.5))}while(R.length<NI.length)R.push(R.at(-1)*.9);const f=R.pop();for(const v of DE)R.push(f*v);for(const q of R){const x=X(q),z=Z(q);V.push(round(x*10),round(c.h(x,z)*10),round(z*10))}}lej.push({c:[c.a,c.b,max(c.w,c.f)],n:V})}
const LV=new Int16Array(lej.flatMap(l=>l.n));
const B=N.cosas((x,z)=>N.crudo(x,z)),r2=v=>v.map(q=>q.map(n=>n===null?null:+n.toFixed(2)));
const capas={lo,hi,cam,anda,pas,pas2,pis,rui,lej:new Uint8Array(LV.buffer)},ind={v:1,x0:X0,z0:Z0,res:RES,n:Q,paso:PASO,m:M,suelos:SUELOS,ciudad:CI,lejos:{c:lej.map(l=>l.c),na,nf},cajas:r2(B.cajas),rocas:r2(B.rocas),circulos:r2(B.circulos),capas:{}};
let p=0;const partes=[];for(const[k,v]of Object.entries(capas)){ind.capas[k]=[p,v.length];partes.push(Buffer.from(v.buffer,v.byteOffset,v.length));console.log(k.padEnd(5),(zlib.deflateRawSync(partes.at(-1),{level:9}).length/1000).toFixed(1)+' KB');p+=v.length}
ind.total=p;const cab=Buffer.from(JSON.stringify(ind)),L=Buffer.alloc(4);L.writeUInt32LE(cab.length);const bin=Buffer.concat([L,cab,zlib.deflateRawSync(Buffer.concat(partes),{level:9})]);
fs.writeFileSync(new URL('../../datos/isla.bin',import.meta.url),bin);console.log('isla.bin',(bin.length/1000).toFixed(0)+' KB ·',((Date.now()-t0)/1000).toFixed(0)+' s');
