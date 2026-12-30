// Un minuto al timón: el barco pesa pero obedece, cada ola se juzga por cómo la tomas, y la tormenta de siempre no cambia. En Node, sin dibujar.
import fs from 'fs';import crypto from 'crypto';import {travesia,MANOS,OLAS,falta,mar,FIN,GR,ang} from '../nosala/timon-reglas.js';
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++},azar=s=>{let x=(s*48271)%2147483647||1;return()=>(x=x*16807%2147483647)/2147483647},abs=Math.abs;
const juega=(m,s,dt=1/30)=>{const a=azar(s),S=travesia({azar:a}),f=m(a);while(!S.fin)S.paso(dt,f(S));return S},N=80,serie=m=>{const L=Array.from({length:N},(_,i)=>juega(m,i*7919+11)),k=L.map(S=>S.fardos.reduce((a,b)=>a+b));return{L,k,media:k.reduce((a,b)=>a+b)/N,min:Math.min(...k),max:Math.max(...k)}};
const b=serie(()=>MANOS.buena()),n=serie(MANOS.nada),l=serie(MANOS.loca),ob=serie(MANOS.obediente()),ol=serie(MANOS.obediente(1.4)),p=serie(MANOS.nueva),di=(q,o)=>console.log(`     ${q}: ${o.media.toFixed(2)} fardos de media; por ola ${[0,1,2].map(i=>(o.L.filter(S=>S.fardos[i]).length/N*100|0)+' %').join(', ')}; ángulos ${[0,1,2].map(i=>(o.L.reduce((a,S)=>a+S.olas[i].grados,0)/N|0)+'°').join(', ')}`);
di('mano buena',b);di('sin tocar nada',n);di('a lo loco',l);di('primera vez',p);di('hace lo que dice el letrero',ob);di('lo mismo, muy lento',ol);
vale(b.min===3,`con mano buena se salvan los tres, siempre (lo peor, ${b.min})`);vale(n.max<=1,`sin tocar nada se pierden al menos dos, siempre (lo mejor, salva ${n.max})`);
vale(l.media>n.media&&l.media<2,`a lo loco, entre medias (${l.media.toFixed(2)})`);vale(p.media>l.media&&p.media>=1.5&&p.media<3,`quien lo coge por primera vez salva algo y puede mejorar (${p.media.toFixed(2)})`);
vale(ob.min>=2&&ob.media>=2.8,`quien hace lo que dice el letrero, y nada más, no pierde (${ob.media.toFixed(2)}; lo peor, ${ob.min})`);vale(ol.media>=2.3,`ni siendo muy lento (${ol.media.toFixed(2)})`);
{// remar sin parar desde el aviso no puede estropear lo que se hace bien con el timón
 const r=serie(()=>{const f=MANOS.obediente()();return S=>({timon:f(S).timon,rema:!!S.ola})});di('letrero y remar sin parar',r);vale(r.media>=2.8,`remar de más no castiga a quien gira (${r.media.toFixed(2)})`);
 const q=serie(()=>{const f=MANOS.obediente()();return S=>({timon:f(S).timon,rema:true})});di('letrero y remar toda la partida',q);vale(q.media>=2.8,`ni remar la partida entera (${q.media.toFixed(2)})`);
 // en la segunda, el timón solo basta si se empieza pronto
 const s=serie(()=>{const f=MANOS.obediente(.5)();return S=>({timon:f(S).timon})});di('letrero sin remar',s);vale(s.L.filter(S=>S.fardos[1]).length>=N*.6,'en la segunda, el timón solo basta si se empieza pronto');
 vale(l.L.concat(n.L,p.L).every(S=>S.olas.every(o=>o.bien===!o.causa)),'cada fallo dice por qué')}
// ---- pesa: tarda en obedecer, y remando obedece más ----
const vira=r=>{const S=travesia({azar:()=>0});for(let i=0;i<120;i++)S.paso(1/60,{rema:r});const g0=S.g,G=[];for(let i=0;i<300;i++){S.paso(1/60,{timon:1,rema:r});G.push((g0-S.g)*GR)}return{G,S}},a=vira(false),r=vira(true);
vale(a.G[29]<1.2,`medio segundo después apenas se ha movido (${a.G[29].toFixed(1)}°)`);vale(a.G[299]>14,`a los cinco segundos sí (${a.G[299].toFixed(0)}°)`);vale(r.G[299]>a.G[299]*1.35,`y remando, bastante más (${r.G[299].toFixed(0)}°)`);vale(a.S.g<0,'timón a la derecha, proa a la derecha');
{const S=vira(true).S,w=abs(S.w);for(let i=0;i<30;i++)S.paso(1/60,{});vale(abs(S.w)>w*.5,'al soltar, sigue girando un rato')}
{const S=travesia({azar:()=>.3});for(let i=0;i<60*14;i++)S.paso(1/60,{rema:true});let c=S.cansado,z=0;for(let i=0;i<60*4;i++){S.paso(1/60,{rema:true});c||=S.cansado}vale(c,'si se abusa, se cansan')}
// ---- el guion ----
vale(FIN>=60&&FIN<=80,`dura ${FIN} s`);vale(mar(5)<.12&&mar(9)<.12,'empieza en calma');vale(OLAS.every(o=>o.llega-o.aviso>=9),'cada ola se avisa con nueve segundos o más');vale(OLAS[1].viene>60,'la segunda viene de babor');
{let u=1e9,s=true;for(let t=50;t<FIN;t+=.05){const d=falta(OLAS[2],t);if(d>u+1e-9)s=false;u=d}vale(s&&u>0,'la última llega y no pasa: te quedas arriba')}
vale(b.L.every(S=>S.olas.length===3)&&n.L.every(S=>S.fin),'nunca se pierde la partida: siempre se llega al final con las tres');
{const x=juega(()=>MANOS.buena(),5,1/60),y=juega(()=>MANOS.buena(),5,1/20);vale(x.fardos.join()===y.fardos.join(),'sale lo mismo a 60 que a 20 imágenes por segundo')}
// ---- la tormenta de siempre ----
{const B=fs.readFileSync(new URL('../nosala/barco.js',import.meta.url),'utf8'),V=[["boga=null}={}",'sin pedirla, no hay boga'],['dG:{value:new T.Vector2(...VIE)}','la ola suelta va con el viento'],['rumbo:0,navega:false,fanal:[0,4.15,-12.55]','la proa a +z, el fanal en su sitio'],['raiz=.60,pie=[.12,.60],mano=[.80,.52],codo=-.75','los diez remeros, en su postura']];for(const[c,t]of V)vale(B.includes(c),'la tormenta: '+t);
 const Q=fs.readFileSync(new URL('../nosala/tormenta.js',import.meta.url),'utf8');vale(!/rumbo=|navega|\bdG\b|boga/.test(Q),'la tormenta no usa nada de lo nuevo')}
console.log(mal?`${mal} mal`:'TODO BIEN');process.exit(mal?1:0);
