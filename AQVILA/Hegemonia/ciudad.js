/* Gobierno local. Todos los botones de confirmación vuelven a consultar
   la orden con la partida actual antes de escribir en el guardado. */
function enlaceCiudad(){
  const a=Civitas.asunto(s);
  return btn('polis:barrios',ico('casa',19)+'<b>Calípolis</b><span>'+Civitas.rango(s)+(a?.op===null?' · Debate pendiente':'')+'</span>'+ico('ir',14),'alConsejo');
}
function portadaCiudad(){
  const a=Civitas.asunto(s),o=s.liga.ciudad.obras.find(x=>x.fase<3);
  const linea=a?.op===null?'Debate · '+(a.vence===s.turno?'vence hoy':'2 estaciones'):o?Civitas.porId(o.id).nombre+' · '+o.fase+'/3':Civitas.rango(s)+' · '+s.poblacion+' vecinos';
  return btn('polis:barrios',ico('casa',21)+'<span><b>Calípolis</b><small>'+linea+'</small></span>'+ico('ir',14),'portalPolis cristal','title="Barrios y grandes obras (B)"');
}
const sitioPolis=p=>P.barrios[p.barrio].nombre+' · '+String.fromCharCode(65+p.x)+(p.y+1);
const proponerPolis=(tipo,id='',n=-1)=>'proponerPolis:'+tipo+':'+id+':'+n;
const opinionPolis=r=>Object.entries(r.apoyo).map(([k,n])=>'<span style="color:'+color[k]+'">'+P.facciones[k].nombre+' '+signo(n)+'</span>').join(' · ');
function fichaMonumento(x){
  const o=Civitas.porId(x.id);
  inspector.innerHTML='<div class="cabFicha">'+icono('cancelar','cerrar','Cerrar ficha')+'<div class="ceja">'+sitioPolis(s.mapa[x.solar])+'</div><h2>'+o.nombre+'</h2></div><div class="dentroFicha"><b>'+['Replanteo','Cimientos','Alzado','Inaugurada'][x.fase]+(x.pausa?' · En pausa':'')+'</b><p>'+o.beneficio+'</p>'+principal('polis:obras:'+x.id,'Ver la obra')+'</div>';
}
function barriosPolis(){
  const d=Civitas.distrito(s),u=s.liga.ciudad.ultimo;
  const cab='<div class="censoPolis"><div><div class="ceja">'+Civitas.rango(s)+' · '+s.poblacion+' habitantes</div><b>'+d.cubiertos+' con agua, pan y ocio cerca</b></div>'+
    (u?btn('cronica','Último cierre '+sumas(u.saldo),'saldoPolis'):btn('balance','Consultar balance','secundario'))+'</div>';
  const lista=Object.values(d.barrios).sort((a,b)=>b.vecinos-a.vecinos).map(q=>{
    const detalle=Object.entries({agua:'Agua',pan:'Abasto',ocio:'Ocio'}).map(([k,n])=>{
      const falta=q.vecinos-q[k],op=falta&&Civitas.recomendar(s,q.b,k)[0];
      return '<div class="lineaPolis"><span>'+n+'</span><i><em style="width:'+100*q[k]/q.vecinos+'%"></em></i><b>'+q[k]+'/'+q.vecinos+'</b></div>'+
        (op?btn('focoCivil:'+op.id+':'+op.tipo,(op.mejora?'Mejorar ':'Construir ')+P.edificios[op.tipo].nombre.toLowerCase()+' · +'+op.nuevos+' vecinos '+ico('ir',13),'mejoraPolis'):falta?'<small>No queda un solar al alcance. Traslada una obra.</small>':'');
    });
    const id=q.casas[0]?.id??s.mapa.find(p=>p.barrio===q.b&&!p.tipo&&!Civitas.ocupa(s,p.id))?.id??s.mapa.find(p=>p.barrio===q.b).id;
    return '<section class="cajaLonja"><div class="fila"><h3>'+P.barrios[q.b].nombre+'</h3>'+btn('focoCivil:'+id,'Ver '+ico('ir',13),'enlaceMil')+'</div><div class="ceja">'+q.vecinos+' vecinos · '+q.casas.length+' solares de casas</div>'+
      (q.vecinos?detalle.join(''):'<p>'+P.barrios[q.b].descripcion+'</p>')+'</section>';
  }).join('');
  return cab+(d.sinCasa?'<p class="mal">'+d.sinCasa+' personas sin vivienda.</p>':'')+'<div class="dosLonja">'+lista+'</div>'+
    '<small>El censo distribuye a las familias según la capacidad de cada casa. Una fuente alcanza un paso por nivel. Mercado, granero, teatro y templo llegan un paso más. La cobertura aporta hasta 6 puntos electorales a cada bancada. Las Juntas de barrio la convierten también en concordia. El agua de verano se calcula para toda la ciudad.</small>';
}
function obrasPolis(id,solar){
  const c=s.liga.ciudad,activa=c.obras.find(x=>x.fase<3),o=Civitas.porId(id)||Civitas.porId(activa?.id)||Civitas.obras[0],x=c.obras.find(x=>x.id===o.id);
  const opciones=Civitas.solares(s,o),p=x?s.mapa[x.solar]:opciones.find(p=>p.id===solar)||opciones[0],pago=Civitas.cuota(s,o);
  const lista=Civitas.obras.map(f=>{
    const y=c.obras.find(j=>j.id===f.id);
    return btn('polis:obras:'+f.id,'<b>'+f.nombre+'</b><small>'+(y?y.fase===3?'Inaugurada':y.fase+'/3'+(y.pausa?' · Pausa':''):s.poblacion<f.pob?f.pob+' hab.':f.terreno==='costa'?'Costa':'Interior')+'</small>',o===f?'elegidaPolis':'');
  }).join('');
  const detalle='<div class="ceja">Gran obra · '+o.pob+' habitantes</div><h3>'+o.nombre+'</h3>'+
    '<div class="fasesPolis">'+['Cimientos','Alzado','Apertura'].map((t,i)=>'<span class="'+(x?.fase>i?'completa':'')+'">'+t+'</span>').join('')+'</div>'+
    '<p>'+o.beneficio+'</p>'+(x?.fase===3?'':'<div class="fila">Próximo tramo <b>'+pagar(pago)+'</b></div><small>Un tramo por cierre. La cuota de plata varía con el saldo anterior y el tesoro. Si faltan fondos se conserva el avance. Primero se reserva el flete. El beneficio empieza tras la inauguración.</small>')+
    (x?principal('focoCivil:'+p.id,'Ver en '+sitioPolis(p))+(x.fase===3?'':btn(proponerPolis(x.pausa?'reanudar':'pausa',x.id),x.pausa?'Reanudar obra':'Detener pagos','secundario')+btn(proponerPolis('retirar',x.id),'Abandonar sin reembolso','discreto peligro')):
      activa?btn('polis:obras:'+activa.id,'En curso · '+Civitas.porId(activa.id).nombre,'secundario'):!p?'<p>Sin solar adecuado.</p>':
      '<label>Solar de '+(o.terreno==='costa'?'costa':'interior')+'<select id="solarCivil">'+opciones.map(t=>'<option value="'+t.id+'" '+(t.id===p.id?'selected':'')+'>'+sitioPolis(t)+'</option>').join('')+'</select></label>'+
      btn('visitarObra:'+p.id+':'+o.id,'Inspeccionar solar','secundario')+principal(proponerPolis('obra',o.id,p.id),'Llevar a votación'));
  return '<div class="doblePolis"><section class="cajaLonja">'+detalle+'</section><div class="catalogoPolis">'+lista+'</div></div>';
}
function debatePolis(){
  const a=Civitas.asunto(s),d=Civitas.casos.find(x=>x.id===a?.id);
  const prev=s.liga.ciudad.sesiones.filter(x=>x.op!==null||x.vence<s.turno).slice().reverse();
  const archivo=prev.map(x=>{
    const c=Civitas.casos.find(k=>k.id===x.id);
    return '<p class="nota">'+(x.t||x.vence)+' · '+c.nombre+' · '+(x.op===null?'Archivada':c.opciones[x.op].nombre+(x.t+1>=s.turno?' · En vigor hasta E'+(x.t+1)+' '+sumas(c.opciones[x.op].efecto):''))+'</p>';
  }).join('');
  if(!a||a.op!==null)return '<div class="ceja">Actas de Calípolis</div>'+archivo+btn('cronica','Leer la crónica','secundario');
  return '<div class="dosLonja"><section class="cajaLonja"><div class="ceja">'+(a.aplazada?'Aplazada · ':'')+'Vence en la estación '+a.vence+'</div><h3>'+d.nombre+'</h3><p class="vozPolis">'+d.pregunta+'</p><small>Se paga al decidir. El efecto se aplica en este cierre y en el siguiente. Si no respondes, el asunto se archiva sin coste.</small>'+
    (a.vence>s.turno&&!a.aplazada?btn('aplazarCivil','Aplazar una estación','secundario'):'')+'</section><div class="cajaLonja">'+d.opciones.map((o,i)=>{
      const r=Civitas.orden(s,'decision',d.id,i);
      return btn(proponerPolis('decision',d.id,i),'<b>'+o.nombre+'</b><small>Ahora · '+(pagar(o.coste)||'Sin pago')+'</small><div>Por cierre '+sumas(o.efecto)+'</div><small>'+opinionPolis(r)+'</small>','opcionPolis');
    }).join('')+'</div></div>'+(archivo?'<details><summary>Debates anteriores</summary>'+archivo+'</details>':'');
}
function leyesPolis(){
  const c=s.liga.ciudad;
  const lista=Civitas.leyes.filter(l=>!c.leyes.some(x=>x.id===l.id&&x.fin<s.turno)).map(l=>{
    const r=Civitas.orden(s,'norma',l.id),v=c.leyes.find(x=>x.id===l.id);
    return '<section class="cajaLonja"><div class="fila"><h3>'+l.nombre+'</h3><b>'+(v?'Hasta E'+v.fin:l.desde>s.turno?'Desde E'+l.desde:r.votos===undefined?'':r.votos+'/30')+'</b></div><div>'+sumas(Civitas.efectoLey(s,l))+'</div>'+(l.nota?'<small>'+l.nota+'</small>':'')+
      (v||s.turno<l.desde?'':btn(proponerPolis('norma',l.id),'Ver propuesta','secundario'))+'</section>';
  }).join('');
  return '<div class="fila"><small>Una ordenanza durante cuatro cierres. Comparte la votación de ley con la Asamblea. Las ordenanzas temporales no cuentan para las metas de leyes permanentes.</small>'+btn('asamblea','Asamblea','secundario')+'</div><div class="dosLonja">'+(lista||'Todas las ordenanzas han concluido.')+'</div>';
}
let tabCivil='barrios',visitaCivil=null;
function capital(tab='barrios',id='',solar=-1,mensaje=''){
  tabCivil=tab;
  const a=Civitas.asunto(s);
  const contenido=tab==='archivo'?archivoPolis():tab==='obras'?obrasPolis(id,solar):tab==='debate'?debatePolis():tab==='leyes'?leyesPolis():barriosPolis();
  const tabs=[['barrios','Barrios'],['obras','Grandes obras'],['debate','Debates'+(a?.op===null?' •':'')],['leyes','Ordenanzas'],['archivo','Archivo romano']];
  modal('capital','Calípolis',fecha(s.turno)+' · '+cantidadMil(s.acciones,'acción','acciones'),
    '<div class="pestMil">'+tabs.map(([k,n])=>btn('polis:'+k,n,k===tab?'activoMil':'','aria-pressed="'+(k===tab)+'"')).join('')+'</div>'+
    (mensaje?'<div class="bien">'+html(mensaje)+'</div>':'')+contenido,'ciudad','lonja civil');
  const sel=$('solarCivil');if(sel)sel.onchange=()=>capital(tab,id||'canal',+sel.value);
}
function focoCivil(id,tipo='',visita=''){
  cerrar();if(enMapa)volverCiudad();
  visitaCivil=visita?{id,visita}:null;
  activo=id;obra=s.mapa[id].tipo?'':tipo;capa=false;
  ciudad.encuadrar(id,true);pantalla();
}
function propuestaCivil(tipo,id,n,aplicar){
  const k=tipo==='mudar'?+id:id,r=Civitas.orden(s,tipo,k,n,aplicar);
  if(aplicar){
    if(r.ok){
      guardar();cerrar();ciudad.refrescar(s);activo=null;obra='';visitaCivil=null;pantalla();
      if(tipo==='mudar')return focoCivil(n);
      if(tipo==='obra'){focoCivil(n);aviso(r.nombre+' · Primera cuota al cierre.');return}
      if(tipo==='aplazar')return aviso(r.nombre);
    }
    return capital(tabCivil,id,n,r.ok?r.nombre+' · Acuerdo registrado.':r.motivo);
  }
  let comparacion='';
  if(r.ok){
    const t=P.cargar(s);
    Civitas.orden(t,tipo,k,n,true);
    const x=P.resumen(s),y=P.resumen(t);
    const saldo=Object.fromEntries(Object.keys(y.balance).map(b=>[b,t[b]+y.balance[b]-s[b]-x.balance[b]]));
    const base=P.cargar(s);
    P.hacer(base,{tipo:'pasar'});P.hacer(t,{tipo:'pasar'});
    comparacion='<div class="ceja">Diferencia al cierre con esta decisión</div><div>'+(sumas(saldo)||'Mismo saldo')+'</div><small>Capacidad '+x.capacidad+' → '+y.capacidad+' · Votos al cierre '+Senado.escrutinio(base).votos+' → '+Senado.escrutinio(t).votos+' de 30</small>';
  }
  modal('consultaCivil',r.nombre||'Acuerdo municipal',fecha(s.turno),
    (tipo==='retirar'?'<p>La obra desaparece. Se libera el solar y se pierden los tramos ya pagados.</p>':'')+
    (tipo==='obra'?'<p>'+sitioPolis(s.mapa[n])+' · '+Civitas.porId(id).beneficio+'</p>':'')+
    (tipo==='mudar'?'<p>Destino · '+sitioPolis(s.mapa[n])+'</p>':'')+
    (r.grupos?'<h3>'+r.votos+' de 30 · Mayoría en 16</h3><div>'+r.grupos.map(g=>P.facciones[g.id].nombre+' '+g.votos+'/'+g.total).join(' · ')+'</div>':'')+
    '<div class="fila">Ahora <b>'+(pagar(r.coste)||'Sin pago')+'</b></div>'+
    (r.cuota?'<div>Primer tramo al cierre '+pagar(r.cuota)+'</div>':'')+
    (r.efecto?'<div>Por cierre · '+(tipo==='norma'?4:2)+' estaciones '+sumas(r.efecto)+'</div>':'')+
    '<div>'+opinionPolis(r)+'</div>'+comparacion+(r.motivo?'<p class="mal">'+r.motivo+'</p>':'')+
    principal('confirmarPolis:'+tipo+':'+id+':'+n,r.grupos?'Votar y aprobar':'Confirmar',r.ok)+
    (r.votos<16?btn('asamblea','Negociar con las bancadas','secundario'):'')+
    btn(tipo==='mudar'?'mudarCivil:'+id:'polis:'+tabCivil+':'+id+':'+n,'Volver','discreto'),'ciudad','consultaLonja');
}
function trasladoCivil(id){
  const p=s.mapa[id];
  const opciones=s.mapa.filter(q=>!q.tipo&&!Civitas.ocupa(s,q.id)&&P.edificios[p.tipo].terrenos.includes(q.terreno));
  modal('traslado','Trasladar '+P.edificios[p.tipo].nombre,sitioPolis(p),
    '<p>Se conserva el nivel '+p.nivel+'. Comprueba la nueva producción antes de aceptar.</p><div class="catalogoPolis">'+(opciones.map(q=>btn(proponerPolis('mudar',id,q.id),sitioPolis(q)+' · '+suelos[q.terreno])).join('')||'No hay un solar compatible.')+'</div>');
}
function ordenCivil(a){
  const [k,v,id,n]=a.split(':');
  switch(k){
    case 'polis':capital(v,id,+n);break;
    case 'focoCivil':focoCivil(+v,id);break;
    case 'visitarObra':focoCivil(+v,'',id);break;
    case 'mudarCivil':trasladoCivil(+v);break;
    case 'aplazarCivil':propuestaCivil('aplazar','',-1,true);break;
    case 'proponerPolis':case 'confirmarPolis':propuestaCivil(v,id,+n,k==='confirmarPolis');break;
    default:return false;
  }
  return true;
}
