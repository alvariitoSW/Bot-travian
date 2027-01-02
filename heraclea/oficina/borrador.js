// Borrador aislado dentro de El taller (038):
// - En modo normal, arranca ./junto/oficina.js igual que siempre y, solo si hay borrador empaquetado (data-borrador="1"), muestra «Probar lo nuevo».
// - En modo borrador (?borrador=1), sustituye window.claude, fetch, storage y canales de red ANTES de cargar ./borrador/oficina.js, usando datos de mentira en memoria.
(function(){
 'use strict';
 const params=new URLSearchParams(location.search);
 const esBorrador=params.has('borrador');
 const el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e};

 const CSS_BOR=`
#bor-btn{position:fixed;z-index:6;right:10px;top:max(150px,calc(env(safe-area-inset-top) + 140px));min-height:36px;padding:4px 12px;border-radius:18px;background:#26524e;border:1px solid #ffdf9a;color:#ffdf9a;font:600 13.5px/1.15 "Segoe UI",system-ui,sans-serif;box-shadow:0 2px 10px #0005;cursor:pointer}
#bor-btn:hover{background:#316762}
body.escribe #bor-btn,.vis #bor-btn,body:has(#enc:not([hidden]),#di:not([hidden]),#cu:not([hidden]),#fi:not([hidden]),#gu:not([hidden]),#le:not([hidden])) #bor-btn{display:none!important}
#bor-capa{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:#0b1c1b}
#bor-bar{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:max(7px,env(safe-area-inset-top)) 10px 7px;background:#7a4110;color:#fff7e4;border-bottom:2px solid #ffdf9a;font:600 13.5px/1.25 "Segoe UI",system-ui,sans-serif;z-index:62}
#bor-bar span{flex:1 1 180px;min-width:0}
#bor-bar .bor-bs{display:flex;gap:6px;flex:none;margin-left:auto}
#bor-bar button{min-height:36px;padding:4px 11px;border-radius:9px;font:600 13.5px/1.1 "Segoe UI",system-ui,sans-serif;cursor:pointer;border:1px solid #ffdf9a88;background:#12302f;color:#ffdf9a}
#bor-bar button.bor-vol{background:#ffdf9a;color:#1d1a10;border-color:#ffdf9a}
#bor-marco{flex:1;min-height:0;width:100%;border:0;background:#12302f;display:block}
#bor-err{flex:1;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;color:#f8efdc;font:16px/1.4 "Segoe UI",system-ui,sans-serif}
#bor-err button{justify-self:center;min-height:44px;padding:0 16px;background:#ffdf9a;color:#1d1a10;border:0;border-radius:10px;font-weight:700}
#bor-que{position:fixed;inset:0;z-index:65;display:grid;place-items:center;padding:16px;background:#071313c8}
#bor-que[hidden]{display:none!important}
#bor-que .bor-tar{width:min(460px,100%);max-height:86dvh;overflow:auto;background:#f3e6c8;color:#2b2118;border-radius:14px;border:2px solid #e2b76a;padding:15px;display:grid;gap:10px;font:16px/1.4 "Segoe UI",system-ui,sans-serif}
#bor-que h3{margin:0;font:600 21px/1.2 Georgia,serif;color:#12302f}
#bor-que p{margin:0;overflow-wrap:anywhere}
#bor-que img{width:100%;max-height:44dvh;object-fit:contain;border-radius:8px;background:#12201f;display:block}
#bor-que button{justify-self:end;min-height:42px;padding:0 16px;border-radius:10px;background:#12302f;color:#ffdf9a;border:0;font-weight:600;cursor:pointer}
`;

 function ponCss(){
  if(document.getElementById('bor-css'))return;
  const s=el('style',CSS_BOR);s.id='bor-css';
  document.head.appendChild(s);
 }

 /** Crea la tarjeta modal «Ver qué cambia» (una frase y una foto) y la franja superior. */
 function creaBarra(info,alVolver){
  ponCss();
  const bar=el('div','','');bar.id='bor-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Modo borrador');
  const txt=el('span','Borrador: nada de lo que toques aquí se guarda');
  const bs=el('div','','bor-bs');
  const bQue=el('button','Ver qué cambia');bQue.type='button';bQue.id='bor-ver';
  const bVol=el('button','Volver','bor-vol');bVol.type='button';bVol.id='bor-vol';
  bs.append(bQue,bVol);bar.append(txt,bs);

  const que=el('div','','');que.id='bor-que';que.hidden=true;que.setAttribute('role','dialog');que.setAttribute('aria-modal','true');que.setAttribute('aria-label','Qué cambia en el borrador');
  const tar=el('div','','bor-tar');
  tar.append(el('h3','Qué cambia en el borrador'),el('p',info?.frase||'Versión nueva en pruebas (sin guardar cambios).'));
  if(info?.foto){
   const im=new Image();im.src=info.foto;im.alt='Vista previa del borrador';
   im.onerror=()=>im.remove();
   tar.append(im);
  }
  const bCer=el('button','Cerrar');bCer.type='button';
  bCer.onclick=()=>que.hidden=true;
  tar.append(bCer);que.append(tar);
  que.onclick=e=>{if(e.target===que)que.hidden=true};
  bQue.onclick=()=>{que.hidden=false;bCer.focus()};
  bVol.onclick=()=>{que.hidden=true;alVolver()};
  return{bar,que};
 }

 /** Sustituye todas las conexiones y almacenamientos ANTES de cargar ./borrador/oficina.js. */
 function aislaAntes(){
  const bloqueados=[];
  const origFetch=window.fetch.bind(window);
  const ahora=()=>new Date().toISOString();

  // Datos de mentira en RAM exclusivamente para el borrador (cero datos del usuario).
  const MEM={
   tablero:{
    turno:{reparte:'codex',pausa:{}},
    vigia:{id:'borrador_sin_envio'},
    encargos:{
     puesto_al_dia:'2027-01-01T12:00:00.000Z',
     ias:{codex:'Datos de mentira: tiene una cosa en su cola.',antigravity:'Datos de mentira: está con una cosa.'},
     lista:[
      {id:'bor-enc-1',ia:'antigravity',proyecto:'HERACLEA',titulo:'Ejemplo en borrador (datos de mentira)',estado:'hace',va:'Solo prueba aislada.',recibido:'2027-01-01T10:00:00.000Z',empezado:'2027-01-01T10:05:00.000Z'},
      {id:'bor-enc-2',ia:'codex',proyecto:'Nosala',titulo:'Ensayo de la cola en borrador',estado:'cola',va:'No sale a ningún sitio.',recibido:'2027-01-01T10:10:00.000Z'}
     ]
    }
   },
   charla:{
    'bor-listo':{mesa:'lucha',de:'tu',para:['presidencia'],haz:true,estado:'lanzado',proyecto:'Nosala',texto:'Ejemplo de entrega lista para puntuar en el borrador',cuando:'2027-01-01T10:00:00.000Z',camino:{paso:5,ia:'antigravity',relevo:'borrador/001',texto:'Entrega de prueba con datos de mentira.',ver:'caida.jpg',desde:'2027-01-01T10:05:00.000Z'}},
    'bor-enviar':{mesa:'caida',de:'tu',para:['presidencia'],haz:true,estado:'lanzado',proyecto:'Nosala',texto:'Pedido de prueba para mandar en el borrador',cuando:'2027-01-01T09:30:00.000Z'},
    'bor-borrar':{mesa:'isla',de:'tu',para:['antigravity'],haz:true,estado:'propuesto',proyecto:'HERACLEA',texto:'Pedido de prueba para borrar en el borrador',cuando:'2027-01-01T09:00:00.000Z'}
   },
   votos:{},
   cuadernos:{},
   equipo:{}
  };

  const subs={};
  const snap=c=>({docs:Object.entries(MEM[c]||{}).map(([id,d])=>({id,data:()=>JSON.parse(JSON.stringify(d))}))});
  const avisa=c=>(subs[c]||[]).forEach(f=>{try{f(snap(c))}catch{}});

  const fakeDb={
   collection:c=>({
    onSnapshot(f){(subs[c]??=[]).push(f);f(snap(c));return()=>{subs[c]=(subs[c]||[]).filter(x=>x!==f)}},
    get:async()=>snap(c),
    orderBy(){return this},
    limit(){return this}
   }),
   doc:p=>{
    const[c,i]=String(p).split('/');
    return{
     set:async d=>{(MEM[c]??={})[i]=JSON.parse(JSON.stringify(d));avisa(c)},
     delete:async()=>{if(MEM[c])delete MEM[c][i];avisa(c)}
    };
   }
  };

  const fakeMcp={
   listTools:async()=>({servers:[{name:'claude-triggers',authStatus:'connected',tools:[{name:'fire_trigger'}]}]}),
   callTool:async(...a)=>{bloqueados.push({tipo:'mcp',a});return{ok:true,borrador:true}}
  };

  const fakeSample={
   limits:async()=>({images:false}),
   createMessage:async()=>({
    content:[{
     type:'text',
     text:JSON.stringify({
      entendido:'Anotado solo en el borrador (no se guarda nada real).',
      experto:'Pericles',
      porque:'Prueba aislada.',
      puntos:[{dijo:'Prueba en borrador',hace:'Se queda solo en memoria mientras lo pruebas.',ahora:true,cambiado:false}],
      dice:'',
      plan:{frase:'Ensayo temporal en el borrador',tamano:'poco',pasos:[{texto:'Probar sin guardar',quien:'pericles',para:'antigravity'}]},
      ajustes:null,
      retoques:null
     })
    }]
   })
  };

  const fakeComments={
   canSendToClaude:async()=>'no_session',
   anchorFor:async()=>({path:'borrador',x:0,y:0}),
   sendToClaude:async t=>{bloqueados.push({tipo:'comments',t});throw Object.assign(new Error('Borrador aislado'),{code:'borrador'})}
  };

  const fakeClaude=Object.freeze({
   use:async n=>{
    if(n==='db')return fakeDb;
    if(n==='mcp')return fakeMcp;
    if(n==='sample')return fakeSample;
    if(n==='comments')return fakeComments;
    return null; // assets, downloads, dictation desactivados en borrador
   }
  });

  // 1. Sustituir window.claude antes de cualquier import
  try{Object.defineProperty(window,'claude',{value:fakeClaude,writable:false,configurable:false})}catch{window.claude=fakeClaude}

  // 2. Sustituir window.fetch: solo GET/HEAD del mismo origen sobre recursos estáticos compartidos; datos privados/usuario -> mentira
  const jsonResp=o=>new Response(JSON.stringify(o),{status:200,headers:{'content-type':'application/json'}});
  const basePath=new URL('./',document.baseURI).pathname;
  const PERMITIDO=/^(estado\.json|departamentos\.json|estilo\.css|index\.html|(piedra|datos|nosala\/datos|son|obras|visor|isla3d|borrador)\/.+)$/;
  const PRIVADO=/(?:^|\/)(privado|directorio|encargos|informes|manuales|hojas)\.json$|(?:^|\/)_blob\//;

  const safeFetch=(input,init)=>{
   const urlStr=typeof input==='string'?input:input?.url||'';
   const method=(init?.method||(typeof input==='object'&&input?.method)||'GET').toUpperCase();
   if(method!=='GET'&&method!=='HEAD'){
    bloqueados.push({tipo:'fetch-write',method,url:urlStr});
    return Promise.reject(new Error('Borrador: envío bloqueado'));
   }
   let u;
   try{u=new URL(urlStr,document.baseURI)}catch{
    bloqueados.push({tipo:'fetch-url',url:urlStr});
    return Promise.reject(new Error('Borrador: URL no válida'));
   }
   if(u.origin!==location.origin){
    bloqueados.push({tipo:'fetch-origin',url:u.href});
    return Promise.reject(new Error('Borrador: origen externo bloqueado'));
   }
   const rel=u.pathname.startsWith(basePath)?u.pathname.slice(basePath.length):u.pathname.replace(/^\/+/,'');
   if(PRIVADO.test(rel)||PRIVADO.test(u.pathname)){
    if(/privado\.json$/.test(rel))return Promise.resolve(jsonResp({mesas:[]}));
    if(/directorio\.json$/.test(rel))return Promise.resolve(jsonResp({puertas:[]}));
    if(/encargos\.json$/.test(rel))return Promise.resolve(jsonResp(MEM.tablero.encargos));
    if(/informes\.json$/.test(rel))return Promise.resolve(jsonResp({informes:[]}));
    return Promise.resolve(jsonResp({}));
   }
   if(!PERMITIDO.test(rel)){
    bloqueados.push({tipo:'fetch-path',url:u.pathname});
    return Promise.reject(new Error('Borrador: ruta bloqueada'));
   }
   return origFetch(u.href,{method,cache:init?.cache||'default',credentials:'omit'});
  };
  try{Object.defineProperty(window,'fetch',{value:safeFetch,writable:false,configurable:false})}catch{window.fetch=safeFetch}

  // 3. Bloquear XHR, sendBeacon, WebSocket, EventSource y window.open
  class FakeXHR{
   open(m,u){bloqueados.push({tipo:'xhr',method:m,url:u})}
   send(){throw new Error('Borrador: XHR bloqueado')}
   abort(){}
   setRequestHeader(){}
  }
  try{Object.defineProperty(window,'XMLHttpRequest',{value:FakeXHR,writable:false,configurable:false})}catch{}
  try{Object.defineProperty(navigator,'sendBeacon',{value:u=>{bloqueados.push({tipo:'beacon',url:u});return false},writable:false,configurable:false})}catch{}
  try{Object.defineProperty(window,'WebSocket',{value:function(u){bloqueados.push({tipo:'ws',url:u});throw new Error('Borrador: WebSocket bloqueado')},writable:false,configurable:false})}catch{}
  try{Object.defineProperty(window,'EventSource',{value:function(u){bloqueados.push({tipo:'es',url:u});throw new Error('Borrador: EventSource bloqueado')},writable:false,configurable:false})}catch{}
  try{Object.defineProperty(window,'open',{value:u=>{bloqueados.push({tipo:'open',url:u});return null},writable:false,configurable:false})}catch{}

  // 4. Aislar localStorage, sessionStorage e indexedDB en memoria
  const creaMemStore=()=>{
   const m=new Map();
   return{
    get length(){return m.size},
    key:i=>[...m.keys()][i]??null,
    getItem:k=>m.has(String(k))?m.get(String(k)):null,
    setItem:(k,v)=>m.set(String(k),String(v)),
    removeItem:k=>m.delete(String(k)),
    clear:()=>m.clear()
   };
  };
  try{Object.defineProperty(window,'localStorage',{value:creaMemStore(),configurable:false})}catch{}
  try{Object.defineProperty(window,'sessionStorage',{value:creaMemStore(),configurable:false})}catch{}
  try{Object.defineProperty(window,'indexedDB',{value:{open(){bloqueados.push({tipo:'idb'});throw new Error('Borrador: IndexedDB bloqueada')}},configurable:false})}catch{}

  // Marca de solo lectura para pruebas automatizadas
  try{Object.defineProperty(window,'__BORRADOR__',{value:Object.freeze({activo:true,desde:ahora(),mem:()=>MEM,bloqueados:()=>bloqueados.slice()}),writable:false,configurable:false})}catch{}
 }

 if(esBorrador){
  // 1) Aislar TODO antes de cargar ningún módulo ni dato
  aislaAntes();
  document.documentElement.dataset.borradorActivo='1';

  const enMarco=window.self!==window.top;
  const falla=msg=>{
   const t=document.getElementById('llt');
   if(t)t.textContent=msg||'No se ha podido abrir el borrador. Toca «Volver» para seguir en El taller de siempre.';
   if(enMarco)try{window.parent.postMessage({borradorError:msg||'Error al cargar el borrador'},location.origin)}catch{}
  };

  (async()=>{
   let info=null;
   try{
    const r=await fetch('./borrador/info.json',{cache:'no-store'});
    if(r.ok)info=await r.json();
   }catch{}
   if(!info){falla('No hay ningún borrador disponible.');return}

   // Si se abre directo por URL (?borrador=1) fuera del iframe, pintar la franja arriba también
   if(!enMarco){
    const{bar,que}=creaBarra(info,()=>{
     const u=new URL(location.href);u.searchParams.delete('borrador');location.href=u.href;
    });
    bar.style.position='fixed';bar.style.top='0';bar.style.left='0';bar.style.right='0';
    document.body.prepend(bar,que);
   }

   // Aplicar estilo del borrador si existe
   if(info.css){
    const lk=document.getElementById('of-css')||document.querySelector('link[rel="stylesheet"]');
    if(lk)lk.href='./borrador/estilo.css';
   }

   try{
    await import('./borrador/oficina.js');
   }catch(e){
    console.error(e);
    falla('El borrador no ha podido abrirse. Tu oficina de siempre sigue intacta.');
   }
  })();
  return;
 }

 // Modo normal: arranca El taller de siempre sin retrasos ni llamadas extra
 import('./junto/oficina.js').catch(e=>{
  console.error(e);
  const t=document.getElementById('llt');
  if(t)t.textContent='El taller no ha podido abrirse en este navegador.';
 });

 // Solo si junta.sh marcó que hay borrador empaquetado (cero 404 cuando no hay borrador)
 if(document.documentElement.dataset.borrador!=='1')return;

 fetch('./borrador/info.json',{cache:'no-store'})
  .then(r=>r.ok?r.json():null)
  .then(info=>{
   if(!info||!info.frase)return;
   ponCss();
   const btn=el('button','Probar lo nuevo');
   btn.type='button';btn.id='bor-btn';btn.setAttribute('aria-label','Probar lo nuevo en un borrador aislado');
   document.body.appendChild(btn);

   let capa=null,prevPara=false,onMsg=null;
   const cierra=()=>{
    if(onMsg){window.removeEventListener('message',onMsg);onMsg=null}
    if(capa){capa.remove();capa=null}
    const cv=document.getElementById('c');if(cv)cv.style.visibility='';
    if(window.OFI){window.OFI.para=prevPara;try{window.OFI.cuadro?.(1/30)}catch{}}
    btn.focus();
   };

   btn.onclick=()=>{
    if(capa)return;
    if(window.OFI){prevPara=!!window.OFI.para;window.OFI.para=true}
    try{window.speechSynthesis?.cancel?.()}catch{}
    const cv=document.getElementById('c');if(cv)cv.style.visibility='hidden';

    capa=el('div','','');capa.id='bor-capa';
    const{bar,que}=creaBarra(info,cierra);
    const marco=document.createElement('iframe');
    marco.id='bor-marco';marco.title='Borrador aislado de El taller';
    const u=new URL(location.href);
    u.searchParams.set('borrador','1');
    marco.src=u.href;

    const ponError=msg=>{
     if(!capa)return;
     marco.remove();
     const box=el('div','','');box.id='bor-err';
     const p=el('p',msg||'No se ha podido cargar el borrador. Tu oficina de siempre sigue intacta.');
     const bv=el('button','Volver a El taller');bv.type='button';bv.onclick=cierra;
     box.append(p,bv);capa.append(box);
    };

    marco.onerror=()=>ponError();
    onMsg=e=>{if(e.origin===location.origin&&e.data?.borradorError)ponError(e.data.borradorError)};
    window.addEventListener('message',onMsg);

    capa.append(bar,marco,que);
    document.body.appendChild(capa);
   };
  })
  .catch(()=>{});
})();
