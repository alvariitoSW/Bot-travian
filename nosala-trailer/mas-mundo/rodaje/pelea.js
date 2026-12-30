// La pelea: la bestia salta desde lo oscuro; él, con la antorcha en la mano derecha. Cuatro cámaras.
let B,H,J,Q0,x0,z0,G,ev=[],hz={},b={x:0,z:0,y:0,g:0,c:'quieta',v:0},dir,qA,chi;const DI=-2.85,GI=-.82;
const hace=(n,t,at,f)=>{if(t>=at&&!hz[n]){hz[n]=1;f()}};
window.TOMA={d:8.6,pre:.6,async ini(N){await listo();const{M,cap}=N,bi=await mod('bicho.js');const lee=async f=>(await fetch('/nos3/nosala/datos/'+f)).arrayBuffer();B=await bi.bicho(M,lee,'hambriento',{ancho:2,alto:2.4});({J}=await mod('cuerpo.js'));H=M.HOGUERA;cap.P.empieza(5,{sentado:false});cap.P.N.j.tea=0;x0=3.4;z0=9.9;cap.P.s.pon(x0,z0,DI);qA=new TT.Quaternion();dir=new TT.Vector3(0,1,0);
 const br=(await mod('objetos.js')).brota;chi=br(M,{n:160,color:[1,.45,.12],vida:.9,g:4,tam:15,suma:true,viento:.5})},
paso(t,dt,N){const P=N.cap.P,C=P.N.c,s=P.s,c=s.c;Object.assign(C,{x:-60,z:-60,hum:'ronda',acto:null,v:0});P.bi.ve(false);P.N.j.tea=0;P.N.j.caido=0;
 const en=(d,l=0)=>[s.x+Math.sin(DI)*d+Math.cos(DI)*l,s.z+Math.cos(DI)*d-Math.sin(DI)*l];
 // ---- la bestia ----
 const va=(D,L,v,cl,al=0)=>{const q=en(D,L);b.x=q[0];b.z=q[1];b.c=cl;b.v=v;b.y=al;b.g=Math.atan2(s.x-b.x,s.z-b.z)};
 if(t<.95){const k=(t+.6)/1.55;va(LP(11,1.75,k),LP(1.4,.1,k),7.6,'corre',t>.55?.75*Math.sin(Math.PI*(t-.55)/.45):0)}
 else if(t<2.0)va(LP(1.75,3.1,SS(.95,1.5,t)),LP(.1,-.5,SS(.95,2,t)),0,'herida');
 else if(t<4.1){const k=SS(1.9,4.2,t),a=GI*k;const q=[Math.sin(DI+a),Math.cos(DI+a)],D=LP(3.1,3.3,k)+.3*Math.sin(t*3);b.x=s.x+q[0]*D;b.z=s.z+q[1]*D;b.c='anda';b.v=1.6;b.g=DI+a+Math.PI-1.05*(1-SS(3.5,4.1,t));b.y=0}
 else if(t<6.0){const k=SS(4.1,4.55,t),a=GI;const D=LP(3.3,1.0,k);b.x=s.x+Math.sin(DI+a)*D;b.z=s.z+Math.cos(DI+a)*D;b.g=DI+a+Math.PI;b.c='muerde';b.v=0;b.y=.35*Math.sin(Math.PI*k)}
 else if(t<6.9){const a=GI,D=LP(1.0,2.6,SS(6,6.6,t));b.x=s.x+Math.sin(DI+a)*D;b.z=s.z+Math.cos(DI+a)*D;b.c='herida'}
 else{const a=GI,D=2.6+(t-6.9)*7;b.x=s.x+Math.sin(DI+a)*D;b.z=s.z+Math.cos(DI+a)*D;b.g=DI+a;b.c='huye';b.v=7.6}
 B.pon(dt,b.c,{v:b.v,x:b.x,y:ALT(b.x,b.z)+b.y,z:b.z,g:b.g,funde:.12});B.ve(true);
 // ---- él ----
 hace('t1',t,.35,()=>c.haz('tajo1',{ritmo:1.25,rumbo:DI}));hace('g1',t,.95,()=>chispa(N,40));
 hace('t2',t,2.3,()=>c.haz('tajo2',{ritmo:1.0,rumbo:DI-.6}));
 hace('cae',t,4.45,()=>c.haz('cae',{ritmo:1.5,alto:true,rumbo:DI+GI}));
 hace('g3',t,6.0,()=>chispa(N,60));
 hace('lev',t,6.7,()=>c.haz('levanta',{ritmo:2.0,desde:1.0}));chi.paso(dt);return{}},
cam(t,c,N){const P=N.cap.P,s=P.s,A=P.lu.A,h=P.mano_('R',new TT.Vector3()),K=P.E_.C;
 // la antorcha, en el puño derecho, a lo largo del antebrazo
 const X=s.c.X,e=J['lowerarm01.R']*3,w=J['wrist.R']*3,d=new TT.Vector3(X[w]-X[e],X[w+1]-X[e+1],X[w+2]-X[e+2]).normalize();const u=d.multiplyScalar(.95).add(new TT.Vector3(0,.55,0)).normalize();dir.lerp(u,.6).normalize();A.position.copy(h).addScaledVector(dir,-.06);qA.setFromUnitVectors(new TT.Vector3(0,1,0),dir);A.quaternion.copy(qA);P.lu.pon(P.N.t,{q:70,ra:.2,vx:0,vz:0,queda:1});
 const T=(a,dd,hh,mx,my,mz,f)=>{const x=s.x+Math.sin(DI+a)*dd,z=s.z+Math.cos(DI+a)*dd;c.position.set(x,Math.max(ALT(x,z)+hh,ALT(x,z)+.15),z);c.fov=f;c.up.set(0,1,0);c.lookAt(mx,my,mz)};const y=s.y,md=(k,al)=>[LP(s.x,b.x,k),y+al,LP(s.z,b.z,k)];
 const at=Math.PI+GI;
 if(t<1.7)T(LP(2.62,2.75,t/1.7),LP(2.9,2.5,t/1.7),LP(1.2,1.35,t/1.7),...md(.6,1.0),44);
 else if(t<4.05)T(LP(2.15,2.35,SS(1.7,4.05,t)),4.1,.6,...md(.5,.85),38);
 else if(t<6.1)T(at+.5,LP(3.2,2.7,SS(4.05,6,t)),.38,...md(.55,.72),44);
 else T(LP(at-.55,at-.4,SS(6.1,8.6,t)),4.4,1.3,...md(.3,.8),40);
 const g=[.95,4.6,6.0].reduce((m,q)=>t>q&&t<q+.45?Math.max(m,1-(t-q)/.45):m,0);c.rotateZ(.035*g*Math.sin(t*70));c.rotateX(.03*g*Math.sin(t*61));MANO(c,t*2.2,2.2)},foco:(t,N)=>N.cap.foco()};
const chispa=(N,n)=>{const A=N.cap.P.lu.punta;chi.lanza(A.x,A.y,A.z,{n,v:2.6,arriba:1.8,ab:.08})};
