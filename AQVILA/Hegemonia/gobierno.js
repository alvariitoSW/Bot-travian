/* Gobierno de la Liga. Los botones consultan las mismas órdenes que se votan. */
let villaVista=null,dirigenteVista=null,seccionGob='ciudades';
function inicioInvierno(){
  document.title='El invierno de Siracusa · Hegemonía';
  if(s.turno!==4||s.fin||!s.liga.socios.includes('siracusa')||s.liga.gobierno.ultima===4)return;
  modal('invierno','El invierno de Siracusa','Escenario · Primera rendición de cuentas',
    '<p>La helada ha echado a perder seis sacos. El consejo de Siracusa se reserva el trigo y suspende la entrega de cuatro de grano. Los barcos tienen el paso libre.</p>'+
    '<p>Puedes enviar ocho de grano, comprar trigo a Cartago o movilizar a los labradores. Si esperas, el consejo intentará comprar trigo con su propio tesoro.</p>'+
    principal('gob:ciudades:siracusa','Escuchar al consejo')+btn('gob:elecciones','Consultar la mayoría','secundario')+
    btn('pasar','Dejar que decida Siracusa','discreto')+'<p class="nota">Este escenario tiene un guardado independiente. Puedes volver a la campaña desde el menú.</p>','agora');
}
const crisisGob=()=>s.liga.socios.find(id=>{const f=Aliadas.prever(s,id);return f.libre&&f.motivo});
function accesoGobierno(){
  return btn('gob',ico('pergamino',20)+'<span>Gobierno</span>'+((s.liga.politica.credito||crisisGob())?'<em>!</em>':''),'nav navMapa','title="Gobierno de la Liga (G)" aria-label="Gobierno"');
}
function enlacePolitico(){
  const a=Senado.escrutinio(s);
  return btn('gob:elecciones',ico('voto',19)+'<b>Gobierno</b><span>'+a.votos+'/30 escaños · Rival '+Senado.nombre(a.rival)+'</span>'+ico('ir',14),'alConsejo');
}
function avisoGobierno(){
  const id=crisisGob(),d=s.liga.politica.credito;
  return (d?btn('gob:dirigentes:'+d.i,ico('lanzas',18)+'<b>'+Senado.nombre(d.i)+' reclama el mérito</b><span>'+lugarMar(d.id)+'</span>'+ico('ir',14),'alConsejo'):'')+
    (id?btn('gob:ciudades:'+id,ico('alerta',18)+'<b>'+lugarMar(id)+'</b><span>'+Aliadas.prever(s,id).motivo+'</span>'+ico('ir',14),'alConsejo'):'');
}
function previsionEscrutinio(){
  if(s.turno%4||s.fin||s.liga.expedicion)return '';
  const copia=structuredClone(s);
  P.hacer(copia,{tipo:'pasar'});
  const a=copia.liga.politica.inviernos[0];
  return '<div class="dictamenGob"><b>Si cierras ahora · '+a.votos+'/30 escaños</b><p>'+
    (copia.fin?html(copia.fin.titulo)+' · '+html(copia.fin.texto):'La oposición de '+Senado.nombre(a.rival)+' tendría '+(30-a.votos)+' escaños. Desgaste '+a.guerra+' de 100.')+
    '</p>'+btn('gob:elecciones','Ver el escrutinio','enlaceMil')+'</div>';
}
function cargaActual(c,corta=false){
  if(!s.liga.socios.includes(c.id))return cargaLiga(c)+(corta?'':' por estación');
  const f=Aliadas.prever(s,c.id);
  if(!f.cantidad)return '<b class="mal">'+f.motivo+'</b>';
  return cargaLiga({...c,cantidad:f.cantidad})+(f.impuesto?' · +'+f.impuesto+' plata':'')+(f.gasto?' · −'+f.gasto+' plata':'')+(corta?'':' al cierre');
}
function estadoAliada(id){
  const f=Aliadas.prever(s,id);
  return btn('gob:ciudades:'+id,retrato('puerto')+'<span><b>'+Aliadas.titulo(f.v)+'</b><small>'+f.v.habitantes+' habitantes · '+f.v.lealtad+' de lealtad</small></span>'+ico('ir',16),'villaPuerto');
}
function datosGob(items){
  return '<div class="datosGob">'+items.map(([t,n])=>'<div><small>'+t+'</small><b>'+n+'</b></div>').join('')+'</div>';
}
const decisionGob=(k,r)=>btn('propuestaGob:'+k,'<span><b>'+r.texto+'</b><small>'+(r.motivo||r.efecto)+'</small></span><strong>'+(r.votos!==undefined?r.votos+' votos':pagar(r.coste)||'Sin coste')+'</strong>'+ico('ir',15),'decisionGob'+(r.ok?'':' aplazada'));
function vistaCiudades(){
  const lista=s.liga.socios;
  if(!lista.length)return '<div class="inicioGob"><h3>Tu primera alianza</h3><p>Elige una ciudad. Firma un tratado o gana la campaña para que su consejo se incorpore a la Liga.</p><div>'+
    Liga.puertos.filter(c=>c.origen==='cali').map(c=>btn('destino:'+c.id,retrato(c.bien==='grano'?'trigal':c.bien==='plata'?'mercado':'cantera')+'<b>'+c.nombre+'</b>'+cargaLiga(c),'fundarGob')).join('')+
    '</div>'+btn('abrirInvierno','Probar el invierno de Siracusa · Partida independiente','secundario')+'</div>';
  if(!lista.includes(villaVista))villaVista=crisisGob()||lista[0];
  const id=villaVista,f=Aliadas.prever(s,id),{v,c,sig}=f;
  const puertos=lista.map(k=>{
    const a=Aliadas.prever(s,k);
    return btn('gob:ciudades:'+k,'<b>'+lugarMar(k)+'</b><small class="'+(a.motivo?'mal':'')+'">'+(a.motivo||Aliadas.titulo(a.v)+' · '+a.v.lealtad+'%')+'</small>',id===k?'activo':'');
  }).join('');
  const deuda=s.liga.gobierno.compromiso;
  const aviso=id==='siracusa'&&deuda?'<div class="dictamenGob"><b>Compromiso · '+fecha(deuda.vence)+'</b><small>'+(deuda.tipo==='campesinos'?'Calípolis perderá 6 de grano en la cosecha.':'Hasta ese cierre no podrás interceptar los convoyes de Cartago.')+'</small></div>':'';
  const entrega=f.motivo?'<span class="mal">'+f.motivo+' · Sin entrega</span>':cargaActual(c);
  const fila=(t,n)=>'<div class="fila"><span>'+t+'</span><b>'+n+'</b></div>';
  return '<nav class="selectorGob">'+puertos+'</nav><div class="columnasGob"><section>'+
    '<div class="lugarGob" '+art(c.bien==='grano'?'agora':c.bien==='plata'?'puerto':'ciudad')+'><div class="ceja">'+Aliadas.titulo(v)+'</div><h2>'+c.nombre+'</h2><span>'+Aliadas.regimen(c,v)+'</span></div>'+
    datosGob([['Población',v.habitantes],['Puerto',v.puerto+' / 3'],['Lealtad',v.lealtad+'%'],['Tesoro',v.tesoro]])+
    '<div class="libroGob"><div class="ceja">Cuentas locales · '+fecha(s.turno)+'</div>'+
    fila('Grano almacenado',v.trigo)+fila('Cosecha',signo(f.cosecha))+fila('Consumo local','−'+f.consumo)+
    (f.perdida?fila('Pérdidas por helada','−'+f.perdida):'')+
    fila('Disponible antes de embarcar',f.disponible)+fila('Reserva mínima',f.reserva)+
    '<div class="saldoGob">'+entrega+'</div><p>'+sig.decision+'. Al cierre quedarán '+sig.trigo+' de grano y '+sig.tesoro+' de plata. Lealtad '+v.lealtad+' → '+sig.lealtad+'.</p></div>'+
    '<div class="fila">'+btn('destino:'+id,ico('mundo',17)+'Ver puerto','enlaceMil')+btn('balance','Balance de Calípolis','enlaceMil')+'</div></section>'+
    '<section><div class="ceja">'+(s.liga.gobierno.ultima===s.turno?'Decisión tomada':'Una decisión por estación')+'</div><h3>La relación con Calípolis</h3>'+
    '<p>Por debajo de 25 de lealtad, el puerto entra en huelga. Una ciudad autónoma puede invertir su tesoro en ampliar los muelles.</p>'+
    aviso+Aliadas.opciones(f).map(tipo=>decisionGob('villa:'+tipo+':'+id,Aliadas.orden(s,id,tipo))).join('')+
    '<small>Último acuerdo local · '+html(v.decision)+' · '+cantidadMil(v.entregas,'entrega')+'</small></section></div>';
}
function selloGob(x){
  return '<i class="selloGob" style="--tinte:'+color[x.b]+'">'+ico(x.i<3?x.b:'escudoMil',26)+'</i>';
}
function vistaDirigentes(){
  const p=s.liga.politica,a=Senado.escrutinio(s),d=p.credito;
  if(dirigenteVista===null)dirigenteVista=d?.i??a.rival;
  const i=dirigenteVista,x=Senado.ficha(s,i);
  const figuras=p.personas.map((_,j)=>{
    const y=Senado.ficha(s,j);
    return btn('gob:dirigentes:'+j,selloGob(y)+'<span><b>'+y.nombre+'</b><small>'+(y.aliado?'Coalición':d?.i===j?'Pide honores':a.rival===j?'Rival electoral':j<3?'Portavoz':'General')+'</small></span>',i===j?'activo':'');
  }).join('');
  const memorias=x.recuerdos.map(m=>'<li><small>'+fecha(m.t)+'</small><b>'+html(m.texto)+'</b><span>Confianza '+signo(m.confianza)+' · Prestigio '+signo(m.prestigio)+'</span></li>').join('');
  const accion=k=>decisionGob('persona:'+k+':'+i,Senado.orden(s,k,i));
  return '<nav class="selectorGob personasGob">'+figuras+'</nav><div class="columnasGob"><section>'+
    '<div class="lugarGob" '+art(i<3?'consejo':'guarnicion')+'><div class="ceja">'+(i<3?'Portavoz':'General')+' · '+P.facciones[x.b].nombre+'</div><h2>'+x.nombre+' · '+x.edad+' años</h2><span>'+x.oficio+'</span></div>'+
    datosGob([['Prestigio',x.prestigio],['Confianza',signo(x.confianza)],['Fuerza',x.fuerza],['Votos extra',signo(Senado.influencia(s,x.b))]])+
    '<h3>Memoria pública</h3>'+(memorias?'<ul class="memGob">'+memorias+'</ul>':'<p>Aún no ha intervenido. Los pactos, las leyes, los nombramientos y la guerra dejarán huella.</p>')+
    '</section><section>'+
    (d&&d.i===i?'<div class="ceja">Victoria en '+lugarMar(d.id)+'</div><h3>¿De quién es el mérito?</h3><p>Decide antes del cierre de '+fecha(Math.min(s.libre?d.vence:16,d.vence))+' o de la próxima victoria. Si callas, el mando se atribuirá el triunfo.</p>'+['honores','compartir','civil'].map(accion).join(''):
    d?btn('gob:dirigentes:'+d.i,Senado.nombre(d.i)+' pide honores · Ver petición','secundario'):'')+
    '<div class="ceja">'+(p.ultima===s.turno?'Iniciativa tomada':'Una iniciativa por estación')+'</div><h3>Acuerdos políticos</h3>'+
    '<p>'+(x.aliado?'Está en tu coalición hasta '+fecha(p.pacto.fin)+'.':a.rival===i?'Encabeza la oposición.':'Compite por la influencia en la Asamblea.')+' El prestigio y la antigüedad dan fuerza a sus aspiraciones. La confianza en ti las reduce.</p>'+
    accion('audiencia')+accion('coalicion')+accion('licenciar')+'</section></div>';
}
function hemicicloGob(a){
  const puntos=[];
  for(const [radio,n] of [[54,7],[78,10],[102,13]])for(let j=0;j<n;j++){
    const angulo=Math.PI*(j+.5)/n;
    puntos.push({x:126-Math.cos(angulo)*radio,y:115-Math.sin(angulo)*radio,angulo});
  }
  puntos.sort((a,b)=>a.angulo-b.angulo);
  return '<svg class="urnaGob" viewBox="0 0 252 137" role="img" aria-label="'+a.votos+' de 30 votos para el gobierno">'+
    puntos.map(({x,y},i)=>'<circle cx="'+x+'" cy="'+y+'" r="7.5" fill="'+(i<a.votos?'#eeca82':'#ad665c')+'"/>').join('')+
    '<text x="126" y="103" text-anchor="middle" fill="#ffe5b1" font-size="32" font-weight="700">'+a.votos+'</text><text x="126" y="125" text-anchor="middle" fill="#d2dcd4" font-size="12">de 30</text></svg>';
}
function vistaElecciones(){
  const p=s.liga.politica,a=Senado.escrutinio(s),r=Senado.nombre(a.rival);
  const grupos=a.grupos.map(g=>'<details class="bancadaGob"><summary><span style="color:'+color[g.id]+'">'+g.nombre+'</span><b>'+g.votos+' de '+g.total+'</b></summary>'+
    '<p>Base 43 · '+Object.entries(g.factores).map(([k,n])=>({coalicion:'coalición',carestia:'carestía'}[k]||k)+' '+signo(n)).join(' · ')+' → '+g.porcentaje+'% de la bancada.</p></details>').join('');
  const vias=Senado.vias(s).map((v,i)=>'<div class="viaGob"><div class="fila"><b>'+v.nombre+'</b><small class="'+(v.lista?'bien':'')+'">'+(v.lista?'Cumplida':v.objetivos.filter(([,a,b,max])=>max?a<=b:a>=b).length+' / '+v.objetivos.length)+'</small></div><div>'+
    v.objetivos.map(([t,n,m,max])=>'<span class="'+((max?n<=m:n>=m)?'bien':'')+'">'+t+' <b>'+n+(max?' ≤ ':' / ')+m+'</b></span>').join('')+'</div>'+
    (i===1?'<small>Con dos entregas y lealtad de 50 o más.</small>':i===3?'<small>Ganadas por las armas, con dos entregas y lealtad de 40 o más.</small>':'')+'</div>').join('');
  return '<div class="columnasGob"><section><div class="ceja">'+(s.fin?'Cierre del mandato':'Intención de voto actual')+'</div>'+
    '<div class="recuentoGob">'+hemicicloGob(a)+'<div class="fila"><b>Gobierno · '+a.votos+'</b><b>'+r+' · '+(30-a.votos)+'</b></div></div>'+
    grupos+'<div class="dictamenGob"><b class="'+(p.guerra>=60?'mal':'')+'">Desgaste de guerra · '+p.guerra+' / 100</b><p>Al llegar a 60, perder la mayoría en invierno provoca una moción de censura. Cada estación sin campaña reduce el desgaste en 4.</p></div>'+
    avisoLonja()+btn('gob:dirigentes:'+a.rival,'Negociar con '+r+ico('ir',15),'secundario')+
    '</section><section><div class="ceja">'+(s.libre?'Juego libre':'Cuarto invierno · 16 escaños')+'</div><h3>Cuatro vías de victoria</h3>'+
    '<p>'+(s.libre?'El resultado de las votaciones ya no pone fin a la partida.':'Completa una vía y conserva la mayoría al cierre. Cada bancada responde a las promesas, el desgaste y sus dirigentes.')+'</p>'+
    vias+(p.inviernos.length?'<div class="ceja">Escrutinios anteriores</div>'+p.inviernos.map(y=>'<small>Invierno '+y.t/4+' · '+y.votos+' escaños frente a '+Senado.nombre(y.rival)+' · Desgaste '+y.guerra+'</small>').join(''):'')+
    (s.fin?btn('fin','Volver al desenlace','secundario'):'')+'</section></div>';
}
function abrirGobierno(tab='',valor='',mensaje=''){
  const p=s.liga.politica;
  seccionGob=tab||(p.credito?'dirigentes':s.liga.socios.length?'ciudades':'elecciones');
  if(seccionGob==='ciudades'&&valor)villaVista=valor;
  if(seccionGob==='dirigentes')dirigenteVista=valor!==''?Number(valor):p.credito?.i??Senado.escrutinio(s).rival;
  const tabs=[['ciudades','Ciudades'],['dirigentes','Dirigentes'],['elecciones','Elecciones']];
  const cuerpo=seccionGob==='ciudades'?vistaCiudades():seccionGob==='dirigentes'?vistaDirigentes():vistaElecciones();
  modal('gobierno','Gobierno de la Liga',fecha(s.turno)+' · '+cantidadMil(s.acciones,'acción','acciones'),
    '<div class="pestMil">'+tabs.map(([k,t])=>btn('gob:'+k,t,k===seccionGob?'activoMil':'')).join('')+
    '<span>'+cantidadMil(s.liga.socios.length,'aliada')+' · '+p.guerra+' de desgaste</span></div>'+
    (mensaje?'<div role="status" class="noticiaMil">'+html(mensaje)+'</div>':'')+cuerpo,
    seccionGob==='ciudades'?'puerto':seccionGob==='dirigentes'?'consejo':'tribunal','gobierno');
  $ventana.querySelector('.portada').insertAdjacentHTML('beforeend','<div class="tesoroMil">'+['plata','grano','piedra'].map(k=>'<span>'+recurso(k,20)+s[k]+'</span>').join('')+'</div>');
  $ventana.querySelector('.selectorGob .activo')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function propuestaGob(clase,tipo,i,aplica){
  const villa=clase==='villa',r=villa?Aliadas.orden(s,i,tipo,aplica):Senado.orden(s,tipo,Number(i),aplica);
  const seccion=villa?'ciudades':'dirigentes';
  if(aplica){
    if(r.ok){guardar();ciudad.refrescar(s);pantalla();tono(660)}
    return abrirGobierno(seccion,i,r.ok?r.texto+' · '+r.efecto:r.motivo);
  }
  const apoyo=Object.entries(r.apoyo).map(([k,n])=>'<b style="color:'+color[k]+'">'+P.facciones[k].nombre+' '+signo(n)+'</b>').join(' · ');
  const reparto=f=>'<div class="saldoGob">'+(f.cantidad?cargaLiga({...f.c,cantidad:f.cantidad}):f.motivo)+(f.impuesto?' · +'+f.impuesto+' de plata':'')+(f.gasto?' · −'+f.gasto+' de plata':'')+'</div>';
  const resumen=villa?'<div class="compararGob"><div><small>Sin intervenir</small>'+reparto(r.antes)+'<small>Lealtad al cierre '+r.antes.sig.lealtad+'</small></div><div><small>Si se aprueba</small>'+reparto(r.despues)+'<small>Lealtad al cierre '+r.despues.sig.lealtad+'</small></div></div>'+
    '<div class="fila"><b>Asamblea · mínimo 16</b><b>'+r.votos+' votos</b></div><div class="fila">'+r.bancadas.map(x=>'<small style="color:'+color[x.id]+'">'+P.facciones[x.id].nombre+' '+x.votos+'/'+x.total+'</small>').join('')+'</div>':'';
  modal('propuesta',r.texto,villa?lugarMar(i):Senado.nombre(+i),'<p>'+r.efecto+'</p>'+resumen+
    (apoyo?'<div>Apoyo · '+apoyo+'</div>':'')+'<div class="fila">Coste <strong>'+ (pagar(r.coste)||'Sin coste')+'</strong></div>'+
    (r.motivo?'<p class="mal">'+r.motivo+'</p>':'')+principal('aplicaGob:'+clase+':'+tipo+':'+i,villa?'Someter a votación':'Confirmar decisión',r.ok)+
    (r.votos<16?btn('asamblea','Negociar en la Asamblea','secundario'):'')+btn('gob:'+seccion+':'+i,'Volver','discreto'),villa?'puerto':'agora');
}
function ordenGobierno(a){
  const [k,v,t,i]=a.split(':');
  switch(k){
    case 'abrirInvierno':location.assign(location.pathname+'?escenario=invierno');break;
    case 'gob':abrirGobierno(v,t);break;
    case 'propuestaGob':case 'aplicaGob':propuestaGob(v,t,i,k==='aplicaGob');break;
    default:return false;
  }
  return true;
}
