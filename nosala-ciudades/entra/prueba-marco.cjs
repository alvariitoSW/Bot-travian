// dentro de un marco, como en El taller: mandos, señalar, alejarse y volver al punto
module.exports=async p=>{const w=m=>p.waitForTimeout(m),v=p.frames()[1],env=m=>p.evaluate(m=>document.getElementById('v').contentWindow.postMessage(m,'*'),m);await v.waitForFunction('window.listo');await w(500);
console.log('primeros',await p.evaluate(()=>JSON.stringify(R.map(r=>({...r,foto:0})))));
await v.evaluate(()=>E.mira(2.3,.1));await w(200);await v.tap('#bse');await p.touchscreen.tap(120,200);await w(900);const s=await p.evaluate(()=>R.find(r=>r.tipo==='taller-senal'));console.log('señal',s?.parte,JSON.stringify(s?.camara));
await p.screenshot({path:__dirname+'/m1.png'});await env({tipo:'taller-quitar'});await v.evaluate(()=>{E.mira(0,0);E.ve(16)});for(let i=0;i<80;i++){await w(250);if(await v.evaluate(()=>!E.B&&!E.ruta.length))break}
await env({tipo:'taller-ver',movimiento:'monte-partido',camara:s.camara,x:s.x,y:s.y,z:s.z});await w(3000);console.log('vuelve',await v.evaluate(()=>JSON.stringify({n:E.A.i,cam:E.c})));await p.screenshot({path:__dirname+'/m2.png'})}
