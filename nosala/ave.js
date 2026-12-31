// Un pájaro que vuela de verdad: se posa, despega, da vueltas y vuelve a posarse. El animal lo hace bicho('cuervo'); aquí va el camino por el aire.
// const a=ave(b,{lejos,x,y,z,g}); a.vuela({x,z,r,h}); a.posa(x,y,z,g); cada cuadro: a.paso(dt,ojo). En a.o está dónde va. `lejos` es bicho('cuervo_lejos'), y es opcional. alza: el suelo dibujado queda unos 3 cm por encima del calculado y le taparía los dedos.
const PI=Math.PI,lim=a=>Math.atan2(Math.sin(a),Math.cos(a)),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),s1=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
export function ave(b,{lejos=null,x=0,y=0,z=0,g=0,semilla=1,desde=26,alza=.03}={}){
 const V={v:7.5,vuelta:1.15},az=(()=>{let s=semilla*9301+7;return()=>(s=(s*16807)%2147483647)/2147483647})(),I=b.D.ind.a,o={x,y,z,g,v:0,vy:0};let e='posado',t=0,p0=null,cir=null,fin=null,cu=null,q='quieta',tq=2+az()*5,bate=0,plan=0;
 const via=(n,t)=>{const a=I[n],f=cl(t*a.fps,0,a.n-1),i=Math.min(a.n-2,Math.floor(f)),u=f-i;return[0,1].map(k=>a.via[i*2+k]*(1-u)+a.via[i*2+2+k]*u)},dura=n=>I[n].n/I[n].fps,va=(n,t)=>{const h=.03,A=via(n,t),B=via(n,t+h);return[(B[0]-A[0])/h,(B[1]-A[1])/h]},FIN=dura('despega')-1/60,SAL=va('despega',FIN-.035),LLE=va('posa',0),pon=(n)=>{e=n;t=0;p0={...o}};
 // aletea para subir o coger velocidad; planea para mantenerse o bajar, con alguna batida suelta
 const ala=dt=>{if(bate>0){bate-=dt;if(bate<=0&&o.vy<.6)plan=1.6+az()*3.4;else if(bate<=0)bate=.3}else{plan-=dt;if(plan<=0||o.vy>.9)bate=.9+.3*Math.floor(az()*4)}return bate>0?'aletea':'planea'};
 // de donde va a donde se posa: una curva que sale con su velocidad y llega de frente y despacio
 const curva=()=>{const E=via('posa',0),S=Math.sin(fin.g),C=Math.cos(fin.g),B=[fin.x+S*E[1],fin.y+E[0],fin.z+C*E[1]],A=[o.x,o.y,o.z],d=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),T=Math.max(1.2,d/6.2);cu={A,B,T,U:[Math.sin(o.g)*o.v,o.vy,Math.cos(o.g)*o.v].map(x=>x*T),W:[S*LLE[1],LLE[0],C*LLE[1]].map(x=>x*T)}};
 return{b,o,V,get estado(){return e},
  vuela(c){cir={r:9,h:12,lado:1,...c};fin=null;if(e==='posado'||e==='posa')pon('despega');else if(e==='llega')pon('vuela')},
  posa(x,y,z,g=null){fin={x,y,z,g:g??Math.atan2(x-o.x,z-o.z)};if(e==='vuela'){pon('llega');curva()}},
  paso(dt,ojo=null){let n=q,fu=.25;t+=dt;const g0=o.g,y0=o.y;
   if(e==='posado'){o.v=0;tq-=dt;if(tq<=0){q=q==='quieta'&&az()<.6?'come':'quieta';tq=2+az()*5}n=q}
   if(e==='despega'){const[h,f]=via(e,t);o.x=p0.x+Math.sin(o.g)*f;o.z=p0.z+Math.cos(o.g)*f;o.y=p0.y+h;n=e;fu=.10;if(t>=FIN){o.v=SAL[1];o.vy=SAL[0];V.w=0;bate=1.5;const m=t-FIN;pon('vuela');t=m;n='aletea'}}
   else if(e==='vuela'){const dx=o.x-cir.x,dz=o.z-cir.z,d=Math.hypot(dx,dz)||1e-3,A=Math.atan2(dx,dz)+cir.lado*cl(4/Math.max(cir.r,d),.15,.9),tx=cir.x+Math.sin(A)*cir.r-o.x,tz=cir.z+Math.cos(A)*cir.r-o.z,w=cl(lim(Math.atan2(tx,tz)-o.g)*2.2,-V.vuelta,V.vuelta);
    V.w=(V.w||0)+(w-(V.w||0))*(1-Math.exp(-dt*3));o.g+=V.w*dt;o.v+=((bate>0?V.v:V.v*.94)-o.v)*(1-Math.exp(-dt*.9));const h=cir.y!==undefined?cir.y:cir.h+(cir.base||0);n=ala(dt);o.vy+=(cl((h-o.y)*.45,-1.3,n==='aletea'?1.9:-.15)-o.vy)*(1-Math.exp(-dt*1.6));o.x+=Math.sin(o.g)*o.v*dt;o.z+=Math.cos(o.g)*o.v*dt;o.y+=o.vy*dt;fu=.22;if(fin){pon('llega');curva()}}
   else if(e==='llega'){const u=cl(t/cu.T,0,1),k=(f,i)=>f[0]*cu.A[i]+f[1]*cu.U[i]+f[2]*cu.B[i]+f[3]*cu.W[i],u2=u*u,u3=u2*u,f=[2*u3-3*u2+1,u3-2*u2+u,3*u2-2*u3,u3-u2],P=[0,1,2].map(i=>k(f,i)),vx=(P[0]-o.x)/dt,vz=(P[2]-o.z)/dt;o.v=Math.hypot(vx,vz);if(o.v>.5)o.g+=lim(Math.atan2(vx,vz)-o.g)*(1-Math.exp(-dt*14));o.vy=(P[1]-o.y)/dt;[o.x,o.y,o.z]=P;V.w=0;n=u>.72?'planea':ala(dt);fu=.2;if(u>=1){const m=t-cu.T;pon('posa');t=m}}
   if(e==='posa'){const[h,f]=via(e,t),S=Math.sin(fin.g),C=Math.cos(fin.g);o.g+=lim(fin.g-o.g)*(1-Math.exp(-dt*12));o.x=fin.x+S*f;o.z=fin.z+C*f;o.y=fin.y+h;o.v=Math.max(0,LLE[1]*(1-t/.8));o.vy=0;n=e;fu=.12;if(t>=dura(e)-1/60){pon('posado');q='quieta';tq=1.5+az()*3;n=q;fu=.2}}
   const F=lejos&&ojo&&(e==='vuela'||e==='llega')&&Math.hypot(o.x-ojo.x,o.y-ojo.y,o.z-ojo.z)>desde,c=F?lejos:b;b.o.visible=!F;if(lejos)lejos.o.visible=!!F;if(c.vi)c.vi.sube=e==='vuela'||e==='llega'?cl(Math.atan2(o.vy,Math.max(3,o.v)),-.5,.6)*.5:0;c.pon(dt,n,{v:o.v,x:o.x,y:o.y+alza,z:o.z,g:o.g,funde:fu});return n}}}
