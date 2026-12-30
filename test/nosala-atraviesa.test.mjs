// Con la malla de verdad, vestida cuadro a cuadro: al coger algo el brazo no cruza la pierna y la capa vuelve a la espalda, andando ningún dedo atraviesa la capa,
// parado y colgando la mano no se hunde en la falda, y al secarse la frente la mano la toca. Corre en Node, sin dibujar.
import fs from 'fs';import {bancoDe} from '../nosala/mov.js';import {caminante} from '../nosala/andar.js';import {usa} from '../nosala/terreno.js';import {J} from '../nosala/cuerpo.js';import {ropero} from './nosala-mallas.mjs';
const D=new URL('../nosala/datos/',import.meta.url),lee=async f=>{const b=fs.readFileSync(new URL(f,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},DT=1/60;
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++};usa(()=>0);const B=await bancoDe(lee,JSON.parse(fs.readFileSync(new URL('indice.json',D))).huesos,['coge','tira','cae','levanta','sienta','alza','arrastra']);
const nuevo=(o={})=>caminante(B,{ocupa:()=>false,fuera:()=>false},{x:0,z:0,g:0,armado:false,tela:false,...o}),LADO={L:'izquierda',R:'derecha'};
{// al secarse la frente, la mano la toca de verdad y no se mete en la cabeza
 for(const l of['L','R']){const s=nuevo(),G=s.ge,V=ropero();let to=0,de=0,al=9;for(let i=0;i<120;i++){G.viT=9;G.reT=9;s.paso(DT,0,0,0,-9);V.paso(s.c,DT)}G.vi_={q:'frente',l,u:0,k:1};for(let i=0;i<190;i++){G.reT=9;G.viT=9;s.paso(DT,0,0,0,-9);V.paso(s.c,DT);if(i%6||i<48||i>132)continue;const m=V.cara(l);de=Math.max(de,m.dentro);if(i>=66&&i<=108){to=Math.max(to,m.toca);al=Math.min(al,s.c.X[J['wrist.'+l]*3+1]-s.c.X[J.head*3+1])}}
  vale(to<.9&&de<2.2&&al>-.03,`secarse la frente, ${LADO[l]}: la mano la toca (a ${to.toFixed(1)} cm como mucho), por encima de los ojos, y no se mete (${de.toFixed(1)} cm)`)}}
{// al coger algo del suelo, el brazo que no coge no cruza la pierna, y la capa vuelve a la espalda
 let pi=0,te=0,ar=0,cu=0;for(let n=0;n<4;n++){const s=nuevo({g:n*1.5,tela:true}),V=ropero();s.c.vie=[-2,1];for(let i=0;i<100+n*17;i++){s.paso(DT,0,0,0,-9);V.paso(s.c,DT)}s.c.haz('coge',{ritmo:1.2,rumbo:s.c.g});for(let i=0;i<150;i++){s.paso(DT,0,0,0,-9);V.paso(s.c,DT);if(i>=84&&i%12===0)ar=Math.max(ar,V.arriba(s));if(i<15||i>75||i%4)continue;const m=V.brazo('L');if(m.pierna>pi){pi=m.pierna;cu=i*DT}te=Math.max(te,m.tela)}}
 vale(pi<1&&te<2,`al coger algo, el brazo izquierdo no se mete en la pierna (${pi.toFixed(1)} cm${pi?' a los '+cu.toFixed(1)+' s':''}) ni en la falda (${te.toFixed(1)} cm)`);vale(ar<16,`   y la capa vuelve a la espalda (lo más, ${ar.toFixed(0)} de cada 100 por encima de los hombros)`)}
{// andando, ningún dedo asoma por la capa
 const s=nuevo({tela:true}),V=ropero(),o={L:0,R:0};let n=0;for(let i=0;i<30*60;i++){const a=.35*Math.sin(i/60*.7);s.paso(DT,Math.sin(a),Math.cos(a),0,-9);V.paso(s.c,DT);if(i<60||i%5)continue;n++;for(const l of['L','R'])if(V.capa(s,l)>6)o[l]++}
 vale(Math.max(o.L,o.R)/n<=.02,`andando 30 segundos, los dedos no atraviesan la capa (izquierda, ${(o.L/n*100).toFixed(1)} de cada 100 momentos; derecha, ${(o.R/n*100).toFixed(1)})`)}
{// un minuto parado, con sus gestos: la mano que cuelga no se queda dentro de la falda
 const s=nuevo(),V=ropero(),o={L:[],R:[]};for(let i=0;i<60*60;i++){s.paso(DT,0,0,0,-9);V.paso(s.c,DT);if(i<120||i%30)continue;for(const l of['L','R'])o[l].push(V.brazo(l).tela)}
 for(const l of['L','R']){const n=o[l].filter(x=>x>3).length/o[l].length;vale(n<=.05,`parado un minuto, ${LADO[l]}: la mano no se hunde en la falda (más de 3 cm, en ${(n*100).toFixed(0)} de cada 100 momentos; lo más, ${Math.max(...o[l]).toFixed(1)} cm)`)}}
if(mal){console.log(mal+' cosas mal');process.exit(1)}console.log('todo bien');
