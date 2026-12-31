// Hornea la isla una vez y la reparte en trozos de 128 m → datos/isla.bin (la copia gruesa y lo que hay puesto) y datos/isla_i_j.bin (cada trozo fino)
//   node nosala/horno/isla/hornea.mjs [--guarda=carpeta] [--doble=carpeta]
//   guarda: deja lo calculado a medias, para volver a repartir sin esperar · doble: además, la misma isla estirada al doble, solo para medir (no va al juego)
// isla.bin, comprimido entero: 4 bytes con el largo de la cabecera, la cabecera en JSON y las capas. Lo leen mundo.js y trozo.js.
import fs from 'node:fs';import zlib from 'node:zlib';import * as N from '../../isla-mas.js';import {cerro} from '../../isla.js';import {mata,sobre} from '../../ciudad-forma.js';import {fb} from '../../terreno.js';import {LT,NT,NA,NM,PASO,restos} from '../../trozo.js';
const {hypot,abs,max,min,round,floor,ceil,cos,sin,PI}=Math,t0=Date.now(),dice=(...a)=>console.log(...a,'·',((Date.now()-t0)/1000).toFixed(0)+' s'),op=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.split('=')[1],DATOS=new URL('../../datos/',import.meta.url);
const RES=.5,X0=-128,Z0=-512,NX=9,NZ=8,W=NX*NT,H=NZ*NT; // el mundo: 9 × 8 trozos, 1.152 × 1.024 m, con la isla dentro y mar alrededor
export const SUELOS=['agua','mojada','arena','tierra','piedras','hierba','hierba_alta','roca'];
const CI=[N.CIUDAD.x0-4,N.CIUDAD.z0-4,N.MUELLE.x+4,N.CIUDAD.z1+4]; // donde hay ruinas
let B;const gd=op('guarda'),gf=gd&&gd+'/horno.bin';
if(gf&&fs.existsSync(gf)){const b=fs.readFileSync(gf),n=W*H,m=n/4;let p=0;const c=(l,T=Uint8Array)=>{const q=new T(b.buffer.slice(b.byteOffset+p,b.byteOffset+p+l*T.BYTES_PER_ELEMENT));p+=l*T.BYTES_PER_ELEMENT;return q};B={k:c(n,Int16Array),cam:c(n),and:c(n),rui:c(n),pas:c(m),pas2:c(m),pis:c(m)};B.rui=asoma();dice('leído lo guardado')}
else B=calcula();
function asoma(){const rui=new Uint8Array(W*H);for(let j=round((CI[1]-Z0)/RES);j<=(CI[3]-Z0)/RES;j++)for(let i=round((CI[0]-X0)/RES);i<=(CI[2]-X0)/RES;i++)rui[j*W+i]=min(255,round(sobre(X0+i*RES,Z0+j*RES)*20));return rui}
function calcula(){const A=new Float32Array(W*H),lejos=new Uint8Array((W/8+1)*(H/8+1));
 // primero, a saltos de 4 m: en alta mar no hace falta mirar más
 const G=new Float32Array((W/8+1)*(H/8+1));for(let j=0;j<=H/8;j++)for(let i=0;i<=W/8;i++)G[j*(W/8+1)+i]=N.crudo(X0+i*4,Z0+j*4);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i>>3,v=j>>3,k=v*(W/8+1)+u,a=G[k],b=G[k+1],c=G[k+W/8+1],d=G[k+W/8+2];if(max(a,b,c,d)<-4){const f=(i&7)/8,g=(j&7)/8;A[j*W+i]=max(-14,(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g)}else A[j*W+i]=max(-14,N.crudo(X0+i*RES,Z0+j*RES))}
 dice('alturas');
 // el fondo del mar se alisa (donde se juntan la loma y la cala tiene escalones, y se veían por el agua clara) y acaba hondo en el borde del mundo
 {const C=new Float32Array(W*H),bo=k=>min(k%W,W-1-k%W,k/W|0,H-1-(k/W|0))*RES;for(let k=0;k<W*H;k++)if(A[k]<-1){const t=min(1,bo(k)/34);A[k]=-14+(A[k]+14)*t*t*(3-2*t)}for(let v=0;v<60;v++){const d=v<30?8:3;C.set(A);for(let j=d;j<H-d;j++)for(let i=d;i<W-d;i++){const k=j*W+i;if(C[k]<-1)A[k]=min(-1,(C[k]*2+C[k-d]+C[k+d]+C[k-d*W]+C[k+d*W])/6)}}}
 const k=new Int16Array(W*H);for(let q=0;q<W*H;q++){const y=A[q];k[q]=round(y/(y<-2.5?.1:PASO))*(y<-2.5?10:1);A[q]=k[q]*PASO}dice('fondo');
 // camino: metros hasta él, hasta 3, de cuarenta en cuarenta avos
 const cam=new Uint8Array(W*H);for(let v=0;v<H;v+=8)for(let u=0;u<W;u+=8){if(N.camino(X0+u*RES+2,Z0+v*RES+2)>6)continue;for(let j=v;j<v+8;j++)for(let i=u;i<u+8;i++)if(A[j*W+i]>0)cam[j*W+i]=max(0,round((3-N.camino(X0+i*RES,Z0+j*RES))*40))}
 // por dónde se anda: 1 = unido a la cala; 2 = seco, pero de ahí no se sale andando (repisas al pie de los acantilados: el mar te devuelve); 0 = pared o fondo
 const pasa=new Uint8Array(W*H),al=(i,j)=>A[j*W+i];for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){if(al(i,j)<=-.8)continue;const g=hypot(al(i+1,j)-al(i-1,j),al(i,j+1)-al(i,j-1));pasa[j*W+i]=g<.95||N.trepa(X0+i*RES,Z0+j*RES)<2?1:0}
 const an=new Uint8Array(W*H);for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const q=j*W+i;an[q]=pasa[q]&pasa[q+1]&pasa[q-1]&pasa[q+W]&pasa[q-W]} // un hilo de una casilla no es un paso: se pide sitio para el cuerpo
 const and=new Uint8Array(W*H);{const s=N.S.cala,c=[round((s.z-Z0)/RES)*W+round((s.x-X0)/RES)];and[c[0]]=1;for(let h=0;h<c.length;h++)for(const d of[1,-1,W,-W]){const v=c[h]+d;if(an[v]&&!and[v]){and[v]=1;c.push(v)}}let re=0;for(let q=0;q<W*H;q++)if(an[q]&&!and[q]&&A[q]>-.3){and[q]=2;re++}dice('se anda',(c.length*.25/1e4).toFixed(1),'ha; repisas sin salida',(re*.25).toFixed(0),'m²')}
 // a un metro: pasto (−1…1), lo mismo con la ciudad a la vista, y qué se pisa
 const w=W/2,h=H/2,pas=new Uint8Array(w*h),pas2=new Uint8Array(w*h),pis=new Uint8Array(w*h),q8=g=>round((max(-1,min(1,g))+1)*20),C=N.CIUDAD;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i,x=X0+i,z=Z0+j;if(al(i*2,j*2)<.02)continue;const t=N.trepa(x,z)<2.6;N.VISTA.ciudad=false;pas[q]=t?0:q8(N.pasto(x,z));pis[q]=t?7:SUELOS.indexOf(N.pisa(x,z));if(x>=C.x0-1&&x<=C.x1+1&&z>=C.z0-1&&z<=C.z1+1){N.VISTA.ciudad=true;pas2[q]=q8(mata(x,z));N.VISTA.ciudad=false}else pas2[q]=pas[q]}
 {/* lo alto de la peña: pasto ralo en las rendijas, que el viento mueve delante de la ciudad */const[bx,bz]=N.PENA;for(let z=round(bz)-16;z<=bz+16;z++)for(let x=round(bx)-16;x<=bx+16;x++){const d=hypot(x-bx,z-bz),q=(z-Z0)*w+x-X0;if(d>15||al((x-X0)*2,(z-Z0)*2)<47.5||N.trepa(x,z)<2.2&&d>7)continue;const n=fb(x*.23+3,z*.23,3)+.5*fb(x*.7,z*.7+4,2),v=q8(n>.66?.22:n>.57?-.12:-.9);pas[q]=max(pas[q],v);pas2[q]=max(pas2[q],pas[q])}}dice('pasto');
 const rui=asoma();dice('ruinas');
 if(gf){fs.mkdirSync(gd,{recursive:true});fs.writeFileSync(gf,Buffer.concat([k,cam,and,rui,pas,pas2,pis].map(v=>Buffer.from(v.buffer))))}return{k,cam,and,rui,pas,pas2,pis}}
