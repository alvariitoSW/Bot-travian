/* Conexión con los controles de POLIS. La cámara urbana se conserva al salir al mar. */
let carta=null,enMapa=false,escalaInicial=false,destino=null,viaLiga='armas',unidadLiga='hoplita',relevos=false;
let cuerpoLiga=0,ordenFrente='vanguardia';
function prepararCuerpo(i){
  cuerpoLiga=i;relevos=false;
  const t=s.liga.ejercito.cuerpos[i].tropa;
  unidadLiga=Liga.fuerzas(s).some(f=>f.id===t&&!f.falta)?t:'hoplita';
}
const estLiga={capital:'Capital',abierta:'Disponible',lejana:'Ruta cerrada',peligro:'Bajo bloqueo',aliada:'Aliada'};
const iconoLiga={piedra:'montana',plata:'moneda',grano:'grano',concordia:'sol'};
Object.assign(trazos,{
  mundo:'M12 2a10 10 0 1 1-0.01 0M2 12h20M12 2q-9 10 0 20q9-10 0-20M4 6q8 4 16 0M4 18q8-4 16 0',
  lista:'M3 5H5M3 12H5M3 19H5M9 5H21M9 12H21M9 19H21',
  puerto:'M12 7V22M8 11H16M3 15Q4 20 12 22Q20 20 21 15M2 19L3 15L7 17M17 17L21 15L22 19M12 2a2.5 2.5 0 1 1-.01 0'
});
function accesoMapa(){
  const hay=s.liga.expedicion||s.liga.amenaza;
  return btn('mapamundo',ico('mundo',21)+'<span>Mapamundo</span>'+(hay?'<em>!</em>':''),'nav navMapa','title="Mapamundo (M)" aria-label="Mapamundo"');
}
const cargaLiga=c=>'<span class="cargaLiga">'+recurso(c.bien,19)+' +'+c.cantidad+' '+nombre[c.bien].toLowerCase()+'</span>';
function legadoLiga(){
  return '<p>La liga terminó con '+cantidadMil(s.liga.socios.length,'alianza')+'. El registro recoge '+cantidadMil(s.liga.tratados,'tratado')+', '+cantidadMil(s.liga.triunfos,'victoria')+' y '+cantidadMil(s.liga.reveses,'derrota')+'. El ejército recuerda a '+cantidadMil(s.liga.ejercito.caidos,'caído')+'.</p>'+btn('archivoMilitar','Ver el memorial','discreto');
}
function actualizarLiga(){
  const l=s.liga;
  if(!s.fin)notificarMar();
  const riesgo=!s.fin&&Mercado.parte(s).expuesto;
  const mercado=$('accesos').querySelector('[data-a="comercio"]');
  if(mercado&&riesgo){mercado.title='Comercio · '+cantidadMil(riesgo,'tramo sin cubrir','tramos sin cubrir');mercado.classList.add('navMapa');mercado.insertAdjacentHTML('beforeend','<em>!</em>')}
  if(!s.fin&&hayConsejo())$('izquierda').insertAdjacentHTML('beforeend',btn('consejoMilitar',ico('escudoMil',18)+'<span>'+(l.ejercito.duelos.length?'Familias de los caídos':'Honores pendientes')+'</span>','pacto cristal peligro'));
  if(!s.fin&&(l.expedicion||l.amenaza)){
    const c=Liga.ciudades[(l.expedicion||l.amenaza).id];
    $('izquierda').insertAdjacentHTML('beforeend',btn('destino:'+c.id,ico('lanzas',19)+'<span>'+(l.expedicion?'Reanudar en ':'Bloqueo de ')+c.nombre+'</span>','pacto peligro cristal'));
  }
  if(enMapa&&carta){
    if(s.fin){ocultarAtlas();return}
    if(destino&&!Liga.ciudades[destino])destino=null;
    renderAtlas();
  }
}
function irMapa(id=null){
  cerrar();activo=null;obra='';capa=false;
  if(!enMapa){
    pantalla();ciudad.suspendido=true;enMapa=true;
    document.body.classList.add('enMapa');$('mediterraneo').hidden=false;
    if(!carta){
      carta=new Atlas($('carta'),$('puertos'),elegirDestino);
      $('escala').innerHTML=icono('atlas:menos','menos','Alejar mapa')+icono('atlas:centro','centro','Ver el Mediterráneo')+icono('atlas:mas','mas','Acercar mapa');
    }
    carta.mostrar(true);
    if(!escalaInicial){carta.centrar();escalaInicial=true}
  }
  elegirDestino(id);
}
function ocultarAtlas(){
  carta?.mostrar(false);enMapa=false;destino=null;
  $('mediterraneo').hidden=true;document.body.classList.remove('enMapa','detalleLiga');
  ciudad.suspendido=false;ciudad.sucio=true;
}
function volverCiudad(){
  cerrar();ocultarAtlas();pantalla();
}
function elegirDestino(id){
  if(id==='cali')return volverCiudad();
  destino=id;viaLiga='armas';ordenFrente='vanguardia';
  const libres=[0,1,2].filter(i=>s.liga.mundo.guardia?.i!==i);
  prepararCuerpo(s.liga.expedicion?.destacamento.i??(libres.includes(cuerpoLiga)&&Ejercito.estado(s,cuerpoLiga).sanos>=8?cuerpoLiga:
    libres.sort((a,b)=>Ejercito.estado(s,b).sanos-Ejercito.estado(s,a).sanos)[0]));
  renderAtlas();
  if(id)carta.centrar(id);
}
function renderAtlas(){
  const l=s.liga,alerta=l.expedicion||l.amenaza;
  const puertos=l.socios.length;
  const margen=puertos===1?' aliado':' aliados';
  document.body.classList.toggle('detalleLiga',!!destino);
  $('brujula').innerHTML=btn('capital',ico('atras',17)+ico('casa',19)+'<span>Calípolis</span>','volverLiga cristal','aria-label="Volver a Calípolis"')+
    '<div class="rumbo cristal"><b>El Mediterráneo</b><small>'+fecha(s.turno)+' · '+puertos+margen+'</small></div>';
  $('marPie').innerHTML='<div class="grupoMar">'+btn('puertos',ico('lista',20)+'Puertos','secundario')+
    btn('ejercito',ico('escudoMil',20)+'<span>Ejército</span>','secundario','aria-label="Ejército"')+
    btn('asamblea',ico('voto',20)+'<span>Asamblea</span>','secundario','aria-label="Asamblea"')+
    (l.parte?btn('parte',ico('lanzas',19)+'<span>Último parte</span>','secundario','aria-label="Último parte"'):'')+'</div>'+
    (alerta?btn('destino:'+alerta.id,ico('alerta',18)+(l.expedicion?'Reanudar en ':'Bloqueo de ')+Liga.ciudades[alerta.id].nombre,'urgente'):
    '<div class="leyendaAtlas">'+[['abierta','Disponible'],['aliada','Aliada'],['lejana','Ruta cerrada']].map(([k,n])=>'<span class="'+k+'"><i></i>'+n+'</span>').join('')+'</div>')+
    '<div class="grupoMar turnoMar"><b>'+s.acciones+' '+(s.acciones===1?'acción':'acciones')+'</b>'+principal(s.fin?'fin':'pasar',(s.fin?'Desenlace':'Pasar estación')+ico('flecha',17))+'</div>';
  const emb=$('embajada');emb.hidden=!destino;
  if(destino)panelLiga();
  carta.actualizar(s,destino,capaMar);
  controlesMar();
}
function panelLiga(){
  const c=Liga.ciudades[destino],est=Liga.estado(s,c),l=s.liga;
  const emb=$('embajada'),defensa=est==='peligro',pending=l.expedicion;
  let cuerpo='';
  const origen=Liga.ciudades[c.origen],oponente=Mundo.opositor(s,c.id);
  if(pending){
    const ciudadPendiente=Liga.ciudades[pending.id];
    cuerpo='<h3>Misión en curso</h3><p>'+Ejercito.nombres[pending.destacamento.i]+' · '+pending.destacamento.ids.length+' efectivos en '+ciudadPendiente.nombre+'. La partida conserva las bajas y las órdenes del combate.</p>'+
      principal('reanudar','Reanudar batalla')+btn('renuncia','Ordenar la retirada','discreto peligro');
  }else if(est==='lejana'){
    cuerpo='<p>Necesitas una ruta abierta a Calípolis. Puedes llegar por cualquiera de los puertos vecinos.</p>'+
      principal('destino:'+origen.id,'Ver '+origen.nombre+ico('flecha',16));
  }else if(viaLiga==='campal'&&(est!=='aliada'||Campal.amenazas(s,c.id).includes(enemigoCampo))){
    cuerpo=preparacionCampo(c);
  }else if(est==='aliada'){
    const aliado={tarento:'Puedes reclutar legionarios.',roma:'Puedes reclutar triarios.',siracusa:'Puedes reclutar guerreros galos.'}[c.id];
    cuerpo=Campal.amenazas(s,c.id).map(k=>principal('interceptar:'+k,ico('lanzas',17)+'Interceptar a '+Liga.ciudades[k].nombre)).join('')+
      '<h3>Tratado vigente</h3><p>'+(Aliadas.prever(s,c.id).motivo?'La entrega está suspendida. Consulta las cuentas del consejo y la ruta para saber cómo recuperarla.':'El consejo de '+c.nombre+' ha autorizado la próxima entrega a Calípolis.')+'</p>'+
      btn('guarnicion:'+c.id,ico('escudoMil',18)+'Defender con una guarnición','secundario')+
      (aliado?'<p class="bien">'+aliado+'</p>':'')+btn('balance','Ver balance','secundario');
  }else{
    const armas=viaLiga==='armas',a=Liga.plan(s,c.id,viaLiga,unidadLiga,relevos,cuerpoLiga,ordenFrente);
    const [tipo,objetivo]=Liga.modos[a.modo];
    const ref=a.modo!=='duelo';
    const descripcion=defensa?(l.amenaza.autor?Liga.ciudades[oponente].nombre:'Una escuadra rival')+' interrumpe los envíos. Levanta el bloqueo antes del cierre de '+fecha(l.amenaza.vence)+'.':c.asunto;
    cuerpo='<p>'+descripcion+'</p><div class="vias">'+
      btn('via:armas',ico('lanzas',18)+(defensa?'Defender':'Batalla'),armas?'elegida':'')+
      btn('granBatalla','Gran batalla','viaGrande')+
      btn('via:pacto',ico('pergamino',18)+'Diplomacia',!armas?'elegida':'')+'</div>';
    if(armas){
      const ejercitos=Liga.fuerzas(s);
      cuerpo+='<div class="mision"><b>'+tipo+' · '+Liga.tropa[Mundo.rival(s,c)][0]+'</b><p>'+objetivo+'</p></div>'+
        formacionMapa(a)+'<label for="unidadLiga" class="ceja">Equipo de la compañía</label><select id="unidadLiga">'+
        ejercitos.map(f=>'<option value="'+f.id+'" '+(f.falta?'disabled ':'')+(f.id===unidadLiga?'selected':'')+'>'+f.nombre+(f.falta?' · '+f.falta:'')+'</option>').join('')+
        '</select><small>'+Liga.tropa[unidadLiga][1]+'</small>'+
        (a.destacamento.relevo?'<b class="bien">Relevo de veteranos incluido</b>':ref?'<label class="relevoLiga"><input id="relevoLiga" type="checkbox" '+(relevos?'checked':'')+(s.poblacion<30?'disabled':'')+'> Relevo '+(s.poblacion<30?'· Requiere 30 habitantes':'· 3 de plata y 3 de grano')+'</label>':'')+
        '<details class="riesgo"><summary>Si ganas, +6 de plata y +5 de concordia</summary><p>La derrota o retirada cuesta 5 de concordia y 4 de apoyo en '+P.facciones[c.bando].nombre+'. Cada ocho caídos acumulados se pierde un habitante. Los heridos pueden restar hasta 3 de concordia. Las familias de los caídos reclamarán ayuda si falta la ley de amparo.</p></details>';
    }else{
      cuerpo+='<p>'+(defensa?'Financia un salvoconducto. El puerto volverá a comerciar hoy.':'Paga la embajada para incorporar el puerto sin combatir. El tratado entra en vigor hoy.')+'</p>';
    }
    cuerpo+='<div class="aprobacion"><div class="fila"><b>Asamblea</b><b class="'+(a.votos>=16?'bien':'mal')+'">'+a.votos+' votos · mínimo 16</b></div>'+
      '<div class="bancadasLiga">'+a.bancadas.map(g=>'<span style="color:'+color[g.id]+'">'+g.nombre+' '+g.votos+'/'+g.total+'</span>').join('')+'</div></div>'+
      '<div class="despachoLiga"><div class="fila"><span>Coste</span><strong>'+pagar(a.coste)+'</strong></div>'+
      (a.motivo?'<p class="alerta">'+a.motivo+'</p>':'')+
      principal('enviar',armas?'Dirigir batalla':(defensa?'Pagar salvoconducto':'Firmar el tratado'),a.ok)+'</div>'+
      (a.votos<16?btn('asamblea','Negociar votos','discreto'):'');
  }
  if(l.socios.includes(c.id)&&!pending)cuerpo=estadoAliada(c.id)+cuerpo;
  const hijas=Object.keys(Mundo.ady[c.id]).map(k=>Liga.ciudades[k]);
  if(hijas.length&&!pending){
    cuerpo+='<div class="siguientes"><div class="ceja">Rutas desde '+c.nombre+'</div>'+
      hijas.map(o=>btn('destino:'+o.id,o.nombre+ico('ir',14),'salto')).join('')+'</div>';
  }
  emb.innerHTML='<div class="cabEmbajada" '+art(defensa?'tribunal':c.bien==='grano'?'agora':c.bien==='piedra'?'ciudad':'puerto')+'>'+
    icono('fuera','cerrar','Cerrar destino')+'<div class="ceja">'+estLiga[est]+' · '+P.facciones[c.bando].nombre+'</div><h2>'+c.nombre+'</h2>'+
    '<div class="ingreso">'+cargaActual(c)+'</div></div><div class="tratado">'+puertoExterior(c)+cuerpo+'</div>';
  emb.scrollTop=0;
}
function directorio(){
  const orden=['peligro','abierta','aliada','lejana'];
  const todos=[...Liga.puertos].sort((a,b)=>orden.indexOf(Liga.estado(s,a))-orden.indexOf(Liga.estado(s,b)));
  modal('puertos','Puertos de la liga','El Mediterráneo · '+s.liga.socios.length+' de '+Liga.puertos.length,
    '<p>El mandato original exige tres alianzas. Consulta las demás vías de victoria en Gobierno. Una ruta alternativa puede mantener abastecida la ciudad durante un bloqueo. Cada estación permite una misión y una decisión exterior.</p>'+
    '<div class="directorio">'+todos.map(c=>{
      const k=Liga.estado(s,c);
      return btn('destino:'+c.id,'<span class="'+k+'"><b>'+c.nombre+'</b><small>'+estLiga[k]+'</small></span>'+cargaActual(c,true)+ico('ir',14));
    }).join('')+'</div>','','medio');
}
function parteLiga(){
  const r=s.liga.parte;
  if(!r)return;
  const c=Liga.ciudades[r.id];
  modal('parte',html(r.texto),c.nombre+' · '+fecha(r.turno),
    '<p>'+cantidadMil(r.muertos,'caído')+' · '+cantidadMil(r.heridos,'herido')+(r.carros!==null?' · '+cantidadMil(r.carros,'carro')+' de 12':'')+'</p>'+
    '<div class="cambios">'+sumas({plata:r.cambio.plata,poblacion:r.cambio.poblacion,concordia:r.cambio.concordia})+'</div>'+
    (r.victoria?'<p>Previsión del puerto · '+cargaActual(c)+'. '+P.facciones[c.bando].nombre+' celebra la victoria.</p>'+avisoGobierno():
    '<p>El bando de '+P.facciones[c.bando].nombre+' pierde 4 de apoyo. Podrás volver a intentarlo en otra estación.</p>')+
    informeCampo(r)+informeMilitar(r)+principal('capital','Volver a Calípolis')+btn('destino:'+c.id,'Ver el puerto','discreto'),r.victoria?'puerto':'tribunal');
}
function enviarLiga(){
  const r=Liga.enviar(s,destino,viaLiga,unidadLiga,relevos,cuerpoLiga,ordenFrente);
  if(!r.ok){aviso(r.motivo);return}
  guardar();pantalla();tono(600);
  if(s.liga.expedicion)abrirBatalla();else aviso(r.texto);
}
function abrirBatalla(){
  const e=s.liga.expedicion;
  if(!e||window.operacionPolis)return;
  if(e.grande)return abrirCampo(e);
  cerrar();carta.mostrar(false);audio.pause();
  const host=$('expedicion');
  const marco=document.createElement('iframe');
  host.hidden=false;host.innerHTML='<div class="esperaLiga">Formando las tropas…</div>';
  marco.title='Batalla de '+Liga.ciudades[e.id].nombre;
  const sesion={
    datos:e,lugar:Liga.ciudades[e.id].nombre,sonido:musica,campo:teatroDeOperaciones,
    guardar(t,ordenes,revista){
      if(window.operacionPolis!==sesion||e!==s.liga.expedicion)return;
      if(t===e.turno&&ordenes.length===e.ordenes.length&&e.revista)return;
      e.ordenes=ordenes.filter(o=>o[1]!=='retirada');e.turno=t;e.revista=revista;guardar();
    },
    listo(){
      host.querySelector('.esperaLiga')?.remove();
      marco.focus();
    },
    regresar(resultado){
      if(window.operacionPolis!==sesion)return;
      window.operacionPolis=null;
      host.replaceChildren();host.hidden=true;
      if(resultado)Liga.resolver(s,resultado);
      guardar();ciudad.refrescar(s);destino=e.id;carta.mostrar(true);pantalla();
      if(musica)audio.play().catch(()=>{});
      if(resultado)parteLiga();else aviso('Expedición en pausa. Puedes reanudarla desde el mapa.');
    }
  };
  window.operacionPolis=sesion;
  // Mantén los binarios fuera del atributo del marco. Solo se inserta la edición local.
  marco.srcdoc='<!doctype html><script>document.write(parent.operacionPolis.campo)</script>';
  host.prepend(marco);
  setTimeout(()=>{
    const espera=host.querySelector('.esperaLiga');
    if(espera&&window.operacionPolis===sesion){
      espera.innerHTML='Todavía se está cargando el campo.'+btn('falloCampo','Guardar y volver al mapa','secundario');
    }
  },15000);
}
function ordenLiga(a){
  if(ordenCivil(a))return true;
  if(ordenLonja(a))return true;
  if(ordenGobierno(a))return true;
  if(ordenExterior(a))return true;
  if(ordenCuartel(a))return true;
  const [k,v]=a.split(':');
  switch(k){
    case 'mapamundo':irMapa(s.liga.expedicion?.id||null);break;
    case 'capital':volverCiudad();break;
    case 'destino':cerrar();if(!enMapa)irMapa(v);else elegirDestino(v);break;
    case 'fuera':elegirDestino(null);break;
    case 'atlas':if(v==='centro'){elegirDestino(null);carta.centrar()}else carta.escala(v==='mas'?1.3:1/1.3);break;
    case 'puertos':directorio();break;
    case 'via':viaLiga=v;panelLiga();break;
    case 'granBatalla':enemigoCampo='plaza';viaLiga='campal';panelLiga();break;
    case 'interceptar':{
      const id=s.liga.mundo.f[v]?.e.a;
      if(id&&Campal.amenazas(s,id).includes(v)){
        irMapa(id);enemigoCampo=v;viaLiga='campal';panelLiga();
      }
      break;
    }
    case 'enviarCampo':enviarCampo();break;
    case 'enviar':enviarLiga();break;
    case 'parte':parteLiga();break;
    case 'reanudar':abrirBatalla();break;
    case 'falloCampo':window.operacionPolis?.regresar(null);break;
    case 'renuncia':
      modal('renuncia','¿Retirar las tropas?','La expedición',
        '<p>La misión contará como derrota y perderás la inversión.</p>'+principal('retirarLiga','Confirmar retirada')+btn('salir','Cancelar','discreto'));break;
    case 'retirarLiga':
      if(s.liga.expedicion){Liga.resolver(s,{motivo:'retirada',caidos:0,heridos:0,carros:0});guardar();pantalla();parteLiga()}break;
    default:return false;
  }
  return true;
}
$('embajada').addEventListener('change',ev=>{
  const el=ev.target,scroll=$('embajada').scrollTop;
  if(el.id==='unidadLiga')unidadLiga=el.value;
  if(el.id==='cuerpoLiga')prepararCuerpo(+el.value);
  if(el.id==='ordenFrente')ordenFrente=el.value;
  if(el.id==='relevoLiga')relevos=el.checked;
  panelLiga();$('embajada').scrollTop=scroll;
});
function teclaLiga(e){
  if(window.operacionPolis)return true;
  if(e.target.tagName==='SELECT')return true;
  const k=e.key.toLowerCase();
  if(k==='b'){e.preventDefault();capital();return true}
  if(k==='c'){e.preventDefault();abrirLonja();return true}
  if(k==='g'){e.preventDefault();abrirGobierno();return true}
  if(k==='x'){e.preventDefault();exterior();return true}
  if(k==='j'){e.preventDefault();cuartel();return true}
  if(k==='m'){e.preventDefault();enMapa?volverCiudad():irMapa();return true}
  if(!enMapa)return false;
  const m={a:[-55,0],d:[55,0],w:[0,-55],s:[0,55],arrowleft:[-55,0],arrowright:[55,0],arrowup:[0,-55],arrowdown:[0,55]};
  if(k==='escape')destino?elegirDestino(null):volverCiudad();
  else if(k==='+'||k==='-')carta.escala(k==='+'?1.2:.83);
  else if(m[k])carta.mover(...m[k]);
  else if(k==='v')asamblea();
  else if(k===' '&&!document.activeElement?.matches('button:focus-visible'))pasar();
  else return true;
  e.preventDefault();return true;
}
