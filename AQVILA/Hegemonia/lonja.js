/* La lonja usa las mismas cotizaciones y el mismo cierre que la campaña. */
let seccionLonja='precios',puertoLonja='',bienLonja='grano';
const nombreLonja=id=>id?lugarMar(id):'Mercado interior';
const plataLonja=n=>recurso('plata',16)+' '+n;
const cifraLonja=(t,n)=>'<div class="fila"><span>'+t+'</span><b>'+n+'</b></div>';
const listaLonja=(k,t,sub,valor='')=>btn(k,'<span><b>'+t+'</b><small>'+sub+'</small></span><strong>'+valor+'</strong>'+ico('ir',15),'ordenLonja');
function accionLonja(tipo,id=''){
  const r=Mercado.orden(s,tipo,id);
  return listaLonja('ofrecer:'+tipo+':'+id,r.texto,r.motivo||r.efecto,r.votos!==undefined?r.votos+' votos':pagar(r.coste));
}
function avisoLonja(){
  if(s.fin)return '';
  const t=Mercado.parte(s),a=t.envio;
  const txt=a?.motivo|| (t.expuesto?'Pierdes '+t.expuesto+' de grano y '+2*t.expuesto+' de plata':
    a?.n?'+'+a.n+' de '+a.bien+' desde '+nombreLonja(a.id)+' · −'+a.coste+' de plata':
    'Inflación '+s.liga.mercado.inflacion+' → '+t.proxima+' de 30');
  return btn('lonja:'+(t.expuesto?'consejo':a?'rutas':'precios'),ico('barco',18)+'<b>Comercio</b><span>'+txt+'</span>'+ico('ir',14),'alConsejo');
}
function graficaLonja(t,b){
  const h=s.liga.mercado.historial.slice(0,7).reverse();
  const actual=t.libro[b].compra;
  const puntos=h.map(x=>[x.t,x[b]]);
  if(h.at(-1)?.t!==s.turno)puntos.push([s.turno,actual]);
  const cambio=actual-(h.at(-1)?.[b]??actual);
  const techo=Math.max(15,...puntos.map(v=>v[1]))+2;
  const barras=puntos.map(([turno,n])=>'<div class="barraLonja" style="--barra:'+Math.round(n*100/techo)+'%" title="'+fecha(turno)+' · '+n+' de plata"><i style="height:var(--barra)"></i><b>'+n+'</b><small>'+turno+'</small></div>').join('');
  return '<div class="grafLonja"><div class="fila"><small>Compra · Plata por lote</small><b class="'+(cambio>0?'mal':cambio<0?'bien':'')+'">'+(h.length?signo(cambio)+' desde el cierre':'Apertura')+'</b></div>'+
    '<div class="barrasLonja" aria-label="Precio de compra por estación">'+barras+'</div></div>';
}
function ofertaLonja(t,b){
  const a=t.libro[b],g=b==='grano',p=t.nodos[a.origen],c=g?'comprar':'piedra',v=g?'vender':'canteros';
  const trato=(id,label,pago,k)=>btn('ofrecer:'+id,'<span><b>'+label+'</b><small>'+nombreLonja(k)+'</small></span><strong>'+pago+'</strong>','transLonja');
  return '<section class="cajaLonja">'+
    '<div class="cabezaLonja">'+retrato(g?'trigal':'cantera')+'<div><div class="ceja">'+(g?'Trigo':'Mármol')+'</div><h3>'+(g?'12 de grano':'8 de piedra')+'</h3></div><strong>'+plataLonja(a.compra)+'</strong></div>'+
    graficaLonja(t,b)+
    '<div class="dosLonja">'+trato(c,'Comprar '+(g?12:8),'−'+a.compra,a.origen)+trato(v,'Vender '+(g?14:8),'+'+a.venta,a.destino)+'</div>'+
    (p?btn('lonja:rutas:'+p.id+':'+b,'<span>Flete incluido · '+p.porte+' de plata</span>Ver ruta '+ico('ir',14),'pieLonja'):'<small>Solo hay proveedores locales. Comprueba los puertos.</small>')+'</section>';
}
function panelPrecios(t){
  const q=s.liga.mercado;
  return '<div class="dosLonja cotizaciones">'+ofertaLonja(t,'grano')+ofertaLonja(t,'piedra')+'</div>'+
    '<div class="dosLonja">'+listaLonja('lonja:consejo',t.expuesto?'Rutas en peligro':'Seguridad del comercio',
      t.expuesto?'Sin proteger · −'+t.expuesto+' de grano y −'+t.expuesto*2+' de plata por estación.':t.sanos+' efectivos disponibles · '+t.pactos+' de protección por acuerdos.',t.expuesto?'Actuar':'Consejo')+
    listaLonja('lonja:reservas',q.deposito?'14 de grano en depósito':'Almacén y tesoro','Reservar trigo, vender, celebrar una comida o recaudar plata.','Abrir')+'</div>'+
    '<div class="fila"><small>Una operación por estación. El mejor precio disponible incluye el transporte.</small>'+btn('balance','Ver balance','enlaceMil')+'</div>';
}
function situacionLonja(t){
  const h=t.envio;
  if(!h)return '';
  return '<div class="avisoLonja"><div><div class="ceja">Flete · Hasta '+fecha(h.fin)+'</div><b>'+
    (h.n?(h.id!==h.origen?'Desvío de '+nombreLonja(h.origen)+' a ':'Desde ')+nombreLonja(h.id)+' · +'+h.n+' de '+h.bien+' por '+h.coste+' de plata':h.motivo+' · Sin cobro')+
    '</b></div>'+btn('verMarPrecio:'+(h.id||h.origen),'Ver mapa','enlaceMil')+btn('ofrecer:cancelar','Rescindir','enlaceMil')+'</div>';
}
function itinerarioLonja(t){
  const b=bienLonja,g=b==='grano',p=t.nodos[puertoLonja],v=p[b+'Precio'];
  const opciones=t.filas.slice().sort((x,y)=>Number(!!x.cierre)-Number(!!y.cierre)||x[b+'Precio'].compra-y[b+'Precio'].compra||x.id.localeCompare(y.id));
  const listado=opciones.map(a=>{
    const estado=a.cierre||(g&&a.escasez?'Reserva local':a[b]<(g?12:8)?'Pocas existencias':a.ataque?'Amenaza militar':a.onda?'Crisis regional':a.aliada?'Ciudad aliada':'Paso abierto');
    return btn('lonja:rutas:'+a.id+':'+b,'<span>'+circuloMar(a.k)+'<b>'+lugarMar(a.id)+'</b></span><small>'+estado+'</small><strong>'+(a.cierre?'—':plataLonja(a[b+'Precio'].compra))+'</strong>',a.id===p.id?'selPrecio':'','aria-pressed="'+(a.id===p.id)+'"');
  }).join('');
  const pills=['grano','piedra'].map(k=>btn('lonja:rutas:'+p.id+':'+k,recurso(k,20)+(k==='grano'?'Grano':'Piedra'),k===b?'activoMil':'')).join('');
  const camino=p.ruta.slice().reverse().map(id=>'<b>'+lugarMar(id)+'</b>').join('<span>→</span>');
  const titulo=p.cierre|| (p.onda?'Crisis regional · '+p.onda+' de 8':p.ataque?'Buques en peligro':'Ruta comercial abierta');
  return situacionLonja(t)+'<div class="dosLonja rutasLonja"><section class="mercadosLonja">'+
    '<div class="selectorBien">'+pills+'</div><label class="saltoLonja">Puerto <select id="puertoPrecio" aria-label="Puerto de origen">'+opciones.map(a=>'<option value="'+a.id+'" '+(a.id===p.id?'selected':'')+'>'+lugarMar(a.id)+' · '+(a.cierre||a[b+'Precio'].compra+' plata')+'</option>').join('')+'</select></label>'+
    '<div class="tablaLonja">'+listado+'</div></section><section class="detalleLonja">'+
    '<div class="fila"><div><div class="ceja">'+titulo+'</div><h3>'+lugarMar(p.id)+'</h3></div>'+btn('verMarPrecio:'+p.id,ico('mundo',18)+'Ver mapa','enlaceMil')+'</div>'+
    '<div class="caminoLonja">'+(camino||'Ruta interrumpida')+'</div>'+
    '<div class="fila"><span>Reservas de '+(g?lugarMar(p.k):lugarMar(p.id))+'</span><b>'+recurso(b,19)+p[b]+'</b></div>'+
    '<div class="fila"><span>Relación con '+lugarMar(p.k)+'</span>'+afinMar(s.liga.mundo.f[p.k].rel)+'</div>'+
    (p.cierre?'<p class="mal">'+p.cierre+'. Los armadores buscarán otro proveedor.</p>':
      '<div class="desgloseLonja">'+cifraLonja('Precio base · '+(g?'12 de grano':'8 de piedra'),g?11:12)+cifraLonja('Oferta regional y demanda local',signo(v.compra-p.porte-(g?11:12)))+
      cifraLonja('Transporte y riesgo',signo(p.porte))+cifraLonja('Total en plata',v.compra)+'</div>'+
      '<div class="dosLonja">'+btn('ofrecer:'+(g?'comprar':'piedra')+':'+p.id,'Comprar '+(g?12:8)+' · −'+v.compra,'secundario')+
      btn('ofrecer:'+(g?'vender':'canteros')+':'+p.id,'Vender '+(g?14:8)+' · +'+v.venta,'secundario')+'</div>')+
    (!t.envio?accionLonja(b,p.id):'')+
    btn('potencia:'+p.k,'Negociar con '+lugarMar(p.k)+ico('ir',14),'enlaceMil')+'</section></div>';
}
function consejoLonja(t){
  const q=s.liga.mercado;
  const contrib=[['Patrullas disponibles',t.patrulla],['Aliadas y libre tránsito',t.pactos],['Mercados, leyes y obras',t.infraestructura],['Seguro civil',t.seguro?4:0]];
  return '<div class="dosLonja contLonja"><section class="cajaLonja">'+
    '<div class="ceja">Seguridad · '+t.sanos+' soldados disponibles</div><h3>'+(t.expuesto?cantidadMil(t.expuesto,'tramo sin cubrir','tramos sin cubrir'):'Tráfico protegido')+'</h3>'+
    '<div class="bandasLonja">'+Array.from({length:6},(_,i)=>'<i class="'+(i>=t.presion?'':i<t.cobertura?'cubierta':'roja')+'"></i>').join('')+'</div>'+
    cifraLonja('Tramos que requieren protección',t.presion)+contrib.map(([label,n])=>cifraLonja(label,'+'+n)).join('')+
    '<p>Cada ocho soldados aptos cubren un tramo. Cuentan hasta cuatro grupos. La población, los ataques y los puertos cerrados aumentan las necesidades.</p>'+
    (t.expuesto?'<p class="mal">Por cubrir · −'+t.expuesto*2+' de plata, −'+t.expuesto+' de grano y −'+t.expuesto+' de apoyo en la Costa.</p>':'')+
    '<small>'+(t.escolta?'Escoltas en los muelles · +'+t.escolta.plata+' de plata y +'+t.escolta.piedra+' de piedra.':'Con dos niveles de puerto, las patrullas también recuperan plata y piedra.')+'</small>'+
    '<div class="fila">'+btn('ejercito','Revistar tropas','enlaceMil')+btn('exterior','Ver acuerdos','enlaceMil')+'</div></section>'+
    '<section class="detalleLonja"><div class="ceja">Asamblea · 16 votos</div><h3>Política comercial</h3>'+
    (q.edicto?'<div class="avisoLonja"><span><b>'+Mercado.leyes[q.edicto.tipo]+' · Hasta '+fecha(q.edicto.fin)+'</b><p>'+Mercado.orden(s,q.edicto.tipo).efecto+'</p></span></div>':Object.keys(Mercado.leyes).map(k=>accionLonja(k)).join(''))+
    '<p>Una votación comercial por estación. El seguro y los decretos duran cuatro cierres. Cada ocho puntos de inflación se pierde uno de plata, concordia y apoyo de la Montaña.</p>'+
    btn('gob:elecciones',ico('voto',16)+'Ver las elecciones','enlaceMil')+'</section></div>';
}
function reservasLonja(t){
  const q=s.liga.mercado,dep=q.deposito;
  return '<div class="dosLonja contLonja"><section class="detalleLonja"><div class="ceja">Reservas · Un trato por estación</div><h3>Almacén privado</h3>'+
    (dep?'<p>Apartaste 14 de grano en '+fecha(dep.t)+'. Diferencia frente a vender entonces · '+signo(t.libro.grano.venta-dep.precio)+' de plata.</p>'+accionLonja('soltar')+accionLonja('liquidar'):
      '<p>Puedes apartar trigo para evitar que se pierda por exceso o venderlo cuando suba el precio. Los acaparadores elevan la inflación en 2.</p>'+accionLonja('acopiar'))+
    '<div class="ceja">Tesoro y fiestas</div>'+P.comercio(s).slice(4).map(o=>listaLonja('ofrecer:'+o.id,o.nombre,o.descripcion,recurso('acciones',15)+'1')).join('')+'</section>'+
    '<section class="cajaLonja"><div class="ceja">Dificultad · '+Mercado.modos[q.modo]+'</div><h3>Presión comercial</h3>'+
    '<p>La presión responde al crecimiento de Calípolis y a la situación del mapa. Esta elección solo afecta a la economía de esta partida.</p>'+
    Object.entries(Mercado.modos).map(([k,n])=>listaLonja('presion:'+k,n,{amparo:'Un tramo menos. Si la ciudad entra en crisis, recibe 4 de grano y 3 de plata.',normal:'Presión según la población, la guerra y las rutas interrumpidas.',rivalidad:'Un tramo extra de protección desde la primera estación.'}[k],k===q.modo?'Actual':'')).join('')+
    (!enPrecio?btn('abrirPrecio','Jugar El precio de la paz','secundario'):'')+'</section></div>';
}
function abrirLonja(tab='precios',id='',bien='',mensaje=''){
  seccionLonja=tab;
  const t=Mercado.parte(s),q=s.liga.mercado;
  if(bien)bienLonja=bien;
  puertoLonja=id||puertoLonja||q.flete?.id||t.libro[bienLonja].origen||'siracusa';
  const tabs=[['precios','Lonja'],['rutas','Rutas'],['consejo','Consejo'],['reservas','Almacén']];
  const cuerpo=({precios:panelPrecios,rutas:itinerarioLonja,consejo:consejoLonja,reservas:reservasLonja})[tab](t);
  const indicador=q.inflacion>=8?'mal':'bien';
  modal('comercio','Lonja de Calípolis',fecha(s.turno)+' · '+cantidadMil(s.acciones,'acción','acciones'),
    '<div class="pestMil">'+tabs.map(([k,n])=>btn('lonja:'+k,n,k===tab?'activoMil':'','aria-pressed="'+(k===tab)+'"')).join('')+
    '<span>'+Mercado.modos[q.modo]+' · '+(s.ultimoTrato===s.turno?'Trato realizado':'Un trato disponible')+'</span></div>'+
    (mensaje?'<div class="noticiaMil" role="status">'+html(mensaje)+'</div>':'')+
    '<div class="estadoLonja">'+btn('lonja:consejo','Inflación <b class="'+indicador+'">'+q.inflacion+' → '+t.proxima+' / 30</b>')+
    btn('lonja:consejo','Protección <b class="'+(t.expuesto?'mal':'bien')+'">'+(t.presion?Math.min(t.presion,t.cobertura)+' / '+t.presion:'Sin riesgo')+'</b>')+
    btn('lonja:rutas',cantidadMil(t.cortes,'corte','cortes')+' · '+cantidadMil(t.amenazas,'amenaza','amenazas'))+'</div>'+
    (tab==='precios'?situacionLonja(t):'')+cuerpo,'puerto','lonja');
  $ventana.querySelector('.portada').insertAdjacentHTML('beforeend','<div class="tesoroMil">'+['plata','grano','piedra'].map(k=>'<span>'+recurso(k,20)+s[k]+'</span>').join('')+'</div>');
  const sel=$('puertoPrecio');
  if(sel)sel.onchange=()=>abrirLonja('rutas',sel.value);
  const fila=$ventana.querySelector('.selPrecio');
  if(fila)fila.parentElement.scrollTop=fila.offsetTop-60;
}
function confirmarLonja(tipo,id,aplicar){
  const trato=['comprar','vender','piedra','canteros','fiesta','exaccion'].includes(tipo);
  const a={tipo:'comercio',id:tipo,puerto:id||null};
  const ejecutarEn=d=>trato?P.hacer(d,a):Mercado.orden(d,tipo,id,true);
  const r=trato?P.prever(s,a):Mercado.orden(s,tipo,id);
  if(aplicar){
    const res=ejecutarEn(s);
    if(res.ok){guardar();ciudad.refrescar(s);pantalla();tono(660)}
    return abrirLonja(seccionLonja,'','',res.ok?(trato?res.texto:res.texto+' · Acuerdo registrado.'):res.motivo);
  }
  const op=trato?P.comercio(s).find(x=>x.id===tipo):null;
  const cot=trato?Mercado.cotizar(s,tipo,id):null;
  const resumen=d=>{
    const t=Mercado.parte(d),x=structuredClone(d);
    P.hacer(x,{tipo:'pasar'});
    return {grano:x.grano,plata:x.plata,piedra:x.piedra,concordia:x.concordia,inflacion:t.proxima,escanos:Senado.escrutinio(x).votos};
  };
  let comparacion='';
  if(r.ok){
    const d=structuredClone(s);ejecutarEn(d);
    const antes=resumen(s),despues=resumen(d);
    comparacion='<div class="cuentaLonja"><div><b>Al cierre</b><small>Sin actuar</small><small>Con la orden</small></div>'+
      Object.entries({plata:'Plata',grano:'Grano',piedra:'Piedra',concordia:'Concordia',inflacion:'Inflación',escanos:'Escaños'}).map(([k,n])=>{
        const mejora=(despues[k]-antes[k])*(k==='inflacion'?-1:1);
        return '<div><span>'+n+'</span><span>'+antes[k]+'</span><b class="'+(mejora>0?'bien':mejora<0?'mal':'')+'">'+despues[k]+'</b></div>';
      }).join('')+'</div>';
  }
  const grupos=r.grupos?'<div class="fila"><b>'+r.votos+' votos · mínimo 16</b>'+r.grupos.map(g=>'<small style="color:'+color[g.id]+'">'+P.facciones[g.id].nombre+' '+g.votos+'/'+g.total+'</small>').join('')+'</div>':'';
  const apoyo=Object.entries(cot?.apoyo||r.apoyo||{}).map(([k,n])=>'<b style="color:'+color[k]+'">'+P.facciones[k].nombre+' '+signo(n)+'</b>').join(' · ');
  modal('dictamenLonja',trato?op.nombre:r.texto,'Lonja · '+fecha(s.turno),
    '<p>'+(trato?cot?.descripcion||op.descripcion:r.efecto)+'</p>'+grupos+(apoyo?'<div>Apoyo · '+apoyo+'</div>':'')+
    '<div class="fila"><span>Coste inmediato</span><strong>'+(pagar(r.coste)||'Sin coste')+'</strong></div>'+comparacion+
    (r.motivo?'<p class="mal">'+r.motivo+'</p>':'')+
    principal('cerrarTrato:'+tipo+':'+id,r.grupos?'Someter a votación':'Confirmar trato',r.ok)+
    (r.votos<16?btn('asamblea','Negociar con las bancadas','secundario'):'')+btn('lonja:'+seccionLonja,'Volver a la lonja','discreto'),'puerto','consultaLonja');
}
function ordenLonja(a){
  const [k,v='',id='',bien='']=a.split(':');
  switch(k){
    case 'lonja':abrirLonja(v||'precios',id,bien);break;
    case 'ofrecer':case 'cerrarTrato':confirmarLonja(v,id,k==='cerrarTrato');break;
    case 'presion':if(Mercado.dificultad(s,v)){guardar();pantalla();abrirLonja('reservas','','','Presión comercial · '+Mercado.modos[v])}break;
    case 'verMarPrecio':capaMar='comercio';seguirMar=null;irMapa(v);break;
    case 'abrirPrecio':location.assign(location.pathname+'?escenario=precio');break;
    default:return false;
  }
  return true;
}
function inicioPrecio(){
  document.title='El precio de la paz · Hegemonía';
  if(s.fin||s.turno!==14||s.acciones!==3)return;
  modal('precio','El precio de la paz','Escenario · Verano del cuarto año',
    '<p>Calípolis tiene 72 habitantes y toda la Guardia en la reserva. Quedan tres estaciones para renovar el mandato. Los mercaderes denuncian pérdidas y el precio del trigo sube.</p>'+
    '<p>Vota un seguro civil o vuelve a llamar a la Guardia. También puedes negociar un flete y vender piedra para financiarlo. Aspira a la victoria por prosperidad.</p>'+
    principal('lonja:consejo','Comparar medidas')+btn('ejercito','Llamar a la Guardia','secundario')+btn('lonja:precios','Consultar los precios','secundario')+
    '<small>Guardado independiente · Vuelve a la campaña desde el menú.</small>','puerto');
}
