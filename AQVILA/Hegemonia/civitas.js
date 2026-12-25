/* Calípolis. Cada proyecto reserva un solar de la ciudad real. Los vecinos,
   costes e informes se derivan de la partida, nunca de la interfaz. */
globalThis.Civitas=(()=>{
  const estado=s=>s.liga.ciudad;
  const inicial=()=>({v:1,obras:[],sesiones:[],leyes:[],ultima:0,ultimo:null,ingreso:0,traslado:0});
  const distancia=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const rango=s=>s.poblacion>=68?'Metrópolis':s.poblacion>=48?'Capital':s.poblacion>=32?'Ciudad':'Villa';
  const ocupa=(s,id)=>estado(s).obras.find(x=>x.solar===id);
  const hecha=(s,k)=>estado(s).obras.some(x=>x.id===k&&x.fase===3);
  const vigente=(s,k)=>estado(s).leyes.some(x=>x.id===k&&x.fin>=s.turno);
  const descuento=s=>Number(hecha(s,'astillero'))*2;
  const agua=s=>Number(hecha(s,'canal'))*40;
  const reserva=s=>Number(hecha(s,'silos'))*24;
  const cobertura=s=>Number(hecha(s,'faro'))+2*Number(hecha(s,'muralla'))+Number(vigente(s,'pilotos'));
  const banda=['llanura','costa','montana'];
  const apoyo=(b,n=5)=>({[banda[b]]:n,[banda[(b+1)%3]]:-Math.ceil(n/2)});
  const obra=(id,nombre,pob,b,plata,piedra,terreno,beneficio,efecto)=>({id,nombre,pob,b,plata,piedra,terreno,beneficio,efecto});
  const obras=[
    obra('canal','Acueducto de los Surcos',26,2,4,3,'interior','Agua para 40 vecinos en verano y para las casas a tres pasos. +1 concordia.',{concordia:1}),
    obra('faro','Faro de la Rada',26,1,5,3,'costa','Cubre un tramo, abarata el porte marítimo en 1 y recauda 2 de plata.',{plata:2}),
    obra('silos','Silos del demos',26,0,4,2,'interior','Capacidad para 24 de grano. Abastece a tres pasos. +2 grano.',{grano:2}),
    obra('astillero','Atarazanas',32,1,5,3,'costa','Ahorra 2 de plata en cada nueva construcción o mejora ordinaria. +1 piedra.',{piedra:1}),
    obra('jardin','Jardines de Mirrina',32,0,3,2,'interior','Ocio a tres pasos. +2 concordia y +1 grano.',{concordia:2,grano:1}),
    obra('consejo','Casa del Consejo',36,1,5,3,'interior','El nuevo censo recauda 5 de plata a cambio de 1 de concordia.',{plata:5,concordia:-1}),
    obra('muralla','Muralla de la Rada',38,2,6,5,'costa','Asegura dos tramos comerciales. Mantenimiento de 1 de plata por cierre.',{plata:-1}),
    obra('asclepio','Santuario de las aguas',40,2,5,3,'interior','Agua y ocio a tres pasos. +3 concordia por 1 de plata.',{concordia:3,plata:-1}),
    obra('teatro','Gran teatro de piedra',48,2,6,4,'interior','Ocio a cuatro pasos. +3 concordia y +1 plata.',{concordia:3,plata:1}),
    obra('estadio','Estadio de la Liga',52,0,6,4,'interior','Ocio a tres pasos. +2 concordia y 1 de plata por aliada activa, hasta 5.',{concordia:2}),
    obra('columna','Columna de los navegantes',60,1,5,4,'costa','+2 de plata, +2 de concordia y 1 punto menos de inflación por cierre.',{plata:2,concordia:2})
  ];
  const porId=id=>obras.find(x=>x.id===id);
  const libre=(s,p)=>p&&p.terreno!=='mar'&&!p.tipo&&!ocupa(s,p.id);
  function solares(s,o){
    return s.mapa.filter(p=>libre(s,p)&&(o.terreno==='costa')===(p.terreno==='costa')).sort((p,q)=>{
      const valor=x=>s.mapa.filter(a=>a.tipo==='casa'&&distancia(x,a)<=3).length*10-distancia(x,s.mapa[45]);
      return valor(q)-valor(p);
    });
  }
  const servicios={agua:['fuente'],pan:['mercado','granero'],ocio:['templo','teatro']};
  function distrito(s){
    const barrios=Object.fromEntries(Object.keys(Polis.barrios).map(b=>[b,{b,vecinos:0,agua:0,pan:0,ocio:0,casas:[],niveles:0}]));
    const casas=[];
    for(const p of s.mapa)if(p.tipo){
      barrios[p.barrio].niveles+=p.nivel;
      if(p.tipo==='casa')casas.push({...p,cap:Polis.parcela(s,p.id).produccion.capacidad});
    }
    const total=casas.reduce((n,a)=>n+a.cap,0),dentro=Math.min(total,s.poblacion);
    let resto=dentro;
    for(const a of casas){
      const exacto=dentro*a.cap/total;
      a.n=Math.floor(exacto);a.frac=exacto-a.n;resto-=a.n;
    }
    casas.sort((a,b)=>b.frac-a.frac||a.id-b.id);
    for(const a of casas){
      if(resto>0){a.n++;resto--}
      const q=barrios[a.barrio];q.vecinos+=a.n;q.casas.push(a);
      for(const [k,tipos] of Object.entries(servicios)){
        a[k]=s.mapa.some(p=>tipos.includes(p.tipo)&&distancia(p,a)<=p.nivel+(k==='agua'?0:1))||
          estado(s).obras.some(o=>o.fase===3&&({agua:['canal','asclepio'],pan:['silos'],ocio:['teatro','jardin','asclepio','estadio']})[k].includes(o.id)&&distancia(s.mapa[o.solar],a)<=(o.id==='teatro'?4:3));
        if(a[k])q[k]+=a.n;
      }
    }
    const cubiertos=casas.reduce((n,a)=>n+(a.agua&&a.pan&&a.ocio?a.n:0),0);
    return {barrios,casas,cubiertos,sinCasa:s.poblacion-dentro};
  }
  function recomendar(s,b,k){
    const tipos=servicios[k],q=distrito(s).barrios[b];
    if(!q||!Array.isArray(tipos))return [];
    const ofertas=[];
    for(const p of s.mapa)for(const tipo of tipos){
      const mejora=p.tipo===tipo&&p.nivel<3;
      if(!mejora&&(!libre(s,p)||!Polis.edificios[tipo].terrenos.includes(p.terreno)))continue;
      const nuevos=q.casas.filter(a=>!a[k]&&distancia(a,p)<=p.nivel+1+(k==='agua'?0:1)).reduce((n,a)=>n+a.n,0);
      if(nuevos)ofertas.push({id:p.id,tipo,mejora,nuevos});
    }
    return ofertas.sort((a,b)=>b.nuevos-a.nuevos||Number(b.mejora)-Number(a.mejora)||a.id-b.id);
  }
  // Una ley se debate una sola vez. Comparte las tres acciones de la ciudad
  // y el límite de una votación legislativa con la asamblea ordinaria.
  const ley=(id,nombre,b,desde,efecto,nota='')=>({id,nombre,b,desde,efecto,nota});
  const leyes=[
    ley('barrios','Juntas de barrio',2,1,{plata:-1},'Cada 8 vecinos con agua, pan y ocio dan 1 de concordia, hasta 4.'),
    ley('pilotos','Escuela de pilotos',1,1,{plata:-1},'Protege un tramo comercial.'),
    ley('espiga','Derecho de espigueo',0,1,{grano:3,plata:-2}),
    ley('fuentes','Aguadores públicos',2,3,{plata:-2},'Agua de verano para 30 habitantes adicionales.'),
    ley('censo','Registro de talleres',1,3,{concordia:-1},'Cada nivel de taller o mercado aporta 1 de plata, hasta 6.'),
    ley('canteras','Canteras comunales',0,4,{piedra:3,concordia:-1}),
    ley('mesas','Mesas comunes',2,5,{grano:-3,concordia:3}),
    ley('moneda','Peso único de la plata',1,5,{plata:-2},'Inflación −3 en cada cierre.'),
    ley('postigos','Turnos de molienda',0,6,{piedra:-1,grano:4}),
    ley('feria','Feria de los aliados',1,7,{grano:-2},'2 de plata por aliada con entregas, hasta 8.'),
    ley('rentas','Alivio de rentas',2,8,{plata:-3,concordia:4}),
    ley('rescate','Rescate de cosechas',0,9,{plata:-4,grano:6}),
    ley('cuentas','Auditoría del puerto',1,10,{plata:3},'Inflación −1 por cierre.')
  ];
  const alivio=s=>Number(hecha(s,'columna'))+Number(vigente(s,'moneda'))*3+Number(vigente(s,'cuentas'));
  function efectoLey(s,l){
    const e={...l.efecto};
    if(l.id==='barrios')e.concordia=Math.min(4,Math.floor(distrito(s).cubiertos/8));
    if(l.id==='censo')e.plata=Math.min(6,s.mapa.reduce((n,p)=>n+(['taller','mercado'].includes(p.tipo)?p.nivel:0),0));
    if(l.id==='feria')e.plata=Math.min(8,Mercado.activas(s)*2);
    return e;
  }
  // Son relatos de la campaña ficticia. La mesa elige una carta según
  // la situación de la ciudad y la conserva aun cuando cambian los precios.
  const opcion=(nombre,b,coste,efecto)=>({nombre,b,coste,efecto});
  const caso=(id,nombre,pregunta,riesgo,a,b)=>({id,nombre,pregunta,riesgo,opciones:[a,b]});
  const casos=[
    caso('cisternas','El último cántaro','Timón deja un cántaro vacío sobre la mesa. Las familias de arriba esperan el agua que usan los tintoreros. ¿Quién abre su patio?',s=>s.turno%4===1&&s.poblacion>20,
      opcion('Pagar a los aguadores',2,{plata:4},{concordia:2}),opcion('Cobrar a los tintoreros',1,{},{plata:3,concordia:-1})),
    caso('temporal','Las redes del fondo','La tormenta dejó tres cascos en la playa. Filón pide madera para reflotarlos. Los pescadores quieren aprovechar las tablas.',s=>s.turno%4===3,
      opcion('Reparar las barcas',1,{piedra:4},{grano:3}),opcion('Subastar los restos',0,{},{plata:2})),
    caso('rescate','Los rehenes del estrecho','Las familias de los marineros apresados traen sus anillos al ágora. La plata reunida solo cubre la mitad del rescate.',s=>s.liga.politica.guerra>5,
      opcion('Completar el rescate',2,{plata:6},{concordia:4}),opcion('Pagar la vuelta a plazos',1,{},{plata:-1,concordia:2})),
    caso('pan','El peso del pan','Una hogaza pesa menos que ayer. Mirrina acusa a los molinos. Ellos señalan el precio del trigo en los muelles.',s=>s.liga.mercado.inflacion>=6,
      opcion('Abrir el granero',2,{grano:5},{concordia:3}),opcion('Comprar harina fuera',1,{plata:4},{grano:4})),
    caso('colonos','Una franja de tierra','Los hijos de los jornaleros han marcado los linderos del olivar común. Sus dueños ofrecen pagar por conservarlo.',s=>s.poblacion>=45,
      opcion('Repartir los lotes',2,{piedra:3},{grano:2,concordia:1}),opcion('Arrendar el olivar',0,{},{plata:3,concordia:-1})),
    caso('piratas','Una luz falsa','Una lámpara guía a las naves hacia un arrecife. Filón pide una patrulla. Los pilotos locales conocen otro paso.',s=>Mercado.parte(s).expuesto>0,
      opcion('Contratar pilotos',1,{plata:3},{grano:4}),opcion('Pagar vigías en especie',2,{grano:4},{plata:3})),
    caso('fiebre','Las puertas del santuario','Los recién llegados duermen entre las columnas. Los sacerdotes piden separar a los enfermos de quienes vienen a por agua.',s=>s.poblacion>=60,
      opcion('Levantar un pabellón',2,{piedra:5},{concordia:3}),opcion('Repartir comida en casa',0,{grano:4},{concordia:2})),
    caso('delegacion','La mesa de la Liga','Las aliadas quieren asiento y manutención para sus enviados. La Costa propone cobrar a los armadores el uso del salón.',s=>s.liga.socios.length>0,
      opcion('Hospedar a los enviados',1,{grano:3},{concordia:2}),opcion('Alquilar la sala',0,{},{plata:3,concordia:-1})),
    caso('canteros','La jornada perdida','Un bloque se ha partido. El capataz quiere descontarlo de la paga. Timón dice que el torno lleva semanas roto.',s=>estado(s).obras.some(x=>x.fase<3),
      opcion('Cambiar el torno',2,{plata:4},{piedra:4}),opcion('Exigir otra entrega',0,{},{piedra:2,concordia:-1})),
    caso('paso','La primera nave neutral','Tras la firma de la paz se ha llenado la rada. ¿Reciben agua gratis las primeras tripulaciones o pagan todos por igual?',s=>Mundo.ids.some(k=>Mundo.pacto(s,k)),
      opcion('Recibirlas con pan',1,{grano:3},{concordia:2,plata:1}),opcion('Cobrar el atraque',0,{},{plata:3})),
    caso('exodo','Los bancos vacíos','Los peones han dejado el ágora hasta que se escuche su petición de pan. La próxima descarga se echa a perder en el muelle.',s=>s.concordia<45,
      opcion('Servir una comida pública',2,{grano:4},{concordia:4}),opcion('Contratar descargadores',1,{plata:2},{grano:3})),
    caso('fiesta','Las antorchas de medianoche','Las casas del Cerámico se quejan de las procesiones. Una compañía de músicos ofrece llevar la fiesta a los surcos.',s=>s.turno>=5,
      opcion('Pagar el traslado',0,{plata:3},{concordia:2}),opcion('Licenciar los puestos',1,{},{plata:2})),
    caso('archivo','Las cuentas de Filón','Faltan dos sellos en las tablillas del puerto. Una revisión pública costaría tiempo. Filón se ofrece a reponer la diferencia.',s=>s.plata<15,
      opcion('Abrir los libros',2,{plata:2},{concordia:2}),opcion('Aceptar la restitución',1,{},{plata:3})),
    caso('aceite','El aceite de las lámparas','Dos compradores pujan por el aceite de la primera prensa. Las viudas llevan sus lámparas apagadas a la puerta del mercado.',s=>s.turno%4===3,
      opcion('Reservar aceite para casa',2,{grano:2},{concordia:2}),opcion('Vender en el muelle',0,{},{plata:2})),
    caso('hornos','Los hornos agrietados','El barro de esta semana se deshace al cocerlo. Podemos usar la piedra de los muelles o pedir ayuda a los maestros.',s=>s.piedra<8,
      opcion('Traer maestros',1,{plata:3},{piedra:3}),opcion('Vender las vasijas sin cocer',0,{},{plata:2})),
    caso('custodia','El sello de los almacenes','Nadie quiere quedar a cargo de las llaves durante la noche. Los vecinos ofrecen hacer turnos si se les paga con trigo.',s=>s.grano>24,
      opcion('Pagar las rondas',2,{grano:4},{plata:3}),opcion('Alquilar otro almacén',1,{plata:3},{grano:3})),
    caso('puerta','La puerta de poniente','Los carros de piedra y los de trigo no caben a la vez. Al amanecer aguardan dos colas ante la puerta.',s=>s.turno>=9,
      opcion('Paso a los canteros',2,{},{piedra:3}),opcion('Paso a la cosecha',0,{},{grano:3}))
  ];
  function asunto(s){
    const c=estado(s),prev=c.sesiones.at(-1);
    if(prev&&prev.vence>=s.turno)return prev;
    const lista=casos.filter(d=>!c.sesiones.some(x=>x.id===d.id));
    const urgentes=lista.filter(d=>d.riesgo(s)),pool=urgentes.length?urgentes:lista;
    if(!pool.length)return null;
    return {id:pool[(s.semilla+s.turno*13)%pool.length].id,vence:s.turno+Number(s.turno%2===1),op:null};
  }
  function cuota(s,o){
    const c=estado(s);
    // El primer tramo se paga al cierre. La contribución se calcula con el
    // último saldo real y las reservas de hoy, nunca con el trigo previsto.
    return {plata:o.plata+Math.min(3,Math.max(0,Math.floor(c.ingreso/8)))+Math.min(2,Math.floor(s.plata/60)),piedra:o.piedra};
  }
  function orden(s,tipo,id='',solar=-1,aplicar=false){
    const c=estado(s),a=asunto(s),r={ok:false,motivo:'',coste:{},apoyo:{}};
    const no=t=>{r.motivo=t;return r};
    if(s.fin||s.liga.expedicion)return no('Termina la expedición o reanuda el gobierno libre.');
    let ejecutar,b,impedimento='';
    if(tipo==='decision'){
      const d=casos.find(x=>x.id===id),o=d?.opciones[solar];
      if(!d||id!==a?.id||a.op!==null||![0,1].includes(solar))return no('Esa cuestión ya no está en la mesa.');
      r.nombre=o.nombre;r.coste={...o.coste};r.efecto=o.efecto;r.apoyo=apoyo(o.b,4);
      ejecutar=()=>{
        if(!c.sesiones.includes(a))c.sesiones.push(a);
        a.op=solar;a.t=s.turno;
      };
    }else if(tipo==='aplazar'){
      if(!a||a.op!==null||a.aplazada||a.vence<=s.turno)return no('Hoy vence el plazo.');
      r.nombre='Debate aplazado hasta la estación '+a.vence;ejecutar=()=>{a.aplazada=true};
    }else if(tipo==='obra'){
      const o=porId(id);
      if(!o||!solares(s,o).some(p=>p.id===solar))return no('Elige otro solar libre en '+(o?.terreno==='costa'?'la costa.':'el interior.'));
      if(c.obras.some(x=>x.id===id||x.fase<3))return no('Solo puede haber una obra en marcha y cada monumento es único.');
      if(s.poblacion<o.pob)return no('Necesitas '+o.pob+' habitantes.');
      r.nombre=o.nombre;b=o.b;r.coste.acciones=1;r.cuota=cuota(s,o);
      if(s.plata<r.cuota.plata||s.piedra<r.cuota.piedra)impedimento='Faltan recursos para el primer tramo.';
      ejecutar=()=>c.obras.push({id,solar,fase:0,pausa:false});
    }else if(tipo==='pausa'||tipo==='reanudar'||tipo==='retirar'){
      const o=c.obras.find(x=>x.id===id&&x.fase<3);
      if(!o||tipo!=='retirar'&&o.pausa===(tipo==='pausa'))return no('La obra ha cambiado.');
      r.nombre=({pausa:'Parar',reanudar:'Reanudar',retirar:'Abandonar'})[tipo]+' · '+porId(id).nombre;
      if(tipo==='retirar'){r.apoyo={[banda[porId(id).b]]:-5};r.coste.acciones=1}
      ejecutar=()=>{if(tipo==='retirar')c.obras.splice(c.obras.indexOf(o),1);else o.pausa=!o.pausa};
    }else if(tipo==='norma'){
      const l=leyes.find(x=>x.id===id);
      if(!l||l.desde>s.turno||c.leyes.some(x=>x.id===id))return no('Propuesta fuera del orden del día.');
      r.nombre=l.nombre;b=l.b;r.coste.acciones=1;r.efecto=efectoLey(s,l);
      if(c.leyes.some(x=>x.fin>=s.turno))impedimento='Hay una ordenanza en vigor.';
      if(s.ultimaLey===s.turno)impedimento='Ya votaste una ley esta estación.';
      ejecutar=()=>{c.leyes.push({id,fin:s.turno+3});s.ultimaLey=s.turno};
    }else if(tipo==='mudar'){
      const p=s.mapa[id],q=s.mapa[solar];
      if(!Number.isInteger(id)||!Number.isInteger(solar)||!p?.tipo||p.tipo==='agora'||!libre(s,q)||!Polis.edificios[p.tipo].terrenos.includes(q.terreno))return no('Destino incompatible.');
      r.nombre='Traslado de '+Polis.edificios[p.tipo].nombre+' al solar '+solar;r.coste={acciones:1,plata:3*p.nivel,piedra:p.nivel};
      ejecutar=()=>{s.mapa[solar]={...q,tipo:p.tipo,nivel:p.nivel};s.mapa[id]={...p,tipo:null,nivel:0};c.traslado=s.turno};
    }else return no('Orden municipal desconocida.');
    if(b!==undefined){
      r.apoyo=apoyo(b);r.grupos=Senado.votacion(s,r.apoyo,banda[b],9);
      r.votos=r.grupos.reduce((n,g)=>n+g.votos,0);
      if(c.ultima===s.turno)impedimento='Ya se votó una propuesta municipal esta estación.';
      if(r.votos<16)impedimento='Faltan '+(16-r.votos)+' votos.';
    }
    const falta=Object.keys(r.coste).filter(k=>r.coste[k]>s[k]);
    if(impedimento||falta.length)return no(impedimento||'Falta '+falta.join(' y ')+'.');
    r.ok=true;
    if(aplicar){
      for(const [k,n] of Object.entries(r.coste))s[k]-=n;
      for(const [k,n] of Object.entries(r.apoyo))s.apoyo[k]=Math.max(0,Math.min(100,s.apoyo[k]+n));
      if(b!==undefined)c.ultima=s.turno;
      ejecutar();Senado.opinion(s,r.apoyo,r.nombre);
      Senado.anotar(s,r.nombre+(r.votos?' · '+r.votos+' votos':'')+'.');
    }
    return r;
  }
  function fijar(s){
    if(s.fin)return;
    const c=estado(s),a=asunto(s);
    if(a&&!c.sesiones.includes(a))c.sesiones.push(a);
  }
  function balance(s,agregar,avisos,completo,respaldar,notas,economia){
    const c=estado(s),a=asunto(s);
    for(const x of c.sesiones){
      const d=casos.find(k=>k.id===x.id);
      if(x.op!==null&&x.t+1>=s.turno){
        const o=d.opciones[x.op];agregar(o.nombre,o.efecto);
        if(completo&&s.turno===x.t+1)notas.push(d.nombre+' · Termina el segundo reparto de «'+o.nombre+'».');
      }
    }
    if(completo&&a?.op===null&&a.vence===s.turno)avisos.push('Última audiencia · '+casos.find(x=>x.id===a.id).nombre+'. Sin acuerdo se archiva.');
    for(const l of leyes)if(vigente(s,l.id))agregar(l.nombre,efectoLey(s,l));
    let avance=null;
    for(const x of c.obras){
      const o=porId(x.id);
      if(x.fase===3){
        const e={...o.efecto};
        if(o.id==='estadio')e.plata=Math.min(5,Mercado.activas(s));
        agregar(o.nombre,e);continue;
      }
      const pago=cuota(s,o);
      const reservado=economia.envio?.n?economia.envio.coste:0;
      if(x.pausa||s.plata-reservado<pago.plata||s.piedra<pago.piedra){
        if(completo)avisos.push(o.nombre+' · '+(x.pausa?'Parada por orden de la ciudad.':'Falta plata o piedra. Se conserva el avance sin cobro.'));continue;
      }
      agregar(o.nombre+' · Tramo '+(x.fase+1)+'/3',{plata:-pago.plata,piedra:-pago.piedra});
      avance=x.id;
      if(x.fase===2){
        respaldar({[banda[o.b]]:4});
        notas.push('Se inaugura '+o.nombre+'. Los beneficios comienzan la próxima estación.');
      }
    }
    return {avance,inicio:s.plata};
  }
  function cierre(s,r,datos){
    const c=estado(s);
    if(datos.avance){
      const obra=c.obras.find(x=>x.id===datos.avance);
      obra.fase++;
      if(obra.fase===3)Senado.opinion(s,{[banda[porId(obra.id).b]]:4},'Inauguración de '+porId(obra.id).nombre);
    }
    const a=asunto(s);
    if(a?.op===null&&a.vence===s.turno)Senado.anotar(s,'Se archiva sin acuerdo «'+casos.find(x=>x.id===a.id).nombre+'».');
    c.ingreso=s.plata-datos.inicio;
    c.ultimo={t:s.turno,saldo:{...r.balance},faltas:r.escasez};
  }
  function validar(s,ok,nat){
    if(s.liga.ciudad===undefined)s.liga.ciudad=inicial();
    const c=estado(s),unicos=(a,k)=>Array.isArray(a)&&a.every(x=>x&&typeof x==='object')&&new Set(a.map(x=>x[k])).size===a.length;
    ok(c&&c.v===1&&nat(c.ultima,s.turno)&&nat(c.traslado,s.turno)&&Number.isSafeInteger(c.ingreso)&&Math.abs(c.ingreso)<=1e9);
    ok(unicos(c.obras,'id')&&unicos(c.obras,'solar')&&c.obras.length<=obras.length&&c.obras.filter(x=>x.fase<3).length<=1);
    for(const x of c.obras){
      const p=s.mapa[x.solar],o=porId(x.id);
      ok(o&&nat(x.solar,99)&&!p.tipo&&p.terreno!=='mar'&&((o.terreno==='costa')===(p.terreno==='costa'))&&nat(x.fase,3)&&typeof x.pausa==='boolean'&&!(x.pausa&&x.fase===3));
    }
    ok(unicos(c.leyes,'id')&&c.leyes.length<=leyes.length&&unicos(c.sesiones,'id')&&c.sesiones.length<=casos.length);
    for(const [i,x] of c.leyes.entries())ok(leyes.some(l=>l.id===x.id&&x.fin-3>=l.desde)&&nat(x.fin,s.turno+3)&&(!i||x.fin>=c.leyes[i-1].fin+4));
    for(const [i,x] of c.sesiones.entries())ok(casos.some(d=>d.id===x.id)&&nat(x.vence,s.turno+1)&&x.vence>0&&x.vence%2===0&&(!i||x.vence>c.sesiones[i-1].vence)&&
      (x.aplazada===undefined||typeof x.aplazada==='boolean')&&(x.op===null&&x.t===undefined||[0,1].includes(x.op)&&nat(x.t,s.turno)&&x.t>=x.vence-1&&x.t<=x.vence));
    const u=c.ultimo;
    ok(u===null||u&&u.t===s.turno-1+Number(!!s.fin)&&typeof u.faltas==='boolean'&&u.saldo&&['plata','piedra','grano','poblacion','concordia'].every(k=>Number.isSafeInteger(u.saldo[k])&&Math.abs(u.saldo[k])<=1e9)&&u.saldo.plata===c.ingreso);
    fijar(s);
  }
  return {inicial,fijar,rango,ocupa,hecha,vigente,agua,reserva,descuento,cobertura,alivio,obras,porId,solares,distrito,recomendar,leyes,efectoLey,casos,asunto,cuota,orden,balance,cierre,validar};
})();
