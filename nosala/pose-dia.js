// Posturas del día que ningún actor grabó: rodilla en tierra, y las manos donde haga falta (en el suelo, en la boca, en la tela, soplando al fuego). Se calculan encima de lo que esté haciendo el cuerpo.
// Coordenadas del cuerpo: x a su izquierda, y arriba desde el suelo, z hacia delante.
import {J,NJ,PA,qmul,qinv,qnor,qrot,qeje,slerp} from './cuerpo.js';
const {hypot,sin,cos,max,min,sqrt,exp}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=x=>{x=cl(x);return x*x*(3-2*x)};
const n_=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const terna=(d,h)=>{h=n_(mas(h,d,-pe(h,d)));return[d,h,X_(d,h)]};
const cuat=([a,b,c])=>{const t=a[0]+b[1]+c[2];let q;if(t>0){const s=sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}qnor(q,0);return q};
/** E = esqueleto del banco. po.haz(L,c,dt) se llama desde retoca; po.pide = {rodilla:0..1, L:[x,y,z]|null, R:…, cabeza:0..1 (mira abajo), pecho: inclinación de más, ade: metros que adelanta la cadera} */
export function posesDia(E){const C=E.C,en=j=>[C[j*3],C[j*3+1],C[j*3+2]],G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),q=[0,0,0,1],r=[0,0,0,1],de=j=>[X[j*3],X[j*3+1],X[j*3+2]];
 const MI={bL:['upperarm01.L','lowerarm01.L','wrist.L'],bR:['upperarm01.R','lowerarm01.R','wrist.R'],pL:['upperleg01.L','lowerleg01.L','foot.L'],pR:['upperleg01.R','lowerleg01.R','foot.R']},D={};
 for(const s in MI){const[a,b,c]=MI[s]=MI[s].map(k=>J[k]),A=mas(en(b),en(a),-1),B=mas(en(c),en(b),-1);D[s]={l1:hypot(...A),l2:hypot(...B),A:n_(A),B:n_(B),h:s[0]==='b'?n_(X_(A,B)):[1,0,0]}}
 const pon=(L,j,x,y,z,a)=>{const k=qeje(x,y,z,a);qmul(L,j*4,k,0,L,j*4);qnor(L,j*4)},fk=(L,c)=>E.fk(L,c.ox,c.oy,c.oz,G,X);
 const ponG=(L,j,Q,w)=>{qinv(r,0,G,PA[j]*4);qmul(q,0,r,0,Q,0);qnor(q,0);slerp(L,j*4,L,j*4,q,0,w);for(let c=0;c<4;c++)G[j*4+c]=Q[c]};
 // la punta del miembro s al punto «meta», con el codo (o la rodilla) hacia «polo»
 const miembro=(L,s,meta,polo,w)=>{const[a,b]=MI[s],d_=D[s],S=de(a);let v=mas(meta,S,-1);const R=min(hypot(...v),(d_.l1+d_.l2)*.992);v=n_(v);const p=n_(mas(polo,v,-pe(polo,v))),k=(d_.l1**2-d_.l2**2+R*R)/(2*R),h=sqrt(max(1e-6,d_.l1**2-k*k)),m=mas(mas(S,v,k),p,h),f=mas(S,v,R),H=s[0]==='b'?n_(X_(mas(m,S,-1),mas(f,m,-1))):n_(X_(mas(f,m,-1),mas(m,S,-1)));
  const giro=(A,B)=>{const q0=cuat(terna(A,d_.h)),q1=cuat(terna(B,H)),o=[0,0,0,1];qinv(r,0,q0,0);qmul(o,0,q1,0,r,0);return o};ponG(L,a,giro(d_.A,n_(mas(m,S,-1))),w);ponG(L,b,giro(d_.B,n_(mas(f,m,-1))),w)};
 const hip=en(MI.pR[0]),P={pide:{rodilla:0,L:null,R:null,cabeza:0,pecho:0},ro:0,in:0,ca:0,wL:0,wR:0,mL:[.3,.6,.3],mR:[-.3,.6,.3],G,X,
  /** true si ahora mismo hay algo que retocar */get vivo(){return P.ro>.002||P.wL>.004||P.wR>.004||P.ca>.004},
  // dónde quedan las manos (puño cerrado) en coordenadas del cuerpo, después de colocarlas
  haz(L,c,dt){const o=P.pide,k=v=>1-exp(-dt*v);P.ro+=(o.rodilla-P.ro)*k(o.rodilla?4.6:4.0);if(!o.rodilla&&P.ro<.003)P.ro=0;P.ca+=((o.cabeza||0)-P.ca)*k(5);
   for(const s of['L','R']){const m=o[s],w='w'+s,M_=P['m'+s];P[w]+=((m?1:0)-P[w])*k(m?8:5);if(P[w]<.004)P[w]=0;if(m){const v=P[w]<.05?1:k(o.vivo||13);for(let i=0;i<3;i++)M_[i]+=(m[i]-M_[i])*v}}
   c.fija=ss(P.ro);if(!P.vivo)return;const w=ss(P.ro);
   if(w>.001){// la rodilla derecha en tierra, el pie izquierdo delante; la cadera baja entre los dos
    for(let j=0;j<NJ;j++)if(j<7||j>14){const a=qeje(0,1,0,0);slerp(L,j*4,L,j*4,a,0,w*(j<7?.85:1))}
    const ad=o.ade||0/* metros que se echa adelante la cadera, con los pies donde están, para llegar a lo que queda lejos */,oy=C[1]-hip[1]+.455-.35*ad;c.oy=lp(c.oy,oy,w);c.ox=lp(c.ox,.0,w);c.oz=lp(c.oz,-.02+ad,w);pon(L,0,1,0,0,.10*w)}
   // el pecho baja lo que pidan las manos: se prueba hasta que lleguen
   {let ne=(o.pecho||0)+.10*w;if(w>.2||o.agacha){const me=['L','R'].filter(s=>o[s]).map(s=>o[s]);if(me.length){const La=L.slice(0,16);let a=ne;for(;a<1.25;a+=.09){L.set(La);for(const[j,f]of[[1,.42],[2,.33],[3,.25]])pon(L,j,1,0,0,a*f);fk(L,c);if(['L','R'].every(s=>!o[s]||hypot(...mas(o[s],de(MI['b'+s][0]),-1))<.50))break}L.set(La);ne=a}}P.in+=(ne-P.in)*k(6);if(P.in>.002)for(const[j,f]of[[1,.42],[2,.33],[3,.25]])pon(L,j,1,0,0,P.in*f)}
   if(P.ca>.004||P.in>.05){const a=P.ca*.55-P.in*.42;for(const[j,f]of[[4,.3],[5,.3],[6,.4]])pon(L,j,1,0,0,a*f)}
   // de rodillas también se respira: el pecho sube y baja, los hombros con él, y la cabeza no se queda clavada. Las manos no se mueven: el brazo lo absorbe
   if(w>.05){P.al=(P.al||0)+dt*1.95;const b=sin(P.al)+.25*sin(P.al*2),z=sin(P.al*.31)+.6*sin(P.al*.47+1.3);pon(L,2,1,0,0,-b*.017*w);pon(L,3,1,0,0,-b*.014*w);pon(L,5,1,0,0,b*.016*w);pon(L,J['clavicle.L'],0,0,1,b*.018*w);pon(L,J['clavicle.R'],0,0,1,-b*.018*w);pon(L,2,0,1,0,z*.012*w);pon(L,6,0,1,0,-z*.030*w)}
   fk(L,c);
   if(w>.001){// las piernas, en su sitio
    const y0=.0;miembro(L,'pL',[.135,.095+y0,.300],[.25,.35,1],w);miembro(L,'pR',[-.115,.205+y0,-.415],[-.10,-.85,1],w);
    // el pie de atrás apoya los dedos
    {const j=J['foot.R'],a=qeje(1,0,0,1.02);ponG(L,j,a,w)}{const j=J['foot.L'];ponG(L,j,[0,0,0,1],w)}c.con=w>.12?0:c.con}
   const cu=o.L&&o.R&&hypot(...mas(o.L,o.R,-1))<.13;// las dos juntas: en cuenco, para el agua
   for(const s of['L','R'])if(P['w'+s]>.004){const l=s==='L'?1:-1,w=ss(P['w'+s]),m=o[s];miembro(L,'b'+s,P['m'+s],[l*.8,-.55,-.35],w);
    // los dedos (andar.js, s.mano): en el suelo se apoya abierta, en la rodilla descansa, y en el aire sujeta algo (o.vacias = se mira las manos vacías)
    if(m&&c.agarra){const ro=m[1]>.38&&m[1]<.48&&(m[0]>.16||m[0]<-.16),ap=o.vacias?.6:ro?.35:m[1]<.14&&!cu?.8:0;if(ap)c.apoya[s]=max(c.apoya[s],ap*w);else c.agarra[s]=max(c.agarra[s],(cu?.35:.8)*w)}}}};
 return P}
/** del mundo al cuerpo y del cuerpo al mundo */
export const alCuerpo=(c,x,y,z)=>{const a=x-c.x,b=z-c.z,s=sin(c.g),k=cos(c.g);return[a*k-b*s,y-c.ys,a*s+b*k]};
export const alMundo=(c,[x,y,z],o=[0,0,0])=>{const s=sin(c.g),k=cos(c.g);o[0]=c.x+x*k+z*s;o[1]=c.ys+y;o[2]=c.z-x*s+z*k;return o};
