// Prueba del borrador aislado dentro de El taller (038):
//   node borrador.cjs <carpeta con borrador> [carpeta sin borrador] [carpeta de fotos]
// Demuestra: sin borrador no hay botón ni 404; con borrador sale «Probar lo nuevo», la franja superior, «Ver qué cambia» y «Volver»;
// dentro se manda un pedido, se puntúa y se borra, y en los datos de verdad no cambia ni una letra ni sale ninguna llamada; si falla el borrador, El taller sigue bien.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const W=path.resolve(process.argv[2]);
const W_SIN=process.argv[3]&&fs.existsSync(path.resolve(process.argv[3]))?path.resolve(process.argv[3]):'';
const FOTS=process.argv[4]?path.resolve(process.argv[4]):'';
if(FOTS)fs.mkdirSync(FOTS,{recursive:true});

const MIME={js:'text/javascript',mjs:'text/javascript',css:'text/css',html:'text/html',json:'application/json',webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp4:'video/mp4',glb:'model/gltf-binary',bin:'application/octet-stream'};

function montaSrv(dir,opts={}){
 const reqs=[],cuatro=[];
 const s=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);
  reqs.push({m:q.method,u,q:q.url});
  if(opts.rompeBorrador&&u==='/borrador/oficina.js'){r.writeHead(500);return r.end('fallo simulado')}
  if(u==='/privado.json'){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({mesas:[]}))}
  if(u==='/directorio.json'){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({puertas:[]}))}
  const f=path.join(dir,u==='/'?'index.html':u);
  if(!fs.existsSync(f)){cuatro.push(u);r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':MIME[f.split('.').pop()]||'application/octet-stream'});
  r.end(fs.readFileSync(f));
 }).listen(0);
 return{s,reqs,cuatro};
}

