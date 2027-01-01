// El cocodrilo te coge: sale del agua, te muerde la pierna, te arrastra a lo hondo, y tú te lo quitas a cuchilladas.
//   const Z=await agarre({M,b,s,cu,cam,lee,agua,sangre,so,dice,mirado});   b = bicho cocodrilo · s, cu, cam = soldado, su dibujo y su cámara · agua y sangre = salpica(M) · lee = lector de datos
//   cada cuadro: if(Z.paso(dt,m)) el soldado lo lleva él (no se llama a s.paso) · después, Z.dibuja(dt) · Z.clava() = la cuchillada
//   Z.est: ronda, acecha, sale, muerde | cogido: cae, tira, zarandea, aguanta, clava, recibe | libre: abre, recula, alza | hondo · Z.momento 0…1 = cuándo toca clavar
// Reglas (bestiario/AGARRES.md): siempre avisa; no se aporrea, se espera el momento; una en el morro y otra en el ojo; si tardas, el giro.
import * as T from 'three';import {J as H,PA,qmul,qinv,qnor,qrot,qde,slerp,alcanza} from './cuerpo.js';import {alt as suelo,cl,ss,lp} from './terreno.js';import {suelto,codo} from './monta.js';
const {sin,cos,min,max,abs,hypot,exp,sqrt,PI,atan2,random:az}=Math,ang=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI},V=()=>new T.Vector3(),NJ=21,N=v=>{const l=hypot(...v)||1;return v.map(a=>a/l)},R=(a,b)=>a.map((v,i)=>v-b[i]),X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** lo que se oye del agarre: las quijadas, el resuello de reptil y la hoja. Calculado, sin grabaciones */
export function ruidosCoco(sr){const R={},n=s=>new Float32Array(Math.round(sr*s)),no=B=>{let m=0;for(const v of B)m=max(m,abs(v));return B.map(v=>v*.9/(m||1))},pasa=()=>{let y=0;return(x,f)=>y+=(x-y)*(1-exp(-2*PI*f/sr))},r=()=>az()*2-1;
 {const m=[];for(let q=0;q<2;q++){const B=n(.5),a=pasa(),b=pasa();for(let i=0;i<B.length;i++){const t=i/sr,x=r();B[i]=Math.tanh((sin(2*PI*(118-q*14-90*t)*t)*exp(-t*17)*1.5+(a(x,1500)-b(x,300))*exp(-t*60)*3+sin(2*PI*(640+q*70)*t)*exp(-t*70)*.8)*1.6)}m.push(no(B))}R.quijadas={m,n:[2,4,.7,1,.05,9]}}
 {const m=[];for(let q=0;q<2;q++){const B=n(1.7),a=pasa(),b=pasa(),c=pasa();let p=0;for(let i=0;i<B.length;i++){const t=i/sr,v=ss(0,.12,t)*ss(1.7,.7,t),x=r();p+=(34+9*sin(t*5+q)-8*t)/sr;const g=Math.pow(max(0,sin(2*PI*p)),3);B[i]=Math.tanh((c(x*g+g*.7,260)*5+(a(x,2100-700*t)-b(x,700))*.55*(.4+.6*g))*v*1.5)}m.push(no(B))}R.gruñe={m,n:[0,4,.8,1,.07,8]}}
 {const m=[];for(let q=0;q<2;q++){const B=n(.42),a=pasa(),b=pasa();for(let i=0;i<B.length;i++){const t=i/sr,x=r();B[i]=Math.tanh(((a(x,900)-b(x,140))*exp(-t*20)*3.4+sin(2*PI*(92-60*t)*t)*exp(-t*24)*1.2+(a(x,900))*exp(-(((t-.17)/.05)**2))*1.6)*1.4)}m.push(no(B))}R.hoja={m,n:[1,3,.8,0,.05,9]}}return R}
