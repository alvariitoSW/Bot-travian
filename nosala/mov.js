// Elige el movimiento: busca, entre miles de cuadros de actores de verdad, el que mejor sigue desde donde está el cuerpo
// hacia donde quiere ir el jugador («motion matching»), y cambia de uno a otro sin salto (inercia). No dibuja nada.
import {NJ,J,PA,esqueleto,qmul,qinv,qnor,qrot,qeje,qde,slerp,escapula} from './cuerpo.js';
export const CANSA={k:2,t0:1.2,t1:3,olvida:12};const FPS=30,NF=27,TR=[10,20,30],PARADO=t=>t==='q'||t==='k',cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));export const ang=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
// a qué articulación pasa cada una en el espejo
const ESP=[0,1,2,3,4,5,6,11,12,13,14,7,8,9,10,18,19,20,15,16,17];
/** Junta varios bancos en uno: [[ind, bin, tipo => tipo nuevo o null para dejarlo fuera], …]. Devuelve [ind, bin] */
export function une(L){const Q=[],A=[],clips=[],g={};let n=0;for(const[ind,bin,como]of L){const q=new Int16Array(bin,0,ind.n*NJ*4),a=new Int16Array(bin,ind.n*NJ*8,ind.n*7);for(const[nom,t,ini,F,h,pr]of ind.clips){const k=como?como(t,nom):t;if(!k)continue;clips.push([nom,k,n,F,h,pr]);if(ind.g?.[nom])g[nom]={...ind.g[nom],ini:n,k:clips.length-1};Q.push(q.subarray(ini*NJ*4,(ini+F)*NJ*4));A.push(a.subarray(ini*7,(ini+F)*7));n+=F}}
 const b=new Int16Array(n*(NJ*4+7));let o=0;for(const x of[...Q,...A]){b.set(x,o);o+=x.length}return[{...L[0][0],n,clips,g},b.buffer]}
/** El banco del juego: mov (andar, correr, girar), mov2 (parado, agachado, derrengado y gestos de reposo) ges, los gestos que se pidan, y esp, correr y esprintar. lee(nombre) → ArrayBuffer */
export async function bancoDe(lee,huesos,ges=[]){const js=b=>JSON.parse(new TextDecoder().decode(b)),[a,b,c,d,e,f,g,h]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin','esp.json','esp.bin'].map(lee));return banco(...une([[js(a),b],[js(c),d],[js(e),f,(t,n)=>ges.includes(n)?'G':null],[js(g),h]]),huesos)}
const HOMBROS=new WeakSet();
/** Banco de movimientos: ind=mov.json, bin=mov.bin, huesos=nombres de los huesos de la malla */
export function banco(ind,bin,huesos){const n=ind.n,Q=new Int16Array(bin,0,n*NJ*4),A=new Int16Array(bin,n*NJ*8,n*7),E=esqueleto(ind.juntas,huesos);const S=['L','R'].map(s=>ind.suela[s]);
 // los actores venían de otra postura de reposo y cada uno encogía los hombros lo suyo, siempre igual (de 5 a 13 cm): la clavícula se queda como en la malla y el brazo, mirando adonde miraba.
 // Los de correr (quinto dato del clip) ya vienen sin ese encogido y con el ir y venir del hombro: no se tocan
 if(!HOMBROS.has(Q.buffer)){HOMBROS.add(Q.buffer);const q=[0,0,0,1],r=[0,0,0,1];const ya=new Uint8Array(n);for(const c of ind.clips)if(c[4])ya.fill(1,c[2],c[2]+c[3]);for(const l of['.L','.R'])for(let f=0,c=J['clavicle'+l]*4,b=J['upperarm01'+l]*4;f<n;f++,c+=NJ*4,b+=NJ*4){if(ya[f])continue;for(let i=0;i<4;i++){q[i]=Q[c+i];r[i]=Q[b+i]}qmul(r,0,q,0,r,0);qnor(r,0);for(let i=0;i<4;i++){Q[c+i]=i===3?32767:0;Q[b+i]=Math.round(r[i]*32767)}}}
 const clip=new Uint8Array(n),resta=new Uint16Array(n),ini=ind.clips.map(c=>c[2]),fin=ind.clips.map(c=>c[2]+c[3]-1);ind.clips.forEach((c,k)=>{for(let i=0;i<c[3];i++){clip[c[2]+i]=k;resta[c[2]+i]=c[3]-1-i}});
 // giros locales del cuadro f (con espejo si e), en L desde 0
 const lee=(f,e,L)=>{const o=f*NJ*4;for(let j=0;j<NJ;j++){const a=o+(e?ESP[j]:j)*4,b=j*4;L[b]=Q[a];L[b+1]=e?-Q[a+1]:Q[a+1];L[b+2]=e?-Q[a+2]:Q[a+2];L[b+3]=Q[a+3]}};
 const av=(f,e,o)=>{const a=f*7,s=e?-1:1;o.vx=s*A[a]/4000;o.vz=A[a+1]/4000;o.om=s*A[a+2]/3000;o.x=s*A[a+3]/16000;o.y=A[a+4]/16000;o.z=A[a+5]/16000;const c=A[a+6];o.c=e?((c>>2)&3)|((c&3)<<2):c};
 // rasgos de cada cuadro: pies (sitio y velocidad), cadera y por dónde va a ir en el próximo segundo
 const N=n*2,R=new Float32Array(N*NF);{const L=new Float32Array(NJ*4),G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),o={},t=[0,0,0];const bola=[0,1].map(()=>new Float32Array(n*3)),cad=new Float32Array(n*3),px=new Float32Array(n),pz=new Float32Array(n),pa=new Float32Array(n);
  for(let k=0;k<ini.length;k++){let x=0,z=0,a=0;for(let f=ini[k];f<=fin[k];f++){lee(f,0,L);for(let i=0;i<NJ*4;i++)L[i]/=32767;av(f,0,o);px[f]=x;pz[f]=z;pa[f]=a;E.fk(L,o.x,o.y,o.z,G,X);const c=Math.cos(a),s=Math.sin(a);[[J['foot.L'],0],[J['foot.R'],1]].forEach(([j,l])=>{const b=S[l][1];qrot(t,0,G,j*4,b[0]-E.C[j*3],b[1]-E.C[j*3+1],b[2]-E.C[j*3+2]);const X_=X[j*3]+t[0],Y_=X[j*3+1]+t[1],Z_=X[j*3+2]+t[2];bola[l][f*3]=x+X_*c+Z_*s;bola[l][f*3+1]=Y_;bola[l][f*3+2]=z-X_*s+Z_*c});cad[f*3]=x+o.x*c+o.z*s;cad[f*3+1]=o.y;cad[f*3+2]=z-o.x*s+o.z*c;
    x+=(o.vx*c+o.vz*s)/FPS;z+=(-o.vx*s+o.vz*c)/FPS;a+=o.om/FPS}
   for(let f=ini[k];f<=fin[k];f++){const c=Math.cos(pa[f]),s=Math.sin(pa[f]),r=f*NF,loc=(i,x,y,z)=>{R[i]=x*c-z*s;R[i+1]=y;R[i+2]=x*s+z*c};const g=Math.min(fin[k],f+1),h=Math.max(ini[k],f-1),q=FPS/Math.max(1,g-h);
    [bola[0],bola[1]].forEach((B,l)=>{loc(r+l*3,B[f*3]-px[f],B[f*3+1],B[f*3+2]-pz[f]);loc(r+6+l*3,(B[g*3]-B[h*3])*q,(B[g*3+1]-B[h*3+1])*q,(B[g*3+2]-B[h*3+2])*q)});loc(r+12,(cad[g*3]-cad[h*3])*q,(cad[g*3+1]-cad[h*3+1])*q,(cad[g*3+2]-cad[h*3+2])*q);
    TR.forEach((d,i)=>{let e=f+d,x,z,a;if(e<=fin[k]){x=px[e];z=pz[e];a=pa[e]}else{e-=fin[k];const F=fin[k];av(F-2,0,o);const v=Math.hypot(o.vx,o.vz)<.2?0:1,ca=Math.cos(pa[F]),sa=Math.sin(pa[F]);x=px[F]+v*(o.vx*ca+o.vz*sa)*e/FPS;z=pz[F]+v*(-o.vx*sa+o.vz*ca)*e/FPS;a=pa[F]+v*o.om*.5*Math.min(e,12)/FPS}x-=px[f];z-=pz[f];a-=pa[f];R[r+15+i*2]=x*c-z*s;R[r+16+i*2]=x*s+z*c;R[r+21+i*2]=Math.sin(a);R[r+22+i*2]=Math.cos(a)});
    // el mismo cuadro en el espejo
    const m=(n+f)*NF;for(let i=0;i<NF;i++)R[m+i]=R[r+i];for(const b of[0,6])for(let i=0;i<3;i++){R[m+b+i]=R[r+b+3+i];R[m+b+3+i]=R[r+b+i]}for(const i of[0,3,6,9,12,15,17,19,21,23,25])R[m+i]=-R[m+i]}}}
 // escala por grupos, con el peso de cada uno
 const base=new Uint8Array(n);let NB=0;for(let f=0;f<n;f++)if(/[qagc]/.test(ind.clips[clip[f]][1])){base[f]=1;NB+=2}
 const GR=[[0,3,.75],[3,6,.75],[6,9,1],[9,12,1],[12,15,1],[15,17,1],[17,19,1],[19,21,1],[21,23,1.3],[23,25,1.3],[25,27,1.3]],me=new Float32Array(NF),es=new Float32Array(NF);
 for(const[a,b,w]of GR){let s=0;for(let i=a;i<b;i++){let m=0,v=0;for(let f=0;f<N;f++)if(base[f<n?f:f-n])m+=R[f*NF+i];m/=NB;for(let f=0;f<N;f++)if(base[f<n?f:f-n])v+=(R[f*NF+i]-m)**2;me[i]=m;s+=Math.sqrt(v/NB)}s/=b-a;for(let i=a;i<b;i++)es[i]=w/s}
 for(let f=0;f<N;f++)for(let i=0;i<NF;i++)R[f*NF+i]=(R[f*NF+i]-me[i])*es[i];
 /** el mejor cuadro para la pregunta q (ya normalizada); evita los finales y lo de justo al lado del actual */
 const NC=ini.length,busca=(q,act,coste,vetado,queda=8,pen=null)=>{let mj=act,mc=coste;for(let f=0;f<N;f++){const b=f<n?f:f-n;if(resta[b]<queda)continue;if(vetado&&vetado[clip[b]])continue;if(act>=0&&Math.abs(f-act)<12)continue;const r=f*NF;let d=pen?pen[clip[b]+(f<n?0:NC)]:0;for(let i=15;i<27;i++){const x=q[i]-R[r+i];d+=x*x}if(d>=mc)continue;for(let i=0;i<15;i++){const x=q[i]-R[r+i];d+=x*x}if(d<mc){mc=d;mj=f}}return[mj,mc]};
 const coste=(q,f)=>{let d=0;for(let i=0;i<NF;i++){const x=q[i]-R[f*NF+i];d+=x*x}return d};
 return{n,N,E,S,clip,resta,ini,fin,g:ind.g||{},clips:ind.clips,lee,av,R,me,es,busca,coste,NF}}
