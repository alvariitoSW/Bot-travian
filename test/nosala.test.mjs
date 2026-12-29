// Nosala, etapa 1: los pies no patinan, el agua frena, los obstáculos paran y la marea cubre y descubre el barco. Sin pantalla.
import fs from 'fs';import {alt,ALTA,BAJA} from '../nosala/terreno.js';import {caminante} from '../nosala/andar.js';
let mal=0;const di=(ok,t)=>{console.log((ok?'bien ':'MAL ')+t);if(!ok)mal++};
const A=new URL('../nosala/datos/',import.meta.url),ind=JSON.parse(fs.readFileSync(new URL('indice.json',A))),bf=fs.readFileSync(new URL('mundo.bin',A)),bin=bf.buffer.slice(bf.byteOffset,bf.byteOffset+bf.length);
const h2=v=>{const s=v&32768?-1:1,e=v>>10&31,m=v&1023;return s*(e?2**(e-15)*(1+m/1024):2**-14*m/1024)},nh=ind.huesos.length;
const clips={};for(const[k,a]of Object.entries(ind.a))clips[k]={n:a.n,fps:a.fps,v:a.v,dur:a.n/a.fps,perfil:a.perfil,M:Float32Array.from(new Uint16Array(bin,a.k,a.n*nh*12),h2)};
const D={ind,clips},libre={ocupa:()=>false};
// el tobillo en el mundo, con la misma mezcla que hace el dibujo
const pie=(s,l)=>{const h=ind.huesos.indexOf('foot.'+l),J=ind.junta[h],m=new Float64Array(12);let t=0;for(const k in s.w)t+=s.w[k];for(const k in s.w){if(s.w[k]<=.001)continue;const c=clips[k],f=((s.f[k]%1)+1)%1*c.n,i=Math.floor(f)%c.n,j=(i+1)%c.n,u=f-Math.floor(f);for(let q=0;q<12;q++)m[q]+=s.w[k]/t*((1-u)*c.M[(i*nh+h)*12+q]+u*c.M[(j*nh+h)*12+q])}
 const p=[0,1,2].map(r=>m[r*4]*J[0]+m[r*4+1]*J[1]+m[r*4+2]*J[2]+m[r*4+3]),c=Math.cos(s.g),e=Math.sin(s.g);return[s.x+p[0]*c+p[2]*e,p[1],s.z-p[0]*e+p[2]*c]};
// lo que se desliza el tobillo mientras ese pie está abajo del todo (a menos de «alto» de su punto más bajo)
const patina=(corre,alto)=>{const s=caminante(D,libre,{x:0,z:2,g:Math.PI/2}),dt=1/60;for(let i=0;i<120;i++)s.paso(dt,1,0,corre,-9);s.x=-25;const F={L:[],R:[]};for(let i=0;i<360;i++){s.paso(dt,1,0,corre,-9);for(const l of'LR')F[l].push(pie(s,l))}
 const des=[];for(const l of'LR'){const bajo=Math.min(...F[l].map(p=>p[1]))+alto;let e=null;for(const p of F[l]){if(p[1]<bajo){e??=[p[0],p[0]];e[0]=Math.min(e[0],p[0]);e[1]=Math.max(e[1],p[0])}else if(e){des.push(e[1]-e[0]);e=null}}}return des};
const med=a=>a.reduce((x,y)=>x+y,0)/a.length,w=med(patina(false,.012))*100,r=med(patina(true,.03))*100;
di(w<4,`al andar el pie apoyado se desliza ${w.toFixed(1)} cm (tope 4)`);di(r<14,`al correr se desliza ${r.toFixed(1)} cm (tope 14)`);
{const s=caminante(D,libre,{x:0,z:0,g:Math.PI});for(let i=0;i<1500;i++)s.paso(1/60,0,-1,true,-.5);const h=-.5-alt(s.x,s.z);di(h>.7&&h<1.3,`el agua lo para cuando le llega a ${h.toFixed(2)} m`)}
{const muro={ocupa:(x,z)=>z<-3},s=caminante(D,muro,{x:0,z:0,g:Math.PI});for(let i=0;i<300;i++)s.paso(1/60,0,-1,true,-9);di(s.z>=-3.01,'no atraviesa las cosas');for(let i=0;i<120;i++)s.paso(1/60,1,-1,false,-9);di(s.x>.6,'resbala a lo largo de ellas')}
{const muro={ocupa:(x,z)=>z<-3},s=caminante(D,muro,{x:0,z:0,g:Math.PI});for(let i=0;i<300;i++)s.paso(1/60,0,-1,true,-9);di(s.w.quieto>.9,'de frente contra algo, las piernas se paran')}
{const s=caminante(D,libre,{x:0,z:0,g:0});let n=0;while(s.v<1.2&&n<60){s.paso(1/60,0,1,false,-9);n++}di(n<18,`arranca en ${Math.round(n/.06)} ms`);n=0;while(s.v>.05&&n<60){s.paso(1/60,0,0,false,-9);n++}di(n<15,`para en ${Math.round(n/.06)} ms`)}
{const b=alt(5,-24.5);di(b>BAJA+.2&&b<ALTA-1.2,'la marea descubre el barco y lo vuelve a tapar');di(alt(.75,6)>ALTA+.4,'la marea alta no llega a la hoguera')}
process.exit(mal?1:0);
