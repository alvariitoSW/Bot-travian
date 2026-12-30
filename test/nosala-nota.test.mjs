// «Esto no me gusta»: la nota del laboratorio se entiende sola, cabe donde tiene que caber y no deja pasar basura. Sin pantalla.
import {nota,vista,PARTES,PAPELES} from '../nosala/lab/nota.js';import {NJ} from '../nosala/cuerpo.js';
let mal=0;const di=(ok,t)=>{console.log((ok?'bien ':'MAL ')+t);if(!ok)mal++};
const X=k=>Float32Array.from({length:NJ*3},(_,i)=>i%3===1?1:(i*.01+k*.01)),cuadros=[-.2,-.1,0,.1].map((t,k)=>({t,X:X(k),G:new Float32Array(NJ*4),ys:0,g:0,...(t?{}:{excesos:[{q:'codo',l:'L',x:12}],choques:[{a:'La mano',b:'el muslo',h:.03}]})}));
const n=nota({id:'nota-1',gesto:'andar',titulo:'Andar',segundo:1.234,partes:['mano.R','inventada'],vista:'de frente',palabras:'No pesa\u0007 '+'x'.repeat(5000),cuadros,fecha:'2026-12-30'},'y'.repeat(60000));
di(n.partes.length===1&&n.parte==='La mano derecha','una parte que no existe no entra');di(!/[\u0000-\u0008]/.test(n.palabras)&&n.palabras.length<=1200,'las palabras llegan limpias y con tope');
di(n.encargo.length<=32000&&n.corto.length<=2500&&n.mesa.every(m=>m.texto.length<=2500),'cada texto cabe en HERACLEA, también con mucho escrito');di(n.mesa.length===Object.keys(PAPELES).length&&new Set(n.mesa.map(m=>m.texto)).size===n.mesa.length,'cada papel de la mesa recibe un texto distinto');
di(/El codo izquierdo dobla 12 grados de más/.test(n.encargo)&&/3 cm en el muslo/.test(n.encargo),'lleva los fallos medidos en ese momento');di(n.datos.filas.length===4&&n.segundo===1.2,'lleva los cuadros de alrededor');
di(vista(0,0)==='desde detrás'&&vista(Math.PI,0)==='de frente'&&/por su izquierda/.test(vista(-1.57,0))&&/por su derecha/.test(vista(1.57,0)),'dice desde dónde se miraba');di(Object.values(PARTES).every(p=>p[0]),'todas las partes tienen nombre');
process.exit(mal?1:0);