// las otras colinas, en malla: vueltas de 40 puntos en 15 alturas. Se buscan los bordes a la misma distancia hacia dentro, para que la pared no salga a dientes
const NI=[-14,-9,-6,-3.2,-1.2,.8,2.6,5,10,18,30],DE=[1,.66,.33,0],na=40,nf=NI.length+DE.length-1,lej=[];
for(const o of N.OTRAS){const c=cerro(o),mm=min(c.w,c.f),V=[];for(let k=0;k<na;k++){const g=k/na*2*PI,X=q=>c.a+cos(g)*c.w*q,Z=q=>c.b+sin(g)*c.f*q,R=[];let t=1.9,l=0;while(l<NI.length&&t>0){const u=c.u(X(t),Z(t));if(u>=NI[l]){R.push(t);l++}else t-=max(.003,min(.02,(NI[l]-u)/mm*.5))}while(R.length<NI.length)R.push(R.at(-1)*.9);const f=R.pop();for(const v of DE)R.push(f*v);for(const q of R){const x=X(q),z=Z(q);V.push(round(x*10),round(c.h(x,z)*10),round(z*10))}}lej.push({c:[c.a,c.b,max(c.w,c.f)],n:V})}
// lo que asoma de las casas, cada metro: para dibujarlas (con qué se choca va en cada trozo, cada medio metro)
const RW=CI[2]-CI[0],RH=CI[3]-CI[1],RU=new Uint8Array(RW*RH);for(let j=0;j<RH;j++)for(let i=0;i<RW;i++)RU[j*RW+i]=B.rui[round((CI[1]+j-Z0)/RES)*W+round((CI[0]+i-X0)/RES)];
const FI=(a,m)=>{const o=new Uint8Array(RW*RH*4);for(let j=0;j<RH*2;j++)for(let i=0;i<RW*2;i++){const u=round((CI[0]-X0)/RES)+i,v=round((CI[1]-Z0)/RES)+j;o[j*RW*2+i]=m?a[v*W+u]:a[(v>>1)*W/2+(u>>1)]}return o},RF=FI(B.rui,1),CL=new Uint8Array(Buffer.concat([FI(B.pas),FI(B.cam,1),FI(B.pas2)]));
const LV=new Int16Array(lej.flatMap(l=>l.n)),z_=b=>zlib.deflateRawSync(b,{level:9});
/** reparte: escribe la copia gruesa y los trozos en una carpeta. e: por cuánto se estiran las cosas puestas */
function reparte(B,W,H,x0,z0,dir,e=1){const nx=W/NT,nz=H/NT,w=W/2,hay=[];let to=0,ma=0;for(const f of fs.readdirSync(dir))if(/^isla(_\d+_\d+)?\.bin$/.test(f))fs.unlinkSync(new URL(f,dir));
 for(let v=0;v<nz;v++)for(let u=0;u<nx;u++){const K=new Int32Array(NA*NA);let alto=-1e9,ci=0;for(let j=0;j<NA;j++)for(let i=0;i<NA;i++){const a=B.k[min(H-1,max(0,v*NT+j-1))*W+min(W-1,max(0,u*NT+i-1))];K[j*NA+i]=a;alto=max(alto,a)}
  if(alto<-350){hay.push(0);continue}const[lo,hi]=restos(K,NA,NA),S=(a,n,ww,g=x=>x)=>{const o=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=(v*n+j)*ww+u*n+i;o[j*n+i]=g(a[q],q)}return o},rui=S(B.rui,NT,W);for(const r of rui)ci|=r;
  const cap=[lo,hi,S(B.cam,NT,W),S(B.and,NT,W),S(B.pas,NM,w),S(B.pas2,NM,w,(a,q)=>a-B.pas[q]&255),S(B.pis,NM,w)];if(ci)cap.push(rui);const b=z_(Buffer.concat(cap.map(c=>Buffer.from(c.buffer))));hay.push(ci?-b.length:b.length);to+=b.length;ma=max(ma,b.length);fs.writeFileSync(new URL(`isla_${u}_${v}.bin`,dir),b)}
 // la copia gruesa: cada dos metros, el mismo punto que el fino (no la media): así, donde cambia una por otra, las dos dicen la misma altura
 const gw=W/4,gh=H/4,K=new Int32Array(gw*gh),g1=(a,s,ww,g=x=>x)=>{const o=new Uint8Array(gw*gh);for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=j*s*ww+i*s;o[j*gw+i]=g(a[q],q)}return o};for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)K[j*gw+i]=B.k[j*4*W+i*4];const[lo,hi]=restos(K,gw,gh),
 // lo más bajo y lo más alto de cada casilla de 8 m, contando el borde de la siguiente: de medio en medio metro
 pn=W/16,pm=H/16,py=new Uint8Array(pn*pm*2);for(let j=0;j<pm;j++)for(let i=0;i<pn;i++){let a=1e9,b=-1e9;for(let v=0;v<=16;v++)for(let u=0;u<=16;u++){const y=B.k[min(H-1,j*16+v)*W+min(W-1,i*16+u)]*PASO;if(y<a)a=y;if(y>b)b=y}py[(j*pn+i)*2]=floor((a+20)*2);py[(j*pn+i)*2+1]=ceil((b+20)*2)}
 const alt=(x,z)=>B.k[min(H-1,max(0,round((z*e-z0)/RES)))*W+min(W-1,max(0,round((x*e-x0)/RES)))]*PASO,C=N.cosas(alt),r2=v=>v.map(q=>q.map(n=>n===null?null:+n.toFixed(2))),es=(v,...k)=>v.map(q=>q.map((n,i)=>k.includes(i)?n*e:n));
 for(const q of C.cajas)q[6]??=alt(q[0],q[1]); // ya con su altura: al cargar no hay trozo fino en todas partes
 const capas={lo,hi,cam:g1(B.cam,4,W),and:g1(B.and,4,W),pas:g1(B.pas,2,w),pas2:g1(B.pas2,2,w,(a,q)=>a-B.pas[q]&255),pis:g1(B.pis,2,w),py,rui:RU,ruf:RF,calles:CL,lej:new Uint8Array(LV.buffer)},ind={v:2,x0,z0,nx,nz,lt:LT,e,hay,suelos:SUELOS,lejos:{c:lej.map(l=>l.c),na,nf},cajas:r2(es(C.cajas,0,1)),rocas:r2(es(C.rocas,0,2)),bocas:r2(es(C.bocas,0,2)),ciudad:r2(es(N.enPie(alt),0,1)),ruinas:[CI[0],CI[1],RW,RH],circulos:r2(es(C.circulos,0,1)),capas:{}};
 let p=0;const partes=[],det=[];for(const[k,v]of Object.entries(capas)){ind.capas[k]=[p,v.length];partes.push(Buffer.from(v.buffer,v.byteOffset,v.length));det.push(k+' '+(z_(partes.at(-1)).length/1000).toFixed(0));p+=v.length}
 const cab=Buffer.from(JSON.stringify(ind)),L=Buffer.alloc(4);L.writeUInt32LE(cab.length);const bin=z_(Buffer.concat([L,cab,...partes]));fs.writeFileSync(new URL('isla.bin',dir),bin);
 const n=hay.filter(Boolean).length;dice(`copia gruesa ${(bin.length/1000).toFixed(0)} KB (${det.join(', ')}; cabecera ${(z_(cab).length/1000).toFixed(0)}) · ${n} trozos de ${nx*nz}, ${(to/1000).toFixed(0)} KB; de media ${(to/n/1000).toFixed(1)}, el que más ${(ma/1000).toFixed(1)}`)}
reparte(B,W,H,X0,Z0,DATOS);
const db=op('doble');if(db){fs.mkdirSync(db,{recursive:true});const W2=W*2,H2=H*2,su=(a,T,w,h)=>{const o=new T(w*h*4);for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++){const u=i>>1,v=j>>1,u1=min(w-1,u+(i&1)),v1=min(h-1,v+(j&1));o[j*w*2+i]=(a[v*w+u]+a[v*w+u1]+a[v1*w+u]+a[v1*w+u1])/4}return o},ce=(a,w,h)=>{const o=new Uint8Array(w*h*4);for(let j=0;j<h*2;j++)for(let i=0;i<w*2;i++)o[j*w*2+i]=a[(j>>1)*w+(i>>1)];return o};
 reparte({k:su(B.k,Int16Array,W,H),cam:ce(B.cam,W,H),and:ce(B.and,W,H),rui:new Uint8Array(W2*H2),pas:su(B.pas,Uint8Array,W/2,H/2),pas2:su(B.pas2,Uint8Array,W/2,H/2),pis:ce(B.pis,W/2,H/2)},W2,H2,X0*2,Z0*2,new URL('file://'+db+'/'),2)}
