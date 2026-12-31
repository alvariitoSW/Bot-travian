// vista desde arriba: foto, y altura de lo que hay sobre el suelo (para saber por dónde se anda)
import {abre} from './srv.mjs';import fs from 'node:fs';const t0=Date.now(),{p,cierra}=await abre(1000,'800'),X0=440,Z0=-25,L=130,N=520;
const r=await p.evaluate(([X0,Z0,L,N])=>{const T=M.T;M.cam.fov=60;M.cam.position.set(X0+L/2,75,Z0+L/2);M.cam.lookAt(X0+L/2+.01,0,Z0+L/2);M.cam.near=.12;M.cam.far=3500;M.cam.updateProjectionMatrix();GRK.pon();M.foto(5);
 const c=new T.OrthographicCamera(-L/2,L/2,L/2,-L/2,1,200);c.position.set(X0+L/2,120,Z0+L/2);c.up.set(0,0,-1);c.lookAt(X0+L/2,0,Z0+L/2);c.updateMatrixWorld();const d=HONDO(N,N,c),h=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const y=120-(1+d[(N-1-j)*N+i]*199),x=X0+(i+.5)*L/N,z=Z0+(j+.5)*L/N;h.push(+(y-M.alt(x,z)).toFixed(2),+M.alt(x,z).toFixed(2))}
 M.r.render(M.e,c);return{h,img:M.r.domElement.toDataURL('image/jpeg',.85)}},[X0,Z0,L,N]);
fs.writeFileSync('planta.json',JSON.stringify({X0,Z0,L,N,h:r.h}));fs.writeFileSync('planta.jpg',Buffer.from(r.img.split(',')[1],'base64'));console.log((Date.now()-t0)/1000);await cierra();