// muelle sin rebote hacia una velocidad (x sigue a v)
const muelleV=(s,k,vk,ak,meta,y,dt)=>{const j0=s[vk]-meta,j1=s[ak]+j0*y,e=Math.exp(-y*dt);const x=e*((-j1)/(y*y)+(-j0-j1*dt)/y)+j1/(y*y)+j0/y+meta*dt;s[vk]=e*(j0+j1*dt)+meta;s[ak]=e*(s[ak]-j1*y*dt);return x};
/** la media vuelta: cuánto se acorta el giro del mando, prisa del actor, cuánto se tira de él y cuánto dura */
/** Al soltar el mando, el actor da sus últimos pasos más deprisa (ritmo) y más cortos (corre, anda: qué parte del avance se le quita) */
export const PARA={ritmo:1.75,corre:.3,anda:.5};
export const VU={hg:.14,ritmo:1.30,tira:.9,suelta:1,kg:6,mg:1.8,dura:.6};
const Y=h=>2*.69314718/Math.max(1e-4,h)*1.0;
/** Un cuerpo que se mueve con el banco. alt(x,z) = suelo.  */
/** cuándo se puede cortar un gesto andando, en segundos del gesto: [hasta, desde]. Hasta el primero, aún no ha tocado nada y se arrepiente; desde el segundo, ya ha hecho lo suyo y no hace falta esperar a que acabe. Lo que no está aquí no se corta: caer, sentarse */
export const CORTA={coge:[.42,.92],echa:[.20,.62],tira:[.30,.84],señal:[99,0],tajo1:[.14,.60],tajo2:[.18,.70],lanzada:[.20,.72],roba:[.20,.80],daño:[0,.36],retrocede:[0,.62],levanta:[0,3.05],levantaf:[0,2.4],rueda:[0,2.1],ruedaat:[0,1.75],alza:[0,1.55],arriba:[.2,2.6]};
/** los dedos del pie doblan como mucho 50 grados al andar y correr (una persona, entre 40 y 60) */
const DEDO=.87;
/** por dónde doblan los dedos: un eje que cruza el pie por la bola. o = punto · eje · va = hacia dónde van los dedos · pr = lo que ya bajan en reposo. En las medidas del cuerpo en reposo */
export const bisagra=S=>{const d=[S[2][0]-S[1][0],0,S[2][2]-S[1][2]],l=Math.hypot(d[0],d[2]),x=d[0]/l,z=d[2]/l;return{o:[S[1][0]-x*.004,.016,S[1][2]-z*.004],eje:[z,0,-x],va:[x,0,z],pr:0}};
export function cuerpo(B,{x=0,z=0,g=0,alt=()=>0,vida=.12}={}){const E=B.E,L=new Float32Array(NJ*4),La=new Float32Array(NJ*4),Lb=new Float32Array(NJ*4),Lp=new Float32Array(NJ*4),dQ=new Float32Array(NJ*3),wQ=new Float32Array(NJ*3),G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),q=new Float32Array(B.NF);const a0={},a1={},r4=[0,0,0,1],s4=[0,0,0,1],t3=[0,0,0];
 const quieto=B.clips.findIndex(c=>c[1]==='q');
 // lo que lleva puesto cada movimiento: el mismo trozo una y otra vez se nota, así que cansa y deja sitio a otro parecido, o a él mismo en el espejo. Se olvida solo
 const NC=B.clips.length,uso=new Float32Array(NC*2),pen=new Float32Array(NC*2);
 const s={x,z,g,y:alt(x,z),L,G,X,E,B,
  // lo que manda el jugador, con peso: sitio, velocidad y rumbo
  sx:x,sz:z,svx:0,svz:0,sax:0,saz:0,sg:g,sw:0,f:B.ini[quieto]+10,esp:0,fr:0,ritmo:1,tb:0,vx:0,vz:0,om:0,ox:0,oy:0,oz:0,dv:[0,0,0],dva:[0,0,0],doff:[0,0,0],doffv:[0,0,0],con:0,firme:0,metaAnt:[0,0,g],cambios:0,sale:0,vuelta:0,/** 0…1: se está parando, o bajando de correr a andar */para:0,/** agachado: con las piernas tan dobladas, un pie fuera de sitio tuerce el tobillo; se recoloca antes */bajo:false,ce:[0,0],vida};
 /** lo pone en otro sitio, quieto y sin arrastrar nada de antes */
 s.coloca=(x,z,g)=>{Object.assign(s,{x,z,g,sx:x,sz:z,sg:g,svx:0,svz:0,sax:0,saz:0,sw:0,f:B.ini[quieto]+10,esp:0,fr:0,ritmo:1,tb:0,vx:0,vz:0,om:0,metaAnt:[0,0,g],firme:0,baja:0,bajav:0,quedo:false,fija:0,sale:0,vuelta:0});dQ.fill(0);wQ.fill(0);for(const v of[s.dv,s.dva,s.doff,s.doffv])v.fill(0);for(const p of s.pies){p.on=-1;p.ult=null;p.k=undefined;p.suelta=0;p.al=0;p.ta=0;p.d=[0,0,0];p.v=[0,0,0];p.m=[0,0,0]}s.ys=s.y=alt(x,z)};
 const lee1=(f,e,O)=>{B.lee(f,e,O);for(let i=0;i<NJ*4;i++)O[i]/=32767};
 /** entre dos cuadros de la grabación (30 por segundo) el cuerpo va en curva, no en línea recta: con rectas, cada parte cambiaba de velocidad de golpe 30 veces por segundo y la sacudida era de vez y media a dos veces la de la persona. Con la curva es la suya */
 const Lc=new Float32Array(NJ*4),Ld=new Float32Array(NJ*4),a2={},a3={},AV=['vx','vz','om','x','y','z'];
 const muestra=(f,e,u,O,o)=>{const c_=B.clip[f],g_=Math.min(B.fin[c_],f+1);lee1(f,e,O);B.av(f,e,o);if(u<1e-4)return;const p_=Math.max(B.ini[c_],f-1),h_=Math.min(B.fin[c_],f+2);lee1(g_,e,Lb);lee1(p_,e,Lc);lee1(h_,e,Ld);
  const u2=u*u,u3=u2*u,k0=.5*(-u+2*u2-u3),k1=.5*(2-5*u2+3*u3),k2=.5*(u+4*u2-3*u3),k3=.5*(u3-u2),K0=p_===f?0:k0,K3=h_===g_?0:k3,/* en las puntas se sigue recto */K1=k1+(p_===f?2*k0:0)-(h_===g_?k3:0),K2=k2-(p_===f?k0:0)+(h_===g_?2*k3:0);
  for(let j=0;j<NJ;j++){const b=j*4,sg=Q=>O[b]*Q[b]+O[b+1]*Q[b+1]+O[b+2]*Q[b+2]+O[b+3]*Q[b+3]<0?-1:1,b2=K2*sg(Lb),b0=K0*sg(Lc),b3=K3*sg(Ld);for(let c=b;c<b+4;c++)O[c]=O[c]*K1+Lb[c]*b2+Lc[c]*b0+Ld[c]*b3;qnor(O,b)}
  B.av(g_,e,a1);B.av(p_,e,a2);B.av(h_,e,a3);for(const k of AV)o[k]=o[k]*K1+a1[k]*K2+a2[k]*K0+a3[k]*K3};
 // de giro a vector (eje·ángulo) y vuelta
 const logq=(q,o,i)=>{let[a,b,c,w]=q;if(w<0){a=-a;b=-b;c=-c;w=-w}const l=Math.hypot(a,b,c),k=l<1e-6?2:2*Math.atan2(l,w)/l;o[i]=a*k;o[i+1]=b*k;o[i+2]=c*k};
 const expq=(o,i)=>{const a=Math.hypot(o[i],o[i+1],o[i+2]);if(a<1e-6)return[0,0,0,1];const k=Math.sin(a/2)/a;return[o[i]*k,o[i+1]*k,o[i+2]*k,Math.cos(a/2)]};
 const amort=(x,v,i,y,dt,e)=>{const j=v[i]+x[i]*y;x[i]=e*(x[i]+j*dt);v[i]=e*(v[i]-j*y*dt)};
 const A={},P={};let Lz=null;
 // pasa al cuadro nuevo guardando la diferencia, que se apaga sola
 const salta=(f,e)=>{const u=s.fr;muestra(s.f,s.esp,u,La,A);lee1(Math.max(B.ini[B.clip[s.f]],s.f-1),s.esp,Lp);lee1(Math.min(B.fin[B.clip[s.f]],s.f+1),s.esp,Lb);
   const na=new Float32Array(NJ*4),nb=new Float32Array(NJ*4),nc=new Float32Array(NJ*4),o={};lee1(f,e,na);lee1(Math.min(B.fin[B.clip[f]],f+1),e,nb);B.av(f,e,o);
   const w1=[0,0,0],w2=[0,0,0],d=[0,0,0];const va0=new Float32Array(3);lee1(s.f,s.esp,nc);
   for(let j=0;j<NJ;j++){const i=j*4,k=j*3;
     // velocidad de giro de antes y de después
     qinv(r4,0,nc,i);qmul(r4,0,Lb,i,r4,0);logq(r4,w1,0);qinv(r4,0,na,i);qmul(r4,0,nb,i,r4,0);logq(r4,w2,0);
     // diferencia total: la que quedaba, más la nueva
     const e0=expq(dQ,k);qmul(s4,0,e0,0,La,i);qinv(r4,0,na,i);qmul(s4,0,s4,0,r4,0);qnor(s4,0);logq(s4,d,0);dQ[k]=d[0];dQ[k+1]=d[1];dQ[k+2]=d[2];for(let c=0;c<3;c++)wQ[k+c]+=(w1[c]-w2[c])*FPS}
   s.dv[0]+=A.vx-o.vx;s.dv[1]+=A.vz-o.vz;s.dv[2]+=A.om-o.om;s.doff[0]+=A.x-o.x;s.doff[1]+=A.y-o.y;s.doff[2]+=A.z-o.z;s.f=f;s.esp=e;s.fr=0;s.cambios++};
 /** empieza un gesto de cuerpo entero (coger, caer, levantarse…); alto = se queda en su último cuadro hasta que se le pida otro */
 s.haz=(nom,{ritmo=1,alto=false,desde=0,rumbo=null}={})=>{const g=B.g[nom];if(!g)return false;salta(g.ini+Math.round(desde*FPS),0);s.ges={nom,g,ritmo,alto,rumbo,t:desde};return true};
 /** él quiere andar: si el gesto se puede cortar ahora, lo deja y sale andando desde donde esté. Se llama en cada cuadro, empuje o no. Devuelve su nombre, y si llegó a hacer lo que iba a hacer */
 s.corta=(mueve=true)=>{const q=s.ges,c=q&&q.g?.n&&CORTA[q.nom];if(!c)return null;/* si ya venía andando cuando lo pidió, no es que se arrepienta: para eso hay que soltar y volver a empujar */if(!mueve){q.solto=true;return null}if(!(q.t>=c[1]||q.t<=c[0]&&q.solto))return null;s.suelta();s.blando=1;return{nom:q.nom,hecho:q.t>=c[1]}};
 s.suelta=()=>{s.ges=null;s.tb=0;s.metaAnt=[9,9,0]};
 /** un paso: (dx,dz) velocidad que se pide en el mundo, rumbo pedido (o null) */
 s.paso=(dt,dx,dz,rumbo,{hv=.22,hg=.16,choca=null,vetado=null,pronto=true}={})=>{const n=B.n;if(s.ges){dx=dz=0;rumbo=s.ges.rumbo??s.g;s.svx=s.svz=s.sax=s.saz=0}const cv=Math.hypot(dx,dz);if(rumbo===null||rumbo===undefined){
   // parado, manda el actor: el cuerpo cambia el peso y se gira un poco, pero no se va andando solo
   if(Math.hypot(s.svx,s.svz)<.12&&PARADO(B.clips[B.clip[s.f]][1])){const k=1-Math.exp(-dt*6);s.sg=ang(s.sg+ang(s.g-s.sg)*k);s.sw*=1-k}rumbo=s.sg}
  // media vuelta: mientras le quede mucho por girar, y un instante después, se da prisa (s.vuelta, 0…1)
  {const d=cv>.3&&!s.ges?cl((Math.abs(ang(rumbo-s.g))-.9)/.8)*(cv>1.9?.4:s.bajo?.35:1):0;s.vuelta=Math.max(d,s.vuelta-dt/VU.dura);if(cv<.05)s.vuelta=0}const vu=s.vuelta;hg*=1-VU.hg*vu;
  // 1. el mando con peso
  const yv=Y(hv),yg=Y(hg),ax=muelleV(s,0,'svx','sax',dx,yv,dt),az=muelleV(s,0,'svz','saz',dz,yv,dt);
  if(choca){const c=choca(s.sx,s.sz,ax,az);s.sx+=c[0];s.sz+=c[1];const p=Math.hypot(ax,az);if(p>1e-5){const k=(c[0]*ax+c[1]*az)/(p*p);if(k<.98){s.svx=c[0]/dt;s.svz=c[1]/dt;s.sax=s.saz=0}}}else{s.sx+=ax;s.sz+=az}
  {const x_=ang(s.sg-rumbo),j=s.sw+x_*yg,e=Math.exp(-yg*dt);s.sg=ang(rumbo+e*(x_+j*dt));s.sw=e*(s.sw-j*yg*dt)}
  // 2. ¿otro movimiento? cada décima, o al momento si cambia lo que pide
  s.tb-=dt;const cam=Math.hypot(dx-s.metaAnt[0],dz-s.metaAnt[1])>.6||Math.abs(ang(rumbo-s.metaAnt[2]))>.7;if(cam){s.metaAnt=[dx,dz,rumbo];s.firme=0}else{s.firme+=dt;/* corriendo en curva la orden gira poco a poco: eso no es una orden nueva */if(cv>.5){const k=1-Math.exp(-dt*4.5),m=s.metaAnt;m[0]+=(dx-m[0])*k;m[1]+=(dz-m[1])*k;m[2]=ang(m[2]+ang(rumbo-m[2])*k)}}
  const cq=B.clip[s.f],acaba=s.f+1>=B.fin[cq]-1;
  if(s.ges){const q=s.ges;q.t=(s.f+s.fr-q.g.ini)/FPS;/* mientras no le pidan otra cosa, da vueltas en el trozo sostenido */if(q.alto&&q.g.sost&&q.t>=q.g.sost[1]-.1)salta(q.g.ini+Math.round(q.g.sost[0]*FPS),0);else if(!q.alto&&(q.t>=(q.g.fin??99)||acaba))s.suelta()}
  if(!s.ges&&(s.tb<=0||cam||acaba||vetado&&vetado[cq])){s.tb=.12;const co=Math.cos(s.g),si=Math.sin(s.g),r=(s.esp?n:0)*B.NF+s.f*B.NF;for(let i=0;i<15;i++)q[i]=B.R[r+i];
    // por dónde irá en el próximo segundo
    let px=s.sx,pz=s.sz;const t={svx:s.svx,svz:s.svz,sax:s.sax,saz:s.saz};let gi=s.sg,gw=s.sw,te=0;TR.forEach((d,i)=>{const h=d/FPS-te;te=d/FPS;px+=muelleV(t,0,'svx','sax',dx,yv,h);pz+=muelleV(t,0,'svz','saz',dz,yv,h);const x_=ang(gi-rumbo),j=gw+x_*yg,e=Math.exp(-yg*h);gi=rumbo+e*(x_+j*h);gw=e*(gw-j*yg*h);const X_=px-s.x,Z_=pz-s.z;q[15+i*2]=X_*co-Z_*si;q[16+i*2]=X_*si+Z_*co;const a=ang(gi-s.g);q[21+i*2]=Math.sin(a);q[22+i*2]=Math.cos(a)});
    for(let i=15;i<27;i++)q[i]=(q[i]-B.me[i])*B.es[i];const act=s.f+(s.esp?n:0),parado=cv<.05&&Math.hypot(s.svx,s.svz)<.15&&Math.abs(ang(s.g-rumbo))<.3;
    for(let i=0;i<NC;i++){const p=B.clips[i][5]||0,a=uso[i],b=uso[i+NC];pen[i]=CANSA.k*cl((a+b*.6-CANSA.t0)/CANSA.t1)+p;pen[i+NC]=CANSA.k*cl((b+a*.6-CANSA.t0)/CANSA.t1)+p}/* ya ha dado el último paso: descansa, no se queda clavado en la postura de frenar */const posa=parado&&!PARADO(B.clips[cq][1])&&(Math.hypot(s.vx,s.vz)<.24&&s.firme>.22||s.firme>1.1);let c=acaba||posa||vetado&&vetado[cq]?1e9:B.coste(q,act)+pen[cq+(s.esp?NC:0)]-(parado&&PARADO(B.clips[cq][1])?1e3:.25+1.4*cl((s.firme-.35)/.6));// quieto, al acabar un gesto pasa a otro distinto
    let vt=vetado;if(posa)vt=B.clips.map((k,i)=>!!(vetado&&vetado[i])||!PARADO(k[1]));else if(acaba&&parado){vt=B.clips.map((_,i)=>!!(vetado&&vetado[i])||i===cq||i===s.antes||!PARADO(B.clips[i][1]));s.antes=cq}const[m,mc]=B.busca(q,act,c,vt,vt!==vetado?posa?45:70:8,cv>.3?pen:null);if(m!==act||acaba)salta(m>=n?m-n:m,m>=n?1:0);s.coste=mc}
  {const e=Math.exp(-dt/CANSA.olvida);for(let i=0;i<uso.length;i++)uso[i]*=e;if(cv>.3)uso[B.clip[s.f]+(s.esp?NC:0)]+=dt}
  // 3. avanza el movimiento; un poco más vivo o más lento para casar con lo que pide
  {const va=Math.hypot(s.vx,s.vz),vs=Math.hypot(s.svx,s.svz),/* al echar a andar el mando va por delante: el actor se da prisa, pero no se tira de él, que alargaría el paso */sal=cv>.3&&cv<1.9&&!s.ges?cl((vs-va-.10)/.40)*cl((1.15-s.firme)/.5):0,k0=va>.5&&vs>.4?cl(vs/va,.72,1.16):1,k_=Math.max(k0+(1.2-k0)*sal,1+(VU.ritmo-1)*vu);let k=k_;s.sale=sal;const pa=s.ges||vu>.05||!pronto||PARADO(B.clips[B.clip[s.f]][1])?0:cl((va-cv-.04)/.2)*(cv<.05?1:cv<1.9?cl((va-cv-.6)/.8):0);s.para+=(pa-s.para)*(1-Math.exp(-dt*(pa>s.para?40:12)));if(s.para>.02)k+=(PARA.ritmo-k)*s.para;s.ritmo+=(k-s.ritmo)*(1-Math.exp(-dt*(vu>.2?30:s.para>.2?20:sal>.2?14:5)));if(s.ges)s.ritmo=s.ges.ritmo}
  s.fr+=dt*FPS*s.ritmo;while(s.fr>=1){s.fr-=1;if(s.f<B.fin[B.clip[s.f]])s.f++}
  s.blando=Math.max(0,(s.blando||0)-dt/.5);muestra(s.f,s.esp,s.fr,L,P);const y=Y(s.vida+.07*s.blando)*1.0,e=Math.exp(-y*dt);for(let i=0;i<NJ*3;i++)amort(dQ,wQ,i,y,dt,e);for(let i=0;i<3;i++){amort(s.dv,s.dva,i,y,dt,e);amort(s.doff,s.doffv,i,y,dt,e)}
  for(let j=0;j<NJ;j++){const o=expq(dQ,j*3);qmul(L,j*4,o,0,L,j*4);qnor(L,j*4)}
  s.vx=(P.vx+s.dv[0])*s.ritmo;s.vz=(P.vz+s.dv[1])*s.ritmo;s.om=(P.om+s.dv[2])*s.ritmo;s.ox=P.x+s.doff[0];s.oy=P.y+s.doff[1];s.oz=P.z+s.doff[2];s.con=P.c;
  // 4. el cuerpo avanza con lo que hizo el actor… (de rodillas, no: s.fija, de 0 a 1, lo clava en su sitio)
  const co=Math.cos(s.g),si=Math.sin(s.g),li=dt*(1-(s.fija||0)),av=1-(PARA.corre+(PARA.anda-PARA.corre)*cl((1.9-Math.hypot(s.vx,s.vz))/.6))*s.para;let mx=(s.vx*co+s.vz*si)*li*av,mz=(-s.vx*si+s.vz*co)*li*av;s.g=ang(s.g+s.om*li);
  // quieto del todo manda el actor también en el sitio: tirar de él hacia donde se paró arrastraría los pies. Solo si se ha apartado más de un palmo largo vuelve, poco a poco
  if(!s.ges&&cv<.05&&s.firme>1&&Math.hypot(s.svx,s.svz)<.05&&PARADO(B.clips[B.clip[s.f]][1])){if(!s.quedo){s.quedo=true;s.qx=s.x-s.sx;s.qz=s.z-s.sz}const d=Math.hypot(s.qx,s.qz),v=d>.24?Math.min(.12,(d-.24)*.6)*dt/d:0;mx-=s.qx*v;mz-=s.qz*v;/* y se va poniendo encima de sus pies, que no se mueven: si no, se queda echado adelante */const w=1-Math.exp(-dt*1.4);mx+=s.ce[0]*w;mz+=s.ce[1]*w}else s.quedo=false;
  // …y se acerca al mando sin que se note: solo mientras ya se mueve
  const va=Math.hypot(s.vx,s.vz),dX=s.ges||s.quedo?0:s.sx-s.x-mx,dZ=s.ges||s.quedo?0:s.sz-s.z-mz,k=1-Math.exp(-dt*4.6),mxA=(.30*va*(1-.85*s.sale*(1-vu))+.02+VU.tira*vu)*dt,l=Math.hypot(dX,dZ)*k,q_=l>mxA?mxA/l:1;mx+=dX*k*q_;mz+=dZ*k*q_;/* recién dada la orden de andar, el mando espera al cuerpo */if(cv>.3&&cv<1.9&&!s.ges&&s.firme<1.3){const d=Math.hypot(dX,dZ),w=d>.04?cl((1.3-s.firme)/.4)*(1-Math.exp(-dt*8))*(1-.04/d)*(1-vu*VU.suelta):0;s.sx-=dX*w;s.sz-=dZ*w}
  {const d=ang(s.sg-s.g),kg=1-Math.exp(-dt*(5.5+VU.kg*vu)),mg=(.45*Math.abs(s.om)+(s.bajo?.28:.42)*Math.min(1.6,va)+.03+VU.mg*vu)*dt;s.g=ang(s.g+cl(d*kg,-mg,mg))}
  if(choca){const c=choca(s.x,s.z,mx,mz);if(Math.abs(c[0]-mx)+Math.abs(c[1]-mz)>1e-7){mx=c[0];mz=c[1];/* el mando vuelve hacia el cuerpo, sin cruzar nada */const v=choca(s.sx,s.sz,(s.x+mx-s.sx)*.25,(s.z+mz-s.sz)*.25);s.sx+=v[0];s.sz+=v[1]}}
  if(s.quedo){s.qx+=mx;s.qz+=mz;s.sx=s.x+mx;s.sz=s.z+mz}
  s.x+=mx;s.z+=mz;if(s.ges){s.sx=s.x;s.sz=s.z;if(s.ges.rumbo===null)s.sg=s.g}{const d=Math.hypot(s.sx-s.x,s.sz-s.z),mxd=.20;if(d>mxd){s.x=s.sx-(s.sx-s.x)*mxd/d;s.z=s.sz-(s.sz-s.z)*mxd/d}const a=ang(s.sg-s.g),ma=1.25;if(Math.abs(a)>ma)s.g=ang(s.sg-Math.sign(a)*ma)}
  s.dt=dt;return s};
 // ---- el cuerpo en el mundo: cadera, suelo, pies que no patinan ----
 const PI=['L','R'].map((k,l)=>({u:J['upperleg01.'+k],r:J['lowerleg01.'+k],f:J['foot.'+k],/* talón, bola y punta; la punta se mueve con los dedos */S:B.S[l].map(v=>[...v]),R2:B.S[l][2],bi:bisagra(B.S[l]),/** dedos del pie: cuánto doblan hacia arriba (radianes) y a qué velocidad */de:0,db:0,dv:0,on:-1,p:[0,0,0],d:[0,0,0],v:[0,0,0],m:[0,0,0],w:[0,0],suelta:0,al:0,ta:0}));const C=E.C,sub=(a,b)=>[C[a*3]-C[b*3],C[a*3+1]-C[b*3+1],C[a*3+2]-C[b*3+2]];for(const p of PI){p.L1=Math.hypot(...sub(p.r,p.u));p.L2=Math.hypot(...sub(p.f,p.r));p.a=sub(p.r,p.u);p.b=sub(p.f,p.r)}
 s.pies=PI;s.baja=0;s.bajav=0;s.ys=alt(x,z);const Yq=[0,0,0,1],v3=[0,0,0],w3=[0,0,0],D0=[0,0,0,1],D1=[0,0,0,1],PL=new Float32Array(24);const nor=v=>{const l=Math.hypot(...v)||1;v[0]/=l;v[1]/=l;v[2]/=l;return v};
 // los dedos se quedan planos en el suelo cuando el talón sube, como los de cualquiera; en el aire, algo levantados, y más al ir a pisar
 const punta=p=>{const b=p.bi,q=qeje(...b.eje,-p.de);qrot(v3,0,q,0,p.R2[0]-b.o[0],p.R2[1]-b.o[1],p.R2[2]-b.o[2]);for(let c=0;c<3;c++)p.S[2][c]=b.o[c]+v3[c]};
 const dobla=(p,alto,dt)=>{qrot(v3,0,G,p.f*4,...p.bi.va);const h=Math.hypot(v3[0],v3[2])||1e-6,n=incl(s.x+X[p.f*3],s.z+X[p.f*3+2]),cu=-(n[0]*v3[0]+n[2]*v3[2])/(n[1]*h),pi=Math.atan2(-v3[1],h)+Math.atan(cu)+p.bi.pr,sue=cl(1-(alto-.012)/.05),aire=pi<-.10?.24:.10,m=Math.max(-.05,Math.min(DEDO,pi*sue+aire*(1-sue)));
  const y=Y(m>p.db&&sue>.5?.05:.06),e=Math.exp(-y*dt),x_=p.db-m,j=p.dv+x_*y;p.de=p.db=m+e*(x_+j*dt);p.dv=e*(p.dv-j*y*dt);punta(p)};
 const gira=(j,de,a)=>{const g_=qde(nor(de),nor(a));qmul(G,j*4,g_,0,G,j*4);qnor(G,j*4)};
 const incl=(x,z)=>{const d=.12;return nor([(alt(x-d,z)-alt(x+d,z))/(2*d),1,(alt(x,z-d)-alt(x,z+d))/(2*d)])};
 /** en la curva, andando, el cuerpo se echa hacia dentro (los de correr ya vienen echados); la cabeza, casi derecha. Los pies no se mueven */
 s.la=0;s.lg=null;const ladea=dt=>{const v=Math.hypot(s.vx,s.vz),d=s.lg===null?0:Math.atan2(Math.sin(s.g-s.lg),Math.cos(s.g-s.lg));s.lg=s.g;const a=s.ges||dt<1e-5?0:Math.max(-.13,Math.min(.13,.085*v*d/dt))*cl((2.5-v)/.6);s.la+=(a-s.la)*(1-Math.exp(-dt*5));if(Math.abs(s.la)<1e-4)return;const h=s.la/2;qmul(L,0,[0,0,-Math.sin(h),Math.cos(h)],0,L,0);qnor(L,0);s.ox+=Math.sin(s.la)*s.oy;for(const j of[4,5,6]){const k=[0,0,Math.sin(h*.6),Math.cos(h*.6)];qmul(L,j*4,k,0,L,j*4);qnor(L,j*4)}};
 // ---- un gesto encima del paso: manda en un brazo, o de la cintura para arriba, y las piernas siguen a lo suyo ----
 const EN={q:null,k:0},e1=new Float32Array(NJ*4),e0=new Float32Array(NJ*4),oe={},PESO={/* tronco, cuello y cabeza, brazo izquierdo, brazo derecho */alto:[1,.4,1,1],D:[.45,.35,0,1],I:[.45,.35,1,0]};
 /** encima(nombre, zona): «D» o «I» un brazo (el tronco acompaña), «alto» de la cintura para arriba. desde y hasta, en segundos del gesto. pie: «L» o «R», el que debe estar en el suelo en el golpe; se busca en los próximos pasos y se ajusta el ritmo, sin pasar de un tercio. Devuelve si lo hay */
 const to_={},toca=f=>(B.av(f,s.esp,to_),to_.c);
 s.encima=(nom,{zona='D',ritmo=1,desde=0,hasta=null,entra=.20,sale=.30,al=null,pie=null}={})=>{const g=B.g[nom];if(!g)return false;if(pie&&g.golpe){const b=pie==='L'?3:12,fin=B.fin[B.clip[s.f]],T=(g.golpe-desde)/ritmo;let m=9;for(let k=1;k<1.4*T*FPS&&s.f+k<=fin;k++)if(toca(s.f+k)&b&&!(toca(s.f+k-1)&b)){const t=k/FPS+.06;if(t>T*.75&&t<T*1.34&&Math.abs(t-T)<Math.abs(m-T))m=t}if(m<9)ritmo=(g.golpe-desde)/m}const k=EN.q?EN.k:0;if(k>.02)e0.set(e1);EN.q={nom,g,zona,ritmo,t:desde,hasta:hasta??g.fin??g.n/FPS,entra,sale,al,cru:k>.02?1:0};s.enc=EN;return true};
 s.sueltaEncima=()=>{if(EN.q)EN.q.hasta=Math.min(EN.q.hasta,EN.q.t)};
 const sobre=dt=>{const q=EN.q;if(!q)return;q.t+=dt*q.ritmo;const fuera=q.t>=q.hasta||s.ges;EN.k=fuera?EN.k-dt/q.sale:Math.min(1,EN.k+dt/q.entra);if(EN.k<=0){EN.q=null;EN.k=0;return}
  const x=Math.min(q.t*FPS,q.g.n-1.001),f=q.g.ini+Math.floor(x);muestra(f,0,x-Math.floor(x),e1,oe);if(q.cru>0){q.cru-=dt/.18;const u=cl(q.cru);for(let j=0;j<NJ;j++)slerp(e1,j*4,e1,j*4,e0,j*4,u*u*(3-2*u))}
  if(q.al&&!q.avisa&&q.t>=(q.g.golpe||0)){q.avisa=1;q.al(q.nom)}
  const w=EN.k*EN.k*(3-2*EN.k),z=PESO[q.zona];/* el pecho, girado como el del gesto respecto al suelo, no respecto a una cadera que anda */qinv(r4,0,L,0);qmul(r4,0,r4,0,e1,0);qmul(e1,4,r4,0,e1,4);qnor(e1,4);
  for(let j=1;j<15;j++)slerp(L,j*4,L,j*4,e1,j*4,w*z[j<4?0:j<7?1:j<11?2:3])};
 /** retoca(L): retoques de los giros locales antes de colocar el cuerpo. aparta = las manos no se meten en las piernas. pisada(x,z,rumbo,izquierdo) */
 s.asienta=(dt,{retoca=null,pisada=null,fijo=true,aparta=0}={})=>{const y0=alt(s.x,s.z);s.ys+=(y0-s.ys)*(1-Math.exp(-dt*12));s.y=s.ys;const co=Math.cos(s.g),si=Math.sin(s.g);Yq[1]=Math.sin(s.g/2);Yq[3]=Math.cos(s.g/2);
  // la cadera y las piernas como las llevaba el actor, antes de los retoques
  qmul(D0,0,Yq,0,L,0);const ox0=s.ox*co+s.oz*si,oy0=s.oy,oz0=-s.ox*si+s.oz*co;for(let i=0;i<24;i++)PL[i]=L[60+i];ladea(dt);sobre(dt);if(retoca)retoca(L,s);if(s.hombro!==0)escapula(E.C,L,s.hombro);
  const gu=L.slice(0,4);qmul(L,0,Yq,0,L,0);const hx=s.ox*co+s.oz*si,hz=-s.ox*si+s.oz*co;E.fk(L,hx,s.oy,hz,G,X);for(let c=0;c<4;c++)L[c]=gu[c];
  // hacia dónde dobla cada rodilla, visto desde la pierna del actor: así, aunque el pie acabe en otro sitio, nunca dobla al revés
  for(const p of PI){const u=p.u*3,r=p.r*3,f=p.f*3,n=nor([X[f]-X[u],X[f+1]-X[u+1],X[f+2]-X[u+2]]),a=[X[r]-X[u],X[r+1]-X[u+1],X[r+2]-X[u+2]],k=a[0]*n[0]+a[1]*n[1]+a[2]*n[2],o=[a[0]-n[0]*k,a[1]-n[1]*k,a[2]-n[2]*k],l=Math.hypot(...o),w=cl((l-.012)/.03);qrot(w3,0,G,p.u*4,0,0,1);const q=w3[0]*n[0]+w3[1]*n[1]+w3[2]*n[2];for(let c=0;c<3;c++)o[c]=o[c]/(l||1)*w+(w3[c]-n[c]*q)*(1-w);p.n=n;p.o=nor(o)}
  // los retoques mueven la cadera, no los pies: esos se quedan donde los puso el actor (salvo que un gesto mueva las piernas a propósito)
  {let d=0;for(let i=0;i<24;i++)d+=Math.abs(L[60+i]-PL[i]);if(d<1e-3){qinv(D1,0,G,0);qmul(D1,0,D0,0,D1,0);qnor(D1,0);for(const p of PI){const f=p.f*3;qrot(v3,0,D1,0,X[f]-hx,X[f+1]-s.oy,X[f+2]-hz);X[f]=ox0+v3[0];X[f+1]=oy0+v3[1];X[f+2]=oz0+v3[2];qmul(G,p.f*4,D1,0,G,p.f*4);qnor(G,p.f*4)}}}
  // coordenadas: el mundo, contado desde (s.x, s.ys, s.z)
  s.ce[0]=s.ce[1]=0;let pide=0;for(let l=0;l<2;l++){const p=PI[l],toca=(s.con>>(l*2+1))&1?1:(s.con>>(l*2))&1?0:-1;
    const pt=k=>{const S=p.S[k];qrot(v3,0,G,p.f*4,S[0]-C[p.f*3],S[1]-C[p.f*3+1],S[2]-C[p.f*3+2]);return[X[p.f*3]+v3[0],X[p.f*3+1]+v3[1],X[p.f*3+2]+v3[2]]};
    // el pie se tumba con la cuesta cuando está cerca del suelo
    {const t=pt(1),h=Math.max(0,Math.min(pt(0)[1],t[1])+(s.hunde||0)),w=cl(1-h/.12);if(w>0){const n=incl(s.x+X[p.f*3],s.z+X[p.f*3+2]);const g_=qde([0,1,0],nor([n[0]*w,1-w+n[1]*w,n[2]*w]));qmul(G,p.f*4,g_,0,G,p.f*4);qnor(G,p.f*4)}dobla(p,Math.max(0,pt(1)[1]+(s.hunde||0)),dt)}
    // sitio del pie según el actor, sobre este suelo
    const k=toca<0?(p.on<0?1:p.on):toca,t=pt(k),wx=s.x+t[0],wz=s.z+t[2],m=[wx,Math.max(t[1],0)+alt(wx,wz)+(s.hunde||0)+(s.alza||0)*.12*cl((t[1]-.02)/.05),wz],desde=v=>{p.d=[v[0]-p.m[0],v[1]-p.m[1]-p.al,v[2]-p.m[2]];p.v=[0,0,0];};
    /* quieto, los pies se recolocan de uno en uno: mientras el otro da su pasito, este aguanta */const ot=PI[1-l],espera=s.quedo&&(ot.suelta>0||ot.al>.006);
    if(fijo&&toca>=0&&p.suelta<=0){if(p.on!==toca){const v=p.ult&&p.ult[toca]?p.ult[toca]:m;const x_=v[0],z_=v[2],lejos=Math.hypot(x_-m[0],z_-m[2])>.12&&!espera;const nx=lejos?m[0]:x_,nz=lejos?m[2]:z_,era=p.on;p.on=toca;p.m=p.p=[nx,alt(nx,nz)+p.S[toca][1]*.35,nz];desde(v);if(pisada&&toca===1&&s.vx*s.vx+s.vz*s.vz>.06){qrot(w3,0,G,p.f*4,0,0,1);pisada(nx,nz,Math.atan2(w3[0],w3[2]),l===0)}}
      p.m=p.p;s.ce[0]+=(p.p[0]-m[0])*.5;s.ce[1]+=(p.p[2]-m[2])*.5;if(Math.hypot(p.p[0]-m[0],p.p[2]-m[2])>(espera?.34:s.bajo?.09:.17)){const v=p.ult[k];p.on=-1;p.suelta=.10;p.m=m;desde(v)}}
    else{if(p.on>=0||p.k!==k){const v=p.ult&&p.ult[k];p.on=-1;p.m=m;if(v)desde(v)}p.m=m}
    p.suelta-=dt;p.k=k;{const y=Y(s.quedo?.10:.055),e=Math.exp(-y*dt);for(let i=0;i<3;i++)amort(p.d,p.v,i,y,dt,e)}
    // lo que le falta al pie para llegar a su sitio lo da con un pasito: se levanta, no se arrastra. Y el que va por el aire no roza la arena
    {const vp=Math.hypot(wx-p.w[0],wz-p.w[1])/dt,a=Math.max(Math.min(s.quedo?.032:.055,Math.max(0,Math.hypot(p.d[0],p.d[2])-.012)*.9)*cl(1-(t[1]-.02)/.05),p.on<0?(s.bajo?.034:.026)*cl((vp-.5)/1.4)*cl(1-(t[1]-.010)/.026):0);p.w[0]=wx;p.w[1]=wz;p.al+=(a-p.al)*(1-Math.exp(-dt*(a>p.al?32:20)))}
    // tobillo que deja ese punto en su sitio
    let tx=p.m[0]+p.d[0]-s.x,ty=p.m[1]+p.d[1]+p.al-s.ys,tz=p.m[2]+p.d[2]-s.z;{const S=p.S[k];qrot(v3,0,G,p.f*4,C[p.f*3]-S[0],C[p.f*3+1]-S[1],C[p.f*3+2]-S[2]);tx+=v3[0];ty+=v3[1];tz+=v3[2]}
    // nada del pie se hunde
    let hu=0;for(let i=0;i<3;i++){const S=p.S[i];qrot(v3,0,G,p.f*4,S[0]-C[p.f*3],S[1]-C[p.f*3+1],S[2]-C[p.f*3+2]);const q_=ty+v3[1]-(alt(s.x+tx+v3[0],s.z+tz+v3[2])-s.ys);if(q_<hu)hu=q_}ty-=hu;p.t=[tx,ty,tz];
    // la pierna que se queda atrás y no llega levanta más el talón, como cualquiera: gira el pie sobre la bola
    const R_=(p.L1+p.L2)*.9985;{const top=p.on===1?.55*cl((Math.hypot(s.vx,s.vz)-.25)/.4):0,S=p.S[1],b=[0,0,0];/* y vuelve despacio (a fondo no, que en cuesta tira de la rodilla): si cae de golpe, el tobillo barre y la rodilla da un tirón. Por el aire, corriendo, no pasa de once grados: el tobillo no se estira más de la cuenta */const v_=Math.hypot(s.vx,s.vz);let ta=(p.on<0&&v_>1.9?Math.min(p.ta,.20):p.ta)*Math.exp(-dt*(v_>4.6?13:v_>1.9?4:7));qrot(b,0,G,p.f*4,C[p.f*3]-S[0],C[p.f*3+1]-S[1],C[p.f*3+2]-S[2]);qrot(w3,0,G,p.f*4,0,0,1);const fl=Math.hypot(w3[0],w3[2])||1,fx=w3[0]/fl,fz=w3[2]/fl,at=-(b[0]*fx+b[2]*fz),ar=b[1],ux=tx-X[p.u*3],uy=ty-X[p.u*3+1],uz=tz-X[p.u*3+2],ade=ux*fx+uz*fz,lad2=ux*ux+uz*uz-ade*ade,largo=a=>{const c=Math.cos(a),n=Math.sin(a);return Math.sqrt(lad2+(ade+at+(-at*c+ar*n))**2+(uy-ar+(ar*c+at*n))**2)};
     if(top>0&&ade<0&&largo(ta)>R_){let lo=ta,hi=Math.max(ta,top);if(largo(hi)>R_)lo=hi;else for(let i=0;i<9;i++){const m=(lo+hi)/2;if(largo(m)>R_)lo=m;else hi=m}ta=lo}
     /* el talón se despega deprisa, pero no de golpe */ta=Math.min(ta,p.ta+14*dt);p.ta=ta<.002?0:ta;if(p.ta){const c=Math.cos(p.ta),n=Math.sin(p.ta),da=at*(1-c)+ar*n,du=ar*(c-1)+at*n;tx+=fx*da;tz+=fz*da;ty+=du;qmul(G,p.f*4,qeje(fz,0,-fx,p.ta),0,G,p.f*4);qnor(G,p.f*4);p.t=[tx,ty,tz];p.de=Math.min(DEDO+.17,p.db+p.ta);punta(p)}}
    // ¿sigue sin llegar? entonces baja la cadera
    {let b=9;for(let i=0;i<3;i++){const S=p.S[i];qrot(v3,0,G,p.f*4,S[0]-C[p.f*3],S[1]-C[p.f*3+1],S[2]-C[p.f*3+2]);b=Math.min(b,ty+v3[1]-(alt(s.x+tx+v3[0],s.z+tz+v3[2])-s.ys))}p.hb=b}
    const dx=tx-X[p.u*3],dz=tz-X[p.u*3+2],h=Math.sqrt(Math.max(.01,R_*R_-dx*dx-dz*dz)),va_=Math.hypot(s.vx,s.vz);let falta=ty+h-X[p.u*3+1];/* corriendo, el pie que se queda muy atrás se levanta: no tira de la cadera hacia abajo */if(p.on>=0&&va_>1.9&&falta<-.03){falta=-.03;p.on=-1;p.k=-9;p.suelta=.10}if((p.on>=0||s.con===0)&&falta<pide)pide=falta}
  // andando siempre hay un pie en el suelo: si al pasar de un trozo a otro quedan los dos en el aire, baja entero hasta que uno pise
  {const f=Math.max(0,Math.min(PI[0].hb,PI[1].hb)-.003)*(s.ges?0:1-cl((Math.max(Math.hypot(s.vx,s.vz),Math.hypot(s.svx,s.svz))-1.75)/.5));s.fl=Math.min(f,(s.fl||0)+(f-(s.fl||0))*(1-Math.exp(-dt*28)));if(s.fl>.0005){for(let j=0;j<NJ;j++)X[j*3+1]-=s.fl;for(const p of PI)p.t[1]-=s.fl}}
  pide=Math.max(-.28,pide);{const y=Y(pide<s.baja?.045:.09),e=Math.exp(-y*dt),x_=s.baja-pide,j=s.bajav+x_*y;s.baja=pide+e*(x_+j*dt);s.bajav=e*(s.bajav-j*y*dt)}if(Math.abs(s.baja)>1e-5)for(let j=0;j<NJ;j++)X[j*3+1]+=s.baja;
  for(const p of PI){const S0=X[p.u*3],S1=X[p.u*3+1],S2=X[p.u*3+2];let vx=p.t[0]-S0,vy=p.t[1]-S1,vz=p.t[2]-S2,d=Math.hypot(vx,vy,vz)||1;let D=Math.min(d,(p.L1+p.L2)*.9988);
    // la rodilla de la pierna que va por el aire no se abre ni se dobla de golpe (una persona no pasa de unos 900 grados por segundo)
    {const A_=p.L1*p.L1+p.L2*p.L2,B_=2*p.L1*p.L2,fi=Math.acos(Math.max(-1,Math.min(1,(D*D-A_)/B_)));let f=fi;if(p.fi!==undefined&&p.on<0&&!s.ges){const m=12*dt;f=Math.max(p.fi-m*1,Math.min(p.fi+m,fi));if(f!==fi)D=Math.min(Math.sqrt(A_+B_*Math.cos(f)),(p.L1+p.L2)*.9988)}p.fi=f}vx/=d;vy/=d;vz/=d;
    // la rodilla dobla hacia donde doblaba el actor
    const o=[0,0,0];qrot(o,0,qde(p.n,[vx,vy,vz]),0,...p.o);
    // …y no se le va de un lado a otro en un cuadro: con la pierna casi estirada, o al pasar de un movimiento a otro, esa dirección se vuelve loca. Gira como mucho a 10 radianes por segundo
    if(p.oa){qrot(w3,0,G,0,...p.oa);const q=w3[0]*vx+w3[1]*vy+w3[2]*vz;w3[0]-=vx*q;w3[1]-=vy*q;w3[2]-=vz*q;nor(w3);const x=vy*w3[2]-vz*w3[1],y=vz*w3[0]-vx*w3[2],z=vx*w3[1]-vy*w3[0],g_=Math.atan2(o[0]*x+o[1]*y+o[2]*z,o[0]*w3[0]+o[1]*w3[1]+o[2]*w3[2]),mx=10*dt;if(Math.abs(g_)>mx){const c=Math.cos(mx),n=Math.sin(mx)*Math.sign(g_);o[0]=w3[0]*c+x*n;o[1]=w3[1]*c+y*n;o[2]=w3[2]*c+z*n}}
    {const h=[-G[0],-G[1],-G[2],G[3]];p.oa=[0,0,0];qrot(p.oa,0,h,0,o[0],o[1],o[2])}
    const a=(p.L1*p.L1-p.L2*p.L2+D*D)/(2*D),h=Math.sqrt(Math.max(p.L1*p.L1-a*a,1e-8)),e0=S0+vx*a+o[0]*h,e1=S1+vy*a+o[1]*h,e2=S2+vz*a+o[2]*h,q0=S0+vx*D,q1=S1+vy*D,q2=S2+vz*D;
    qrot(v3,0,G,p.u*4,...p.a);gira(p.u,[...v3],[e0-S0,e1-S1,e2-S2]);qrot(v3,0,G,p.r*4,...p.b);gira(p.r,[...v3],[q0-e0,q1-e1,q2-e2]);X[p.r*3]=e0;X[p.r*3+1]=e1;X[p.r*3+2]=e2;X[p.f*3]=q0;X[p.f*3+1]=q1;X[p.f*3+2]=q2;
    // dónde ha quedado cada punto de la suela, para el cuadro siguiente
    p.ult=[0,1,2].map(i=>{const S=p.S[i];qrot(v3,0,G,p.f*4,S[0]-C[p.f*3],S[1]-C[p.f*3+1],S[2]-C[p.f*3+2]);return[s.x+q0+v3[0],s.ys+q1+v3[1],s.z+q2+v3[2]]})}
  if(aparta>0)manos(dt,aparta);
  return s};
 // ---- las manos no se meten en las piernas: se apartan girando el brazo desde el hombro, lo justo y sin tirón ----
 const NU={L:[.064,-.048,.084],R:[-.064,-.048,.084]},MA=['L','R'].map((k,l)=>({l:k,u:J['upperarm01.'+k],e:J['lowerarm01.'+k],w:J['wrist.'+k],n:NU[k],sg:l?-1:1,o:[0,0,0]})),m3=[0,0,0],c3=[0,0,0],q4=[0,0,0,1];
 const manos=(dt,W)=>{{const h=J.head;qrot(c3,0,G,h*4,0,.075,.03);for(let i=0;i<3;i++)c3[i]+=X[h*3+i]}const k=1-Math.exp(-dt*16),lx=Math.cos(s.g),lz=-Math.sin(s.g);for(const b of MA){let ex=0,ey=0,ez=0;const wx=X[b.w*3]+b.o[0],wy=X[b.w*3+1]+b.o[1],wz=X[b.w*3+2]+b.o[2];
   // tres puntos de la mano (muñeca, palma y dedos) contra el muslo y la espinilla de cada pierna
   for(const[f,ra]of[[0,.035],[.7,.035],[1.5,.025]]){qrot(m3,0,G,b.w*4,b.n[0]*f,b.n[1]*f,b.n[2]*f);let hx=wx+m3[0],hy=wy+m3[1],hz=wz+m3[2];for(const p of PI)for(const[a,c,r0,r1]of[[p.u,p.r,.135,.092],[p.r,p.f,.078,.055]]){const A=a*3,D=c*3,dx=X[D]-X[A],dy=X[D+1]-X[A+1],dz=X[D+2]-X[A+2],t=cl(((hx-X[A])*dx+(hy-X[A+1])*dy+(hz-X[A+2])*dz)/(dx*dx+dy*dy+dz*dz)),nx=hx-X[A]-dx*t,ny=hy-X[A+1]-dy*t,nz=hz-X[A+2]-dz*t,d=Math.hypot(nx,ny,nz)||1e-6,h=r0+(r1-r0)*t+ra-d;if(h>0){/* sale por donde está más cerca, y siempre algo hacia fuera */let ux=nx/d+lx*b.sg*.7,uz=nz/d+lz*b.sg*.7,uy=ny/d*.6;const l=Math.hypot(ux,uy,uz)||1,g=h/l*(1.15);ex+=ux*g;ey+=uy*g;ez+=uz*g;hx+=ux*g;hy+=uy*g;hz+=uz*g}}
    // …ni en la cabeza, salvo la que se está secando la frente, que ya va medida (gesto.js)
    if(!(s.toca?.l===b.l)){const nx=hx-c3[0],ny=hy-c3[1],nz=hz-c3[2],d=Math.hypot(nx,ny,nz)||1e-6,h=.128+ra-d;if(h>0){const g=h/d;ex+=nx*g;ey+=ny*g;ez+=nz*g}}}
   b.o[0]+=ex*k*W;b.o[1]+=ey*k*W;b.o[2]+=ez*k*W;if(!ex&&!ey&&!ez)for(let i=0;i<3;i++)b.o[i]*=1-(1-Math.exp(-dt*5));const l=Math.hypot(...b.o);if(l<.002)continue;if(l>.16)for(let i=0;i<3;i++)b.o[i]*=.16/l;
   const S0=X[b.u*3],S1=X[b.u*3+1],S2=X[b.u*3+2],a=[X[b.w*3]-S0,X[b.w*3+1]-S1,X[b.w*3+2]-S2],g_=qde(nor([...a]),nor([a[0]+b.o[0],a[1]+b.o[1],a[2]+b.o[2]]));for(const j of[b.e,b.w]){qrot(m3,0,g_,0,X[j*3]-S0,X[j*3+1]-S1,X[j*3+2]-S2);X[j*3]=S0+m3[0];X[j*3+1]=S1+m3[1];X[j*3+2]=S2+m3[2]}for(const j of[b.u,b.e,b.w]){qmul(q4,0,g_,0,G,j*4);for(let c=0;c<4;c++)G[j*4+c]=q4[c]}}};
 return s}
