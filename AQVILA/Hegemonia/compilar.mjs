// Enlaza las dos ediciones estables en memoria. Nunca escribe en los proyectos de origen.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const aqui=dirname(fileURLToPath(import.meta.url));
const leer=n=>readFileSync(resolve(aqui,n),'utf8').replaceAll('\r\n','\n');
const polis=n=>leer('../Polis/'+n);
function cambiar(src,desde,hasta){
  const pos=src.indexOf(desde);
  if(pos===-1||pos!==src.lastIndexOf(desde))throw Error('Ha cambiado la base de AQVILA en '+desde);
  return src.slice(0,pos)+hasta+src.slice(pos+desde.length);
}
function adaptar(src,cambios){
  for(const [a,b] of cambios)src=cambiar(src,a,b);
  return src;
}
export function reglas(){
  const geo=['alturas','costa','agua'].map((n,i)=>leer('../bot-travian/assets/mapa/'+n+'.js').replace('export default ','const '+['elevacion','litoral','hidrografia'][i]+'=')).join('\n;\n');
  return geo+'\n;'+['relieve','campal','mediterraneo','ejercito','aliadas','senado','mercado','civitas','liga'].map(k=>leer(k+'.js')).join('\n;')+'\n'+adaptar(polis('motor.js'),[
    ['v:1,semilla,turno:1','v:1,liga:Liga.inicial(semilla),semilla,turno:1'],
    ["anotar(s,'La asamblea te concede", "Civitas.fijar(s);anotar(s,'La asamblea te concede"],
    ["if (construir && p.tipo)", "if (Civitas.ocupa(s,id)) return error('Solar reservado para una gran obra.');if (construir && p.tipo)"],
    ["reserva=12, obras=0","reserva=12+Civitas.reserva(s), obras=0"],
    ["habitantes-niveles(s,'fuente')*20","habitantes-niveles(s,'fuente')*20-Civitas.agua(s)-(Civitas.vigente(s,'fuentes')?30:0)"],
    ["const descuento=tiene(s,'liturgias')?5:0;", "const descuento=(tiene(s,'liturgias')?5:0)+Civitas.descuento(s);"],
    ["Descuento de 5 de plata","Descuento de '+descuento+' de plata"],
    ["['Leyes en vigor',s.leyes.length,3],","['Leyes en vigor',s.leyes.length,3],\n      ['Aliadas con entregas',Mercado.activas(s),3],"],
    ["const invierno=s.turno%4===0;",`const cuentas=Liga.reparto(s,agregar,avisos,completo,respaldar);
    Mundo.balance(s,agregar,avisos,completo,respaldar);
    Ejercito.balance(s,agregar,avisos,completo,respaldar,notas);
    Senado.balance(s,agregar,avisos,completo,respaldar);
    const economia=Mercado.balance(s,agregar,avisos,completo,respaldar,notas);
    const municipal=Civitas.balance(s,agregar,avisos,completo,respaldar,notas,economia);
    const invierno=s.turno%4===0;`],
    ["porGrupo[g]=Math.min(bancada,Math.round(bancada*favor/100)+(pacto?4:0));","porGrupo[g]=limites(Math.round(bancada*favor/100)+(pacto?4:0)+Senado.influencia(s,g),0,bancada);"],
    ["if (niveles(s,p.edificio)>p.base) s.cumplidas++;","Senado.palabra(s,p.id,niveles(s,p.edificio)>p.base);\n      if (niveles(s,p.edificio)>p.base) s.cumplidas++;"],
    ["Recauda 14 de plata. Pierdes 6 de concordia y 4 de apoyo en cada bando.","Recauda 14 de plata. Pierdes 6 de concordia y 4 de apoyo por bando. Inflación +4."],
    ["return tratos.map(({id,nombre,descripcion})=>({id,nombre,descripcion}));",`const mercado=Mercado.parte(s);
    return tratos.map(({id,nombre,descripcion})=>({id,nombre,descripcion:Mercado.cotizar(s,id,null,mercado)?.descripcion||descripcion}));`],
    ["const t=tratos.find(t=>t.id===id);",`const base=tratos.find(t=>t.id===id);
        const o=Mercado.cotizar(s,id,a.puerto);
        if(o?.motivo)return error(o.motivo);
        const t=o?{...base,...o}:base;`],
    ["if (tipo!=='pasar') anotar(d,r.texto);","if (tipo==='comercio')Mercado.ejecutar(s,a);if (tipo!=='pasar'){Senado.civil(d,tipo,id);anotar(d,r.texto)}"],
    ["return {produccion:v,efectos};",`const servicio=Ejercito.trabajo(s,p,v);
    if(explicar&&servicio)sumar(servicio.bien,-servicio.cantidad,servicio.nombre);
    return {produccion:v,efectos,servicio};`],
    ["const r=rendimiento(s,p,false).produccion;",`const {produccion:r,servicio}=rendimiento(s,p,false);
      if(servicio){
        const linea=sectores[servicio.nombre]||(sectores[servicio.nombre]=cifras());
        linea[servicio.bien]-=servicio.cantidad;
      }`],
    ["agregar(edificios[k].nombre,v);","agregar(edificios[k]?.nombre||k,v);"],
    ["return {...normal,bruto,pendientes};","return {...normal,bruto,pendientes,cuentas,economia,municipal,escasez:!!(falta||deuda)};"],
    ["s.fin=dictamen(s);",`Civitas.cierre(s,r,r.municipal);Mercado.cierre(s,r.economia);Aliadas.cierre(s,r.cuentas);
    Liga.cierre(s);Ejercito.cierre(s,r.escasez);Senado.cerrar(s,r.escasez);
    s.fin=Senado.dictamen(s,dictamen(s));`],
    ["Object.assign(s,d);","Object.assign(s,d);if(tipo==='pasar'||tipo==='continuar')Civitas.fijar(s);"],
    ["return {...normal,bruto,pendientes,cuentas", "if(completo){const urgencia=t=>/^Faltan|destituye|hambre|impagos/i.test(t)?0:/vence|última|suspendido|bloqueo/i.test(t)?1:2;avisos.splice(0,avisos.length,...[...new Set(avisos)].sort((a,b)=>urgencia(a)-urgencia(b)))}return {...normal,bruto,pendientes,cuentas"],
    ["const leyes = [",`const leyes = [
    ley('escoltas','Escoltas estatales','Exterior','Los convoyes militares cuestan 2 de plata cada estación. Las guarniciones ganan 8 de defensa. Interceptar suministros cuesta 3 de plata menos. Más apoyo para ambas órdenes.',6,-5,4,10),
    ley('consules','Cónsules mercantes','Exterior','Firmar acuerdos de tránsito cuesta 3 de plata menos. Crece el apoyo de la Asamblea a los contratos y al libre tránsito.',7,6,9,-7),
    ley('rotacion','Milicia por turnos','Servicio militar','La soldada pasa de 1 de plata por cada 16 soldados a 1 por cada 32. Las levas tienen 6 puntos más de respaldo en cada bancada.',5,9,6,-7),
    ley('amparo','Amparo de las familias','Servicio militar','Con tropas en servicio pagas 1 de plata extra. Las nuevas bajas quedan cubiertas, el duelo reduce el apoyo en 1 en vez de 3 y la enfermería gana 6 plazas. Con suministros, +3 de moral al cierre.',7,-5,-4,14),`],
    ["s.leyes.length*35+s.cumplidas","s.liga.socios.length*45+s.leyes.length*35+s.cumplidas"],
    ["const {tipo,id}=a;","if(s.liga.expedicion)return error('Queda una expedición en curso. Vuelve al mapamundo.');\n    const {tipo,id}=a;"],
    ['return s;\n  }\n\n  root.Polis=', 'Liga.validar(s);\n    return s;\n  }\n\n  root.Polis=']
  ]);
}
export function campo(){
  let pagina=leer('../AQVILA-Batallas.html');
  const datos=pagina.match(/const archivos=(\{[^\n]*\}),urls=new Map/);
  const scripts=pagina.match(/Object.entries\((\{[^\n]*?\})\)\)imports/);
  if(!datos||!scripts)throw Error('Revisar el formato de la edición portátil de Batallas');
  const medios=JSON.parse(datos[1]),modulos=JSON.parse(scripts[1]);
  // Se conservan las licencias y el contenido táctico. No se monta la campaña de Atenas.
  for(const k of Object.keys(medios))if(/politeia\/escena-|musica\/(ciudad|victoria|derrota)/.test(k))delete medios[k];
  for(const k of ['escena','despliegue'])delete modulos['aqvila/js/atenas/'+k+'.js'];
  function modulo(f,ajustes){
    const ruta='aqvila/js/atenas/'+f+'.js';
    const src=Buffer.from(modulos[ruta],'base64').toString('utf8');
    modulos[ruta]=Buffer.from(adaptar(src,ajustes)).toString('base64');
  }
  // Único borde táctico de la campaña. El motor y los archivos de Batallas
  // quedan intactos. Solo usamos las opciones y el resultado del encuentro.
  modulo('escolta',[['return crearEncuentro(cfg,partida,repetir);',`
    cfg.reserva=partida.guardia==='veteranos';
    if(partida.destacamento&&!cfg.duelo)cfg.filas=partida.destacamento.ids.length/8;
    const encuentro=crearEncuentro(cfg,partida,repetir);
    if(!repetir)window.campoPolis=encuentro;
    return encuentro;`]]);
  modulo('mando',[
    ['El paso del Ática',"$"+"{window.lugar}"],
    ['Paso del Ática. Arrastra','Expedición. Arrastra'],
    ['Menú de Atenas','Guardar y volver al mapa'],
    ['s.noche&&!repetir?', 'false?'],
    ['Protege los <b>doce carros</b> durante un minuto.', 'Salva <b>al menos 8 de los 12 carros</b> antes de que termine el minuto.'],
    ["control('menu','menu','Menú')","control('menu','menu','Volver al mapa')"],
    ['¿Abandonar el paso?','¿Retirar las tropas?'],
    ['La retirada concede la victoria al rival.','La retirada pierde la misión. Los gastos de la expedición no se recuperan.']
  ]);
  pagina=cambiar(pagina,datos[1],JSON.stringify(medios));
  pagina=cambiar(pagina,scripts[1],JSON.stringify(modulos));
  const fin=pagina.indexOf('<script type="module">');
  if(fin<0)throw Error('Falta el arranque de la batalla');
  return pagina.slice(0,fin).replace(/<main id="historia"[\s\S]*?<\/main>/,'')
    .replace('<header id="cabecera"></header>','').replace('id="campo" hidden','id="campo"')+
    '<script type="module">\n'+leer('puente.js')+'\n</script></body></html>';
}
function compilar(){
  const original=leer('../AQVILA-Polis.html');
  const primerMotor=original.indexOf('/* Polis. Reglas');
  if(primerMotor<0)throw Error('La edición portátil de Polis ha cambiado');
  const encabezado=original.slice(0,primerMotor);
  const indice=JSON.parse(leer('../bot-travian/assets/units/units.json')),tropas={},modelos={};
  for(const k of ['hoplitas','hastati','triarii','galos','equites','peltastas','libios']){
    tropas[k]=indice[k];
    for(const extension of ['webp','bin']){
      const ruta=k+'.'+extension;
      const bin=readFileSync(resolve(aqui,'../bot-travian/assets/units/'+ruta));
      modelos[ruta]='data:'+(extension==='bin'?'application/octet-stream':'image/webp')+';base64,'+bin.toString('base64');
    }
  }
  const licencias=['mapa','soldados','sonido'].map(n=>leer('../bot-travian/assets/'+n+'/LICENSE.txt')).join('\n\n');
  const prefijo=adaptar(encabezado,[
    [',gente={',',gente='+JSON.stringify(tropas).slice(0,-1)+','],
    [',files={',',files='+JSON.stringify(modelos).slice(0,-1)+','],
    ['<title>Polis · AQVILA</title>','<title>Hegemonía · Polis | AQVILA</title>'],
    ['</style>',leer('campana.css')+'\n'+leer('cuartel.css')+'\n'+leer('exterior.css')+'\n'+leer('campal.css')+'\n'+leer('gobierno.css')+'\n'+leer('lonja.css')+'\n'+leer('ciudad.css')+'\n</style>'],
    ['<div id="rotulos">',leer('atlas.html')+'\n    <div id="rotulos">']
  ]);
  const interfaz=adaptar(polis('interfaz.js'),[
    ["'aqvila.polis.calipolis.v1'","enPrecio?'aqvila.hegemonia.precio.v1':enInvierno?'aqvila.hegemonia.invierno.v1':enEstrecho?'aqvila.hegemonia.estrecho.v1':'aqvila.hegemonia.v1'"],
    ["let s=P.nueva(37),","let s=enEstrecho?P.cargar(escenarioMar):P.nueva(37),"],
    ["btn('nueva',ico('volver')+'Nueva partida')","btn('nueva',ico('volver')+(enEstrecho?'Reiniciar escenario':'Nueva partida'))+btn('cambiarCampana',ico('mundo')+(enEstrecho?'Volver a la campaña':'El estrecho de Siracusa'))+(!enPrecio?btn('abrirPrecio',ico('barco')+'El precio de la paz'):'')+(!enInvierno?btn('abrirInvierno',ico('grano')+'El invierno de Siracusa'):'')"],
    ["case 'nueva':anterior=P.nueva(crypto.getRandomValues(new Uint32Array(1))[0]);sustituir('Nueva partida');break;","case 'nueva':anterior=enEstrecho?P.cargar(escenarioMar):P.nueva(crypto.getRandomValues(new Uint32Array(1))[0]);sustituir(enEstrecho?'Reiniciar escenario':'Nueva partida');break;"],
    ["plegado=false;pantalla();if(s.fin)fin();","plegado=false;pantalla();if(s.fin)fin();else presentarEstrecho();"],
    ["if(previo){try{s=P.cargar(previo)}catch",`if(previo){try{
      s=P.cargar(previo);
      if(!JSON.parse(previo).liga?.ciudad&&!localStorage.getItem(clave+'.antesDeLaLonja')){
        try{localStorage.setItem(clave+'.antesDeLaLonja',previo)}catch{}
      }
      if(!JSON.parse(previo).liga?.gobierno&&!localStorage.getItem(clave+'.antesDelGobierno')){
        try{localStorage.setItem(clave+'.antesDelGobierno',previo)}catch{}
      }
      if(JSON.parse(previo).liga?.v<3&&!localStorage.getItem(clave+'.antesDelMapa')){
        try{localStorage.setItem(clave+'.antesDelMapa',previo)}catch{}
      }
      if(JSON.parse(previo).liga?.v===1&&!localStorage.getItem(clave+'.antesDelEjercito')){
        try{localStorage.setItem(clave+'.antesDelEjercito',previo)}catch{}
      }
    }catch`],
    [polis('interfaz.js').slice(polis('interfaz.js').indexOf('function comercio(){'),polis('interfaz.js').indexOf('function metas(){')), "function comercio(){abrirLonja()}\n"],
    ["(e?btn('evento','<span class=\"insignia\">","portadaCiudad()+(e?btn('evento','<span class=\"insignia\">"],
    ["if(s.leyes.includes('liturgias'))c.plata-=5;","if(s.leyes.includes('liturgias'))c.plata-=5;c.plata-=Civitas.descuento(s);"],
    ["s.mapa.filter(p=>!p.tipo&&P.edificios", "s.mapa.filter(p=>!p.tipo&&!Civitas.ocupa(s,p.id)&&P.edificios"],
    ["if(s.mapa[id].tipo)obra='';","if(s.mapa[id].tipo||Civitas.ocupa(s,id))obra='';visitaCivil=null;"],
    ["const a=obra?P.prever","const mon=Civitas.ocupa(s,id);if(mon)info.nombre=Civitas.porId(mon.id).nombre;const a=obra?P.prever"],
    ["function ficha(){","function ficha(){const mon=Civitas.ocupa(s,activo);if(mon)return fichaMonumento(mon);"],
    ["contenido+=btn('demoler',","contenido+=btn('mudarCivil:'+p.id,'Trasladar','secundario')+btn('demoler',"],
    ["contenido='<p>'+info.descripcion", "contenido=(visitaCivil?.id===p.id?principal('polis:obras:'+visitaCivil.visita+':'+p.id,'Volver a la propuesta'):btn('polis:obras:'+(p.terreno==='costa'?'faro':'canal')+':'+p.id,'Grandes obras','secundario'))+'<p>'+info.descripcion"],
    ["$('rotulos').innerHTML=etiquetas","if(!capa)for(const x of s.liga.ciudad.obras)etiquetas.push([x.solar,Civitas.porId(x.id).nombre+(x.fase<3?' · '+x.fase+'/3':''),'pico']);$('rotulos').innerHTML=etiquetas"],
    ["$('accesos').innerHTML=btn('asamblea'", "$('accesos').innerHTML=accesoMapa()+accesoEjercito()+accesoGobierno()+btn('asamblea'"],
    ["Al final del cuarto invierno tendrás que cumplir los cuatro objetivos del mandato.","Al cerrar el cuarto invierno necesitarás 16 escaños y una de las cuatro vías de victoria. Puedes consultarlas en Gobierno."],
    ["Cumple las cuatro metas al cerrar el último invierno para que la asamblea ratifique tu mandato.","Al cerrar el cuarto invierno necesitas 16 escaños y una vía de victoria. Las cinco metas siguientes forman la vía del mandato original."],
    ["metas()+'<p class=\"nota\">El apoyo", "enlacePolitico()+metas()+'<p class=\"nota\">El apoyo"],
    ["(ultimo?metas():'')+principal('cerrarTurno'", "previsionEscrutinio()+(ultimo?'<div class=ceja>Vía del mandato original</div>'+metas():'')+principal('cerrarTurno'"],
    ["<h3>Empieza por el pan</h3>", "<h3>El precio de la paz · C</h3><p>Compra y vende en la Lonja. Consulta las rutas de veinte puertos y contrata fletes. Los soldados disponibles, los mercados y los pactos protegen el tráfico. Si creces sin protección, la ciudad pierde suministros. En Consejo puedes votar medidas civiles y en Almacén elegir la dificultad comercial.</p><h3>Gobierno de la Liga · G</h3><p>Vigila los graneros locales, elige regímenes y consulta el historial de los dirigentes. Cada invierno hay escrutinio. Un desgaste de guerra de 60 o más puede costarte el gobierno sin mayoría. En el cuarto invierno necesitas 16 escaños y completar una de las cuatro vías de victoria.</p><h3>Empieza por el pan</h3>"],
    ["const huella={",`const huella={
  escoltas:['puerto','La Liga protege la navegación y refuerza las guarniciones.'],
  consules:['agora','Los mercaderes negocian tasas con las potencias del Mediterráneo.'],
  rotacion:['agora','Las compañías se turnan para prestar servicio.'],
  amparo:['agora','El tesoro cubre a las familias y sostiene seis camas adicionales.'],`],
    ["'<div class=\"grupos\">'+grupos", "enlacePolitico()+enlaceCiudad()+enlaceConsejo()+enlaceExterior()+'<div class=\"grupos\">'+grupos"],
    ["if(k==='agora')contenido+=principal('asamblea','Ir a la asamblea');","if(k==='agora')contenido+=principal('asamblea','Ir a la asamblea')+btn('ejercito','Revistar el ejército','secundario');"],
    ["if(p.nivel<3)contenido+=", "contenido+=enlaceOficio(k);if(p.nivel<3)contenido+="],
    ["lista(r.avisos)+(e?", "avisoGobierno()+avisoMilitar()+(Civitas.asunto(s)?.op===null?enlaceCiudad():'')+avisoLonja()+enlaceExterior()+lista(r.avisos)+(e?"],
    ["'<h3>Tres acciones por estación</h3>", "'<h3>Ejército · J</h3><p>Elige una compañía. Recluta en los oficios de la ciudad o licencia soldados para que vuelvan a trabajar. Ocho veteranos desplegados dan un relevo gratis. Revisa las peticiones de las familias en el Consejo.</p><h3>Tres acciones por estación</h3>"],
    ['if(ciudad.panel)ficha();','if(ciudad.panel)ficha();\n  actualizarLiga();'],
    ['function accion(a){','function accion(a){\n  if(ordenLiga(a))return;'],
    ['if(!preparado||$ventana.open||e.altKey||e.ctrlKey||e.metaKey)return;', 'if(!preparado||$ventana.open||e.altKey||e.ctrlKey||e.metaKey||teclaLiga(e))return;'],
    ["if(s.fin)return fin();","if(s.fin)return fin();\n  if(s.liga.expedicion)return irMapa(s.liga.expedicion.id);"],
    ['cerrar();ciudad.reiniciar(s);','cerrar();ocultarAtlas();ciudad.reiniciar(s);'],
    ["if(mensajeInicial)aviso(mensajeInicial);","if(mensajeInicial)aviso(mensajeInicial);\n    if(s.liga.expedicion)irMapa(s.liga.expedicion.id);else presentarEstrecho();"],
    ["'<p>'+html(f.texto)+'</p>'+metas()","'<p>'+html(f.texto)+'</p>'+enlacePolitico()+'<div class=ceja>Vía del mandato original</div>'+metas()+legadoLiga()"],
    ['Calipolis-estacion-','Hegemonia-estacion-'],
    ['html(licencias)','html(licencias+"\\n\\n"+licenciasLiga)'],
    ['<h3>Empieza por el pan</h3>', '<h3>Del puerto al mundo</h3><p>Abre el mapamundo con M y Exterior con X. Cada estación puedes enviar una misión y votar una decisión exterior. Sigue las banderas para ver adónde van los ejércitos. La vía del mandato original exige tres alianzas al cierre. Los bloqueos dependen de las decisiones rivales.</p><h3>Empieza por el pan</h3>'],
    ['inicio();','']
  ]).replaceAll('cuatro metas','cinco metas').replaceAll('cuatro objetivos','cinco objetivos');
  const codigo=[
    'const licenciasLiga='+JSON.stringify(licencias)+';',
    'const teatroDeOperaciones='+JSON.stringify(campo())+';',
    reglas(),leer('monumentos.js'),leer('revista.js'),adaptar(polis('mundo.js'),[
      ["if(p.tipo){this.edificio(p);continue}", "const obraPublica=Civitas.ocupa(this.s,p.id);if(obraPublica){monumento(this,p,obraPublica);continue}if(p.tipo){this.edificio(p);continue}"],
      ['if(document.hidden||','if(this.suspendido||document.hidden||'],
      ['this.habitantes();','this.habitantes();patrullas(this);']
    ]),
    "const escenarioId=new URLSearchParams(location.search).get('escenario'),enInvierno=escenarioId==='invierno',enPrecio=escenarioId==='precio',enEstrecho=enPrecio||enInvierno||escenarioId==='siracusa',escenarioMar=enPrecio?"+JSON.stringify(JSON.parse(leer('El-precio-de-la-paz.json')))+":enInvierno?Aliadas.invierno():"+JSON.stringify(JSON.parse(leer('El-estrecho-de-Siracusa.json')))+";",
    interfaz,'const Atlas=(()=>{'+leer('frentes.js')+'\n;'+leer('atlas.js')+'\n})();',leer('campana.js'),leer('cuartel.js'),leer('exterior.js'),
    leer('valle.js'),leer('estratega.js'),leer('gobierno.js'),leer('lonja.js'),leer('anales.js'),leer('ciudad.js'),
    "arte.guarnicion='data:image/jpeg;base64,"+readFileSync(resolve(aqui,'../bot-travian/assets/batallas/asculo.jpg')).toString('base64')+"';",
    'inicio();'
  ].join('\n;\n');
  // Detectar errores de enlace antes de reemplazar la edición jugable.
  new Function(codigo);
  const salida=prefijo+codigo.replace(/<\/script/gi,'<\\/script')+'\n</script>\n</body>\n</html>';
  writeFileSync(resolve(aqui,'../AQVILA-Hegemonia.html'),salida);
  console.log('AQVILA-Hegemonia.html · '+(Buffer.byteLength(salida)/1048576).toFixed(2)+' MiB');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))compilar();
