// Las pistas llegan a tiempo y se van: salen si te paras o si la cosa sigue a mano, se quitan en cuanto dejan de ser verdad y no vuelven cuando ya lo has hecho. Corre en Node, sin dibujar.
import {pistas,aprende,PISTA as K} from '../nosala/pistas.js';import fs from 'fs';
const DT=1/60;let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++},R2=v=>v.toFixed(2);
const mesa=(o={})=>{const m={tx:'',t:0,v:0,visto:{},L:[],...o};m.P=pistas({di:t=>{m.tx=t;m.L.push([m.t,t])},visto:()=>m.visto,vel:()=>m.v});/** s segundos; f se llama en cada cuadro */m.va=(s,f,dt=DT)=>{for(let i=0;i<Math.round(s/dt);i++){m.t+=dt;m.P.paso(dt);f?.(m)}};return m},coge=m=>m.P.pide('coge','Toca lo que brilla.');
{const m=mesa({v:1.5});m.va(.4,coge);vale(!m.tx,'de paso, y a mano menos de medio segundo: no sale nada');m.va(1);vale(!m.tx,'   ni después')}
{const m=mesa({v:1.5});m.va(.6,coge);vale(!!m.tx,'medio segundo a su alcance: sale, aunque se vaya andando')}
{const m=mesa({v:.3});m.va(DT*2,coge);vale(!!m.tx,'despacio, o parado delante: sale al momento')}
for(const dt of[1/60,1/30,1/20]){const m=mesa();m.va(1,coge,dt);const a=m.t;let q=null;for(let i=0;i<60&&q===null;i++){m.va(dt,null,dt);if(!m.tx)q=m.t-a}vale(q!==null&&q<=.151,`a ${Math.round(1/dt)} imágenes por segundo, al alejarse se quita en ${R2(q??9)} s (y 0,15 de fundido)`)}
{const m=mesa();m.va(1,coge);m.va(.04);m.va(.5,coge);vale(m.L.length===1&&m.tx,'un parpadeo de dos o tres cuadros no la quita ni la repite')}
{const m=mesa();m.va(1,coge);m.va(.5);vale(!m.visto.coge,'la que se quitó sin tiempo de leerla no se da por sabida');m.va(2,coge);vale(!m.tx,'   y no parpadea: espera un poco');m.va(3,coge);vale(!!m.tx,'   y vuelve cuando la cosa está otra vez a mano')}
{const m=mesa();let si=false;const f=()=>m.P.pide('bebe','Agua dulce.','',null,()=>si);const g=()=>m.P.pide('bebe','Agua dulce.',null,()=>si);m.va(1,g);si=true;m.va(DT*2,g);vale(!m.tx&&m.visto.bebe,'al hacerlo se va, y queda sabida');m.va(20,g);vale(m.L.length===2,'   y no vuelve')}
{const m=mesa();m.va(1,()=>m.P.pide('corre','Corre.',null,()=>true));vale(!m.L.length&&m.visto.corre,'a quien ya lo hace, ni se le dice')}
{const m=mesa();m.va(1,coge);aprende({aprende:k=>m.P.aprende(k==='o_coge'?'coge':k)},[{t:'coge'}]);vale(!m.tx&&m.visto.coge,'coger la cosa la da por sabida y la quita')}
{const m=mesa(),f=()=>m.P.pide('sube','Un camino.',()=>true);m.va(120,f);vale(m.L.filter(q=>q[1]).length===1,'la que solo cuenta algo, leída una vez, no se repite');const x=m.L.find(q=>!q[1]);vale(Math.abs(x[0]-m.L[0][0]-K.dura)<.05,`   y dura lo de siempre (${R2(x[0]-m.L[0][0])} s)`)}
{const m=mesa(),f=()=>m.P.pide('tira','Mantén y suelta.',null,()=>false);m.va(300,f);const s=m.L.filter(q=>q[1]);vale(s.length===2&&s[1][0]-s[0][0]>40,'la que pide hacer algo y no se hace vuelve una sola vez, y mucho después')}
{const m=mesa();let g=1;m.va(1,()=>m.P.pide('agacha','Agáchate.',()=>g));g=0;m.va(DT);vale(!m.tx,'con su «vale», se quita al cuadro siguiente');const a=m.t;let b=null;m.va(3,()=>{if(m.P.pide('otra','Otra.')&&b===null)b=m.t-a});vale(b>.9&&b<1.1,`   y deja un segundo limpio antes de la siguiente (${R2(b??9)} s)`)}
{const m=mesa();m.va(.5,()=>{m.P.pide('a','A.',()=>true);m.P.pide('b','B.',()=>true)});vale(m.tx==='A.','nunca dos a la vez: manda la primera');m.P.calla(9);m.P.fuera();m.va(8,()=>m.P.pide('c','C.'));vale(!m.visto.c&&m.tx!=='C.','   y cuando habla la historia, esperan')}
{// que ninguna se quede sin su regla, y que no haya más de las que había
 const n=s=>new Set([...s.matchAll(/(?:X\.pista|\bpista|\bp)\('([a-z_0-9]+)'/g)].map(q=>q[1])).size,lee=f=>fs.readFileSync(new URL('../nosala/'+f,import.meta.url),'utf8');const c={'cap-orilla.js':18,'cap-tarde.js':8,'cap-vivir.js':19,'cap-noche.js':18},h=Object.keys(c).map(f=>[f,n(lee(f))]);vale(h.every(([f,k])=>k<=c[f]),'ni una pista más de las que había: '+h.map(q=>q.join(' ')).join(' · '))}
console.log(mal?`\n${mal} mal`:'\ntodo bien');process.exit(mal?1:0);
