// «¿Quién hay ahí?»: la noche del Ciego, con su cuerpo y su loma. PL = plano
const SX=2,SZ=30,GX=-1.5,GZ=43;let hz={};const hace=(n,t,at,f)=>{if(t>=at&&!hz[n]){hz[n]=1;f()}};
const PLANOS={
 // de lejos, a tientas, llamando
 a:{d:13,s:[SX,SZ],g:t=>[LP(-9,-1.5,t/13),LP(49,43.5,t/13)],mv:'tantea',v:.75,cam(t,c,s,C){const a=Math.atan2(C.x-s.x,C.z-s.z)+Math.PI;TRAS(c,s,a-.28,LP(3.6,3.0,t/13),LP(1.0,.8,t/13),[6,1.35,.2],38)}},
 // él, en la hierba; el otro, detrás
b:{d:14,s:[SX,SZ],g:t=>[LP(-2,-1.2,t/14),LP(43,40.5,t/14)],mv:'tantea',v:.32,cam(t,c,s,C){const a=Math.atan2(C.x-s.x,C.z-s.z);TRAS(c,s,a+.55,LP(1.8,1.35,t/14),.72,[.12,.98,0],38)}},
 // se para y escucha
 c:{d:10,s:[SX,SZ],g:t=>[GX,GZ-3],gi:t=>LP(1.15,.05,SS(.3,2.6,t)),clip:'oye',cam(t,c,s,C){const a=C.g0,k=t/10;const x=C.x+Math.sin(a-.3)*LP(6.4,5.2,k),z=C.z+Math.cos(a-.3)*LP(6.4,5.2,k);c.position.set(x,ALT(x,z)+.75,z);c.fov=40;c.up.set(0,1,0);c.lookAt(C.x,ALT(C.x,C.z)+3.0,C.z)}},
 // se acerca con la mano por delante
 d:{d:11,s:[SX,SZ],g:t=>[LP(GX,.6,SS(1,11,t)),LP(GZ-3,35.6,SS(1,11,t))],mv:'tantea',v:.5,cam(t,c,s,C){const a=Math.atan2(C.x-s.x,C.z-s.z)+Math.PI;TRAS(c,s,a+.5,2.7,.75,[3.5,LP(1.7,2.3,t/11),-.6],42)}},
 // encima
 e:{d:15,s:[SX,SZ],g:t=>[.7,35.2],gi:t=>.1*Math.sin(t*.7),clip:'oye',cam(t,c,s,C){const a=C.g0,k=t/15,x=C.x+Math.sin(a+.42)*LP(4.4,3.3,k),z=C.z+Math.cos(a+.42)*LP(4.4,3.3,k);c.position.set(x,ALT(x,z)+LP(1.5,1.9,k),z);c.fov=38;c.up.set(0,1,0);c.lookAt(C.x+Math.sin(a)*.8,ALT(C.x,C.z)+3.5,C.z+Math.cos(a)*.8)}},
 // ruge
 f:{d:5,s:[SX,SZ],g:t=>[.7,35.2],clip:'ruge',cam(t,c,s,C){const a=Math.atan2(C.x-s.x,C.z-s.z)+Math.PI;TRAS(c,s,a-.4,2.3,.5,[4,LP(2.2,2.5,t/5),.3],46);const g=Math.max(0,1-t/3.5);c.rotateZ(.012*g*Math.sin(t*60));c.rotateX(.01*g*Math.sin(t*53))}}};
const L=PLANOS[PL];window.TOMA={d:L.d,pre:3,async ini(N){await listo();N.cap.P.empieza(5,{sentado:false});const s=N.cap.P.s;s.pon(...L.s,Math.atan2(GX-SX,GZ-SZ));N.cap.P.agacha?.(true);s.c.ges=null;N.cap.P.sit=null},
paso(t,dt,N){const P=N.cap.P,C=P.N.c,s=P.s,[x,z]=L.g(Math.max(0,t)),[x1,z1]=L.g(Math.max(0,t)+.1);P.N.j.vida=3;P.N.fin=null;P.N.j.caido=0;C.dato=C.dato||{};
 let g=Math.atan2(s.x-x,s.z-z);C.g0=g;if(L.mv&&Math.hypot(x1-x,z1-z)>.005)g=Math.atan2(x1-x,z1-z);g+=L.gi?L.gi(t):0;
 Object.assign(C,{x,z,g,hum:'ronda',alarma:0,v:L.mv?L.v:0});if(L.mv){C.acto=null;C.clip=L.mv}else{C.acto=L.clip;C.at=Math.max(0,t)*(L.clip==='oye'?.3:1)+.1;C.clip=L.clip;C.hecho=true}
 if(t<0){s.agach=true;const d=Math.atan2(x-s.x,z-s.z);return t>-2.2&&t<-.8?{ox:Math.sin(d),oz:Math.cos(d)}:{}}if(!hz.g){hz.g=1;console.log('SOL',s.c.ges,P.sit,P.N.t,s.x,s.z,s.g,s.c.g,s.agach,Math.atan2(x-s.x,z-s.z),JSON.stringify(Object.keys(s)))}return{}},
cam(t,c,N){if(!hz.l||t>5&&!hz.l2){hz[hz.l?'l2':'l']=1;const P=N.cap.P;console.log('POS',t.toFixed(2),P.s.x.toFixed(1),P.s.z.toFixed(1),P.s.agach,P.N.c.x.toFixed(1),P.N.c.z.toFixed(1),P.N.c.g.toFixed(2),P.N.c.g0.toFixed(2),ALT(P.s.x,P.s.z).toFixed(1),ALT(P.N.c.x,P.N.c.z).toFixed(1),P.N.c.clip,JSON.stringify(P.N.c.dato))}L.cam(t,c,N.cap.P.s,N.cap.P.N.c);MANO(c,t,1)},foco:(t,N)=>N.cap.foco()};
