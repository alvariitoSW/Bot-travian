/* Consejo de guerra y controles de las grandes batallas. */
let enemigoCampo='plaza';
const coordenadas=f=>Math.abs(f.y).toFixed(2)+'° N · '+Math.abs(f.x).toFixed(2)+'° '+(f.x<0?'O':'E');
const relojCampo=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function preparacionCampo(c){
  const k=enemigoCampo,inter=k!=='plaza';
  const a=Liga.plan(s,c.id,'armas',unidadLiga,relevos,cuerpoLiga,ordenFrente,k);
  if(!a.destacamento)return '<p>'+html(a.motivo)+'</p>'+btn('via:armas','Volver','secundario');
  const q=Campal.efectivos(s,c.id,k,a.destacamento,a.refuerzo),f=q.lugar,r=Liga.ciudades[q.k];
  const ayuda=q.extra?'<small>+'+q.extra*Campal.escala+' a los '+q.llegada+' s · '+[q.fuente,a.refuerzo?'relevo':''].filter(Boolean).join(' y ')+'</small>':'';
  const ejercito=s.liga.mundo.f[q.k].e;
  const informe=q.movil?Mundo.potencias[q.k].fuerza+' · '+q.movil+' efectivos · '+q.pan+' de víveres':
    'La plaza moviliza a su milicia. El ejército de '+r.nombre+(ejercito.a?' marcha hacia '+Liga.ciudades[ejercito.a].nombre:' está en '+Liga.ciudades[ejercito.en].nombre)+'.';
  return (inter?btn('via:armas',ico('atras',15)+'Volver al puerto','enlaceMil'):
    '<div class="vias">'+btn('via:armas','Batalla')+btn('granBatalla','Gran batalla','elegida')+btn('via:pacto','Diplomacia')+'</div>')+
    '<div class="previaCampo"><div class="ceja">'+(inter?'Interceptación':a.defensa?'Romper el bloqueo':'Tomar el puerto')+'</div>'+
    '<h3>'+f.nombre+' de '+c.nombre+'</h3><small>'+coordenadas(f)+' · '+f.tiempo+'</small><p>'+f.consejo+'</p>'+
    '<div class="bandosCampo"><span>Calípolis <b>'+q.propias*Campal.escala+'</b></span><span>'+r.nombre+' <b>'+q.rivales*Campal.escala+'</b></span></div>'+ayuda+
    '<small>'+informe+(q.plaza?' · Defensa local '+q.plaza:'')+'</small>'+
    (q.aux?'<small>El rival recibe '+q.aux*Campal.escala+' a los 24 s.</small>':'')+
    '<details><summary>Objetivo y escala</summary><p>Acumula 45 segundos de ventaja ocupando más enseñas o rompe el frente enemigo. Al cabo de 150 segundos decide la ventaja y, en empate, los efectivos en pie.</p>'+
    '<p>Cada plaza representa 12 combatientes. La compañía ocupa las tres unidades de línea. La caballería, los peltastas y los refuerzos son apoyo. Solo tu compañía regresa al censo con heridas o bajas.</p></details></div>'+
    formacionMapa(a)+'<label for="unidadLiga" class="ceja">Equipo de la línea</label><select id="unidadLiga">'+
    Liga.fuerzas(s).map(o=>'<option value="'+o.id+'" '+(o.falta?'disabled ':'')+(o.id===unidadLiga?'selected':'')+'>'+o.nombre+(o.falta?' · '+o.falta:'')+'</option>').join('')+'</select>'+
    (a.destacamento.relevo?'<b class="bien">Relevo de veteranos incluido</b>':'<label class="relevoLiga"><input id="relevoLiga" type="checkbox" '+(relevos?'checked ':'')+(s.poblacion<30?'disabled':'')+'> Relevo · '+(s.poblacion<30?'Requiere 30 habitantes':'3 de plata y 3 de grano')+'</label>')+
    '<details class="riesgo"><summary>Asamblea · '+a.votos+' de 16 votos necesarios</summary><p>'+a.bancadas.map(g=>g.nombre+' '+g.votos+'/'+g.total).join(' · ')+'</p>'+
    '<p>Victoria · +6 de plata y +5 de concordia. La derrota cuesta 5 de concordia y 4 de apoyo en '+P.facciones[c.bando].nombre+'. Las pérdidas afectan a la población, la enfermería y las familias.</p></details>'+
    '<div class="despachoLiga"><div class="fila"><span>Coste</span><strong>'+pagar(a.coste)+'</strong></div>'+
    (a.motivo?'<p class="alerta">'+a.motivo+'</p>':'')+principal('enviarCampo',ico('lanzas',20)+'Desplegar ejércitos',a.ok)+'</div>'+
    (a.votos<16?btn('asamblea','Negociar votos','discreto'):'');
}
function informeCampo(r){
  const p=r.campal;if(!p)return '';
  return '<div class="previaCampo"><b>'+html(p.terreno)+' · '+relojCampo(p.segundos)+' · '+html(p.razon)+'</b>'+
    '<p>Figuras fuera de combate · '+p.propios+' propias y '+p.rivales+' rivales. '+Liga.ciudades[p.k].nombre+' pierde '+p.bajas+' efectivos de campaña y '+p.plaza+' de defensa local.</p>'+
    (p.inter?'<p>'+(r.victoria?'Se cancela la expedición enemiga.':'El enemigo conserva su orden de marcha.')+'</p>':'')+'</div>';
}
function enviarCampo(){
  const r=Liga.enviar(s,destino,'armas',unidadLiga,relevos,cuerpoLiga,ordenFrente,enemigoCampo);
  if(!r.ok){aviso(r.motivo);return}
  guardar();pantalla();abrirBatalla();
}
function abrirCampo(e){
  cerrar();carta.mostrar(false);
  const host=$('granCampo'),B=Campal,b=B.restaurar(s,e),q=b.q,f=b.f;
  const ciudadRival=Liga.ciudades[q.k].nombre,lugar=Liga.ciudades[e.id].nombre;
  const boton=(k,t,cl='',titulo='')=>'<button type="button" class="'+cl+'" data-bat="'+k+'" title="'+titulo+'">'+t+'</button>';
  const id=k=>host.querySelector('[data-bat="'+k+'"]');
  const cambio=(el,t)=>{if(el.textContent!==String(t))el.textContent=t};
  let sel=1,pausa=true,vel=1,reloj=b.t*.5,previo=performance.now(),acum=0,raf=0,escena=null;
  let plan=e.ordenes.findLast(o=>o[2]==='desplegar')?.[3]||0;
  let mensaje='',hasta=0;
  const carteles=['Izquierda','Centro','Derecha','Jinetes','Peltastas','Refuerzo'];
  host.hidden=false;
  host.innerHTML='<div id="valle"></div>'+
    '<div class="cieloCampo"><div class="tituloCampo"><div class="ceja">'+f.nombre+' · '+fecha(s.turno)+'</div><h2>'+lugar+'</h2><small>'+f.tiempo+' · '+coordenadas(f)+'</small></div>'+
    '<div class="marcadorCampo"><div class="cuentaCampo"><strong>Calípolis <b id="azules"></b></strong><time id="tiempoBat"></time><strong><b id="rojos"></b> '+ciudadRival+'</strong></div>'+
    '<div class="barraCampo"><i id="avanceBat"></i></div><div id="objetivoBat"></div></div>'+
    '<div class="salidasCampo">'+boton('ayuda','?','','Cómo jugar')+boton('mapa',ico('mundo',17)+'Guardar y salir')+'</div></div>'+
    '<div id="mensajeCampo"></div><div class="opticaCampo">'+
    boton('mas',ico('mas',17),'','Acercar')+boton('menos',ico('menos',17),'','Alejar')+boton('vista',ico('centro',17),'','Vista general')+boton('cerca',ico('vista',18),'','Seguir a la unidad')+boton('girar','↻','','Girar')+'</div>'+
    '<div class="pieCampo"><div class="datosCampo"><span id="estadoBat"></span><span id="ordenBat"></span></div>'+
    '<div class="panelCampo"><div id="lineaBat">'+boton('todos','Todos','fichaBat','Seleccionar todo el ejército')+
    b.grupos.slice(0,6).map(u=>!u.max?'':boton('fila'+u.i,'<span>'+carteles[u.i]+'</span><b></b>','fichaBat',B.tropas[u.i])).join('')+'</div>'+
    '<div class="relojCampo">'+boton('velocidad','1×')+boton('pausa','Comenzar','jugarBat')+'</div>'+
    '<div id="estrategiaBat">'+boton('avanzar','Avanzar','','Tomar la enseña más próxima')+boton('mantener','Resistir','','Fijar posición y reforzar la defensa')+
    boton('cargar','Cargar','','Acelerar y golpear durante seis segundos')+boton('replegar','Replegar','','Regresar a retaguardia para recuperar moral y energía')+'</div>'+
    '<div id="despliegueBat">'+['En línea','Invertir alas','En cuña'].map((t,i)=>boton('plan'+i,t)).join('')+'</div></div></div>'+
    '<div id="veloBat" hidden><div class="cajaBat"></div></div>';
  const fondo=Array.from(host.parentElement.children).filter(el=>el!==host&&!el.inert);
  for(const el of fondo)el.inert=true;
  id('pausa').focus({preventScroll:true});
  const sesion={regresar(fin){
    if(window.operacionPolis!==sesion)return;
    cancelAnimationFrame(raf);escena?.cerrar();window.operacionPolis=null;
    document.removeEventListener('keydown',teclas,true);document.removeEventListener('visibilitychange',oculto);
    window.removeEventListener('pagehide',guardar);host.onclick=null;host.hidden=true;host.replaceChildren();
    for(const el of fondo)el.inert=false;
    const parte=fin?Liga.resolver(s,{}):null;
    guardar();ciudad.refrescar(s);destino=e.id;carta.mostrar(true);pantalla();
    if(parte)parteLiga();else aviso(memoria?'Batalla en pausa. Reanúdala desde el mapa.':'Batalla en pausa. El navegador no ha podido guardar.');
  }};
  window.operacionPolis=sesion;
  function decir(t){mensaje=t;hasta=performance.now()+2400}
  function orden(k,x,z){
    if(!B.emitir(b,e,sel,k,x,z))return;
    decir((sel===6?'Ejército':B.tropas[sel])+' · '+B.ordenes[k]);guardar();escena.actualizar();refrescar();
  }
  function marcar(x,z){
    if(b.final)return;
    if(f.tipo==='playa'&&x*f.lado>Relieve.orilla(f,z)-8||f.tipo==='paso'&&Math.abs(x)>28+Math.abs(z)*.38){
      decir('Paso cerrado · elige otro punto');return;
    }
    orden('ir',Math.round(x*10)/10,Math.round(z*10)/10);
    decir(Relieve.zona(f,x,z)+' · Marcha ordenada');
  }
  function elegir(j){
    if(j>=6&&j<12){orden('atacar',j,0);return}
    if(j<6&&!b.grupos[j].max)return;
    sel=j;refrescar();
  }
  function ficha(t,sub,cuerpo,accion){
    pausa=true;$('veloBat').hidden=false;
    $('veloBat').firstElementChild.innerHTML='<div class="ceja">'+sub+'</div><h2>'+t+'</h2>'+cuerpo+accion;
    refrescar();
  }
  function ayuda(){
    ficha('Consejo de guerra',f.nombre+' · '+lugar,'<p>'+f.consejo+'</p>'+
      '<p><b>Gana 45 segundos de ventaja.</b> Mantén más enseñas que el adversario. La superioridad de efectivos y moral decide cada posición. Si nadie llega a 45, a los 150 s cuenta la ventaja y después la fuerza en pie.</p>'+
      '<p>Selecciona una unidad azul y toca el suelo para moverla, una enseña para ocuparla o una unidad roja para atacarla. Los jinetes castigan el flanco. Los peltastas lanzan a distancia. Repliega las líneas cansadas antes de que huyan.</p>'+
      '<p>Arrastra para recorrer el campo. Usa la rueda para acercarte y el botón derecho para girar. Teclas 1 a 6 para seleccionar, 0 para todos y espacio para pausar.</p>'+
      (q.extra?'<p>Refuerzo aliado · '+q.extra*B.escala+' a los '+q.llegada+' s.</p>':'')+(q.aux?'<p>Refuerzo rival · '+q.aux*B.escala+' a los 24 s.</p>':''),
      boton('cerrar','Volver al campo','jugarBat'));
  }
  function desenlace(){
    const r=B.resultado(s,e,false),g=r.campal;
    guardar();tono(r.victoria?780:190);
    ficha(r.victoria?'Victoria':'Derrota',lugar+' · '+relojCampo(g.segundos),
      '<h3>'+g.razon+'</h3><p>Figuras fuera de combate</p><div class="bandosCampo"><span>Calípolis <b>'+g.propios+'</b></span><span>'+ciudadRival+' <b>'+g.rivales+'</b></span></div>'+
      '<p>'+Ejercito.nombres[e.destacamento.i]+' · '+r.revista.filter(n=>n===3).length+' caídos y '+r.revista.filter(n=>n===1||n===2).length+' heridos antes de recibir atención médica.</p>',
      boton('fin','Recibir el parte','jugarBat'));
  }
  function refrescar(){
    const u=b.grupos[sel],todos=sel===6;
    cambio($('azules'),B.puntos(b,0));cambio($('rojos'),B.puntos(b,1));cambio($('tiempoBat'),relojCampo((B.limite-b.t)/2));
    $('avanceBat').style.width=50+50*b.ventaja/B.meta+'%';
    cambio($('objetivoBat'),(b.ventaja?(b.ventaja>0?'Calípolis':'Rival')+' · '+Math.abs(b.ventaja)+' / 45 s':'Ocupa más enseñas durante 45 s'));
    cambio(id('pausa'),pausa?(b.t?'Continuar':'Comenzar'):'Pausa');
    cambio(id('velocidad'),vel+'×');
    $('despliegueBat').hidden=!!b.t||!pausa;
    id('todos').classList.toggle('activo',todos);
    for(const a of b.grupos.slice(0,6)){
      if(!a.max)continue;
      const el=id('fila'+a.i);el.classList.toggle('activo',a.i===sel);
      el.style.setProperty('--moral',Math.round(a.moral)+'%');el.disabled=a.huida;
      cambio(el.lastElementChild,a.espera?Math.ceil(a.espera/2)+' s':a.huida?'En fuga':B.numero(a));
    }
    for(let i=0;i<3;i++)id('plan'+i).classList.toggle('activo',i===plan);
    for(const k of ['avanzar','mantener','replegar','cargar']){
      id(k).classList.toggle('activo',!todos&&(u.orden===k||k==='cargar'&&u.carga>0));
      id(k).disabled=!todos&&(u.huida||k==='cargar'&&(u.i===4||u.recarga>0||u.fatiga>75||!!u.espera));
    }
    cambio(id('cargar'),!todos&&u.recarga?'Carga · '+Math.ceil(u.recarga/2)+' s':'Cargar');
    cambio($('estadoBat'),todos?'Todo el ejército':B.tropas[sel]+' · '+Relieve.zona(f,u.x,u.z)+' · Moral '+Math.round(u.moral)+' · Fatiga '+Math.round(u.fatiga));
    cambio($('ordenBat'),todos?'Selecciona una orden':u.huida?'En fuga':B.ordenes[u.orden]+(u.ataque>=0?' · En combate':''));
    cambio($('mensajeCampo'),performance.now()<hasta?mensaje:b.aviso>b.t?b.noticia:!b.t?f.consejo:pausa?'En pausa · Puedes dar órdenes':'');
  }
  function alternar(){
    pausa=!pausa;acum=0;previo=performance.now();guardar();refrescar();tono(pausa?300:455);
  }
  function mando(k){
    if(k==='fin'&&b.final){sesion.regresar(true);return}
    if(k==='mapa'){sesion.regresar(false);return}
    if(k==='cerrar'){$('veloBat').hidden=true;return}
    if(!$('veloBat').hidden||b.final)return;
    if(k==='ayuda')ayuda();
    else if(k==='pausa')alternar();
    else if(k==='todos')elegir(6);
    else if(k==='velocidad'){vel=vel===1?2:vel===2?4:1;refrescar()}
    else if(k.startsWith('plan')&&!b.t){plan=Number(k.slice(4));B.emitir(b,e,6,'desplegar',plan);guardar();escena.actualizar();refrescar()}
    else if(k.startsWith('grupo'))elegir(Number(k.slice(5)));
    else if(k.startsWith('fila'))elegir(Number(k.slice(4)));
    else if(k.startsWith('hito')){const h=b.hitos[Number(k.slice(4))];marcar(h.x,h.z)}
    else if(B.ordenes[k])orden(k);
    else escena.ajustar(k);
  }
  function teclas(ev){
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    const k=ev.key;
    if(!['Escape',' ','0','1','2','3','4','5','6','+','-','?'].includes(k))return;
    ev.preventDefault();ev.stopPropagation();if(ev.repeat)return;
    if(k==='Escape'){if(b.final)return;if(!$('veloBat').hidden)mando('cerrar');else if(!pausa)alternar();else ayuda()}
    else mando(k===' '?'pausa':k==='0'?'todos':k==='+'?'mas':k==='-'?'menos':k==='?'?'ayuda':'fila'+(Number(k)-1));
  }
  function oculto(){if(document.hidden&&!pausa)alternar()}
  function pintar(t){
    if(window.operacionPolis!==sesion)return;
    const dt=Math.max(0,Math.min(.25,(t-previo)*.001));previo=t;
    if(!pausa){
      reloj+=dt*vel;acum+=dt*vel;
      while(acum>=.5&&!b.final){
        B.paso(b);e.turno=b.t;acum-=.5;
        if(b.t%4===0)guardar();
        if(b.final)desenlace();
      }
    }
    if(!document.hidden){refrescar();escena.dibujar(reloj,sel,dt*vel,pausa)}
    raf=requestAnimationFrame(pintar);
  }
  host.onclick=ev=>{const el=ev.target.closest('[data-bat]');if(el&&!el.disabled)mando(el.dataset.bat)};
  document.addEventListener('keydown',teclas,true);document.addEventListener('visibilitychange',oculto);
  window.addEventListener('pagehide',guardar);
  try{
    escena=valle($('valle'),b,marcar);
    if(b.final)desenlace();
    pintar(performance.now());
  }catch(err){
    console.error(err);
    ficha('No se pudo abrir el campo',lugar,'<p>Tu expedición sigue en el mapa. Puedes reanudarla.</p>',boton('mapa','Volver al mapa','jugarBat'));
  }
}
