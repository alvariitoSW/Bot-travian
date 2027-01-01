// Cuándo avisa El taller sin que nadie toque: node prueba/solo.mjs
import{cartero}from'../cartero.js';
const F=[],hace=h=>new Date(Date.now()-h*36e5).toISOString();globalThis.document={hidden:false};globalThis.innerWidth=390;
globalThis.window={claude:{use:async n=>n==='mcp'?{callTool:async(...a)=>{F.push(a)},listTools:async()=>({servers:[]})}:{doc:()=>({set:async()=>{}})}}};
const V=cartero({NOM:{}});await new Promise(r=>setTimeout(r,20));V.llega({id:'trig_x'});let mal=0;const es=async(t,quiero,dia,algo)=>{const b=await V.solo(dia,algo)===quiero;console.log((b?'bien ':'MAL  ')+t);if(!b)mal++};
await es('nunca sin un toque suyo que saliera bien',false,hace(3),true);V.sabe({cuando:hace(3)});await es('ni si el último falló',false,hace(3),true);
V.sabe({cuando:hace(3),via:'aviso'});await es('ni si nadie tiene nada',false,hace(3),false);await es('ni si se miró hace menos de una hora',false,hace(.5),true);document.hidden=true;await es('ni con la página escondida',false,hace(3),true);document.hidden=false;
await es('pasada la hora, sí',true,hace(3),true);await es('y una sola vez',false,hace(3),true);if(F.length!==1||'text'in F[0][2]){mal++;console.log('MAL  un aviso sin texto')}process.exit(mal?1:0);