export async function agarre({M,b,s,cu,cam,lee,agua=null,sangre=null,so=null,dice=()=>{},al=M.alt||suelo}){
 const c=s.c,mar=(x,z)=>-M.borde(x,z),I=JSON.parse(new TextDecoder().decode(await lee('ges.json'))),bin=await lee('ges.bin'),Q=new Int16Array(bin,0,I.n*NJ*4),A=new Int16Array(bin,I.n*NJ*8,I.n*7),dur=n=>b.D.ind.a[n].n/b.D.ind.a[n].fps;
 const k={x:0,z:0,g:0,v:0,y:0,clip:'flota',t:null,fu:.28,hun:0,gira:0,la:0,gi:0,fT:0};let est='ronda',te=0,lado='R',fi=.8,fv=.8,u=0,uq=0,cob=0,pr=0,her2=0,llag=0,atr=0,ciclo=0,cuch=0,vis=0,pin=0,rr=.9,tira=0,fT=0,mom=0,gol=null,mal=0,veces=0,cal=0,her=0,foc=0,temb=0,fallo=0,yaw0=0,hondo=0;
 // ---- hacia el mar ----
 const nm=(x,z)=>{const a=mar(x+.5,z)-mar(x-.5,z),d=mar(x,z+.5)-mar(x,z-.5),l=hypot(a,d)||1;return[a/l,d/l]},NIV=-.64;
 // ---- el cuerpo del soldado: caer y levantarse, de personas grabadas; la pierna, los brazos y el cuchillo, a su sitio ----
 let le=0,sus=0;const Le=new Float32Array(84),Lp=new Float32Array(84),Lb=new Float32Array(84),La=new Float32Array(84),op=[0,0,0],oa=[0,0,0];let mez=1,du=.2,tinta=0;
 const muestra=(nom,t)=>{const g=I.g[nom],q=min(g.n-1.001,max(0,t*30)),i=q|0,f=q-i,a=(g.ini+i)*84,d=(g.ini+i+1)*84;for(let j=0;j<84;j++){Lp[j]=Q[a+j]/32767;Lb[j]=Q[d+j]/32767}for(let j=0;j<84;j+=4)slerp(Lp,j,Lp,j,Lb,j,f);const p=(g.ini+i)*7,r=p+7;for(let j=0;j<3;j++)op[j]=lp(A[p+3+j],A[r+3+j],f)/16000};
 const guarda=(d=.2)=>{La.set(c.L);oa[0]=c.ox;oa[1]=c.oy;oa[2]=c.oz;mez=0;du=d};
 const q0=[0,0,0,1],t0=[0,0,0,1],gira=(j,de,a)=>{const g=qde(N(de),N(a));qmul(t0,0,g,0,c.G,j*4);qinv(q0,0,c.G,PA[j]*4);qmul(c.L,j*4,q0,0,t0,0);qnor(c.L,j*4)},jt=j=>[c.x+c.X[j*3],c.ys+c.X[j*3+1],c.z+c.X[j*3+2]];
 const br={L:{w:0,k:0},R:{w:0,k:0}};
 /** la palma en p (mundo); n = hacia fuera de lo que toca; dedos = hacia dónde van */
 const mano=(l,p,n,dedos,{w=1,cod=[.75,-.8,-.4],prisa=9}={})=>{const B=br[l];B.k=w;B.q=prisa;B.p=p;B.n=n;B.d=dedos;B.c=cod},suelta=l=>{br[l].k=0};
 const brazos=dt=>{const C=c.E.C,P=c.L,K=x=>1-exp(-dt*x);let ha=0;for(const l of['L','R']){const B=br[l];B.w+=(B.k-B.w)*K(B.k>B.w?9:6);if(B.w<.01||!B.p){B.m=B.cs=null;continue}ha=1;const Y=[0,sin(c.g/2),0,cos(c.g/2)],q=[0,0,0,1],r=[0,0,0];qmul(q,0,Y,0,P,0);qinv(q,0,q,0);const hx=jt(0),de=(v,d)=>{qrot(r,0,q,0,v[0]-(d?0:hx[0]),v[1]-(d?0:hx[1]),v[2]-(d?0:hx[2]));return[...r]};
   const p=de(B.p),n=de(B.n,1);let d=de(B.d,1);const e=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];d=N(d.map((v,i)=>v-n[i]*e));const m=p.map((v,i)=>v-d[i]*.088+n[i]*.028),pal=n.map(v=>-v),f=B.m?K(B.q*1.6):1;B.m=B.m?B.m.map((v,i)=>v+(m[i]-v)*f):m;B.fd=B.m&&B.fd?B.fd.map((v,i)=>v+(d[i]-v)*f):d;B.pa=B.pa?B.pa.map((v,i)=>v+(pal[i]-v)*f):pal;B.cs=B.cs?B.cs.map((v,i)=>v+(B.c[i]-v)*K(9)):[...B.c];const sg=l==='L'?1:-1,ej=t=>[t[0]*sg,t[1],t[2]],o=alcanza(C,P,l,{m:[B.m[0]*sg,B.m[1]+C[1],B.m[2]+C[2]],codo:B.cs,fd:ej(N(B.fd)),pal:ej(N(B.pa))}),w=B.w*B.w*(3-2*B.w);['upperarm01.','lowerarm01.','wrist.'].forEach((x,i)=>{const j=H[x+l]*4;slerp(P,j,P,j,o[i],0,w)})}
  if(ha)suelto(c,c.ys)};
 // En el primer tirón la costura interior se comprime contra la axila.
 // Dar holgura a las mangas de esta túnica, en reposo, una vez por agarre.
 // No se tocan los pesos, la piel ni la ropa de otros personajes.
 let manga=null;
 const mangas=abre=>{
  if(!abre){
   if(manga){
    manga.p.array.set(manga.base);manga.p.needsUpdate=true;manga=null;
   }
   return;
  }
  if(manga||!cu.ropa||cu.lleva?.coraza)return;
  const p=cu.ropa.geometry.attributes.position,C=c.E.C;
  manga={p,base:p.array.slice(),cambios:[],peso:0};
  const punto=n=>new T.Vector3().fromArray(C,3*H[n]);
  const v=new T.Vector3(),r=new T.Vector3();
  for(const l of ['L','R']){
   const h=punto('upperarm01.'+l),e=punto('lowerarm01.'+l).sub(h).normalize();
   for(let i=0;i<p.count;i++){
    v.fromArray(manga.base,i*3);
    r.copy(v).sub(h);
    const t=r.dot(e);
    if(t<=-.01||t>=.21)continue;
    r.addScaledVector(e,-t);
    const radio=r.length();
    if(radio>=.16)continue;
    const interior=ss(.025,-.013,Math.sign(h.x)*r.x);
    // Mantener el alivio sólo donde roza el pliegue interior.
    // La boca de la manga vuelve a ajustarse al brazo.
    const pliegue=ss(.005,.061,t)*ss(.136,.082,t)*interior*ss(.15,.114,radio);
    const perfil=(.26+.74*interior)*ss(-.01,.07,t)*ss(.21,.15,t)*ss(.16,.11,radio);
    const ancho=.043*perfil;
    const ajuste=(.032*pliegue-.023*perfil)/max(.001,radio);
    if(ajuste)manga.cambios.push([i*3,r.x*ajuste,r.y*ajuste,r.z*ajuste]);
    v.addScaledVector(r,ancho/max(.001,radio)).toArray(p.array,i*3);
   }
  }
  p.needsUpdate=true;
 };
 // Tras la mordida se sigue la toma de caída. Resolvemos los apoyos sobre
 // el esqueleto ya inclinado por la pendiente y desplazado por la mandíbula.
 const apoyos=dt=>{
  const cae=est==='cae',t=cae?te:te+1.15,sube=ss(.28,.83,t),peso=ss(0,.365,t);
  const eje=N(R(jt(H.neck01),jt(0))),izq=N(R(jt(H['upperarm01.L']),jt(H['upperarm01.R']))),pecho=N(X_(izq,eje));
  const Y=[0,sin(c.g/2),0,cos(c.g/2)],inversa=[0,0,0,1],C=c.E.C;
  qmul(inversa,0,Y,0,c.L,0);qinv(inversa,0,inversa,0);
  for(const l of ['L','R']){
   const sg=l==='L'?1:-1,h=jt(H['upperarm01.'+l]),fuera=izq.map(v=>v*sg);
   const local=v=>{const a=[];qrot(a,0,inversa,0,...v);a[0]*=sg;return a};
   const mezcla=(a,b,d)=>fuera.map((v,i)=>v*a+eje[i]*b+pecho[i]*d);
   // Las dos palmas frenan la caída. Luego se alternan al buscar agarre.
   // Una palma carga durante la pausa entre tirones de la mandíbula (0,72 s).
   // Guarda la posición en el mundo y también el rumbo de los dedos.
   const reloj=(cae?te-1.15:te),q=(reloj+(sg>0?1.44:.72)+.29-.125*ss(.60,.95,reloj))%1.44;
   const intento=ss(.74,1.03,t),tiron=ss(.88,1.36,t);
   const alza=tiron*ss(.36,.60,q)*ss(1.32,.80,q);
   const paso=tiron*sin((q-.40)*2*PI/1.44);
   const cerca=ss(1.82,2.18,t)*(ss(.71,.27,q)+ss(1,1.42,q));
   const d=mezcla(.21+.17*ss(.55,.86,t)-.056*cerca,-.44+.48*sube+.13*paso,.065);
   const m=h.map((v,i)=>v+d[i]);
   m[1]=max(al(m[0],m[2])+.052-.015*intento+.135*alza,h[1]-.49);
   const rumbo=N(mezcla(.75,.7*sube,-.15));
   let pesoMano=0;
   if(q>.46||!intento)br[l].ancla=null;
   else{
    const B=br[l].ancla??={p:m.slice(),fd:rumbo.slice()};
    const r=hypot(...R(B.p,h));
    pesoMano=ss(.45,.295,q)*ss(.61,.575,r);
    for(let i=0;i<3;i++){
     m[i]=lp(m[i],B.p[i],pesoMano);
     rumbo[i]=lp(rumbo[i],B.fd[i],pesoMano);
    }
   }
   // El codo cede con el peso. Acotar la velocidad al flexionarlo impide
   // que se desbloquee de golpe cuando la palma entra en alcance.
   const u=H['upperarm01.'+l],v=H['lowerarm01.'+l],w=H['wrist.'+l];
   const a=hypot(...R(jt(v),h)),b=hypot(...R(jt(w),jt(v))),D=hypot(...R(m,h));
   const angulo=Math.acos(cl((D*D-a*a-b*b)/(2*a*b),-1,1));
   const f=br[l].flex??2.12;
   const limite=dt*(5.4+.95*pesoMano);
   const flex=br[l].flex=cl(max(.35,angulo),max(0,f-limite),min(PI,f+limite));
   const dist=sqrt(a*a+b*b+2*a*b*cos(flex));
   const objetivo=m.map((x,i)=>h[i]+(x-h[i])*dist/max(.001,D));
   // Si cede el anclaje, nunca prolongar el antebrazo bajo el plano de arena.
   if(intento>0)objetivo[1]=max(objetivo[1],al(objetivo[0],objetivo[2])+.034);
   const destino=local(R(objetivo,jt(0)));destino[1]+=C[1];
   const cod=local(mezcla(.8,-1,.23+.46*intento));
   const fd=local(rumbo);
   const o=alcanza(C,c.L,l,{m:destino,codo:cod,fd,pal:local([0,-1,0])});
   for(const [i,n] of ['upperarm01.','lowerarm01.','wrist.'].entries()){
    const j=H[n+l]*4;slerp(c.L,j,La,j,o[i],0,peso);
    if(i===1&&t<.55){
     // La torsión de la palma no debe frenar la extensión del codo.
     const segmento=(i,k)=>N([0,1,2].map(n=>C[3*k+n]-C[3*i+n]));
     const eje=segmento(u,v),ante=segmento(v,w),dir=[];
     qrot(dir,0,c.L,j,...ante);
     const coseno=cl(dir.reduce((s,x,k)=>s+x*eje[k],0),-1,1);
     const plano=N(dir.map((x,k)=>x-eje[k]*coseno));
     const meta=eje.map((x,k)=>x*cos(flex)+plano[k]*sin(flex));
     qmul(c.L,j,qde(dir,meta),0,c.L,j);
     qnor(c.L,j);
    }
   }
   dedo(l,.15+.56*pesoMano+.12*(tiron-alza),.2+.45*alza);
  }
  suelto(c,c.ys);
  const libre=lado==='L'?'R':'L',a=H['upperleg01.'+libre],p=H['foot.'+libre],pie=jt(p);
  const falta=al(pie[0],pie[2])+.058-pie[1];
  if(falta>0){const v=R(pie,jt(a));gira(a,v,[v[0],v[1]+falta,v[2]]);suelto(c,c.ys)}
 };
 const dob=(n,x,y,z)=>{const l=hypot(x,y,z);if(l<1e-4)return;const f=sin(l/2)/l,j=H[n]*4;qmul(c.L,j,[x*f,y*f,z*f,cos(l/2)],0,c.L,j)};
 const boca=V(),b1=V(),b2=V(),ojo=V(),mor=V(),muerdeEn=()=>{b.donde('cabeza',[-.034,.605,1.86],b1);b.donde('quijada',[-.034,.565,1.86],b2);return boca.copy(b1).lerp(b2,.5)};
 /** hacia qué lado cae él: siempre el de la cámara, para que no lo tape la bestia */
 const deLado=()=>-sin(cam.yaw-k.g)>0?1:-1;
 /** por dónde cruza la espinilla la boca (m) y hacia dónde va el pie (d): el mismo rumbo que lleva el cuerpo */
 const cruza=()=>{const z=1.80;b.donde('cabeza',[-.034,.598,z],b1);b.donde('quijada',[-.034,.570,z],b2);const m=[(b1.x+b2.x)/2,(b1.y+b2.y)/2,(b1.z+b2.z)/2],e=PI+fv+(fi>0?.24:-.24);b.donde('cabeza',[-.034+sin(e)*.3,.598,z+cos(e)*.3],b2);return{m,d:N([b2.x-b1.x,b2.y-b1.y,b2.z-b1.z])}};
 /** hasta dónde entra el tobillo, y hacia dónde queda la garganta */
 const dentro=h=>{b.donde('cabeza',[-.034,.600,1.86-h],b1);b.donde('quijada',[-.034,.566,1.86-h],b2);const p=[(b1.x+b2.x)/2,(b1.y+b2.y)/2,(b1.z+b2.z)/2];b.donde('cabeza',[-.034,.600,1.40],b1);b.donde('quijada',[-.034,.566,1.40],b2);return{p,d:N([(b1.x+b2.x)/2-p[0],(b1.y+b2.y)/2-p[1],(b1.z+b2.z)/2-p[2]])}};
 /** viste al soldado con la toma nom en el segundo t; pin = cuánto manda la boca en su pierna; R0 = lo tirante que va */
 let nomA='';const sv={enc:0,abre:0,echa:0,gi:0,cab:0,lad:0,p0:0,p1:0};
 const cuerpo=(dt,nom,t,{R0=.9,echa=0,gi=0,cab=0,lad=0,pata=null,enc=0,abre=0}={})=>{if(nom!==nomA){if(nomA&&mez>.99)guarda(.3);nomA=nom}{const q={enc,abre,echa,gi,cab,lad,p0:pata?pata[0]:0,p1:pata?pata[1]:0};for(const n in sv)sv[n]+=(q[n]-sv[n])*(1-exp(-dt*(n==='echa'?12:9)));({echa,gi,cab,lad}=sv)}muestra(nom,t);mez=min(1,mez+dt/du);const f=ss(0,1,mez);for(let j=0;j<84;j+=4)slerp(c.L,j,La,j,Lp,j,f);c.ox=0;c.oz=0;c.oy=lp(oa[1],op[1],f);if(nom==='cae'){
   // El mínimo de la captura está en el suelo. La pelvis tiene grosor.
   // Amortigua el primer rebote sin aplanar el resto de la toma.
   const h=c.oy;
   c.oy=h+.068*ss(.30,.06,h)-.04*ss(.64,.91,te)*(est==='cae'?1:0);
   if(est==='tira') c.oy=h-.04+.012*sin(2*PI*te/.72);
   c.oy-=.042*(est==='tira'?1:ss(.66,1.05,te));
  }else c.oy-=.085*ss(.55,.3,c.oy);
  dob('spine05',echa*.5,gi*.3,lad*.5);dob('spine03',echa*.5,gi*.4,lad*.5);dob('neck01',cab*.5,gi*.1,0);dob('head',cab*.5,gi*.2,0);
  {const pata=[sv.p0,sv.p1],n=lado==='L'?'R':'L';dob('upperleg01.'+n,-pata[0],0,(lado==='L'?-1:1)*sv.abre);dob('lowerleg01.'+n,pata[1],0,0);if(sv.enc>.01){/* la mordida, ya libre: la encoge */dob('upperleg01.'+lado,-.55*sv.enc,0,0);dob('lowerleg01.'+lado,1.0*sv.enc,0,0)}}
  /* echado, el cuerpo sigue la cuesta; donde cubre, flota */const S=sin(c.g),C=cos(c.g),tu=ss(.75,.35,c.oy),pe=(al(c.x+S*.5,c.z+C*.5)-al(c.x-S*.5,c.z-C*.5))*tu,an=-Math.atan(pe);qmul(c.L,0,[sin(an/2),0,0,cos(an/2)],0,c.L,0);const y=max(al(c.x,c.z),lp(-9,-.40,tu));c.ys=c.y=y;suelto(c,y);if(est==='alza'||su>.0005||su<-.0005){let mi=9;if(est==='alza')for(const l of['L','R']){const F=jt(H['foot.'+l]);/* el tobillo, plantado, va a 8 cm; en cuclillas, con el talón alto, a 10 */mi=min(mi,F[1]-al(F[0],F[2])-lp(.105,.078,ss(1.9,2.6,te)))}su+=((est==='alza'?cl(mi,-.2,.25)*ss(.7,1.25,te):0)-su)*(1-exp(-dt*14));c.ys=c.y=y-su;suelto(c,y-su)}
  if(pin>.001){/* la espinilla queda ATRAVESADA entre los dientes: la rodilla a un lado del morro y el pie al otro. Va clavada a la cabeza; lo demás del cuerpo la sigue */
   const a=H['upperleg01.'+lado],d=H['lowerleg01.'+lado],p=H['foot.'+lado],A0=jt(a),B0=jt(d),F0=jt(p),l1=hypot(...R(B0,A0)),l2=hypot(...R(F0,B0)),{m:M_,d:D_}=cruza(),K1=M_.map((v,i)=>v-D_[i]*l2*.47),E1=M_.map((v,i)=>v+D_[i]*l2*.53),al_=est==='abre'&&te>.13?0:1;
   rr+=(R0-rr)*(1-exp(-dt*5));const ca=sqrt(max(.02,l1*l1-(K1[1]-A0[1])**2))*rr,wx=K1[0]-S*ca-A0[0],wz=K1[2]-C*ca-A0[2],w=pin*(1-exp(-dt*(est==='zarandea'||est==='gira'?28:pin>.9?28:16)))*al_;c.x+=wx*w;c.z+=wz*w;
   if(al_){/* el muslo no estira más de lo que da */const hx=A0[0]+wx*w,hz=A0[2]+wz*w,dx=K1[0]-hx,dz=K1[2]-hz,D=hypot(dx,dz),hr=ca/rr,X=(D>hr*1.0?D-hr:min(0,D-hr*.86))*ss(.45,1,pin);if(X&&D>1e-4){c.x+=dx/D*X;c.z+=dz/D*X}}
   const A=jt(a),B=jt(d),F=jt(p),me=[0,1,2].map(i=>lp(F[i],E1[i],pin)),ro=[0,1,2].map(i=>lp(B[i],K1[i],pin)),kd=N(R(ro,A)),K=A.map((v,i)=>v+kd[i]*l1);
   gira(a,R(B,A),R(K,A));suelto(c,y);gira(d,R(jt(p),jt(d)),R(me,jt(d)));suelto(c,y);{/* el pie asoma por el otro lado, estirado de dolor */const v=[0,0,0];qrot(v,0,c.G,p*4,0,-.075,.165);const w=N([0,1,2].map(i=>N(v)[i]+D_[i]*.75*pin));gira(p,v,w);suelto(c,y)}}
  mangas(nom==='cae');
  if(manga){
   const w=est==='cae'?ss(.60,.80,te):1;
   if(w!==manga.peso){
    const a=manga.p.array;
    for(const [i,x,y,z] of manga.cambios){
     const delta=w-manga.peso;
     a[i]+=delta*x;a[i+1]+=delta*y;a[i+2]+=delta*z;
    }
    manga.peso=w;manga.p.needsUpdate=true;
   }
  }
  if(nom==='cae')apoyos(dt);else brazos(dt);s.x=c.x;s.z=c.z;s.g=c.g;s.y=c.ys;s.v=0;c.vx=c.vz=0;c.sx=c.x;c.sz=c.z;c.sg=c.g;c.sinEscudo=true;if(c.vie)c.vie=[c.vie[0]*.3,c.vie[1]*.3];{/* el reloj de los dedos lo lleva el andar; aquí, nosotros */const m=c.mano;if(m?.t!==undefined){m.t+=dt;m.ocupa=1;m.gesto=null;m.anda=m.corre=m.esp=0;for(const l of['L','R'])Object.assign(m[l],{puno:0,abre:0,agarra:0,apoya:0,fija:1})}}s.tela?.paso(dt,c);cu.viste(c,s.tela)};
 const dedo=(l,a,o)=>{const m=cu.mano=cu.mano||{};(m[l]??={}).agarra=a;m[l].abierta=o};
 // ---- el cuchillo: hoja de hierro y mango de hueso, cogido hacia abajo ----
 const cuc=new T.Group();{const h=new T.Shape();h.moveTo(-.013,0);h.lineTo(.013,0);h.quadraticCurveTo(.017,.12,0,.215);h.quadraticCurveTo(-.010,.12,-.013,0);const gh=new T.ExtrudeGeometry(h,{depth:.0025,bevelEnabled:true,bevelThickness:.002,bevelSize:.003,bevelSegments:1,curveSegments:6});gh.translate(0,.055,-.00125);const me=(g,c_,r,m)=>{const o=new T.Mesh(g,M.prep(new T.MeshStandardMaterial({color:c_,roughness:r,metalness:m}),'cuchillo'+c_));o.castShadow=true;cuc.add(o)};me(gh,'#a9adb0',.34,.9);cuc.children[0].material=cuc.children[0].material.clone();const gm=new T.CapsuleGeometry(.013,.085,4,10);gm.scale(1.05,1,.8);me(gm,'#cdbb95',.6,0);const gv=new T.CylinderGeometry(.018,.018,.010,10);gv.translate(0,.052,0);me(gv,'#7a5a32',.45,.7)}cuc.visible=false;M.e.add(cuc);
 const FDr=N([-.552,-.415,.723]),PLr=(()=>{const p=[.688,-.717,.114],d=p[0]*FDr[0]+p[1]*FDr[1]+p[2]*FDr[2];return N(p.map((v,i)=>v-FDr[i]*d))})(),GR=[-.51487,.99376,.27241],EJ=N([-.5031,-.58348,-.63753]),FI=(()=>{const d=PLr[0]*EJ[0]+PLr[1]*EJ[1]+PLr[2]*EJ[2];return N(PLr.map((v,i)=>v-EJ[i]*d))})(),qR=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...FI),new T.Vector3(...EJ),new T.Vector3(...X_(FI,EJ)))),qG=new T.Quaternion(),r3=[0,0,0];
 const cuchillo=()=>{cuc.visible=vis>0;if(!vis)return;{const m=cuc.children[0].material;m.color.setRGB(lp(.40,.20,tinta),lp(.42,.012,tinta),lp(.44,.010,tinta));m.metalness=.9-.7*tinta;m.roughness=.34-.14*tinta}const w=H['wrist.R'],C=c.E.C,p=GR;qrot(r3,0,c.G,w*4,p[0]-C[w*3],p[1]-C[w*3+1],p[2]-C[w*3+2]);const W=jt(w);cuc.position.set(W[0]+r3[0],W[1]+r3[1],W[2]+r3[2]);qG.set(c.G[w*4],c.G[w*4+1],c.G[w*4+2],c.G[w*4+3]);cuc.quaternion.copy(qG).multiply(qR)};
 // ---- la sangre en el agua y la herida del ojo ----
 const man=(()=>{const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.45,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.globalAlpha=.5;g.fillRect(0,0,128,128);/* hilos que se van con el agua */let sm=7;const rn=()=>(sm=(sm*16807)%2147483647)/2147483647;for(let k=0;k<26;k++){const a=rn()*6.283,d=rn()*36,x=64+cos(a)*d,y=64+sin(a)*d,q=6+rn()*15,h=g.createRadialGradient(x,y,1,x,y,q);h.addColorStop(0,'rgba(255,255,255,.55)');h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.save();g.translate(x,y);g.rotate(a);g.scale(1.7,.55);g.translate(-x,-y);g.globalAlpha=.7;g.fillRect(0,0,128,128);g.restore()}const tx=new T.CanvasTexture(t),L=[];return{L,echa(x,z,tam,op=.5){let o=L.length<9?null:L.shift();if(!o){o=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#8f0f08',map:tx,transparent:true,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4}));o.renderOrder=12;M.e.add(o)}L.push(o);o.position.set(x,max(al(x,z)+.015,.05),z);o.rotation.y=az()*6;o.userData={t:0,tam,op}},pon(dt){for(const o of L){const e=o.userData;e.t+=dt;const f=1-exp(-e.t*.7);o.scale.setScalar(e.tam*(.35+.85*f));o.material.opacity=e.op*min(1,e.t*4)*max(0,1-e.t/26)}}}})();
 // ---- heridas que se quedan: van pintadas en la piel, en su sitio de reposo, y chorrean hacia abajo ----
 const HE={a:{value:new T.Vector4()},c:{value:null},p:{value:0},l:{value:1},t:{value:new T.Vector4()}},OJ_=[new T.Vector3(),new T.Vector3()];
 const RU_='float hR(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float hN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hR(i),hR(i+vec2(1,0)),f.x),mix(hR(i+vec2(0,1)),hR(i+vec2(1,1)),f.x),f.y);}';
 const pinta=(m,clave,cab,cue)=>{const f0=m.onBeforeCompile,k0=m.customProgramCacheKey?.()||'';m.onBeforeCompile=(s,r)=>{f0.call(m,s,r);Object.assign(s.uniforms,{hA:HE.a,hC:HE.c,hP:HE.p,hL:HE.l,hT:HE.t});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHe=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHe;'+RU_+cab).replace('#include <lights_physical_fragment>',cue+'\n#include <lights_physical_fragment>')};m.customProgramCacheKey=()=>k0+clave;m.needsUpdate=true};
 // en él: un corte largo y abierto en el morro y otro sobre el ojo
 if(b.malla)pinta(b.malla.material,'-heridas','uniform vec4 hA;uniform vec3 hC[2];vec4 hC1(vec3 c,float a,float ch,float la){if(a<.01)return vec4(0.);vec3 q=vHe-c;float n=hN(vHe.zy*90.),m=hN(vHe.zy*vec2(60.,14.)+7.);float an=.011*a*sqrt(max(0.,1.-q.z*q.z/(la*la)))*(.7+.6*n),d=length(vec2(q.x,q.y)*vec2(.55,1.)-vec2(0.,q.z*.35)),co=smoothstep(an+.004,an-.001,d)*step(abs(q.z),la),ho=smoothstep(an*.65,an*.15,d)*step(abs(q.z),la);float ca=step(-.005,-q.y)*smoothstep(.0,.02,m-.42-abs(q.z)*5.)*smoothstep(ch*.19*(.4+m),ch*.19*(.4+m)-.03,-q.y)*step(.01,a);float bo=smoothstep(an+.028,an,d)*step(abs(q.z),la*1.15)*.7*a;return vec4(max(co,ho),ho,ca,bo);}',
  '{vec4 h=max(hC1(hC[0],hA.x,hA.y,.062),hC1(hC[1],hA.z,hA.w,.055));float sa=clamp(max(h.z*.92,h.w),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.008,.006),sa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.030,.022),h.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.002,.002),h.y);roughnessFactor=mix(roughnessFactor,.16,max(sa,h.x));}');
 // en tu pantorrilla: la fila de dientes, por delante y por detrás
 const mP_=cu.cuerpo?.material;if(mP_)pinta(mP_,'-mordisco','uniform float hP,hL;uniform vec4 hT;','if(hP>.001&&vHe.x*hL>0.){vec3 q=vHe-hT.xyz;float an=atan(q.x,q.z)*4.2,fi=q.y+.012*sin(an*1.3)-.018*cos(an*.24),ce=fract(an)-.5;float d1=length(vec2(ce*.020,fi-.022)),d2=length(vec2(fract(an+.5)*.020-.010,fi+.022));float pu=smoothstep(.0075,.0035,min(d1,d2)),mo=smoothstep(.062,.02,abs(fi))*.45;float ru=hN(vec2(an*2.2,vHe.y*16.)),ch=step(fi,.02)*smoothstep(.50,.62,ru+fi*1.1)*smoothstep(-.34,-.05,fi);float sa=clamp(max(ch*.95,mo*(.5+ru)),0.,1.)*hP;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.012,.008),sa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.003,.002),pu*hP);roughnessFactor=mix(roughnessFactor,.18,max(sa,pu*hP));}');
 HE.c.value=OJ_;
 const OJ={L:[.083,.775,1.60],R:[-.151,.775,1.60]};let ojoL='L';
 // la cabeza, a la altura de la espinilla: la toma original salta al pecho. Y los cambios de sitio del cuerpo no se notan: la postura vieja se apaga encima
 const HI=n=>b.D.ind.huesos.indexOf(n)*12,CB=[['cuello1',.45,['cuello1','cuello2','cabeza','quijada']],['cuello2',.25,['cuello2','cabeza','quijada']],['cabeza',.30,['cabeza','quijada']]].map(([h,f,l])=>[HI(h),b.D.ind.junta[HI(h)/12],f,l.map(HI)]),hC=HI('cabeza');/** tuerce unos huesos alrededor de uno, por un eje de la cabeza (0 = lo ancho, 2 = lo largo) */const tuerce=(Mz,h,e,a,L)=>{const j=HI(h),J_=b.D.ind.junta[j/12],pv=[0,4,8].map(r=>Mz[j+r]*J_[0]+Mz[j+r+1]*J_[1]+Mz[j+r+2]*J_[2]+Mz[j+r+3]),[ux,uy,uz]=N([Mz[hC+e],Mz[hC+4+e],Mz[hC+8+e]]),S=sin(a),C=cos(a),V_=1-C,Q=[[C+ux*ux*V_,ux*uy*V_-uz*S,ux*uz*V_+uy*S],[uy*ux*V_+uz*S,C+uy*uy*V_,uy*uz*V_-ux*S],[uz*ux*V_-uy*S,uz*uy*V_+ux*S,C+uz*uz*V_]];for(const n of L){const k=HI(n);for(let q=0;q<4;q++){const e_=q===3?1:0,x=Mz[k+q]-e_*pv[0],y=Mz[k+4+q]-e_*pv[1],z=Mz[k+8+q]-e_*pv[2];for(let r=0;r<3;r++)Mz[k+r*4+q]=Q[r][0]*x+Q[r][1]*y+Q[r][2]*z+e_*pv[r]}}};let rol=0,hue=0,su=0;
 let bajo=0,vieja=null,vk=0,vd=.14;
 const suaviza=(z,d)=>{vieja=b.Mz.slice();for(let i=11;i<vieja.length;i+=12)vieja[i]+=z;vk=1;vd=d};
 b.retoca=Mz=>{if(bajo>.003){const y=Mz[hC+4]*-.034+Mz[hC+5]*.585+Mz[hC+6]*1.86+Mz[hC+7],a0=cl((y-.40)/.80,-.1,.95)*bajo;for(const[j,J_,f,L]of CB){const py=Mz[j+4]*J_[0]+Mz[j+5]*J_[1]+Mz[j+6]*J_[2]+Mz[j+7],pz=Mz[j+8]*J_[0]+Mz[j+9]*J_[1]+Mz[j+10]*J_[2]+Mz[j+11],S=sin(a0*f),C=cos(a0*f);for(const k of L)for(let q=0;q<4;q++){const e=q===3?1:0,Y=Mz[k+4+q]-e*py,Z=Mz[k+8+q]-e*pz;Mz[k+4+q]=Y*C-Z*S+e*py;Mz[k+8+q]=Y*S+Z*C+e*pz}}}
    if(abs(rol)>.003){tuerce(Mz,'cuello2',2,rol*.4,['cuello2','cabeza','quijada']);tuerce(Mz,'cabeza',2,rol*.6,['cabeza','quijada'])}if(hue>.003)tuerce(Mz,'quijada',0,hue,['quijada']);
  if(vk>0&&vieja){const w=vk*vk*(3-2*vk);for(let i=0;i<vieja.length;i++)Mz[i]+=(vieja[i]-Mz[i])*w}};
 const pasa=(e)=>{est=e;te=0},K_=(n,t=null,fu=.2)=>{k.clip=n;k.t=t;k.fu=fu},corta=()=>{b.pistas.length=0;b.clip=null};
 const suena=(n,o={})=>so?.pon?.(n,{x:k.x,y:0,z:k.z,...o});
 const pon=(x,z)=>{mangas(false);const[a,d]=nm(x,z),m=mar(x,z);k.x=x+a*(6.6-m);k.z=z+d*(6.6-m);k.g=atan2(-a,-d);k.v=0;k.hun=0;pasa('ronda');cal=0;pin=pr=u=0;corta();K_('flota');her=0;llag=her2=0;HE.p.value=0;veces=0;vis=0;le=0;tinta=0};
 /** el corte, en el mundo */const herO=q=>b1.copy(q>1?ojo:b.donde('cabeza',[OJ_[0].x,OJ_[0].y+.01,OJ_[0].z],b1));
 const coge=()=>{nomA='cae';/* cerró: la pierna de fuera, y él cae de espaldas con el cuerpo cruzado */const[ax,az_]=[s.x-k.x,s.z-k.z],a=ax*cos(k.g)-az_*sin(k.g);lado=deLado()>0?'R':'L';fi=fv=(lado==='R'?1:-1)*1.02;guarda(.44);br.L.flex=br.R.flex=null;br.L.ancla=br.R.ancla=null;c.ges=null;pasa('cae');veces++;ciclo=0;mal=0;gol=null;pr=.01;pin=.001;atr=0;hondo=0;corta();K_('prende',null,.07);temb=1;yaw0=cam.yaw;muerdeEn();agua?.rompe(boca.x,boca.z,{y:max(0,al(boca.x,boca.z)),fuerza:.9,ancho:.3,largo:.4,giro:k.g,n:420,bruma:.2});man.echa(boca.x,boca.z,.9,.45);suena('quijadas');suena('golpemar',{vol:.9});suena('dolor',{vol:1.1})};
 const api={k,get est(){return est},get momento(){return mom},get cogido(){return/^(cae|tira|zarandea|aguanta|clava|recibe|gira)$/.test(est)},get golpes(){return mal},get ciclo(){return ciclo},get suelto_(){return/^(abre|recula|alza)$/.test(est)},pon,cuc,man,
  /** la cuchillada: solo entra en su momento. Antes de tiempo, resbala en las escamas */
  clava(){if(est!=='aguanta'||gol)return false;gol={bien:te>.42,t:0};pasa('clava');return true},
  paso(dt,m={}){te+=dt;vk=max(0,vk-dt/vd);bajo=est==='muerde'?ss(.18,.40,te):bajo*exp(-dt*(est==='cae'?2.6:7));/* tumba la cabeza de lado para cerrar sobre una pierna que está de pie */{const q=est==='muerde'?deLado():1;rol=est==='muerde'?q*1.0*ss(.30,.54,te)*(1-ss(.9,1.5,te)):rol*exp(-dt*5.5);hue=(est==='zarandea'?-.03:.012)*pin*(est==='abre'?1-ss(0,.3,te):1);fv+=(fi*(est==='tira'?.78:1)-fv)*(1-exp(-dt*5))}temb*=exp(-dt*3.2);const mv=m.mueve&&hypot(m.ox||0,m.oz||0)>.05,ms=mar(s.x,s.z);let cog=false;
   // ================= él =================
   if(est==='ronda'){cal+=dt;const[a,d]=nm(s.x,s.z),me=ms<-9?7:6.3,tx=s.x+a*(me-ms),tz=s.z+d*(me-ms),dx=tx-k.x,dz=tz-k.z,D=hypot(dx,dz),va=D>.7?min(1.35,D*.7):0;k.v+=(va-k.v)*(1-exp(-dt*1.6));const ru=va>.3?atan2(dx,dz):atan2(s.x-k.x,s.z-k.z);k.g=ang(k.g+cl(ang(ru-k.g)*1.6,-.9,.9)*dt);K_(k.v>.35?'nada':'flota',null,.7);k.hun+=(.065-k.hun)*dt*1.5;k.ba=.14;if(ms>-1.9&&cal>(her?14:3.2)&&D<1.6)pasa('acecha')}
   else if(est==='acecha'){/* el aviso: se hunde sin ruido, y el agua tiembla donde estaba */const dx=s.x-k.x,dz=s.z-k.z,D=hypot(dx,dz);k.g=ang(k.g+cl(ang(atan2(dx,dz)-k.g)*3,-1.6,1.6)*dt);k.ba=.15;k.v+=((D>3.9&&mar(k.x,k.z)>1.9?1.7:0)-k.v)*(1-exp(-dt*2));K_('nada',null,.5);k.hun+=(.42*ss(0,.8,te)-k.hun)*(1-exp(-dt*4));if((fT-=dt)<0){fT=.16;const q=.4+az()*.9;agua?.rompe(k.x+sin(k.g)*q+(az()-.5)*.5,k.z+cos(k.g)*q+(az()-.5)*.5,{y:.03,fuerza:.13,ancho:.05,largo:.05,n:9,bruma:0})}if(ms<-4.2)pasa('ronda'),cal=1;else if(te>1.7){pasa('sale');agua?.rompe(k.x+sin(k.g)*1.3,k.z+cos(k.g)*1.3,{y:0,fuerza:1.15,ancho:.45,largo:.9,giro:k.g,n:900});suena('golpemar',{vol:1.2,tono:1.1})}}
   else if(est==='sale'){const dx=s.x-k.x,dz=s.z-k.z,D=hypot(dx,dz);k.g=ang(k.g+cl(ang(atan2(dx,dz)-k.g)*5,-2.2,2.2)*dt);k.v+=((D<4.4?5.7:3.7)-k.v)*(1-exp(-dt*8));k.hun*=exp(-dt*9);k.ba=.045;K_('corre',null,.12);/* la panza abre el agua */if((k.oT=(k.oT||0)-dt)<0&&al(k.x,k.z)<.03){k.oT=.06;agua?.rompe(k.x+sin(k.g)*.75,k.z+cos(k.g)*.75,{y:.0,fuerza:.62,ancho:.42,largo:.35,giro:k.g,n:90,bruma:.14})}if((fT-=dt)<0&&al(k.x,k.z)<.05){fT=.09;for(const p of['mano_L','mano_R']){b.donde(p,null,b1);agua?.rompe(b1.x,b1.z,{y:.02,fuerza:.5,ancho:.12,largo:.2,giro:k.g,n:60})}}if(D<3.3){k.cie=0;pasa('muerde');K_('muerde',null,.1);k.ba=0}else if(te>1.6||ms<-6.5)pasa('hondo')}
   else if(est==='muerde'){/* se recoge una nada y dispara; hasta que cierra puedes quitarte */const TG=.565/1.15,dx=s.x-k.x,dz=s.z-k.z,D=hypot(dx,dz);if(te<TG){k.g=ang(k.g+cl(ang(atan2(dx,dz)-k.g)*6,-1.8,1.8)*dt);const f=cl((D-1.93)/max(.06,TG-te),0,5.6*exp(-te*1.2));k.x+=sin(k.g)*f*dt;k.z+=cos(k.g)*f*dt;k.v=f;k.t=te*1.15}else{k.t=te*1.15;if(!k.cie){k.cie=1;suena('quijadas')}muerdeEn();const er=hypot(boca.x-s.x,boca.z-s.z);if(er<.62){coge();cog=true}else{fallo=1;k.v=0;if(te>dur('muerde')-.05)pasa('hondo')}}}
   else if(est==='hondo'){/* se da la vuelta y al agua */k.t=null;const[a,d]=nm(k.x,k.z),mk=mar(k.x,k.z),e=ang(atan2(a,d)-k.g);k.g=ang(k.g+cl(e*3,-2.4,2.4)*dt);const h=al(k.x,k.z)<NIV+.1;k.v+=((h?1.5:abs(e)>1.2?1.0:2.6)-k.v)*(1-exp(-dt*3));K_(h?'nada':'corre',null,.3);k.hun+=((h?.5:0)-k.hun)*(1-exp(-dt*1.5));if(her&&(fT-=dt)<0&&mk<6){fT=.35;b.donde('cabeza',OJ[ojoL],b1);man.echa(b1.x,b1.z,.5,.5)}if(mk>6.3||te>9){pasa('ronda');cal=0}}
   if(/^(ronda|acecha|sale|hondo)$/.test(est)){k.x+=sin(k.g)*k.v*dt;k.z+=cos(k.g)*k.v*dt}
   // ================= los dos =================
   if(api.cogido||est==='abre'){cog=true;k.ba=est==='abre'?0:.05;/* agazapado sobre la presa */pr=est==='abre'?1-ss(.13,.40,te):min(1,pr+dt*9);pin=ss(0,1,pr);
    // cruzado respecto a la boca, para que la pierna entre de lado; al tirar, se endereza
    b.donde('cabeza',[-.034,.6,1.2],b1);b.donde('cabeza',[-.034,.6,1.9],b2);const hd=ang(atan2(b2.x-b1.x,b2.z-b1.z)-k.g),gq=k.g+PI+fv+hd*(est==='zarandea'?1.15:.5);if(est!=='abre')c.g=ang(c.g+ang(gq-c.g)*(1-exp(-dt*(est==='zarandea'?13:est==='cae'?1.5+6.5*ss(.03,.32,te):7))))}
   if(est==='cae'){fT+=dt;if(te>1.15)pasa('tira')}
   else if(est==='tira'){/* recula hacia lo hondo. Si tiras tú al revés, le cuesta */const[a,d]=nm(k.x,k.z),con=mv?max(0,-(m.ox*a+m.oz*d)):0,v=(ciclo?1.7:1.7)*(1-.5*con)*ss(0,.3,te)*(.12+1.75*max(0,sin(te*2*PI/.72-.6))**1.3);k.ti=max(0,sin(te*2*PI/.72-.9));k.g=ang(k.g+cl(ang(atan2(-a,-d)-k.g),-.5,.5)*dt);if(mar(k.x,k.z)<5.2){k.x-=sin(k.g)*v*dt;k.z-=cos(k.g)*v*dt}tira+=dt*v/.8;K_('tira',tira,.22);uq=.30;if((fT-=dt)<0){fT=.15;if(az()<.3)suena('brazada',{vol:.6,tono:.8});muerdeEn();if(al(boca.x,boca.z)<.03)agua?.rompe(boca.x,boca.z,{y:.02,fuerza:.42,ancho:.42,largo:.5,n:64,bruma:.07});if(az()<.3)man.echa(boca.x,boca.z,.7,.35)}if(te>(ciclo?1.4:2)){pasa('zarandea');K_('zarandea',null,.12);suena('gruñe',{vol:1})}}
   else if(est==='zarandea'){uq=.05;k.t=te+(ciclo?.286:0);temb=max(temb,.55*(1-ss(.9,1.4,te)));if((fT-=dt)<0&&te<1.1){fT=.11;if(az()<.45)suena('brazada',{vol:1.2,tono:.8});muerdeEn();agua?.rompe(boca.x,boca.z,{y:max(0,al(boca.x,boca.z)),fuerza:.8,ancho:.45,largo:.45,n:125,bruma:.13})}if(te>dur('zarandea')-.05-(ciclo?.286:0)){ciclo++;if(ciclo>4){pasa('gira');K_('gira',null,.2)}else{pasa('aguanta');K_('aguanta',null,.25)}}}
   else if(est==='aguanta'){uq=1;if(te>(ciclo<2?2.5:1.9)){pasa('tira');gol=null}}
   else if(est==='clava'){gol.t+=dt;uq=1.12;if(gol.t>.07&&!gol.ya){gol.ya=1;if(gol.bien){mal++;temb=.8;cuc.updateMatrixWorld();const e=herO(mal);sangre?.rompe(e.x,e.z,{y:e.y,fuerza:.24,ancho:.012,largo:.012,n:150,bruma:0});tinta=max(tinta,mal>1?1:.7);/* el respingo, en el acto */K_('recibe',null,.045);man.echa(e.x,e.z,.8,.6);if(mal>1)her2=.01;else llag=.01;(suena('hoja'),suena('carne',{vol:.8}));if(mal>1)her=1;}else{temb=.3;suena('piedra',{vol:.25,tono:1.5})}}
     if(gol.bien&&!gol.s&&gol.t>.12){gol.s=1;{/* sale por donde entra la hoja */cuc.updateMatrixWorld();const e=herO(mal);{const h=jt(H['wrist.R']);e.x=lp(h[0],e.x,.6);e.z=lp(h[2],e.z,.6);e.y=min(e.y,h[1])}sangre?.rompe(e.x,e.z,{y:e.y,fuerza:.36,ancho:.014,largo:.014,n:300,bruma:.0})}}
     if(gol.t>(gol.bien?.17:.4)){if(gol.bien&&mal>1){pasa('abre');K_('abre',0,.11);suena('gruñe',{vol:1.6,tono:1.25})}else if(gol.bien){pasa('recibe');K_('recibe',null,.12)}else{pasa('tira')}gol=null}}
   else if(est==='recibe'){uq=.55;if(te>.8)pasa('tira')}
   else if(est==='gira'){/* el giro de la muerte: aquí se acaba */hondo=min(1,hondo+dt/1.6);K_('gira',null,.2);if((fT-=dt)<0){fT=.07;if(az()<.3)suena('brazada',{vol:1.3,tono:.7});muerdeEn();agua?.rompe(boca.x-sin(k.g)*1.2*az(),boca.z-cos(k.g)*1.2*az(),{y:0,fuerza:.9,ancho:.5,largo:.8,n:150})}}
   else if(est==='abre'){uq=.8;/* primero se le afloja la quijada; la cabeza sube después */k.t=te<.30?te*te:te-.21;/* se va para atrás mientras se queja: no vuelve a cerrar encima de la pierna */{const v=1.15*ss(.24,.60,te)*(1-ss(.8,1.12,te));{/* ya se está volviendo */const[a,d]=nm(k.x,k.z);k.g=ang(k.g+cl(ang(atan2(a,d)-k.g)*3,-1.8,1.8)*ss(.50,1.12,te)*dt)}k.x-=sin(k.g)*v*dt;k.z-=cos(k.g)*v*dt}if(te>1.12){k.v=.3;k.te=0;k.fT=0;suena('golpemar',{vol:1.1});pasa('recula')}}
   if(est==='recula'||est==='abre'&&te>.36){/* a rastras hacia atrás, a empujones */atr+=dt;const p=atr%.8,v=2.7*ss(0,.12,p)*(1-ss(.34,.62,p))*ss(.36,.6,est==='abre'?te:1);c.x-=sin(c.g)*v*dt;c.z-=cos(c.g)*v*dt;uq=.92-.30*ss(0,.2,p)*(1-ss(.4,.75,p));if(est==='recula'&&atr>2.2&&(mar(c.x,c.z)<.3||atr>4.6)){guarda(.35);pasa('alza')}}
   if(est==='recula'||est==='alza'){cog=true;pin=pr=0;/* él, a lo suyo: al agua */const e0=est,t=te;est='hondo';te=k.te+=dt;const[a,d]=nm(k.x,k.z),e=ang(atan2(a,d)-k.g),h=al(k.x,k.z)<NIV+.1;{const gi=cl(e*3,-2.2,2.2)*lp(.8,1,ss(0,.30,te));k.g=ang(k.g+gi*dt);k.gi=gi;if((k.fT-=dt)<0&&te<1.9){k.fT=.07;b.donde('cola5',null,b1);agua?.rompe(b1.x,b1.z,{y:max(0,al(b1.x,b1.z)),fuerza:.35+.22*abs(gi),ancho:.3,largo:.5,n:70,bruma:.16});b.donde('mano_L',null,b1);agua?.rompe(b1.x,b1.z,{y:max(0,al(b1.x,b1.z)),fuerza:.6,ancho:.2,largo:.3,n:34,bruma:.1})}}k.v+=((h?1.9:abs(e)>1.2?1.3:3.5)-k.v)*(1-exp(-dt*3.4));K_(h?'nada':'corre',null,.24);if(mar(k.x,k.z)>6)k.v*=exp(-dt*2);k.x+=sin(k.g)*k.v*dt;k.z+=cos(k.g)*k.v*dt;k.ba=.03;k.hun+=((h?.62:.12)-k.hun)*(1-exp(-dt*1.9));if((fT-=dt)<0&&mar(k.x,k.z)<6.5){fT=.3;b.donde('cabeza',OJ[ojoL],b1);man.echa(b1.x,b1.z,.5,.5)}est=e0;te=t;
    if(est==='alza'){if(te>3.05){/* acaba de ponerse en pie en la toma; el andar lo recoge desde esa misma postura */Le.set(c.L);le=1;sus=0;k.pi=su;su=0;c.baja=-k.pi;c.bajav=0;muestra('levanta',3.80);const S=sin(c.g),C=cos(c.g),x=c.x-op[0]*C-op[2]*S,z=c.z+op[0]*S-op[2]*C;c.coloca(x,z,c.g);nomA='';vis=0;s.cansado=.85;s.cojo=30;s.sg=c.g;suelta('L');suelta('R');cam.hom=undefined;pasa('hondo');te=2;cog=false}}}
   // ---- dónde y cómo se dibuja él ----
   {const fl=/^(nada|flota)$/.test(k.clip)||k.clip==='gira',y=fl?max(al(k.x,k.z)+.02,NIV-k.hun):max(al(k.x,k.z),NIV-.06);k.y=lp(k.y,y,1-exp(-dt*(fl?5:14)));b.pon(dt,k.clip,{x:k.x,z:k.z,y:k.y,g:k.g+(est==='zarandea'?(k.zg=.11*sin(2*PI*1.75*(te+(ciclo?.286:0)+.05))*ss(0,.16,te)*(1-ss(.95,1.35,te))):0),v:k.v,t:k.t,funde:k.fu,flota:NIV-(fl?k.hun:.12),baja:k.bb=(k.bb||0)+((k.ba||0)-(k.bb||0))*(1-exp(-dt*7))});/* cada pata que pisa en el agua la levanta */for(const q of b.pisan||[])if(q.y<.02&&q.y>-.5)agua?.rompe(q.x,q.z,{y:.01,fuerza:.22+.30*q.f,ancho:.10,largo:.16,giro:k.g,n:18+34*q.f|0,bruma:.05})}
   ojoL=lado==='R'?'L':'R';/* el ojo que le queda a mano */{const q=OJ[ojoL];b.donde('cabeza',q,ojo);b.donde('cabeza',[q[0]*.24-.026,.765,1.84],mor);OJ_[0].set(q[0]*.50-.017,.762,1.83);OJ_[1].set(...q);const C_=c.E.C,l_=H['lowerleg01.'+lado]*3,f_=H['foot.'+lado]*3;HE.t.value.set(lp(C_[l_],C_[f_],.6),lp(C_[l_+1],C_[f_+1],.6),lp(C_[l_+2],C_[f_+2],.6),0)}
   
   /* el aviso, a la vista: la cámara se aparta un poco para que el soldado no lo tape */if(/^(acecha|sale|muerde)$/.test(est)&&!m.mira){const a=atan2(k.x-s.x,k.z-s.z),d=ang(cam.yaw-a),on=est==='acecha'?.85:1.25,q=d<0?-on:on;k.cr=(k.cr||0)+((est!=='acecha'?4.2:abs(d)>1.2||abs(d)<.6?2.2:.6)-(k.cr||0))*(1-exp(-dt*5));cam.lleva(a+q,null,dt,{top:abs(ang(a+q-cam.yaw))*k.cr,ac:14})}else k.cr=0;
  if(!cog){hondo=max(0,hondo-dt);if(s.cojo>0){s.cojo-=dt;s.cansado=.85;s.brio=lp(1,.78,ss(0,6,s.cojo));if(s.v>.3&&(k.go=(k.go||0)-dt)<0){k.go=.55;const e=lado==='L'?1:-1;man.echa(s.x+cos(s.g)*.09*e,s.z-sin(s.g)*.09*e,.10+.12*az(),.75)}}return false}
   // ================= el soldado =================
   u+=(uq-u)*(1-exp(-dt*(est==='clava'?9:est==='aguanta'?4.2:est==='recibe'||est==='tira'?4:6)));const S=sin(c.g),C=cos(c.g),W=(a,y,d)=>{const h=jt(0);return[h[0]+C*a+S*d,h[1]+y,h[2]-S*a+C*d]},iz=[C,0,-S],de=[-C,0,S],fr=[S,0,C],ar=[0,1,0],mz=(...L)=>N([0,1,2].map(i=>L.reduce((t,[v,f])=>t+v[i]*f,0)));
   let nom='levanta',t=lp(.10,1.20,u),o={R0:est==='tira'||est==='zarandea'?.97:/^(aguanta|clava|recibe)$/.test(est)?(mal?.88:.94):.92};
   if(est==='cae'){nom='cae';t=.14+te*.72+.72*max(0,te-.7);o.R0=lp(.80,.97,ss(.3,1.1,te));if(t>1.75)t=1.75}
   if(est==='tira'&&!ciclo){nom='cae';t=min(1.61,1.292+te*.75)}
   if(est==='alza'){t=.75+te}
   if(nom==='cae'){
    // El esfuerzo nace en la pierna libre, le siguen pecho y barbilla.
    // Las pinzas y la pierna atrapada siguen gobernadas por la mandíbula.
    const reloj=est==='cae'?te-1.15:te,w=2*PI*reloj/.72;
    const carga=ss(-.50,-.14,reloj),ladoLibre=lado==='R'?1:-1;
    const recoge=.5+.5*cos(w+.95);
    o.pata=[carga*(.19+1.13*recoge),carga*(.34+1.43*recoge)];
    o.abre=.10*carga;
    o.gi=ladoLibre*.52*carga*cos(w*.5+.55);
    o.echa=carga*(.16+.145*cos(w+.22));
    o.cab=carga*(.39+.18*cos(w-.42));
    o.lad=.09*carga*sin(w*.5);
   }
   // la izquierda araña la arena; la derecha busca el cuchillo, lo levanta y lo clava
   const tierra=(p)=>[p[0],max(al(p[0],p[2])+.02,-.5),p[2]];
   if(est==='tira'&&ciclo){/* clava los dedos, la arena se va, los vuelve a clavar */const q=(te%.85)/.85;if(!k.ga||q<k.gq){const g=W(.55,0,-.52);k.ga=tierra(g)}k.gq=q;const al_=q>.8?.16*sin((q-.8)/.2*PI):0;mano('L',[k.ga[0],k.ga[1]+al_,k.ga[2]],ar,mz([fr,-1],[iz,.35]),{cod:[.8,.5,-.4],prisa:6});dedo('L',.55,.2);o.gi=.35;o.cab=.25}
   else k.ga=null;
   if(est==='zarandea'){suelta('L');{const f=(te+(ciclo?.286:0))*2*PI*1.75,a_=(ciclo?.8:1)*(1-ss(.95,1.35,te));o.lad=.46*a_*sin(f-1.0);o.gi=.42*a_*sin(f-.5);o.cab=.40*a_*sin(f-1.9)+.08;o.echa=.16*a_*sin(f*2-.8)}{/* el brazo, a manotazos con el agua: sale despedido con cada tirón */const f=(te+(ciclo?.286:0))*2*PI*1.75-1.3,g=sin(f);mano('L',W(.40+.16*g,.06+.34*max(0,cos(f)),-.22+.34*g),ar,mz([iz,1],[ar,.5+.5*g]),{prisa:14,cod:[.7,.3,-.5]});dedo('L',.12,.7)}}
   if(/^(tira|zarandea)$/.test(est)){if(ciclo||est==='zarandea'){/* la mano al cinto */if(vis){const h=jt(H['upperarm01.R']);mano('R',[h[0]+de[0]*.10+S*.20,h[1]+.20+.03*sin(te*9),h[2]+de[2]*.10+C*.20],de,mz([fr,.5],[ar,.8]),{cod:[1,-.4,-.3],prisa:7})}else mano('R',W(-.20,.03,.05),de,mz([fr,.7],[iz,.3]),{cod:[.9,-.3,-.7]});dedo('R',.9,0);if(est==='zarandea'&&te>.75)vis=1}
    if(nom!=='cae'){
     const q=(te*1.15)%1,re=ss(0,.45,q)*(1-ss(.55,.68,q));
     o.pata=[.35+.55*re,.15+1.0*re];o.abre=.42;
     if(est==='tira'){o.echa=.24-.34*(k.ti||0);o.cab=.34-.45*(k.ti||0);o.gi+=.22*sin(te*4.36);o.lad=.16*sin(te*4.36+1)}
    }}
   if(est==='aguanta'||est==='clava'||est==='recibe'){vis=1;dedo('R',1,0);const E=mal?ojo:mor,sh=jt(H['upperarm01.R']),ap=ss(.05,.5,est==='aguanta'?te:1);
     if(est==='clava'){const q=ss(0,.12,gol?gol.t:1),D=gol&&!gol.bien?.10:0,h=[E.x-S*.02+iz[0]*D,E.y+.20-.165*q+D*.4,E.z-C*.02+iz[2]*D].map((v,i)=>lp((k.rh||[E.x,E.y+.5,E.z])[i],v,q));mano('R',h,de,mz([fr,1],[ar,.10]),{prisa:24,cod:[.9,-.1,-.5]});o.echa=.34*q;o.cab=.12}
     else if(est==='recibe'){mano('R',W(-.34,.56,.18),de,mz([fr,1],[ar,.5]),{prisa:5,cod:[1,-.2,-.35]});o.echa=.05}
     else{const tr=.012*sin(te*31);k.rh=[sh[0]+S*.20+de[0]*.05+tr,sh[1]+.40*ap+.02,sh[2]+C*.20+de[2]*.05];mano('R',k.rh,de,mz([fr,.75],[ar,.65]),{prisa:10,cod:[1,-.2,-.35]});o.echa=.10*ap;o.cab=.14}
     /* la izquierda, apoyada detrás para no caerse */if(mal&&est!=='recibe'){b.donde('cabeza',[-.034-(ojoL==='L'?-.05:.05),.735,1.97],b2);mano('L',[b2.x,b2.y+.01,b2.z],ar,mz([fr,1],[de,.35]),{cod:[.8,-.3,-.4],prisa:7});dedo('L',.5,.1);o.echa+=.12}else{const g=tierra(W(.34,0,-.30));mano('L',g,ar,mz([fr,-.6],[iz,.8]),{cod:[.6,.3,-.8]});dedo('L',.1,.6)}}
   if(est==='abre'||est==='recula'){o.enc=est==='abre'?ss(.16,.55,te):ss(2.4,1.6,atr);{/* encoge, planta el talón y empuja */const p=atr%.8/.8,en=ss(0,.42,p)*(1-0)+0,q=p<.45?1-ss(0,.45,p):ss(.45,1,p);o.pata=[.18+.62*q,.10+1.05*q];o.echa=.10+.16*(1-q)*en;o.cab=.18;o.lad=.10*sin(atr*3.93)};const baja=est==='recula'||te>.30;const g1=tierra(W(.32,0,-.34)),g2=tierra(W(-.32,0,-.34));mano('L',g1,ar,mz([fr,-.5],[iz,.8]),{cod:[.6,.2,-.8]});if(baja){mano('R',[g2[0],g2[1]+.03,g2[2]],ar,mz([fr,-.5],[de,.8]),{cod:[.6,.2,-.8]})}else mano('R',W(-.34,.50,.20),de,mz([fr,1],[ar,.5]),{prisa:5,cod:[1,-.2,-.35]})}
   if(est==='alza'){{const ma=lado==='L'?'R':'L',e=ma==='L'?1:-1;if(te<1.25&&ma==='L'){mano(ma,tierra(W(.30*e,0,.02)),ar,mz([fr,.5],[ma==='L'?iz:de,.8]),{cod:[.7,.2,-.6],prisa:6});dedo(ma,.1,.7)}else suelta('L');o.lad=(lado==='L'?1:-1)*-.16*ss(.6,1.4,te)*(1-ss(2.6,3.05,te));o.echa=.14*ss(.5,1.3,te)*(1-ss(2.5,3.05,te))}/* guarda el cuchillo en el cinto antes de acabar de levantarse */if(te>1.75&&te<2.75){mano('R',W(.15,.03+.12*ss(2.2,1.8,te),.13),fr,mz([iz,.5],[ar,-.8]),{cod:[.9,-.2,-.5],prisa:8});if(te>1.75)vis=0;dedo('R',te>1.75?.3:1,0)}else suelta('R')}
   if(est==='gira'){o.lad=.4*sin(te*4);c.g=ang(c.g);const ro=te*2*PI/1.5;c.oy=0}
   cuerpo(dt,nom,t,o);cuchillo();
   mom=est==='aguanta'?ss(.30,.55,te)*(1-ss((ciclo<2?2.5:1.9)-.25,ciclo<2?2.5:1.9,te)):0;
   // ---- la cámara: a ras de suelo, de lado, los dos dentro ----
   foc+=(1-foc)*(1-exp(-dt*3.2));{const cer=est==='aguanta'||est==='clava'?1:0,ya=est==='recula'||est==='alza'?c.g+.55:k.g-(fi>0?1.25:-1.25),d=ang(ya-cam.yaw);k.cg=(k.cg??3.4)+((est==='recula'||est==='alza'?(te>1.35||est==='alza'?1.7:.15):3.4)-(k.cg??3.4))*(1-exp(-dt*(est==='recula'?5:9)));{const p=est==='alza'?.10:.13;cam.lleva(ya,p,dt,{top:max(abs(d)*k.cg,abs(p-cam.pit)*6),ac:20})}cam.lad=temb*.012*sin(te*47);const d0=cam.dist;cam.dist=k.cd=(k.cd??2.95)+((est==='alza'?lp(3.4,d0,ss(1.2,2.4,te)):est==='recula'?3.9:est==='abre'&&te>.5?3.7:lp(2.95,2.2,k.ce=(k.ce||0)+(cer-(k.ce||0))*(1-exp(-dt*3))))-(k.cd??2.95))*(1-exp(-dt*3));muerdeEn();k.cy=(k.cy??.52)+((est==='alza'?lp(1.1,1.42,ss(1,2,te)):.52)-(k.cy??.52))*(1-exp(-dt*2.4));const h=k.ch=(k.ch??.42)+((est==='alza'?0:est==='recula'?.42*(1-ss(.9,1.5,te)):est==='abre'?.34:lp(.42,.34,k.ce))-(k.ch??.42))*(1-exp(-dt*2.6)),dc=min(1,2.6/max(.01,hypot(boca.x-c.x,boca.z-c.z))),x=lp(c.x,boca.x,h*dc),z=lp(c.z,boca.z,h*dc);cam.deja?.();cam.pon(dt,{x:lp(s.x,x,foc),y:max(al(x,z),-.3),z:lp(s.z,z,foc),v:0},.12,lp(1.42,k.cy,foc));cam.dist=d0}
   return true},
  /** la cojera: carga poco en la pierna mordida, se dobla hacia el lado sano y se tuerce al apoyar. Va en «retoca» del caminante */
  cojea(L,c,dt){if(le>0){le=max(0,le-dt/.45);const f=ss(0,1,le);/* la toma lo dejaba flotando un par de dedos: el andar hereda esa corrección */c.hunde=le>0?-(k.pi||0)*f:0;for(let j=0;j<84;j+=4)slerp(L,j,L,j,Le,j,f)}
   {/* lo ve venir: se echa atrás y lo mira */const as=/^(sale|muerde)$/.test(est)&&te<1.2;sus+=((as?1:0)-sus)*(1-exp(-dt*(as?11:4)));if(sus>.01){const a=cl(ang(atan2(k.x-c.x,k.z-c.z)-c.g),-1.3,1.3),g=(n,x,y,z)=>{const l=hypot(x,y,z);if(l<1e-4)return;const f=sin(l/2)/l,j=H[n]*4;qmul(L,j,[x*f,y*f,z*f,cos(l/2)],0,L,j)};g('spine05',(-.27-.03*sin(te*23))*sus,a*.12*sus,0);g('spine03',-.20*sus,a*.15*sus,0);g('neck01',.05*sus,a*.25*sus,0);g('head',.12*sus,a*.32*sus,0);{const Q=[-.2,.06*sin(te*17),.30,-.4,0,1.9+.12*sin(te*19)];/* las manos, delante */g('upperarm01.L',Q[0]*sus,Q[1]*sus,Q[2]*sus);g('upperarm01.R',Q[0]*sus,-Q[1]*sus,-Q[2]*sus);g('lowerarm01.L',Q[3]*sus,Q[4]*sus,Q[5]*sus);g('lowerarm01.R',Q[3]*sus,-Q[4]*sus,-Q[5]*sus)}}}
   const w0=s.cojo>0?ss(0,5,s.cojo)*min(1,s.v/.7):0,ma=lado==='L'?0:1,ap=(c.con>>(ma*2))&3?1:0;k.co=(k.co||0)+(w0*ap-(k.co||0))*(1-exp(-dt*9));k.cw=(k.cw||0)+(w0-(k.cw||0))*(1-exp(-dt*4));if(k.cw<.01)return;const e=lado==='L'?1:-1,g=(n,x,y,z)=>{const l=hypot(x,y,z);if(l<1e-4)return;const f=sin(l/2)/l,j=H[n]*4;qmul(L,j,[x*f,y*f,z*f,cos(l/2)],0,L,j)};g('spine05',.10*k.cw+.10*k.co,0,.15*e*k.co);g('spine03',.06*k.co,-.10*e*k.co,.07*e*k.co);g('head',-.10*k.co,0,-.12*e*k.co)},
  dibuja(dt){man.pon(dt);HE.a.value.set(ss(0,.25,llag),llag,ss(0,.2,her2),her2);if(llag)llag=min(1,llag+dt/2.6);if(her2)her2=min(1,her2+dt/2.2);HE.p.value=veces?min(1,HE.p.value+dt*(api.cogido?0:3)):0;HE.l.value=lado==='L'?1:-1;if(!/^(tira|zarandea|aguanta|clava|recibe|abre|recula|alza|cae|gira)$/.test(est)){cuc.visible=false;foc=0}},
  get hondo(){return hondo}};
 return api}
