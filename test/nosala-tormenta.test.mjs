// La noche del Ciego con tormenta: el trueno es la ayuda y no un regalo, y el rayo no hace daño a nadie. En Node, sin dibujar.
import {mundo,juega,BOTS} from './util/nosala-bots.mjs';import {tapa,alRaso,reloj,destello,DURA,ENTRE_RAYOS} from '../nosala/cielo-reglas.js';
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++},{hypot,atan2,min,max}=Math;
const azar=s=>{let x=(s*48271)%2147483647||1;return()=>(x=x*16807%2147483647)/2147483647};
const cielo=s=>{const R=reloj(azar(s));return{paso:dt=>R.paso(dt),tapa:()=>tapa(1,R.trueno),trueno:()=>R.trueno,agua:(x,z)=>alRaso(hypot(x-mundo.ARB[0],z-mundo.ARB[1]))}};
// quien ha entendido la noche: agachado y quieto cuando él escucha, y a correr solo mientras truena
const trueno=(N,m,e)=>{const d=hypot(N.c.x-e.x,N.c.z-e.z),C=N.c,u=m.Q.trueno(),si=u>=0&&u<DURA-.5,b=BOTS['escondite inglés'](N,m,e);return si&&(d>7&&b.a!==undefined||(C.acto==='oye'||C.acto==='pregunta')&&d>9)?BOTS['corre a lo loco'](N,m,e):b};
const vivo=(f,n=60)=>{let k=0,t=0;for(let s=1;s<=n;s++){const Q=cielo(s);let a=0;const{N}=juega((N,m,e)=>{m.Q=Q;Q.paso(N.t-a);a=N.t;return f(N,m,e)},s*7919,{n:{cielo:Q,dureza:1.15}});if(N.fin&&N.fin!=='muere')k++;t+=N.t}return[k/n,t/n]};
const pc=x=>(x*100|0)+' %';
{const[tr,te]=vivo(trueno),[lo]=vivo(BOTS['corre a lo loco'],120),[es]=vivo(BOTS['esprinta a lo loco'],120),[an]=vivo(BOTS['anda sin mirar']);
 vale(tr>=.8,`quien se mueve con el trueno, sale (${pc(tr)}, mínimo 80)`);vale(te>90&&te<420,`y la noche le dura ${te|0} s (entre 90 y 420)`);
 vale(lo<.6,`correr a lo loco sigue saliendo mal (${pc(lo)}, tope 60)`);vale(es<.65,`y esprintar a lo loco no lo arregla (${pc(es)}, tope 65)`);vale(an<.6,`andar sin mirar, tampoco (${pc(an)}, tope 60)`)}
// el rayo y su trueno
{const R=reloj(azar(7)),L=[];let t=0;for(;t<600;t+=1/30)for(const e of R.paso(1/30))L.push([t,e.t,e.d]);const ra=L.filter(l=>l[1]==='rayo'),tr=L.filter(l=>l[1]==='trueno');
 const hue=ra.slice(1).map((r,i)=>r[0]-ra[i][0]);vale(min(...hue)>=ENTRE_RAYOS[0]-.1,`entre rayo y rayo hay al menos ${min(...hue).toFixed(1)} s`);vale(tr.length>=ra.length-1,'a cada rayo le sigue su trueno');
 const van=tr.map(([q,,d])=>q-ra.filter(r=>r[2]===d&&r[0]<=q).pop()[0]);vale(van.every(v=>v>.8&&v<3.2),`el trueno llega entre ${min(...van).toFixed(1)} y ${max(...van).toFixed(1)} s después de la luz: da tiempo a prepararse`)}
// una sola subida de luz por rayo (nada de parpadeos), y la versión suave no pasa de la mitad
for(const suave of[false,true]){let sube=0,v=0,pico=0,arriba=false;for(let t=-.1;t<4;t+=1/120){const n=destello(t,suave);if(n>v+.004&&!arriba){sube++;arriba=true}if(n<v-.0005)arriba=false;v=n;pico=max(pico,n)}vale(sube===1,`${suave?'suave: ':''}cada rayo es un solo destello (${sube})`);if(suave)vale(pico<.5,`y se queda en ${pico.toFixed(2)} de luz`)}
process.exit(mal?1:0);
