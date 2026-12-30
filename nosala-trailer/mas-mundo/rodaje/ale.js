// El rey, de espaldas, al borde del mundo y contra el sol. Nunca la cara ni la mano.
let X,Z,G=Math.atan2(-.47,-.86);window.TOMA={d:8,pre:2.5,async ini(N){await listo();const I=await mod('isla.js'),R=await mod('ropa.js'),lee=N.ctx.lee,s=N.cap.s;(await R.armario(N.M,lee)).viste(N.cap.C.so,R.LLEVA.barco);
 let b=[1e9];for(let x=-60;x<70;x+=1.5)for(let z=-112;z<30;z+=1.5){const d=I.borde(x,z);if(d<3||d>16||I.mata(x,z)>.45)continue;const y0=ALT(x,z),A=(f,l)=>ALT(x+Math.sin(G)*f+Math.cos(G)*l,z+Math.cos(G)*f-Math.sin(G)*l)-y0;
  const at=Math.max(...[-2,-3,-4,-5,-6].map(q=>A(q,0))),la=Math.max(...[-2.5,-1.2,1.2,2.5].map(q=>Math.abs(A(0,q)))),de=Math.max(...[2,4,7,12,20].map(q=>A(q,0))),la2=Math.max(...[-5,5,-8,8].map(q=>A(3,q)));const q=Math.max(0,at)*3+Math.max(0,la-.25)*3+Math.max(0,de+.1)*3+Math.max(0,la2-.3)+d*.05;if(q<b[0])b=[q,x,z]}[,X,Z]=b;console.log('borde',b.join());s.pon(X,Z,G)},
paso(t,dt,N){const s=N.cap.s;s.encara=G;s.mira=null;return{}},
cam(t,c,N){const s=N.cap.s,k=SS(0,8,t);TRAS(c,s,G+Math.PI+LP(.22,.0,k),LP(5.6,4.4,k),LP(.45,.55,k),[6,LP(2.0,2.2,k),LP(.8,.55,k)],36);MANO(c,t,.7)},foco:(t,N)=>N.cap.foco()};
