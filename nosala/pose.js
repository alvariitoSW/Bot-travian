// Posturas que ningún actor grabó: apuntar con el arco y con una piedra. Se calculan con los brazos por delante de lo que hagan las piernas.
import {J,NJ,PA,qmul,qinv,qnor,qrot,qeje,slerp} from './cuerpo.js';
const {hypot,sin,cos,max,min,sqrt}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t;
const n_=v=>{const l=hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],X_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pe=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// giro de una terna (d = a lo largo del hueso, h = bisagra) como cuaternión
const terna=(d,h)=>{h=n_(mas(h,d,-pe(h,d)));const c=X_(d,h);return[d,h,c]};
const cuat=(m)=>{const[a,b,c]=m,t=a[0]+b[1]+c[2];let q;if(t>0){const s=sqrt(t+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s/4]}else if(a[0]>b[1]&&a[0]>c[2]){const s=sqrt(1+a[0]-b[1]-c[2])*2;q=[s/4,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s/4,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s/4,(a[1]-b[0])/s]}qnor(q,0);return q};
export function poses(E){const C=E.C,en=j=>[C[j*3],C[j*3+1],C[j*3+2]],G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),q=[0,0,0,1],r=[0,0,0,1],de=j=>[X[j*3],X[j*3+1],X[j*3+2]];
 const BR={L:['upperarm01.L','lowerarm01.L','wrist.L'].map(k=>J[k]),R:['upperarm01.R','lowerarm01.R','wrist.R'].map(k=>J[k])},DAT={};
 for(const s in BR){const[a,b,c]=BR[s],A=mas(en(b),en(a),-1),B=mas(en(c),en(b),-1);DAT[s]={l1:hypot(...A),l2:hypot(...B),A:n_(A),B:n_(B),h:n_(X_(A,B))}}
 const pon=(L,j,x,y,z,a)=>{const k=qeje(x,y,z,a);qmul(L,j*4,k,0,L,j*4);qnor(L,j*4)};
 // una articulación pasa a tener el giro de mundo Q, con peso w
 const ponG=(L,j,Q,w)=>{qinv(r,0,G,PA[j]*4);qmul(q,0,r,0,Q,0);qnor(q,0);slerp(L,j*4,L,j*4,q,0,w)};
 /** la muñeca del brazo s al punto meta, con el codo hacia polo */
 const brazo=(L,s,meta,polo,w)=>{const[a,b]=BR[s],D=DAT[s],S=de(a);let v=mas(meta,S,-1),d=hypot(...v);const R=min(d,(D.l1+D.l2)*.992);v=n_(v);const p=n_(mas(polo,v,-pe(polo,v))),k=(D.l1*D.l1-D.l2*D.l2+R*R)/(2*R),h=sqrt(max(1e-6,D.l1*D.l1-k*k)),m=mas(mas(S,v,k),p,h),f=mas(S,v,R),H=n_(X_(mas(m,S,-1),mas(f,m,-1)));
  const giro=(A,B)=>{const m0=terna(A,D.h),m1=terna(B,H),q0=cuat(m0),q1=cuat(m1);qinv(r,0,q0,0);const o=[0,0,0,1];qmul(o,0,q1,0,r,0);return o};
  const Qa=giro(D.A,n_(mas(m,S,-1))),Qb=giro(D.B,n_(mas(f,m,-1)));ponG(L,a,Qa,w);for(let c=0;c<4;c++)G[a*4+c]=Qa[c];ponG(L,b,Qb,w);return f};
 const P={arco:0,tensa:0,piedra:0,
  /** da = hacia dónde apunta respecto al cuerpo; ap = altura; arco y piedra = cuánto de cada postura; tensa = cuánto ha tirado de la cuerda; lleva = algo colgando en la izquierda (el arco) */
  haz(L,c,{da=0,ap=0,arco=0,tensa=0,piedra=0,tabla=0,raya=0,tea=0,lleva=0}){/* qué hacen los dedos (andar.js, s.mano) */const ag=c.agarra;if(ag){ag.L=max(ag.L,.95*tea,.6*tabla,.9*arco,.9*lleva);ag.R=max(ag.R,.85*piedra,.55*tabla,.75*arco);if(tea<.5)c.apoya.L=max(c.apoya.L,.6*piedra)}
   if(tabla>.01)P.tabla(L,c,tabla,raya);if(tea>.01&&tabla<.5){E.fk(L,c.ox,c.oy,c.oz,G,X);const h=de(BR.L[0]),w=BR.L[2]*3,z=X[w+2]-h[2],y=X[w+1]-h[1];/* la antorcha va por delante, pero el brazo no es un hierro: lleva parte del vaivén del paso */P.tz=(P.tz??z)+(z-(P.tz??z))*.05;P.ty=(P.ty??y)+(y-(P.ty??y))*.05;const va=Math.max(-.075,Math.min(.075,(z-P.tz)*.42));brazo(L,'L',mas(h,[.13-va*.35,-.09+Math.max(-.04,Math.min(.05,(y-P.ty)*.35)),.34+va]),[.75,-.75,-.25],ss_(tea))}if(arco<.01&&piedra<.01)return;const k=max(arco,piedra);
   // el pecho se pone de perfil; la cabeza sigue mirando al blanco
   const gi=cl(da-(arco>piedra?1.05:.55),-1.5,1.3)*k,al=cl(ap,-.7,.8)*k;pon(L,1,0,1,0,gi*.30);pon(L,2,0,1,0,gi*.36);pon(L,3,0,1,0,gi*.34);const q0=cl(da-gi,-1.35,1.35)*k;for(const[j,w]of[[4,.3],[5,.35],[6,.35]])pon(L,j,0,1,0,q0*w);
   {const ej=[cos(da),0,-sin(da)];const v=[cos(gi)*ej[0]-sin(gi)*ej[2],0,sin(gi)*ej[0]+cos(gi)*ej[2]];pon(L,2,v[0],0,v[2],-al*.35);pon(L,6,1,0,0,-al*.4)}
   E.fk(L,c.ox,c.oy,c.oz,G,X);const d=[sin(da)*cos(ap),sin(ap),cos(da)*cos(ap)],lado=[cos(da),0,-sin(da)],cab=de(6),t=ss_(tensa);
   if(arco>.01){// la flecha pasa junto a la boca; el arco, delante, con el brazo casi recto
    const boca=mas(mas(mas(cab,[0,1,0],-.035),lado,-.085),d,.07),hI=de(BR.L[0]);let puno=mas(boca,d,.66);{const v=mas(puno,hI,-1),l=hypot(...v),mx=(DAT.L.l1+DAT.L.l2)*.985+.07;if(l>mx)puno=mas(puno,d,-(l-mx)*1.05)}
    const nuca=mas(puno,d,-lp(.20,.645,t));brazo(L,'L',mas(puno,d,-.075),mas([0,-.8,0],lado,.55),arco);brazo(L,'R',mas(nuca,d,-.055),mas(mas([0,.28,0],lado,-1),d,-.35),arco)}
   else{const hD=de(BR.R[0]);brazo(L,'R',mas(mas(mas(hD,d,-.20),[0,1,0],.20),lado,-.17),mas([0,-.2,0],lado,-1),piedra);if(tea>.5)return;const hI=de(BR.L[0]);brazo(L,'L',mas(mas(hI,d,.42),[0,1,0],-.02),mas([0,-.9,0],lado,.5),piedra*.8)}}};
 /** la tablilla delante del pecho: la izquierda la sostiene y la derecha la abre o la raya. Deja en P.tb el sitio (centro, derecha, arriba, normal) respecto al cuerpo */
 P.tabla=(L,c,w,ra)=>{const t=ss_(w);for(const[j,a]of[[4,.08],[5,.10],[6,.12]])pon(L,j,1,0,0,a*t);E.fk(L,c.ox,c.oy,c.oz,G,X);const cab=de(6),pe_=de(3),ojo=mas(cab,[0,.07,.09]),ce=[(cab[0]+pe_[0])/2,cab[1]-.150,max(cab[2],pe_[2])+.385],n=n_(mas(n_(mas(ojo,ce,-1)),[0,0,-1],.55)),d=n_(X_([0,1,0],n)),u=X_(n,d);
  brazo(L,'L',mas(mas(mas(ce,d,-.245),u,-.055),n,-.045),[.75,-.8,-.1],t);const m=mas(mas(ce,d,.245),u,-.06),r=mas(mas(mas(ce,d,.17+.03*sin(ra*9)),u,-.10+.02*sin(ra*13)),n,.075);brazo(L,'R',mas(mas(m,n,-.045*(1-(ra>0?1:0))),mas(r,m,-1),ra>0?1:0),[-.75,-.8,-.1],t);P.tb={ce,d,u,n}};
 const ss_=x=>{x=cl(x);return x*x*(3-2*x)};return P}
