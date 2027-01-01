// node prueba/avisos.mjs — al ponerse al día sola, la página avisa una vez y no cinco. Base y conector de mentira.
import {readFileSync} from 'node:fs';
const F=[],viejo={cuando:'2026-12-31T00:00:00Z',que:'Estado',via:'aviso'};let V;
globalThis.document={hidden:false};globalThis.innerWidth=390;
const llama=async()=>{F.push(Date.now());await new Promise(r=>setTimeout(r,80))};
globalThis.window={claude:{use:async n=>n==='mcp'?{listTools:async()=>({servers:[]}),callTool:llama}:{doc:()=>({set:async()=>{await new Promise(r=>setTimeout(r,20))}})}}};
const {cartero}=await import('data:text/javascript;base64,'+readFileSync(new URL('../cartero.js',import.meta.url)).toString('base64'));
V=cartero({NOM:{claude:'Claude'}});V.llega({id:'trig_prueba'});await new Promise(r=>setTimeout(r,60));
// cinco avisos seguidos de la base, todos con la salida de ayer, antes de que la de ahora se haya guardado
for(let i=0;i<5;i++){V.sabe({...viejo});V.solo('2026-12-31T00:00:00Z',true)}await new Promise(r=>setTimeout(r,250));
const bien=F.length===1;console.log((bien?'bien ':'MAL  ')+'avisos que salen: '+F.length);process.exit(bien?0:1);
