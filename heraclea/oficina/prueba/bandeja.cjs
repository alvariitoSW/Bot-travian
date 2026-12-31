// Bandeja «Para ti ahora», visor en vivo de VER.md, cortinilla antes/ahora, retoque con marca/voz y buzón:
// node prueba/bandeja.cjs <carpeta de junta.sh> [carpeta de fotos]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),W=path.resolve(process.argv[2]);
(async()=>{
 let mal=0;const vale=(a,t)=>{console.log((a?'bien ':'MAL  ')+t);if(!a)mal++};
 const mdOk=[
  '# Entrega de prueba · La caída',
  '',
  'La caída ahora reparte el peso en las dos palmas y empuja con las piernas al levantarse.',
  '',
  'Queda por afinar el último apoyo del pie izquierdo en pendiente.',
  '',
  '![Antes](antes.jpg)',
  '![Ahora](ahora.jpg)',
  '[Vídeo corto](clip.mp4)'
 ].join('\n');
 let modoRaw='ok';
 const s=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);
  if(u.startsWith('/raw/')){
   if(modoRaw==='404'){r.writeHead(404);return r.end('Not found')}
   if(u.endsWith('/VER.md')){r.writeHead(200,{'content-type':'text/plain; charset=utf-8'});return r.end(mdOk)}
   if(u.endsWith('/antes.jpg')){r.writeHead(200,{'content-type':'image/jpeg'});return r.end(fs.readFileSync(path.join(W,'obras/caida.jpg')))}
   if(u.endsWith('/ahora.jpg')){r.writeHead(200,{'content-type':'image/jpeg'});return r.end(fs.readFileSync(path.join(W,'obras/caida-34.jpg')))}
   if(u.endsWith('/clip.mp4')){r.writeHead(200,{'content-type':'video/mp4'});return r.end(fs.readFileSync(path.join(W,'obras/b-barco-012.mp4')))}
   r.writeHead(404);return r.end();
  }
  if(u==='/encargos.json'){
   const d=JSON.parse(fs.readFileSync(path.join(W,'encargos.json'),'utf8'));
   d.lista=[{id:'antigravity-099',ia:'antigravity',titulo:'La caída: manos y empuje',estado:'entregado',va:'Reparte el peso en las palmas y empuja al subir.',cuando:'2026-12-31T22:50:00Z',rama:'antigravity/caida-demo'},...d.lista];
   r.writeHead(200,{'content-type':'application/json; charset=utf-8'});return r.end(JSON.stringify(d));
  }
  const f=path.join(W,u==='/'?'index.html':u);
  if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'content-type':{js:'text/javascript',css:'text/css',html:'text/html',mp4:'video/mp4',jpg:'image/jpeg',json:'application/json'}[f.split('.').pop()]||'application/octet-stream'});
  r.end(fs.readFileSync(f));
 }).listen(0);
 const port=s.address().port;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const g=await(await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true})).newPage();
 g.on('pageerror',e=>vale(false,'pageerror: '+e.message));
 const F=process.argv[3];
 const cap=async(n,opts={})=>F&&g.screenshot({path:path.join(F,n+'.jpg'),type:'jpeg',quality:84,...opts});
 const E=e=>g.evaluate(e);
 const sal=async(et='')=>vale(await E("[...document.querySelectorAll('#enc button,#enc a,#enc label')].filter(b=>b.offsetParent).every(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().height>=36)&&document.documentElement.scrollWidth<=innerWidth"),'  nada se sale y todo se puede tocar'+(et?' ('+et+')':''));

 await g.addInitScript(({port})=>{
  window.__VER_RAW=`http://127.0.0.1:${port}/raw`;
  Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.COP=t}}});
  const S={charla:{
   foto01:{mesa:'isla',de:'tu',para:['presidencia'],haz:true,estado:'lanzado',texto:'La piedra de la fachada está muy gris',cuando:'2026-12-31T15:00:00.000Z',foto:'obras/caida.jpg',camino:{paso:5,ia:'antigravity',ver:'caida-34.jpg',texto:'Ya puedes verlo.',desde:'2026-12-31T15:30:00.000Z',pasos:[]}}
  }},O={},snap=c=>({docs:Object.entries(S[c]||{}).map(([id,d])=>({id,data:()=>d}))}),av=c=>(O[c]||[]).forEach(f=>f(snap(c)));
  window.S_=S;
  const DP={p:[],f:[],s:[]};
  window.EMITE_VOZ=(parcial,final)=>{
   DP.p.forEach(fn=>fn({text:parcial}));
   DP.f.forEach(fn=>fn({text:final}));
   DP.s.forEach(fn=>fn({state:'idle'}));
  };
  window.claude={use:async n=>{
   if(n==='db')return{collection:c=>({onSnapshot:f=>{(O[c]??=[]).push(f);f(snap(c));return()=>{}},get:async()=>snap(c),orderBy(){return this},limit(){return this}}),doc:p=>{const[c,i]=p.split('/');return{set:async d=>{(S[c]??={})[i]=JSON.parse(JSON.stringify(d));av(c)}}}};
   if(n==='dictation')return{onPartial:f=>DP.p.push(f),onFinal:f=>DP.f.push(f),onState:f=>DP.s.push(f),start:async()=>{},stop:()=>{}};
   if(n==='assets')return{upload:async f=>({id:'a1',url:'/_blob/a1',sizeBytes:f.size,contentType:f.type})};
   return null;
  }};
 },{port});

 await g.goto(`http://127.0.0.1:${port}/?barra`);
 await g.waitForFunction('window.OFI?.listo',null,{timeout:80000});
 await g.evaluate('OFI.para=true;OFI.cuadro(.03)');
 // abrir «Tus pedidos»
 await g.locator('#enb').click();
 for(let i=0;i<20&&await g.isHidden('#enc');i++){
  await g.waitForTimeout(150);
  await g.evaluate('for(let i=0;i<20;i++)OFI.yo.paso(1/30)');
  if(await g.evaluate("OFI.lugar()==='pedidos'"))await g.locator('#enb').click();
 }

 // 1. Bandeja «Para ti ahora» arriba del todo
 const ban=g.locator('#eng .ban');
 vale(await ban.isVisible(),'sale la bandeja «Para ti ahora» arriba de «Tus pedidos»');
 const nBan=await ban.locator('.bani').count();
 vale(nBan>=1,`la bandeja muestra entregas listas (${nBan})`);
 await cap('bandeja-ahora');
 await sal('bandeja');

 // 2. Un toque en «Ver aquí» abre la entrega y carga VER.md en directo
 const bVer=ban.locator('.bani button',{hasText:'Ver aquí'}).first();
 const relTit=await ban.locator('.bani').filter({has:g.locator('button',{hasText:'Ver aquí'})}).first().locator('span').innerText();
 await bVer.tap();
 const card=g.locator('#eng details[data-rel]').filter({has:g.locator('summary',{hasText:relTit})}).first();
 await card.locator('.verv .vok').waitFor({timeout:5000});
 const vTxt=await card.locator('.verv').innerText();
 vale(vTxt.includes('reparte el peso en las dos palmas')&&vTxt.includes('Queda flojo:'),'carga VER.md en directo con las dos frases');
 vale(await card.locator('.verv video').count()===1&&await card.locator('.verv img').count()===2,'pinta el vídeo y las fotos de VER.md');

 // 3. Cortinilla antes / ahora dentro del visor
 await card.locator('.verv button',{hasText:'Cortinilla'}).tap();
 const cort=card.locator('.verv .cort');
 vale(await cort.isVisible(),'se abre la cortinilla antes / ahora');
 await cort.locator('.cort-r').evaluate(r=>{r.value='30';r.dispatchEvent(new Event('input',{bubbles:true}))});
 vale(await cort.evaluate(x=>x.style.getPropertyValue('--p'))==='30%','la cortinilla desliza al 30%');
 await cort.scrollIntoViewIfNeeded();
 await cap('visor-cortinilla');
 await sal('cortinilla');

 // 4. Volver a fotos sueltas, tocar foto para poner pin, marcar segundo, hablar y comprobar buzón + copiar
 await card.locator('.verv button',{hasText:'Ver fotos sueltas'}).tap();
 const img1=card.locator('.verv .trm img').first();
 const box=await img1.boundingBox();
 await g.mouse.click(box.x+box.width*0.42,box.y+box.height*0.35);
 await g.waitForTimeout(150);
 vale(await card.locator('.verv .pin').count()===1,'tocar la foto deja la chincheta solo en la foto tocada');
 vale(/punto 4[123]%×3[456]%/.test(await card.locator('.mchip').innerText()),'la marca muestra las coordenadas del punto');

 // marcar segundo del vídeo
 const vid=card.locator('.verv video').first();
 await vid.evaluate(v=>{Object.defineProperty(v,'currentTime',{value:3.4,configurable:true});v.pause=()=>{window._PAUSADO=true}});
 await card.locator('.cmpv button',{hasText:'Marcar segundo'}).tap();
 await g.waitForTimeout(150);
 vale(await E('!!window._PAUSADO')&&/segundo 3,4/.test(await card.locator('.mchip').innerText()),'«Marcar segundo» para el vídeo y apunta el segundo 3,4');

 // dictado por voz en el retoque
 const bVoz=card.locator('.cmpv .voz-btn');
 vale(await bVoz.isVisible(),'el botón «Hablar» aparece cuando hay dictado');
 await bVoz.tap();
 await g.waitForTimeout(100);
 await g.evaluate(()=>window.EMITE_VOZ('la mano derecha','La mano derecha queda baja'));
 await g.waitForTimeout(150);
 const valVoz=await card.locator('.retb textarea').inputValue();
 vale((valVoz.match(/La mano derecha queda baja/g)||[]).length===1,'el dictado escribe una sola vez en «¿Qué le falta?»');

 // enlace «Al buzón» con issue pre-rellenada
 const bz=card.locator('.retb a',{hasText:'Al buzón'});
 vale(await bz.isVisible(),'aparece el botón «Al buzón» al tener texto');
 const bzUrl=new URL(await bz.getAttribute('href'));
 const bzBody=JSON.parse(bzUrl.searchParams.get('body').replace(/```(json)?/g,''));
 vale(bzUrl.pathname==='/alvariitoSW/heraclea-privado/issues/new'&&bzBody.segundo===3.4&&/punto 4[123]%×3[456]%/.test(bzBody.texto)&&/La mano derecha queda baja/.test(bzBody.texto),'«Al buzón» lleva el segundo, el punto y el texto dictado');
 await card.locator('.retb').scrollIntoViewIfNeeded();
 await cap('visor-retoque');
 await sal('retoque');

 // «Copiar para ...» incluye las marcas y el texto
 await card.locator('.retb .cmpc button',{hasText:'Copiar para'}).tap();
 await g.waitForTimeout(200);
 vale(/segundo 3,4/.test(await E('COP'))&&/punto 4[123]%×3[456]%/.test(await E('COP'))&&/La mano derecha queda baja/.test(await E('COP')),'«Copiar para la IA» incluye el segundo, el punto y el texto');

 // 5. «Así está bien» aprueba la entrega y actualiza la insignia a «Aprobado»
 await card.locator('.retb button',{hasText:'Así está bien'}).tap();
 await g.waitForTimeout(200);
 vale((await card.locator('summary small').innerText())==='Aprobado','«Así está bien» marca la entrega como «Aprobado»');
 vale(await ban.locator('.bani',{hasText:relTit}).count()===0,'al aprobarla sale de la bandeja «Para ti ahora»');

 // 6. Respaldos: 404 y bloqueo de red/CSP
 const otra=ban.locator('.bani button',{hasText:'Ver aquí'}).first();
 if(await otra.count()){
  const tit2=await ban.locator('.bani').filter({has:g.locator('button',{hasText:'Ver aquí'})}).first().locator('span').innerText();
  modoRaw='404';
  await otra.tap();
  const c2=g.locator('#eng details[data-rel]').filter({has:g.locator('summary',{hasText:tit2})}).first();
  await c2.locator('.pis2',{hasText:'Todavía no ha subido VER.md'}).waitFor({timeout:5000});
  vale(true,'si VER.md da 404 avisa en español llano');
  await g.route('**/raw/**',rt=>rt.abort('blockedbyclient'));
  await c2.locator('button',{hasText:/Ver aquí|Actualizar/}).tap();
  await c2.locator('.pis2',{hasText:'no deja leer GitHub directo'}).waitFor({timeout:5000});
  vale(await c2.locator('a',{hasText:/Ver lo entregado|Mirar si ya está/}).isVisible(),'si el visor bloquea GitHub avisa limpio y deja el enlace externo');
  await g.unroute('**/raw/**');
 }

 // 7. Cortinilla en compara.js para un pedido propio con dos fotos
 const ped=g.locator('.ped[data-id="foto01"]');
 await ped.scrollIntoViewIfNeeded();
 await ped.locator('.cort-t').tap();
 vale(await ped.locator('.cort').isVisible(),'en «Tus pedidos» propios, dos fotos tienen cortinilla antes / ahora');
 await ped.locator('.cmpb button',{hasText:'Casi'}).tap();
 vale(await ped.locator('.cmpv .voz-btn').isVisible(),'en «Casi» sale el botón «Hablar» cuando hay dictado');
 await sal('compara');

 console.log(mal?mal+' MAL':'TODO BIEN');
 await b.close();s.close();process.exit(mal?1:0);
})();
