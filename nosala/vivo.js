// Lo que hace que un animal parezca vivo, encima de sus movimientos grabados: mira a lo que le interesa, mueve las orejas, respira, echa el cuerpo en las curvas, arrastra la cola y pisa la cuesta.
import * as T from 'three';
const {sin,cos,min,max,abs,atan2,hypot,PI}=Math,cl=(x,a,b)=>min(b,max(a,x)),lim=a=>atan2(sin(a),cos(a));
/** D = datos de la criatura; Mz = sus matrices de este cuadro (filas de 3×4), que aquí se retocan */
export function vivo(D,Mz,{alt,tope=1.15,largo:l=.45,resuella=.010}={}){const{huesos:H,padres,junta:J}=D.ind,nh=H.length,ix=n=>H.indexOf(n),baja=i=>{const o=[i];for(let k=0;k<o.length;k++)for(let j=0;j<nh;j++)if(padres[j]===H[o[k]])o.push(j);return o};
 const de={},ram=i=>de[i]??=baja(i),hay=(...n)=>n.map(ix).filter(i=>i>=0),CU=hay('cuello1','cuello2','cuello3','cabeza'),OR=hay('oreja_L','oreja_R'),CO=H.map((h,i)=>/^cola\d/.test(h)?i:-1).filter(i=>i>=0),PE=hay('torax1','torax2'),CA=ix('cabeza');let s=1+H.length*37;const az=()=>(s=(s*16807)%2147483647)/2147483647;
 const fase=az()*9;let t=0,ya=0,pa=0,vy=0,vp=0,g0=null,gi=0,cur=0,cola=0,vc=0,pit=0,rol=0;const ore=OR.map(()=>({q:1+az()*3,t:9,a:0}));
 // gira un hueso y todo lo que cuelga de él, alrededor de su articulación: eje (x,y,z) en el espacio de la criatura
 const gira=(i,x,y,z,a)=>{if(abs(a)<1e-4)return;const c=cos(a),si=sin(a),k=1-c,r=[c+x*x*k,x*y*k-z*si,x*z*k+y*si,y*x*k+z*si,c+y*y*k,y*z*k-x*si,z*x*k-y*si,z*y*k+x*si,c+z*z*k],o=i*12,j=J[i],P=[0,1,2].map(f=>Mz[o+f*4]*j[0]+Mz[o+f*4+1]*j[1]+Mz[o+f*4+2]*j[2]+Mz[o+f*4+3]);for(const h of ram(i)){const q=h*12;for(let c_=0;c_<4;c_++){const a0=Mz[q+c_]-(c_===3?P[0]:0),a1=Mz[q+4+c_]-(c_===3?P[1]:0),a2=Mz[q+8+c_]-(c_===3?P[2]:0);for(let f=0;f<3;f++)Mz[q+f*4+c_]=r[f*3]*a0+r[f*3+1]*a1+r[f*3+2]*a2+(c_===3?P[f]:0)}}};
 const crece=(i,k)=>{const o=i*12,j=J[i];for(let f=0;f<3;f++){const p=Mz[o+f*4]*j[0]+Mz[o+f*4+1]*j[1]+Mz[o+f*4+2]*j[2]+Mz[o+f*4+3];for(let c=0;c<3;c++)Mz[o+f*4+c]*=k;Mz[o+f*4+3]=p-(Mz[o+f*4]*j[0]+Mz[o+f*4+1]*j[1]+Mz[o+f*4+2]*j[2])}};
 const V={mira:null,oye:null,ansia:0,
  /** el cuerpo echado como el suelo y en las curvas. Se puede pedir antes, para que los cascos cuenten con ello */
  cuesta(dt,o,{v=0,aire=false}={}){V.hecha=true;const p=o.position,g=o.rotation.y;
   if(g0!==null&&dt>1e-4){gi+=(cl(lim(g-g0)/dt,-4,4)-gi)*(1-Math.exp(-dt*6))}g0=g;cur+=(cl(gi*(.35+v*.10),-1,1)-cur)*(1-Math.exp(-dt*5));
   // en el aire no hay cuesta: se ladea lo que pida la curva
   if(aire){const k=1-Math.exp(-dt*5);pit+=(-(V.sube||0)-pit)*k;rol+=(-Math.atan(cl(gi*v/9.8,-1.2,1.2))-rol)*k;o.rotation.order='YXZ';o.rotation.x=pit;o.rotation.z=rol}
   // la cuesta: el cuerpo se echa como el suelo
   else if(alt&&!V.fijo){const S=sin(g),C=cos(g),a=(alt(p.x+S*l,p.z+C*l)-alt(p.x-S*l,p.z-C*l))/(2*l),b=(alt(p.x+C*.25,p.z-S*.25)-alt(p.x-C*.25,p.z+S*.25))/.5,k=1-Math.exp(-dt*9);pit+=(-Math.atan(cl(a,-.7,.7))-pit)*k;rol+=(Math.atan(cl(b,-.5,.5))*.8-cur*.14*min(1,v/3)-rol)*k;o.rotation.order='YXZ';o.rotation.x=pit;o.rotation.z=rol}},
  /** o = su grupo (sitio y giro ya puestos); v = velocidad; clip; suelto = 0 a 1, cuánto se le deja mandar a la cabeza en este gesto */
  paso(dt,o,{v=0,suelto=1,aire=false}={}){t+=dt;const p=o.position,g=o.rotation.y;if(!V.hecha)V.cuesta(dt,o,{v,aire});V.hecha=false;
   // respira: más deprisa si corre o tiene miedo
   const r=(1.5+V.ansia*3+min(1,v/5)*4)*t+fase,re=resuella*(1+V.ansia)*(.5+.5*sin(r));for(const i of PE)crece(i,1+re);
   // la cabeza va a lo que mira, con algo de retraso y sin pasarse
   let yb=cur*.35,pb=0;if(V.mira&&CA>=0){const q=CA*12,j=J[CA],X=Mz[q]*j[0]+Mz[q+1]*j[1]+Mz[q+2]*j[2]+Mz[q+3],Y=Mz[q+4]*j[0]+Mz[q+5]*j[1]+Mz[q+6]*j[2]+Mz[q+7],Z=Mz[q+8]*j[0]+Mz[q+9]*j[1]+Mz[q+10]*j[2]+Mz[q+11],dx=V.mira.x-p.x,dz=V.mira.z-p.z,lx=dx*cos(g)-dz*sin(g)-X,lz=dx*sin(g)+dz*cos(g)-Z,ly=V.mira.y-p.y-Y,a=atan2(lx,lz);if(abs(a)<2.2){yb=cl(a,-tope,tope);pb=cl(-atan2(ly,hypot(lx,lz)),-.55,.5)}}
   yb*=suelto;pb*=suelto;vy+=((yb-ya)*22-vy*8.6)*dt;ya+=vy*dt;vp+=((pb-pa)*22-vp*8.6)*dt;pa+=vp*dt;
   if(CU.length){const n=CU.length,w=CU.map((_,i)=>i===n-1?.42:.58/(n-1));CU.forEach((i,k)=>{gira(i,0,1,0,ya*w[k]);gira(i,cos(ya*.5),0,-sin(ya*.5),pa*w[k])})}
   // las orejas: cada una a lo suyo, y hacia atrás con miedo o corriendo
   OR.forEach((i,k)=>{const e=ore[k];e.t+=dt;if(e.t>e.q){e.t=0;e.q=.7+az()*4;e.f=.25+az()*.5}const f=e.t<.34?sin(e.t/.34*PI)*(e.f||.3)*(e.q>2?1:cos(e.t*38)):0,b=(V.ansia*.6+min(1,v/6)*.35);e.a+=(b-e.a)*(1-Math.exp(-dt*8));gira(i,0,1,0,(k?-1:1)*f);gira(i,1,0,0,-e.a)});
   // la cola llega tarde a las curvas y se mece
   if(CO.length){const z=-cur*.55+sin(t*1.1+fase)*.07+sin(t*2.3)*.04;vc+=((z-cola)*30-vc*5)*dt;cola+=vc*dt;CO.forEach((i,k)=>gira(i,0,1,0,(cola*1.4+sin(t*1.7-k*.7+fase)*.03)/Math.sqrt(CO.length)))}}};
 return V}