(async()=>{
 let mal=0;
 const vale=(ok,t)=>{console.log((ok?'bien ':'MAL  ')+t);if(!ok)mal++};
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});

 // 1. Sin borrador: ni botón ni 404
 if(W_SIN){
  const{s,cuatro}=montaSrv(W_SIN);
  const ctx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});
  const g=await ctx.newPage();
  g.on('pageerror',e=>vale(false,'sin borrador pageerror: '+e.message));
  await g.goto('http://127.0.0.1:'+s.address().port+'/');
  await g.waitForFunction('window.OFI?.listo',null,{timeout:80000});
  await g.waitForTimeout(300);
  vale(await g.locator('#bor-btn').count()===0,'sin borrador no aparece el botón «Probar lo nuevo»');
  const cuatroBor=cuatro.filter(u=>/borrador/i.test(u));
  vale(cuatroBor.length===0,'sin borrador no hay ningún 404 de borrador ('+cuatroBor.join(',')+')');
  await ctx.close();s.close();
 }

 // 2. Con borrador: aislamiento total de datos y llamadas
 const opts={rompeBorrador:false};
 const{s,reqs,cuatro}=montaSrv(W,opts);
 const ctx=await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:FOTS?2:1,hasTouch:true,isMobile:true});
 const g=await ctx.newPage();
 g.on('pageerror',e=>vale(false,'pageerror: '+e.message));

 // Base de datos y conector reales simulados SOLO en la página principal (el borrador NO debe tocarlos jamás)
 const REAL_INIT={
  tablero:{turno:{reparte:'codex',pausa:{}},vigia:{id:'trig_real'}},
  charla:{
   'real-uno':{mesa:'lucha',de:'tu',para:['presidencia'],haz:true,estado:'lanzado',texto:'Pedido real del usuario que nunca debe cambiar',cuando:'2027-01-01T08:00:00.000Z',camino:{paso:5,ia:'antigravity',relevo:'antigravity/101',texto:'Real.',ver:'caida.jpg',desde:'2027-01-01T08:05:00.000Z'}},
   'real-dos':{mesa:'isla',de:'tu',para:['codex'],haz:true,estado:'propuesto',texto:'Segundo pedido real intacto',cuando:'2027-01-01T08:10:00.000Z'}
  },
  votos:{'real-voto':{voto:'si'}}
 };

 await g.addInitScript(INIT=>{
  // No inyectar el mock real dentro del iframe del borrador (allí manda borrador.js)
  if(new URLSearchParams(location.search).has('borrador'))return;
  const S=JSON.parse(JSON.stringify(INIT)),O={};
  const snap=c=>({docs:Object.entries(S[c]||{}).map(([id,d])=>({id,data:()=>JSON.parse(JSON.stringify(d))}))});
  const av=c=>(O[c]||[]).forEach(f=>f(snap(c)));
  window.S_=S;
  window.REAL_CALLS=[];
  localStorage.setItem('dato-real-usuario','intacto-123');
  window.claude={
   use:async n=>{
    if(n==='db')return{
     collection:c=>({onSnapshot:f=>{(O[c]??=[]).push(f);f(snap(c));return()=>{}},get:async()=>snap(c),orderBy(){return this},limit(){return this}}),
     doc:p=>{const[c,i]=p.split('/');return{
      set:async d=>{window.REAL_CALLS.push({tipo:'db.set',p});(S[c]??={})[i]=JSON.parse(JSON.stringify(d));av(c)},
      delete:async()=>{window.REAL_CALLS.push({tipo:'db.delete',p});if(S[c])delete S[c][i];av(c)}
     }}
    };
    if(n==='mcp')return{
     listTools:async()=>({servers:[{name:'claude-triggers',authStatus:'connected',tools:[{name:'fire_trigger'}]}]}),
     callTool:async(...a)=>{window.REAL_CALLS.push({tipo:'mcp',a});return{}}
    };
    if(n==='comments')return{
     canSendToClaude:async()=>'available',
     anchorFor:async()=>({path:'b',x:0,y:0}),
     sendToClaude:async t=>{window.REAL_CALLS.push({tipo:'comments',t});return{threadId:'t',commentId:'c'}}
    };
    if(n==='sample')return{
     limits:async()=>({images:false}),
     createMessage:async(...a)=>{window.REAL_CALLS.push({tipo:'sample',a});return{content:[{type:'text',text:'{}'}]}}
    };
    return null;
   }
  };
 },REAL_INIT);

 await g.goto('http://127.0.0.1:'+s.address().port+'/');
 await g.waitForFunction('window.OFI?.listo',null,{timeout:80000});
 await g.evaluate('OFI.para=true;OFI.cuadro(1/30)');
 await g.waitForSelector('#bor-btn',{timeout:10000});
 await g.waitForTimeout(300);

 const btnBox=await g.locator('#bor-btn').boundingBox();
 vale(!!btnBox&&btnBox.x>=0&&btnBox.x+btnBox.width<=390.5,'con borrador aparece el botón pequeño «Probar lo nuevo» dentro de 390px');
 if(FOTS)await g.screenshot({path:path.join(FOTS,'b0-boton.png')});

 // Congelar referencia de datos reales ANTES de entrar al borrador
 const realAntes=await g.evaluate('JSON.stringify(window.S_)');
 const callsAntes=await g.evaluate('window.REAL_CALLS.length');
 const lsAntes=await g.evaluate('JSON.stringify(localStorage)');
 const lugAntes=await g.evaluate('OFI.lugar()');
 const reqIdxAntes=reqs.length;

 // Abrir borrador
 await g.locator('#bor-btn').tap();
 await g.waitForSelector('#bor-bar',{timeout:10000});
 const barTxt=await g.locator('#bor-bar').innerText();
 vale(/Borrador: nada de lo que toques aquí se guarda/.test(barTxt),'la franja dice «Borrador: nada de lo que toques aquí se guarda»');
 vale(await g.locator('#bor-ver').isVisible()&&await g.locator('#bor-vol').isVisible(),'la franja trae «Ver qué cambia» y «Volver»');
 vale(await g.evaluate("document.getElementById('bor-bar').scrollWidth<=innerWidth+1"),'la franja cabe en 390px sin desborde');

 // Probar «Ver qué cambia» (frase + foto)
 await g.locator('#bor-ver').tap();
 await g.waitForSelector('#bor-que:not([hidden])',{timeout:5000});
 const queOk=await g.evaluate(()=>{
  const q=document.getElementById('bor-que'),im=q.querySelector('img'),p=q.querySelector('p');
  return !!p?.textContent?.trim()&&!!im&&q.scrollWidth<=innerWidth+1;
 });
 await g.waitForFunction(()=>{const im=document.querySelector('#bor-que img');return !im||(im.complete&&im.naturalWidth>0)},null,{timeout:8000});
 vale(queOk,'«Ver qué cambia» enseña una frase y una foto sin desborde');
 if(FOTS)await g.screenshot({path:path.join(FOTS,'b1-que-cambia.png')});
 await g.locator('#bor-que button',{hasText:'Cerrar'}).tap();

 // Esperar a que arranque El taller dentro del iframe aislado
 const fr=g.frameLocator('#bor-marco');
 const frame=await g.locator('#bor-marco').elementHandle().then(h=>h.contentFrame());
 await frame.waitForFunction('window.OFI?.listo',null,{timeout:80000});
 await frame.evaluate('OFI.para=true;OFI.cuadro(1/30)');
 await g.waitForTimeout(300);
 vale(await frame.evaluate('window.__BORRADOR__?.activo===true'),'el borrador sustituyó las conexiones antes de arrancar');
 if(FOTS)await g.screenshot({path:path.join(FOTS,'b2-borrador-abierto.png')});

 // Verificar que no cargó el pedido real del usuario dentro del borrador
 const veReal=await frame.evaluate("JSON.stringify(window.__BORRADOR__.mem()).includes('Pedido real del usuario')");
 vale(!veReal,'el borrador no lee los pedidos reales del usuario');

 // ACCIÓN 1: Mandar un pedido dentro del borrador
 await frame.evaluate("OFI.ENC.abre('','bor-enviar')");
 await g.waitForTimeout(250);
 await fr.locator('.ped[data-id="bor-enviar"] .quienes button',{hasText:'Antigravity'}).tap();
 await g.waitForTimeout(300);
 vale(await frame.evaluate("window.__BORRADOR__.mem().charla['bor-enviar']?.camino?.ia==='antigravity'"),'en el borrador se puede mandar un pedido (solo en memoria)');

 // ACCIÓN 2: Puntuar una entrega dentro del borrador (desde «Repaso del día»)
 await fr.locator('#enx').tap().catch(()=>{});
 await g.waitForTimeout(200);
 await frame.evaluate("document.getElementById('res-dia').click()");
 await g.waitForTimeout(400);
 for(let i=0;i<5;i++){
  const txt=await fr.locator('.rep-card').innerText().catch(()=>'');
  if(/puntuar/i.test(txt))break;
  await fr.locator('.rep-nav button',{hasText:'Siguiente'}).tap().catch(()=>{});
  await g.waitForTimeout(200);
 }
 if(FOTS)await g.screenshot({path:path.join(FOTS,'b2b-borrador-repaso.png')});
 await fr.locator('.rep-act button',{hasText:/Me vale|Adelante/}).first().tap();
 await g.waitForTimeout(350);
 await fr.locator('.repaso-dlg button',{hasText:'Cerrar'}).tap().catch(()=>{});
 vale(await frame.evaluate("window.__BORRADOR__.mem().charla['bor-listo']?.estado==='hecho'"),'en el borrador se puede puntuar una entrega (solo en memoria)');

 // ACCIÓN 3: Borrar un pedido dentro del borrador
 await frame.evaluate("OFI.ENC.abre('','bor-borrar')");
 await g.waitForTimeout(250);
 await fr.locator('.ped[data-id="bor-borrar"] button',{hasText:'Quitarlo'}).tap();
 await g.waitForTimeout(300);
 vale(await frame.evaluate("window.__BORRADOR__.mem().charla['bor-borrar']?.estado==='anulado'"),'en el borrador se puede borrar un pedido (solo en memoria)');

 // ACCIÓN 4: Intentos directos de fuga (POST, origen externo, privado.json, localStorage, XHR, beacon)
 const fugas=await frame.evaluate(async()=>{
  const r={};
  try{await fetch('./estado.json',{method:'POST',body:'x'});r.post=true}catch{r.post=false}
  try{await fetch('https://example.com/');r.ext=true}catch{r.ext=false}
  try{const x=new XMLHttpRequest();x.open('POST','/estado.json');x.send('x');r.xhr=true}catch{r.xhr=false}
  r.beacon=navigator.sendBeacon('/estado.json','x');
  const p=await fetch('./privado.json').then(x=>x.json());
  const d=await fetch('./directorio.json').then(x=>x.json());
  localStorage.setItem('fuga-borrador','mal');
  localStorage.setItem('dato-real-usuario','pisado');
  return{...r,pMesas:p.mesas?.length,dPuertas:d.puertas?.length,bloq:window.__BORRADOR__.bloqueados().length};
 });
 vale(!fugas.post&&!fugas.ext&&!fugas.xhr&&!fugas.beacon&&fugas.pMesas===0&&fugas.dPuertas===0,'el borrador bloquea POST, orígenes externos, XHR, sendBeacon y datos privados');

 // COMPROBACIÓN CRÍTICA DE AISLAMIENTO EN DATOS REALES Y RED
 const realDespues=await g.evaluate('JSON.stringify(window.S_)');
 const callsDespues=await g.evaluate('window.REAL_CALLS.length');
 const lsDespues=await g.evaluate('JSON.stringify(localStorage)');
 const reqsBor=reqs.slice(reqIdxAntes);
 const reqsEscritura=reqsBor.filter(x=>x.m!=='GET'&&x.m!=='HEAD');
 const reqsPriv=reqsBor.filter(x=>/\/(privado|directorio|encargos|informes|manuales|hojas)\.json$|\/_blob\//.test(x.u));

 vale(realDespues===realAntes,'en los datos de verdad no ha cambiado ni una letra');
 vale(callsDespues===callsAntes,'no ha salido ninguna llamada real a la base, MCP, comentarios ni IA ('+(callsDespues-callsAntes)+')');
 vale(lsDespues===lsAntes,'el almacenamiento local real sigue intacto');
 vale(reqsEscritura.length===0,'no ha salido ninguna petición HTTP de escritura ('+reqsEscritura.length+')');
 vale(reqsPriv.length===0,'el borrador no ha pedido al servidor ningún JSON privado/real ('+reqsPriv.map(x=>x.u).join(',')+')');

 // VOLVER: todo igual que antes
 await g.locator('#bor-vol').tap();
 await g.waitForTimeout(300);
 vale(await g.locator('#bor-capa').count()===0,'«Volver» cierra el borrador por completo');
 vale(await g.evaluate("OFI.lugar()")===lugAntes&&await g.evaluate("document.getElementById('c').style.visibility===''"),'al volver, El taller está igual que antes');
 if(FOTS)await g.screenshot({path:path.join(FOTS,'b3-tras-volver.png')});

 // 3. Resiliencia: si el borrador falla al cargar, El taller de siempre sigue funcionando
 opts.rompeBorrador=true;
 await g.locator('#bor-btn').tap();
 await g.waitForSelector('#bor-err',{timeout:15000});
 vale(/oficina de siempre sigue intacta|no ha podido abrirse/i.test(await g.locator('#bor-err').innerText()),'si el borrador falla al cargar, avisa en español llano sin romper nada');
 await g.locator('#bor-vol').tap();
 await g.waitForTimeout(200);
 await g.evaluate("OFI.ENC.abre('')");
 await g.waitForTimeout(300);
 vale(await g.evaluate("!document.getElementById('enc').hidden&&document.getElementById('enc').innerText.includes('Pedido real del usuario')"),'tras un fallo del borrador, El taller de siempre sigue funcionando con tus pedidos reales');

 await b.close();s.close();
 console.log(mal?mal+' MAL':'TODO BIEN');
 process.exit(mal?1:0);
})();
