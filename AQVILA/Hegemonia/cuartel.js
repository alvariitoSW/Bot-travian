/* Cuartel de Calípolis. Las vistas consultan las mismas reglas que las órdenes. */
const E=globalThis.Ejercito;
const cantidadMil=(n,t,plural=t+'s')=>n+' '+(n===1?t:plural);
Object.assign(trazos,{
  escudoMil:'M12 2L21 5V11Q21 18 12 22Q3 18 3 11V5ZM8 15L12 7L16 15',
  yelmo:'M4 20L5 12Q2 3 12 3Q22 3 19 12L20 20L15 21V13L18 10L13 11L12 17L11 11L6 10L9 13V21Z',
  curaMil:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z'
});
let pestaMil='filas',elegidoMil=null;
const milicia=()=>s.liga.ejercito;
const hayConsejo=()=>milicia().duelos.length||milicia().generales.some(E.peticion);
const textoBando=b=>'<b style="color:'+color[b]+'">'+P.facciones[b].nombre+'</b>';
const tabMil={filas:'Formación',leva:'Levas',consejo:'Consejo',archivo:'Memoria'};
const estiloCuerpo=i=>'style="--tinte:'+['#b55538','#338697','#718647'][i]+'"';
function accesoEjercito(){
  return btn('ejercito',ico('escudoMil',21)+'<span>Ejército</span>'+(hayConsejo()?'<em>!</em>':''),'nav navMil','title="Ejército (J)" aria-label="Ejército"');
}
function escudoMil(i){
  return '<span class="aspis" '+estiloCuerpo(i)+'>'+ico(['escudoMil','puerto','llanura'][i],27)+'</span>';
}
function enlaceConsejo(){
  return btn('consejoMilitar',ico('escudoMil',19)+'<b>Consejo militar</b><span>'+E.revista(s).total+' en servicio · '+(hayConsejo()?'Decisión pendiente':'Mandos y familias')+'</span>'+ico('ir',15),'alConsejo');
}
function enlaceOficio(k){
  const b=E.bandas.find(b=>E.labores[b].tipo===k);
  if(b)return btn('levaMil',ico('escudoMil',18)+E.revista(s).trabajo[b].n+' en filas · Ver levas','secundario');
  if(['templo','fuente'].includes(k))return btn('ejercito',ico('curaMil',18)+'Enfermería · '+E.revista(s).camas+' plazas','secundario');
  return '';
}
function avisoMilitar(){
  const q=E.revista(s);
  return btn(hayConsejo()?'consejoMilitar':'ejercito',ico('escudoMil',18)+'<b>'+q.total+' en servicio</b><span>Soldada '+q.paga+' · '+cantidadMil(q.heridos,'herido')+'</span>'+ico('ir',14),'alConsejo');
}
function formacionMapa(a){
  const d=a.destacamento,x=E.estado(s,d.i),n=d.ids.length;
  const opciones=[0,1,2].map(i=>{const z=E.estado(s,i);return '<option value="'+i+'" '+(i===d.i?'selected':'')+'>'+z.nombre+' · '+z.sanos+' aptos</option>'}).join('');
  return '<label class="ceja" for="cuerpoLiga">Compañía</label><select id="cuerpoLiga">'+opciones+'</select>'+
    '<div class="tropaPuerto">'+escudoMil(d.i)+'<div><b>'+x.mando.nombre+' · '+n+' de '+d.max+' plazas</b><small>'+
    (n===1?E.nombre(d.ids[0]):d.veteranos+' veteranos · Moral '+x.c.moral+' · Fatiga '+x.c.fatiga)+'</small></div>'+btn('ejercito','Revistar','enlaceMil')+'</div>'+
    (d.merma?'<small class="mal">Moral o fatiga dejan '+d.merma+' soldados en tierra.</small>':'')+
    (d.votos||d.ahorro?'<small class="bien">Mando y élite · '+signo(d.votos)+' votos · Ahorro de '+d.ahorro+' de plata</small>':'')+
    (x.sanos>1&&new Set(x.c.filas.filter(h=>!h.reserva&&!h.cura).map(h=>h.xp)).size>1?'<label class="ceja" for="ordenFrente">'+(d.max===1?'Campeón':'Primera fila')+'</label><select id="ordenFrente"><option value="vanguardia">Los más experimentados</option><option value="proteger" '+(d.orden==='proteger'?'selected':'')+'>Proteger a los veteranos</option></select>':'');
}
function informeMilitar(r){
  const p=milicia().partes.at(-1);
  if(!p||p.turno!==r.turno||p.puerto!==r.id)return '';
  return '<div class="parteMil">'+escudoMil(p.i)+'<div><b>'+E.nombres[p.i]+' · '+E.mandos[p.g].nombre+'</b><p>'+p.ids.length+' en campaña · '+cantidadMil(p.ascensos.length,'ascenso')+' · '+signo(p.moral)+' de moral</p></div></div>'+
    (p.bandos.length?'<p>'+p.bandos.map(textoBando).join(' · ')+' '+(p.amparo?'−1 de apoyo por las bajas. El amparo protege a las familias.':'−3 de apoyo por las bajas. Las familias esperan ayuda en el Consejo.')+'</p>':'')+
    btn('archivoMilitar','Consultar nombres y bajas','secundario')+(hayConsejo()?btn('consejoMilitar','Atender el Consejo','discreto'):'');
}
function botonMil(tipo,id='',destaca=false){
  const o=E.orden(s,cuerpoLiga,tipo,id);
  const a='ordenMil:'+tipo+':'+id;
  return '<div class="mandatoMil">'+btn(a,'<span>'+o.texto+'</span><span class="precioMil">'+pagar(o.coste)+'</span>',destaca?'principal':'secundario',o.ok?'':'disabled')+
    (o.votos!==undefined?'<div class="urnaMil"><strong class="'+(o.votos>=16?'bien':'mal')+'">'+o.votos+'/16 votos</strong>'+o.bancadas.map(g=>'<span style="color:'+color[g.id]+'">'+P.facciones[g.id].nombre+' '+g.votos+'</span>').join('')+'</div>':'')+
    (o.efecto?'<small>'+o.efecto+'</small>':'')+(o.motivo?'<small class="mal">'+o.motivo+'</small>':'')+'</div>';
}
function cabMil(x){
  const r=E.revista(s);
  return '<section class="bandaMil">'+[0,1,2].map(i=>{
    const z=E.estado(s,i);
    return btn('cuerpoMil:'+i,escudoMil(i)+'<span><b>'+z.nombre+'</b><small>'+z.mando.nombre+' · '+(z.sanos||z.heridos?cantidadMil(z.sanos,'apto')+(z.heridos?' · '+cantidadMil(z.heridos,'herido'):''):z.reserva?z.reserva+' reservistas':'Sin formar')+'</small></span>','estandarteMil '+(x.i===i?'vigenteMil':''),'aria-pressed="'+(x.i===i)+'"');
  }).join('')+'</section><div class="pestMil">'+Object.entries(tabMil).map(([k,t])=>btn('pestaMil:'+k,t+(k==='consejo'&&hayConsejo()?' •':''),pestaMil===k?'activoMil':'','aria-pressed="'+(k===pestaMil)+'"')).join('')+
    '<span>'+r.total+'/'+r.limite+' en servicio · '+r.paga+' de plata por estación</span></div>';
}
function fichaSoldado(h){
  if(!h)return '';
  const l=E.labores[h.b];
  return '<div class="fichaMil"><div class="fila"><b>'+E.nombre(h.id)+'</b><span>N.º '+h.id+'</span></div><div>'+textoBando(h.b)+' · '+l.nombre+' · '+gradoMil(h)+'</div><small>Alta en '+fecha(h.alta).toLowerCase()+' · '+cantidadMil(h.misiones,'misión','misiones')+' · '+cantidadMil(h.heridas,'herida')+(h.ultima?' · Última misión en '+Liga.ciudades[h.ultima].nombre:'')+'</small></div>';
}
function gradoMil(h){
  return E.grado(h)+' · '+h.xp+' de experiencia'+(h.reserva?' · Reserva':h.cura?' · '+h.cura+' curas pendientes':'');
}
function formacion(x){
  const c=x.c,m=milicia(),r=E.revista(s);
  const filas=c.filas.slice().sort((a,b)=>a.reserva-b.reserva||a.cura-b.cura||b.xp-a.xp||a.id-b.id);
  const elegido=filas.find(h=>h.id===elegidoMil)||filas[0];
  const botones=filas.map(h=>{
    const clase=h.reserva?'licenciado':h.cura?'enfermo':h.xp>=5?'elite':h.xp>=2?'veterano':'';
    const titulo=E.nombre(h.id)+' · '+gradoMil(h);
    return btn('soldadoMil:'+h.id,ico(h.cura?'curaMil':h.reserva?'casa':h.xp>=2?'escudoMil':'yelmo',21)+(h.cura?'<small>'+h.cura+'</small>':''),'plazaMil '+clase+(h===elegido?' seleccionadoMil':''),'title="'+titulo+'" aria-label="'+titulo+'"');
  }).join('');
  const barra=(k,v,mal)=>'<div><div class="fila">'+k+'<b>'+v+'</b></div><div class="barraMil" style="--pct:'+v+'%;--tono:'+(mal?'#e78261':'#90c8ac')+'"></div></div>';
  const destacada=s.liga.mundo.guardia?.i===x.i;
  const ausente=s.liga.expedicion?.destacamento.i===x.i||destacada;
  return '<div class="columnasMil"><section><div class="fila"><h3>'+x.nombre+'</h3><span class="ceja">'+(ausente?'En campaña':Liga.tropa[c.tropa][0])+'</span></div>'+
    '<div class="cifrasMil">'+[['Aptos',x.sanos],['Veteranos',x.veteranos],['Heridos',x.heridos],['Reserva',x.reserva]].map(([k,n])=>'<div><b>'+n+'</b><small>'+k+'</small></div>').join('')+'</div>'+
    (filas.length?'<div class="alineacion">'+botones+'</div>'+fichaSoldado(elegido):
      '<div class="vacioMil">'+escudoMil(x.i)+'<h3>Reúne la primera fila</h3><p>Elige un oficio en Levas. Con ocho efectivos aptos la compañía podrá partir.</p>'+principal('pestaMil:leva','Reclutar ciudadanos')+'</div>')+
    '<div class="fila enlaceFila">'+btn('pestaMil:leva','Levas y licencias'+ico('ir',15),'enlaceMil')+btn('pestaMil:archivo',cantidadMil(c.victorias,'victoria')+' · '+cantidadMil(c.bajas,'caído')+ico('ir',15),'enlaceMil')+'</div>'+
    (x.sanos?btn('revista3d',ico('vista',18)+'Pasar revista en 3D','secundario'):'')+
    '</section><aside><div class="fila"><div><div class="ceja">Al mando · '+x.mando.don+'</div><h3>'+x.mando.nombre+'</h3></div>'+btn('pestaMil:consejo','Cambiar mando','enlaceMil')+'</div><p>'+x.mando.texto+'</p>'+
    '<div class="barrasMil">'+barra('Moral',c.moral,c.moral<40)+barra('Fatiga',c.fatiga,c.fatiga>=50)+'</div>'+
    (c.fatiga>=50||c.moral<40?'<small class="mal">Con fatiga de 50 o más o moral bajo 40 se pierde una fila por condición. Descansa una estación.</small>':'')+
    (x.heridos?botonMil('curar'):'')+(x.sanos?botonMil('instruir'):'')+
    '<small>La enfermería de la ciudad atiende a '+r.camas+' por estación. Ocho veteranos en combate dan un relevo gratuito.</small>'+
    (m.duelos.length?btn('pestaMil:consejo','Las familias piden ayuda','secundario'):'')+
    (destacada?principal('guarnicion','Guarnición de '+Liga.ciudades[s.liga.mundo.guardia.id].nombre):x.sanos?principal('marchar',ico('mundo',18)+(enMapa?'Volver al mapa':'Elegir destino')):'')+'</aside></div>';
}
function levasMil(x){
  const r=E.revista(s);
  return '<div class="columnasMil"><section><div class="fila"><h3>Levas de '+x.nombre+'</h3><span class="ceja">'+r.total+' / '+r.limite+'</span></div>'+
    '<p>La Asamblea exige 16 votos. Cada cuatro habitantes permiten mantener ocho combatientes. Cada compañía admite 40 en servicio y 48 inscritos en total.</p>'+
    E.bandas.map(b=>{
      const l=E.labores[b],f=r.trabajo[b];
      return '<div class="oficioMil"><div class="fila"><span>'+retrato(l.tipo)+'<b>'+l.nombre+'</b></span>'+textoBando(b)+'<span>'+f.n+' en filas</span></div>'+
        (x.activos<40&&r.total<r.limite&&x.c.filas.length<48?botonMil('leva',b):'')+'</div>';
    }).join('')+'</section><aside><h3>Trabajo y soldada</h3>'+
    '<p>La guarnición cuesta '+r.paga+' de plata por estación. Estas son las reducciones de producción por falta de brazos.</p>'+
    E.bandas.map(b=>{const l=E.labores[b];const falta=s.mapa.filter(p=>p.tipo===l.tipo).reduce((n,p)=>n-(P.parcela(s,p.id).servicio?.cantidad||0),0);
      return '<div class="fila"><span>'+P.edificios[l.tipo].nombre+'</span><span class="precioMil">'+recurso(l.bien,18)+balance(falta)+'</span></div>'}).join('')+
    (r.total>=r.limite?'<p class="mal">Cupo cubierto. Amplía la población o licencia una compañía.</p>':x.activos>=40?'<p>La compañía está completa. Selecciona otra para reclutar.</p>':x.c.filas.length>=48?'<p>El registro está completo. Llama a la reserva.</p>':'')+
    (x.sanos?botonMil('licencia'):'')+(x.reserva?botonMil('llamar'):'')+
    '<small>Una orden de leva, licencia, reincorporación o instrucción por compañía y estación. Después de combatir debes esperar al próximo turno.</small>'+
    btn('asamblea','Negociar en la Asamblea','secundario')+btn('balance','Consultar balance','enlaceMil')+'</aside></div>';
}
function consejoMil(x){
  const m=milicia();
  const familias=m.duelos.map(d=>{
    const bajas=m.memorial.filter(h=>h.turno===d.turno&&h.i===d.i);
    const primera=bajas[0];
    const quien=primera?(E.nombre(primera.id)+', '+({montana:'de la cantera',llanura:'de los trigales',costa:'del puerto'})[primera.b]+', cayó en '+Liga.ciudades[d.puerto].nombre+'. '):'';
    const asunto=d.n===1?'Una familia pide ayuda':'Las familias piden ayuda';
    return '<article class="peticionMil"><div class="ceja">Plazo · '+fecha(d.vence)+'</div><h3>'+asunto+'</h3><p>'+
      quien+(d.n>1?cantidadMil(d.n,'caído')+' en '+E.nombres[d.i]+'. ':'')+'Sin ayuda perderás 3 de concordia y 5 de apoyo en '+d.bandos.map(textoBando).join(' y ')+'.</p>'+botonMil('amparar',d.turno)+botonMil('honrar',d.turno)+'</article>';
  }).join('');

  const fama=m.generales.map((g,i)=>!E.peticion(g)?'':'<article class="peticionMil"><div class="ceja">'+E.mandos[i].nombre+' · '+g.victorias+' victorias</div><h3>El precio de la gloria</h3><p>La bancada de '+textoBando(E.mandos[i].bando)+' exige un triunfo público. Los demás quieren fiscalizar el botín.</p>'+botonMil('corona',i)+botonMil('cuentas',i)+'</article>').join('');
  return '<div class="columnasMil"><section><h3>Estado mayor</h3><p>Elige quién dirige a '+x.nombre+'. Cambiar el mando requiere 16 votos e intercambia dos destinos.</p>'+
    E.mandos.map((g,i)=>{
      const jefe=m.generales[i],titular=i===x.c.general;
      return '<article class="oficioMil"><div class="fila"><b>'+g.nombre+' · '+g.don+'</b>'+textoBando(g.bando)+'</div>'+
        '<small>'+E.nombres[m.cuerpos.findIndex(c=>c.general===i)]+' · '+cantidadMil(jefe.victorias,'victoria')+' · '+cantidadMil(jefe.honores,'triunfo')+'</small><p>'+g.texto+'</p>'+
        (titular?'<b class="bien">Al mando</b>':botonMil('general',i))+'</article>';
    }).join('')+'</section><aside>'+(familias+fama||'<h3>Familias y generales</h3><p>No hay solicitudes pendientes. Cada dos victorias, el general pedirá un triunfo. Si caen soldados, tendrás hasta el próximo cierre de estación para ayudar a sus familias.</p>')+
    '<div class="ceja">Leyes de servicio</div>'+['amparo','rotacion'].map(k=>btn('ley:'+k,(k==='amparo'?'Amparo de las familias':'Milicia por turnos')+(s.leyes.includes(k)?' · Vigente':''),'secundario')).join('')+
    btn('asamblea','Ir a la Asamblea','enlaceMil')+'</aside></div>';
}
function memoriaMil(x){
  const m=milicia(),bajas=m.memorial.filter(h=>h.i===x.i).reverse(),partes=m.partes.filter(p=>p.i===x.i).reverse();
  return '<div class="columnasMil"><section><h3>Diario de '+x.nombre+'</h3>'+
    (partes.map((p,j)=>'<details class="registroMil" '+(!j?'open':'')+'><summary><b class="'+(p.victoria?'bien':'mal')+'">'+(p.victoria?'Victoria':'Revés')+' en '+Liga.ciudades[p.puerto].nombre+'</b> · '+fecha(p.turno)+'</summary>'+
    '<p>'+E.mandos[p.g].nombre+' · '+Liga.tropa[p.tropa][0]+' · '+cantidadMil(p.ids.length,'efectivo')+' · '+cantidadMil(p.perdidos.length,'caído')+' · '+cantidadMil(p.heridos.length,'herido')+'</p>'+
    '<small>+'+p.xp+' de experiencia · '+signo(p.moral)+' de moral · '+p.ascensos.length+' ascensos</small>'+
    '<details><summary>Lista del embarque</summary>'+p.ids.map(id=>'<div class="fila"><span>'+E.nombre(id)+'</span><small>'+(p.perdidos.includes(id)?'Caído':p.heridos.includes(id)?'Herido':'Ileso')+(p.ascensos.includes(id)?' · Ascenso':'')+'</small></div>').join('')+'</details></details>').join('')||
    '<p>Aún no ha partido ninguna expedición de esta compañía. Aquí quedará constancia de cada embarque y de quién regresó.</p>')+
    '<small>El archivo de la ciudad guarda los últimos 48 partes.</small></section><aside><div class="ceja">En memoria de los caídos</div><h3>'+x.c.bajas+' de la compañía · '+m.caidos+' en total</h3>'+
    '<p>Por cada ocho bajas acumuladas, el censo pierde un habitante. Acumuladas en el ciclo actual, '+m.caidos%8+' de 8.</p>'+
    bajas.map(h=>'<div class="afioMil"><b>'+E.nombre(h.id)+'</b><small>'+E.grado(h)+' · '+E.labores[h.b].nombre+' · '+cantidadMil(h.misiones,'misión','misiones')+'</small><small>'+Liga.ciudades[h.ultima].nombre+' · '+fecha(h.turno)+'</small></div>').join('')+
    (m.caidos>400?'<small>Se conservan los últimos 400 nombres.</small>':'')+'</aside></div>';
}
function cuartel(tab='filas',mensaje='',conservar=false){
  const top=conservar?$ventana.scrollTop:0;
  pestaMil=tab;
  const x=E.estado(s,cuerpoLiga),r=E.revista(s);
  modal('ejercito','Ejército de Calípolis',fecha(s.turno)+' · '+cantidadMil(s.acciones,'acción','acciones'),
    cabMil(x)+(mensaje?'<div role="status" class="noticiaMil">'+html(mensaje)+'</div>':'')+
    (s.liga.expedicion?btn('mapamundo','Reanudar la expedición en '+Liga.ciudades[s.liga.expedicion.id].nombre,'secundario'):'')+
    ({filas:formacion,leva:levasMil,consejo:consejoMil,archivo:memoriaMil})[tab](x),'guarnicion','cuartel');
  $ventana.querySelector('.portada').insertAdjacentHTML('beforeend','<div class="tesoroMil">'+
    ['plata','grano','piedra'].map(k=>'<span>'+recurso(k,20)+s[k]+'</span>').join('')+'<span>'+ico('yelmo',19)+r.total+'/'+r.limite+'</span></div>');
  $ventana.scrollTop=top;
}
function ordenCuartel(accion){
  const [k,v,y]=accion.split(':');
  switch(k){
    case 'revista3d':revista3D(E.estado(s,cuerpoLiga));break;
    case 'ejercito':cuartel();break;
    case 'consejoMilitar':cuartel('consejo');break;
    case 'archivoMilitar':prepararCuerpo(milicia().partes.at(-1)?.i??0);cuartel('archivo');break;
    case 'levaMil':cuartel('leva');break;
    case 'pestaMil':cuartel(v);break;
    case 'cuerpoMil':prepararCuerpo(+v);elegidoMil=null;if(enMapa&&destino)panelLiga();cuartel(pestaMil);break;
    case 'soldadoMil':elegidoMil=+v;cuartel('filas','',true);break;
    case 'ordenMil':{
      const r=E.orden(s,cuerpoLiga,v,v==='leva'?y:+y,true);
      if(r.ok){guardar();ciudad.refrescar(s);pantalla();tono(480)}
      cuartel(pestaMil,r.ok?r.texto+' · '+r.efecto:r.motivo);break;
    }
    case 'marchar':cerrar();if(!enMapa)irMapa();else{viaLiga='armas';renderAtlas()}break;
    default:return false;
  }
  return true;
}
