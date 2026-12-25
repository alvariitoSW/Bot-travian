/* Cancillería, informes y órdenes de Calípolis. */
let capaMar='campana',potenciaVista='roma',seccionExt='potencias',defensaVista=null,companiaExt=0,filtroMar='todo',seguirMar=null;
const capasMar={campana:['Campaña','lanzas'],comercio:['Convoyes','barco'],dominios:['Influencia','bandera']};
const estadosMar={tomar:'Conquista',saquear:'Incursión',cubrir:'Defensa',volver:'Retirada',reunir:'Reagrupamiento',asedio:'Bloqueo'};
const ext=()=>s.liga.mundo;
const lugarMar=id=>Liga.ciudades[id].nombre;
const circuloMar=k=>'<i class="siglaMar" style="--pabellon:'+Mundo.potencias[k].color+'">'+Mundo.potencias[k].sigla+'</i>';
const afinMar=n=>'<strong class="'+(n<0?'mal':n>=20?'bien':'neutro')+'">'+signo(n)+'</strong>';
const tiempoMar=e=>e.a?cantidadMil(e.fin-ext().hoy,'estación','estaciones'):'En posición';
const trayectoMar=e=>lugarMar(e.en)+(e.a?' → '+lugarMar(e.a):'');
const datosMar=k=>ext().f[k];
function avisosMar(){
  return s.liga.socios.flatMap(id=>Mundo.ataques(s,id).filter(k=>!Mundo.pacto(s,k)&&datosMar(k).e.fin>ext().p[id].salvo&&datosMar(k).rel<32)
    .map(k=>({k,id,e:datosMar(k).e}))).sort((a,b)=>a.e.fin-b.e.fin);
}
function notificarMar(){
  const o=ext().oferta,p=avisosMar()[0];
  const nuevo=ext().historial.find(n=>n.t===ext().hoy&&n.tipo==='conquista');
  if(s.liga.amenaza||s.liga.expedicion||s.promesas.length>1)return;
  const texto=p?lugarMar(p.k)+' avanza sobre '+lugarMar(p.id):o?'Oferta de '+lugarMar(o.k):nuevo?lugarMar(nuevo.actor)+' toma '+lugarMar(nuevo.id):'Noticias del exterior';
  $('izquierda').insertAdjacentHTML('beforeend',btn(p?'potencia:'+p.k:o?'ofertaMar':'diarioMar',ico(p?'alerta':o?'barco':'mundo',17)+'<span>'+texto+'</span>','pacto cristal avisoExt'+(p?' peligro':'')));
}
function enlaceExterior(){
  const o=ext().oferta,p=avisosMar()[0];
  return btn('exterior',ico('mundo',19)+'<b>Exterior</b><span>'+(p?'Marcha hacia '+lugarMar(p.id):o?'Oferta de '+lugarMar(o.k):'Ocho potencias · '+s.liga.socios.length+' alianzas')+'</span>'+ico('ir',14),'alConsejo');
}
function controlesMar(){
  const w=ext(),o=w.oferta,av=avisosMar()[0];
  $('mandoMar').innerHTML='<div class="capasMar cristal">'+Object.entries(capasMar).map(([k,[t,icon]])=>
    btn('capaMar:'+k,ico(icon,17)+'<span>'+t+'</span>',k===capaMar?'marActual':'','title="'+t+'" aria-label="'+t+'" aria-pressed="'+(k===capaMar)+'"')).join('')+'</div>'+
    btn('exterior',ico('pergamino',18)+'<span>Exterior</span>'+(o||av?'<i></i>':''),'abrirExt cristal','title="Exterior (X)" aria-label="Exterior"');
  const noticia=w.historial.find(n=>n.t===w.hoy&&['alerta','conquista','choque'].includes(n.tipo));
  const flete=capaMar==='comercio'?Mercado.parte(s).envio:null;
  const top=flete?(flete.motivo||lugarMar(flete.id)+' · +'+flete.n+' de '+flete.bien+' por '+flete.coste+' de plata'):av?lugarMar(av.k)+' marcha a '+lugarMar(av.id)+' · '+tiempoMar(av.e):
    noticia?noticia.texto:o?lugarMar(o.k)+' propone '+Mundo.contratos[o.tipo].motivo.toLowerCase()+'.':'Consulta los movimientos de esta estación.';
  const leyenda=capaMar==='dominios'?'<div class="claveMar">'+Mundo.ids.map(k=>btn('potencia:'+k,circuloMar(k)+lugarMar(k))).join('')+'</div>':'';
  const cuenta=capaMar==='comercio'?Mundo.ids.filter(k=>datosMar(k).convoy).length+' convoyes de trigo':capaMar==='campana'?Mundo.ids.filter(k=>datosMar(k).e.a).length+' ejércitos en marcha':'Zonas de influencia';
  $('informeMar').innerHTML=leyenda+'<div class="titularMar cristal">'+btn(capaMar==='comercio'?'lonja:rutas:'+(flete?.id||''):av?'potencia:'+av.k:noticia?'diarioMar':o?'ofertaMar':'diarioMar','<span><small>'+cuenta+'</small><b>'+top+'</b></span>','portadaMar')+(capaMar==='comercio'?btn('lonja:rutas:'+(destino||flete?.id||''),ico('barco',18)+'Lonja','abrirDiario'):btn('diarioMar',ico('libro',18)+'Diario','abrirDiario'))+'</div>';
}
function puertoExterior(c){
  const w=ext(),p=w.p[c.id],k=p.dueno;
  const avisos=Mundo.ataques(s,c.id).filter(k=>!s.liga.socios.includes(c.id)||(!Mundo.pacto(s,k)&&datosMar(k).rel<32&&datosMar(k).e.fin>p.salvo));
  const soberania=btn('potencia:'+k,circuloMar(k)+'<b>'+lugarMar(k)+'</b><span>Defensa '+p.def+'</span>'+afinMar(w.f[k].rel)+ico('ir',14),'soberania');
  const lugar=Mercado.parte(s).nodos[c.id];
  const precio=btn('lonja:rutas:'+c.id+':grano',ico('barco',16)+'Lonja · '+(lugar.cierre||('12 de grano por '+lugar.granoPrecio.compra+' de plata'))+ico('ir',14),'saludLonja');
  return '<div class="estadoMar">'+soberania+precio+avisos.map(j=>btn('potencia:'+j,ico('alerta',15)+lugarMar(j)+' · '+w.f[j].e.n+' efectivos · '+tiempoMar(w.f[j].e),'avanzaMar')).join('')+
    (p.corte>=w.hoy?'<small class="mal">Puerto saqueado · Sin entregas hasta la próxima estación.</small>':'')+
    (w.guardia?.id===c.id?'<small class="bien">Guarnición de '+Ejercito.nombres[w.guardia.i]+'</small>':'')+'</div>';
}
function ordenExt(tipo,k,id=null,i=0){
  const r=Mundo.orden(s,tipo,k,id,i),libre=tipo==='volver';
  const apoyo=Object.entries(r.apoyo).map(([b,n])=>'<span style="color:'+color[b]+'">'+P.facciones[b].nombre+' '+signo(n)+'</span>').join(' · ');
  return '<article class="acuerdoMar">'+btn('ordenExt:'+tipo+':'+k+':'+(id||'')+':'+i,'<b>'+r.texto+'</b><span class="precioMil">'+pagar(r.coste)+'</span>','secundario',r.ok?'':'disabled')+
    '<p>'+r.efecto+'</p>'+(!libre?'<div class="urnaMar"><b class="'+(r.votos>=16?'bien':'mal')+'">'+r.votos+'/16 votos</b><span>'+apoyo+'</span></div>':'')+
    (r.motivo?'<small class="mal">'+r.motivo+'</small>':'')+'</article>';
}
function ofertaMar(){
  const o=ext().oferta;
  return o?'<section class="propuestaMar"><div class="ceja">Hasta '+fecha(o.vence)+'</div><h3>'+lugarMar(o.k)+' · '+Mundo.contratos[o.tipo].motivo+'</h3>'+ordenExt('aceptar',o.k)+'</section>':
    '<p>La próxima delegación presentará su propuesta al avanzar la estación.</p>';
}
function fichaExt(k){
  const w=ext(),f=w.f[k],e=f.e,info=Mundo.potencias[k];
  const aliados=Mundo.ids.filter(b=>b!==k&&Mundo.afinidad(w,b,k)>=32);
  const rivales=Mundo.ids.filter(b=>b!==k&&Mundo.afinidad(w,b,k)<=-25&&!Mundo.tregua(w,k,b));
  const treguas=Mundo.ids.filter(b=>Mundo.tregua(w,k,b));
  const lista=Mundo.enclaves.filter(id=>w.p[id].dueno===k);
  const tropas='<div class="destacadoMar"><div class="fila"><b>'+info.fuerza+'</b><span class="ceja">'+estadosMar[e.tipo]+'</span></div>'+
    '<h3>'+trayectoMar(e)+'</h3><div class="fila"><span>'+e.n+' efectivos · '+e.pan+' de víveres</span><strong>'+tiempoMar(e)+'</strong></div>'+
    '<p>'+e.razon+'</p>'+btn('seguirMar:'+k,ico('vista',17)+'Localizar ejército','enlaceMil')+
    (e.a&&Campal.amenazas(s,e.a).includes(k)?principal('interceptar:'+k,'Gran batalla · '+lugarMar(e.a)):'')+'</div>';
  const links=a=>a.length?a.map(j=>btn('potencia:'+j,circuloMar(j)+lugarMar(j),'potChica')).join(''):'Ninguno';
  return '<div class="expedienteMar"><section><div class="fila"><h3>'+lugarMar(k)+'</h3><b>Relación '+afinMar(f.rel)+'</b></div><p>'+info.meta+'</p>'+
    '<div class="tesoroExt"><span>'+recurso('plata',20)+f.plata+' de plata</span><span>'+recurso('grano',20)+f.grano+' de grano</span><span>'+f.triunfos+' victorias</span></div>'+tropas+
    (f.convoy?btn('seguirCarga:'+k,ico('barco',18)+'<span>Convoy · '+trayectoMar(f.convoy)+'<small>4 de grano · '+tiempoMar(f.convoy)+'</small></span>'+ico('ir',14),'convoyExt'):'<small>Sin convoy en ruta.</small>')+
    '<div class="ceja">Puertos bajo su control</div><div class="listaExt">'+lista.map(id=>btn('destino:'+id,lugarMar(id)+ico('ir',13),'potChica')).join('')+'</div>'+
    '<div class="ceja">Aliados</div><div class="listaExt">'+links(aliados)+'</div><div class="ceja">Rivales</div><div class="listaExt">'+links(rivales)+'</div>'+
    (treguas.length?'<div class="ceja">Treguas vigentes</div><div class="listaExt">'+links(treguas)+'</div>':'')+'</section>'+
    '<aside><div class="ceja">Embajada de Calípolis</div>'+
    (w.oferta?.k===k?ofertaMar():'')+
    (Mundo.pacto(s,k)?'<p class="bien">Libre tránsito hasta '+fecha(f.paz)+'.</p>':ordenExt('paz',k))+
    ordenExt('ayuda',k)+ordenExt('embargo',k)+btn('asamblea','Negociar votos','enlaceMil')+'</aside></div>';
}
function potenciasExt(){
  return '<div class="potenciasExt"><nav>'+Mundo.ids.map(k=>{
    const f=datosMar(k);
    return btn('potencia:'+k,circuloMar(k)+'<span><b>'+lugarMar(k)+'</b><small>'+estadosMar[f.e.tipo]+(ext().oferta?.k===k?' •':'')+'</small></span>'+afinMar(f.rel),potenciaVista===k?'potActiva':'');
  }).join('')+'</nav>'+fichaExt(potenciaVista)+'</div>';
}
function guardiaExt(){
  const w=ext(),g=w.guardia,alianzas=s.liga.socios;
  if(!alianzas.includes(defensaVista))defensaVista=g?.id||alianzas[0];
  const act=g?.id||defensaVista;
  const serie=alianzas.map(id=>btn('guarnicion:'+id,lugarMar(id)+(Mundo.ataques(s,id).length?' •':''),'potChica '+(id===act?'marActual':''))).join('');
  return '<div class="expedienteMar"><section><h3>Defensa de la liga</h3><p>Un contingente puede proteger un puerto aliado durante dos cierres. Sus soldados permanecen fuera del cuartel hasta su regreso.</p>'+
    (g?'<div class="destacadoMar"><div class="ceja">Hasta '+fecha(g.fin)+'</div><h3>'+Ejercito.nombres[g.i]+' · '+lugarMar(g.id)+'</h3>'+ordenExt('volver',w.p[g.id].dueno,g.id,g.i)+'</div>':alianzas.length?
    '<div class="ceja">Destino</div><div class="listaExt">'+serie+'</div><div class="ceja">Compañía</div><div class="listaExt">'+[0,1,2].map(i=>btn('companiaExt:'+i,Ejercito.nombres[i]+' · '+Ejercito.estado(s,i).sanos,'potChica '+(i===companiaExt?'marActual':''))).join('')+'</div>'+
    ordenExt('proteger',w.p[act].dueno,act,companiaExt):'<p>Firma un tratado o gana una expedición para establecer tu primera alianza.</p>')+
    btn('ejercito',ico('escudoMil',18)+'Revistar las compañías','secundario')+
    '</section><aside><h3>Riesgos para el comercio</h3>'+
    (s.liga.amenaza?btn('destino:'+s.liga.amenaza.id,'Salvar '+lugarMar(s.liga.amenaza.id),'principal'):'')+
    (avisosMar().map(({k,id,e})=>btn('potencia:'+k,circuloMar(k)+lugarMar(k)+' avanza sobre '+lugarMar(id)+' · '+tiempoMar(e),'convoyExt')).join('')||'<p>Ningún ejército en marcha amenaza los puertos de la liga.</p>')+
    '<div class="ceja">Leyes de política exterior</div>'+['escoltas','consules'].map(k=>btn('ley:'+k,(k==='escoltas'?'Escoltas estatales':'Cónsules mercantes')+(s.leyes.includes(k)?' · Vigente':''),'secundario')).join('')+
    btn('puertos','Consultar todos los puertos','enlaceMil')+'</aside></div>';
}
function diarioMar(){
  const categorias={todo:'Todo',guerra:'Conflictos',marcha:'Marchas',comercio:'Convoyes',pacto:'Diplomacia'};
  const w=ext();
  const noticias=w.historial.filter(n=>filtroMar==='todo'||n.tipo===filtroMar||filtroMar==='guerra'&&['alerta','conquista','choque'].includes(n.tipo));
  const filtros=Object.entries(categorias).map(([id,t])=>btn('filtroMar:'+id,t,'potChica '+(filtroMar===id?'marActual':''))).join('');
  return '<div class="archivoExt"><div class="listaExt">'+filtros+'</div>'+
    (noticias.map(n=>'<div class="lineaExt">'+circuloMar(n.actor)+'<div><small>'+fecha(n.t)+' · '+lugarMar(n.actor)+'</small><p>'+html(n.texto)+'</p></div>'+btn('destino:'+n.id,lugarMar(n.id)+ico('ir',14),'enlaceMil')+'</div>').join('')||'<p>No hay noticias de este tipo.</p>')+'</div>';
}
function exterior(seccion='potencias',mensaje=''){
  seccionExt=seccion;
  const w=ext();
  const tabs=[['potencias','Potencias'],['defensa','Guarnición'],['diario','Diario']];
  modal('exterior','Consejo exterior',fecha(s.turno)+' · '+cantidadMil(s.acciones,'acción','acciones'),
    '<div class="pestMil">'+tabs.map(([k,t])=>btn('seccionExt:'+k,t,seccion===k?'activoMil':'')).join('')+
    '<span>'+(w.ultima===s.turno?'Decisión tomada':'Una decisión exterior disponible')+'</span></div>'+
    (mensaje?'<div role="status" class="noticiaMil">'+html(mensaje)+'</div>':'')+
    (seccion==='potencias'?potenciasExt():seccion==='defensa'?guardiaExt():diarioMar()),'puerto','exterior');
  $ventana.querySelector('.portada').insertAdjacentHTML('beforeend','<div class="tesoroMil">'+['plata','grano','piedra'].map(k=>'<span>'+recurso(k,20)+s[k]+'</span>').join('')+'</div>');
}
function ordenExterior(a){
  const [k,v,j,id,i]=a.split(':');
  switch(k){
    case 'cambiarCampana':location.assign(location.pathname+(enEstrecho||enInvierno?'':'?escenario=siracusa'));break;
    case 'vigilarEstrecho':cerrar();irMapa('siracusa');break;
    case 'capaMar':capaMar=v;seguirMar=null;renderAtlas();break;
    case 'exterior':exterior();break;
    case 'seccionExt':exterior(v);break;
    case 'potencia':case 'mercante':potenciaVista=v;exterior();break;
    case 'guarnicion':defensaVista=v||ext().guardia?.id;companiaExt=cuerpoLiga;exterior('defensa');break;
    case 'companiaExt':companiaExt=+v;exterior('defensa');break;
    case 'diarioMar':filtroMar='todo';exterior('diario');break;
    case 'filtroMar':filtroMar=v;exterior('diario');break;
    case 'ofertaMar':potenciaVista=ext().oferta?.k||potenciaVista;exterior();break;
    case 'seguirMar':case 'seguirCarga':{
      const merc=k==='seguirCarga';
      cerrar();capaMar=merc?'comercio':'campana';seguirMar={k:v,merc};
      if(!enMapa)irMapa();else elegirDestino(null);
      requestAnimationFrame(()=>{carta.medir();carta.frentes.centrar(v,merc)});
      break;
    }
    case 'ordenExt':{
      const r=Mundo.orden(s,v,j,id||null,+i,true);
      if(r.ok){guardar();ciudad.refrescar(s);pantalla();tono(540)}
      exterior(seccionExt,r.ok?r.texto+' · '+r.efecto:r.motivo);break;
    }
    default:return false;
  }
  return true;
}
function presentarEstrecho(){
  if(enPrecio)return inicioPrecio();
  if(enInvierno)return inicioInvierno();
  if(!enEstrecho)return;
  document.title='El estrecho de Siracusa · Hegemonía';
  const e=ext().f.alejandria.e;
  if(s.fin||s.turno!==6||ext().ultima===6||e.a!=='siracusa')return;
  modal('estrecho','El estrecho de Siracusa','Escenario · '+fecha(s.turno),
    '<p>La vigía de Cirene acaba de reconocer las velas de Alejandría. En una estación llegarán '+e.n+' efectivos. Si toman el puerto, Calípolis dejará de recibir cuatro de grano por estación.</p>'+
    '<p>Envía la Guardia del Ágora o negocia con Alejandría. También puedes interceptar sus víveres. Solo tienes una decisión exterior antes de que alcancen la costa.</p>'+
    (Campal.amenazas(s,'siracusa').includes('alejandria')?principal('interceptar:alejandria','Gran batalla · Defender la playa'):'')+
    btn('guarnicion:siracusa','Preparar la guarnición','secundario')+btn('potencia:alejandria','Negociar o interceptar suministros','secundario')+
    btn('vigilarEstrecho','Examinar el mapa','secundario')+btn('pasar','Esperar hasta otoño','discreto')+
    '<p class="nota">Este escenario tiene un guardado independiente. Desde el menú puedes reiniciarlo o volver a la campaña principal.</p>','puerto');
}
