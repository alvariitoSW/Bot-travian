/* Polis. Reglas de una ciudad costera ficticia. Sin DOM, reloj, red ni módulos.
   El estado solo contiene datos JSON. Las consultas y las órdenes usan las
   mismas reglas, incluido el balance exacto del próximo cierre de estación. */
(function (root) {
  'use strict';

  const turnos = 16;
  const estaciones = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
  const facciones = {
    llanura: {nombre:'Llanura', portavoz:'Mirrina', oficio:'Olivarera',
      descripcion:'Los labradores y las grandes casas quieren graneros llenos y tierras de regadío.'},
    costa: {nombre:'Costa', portavoz:'Filón', oficio:'Armador',
      descripcion:'Los mercaderes y los talleres viven del muelle. Piden crédito, clientes y libertad de comercio.'},
    montana: {nombre:'Montaña', portavoz:'Timón', oficio:'Cantero',
      descripcion:'Los jornaleros y las familias sin tierra reclaman pan, agua y un techo cerca del trabajo.'}
  };
  const bandos = Object.keys(facciones);
  const barrios = {
    campo: {nombre:'Los surcos', descripcion:'Los olivares y trigales de esta vega dan 1 de grano extra.'},
    altura: {nombre:'La acrópolis', descripcion:'Las canteras producen 1 piedra más. Los templos dan 1 de concordia extra.'},
    centro: {nombre:'El Cerámico', descripcion:'Los mercados y talleres del centro ingresan 1 de plata más.'},
    puerto: {nombre:'La rada', descripcion:'Los talleres y puertos de la rada ingresan 1 de plata más.'}
  };
  const tierra = ['costa','llano','fertil','colina'];
  function obra(nombre, descripcion, faccion, plata, piedra, terrenos = tierra) {
    return {nombre, descripcion, faccion, coste:{plata,piedra}, terrenos};
  }
  const edificios = {
    agora: obra('Ágora','Sede de la asamblea y origen del erario. Única en la ciudad.',null,0,0),
    casa: obra('Casas','Alojan a 6 personas por nivel. Una fuente contigua da sitio a 2 más y atrae familias.','montana',10,4),
    trigal: obra('Trigal','Alimenta la ciudad. Rinde más en suelo fértil y junto a un granero. En invierno apenas crece el trigo.','llanura',10,2,['fertil','llano']),
    puerto: obra('Puerto','Desembarca pescado y plata. Un taller o mercado contiguo aumenta las ventas. En invierno cae el tráfico.','costa',19,7,['costa']),
    taller: obra('Taller','Trabaja la piedra y vende cerámica. Un olivar o una cantera al lado mejora el ingreso.','costa',14,4),
    cantera: obra('Cantera','Extrae piedra para nuevas obras. El polvo molesta si hay casas al lado.','montana',15,3,['colina']),
    mercado: obra('Mercado','Cobra tasas por cada casa, taller o puerto contiguo.','costa',16,6),
    fuente: obra('Fuente','Atrae familias a las casas contiguas. Con dos o más casas vecinas da concordia. Cada nivel abastece a 20 habitantes en verano.','montana',12,6),
    templo: obra('Templo','Da concordia, sobre todo en la acrópolis. A su lado los olivares venden aceite para las ofrendas.','llanura',21,9),
    teatro: obra('Teatro','Da concordia. Junto al ágora o a un mercado la entrada cubre gran parte del gasto.','montana',24,10),
    olivar: obra('Olivar','Da grano y plata. El templo o taller vecino compra aceite. Produce más grano en otoño.','llanura',13,3,['fertil','colina','llano']),
    granero: obra('Granero','Guarda 20 de grano por nivel. Cada trigal contiguo rinde 2 más por nivel del mejor granero.','llanura',14,5)
  };
  // Las leyes de un mismo ámbito se sustituyen. Opinión y reacción tienen
  // el mismo signo, para que la previsión de votos sea legible.
  function ley(id,nombre,ambito,descripcion,plata,llanura,costa,montana) {
    return {id,nombre,ambito,descripcion,plata,apoyo:{llanura,costa,montana}};
  }
  const leyes = [
    ley('acequias','Acequias públicas','Abasto','Cada nivel de trigal da 2 de grano más. Mantener el canal cuesta 3 de plata por estación.',9,13,-8,3),
    ley('cabotaje','Rutas de cabotaje','Abasto','Cada nivel de puerto importa 3 de grano, incluso en invierno. El flete cuesta 3 de plata por estación.',10,-10,13,2),
    ley('deudas','Perdón de deudas','Hacienda','Cada solar de casas aloja a 2 más. Llega una persona extra por estación. Baja la tasa de hogares de 1 por cada 5 personas a 1 por cada 8.',6,-11,-6,16),
    ley('tributo','Tasa de residencia','Hacienda','Entran 6 de plata más por estación a costa de 2 de concordia.',0,7,9,-12),
    ley('oficios','Escuela de oficios','Obras','Cada nivel de taller y cantera produce 1 piedra más. Los maestros cobran 2 de plata por estación.',8,-6,10,3),
    ley('liturgias','Obras por suscripción','Obras','Las familias ricas aportan 5 de plata a cada construcción y mejora. La ciudad gana 1 de concordia por estación.',12,-13,-4,12),
    ley('reparto','Pan del común','Culto y reparto','La distribución pública consume 4 de grano y da 4 de concordia cada estación.',5,-6,-5,13),
    ley('dionisias','Fiesta del vino','Culto y reparto','Cada templo y teatro da 1 de concordia adicional. El festival cuesta 2 de plata por estación.',9,8,7,-9)
  ];
  const porLey = Object.fromEntries(leyes.map(l => [l.id,l]));
  const recursos = ['plata','grano','piedra','poblacion','concordia'];
  const nombres = {plata:'plata',grano:'grano',piedra:'piedra',poblacion:'población',concordia:'concordia',capacidad:'alojamiento',reserva:'almacén'};
  const cifras = () => ({plata:0,grano:0,piedra:0,poblacion:0,concordia:0});
  const limites = (x,min,max) => Math.min(max,Math.max(min,x));
  const signo = x => x > 0 ? '+'+x : String(x);
  const fecha = t => estaciones[(t-1)%4]+' del año '+Math.ceil(t/4);
  const tiene = (s,l) => s.leyes.includes(l);
  const niveles = (s,t) => s.mapa.reduce((n,p) => n + (p.tipo === t ? p.nivel : 0),0);
  const vecinoIds = Array.from({length:100},(_,i) =>
    [i-10,i+10,i-1,i+1].filter(j => j>=0 && j<100 && (Math.abs(i-j)===10 || Math.floor(i/10)===Math.floor(j/10))));
  const inicial = {
    13:'trigal',14:'trigal',16:'olivar',18:'cantera',24:'granero',34:'casa',35:'fuente',
    36:'casa',43:'mercado',44:'casa',45:'agora',46:'casa',47:'templo',53:'taller',55:'casa',63:'puerto'
  };
  const mar = ['~.........','~.........','~.........','~~........','~~........',
               '~.........','~~~.......','~~~~~.....','~~~~~~..~~','~~~~~~~~~~'].join('');
  function azar(seed) {
    let k = (seed|0)+0x6D2B79F5|0;
    k = Math.imul(k ^ (k>>>15), k|1);
    k ^= k + Math.imul(k ^ (k>>>7), k|61);
    return ((k ^ (k>>>14))>>>0)/4294967296;
  }
  function mapaInicial(semilla) {
    return Array.from({length:100},(_,id) => {
      const x=id%10, y=Math.floor(id/10), tipo=inicial[id]||null;
      const r=azar(semilla+id*173);
      let terreno='llano', barrio='centro';
      if (mar[id]==='~') { terreno='mar'; barrio=null; }
      else if (vecinoIds[id].some(i => mar[i]==='~')) { terreno='costa'; barrio='puerto'; }
      else if (x>=8 || x>=6 && y<=3 && (x===7 || r<.52)) { terreno='colina'; barrio='altura'; }
      else if (y<=2) { terreno=r<.74 || tipo==='trigal' ? 'fertil' : 'llano'; barrio='campo'; }
      else if (y>=6 || (x<=3 && y>=5)) barrio='puerto';
      return {id,x,y,terreno,barrio,tipo,nivel:tipo ? 1 : 0};
    });
  }
  function nueva(semilla=1) {
    semilla = Number(semilla)>>>0;
    const s = {
      v:1,semilla,turno:1,acciones:3,plata:47,piedra:19,grano:22,poblacion:26,concordia:55,
      mapa:mapaInicial(semilla),apoyo:{llanura:53,costa:51,montana:46},
      leyes:[],promesas:[],pactos:{llanura:0,costa:0,montana:0},cumplidas:0,rotas:0,
      ultimoPacto:0,ultimaLey:0,ultimoTrato:0,historias:{},cronica:[],fin:null,libre:false
    };
    anotar(s,'La asamblea te concede cuatro años de gobierno. El puerto abre sus puertas y esperan familias en el camino.');
    return s;
  }
  function anotar(s,texto) {
    s.cronica.push({turno:s.turno,texto});
    if (s.cronica.length>180) s.cronica.shift();
  }

  // Cada término de la producción local se escribe una sola vez. La ficha de
  // parcela pide el desglose. En el balance global se omiten las cadenas.
  function rendimiento(s,p,explicar) {
    const v={...cifras(),capacidad:0,reserva:0}, efectos=[];
    function sumar(k,n,origen) {
      if (!n) return;
      v[k]+=n;
      if (explicar) efectos.push(signo(n)+' '+nombres[k]+' · '+origen);
    }
    const n=p.nivel, b=p.barrio, est=(s.turno-1)%4;
    const cerca=vecinoIds[p.id].map(i=>s.mapa[i]);
    const hay = (...tipos) => cerca.some(q=>tipos.includes(q.tipo));
    switch (p.tipo) {
      case 'agora':
        sumar('plata',4,'Tesoro público'); break;
      case 'casa':
        sumar('capacidad',6*n,'Viviendas');
        if (hay('fuente')) sumar('capacidad',2,'Agua en la calle');
        if (tiene(s,'deudas')) sumar('capacidad',2,'Perdón de deudas');
        break;
      case 'trigal': {
        sumar('grano',4*n,'Cosecha');
        if (p.terreno==='fertil') sumar('grano',n,'Tierra fértil');
        if (est===2) sumar('grano',2*n,'Otoño');
        if (est===3) sumar('grano',-4*n,'Invierno');
        const mejor=Math.max(0,...cerca.filter(q=>q.tipo==='granero').map(q=>q.nivel));
        sumar('grano',2*mejor,'Granero vecino');
        if (tiene(s,'acequias')) sumar('grano',2*n,'Acequias públicas');
        break;
      }
      case 'puerto':
        sumar('plata',3*n,'Derechos de atraque');
        sumar('grano',n,'Pesca');
        if (hay('mercado','taller')) sumar('plata',2,'Muelle con compradores');
        if (est===3) sumar('plata',-3*n,'Temporal de invierno');
        if (tiene(s,'cabotaje')) sumar('grano',3*n,'Rutas de cabotaje');
        break;
      case 'taller':
        sumar('piedra',n,'Cantería');
        sumar('plata',2*n,'Cerámica');
        if (hay('olivar','cantera')) sumar('plata',2,'Materia prima local');
        break;
      case 'cantera':
        sumar('piedra',3*n,'Extracción');
        if (hay('casa')) sumar('concordia',-n,'Polvo en las casas');
        break;
      case 'mercado':
        sumar('plata',n,'Puestos');
        sumar('plata',cerca.filter(q=>['casa','taller','puerto'].includes(q.tipo)).length*n,'Clientes vecinos');
        break;
      case 'fuente':
        sumar('plata',-1,'Cuidado de la cisterna');
        if (cerca.filter(q=>q.tipo==='casa').length>=2) sumar('concordia',n,'Agua para varias calles');
        if (explicar) efectos.push(hay('casa') ? 'Las casas contiguas atraen familias.' : 'Construye casas junto al agua para atraer familias.');
        break;
      case 'templo':
        sumar('plata',-n,'Culto');
        sumar('concordia',n,'Ofrendas');
        break;
      case 'teatro':
        sumar('plata',-3*n,'Compañía de actores');
        sumar('concordia',2*n,'Representaciones');
        if (hay('agora','mercado')) sumar('plata',2*n,'Venta de entradas');
        break;
      case 'olivar':
        sumar('plata',2*n,'Aceite');
        sumar('grano',n,'Aceitunas');
        if (est===2) sumar('grano',2*n,'Cosecha de otoño');
        if (hay('taller','templo')) sumar('plata',2,'Venta de aceite local');
        break;
      case 'granero':
        sumar('reserva',20*n,'Almacén');
        if (explicar) efectos.push('Beneficia a los trigales contiguos.');
        break;
    }
    if (b==='centro' && ['mercado','taller'].includes(p.tipo)) sumar('plata',1,barrios[b].nombre);
    if (b==='puerto' && ['puerto','taller'].includes(p.tipo)) sumar('plata',1,barrios[b].nombre);
    if (b==='altura' && p.tipo==='cantera') sumar('piedra',1,barrios[b].nombre);
    if (b==='altura' && p.tipo==='templo') sumar('concordia',1,barrios[b].nombre);
    if (b==='campo' && ['trigal','olivar'].includes(p.tipo)) sumar('grano',1,barrios[b].nombre);
    if (tiene(s,'oficios') && ['taller','cantera'].includes(p.tipo)) sumar('piedra',n,'Escuela de oficios');
    if (tiene(s,'dionisias') && ['teatro','templo'].includes(p.tipo)) sumar('concordia',1,'Fiesta del vino');
    return {produccion:v,efectos};
  }
  function parcela(s,id) {
    const p=s.mapa[id];
    if (!p) return null;
    const e=edificios[p.tipo], agua=p.terreno==='mar';
    return {
      nombre:e ? e.nombre : agua?'Mar abierto':'Solar libre',
      descripcion:e ? e.descripcion : agua?'Elige la costa para levantar un puerto.':barrios[p.barrio].descripcion,
      faccion:e ? e.faccion : null, vecinos:vecinoIds[id].slice(), ...rendimiento(s,p,true)
    };
  }

  // Cinco escaños por bando. Los otros quince siguen el peso de sus obras.
  // El reparto por restos mayores conserva exactamente los treinta escaños.
  const mayoria=16, total=30;
  function escaños(s) {
    const peso={llanura:0,costa:0,montana:0};
    for (const p of s.mapa) {
      const g=edificios[p.tipo]?.faccion;
      if (g) peso[g]+=p.nivel;
    }
    const suma=bandos.reduce((n,g)=>n+peso[g],0);
    if (!suma) return {llanura:10,costa:10,montana:10};
    const cuotas=bandos.map(id=>({id,c:peso[id]*15/suma}));
    const resultado={};
    let faltan=total;
    for (const {id,c} of cuotas) { resultado[id]=5+Math.floor(c); faltan-=resultado[id]; }
    cuotas.sort((a,b)=>(b.c%1)-(a.c%1));
    for (let i=0;i<faltan;i++) resultado[cuotas[i].id]++;
    return resultado;
  }
  const encargos = {
    llanura:['trigal','granero','olivar','templo'],
    costa:['mercado','puerto','taller'],
    montana:['casa','fuente','teatro','cantera']
  };
  function peticion(s,id) {
    const pendiente=s.promesas.find(p=>p.id===id);
    const lista=encargos[id];
    let edificio=pendiente?.edificio;
    if (!pendiente) {
      for (let i=0;i<lista.length;i++) {
        const tipo=lista[(s.pactos[id]+i)%lista.length];
        if (s.mapa.some(p=>p.tipo===tipo && p.nivel<3 || !p.tipo && edificios[tipo].terrenos.includes(p.terreno))) {
          edificio=tipo; break;
        }
      }
    }
    if (!edificio) return {texto:'No quedan solares ni mejoras disponibles.',vence:s.turno,activa:false,valor:0,meta:0};
    const valor=niveles(s,edificio), meta=(pendiente ? pendiente.base : valor)+1;
    const vence=pendiente ? pendiente.vence : Math.min(s.turno+1,s.libre ? Infinity : turnos);
    const texto='Construir o mejorar «'+edificios[edificio].nombre+'» antes del cierre de '+fecha(vence).toLowerCase()+'.';
    return {texto,edificio,activa:!!pendiente,valor,meta,vence};
  }
  const voces={
    llanura:['No sacaremos la simiente al mercado mientras se nos dé la espalda.','Llevo tres inviernos guardando trigo en mi casa. Dadnos graneros.','Los surcos están abiertos. A la primera lluvia os mandaremos el mejor trigo.'],
    costa:['Las naves pueden vender en cualquier bahía. Dadme un motivo para quedarme.','Las ánforas esperan en la playa. Acerca los talleres al muelle.','Poned mi sello al pie del acuerdo. El puerto volverá a llenarse de velas.'],
    montana:['Podemos cortar toda la piedra de la colina y seguir durmiendo al raso.','Cuando mis hijos tengan agua junto a casa, podré volver a la cantera.','Hoy no hemos hecho cola en la fuente. Cuenta con nosotros.']
  };
  function grupo(s,id,asientos) {
    const promesa=peticion(s,id), apoyo=s.apoyo[id];
    const voz=promesa.activa ? promesa.valor>=promesa.meta ? 'Has cumplido tu palabra. Conserva la obra hasta el cierre.' :
      'Te hemos dado los votos. Seguimos esperando la obra.' :
      voces[id][apoyo<40?0:apoyo>=65?2:1];
    return {id,...facciones[id],apoyo,escanos:asientos[id],voz,promesa};
  }
  function reaccion(apoyo) {
    return bandos.filter(g=>apoyo[g]).map(g=>facciones[g].nombre+' '+signo(apoyo[g])).join(' · ');
  }
  function votacion(s,l,asientos) {
    const vigente=tiene(s,l.id);
    const sustituye=s.leyes.find(k=>porLey[k].ambito===l.ambito && k!==l.id);
    const porGrupo={};
    let votos=0;
    for (const g of bandos) {
      const bancada=asientos[g];
      const favor=limites(s.apoyo[g]-5+l.apoyo[g]*2,0,100);
      const pacto=s.promesas.some(p=>p.id===g);
      porGrupo[g]=Math.min(bancada,Math.round(bancada*favor/100)+(pacto?4:0));
      votos+=porGrupo[g];
    }
    const efectos=vigente ? ['Ley vigente'] : [reaccion(l.apoyo)];
    if (sustituye) efectos.push('Sustituye «'+porLey[sustituye].nombre+'».');
    return {...l,vigente,votos,porGrupo,efectos,sustituye:sustituye||null};
  }
  function asamblea(s) {
    const asientos=escaños(s);
    return {mayoria,total,grupos:bandos.map(id=>grupo(s,id,asientos)),leyes:leyes.map(l=>votacion(s,l,asientos))};
  }
  function cambiarApoyo(s,ef) {
    for (const g of bandos) s.apoyo[g]=limites(s.apoyo[g]+(ef[g]||0),0,100);
  }

  // Los personajes vuelven según lo decidido en el primer año. Los demás
  // encuentros dependen de la semilla o de lo construido en la ciudad.
  function opcion(id,nombre,descripcion,cambio) {
    const efectos=recursos.filter(k=>cambio[k]).map(k=>signo(cambio[k])+' '+nombres[k]);
    const opinion=reaccion(cambio);
    if (opinion) efectos.push(opinion);
    return {id,nombre,descripcion,efectos,cambio};
  }
  function encuentro(nombre,autor,texto,...opciones) {
    return {nombre,autor,texto,opciones};
  }
  const escenas = {
    pan:encuentro('El precio del pan','Mélita, panadera',
      'Puedo llenar el horno por última vez antes de que llegue la nave. ¿A quién reservo el pan?',
      opcion('familias','A las familias','Abre el granero. Mélita recordará quién pagó la harina.',{grano:-6,concordia:5,montana:7,llanura:-4}),
      opcion('muelle','A los estibadores','El puerto pagará hoy y pedirá otro favor en primavera.',{plata:9,grano:-4,costa:6,montana:-6}),
      opcion('puja','Al mejor postor','Los propietarios compran toda la hornada.',{llanura:5,montana:-6,concordia:-3})),
    horno:encuentro('La llave del horno','Mélita, panadera',
      'Repartiste pan cuando faltaba. Las vecinas han reunido plata para abrir un horno común. ¿Qué hacemos con ella?',
      opcion('socias','Que lo lleven ellas','Las panaderas venden a precio de coste.',{grano:10,montana:6,concordia:3}),
      opcion('socios','Pedir socios en el puerto','El muelle adelanta los ingresos.',{plata:15,costa:7,montana:-4}),
      opcion('devolver','Devolver las aportaciones','El proyecto espera.',{concordia:-2})),
    flete:encuentro('La deuda del muelle','Filón, armador',
      'Mis hombres comieron tu pan. Volvemos con mármol y trigo, pero la nave necesita una vela nueva.',
      opcion('vela','Pagar la vela','Elige la mitad de la carga para la ciudad.',{plata:-11,piedra:9,grano:10,costa:6}),
      opcion('parte','Cobrar en piedra','El barco vuelve en lastre.',{piedra:7,costa:-6}),
      opcion('regalo','Perdonar la deuda','Filón hablará en tu favor.',{costa:8,llanura:-5})),
    cola:encuentro('Una fila frente al horno','Mélita, panadera',
      'El año pasado compraron el pan las grandes casas. Las familias esperan en mi puerta desde el alba.',
      opcion('subsidio','Comprar una hornada','El tesoro paga al precio de hoy.',{plata:-12,concordia:6,montana:9}),
      opcion('tasar','Fijar un precio','Los dueños amenazan con cerrar sus graneros.',{llanura:-8,montana:7,concordia:4}),
      opcion('libre','Dejar correr la subasta','Los precios vuelven a subir.',{llanura:5,montana:-5,concordia:-4})),
    barro:encuentro('Barro en el canal','Mirrina, olivarera',
      'La primera lluvia se ha llevado el muro del canal. Hay que reparar las acequias antes de sembrar.',
      opcion('muro','Rehacer el muro','Los propietarios pagan con parte de su cosecha.',{piedra:-6,grano:10,llanura:8}),
      opcion('jornal','Contratar jornaleros','Las familias del monte ensanchan la acequia.',{plata:-8,concordia:4,montana:6,llanura:3}),
      opcion('turno','Racionar el agua','Cada finca regará un día de cada tres.',{llanura:-7,concordia:-3})),
    naufragio:encuentro('Las tablas de cedro','Dámaris, carpintera',
      'Han flotado hasta la playa tablas de un mercante. Los náufragos piden abrigo. El mercado quiere la madera.',
      opcion('abrigo','Darles abrigo','Se quedan a trabajar en los astilleros.',{grano:-6,piedra:5,costa:6,concordia:3}),
      opcion('subasta','Vender las tablas','El tesoro cobra y los carpinteros protestan.',{plata:11,montana:-6}),
      opcion('dejar','Que las recoja el puerto','Las familias de la ribera se disputan las tablas.',{costa:5,concordia:-4})),
    peso:encuentro('La balanza partida','Eudora, alfarera',
      'El peso del mercado tiene el fondo hueco. Llevo meses entregando dos jarras por el precio de una.',
      opcion('bronce','Fundir pesos públicos','Una balanza para cada puesto.',{plata:-7,costa:8,montana:4}),
      opcion('multa','Multar al responsable','La multa paga un mes de tasas.',{plata:10,costa:-7,concordia:2}),
      opcion('privado','Dejarlo entre vecinos','Otras familias traen sus pesos a la plaza.',{montana:-7,concordia:-3})),
    polvo:encuentro('Polvo blanco','Timón, cantero',
      'A mediodía ya no se ve el camino de la cantera. Queremos turnos cortos y un cuenco de agua fresca.',
      opcion('descanso','Acortar los turnos','Se entrega parte de las reservas de piedra.',{piedra:-6,montana:9,concordia:3}),
      opcion('jornal','Pagar la jornada doble','Llegarán más carros esta tarde.',{plata:-11,piedra:10,montana:3}),
      opcion('seguir','Mantener los turnos','Los canteros dejan de acudir a la plaza.',{montana:-8,concordia:-3})),
    fiesta:encuentro('El coro sin máscaras','Clío, corifea',
      'Una ráfaga se llevó las máscaras. Estrenamos esta noche y el pueblo ya ha pagado sus entradas.',
      opcion('mecenas','Pedir un mecenas','La Llanura exige los primeros asientos.',{llanura:7,montana:-5,concordia:4}),
      opcion('abierto','Dar entrada libre','El tesoro paga la función.',{plata:-9,concordia:8,montana:5}),
      opcion('cerrar','Suspender el estreno','Las gradas quedan vacías.',{concordia:-5})),
    refugio:encuentro('Las tiendas de la cuesta','Nerea, tejedora',
      'Las familias que buscan casa han plantado tiendas en la cuesta. Entre todas sabemos tejer las velas de un verano.',
      opcion('telares','Adelantar lana','Las tejedoras entregan los primeros paños al puerto.',{grano:-8,plata:12,montana:5,costa:3}),
      opcion('sopa','Repartir sopa','Las casas ricas ponen las ollas.',{grano:-5,llanura:-4,montana:8,concordia:4}),
      opcion('retirar','Levantar las tiendas','La plaza vuelve a quedar libre.',{montana:-7,concordia:-4})),
    aceite:encuentro('Ánforas en la noche','Sostrato, escriba',
      'Un mercader ofrece comprar todo el aceite de las ofrendas antes de que abra el templo.',
      opcion('aceite','Venderlo fuera','La ciudad firma el trato a la luz de una lámpara.',{plata:16,costa:6,llanura:-8,concordia:-3}),
      opcion('aceptar','Repartirlo en la plaza','Las casas encienden lámparas toda la noche.',{montana:6,costa:-6,concordia:5}),
      opcion('templo','Dejarlo en el templo','Los dueños de los olivos respiran tranquilos.',{llanura:5,costa:-4})),
    grua:encuentro('La polea rota','Filón, armador',
      'Una soga ha cedido y el trigo sigue a bordo. La tripulación partirá con la siguiente marea.',
      opcion('reparar','Reforzar el muelle','Descargamos a tiempo.',{piedra:-9,grano:14,costa:6}),
      opcion('brazos','Pagar a los vecinos','Los jornaleros forman una cadena.',{plata:-11,montana:5,costa:4,grano:9}),
      opcion('partir','Soltar amarras','La nave parte cargada.',{costa:-8,concordia:-2})),
    catastro:encuentro('El mojón desplazado','Mirrina, olivarera',
      'Alguien movió el mojón en la noche. La vereda hacia la fuente ha quedado dentro de un olivar.',
      opcion('vereda','Recuperar el camino','Los dueños del olivar pierden dos hileras.',{llanura:-7,montana:8,concordia:3}),
      opcion('comprar','Comprar una franja','Acuerdo ante testigos.',{plata:-14,llanura:7,montana:6}),
      opcion('rodeo','Aceptar el desvío','Ahora se tarda el doble en traer agua.',{llanura:4,montana:-7,concordia:-3})),
    mesa:encuentro('La mesa larga','Sostrato, escriba',
      'Las tres bancadas se disputan el sitio de honor. Si sentamos a todos juntos, habrá que alimentar a media ciudad.',
      opcion('comun','Compartir el banquete','La plaza se llena de mesas.',{grano:-15,llanura:5,costa:5,montana:5,concordia:4}),
      opcion('voto','Escuchar a los ausentes','Se paga el viaje de quienes viven lejos.',{plata:-15,llanura:5,montana:8,costa:-4}),
      opcion('sorteo','Sortear los asientos','Los notables se sienten ofendidos.',{llanura:-4,costa:-4,montana:5}))
  };
  function escena(s) {
    const t=s.turno;
    if (s.fin || s.historias[t] || !(t%2)) return null;
    const elegir=(a,b)=>azar(s.semilla+17*t)<.5 ? a : b;
    if (t===1) return 'pan';
    if (t===3) return elegir('barro','naufragio');
    if (t===5) return ({familias:'horno',muelle:'flete',puja:'cola'})[s.historias[1]];
    if (t===7) return niveles(s,'cantera')>=2 ? 'polvo':'peso';
    if (t===9) return niveles(s,'teatro') ? 'fiesta':'refugio';
    if (t===11) return niveles(s,'puerto')>=2 ? 'grua':'aceite';
    if (t===13) return 'catastro';
    if (t===15) return 'mesa';
    return ['barro','naufragio','peso','polvo','fiesta','refugio','aceite','grua','catastro','mesa'][Math.floor(10*azar(t*379+s.semilla))];
  }
  function evento(s) {
    return escenas[escena(s)] || null;
  }

  const tratos = [
    {id:'comprar',nombre:'Comprar trigo',descripcion:'12 de grano por 10 de plata.',cambio:{plata:-10,grano:12}},
    {id:'vender',nombre:'Vender excedentes',descripcion:'Recibe 11 de plata por 14 de grano.',cambio:{grano:-14,plata:11}},
    {id:'piedra',nombre:'Traer mármol',descripcion:'Recibe 8 de piedra por 11 de plata.',cambio:{plata:-11,piedra:8}},
    {id:'canteros',nombre:'Vender piedra',descripcion:'Recibe 10 de plata por 8 de piedra.',cambio:{piedra:-8,plata:10}},
    {id:'fiesta',nombre:'Comida en la plaza',descripcion:'Gana 8 de concordia con 8 de grano y 6 de plata.',cambio:{plata:-6,grano:-8,concordia:8}},
    {id:'exaccion',nombre:'Derrama urgente',descripcion:'Recauda 14 de plata. Pierdes 6 de concordia y 4 de apoyo en cada bando.',cambio:{plata:14,concordia:-6,llanura:-4,costa:-4,montana:-4}}
  ];
  function comercio(s) {
    return tratos.map(({id,nombre,descripcion})=>({id,nombre,descripcion}));
  }
  function objetivos(s) {
    return [
      ['Habitantes',s.poblacion,68],
      ['Concordia',s.concordia,65],
      ['Leyes en vigor',s.leyes.length,3],
      ['Apoyo del bando menos afín',Math.min(...Object.values(s.apoyo)),40]
    ].map(([nombre,valor,meta])=>({nombre,valor,meta,cumplido:valor>=meta}));
  }

  // Proyección de cierre. Calcula también los efectos sobre los bandos para
  // que pasar, el aviso y el balance usen exactamente la misma simulación.
  function cierre(s,completo=false) {
    const detalle=[], avisos=[], balance=cifras(), apoyo={...s.apoyo}, notas=[];
    const agregar=(nombre,ef) => {
      for (const k of recursos) balance[k]+=ef[k]||0;
      if (completo && recursos.some(k=>ef[k])) detalle.push({nombre,...cifras(),...ef});
    };
    const respaldar=(ef)=>cambiarApoyo({apoyo},ef);
    const sectores={};
    let capacidad=0, reserva=12, obras=0, agua=0;
    for (const p of s.mapa) {
      if (!p.tipo) continue;
      const r=rendimiento(s,p,false).produccion;
      capacidad+=r.capacidad;
      reserva+=r.reserva;
      obras+=p.nivel;
      if (p.tipo==='casa' && vecinoIds[p.id].some(i=>s.mapa[i].tipo==='fuente')) agua++;
      const totales=sectores[p.tipo]||(sectores[p.tipo]=cifras());
      for (const k of recursos) totales[k]+=r[k];
    }
    const calend={estacion:estaciones[(s.turno-1)%4],anio:Math.ceil(s.turno/4)};
    const normal={...calend,capacidad,reserva,balance,detalle,avisos,apoyo,notas};
    if (s.fin) return {...normal,bruto:cifras(),pendientes:s.promesas};
    for (const [k,v] of Object.entries(sectores)) agregar(edificios[k].nombre,v);
    const invierno=s.turno%4===0;
    const habitantes=s.poblacion;
    const bocas=Math.ceil(habitantes/3);
    const tributo=Math.floor(habitantes/(tiene(s,'deudas')?8:5));
    agregar('Familias',{grano:-bocas,plata:tributo});
    agregar('Obras y administración',{plata:-2-Math.ceil(obras/2)});
    agregar('Tensión vecinal',{concordia:-1-Math.floor(habitantes/20)});
    if (s.turno%4===2) {
      const sed=Math.max(0,habitantes-niveles(s,'fuente')*20);
      if (sed) {
        agregar('Escasez de agua en verano',{concordia:-Math.ceil(sed/10)});
        if (completo) avisos.push('Falta agua para '+sed+' personas. Cada nivel de fuente abastece a 20 en verano.');
      }
    }
    if (invierno) agregar('Frío de invierno',{concordia:-1,grano:-Math.ceil(habitantes/6)});
    if (tiene(s,'acequias')) agregar('Mantener las acequias',{plata:-3});
    if (tiene(s,'cabotaje')) agregar('Flete del trigo',{plata:-3});
    if (tiene(s,'tributo')) agregar('Tasa de residencia',{plata:6,concordia:-2});
    if (tiene(s,'oficios')) agregar('Maestros de oficio',{plata:-2});
    if (tiene(s,'liturgias')) agregar('Obras por suscripción',{concordia:1});
    if (tiene(s,'reparto')) agregar('Pan del común',{grano:-4,concordia:4});
    if (tiene(s,'dionisias')) agregar('Fiesta del vino',{plata:-2});
    const e=evento(s);
    let concordiaInicial=s.concordia;
    if (e) {
      const o=e.opciones[e.opciones.length-1];
      // La opción por defecto debe equivaler a pulsarla justo antes del
      // cierre, incluso si su efecto inmediato tropieza con el límite.
      concordiaInicial=limites(s.concordia+(o.cambio.concordia||0),0,100);
      agregar(o.nombre,{concordia:concordiaInicial-s.concordia});
      respaldar(o.cambio);
      if (completo) avisos.push('Sin respuesta a «'+e.nombre+'» se aplicará «'+o.nombre+'».');
    }
    const pendientes=[];
    for (const p of s.promesas) {
      const g=facciones[p.id].nombre, edificio=edificios[p.edificio].nombre;
      if (niveles(s,p.edificio)>p.base) {
        agregar('Palabra cumplida · '+g,{concordia:3});
        respaldar({[p.id]:8});
        notas.push('Pacto cumplido con '+g+' por «'+edificio+'». Apoyo +8, concordia +3.');
      } else if (p.vence<=s.turno) {
        agregar('Palabra rota · '+g,{concordia:-8});
        respaldar({[p.id]:-18});
        notas.push('Pacto roto con '+g+' por «'+edificio+'». Apoyo −18, concordia −8.');
        if (completo) avisos.push('Vence hoy el pacto con '+g+'. Construye o mejora «'+edificio+'».');
      } else {
        pendientes.push(p);
        if (completo) avisos.push('Pacto con '+g+' pendiente hasta la próxima estación. Falta «'+edificio+'».');
      }
    }
    const bruto={...balance};
    const falta=Math.max(0,-s.grano-balance.grano);
    const deuda=Math.max(0,-s.plata-balance.plata);
    const sobra=Math.max(0,s.grano+balance.grano-reserva);
    const calle=Math.max(0,habitantes-capacidad);
    if (sobra) {
      agregar('Exceso sin almacenar',{grano:-sobra});
      if (completo) avisos.push('Se perderán '+sobra+' de grano. Vende excedentes o amplía el granero.');
    }
    if (falta) {
      const partidas=Math.min(habitantes,2+Math.ceil(falta/2));
      agregar('Escasez de pan',{grano:falta,concordia:-Math.min(20,7+falta),poblacion:-partidas});
      respaldar({llanura:-4,montana:-7});
      notas.push('Faltaron '+falta+' de grano. '+partidas+' personas abandonaron la ciudad.');
      if (completo) avisos.unshift('Faltan '+falta+' de grano para el reparto. Compra trigo para evitar el hambre.');
    }
    if (deuda) {
      agregar('Impagos del tesoro',{plata:deuda,concordia:-Math.min(18,6+deuda)});
      respaldar({llanura:-4,costa:-7});
      notas.push('El tesoro dejó sin pagar '+deuda+' de plata. La Costa retira su apoyo.');
      if (completo) avisos.unshift('Faltan '+deuda+' de plata para pagar las obras. Recauda o vende excedentes.');
    }
    if (calle) {
      const salida=Math.max(0,habitantes+balance.poblacion-capacidad);
      agregar('Desalojos',{poblacion:-salida,concordia:-6});
      respaldar({montana:-5});
      if (completo) avisos.unshift('Faltan viviendas para '+calle+' personas.');
    } else if (!falta && !deuda) {
      const llegada=2+Math.min(2,agua)+(tiene(s,'deudas')?1:0)-(invierno?1:0)-(concordiaInicial<35?1:0);
      agregar('Llegan familias',{poblacion:Math.min(capacidad-habitantes,llegada)});
      if (completo && capacidad-habitantes<=llegada) avisos.push('Casas llenas al cierre. Amplía viviendas para seguir creciendo.');
    }
    bruto.poblacion=balance.poblacion;
    if (invierno) {
      respaldar({llanura:-3,costa:-3,montana:-3});
      if (completo) avisos.push('Rendición anual de cuentas. Todos los bandos pierden 3 de apoyo.');
    } else if (completo && s.turno%4===3) {
      avisos.unshift('En invierno cada nivel de trigal dará 6 de grano menos y se repartirá 1 extra por cada 6 habitantes.');
    }
    for (const g of bandos) {
      if (apoyo[g]<30) {
        agregar('Protestas · '+facciones[g].nombre,{concordia:-2});
        if (completo) avisos.push('Protestas en '+facciones[g].nombre+' por apoyo inferior a 30.');
      }
    }
    const neta=limites(s.concordia+balance.concordia,0,100);
    agregar('Límite de concordia',{concordia:neta-s.concordia-balance.concordia});
    if (completo && neta<25) avisos.unshift('La asamblea destituye al gobierno si la concordia llega a cero.');
    return {...normal,bruto,pendientes};
  }
  function resumen(s) {
    const {anio,estacion,capacidad,reserva,balance,detalle,avisos,apoyo}=cierre(s,true);
    return {anio,estacion,capacidad,reserva,balance,detalle,avisos,apoyo,objetivos:objetivos(s)};
  }
  function dictamen(s) {
    if (s.libre) return null;
    const metas=objetivos(s);
    const derrumbe=s.concordia===0 || s.poblacion<8;
    if (!derrumbe && s.turno<turnos) return null;
    const pendientes=metas.filter(o=>!o.cumplido);
    const victoria=!derrumbe && !pendientes.length;
    const puntos=Math.max(0,Math.round(s.poblacion*3+s.concordia*2+Math.min(100,s.plata)+
      s.leyes.length*35+s.cumplidas*12-s.rotas*15+bandos.reduce((n,g)=>n+s.apoyo[g],0)));
    const fuerte=bandos.slice().sort((a,b)=>s.apoyo[b]-s.apoyo[a])[0];
    const legados={llanura:'La ciudad de los olivos',costa:'Señora de los muelles',montana:'La ciudad de las fuentes'};
    const titulo=derrumbe?'La plaza vacía':victoria?legados[fuerte]:'El mandato ha terminado';
    const texto=derrumbe ? s.concordia===0 ? 'Sin concordia, la asamblea te destituye.' : 'Quedan menos de ocho habitantes. La ciudad pierde su gobierno.' :
      victoria ? 'Las tres bancadas ratifican tu mandato. En la plaza se recuerda en especial el respaldo de la '+facciones[fuerte].nombre+'.' :
      (pendientes.length===1?'Al terminar el cuarto invierno quedó una meta pendiente.':'Al terminar el cuarto invierno quedaron varias metas pendientes.');
    return {titulo,texto,puntos,victoria};
  }
  function aplicarCierre(s) {
    const r=cierre(s,true);
    const e=evento(s);
    if (e) {
      const o=e.opciones[e.opciones.length-1];
      s.historias[s.turno]=o.id;
      anotar(s,e.nombre+' · Sin intervención se decidió «'+o.nombre+'».');
    }
    for (const p of s.promesas) if (!r.pendientes.includes(p)) {
      if (niveles(s,p.edificio)>p.base) s.cumplidas++;
      else s.rotas++;
    }
    s.promesas=r.pendientes;
    s.apoyo=r.apoyo;
    for (const k of recursos) s[k]+=r.balance[k];
    for (const nota of r.notas) anotar(s,nota);
    anotar(s,fecha(s.turno)+' · '+s.poblacion+' habitantes, '+s.plata+' de plata, '+s.grano+' de grano y '+s.concordia+' de concordia.');
    s.fin=dictamen(s);
    if (s.fin) {
      s.acciones=0;
      anotar(s,s.fin.titulo+'. '+s.fin.texto);
    } else {
      s.turno++;
      s.acciones=3;
    }
  }

  // Una copia superficial por orden. Las parcelas y promesas individuales
  // se reemplazan siempre por valor, nunca se modifican desde una consulta.
  function borrador(s) {
    return {...s,apoyo:{...s.apoyo},mapa:s.mapa.slice(),leyes:s.leyes.slice(),pactos:{...s.pactos},
      promesas:s.promesas.slice(),historias:{...s.historias},cronica:s.cronica.slice()};
  }
  function orden(s,a,guardar) {
    const coste={acciones:0,plata:0,piedra:0,grano:0};
    const cambio={...cifras(),capacidad:0,reserva:0};
    const r={ok:false,motivo:'',texto:'',coste,cambio,efectos:[]};
    function error(motivo) { r.motivo=motivo; return r; }
    if (!a || typeof a.tipo!=='string') return error('Orden desconocida.');
    const {tipo,id}=a;
    if (s.fin && tipo!=='continuar') return error('Ha terminado el mandato. Puedes seguir en modo libre.');
    const d=borrador(s);
    let previsión=false;
    function intercambio(ef) {
      for (const k of ['plata','piedra','grano']) {
        coste[k]=Math.max(0,-(ef[k]||0));
        d[k]+=Math.max(0,ef[k]||0);
      }
      d.concordia=limites(s.concordia+(ef.concordia||0),0,100);
      cambiarApoyo(d,ef);
    }
    switch (tipo) {
      case 'construir': case 'mejorar': case 'demoler': {
        const p=Number.isInteger(id) && s.mapa[id];
        if (!p) return error('Elige una parcela del mapa.');
        const construir=tipo==='construir', demoler=tipo==='demoler';
        const k=construir?a.edificio:p.tipo;
        if (construir && (typeof k!=='string' || !Object.hasOwn(edificios,k))) return error('Elige una obra.');
        if (k==='agora' || p.tipo==='agora') return error('La ciudad tiene una sola ágora y no se puede trasladar.');
        if (p.terreno==='mar') return error('Selecciona tierra firme.');
        if (!construir && !p.tipo) return error('Este solar está vacío.');
        if (construir && p.tipo) return error('Este solar ya está ocupado.');
        if (tipo==='mejorar' && p.nivel>=3) return error('La obra ya está en el nivel máximo.');
        const e=edificios[k];
        coste.acciones=1;
        if (!demoler) {
          const factor=construir?1:p.nivel===1?1.25:1.75;
          const descuento=tiene(s,'liturgias')?5:0;
          coste.plata=Math.ceil(e.coste.plata*factor)-descuento;
          coste.piedra=Math.ceil(e.coste.piedra*factor);
          if (!e.terrenos.includes(p.terreno)) return error(
            k==='puerto'?'El puerto necesita un solar de costa.':
            k==='cantera'?'La cantera necesita una colina.':
            k==='olivar'?'El olivar necesita tierra alejada del mar.':'El trigal necesita suelo fértil o llano.');
          if (descuento) r.efectos.push('Descuento de 5 de plata ya aplicado.');
        } else {
          const rescate=Math.floor(e.coste.piedra*p.nivel/2);
          d.piedra+=rescate;
          r.efectos.push('Recuperas '+rescate+' de piedra.');
        }
        const nivel=demoler?0:p.nivel+1;
        d.mapa[id]={...p,tipo:demoler?null:k,nivel};
        const apoyo={[e.faccion]:demoler?-5*p.nivel:3};
        cambiarApoyo(d,apoyo);
        const antes=escaños(s),despues=escaños(d);
        const desplazamiento=bandos.filter(g=>antes[g]!==despues[g]).map(g=>facciones[g].nombre+' '+signo(despues[g]-antes[g]));
        r.efectos.push('Apoyo · '+reaccion(apoyo));
        if (desplazamiento.length) r.efectos.push('Escaños · '+desplazamiento.join(' · '));
        r.texto=(demoler?'Demolición de ':construir?'Construcción de ':'Mejora de ')+'«'+e.nombre+'» en '+barrios[p.barrio].nombre+(demoler?'':', nivel '+nivel)+'.';
        previsión=true;
        break;
      }
      case 'prometer': {
        if (!bandos.includes(id)) return error('Ese bando no existe.');
        const p=peticion(s,id);
        r.efectos=['Hasta 4 votos más de '+facciones[id].nombre+' hasta el cierre en que se resuelva.',
          'Cumplir da 8 de apoyo y 3 de concordia. Incumplir resta 18 de apoyo y 8 de concordia.'];
        if (p.activa) return error('Este bando ya tiene tu palabra.');
        if (s.ultimoPacto===s.turno) return error('Solo puedes firmar un pacto por estación.');
        if (!p.edificio) return error(p.texto);
        d.promesas.push({id,edificio:p.edificio,base:p.valor,vence:p.vence});
        d.pactos[id]++;
        d.ultimoPacto=s.turno;
        r.texto='Pacto con '+facciones[id].nombre+'. '+p.texto;
        break;
      }
      case 'ley': {
        const l=leyes.find(item=>item.id===id);
        if (!l) return error('No existe esa propuesta.');
        const v=votacion(s,l,escaños(s));
        r.efectos=v.efectos.slice();
        coste.plata=l.plata;
        coste.acciones=1;
        if (v.vigente) return error('La ley está en vigor.');
        if (s.ultimaLey===s.turno) return error('Ya se votó una ley esta estación.');
        if (v.sustituye) d.leyes=d.leyes.filter(k=>k!==v.sustituye);
        d.leyes.push(id);
        cambiarApoyo(d,l.apoyo);
        d.ultimaLey=s.turno;
        r.texto='«'+l.nombre+'» se aprueba con '+v.votos+' de '+total+' votos.';
        if (v.votos<mayoria) {
          r.motivo='Reúnes '+v.votos+' de '+mayoria+' votos necesarios. Busca un pacto.';
          r.texto='«'+l.nombre+'» no reúne mayoría.';
        }
        previsión=true;
        break;
      }
      case 'evento': {
        const e=evento(s);
        if (!e) return error('No hay asuntos pendientes.');
        const o=e.opciones.find(op=>op.id===id);
        if (!o) return error('Elige una respuesta.');
        r.texto=e.nombre+' · '+o.nombre+'.';
        r.efectos=o.efectos.slice();
        d.historias[s.turno]=id;
        intercambio(o.cambio);
        break;
      }
      case 'comercio': {
        const t=tratos.find(t=>t.id===id);
        if (!t) return error('No existe ese trato.');
        if (s.ultimoTrato===s.turno) return error('Se admite un trato por estación.');
        coste.acciones=1;
        intercambio(t.cambio);
        d.ultimoTrato=s.turno;
        r.texto=t.nombre+'. '+t.descripcion;
        r.efectos=[t.descripcion];
        break;
      }
      case 'pasar': {
        const c=cierre(s,true);
        r.efectos=c.avisos;
        Object.assign(cambio,c.balance);
        r.texto=fecha(s.turno)+' llega a su fin.';
        if (guardar) aplicarCierre(d);
        break;
      }
      case 'continuar': {
        if (!s.fin) return error('El mandato sigue en curso.');
        d.fin=null;
        d.libre=true;
        d.turno++;
        d.acciones=3;
        d.poblacion=Math.max(8,d.poblacion);
        d.concordia=Math.max(20,d.concordia);
        r.texto='Comienza el gobierno libre. Ya no hay fecha ni condiciones de derrota.';
        break;
      }
      default:return error('Orden desconocida.');
    }
    if (!r.motivo) {
      const faltas=[];
      for (const k of ['acciones','plata','piedra','grano']) {
        const falta=coste[k]-s[k];
        if (falta>0) faltas.push(k==='acciones'?'una acción':falta+' de '+nombres[k]);
      }
      if (faltas.length) r.motivo='Necesitas '+faltas.join(' y ')+' más.';
    }
    for (const k of Object.keys(coste)) d[k]-=coste[k];
    if (previsión) {
      const base=cierre(s), despues=cierre(d);
      for (const k of recursos) cambio[k]=despues.bruto[k]-base.bruto[k];
      cambio.capacidad=despues.capacidad-base.capacidad;
      cambio.reserva=despues.reserva-base.reserva;
      if (tipo==='demoler' && s.poblacion>despues.capacidad) {
        r.efectos.push('Quedarán '+(s.poblacion-despues.capacidad)+' personas sin casa. Si sigue así al cierre, perderás 6 de concordia y 5 de apoyo de la Montaña.');
      }
      if (tipo!=='demoler' && !r.motivo && s.grano+despues.bruto.grano<0) r.efectos.push('Seguirá faltando grano en el reparto.');
    }
    r.ok=!r.motivo;
    if (guardar && r.ok) {
      if (tipo!=='pasar') anotar(d,r.texto);
      Object.assign(s,d);
    }
    return r;
  }
  const prever=(s,a)=>orden(s,a,false);
  const hacer=(s,a)=>orden(s,a,true);

  // Valida también lo derivado de la semilla. Una partida dañada no debe
  // introducir terrenos, edificios o fases imposibles en la representación.
  function cargar(json) {
    const s=JSON.parse(typeof json==='string'?json:JSON.stringify(json));
    function exigir(valido) { if (!valido) throw new Error('Partida de Polis incompatible o dañada.'); }
    const natural=(n,max=1e9)=>Number.isSafeInteger(n) && n>=0 && n<=max;
    exigir(s && s.v===1 && natural(s.semilla,4294967295) && typeof s.libre==='boolean');
    exigir(natural(s.turno,s.libre?1e8:turnos) && s.turno>=1 && natural(s.acciones,3));
    for (const k of recursos) exigir(natural(s[k],k==='concordia'?100:1e9));
    exigir(Array.isArray(s.mapa) && s.mapa.length===100);
    const original=mapaInicial(s.semilla);
    for (const [i,p] of s.mapa.entries()) {
      exigir(p && ['id','x','y','terreno','barrio'].every(k=>p[k]===original[i][k]));
      exigir(p.tipo===null ? p.nivel===0 : typeof p.tipo==='string' && Object.hasOwn(edificios,p.tipo) &&
        edificios[p.tipo].terrenos.includes(p.terreno) && natural(p.nivel,3) && p.nivel>=1);
      exigir(i===45 ? p.tipo==='agora' && p.nivel===1 : p.tipo!=='agora');
    }
    exigir(s.apoyo && s.pactos && Object.keys(s.apoyo).length===3);
    for (const id of bandos) exigir(natural(s.apoyo[id],100) && natural(s.pactos[id],s.turno));
    for (const k of ['ultimoPacto','ultimaLey','ultimoTrato','cumplidas','rotas']) exigir(natural(s[k],s.turno));
    exigir(Array.isArray(s.leyes) && s.leyes.every(id=>typeof id==='string' && Object.hasOwn(porLey,id)));
    exigir(new Set(s.leyes.map(id=>porLey[id].ambito)).size===s.leyes.length);
    exigir(Array.isArray(s.promesas) && s.promesas.length<=2);
    for (const p of s.promesas) exigir(p && bandos.includes(p.id) && encargos[p.id].includes(p.edificio) &&
      natural(p.base,300) && natural(p.vence,s.turno+1) && p.vence>=s.turno);
    exigir(new Set(s.promesas.map(p=>p.id)).size===s.promesas.length);
    exigir(s.historias && typeof s.historias==='object' && !Array.isArray(s.historias));
    const salidas=new Set(Object.values(escenas).flatMap(e=>e.opciones.map(o=>o.id)));
    for (const [t,id] of Object.entries(s.historias)) exigir(natural(+t,s.turno) && (+t)%2===1 && salidas.has(id));
    if (s.turno>1 || s.historias[1]) exigir(escenas.pan.opciones.some(o=>o.id===s.historias[1]));
    exigir(Array.isArray(s.cronica) && s.cronica.length<=180);
    const frase=x=>typeof x==='string' && x.length<=1024 && !/[<>]/.test(x);
    for (const n of s.cronica) exigir(n && natural(n.turno,s.turno) && frase(n.texto));
    exigir(s.fin===null || (!s.libre && s.fin && typeof s.fin.victoria==='boolean' && natural(s.fin.puntos) &&
      frase(s.fin.titulo) && frase(s.fin.texto)));
    return s;
  }

  root.Polis={nueva,cargar,parcela,resumen,asamblea,evento,comercio,prever,hacer,
    facciones,barrios,edificios,turnos};
})(globalThis);
