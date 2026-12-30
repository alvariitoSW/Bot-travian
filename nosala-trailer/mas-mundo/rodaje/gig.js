// El hijo del mar: la loma con tormenta, el gigante ciego contra el mar y los relámpagos.
let SX=-16.5,SZ=-31,GX=-7.5,GZ=-28,hz={},ra=0;const hace=(n,t,at,f)=>{if(t>=at&&!hz[n]){hz[n]=1;f()}};
window.TOMA={d:15,pre:1.5,async ini(N){await listo();N.cap.P.empieza(5,{sentado:false});N.cap.P.s.pon(SX,SZ,Math.atan2(GX-SX,GZ-SZ));const I=await mod('isla.js');console.log('bordes',I.borde(SX,SZ),I.borde(GX,GZ),'alt',ALT(SX,SZ),ALT(GX,GZ))},
paso(t,dt,N){const P=N.cap.P,C=P.N.c,Q=N.cap.cielo,g=Math.atan2(SX-GX,SZ-GZ);if(!C.fij){C.fij=1}
 if(t<4.4)Object.assign(C,{x:GX,z:GZ,g:g+LP(.9,.35,SS(0,4,t)),v:0,acto:'oye',at:.1+Math.max(0,t)*.3,clip:'oye',hum:'ronda',alarma:0});
 hace('ruge',t,4.4,()=>Object.assign(C,{acto:'ruge',at:0,hecho:true,clip:'ruge',hum:'ronda'}));
 if(t>=4.4&&t<7.4)Object.assign(C,{x:GX,z:GZ,g:g+.15,v:0,acto:'ruge',at:t-4.4,clip:'ruge'});
 if(t>=7.4){const k=(t-7.4);Object.assign(C,{x:GX+Math.sin(g)*k*1.25,z:GZ+Math.cos(g)*k*1.25,g,v:1.25,acto:null,clip:'tantea'})}
 for(const[a,f,r]of[[.15,1.2,.25],[2.6,1,-.2],[4.9,1.5,.05],[8.0,1.1,.3],[10.6,1.4,-.1],[13.2,1.2,.2]])hace('r'+a,t,a,()=>Q.rayo({rumbo:Math.atan2(GX-SX,GZ-SZ)+r,lejos:420,f,ab:.12}));
 C.dato=C.dato||{};if(t<8)P.s.encara=Math.atan2(GX-SX,GZ-SZ);P.N.j.vida=3;P.N.fin=null;return t>8&&t<13?{ox:Math.sin(g),oz:Math.cos(g)}:{}},
cam(t,c,N){const P=N.cap.P,s=P.s,C=P.N.c,a=Math.atan2(SX-GX,SZ-GZ);
 if(t<7.4){const k=SS(-.5,7.4,t);const d=LP(4.4,3.2,k),x=s.x+Math.sin(a+.16)*d,z=s.z+Math.cos(a+.16)*d;c.position.set(x,Math.max(ALT(x,z)+.35,s.y+.5),z);c.fov=LP(40,34,k);c.up.set(0,1,0);c.lookAt(LP(s.x,GX,.8),ALT(GX,GZ)+2.9,LP(s.z,GZ,.8))}
 else{const k=SS(7.4,15,t),g=a;const x=C.x+Math.sin(g-.55)*LP(6.8,4.6,k),z=C.z+Math.cos(g-.55)*LP(6.8,4.6,k);c.position.set(x,ALT(x,z)+.6,z);c.fov=46;c.up.set(0,1,0);c.lookAt(C.x,ALT(C.x,C.z)+LP(2.9,3.3,k),C.z)}
 MANO(c,t*1.6,1.6)},foco:(t,N)=>N.cap.foco()};
