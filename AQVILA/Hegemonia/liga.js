/* Reglas propias de Hegemonía. Los datos se guardan dentro de la partida de Polis.
   Un puerto controlado da acceso al siguiente. Los trayectos intermedios guían las naves. */
globalThis.Liga=(()=>{
  const ciudades={};
  function puerto(id,nombre,x,y,origen,via,bando,bien,cantidad,modo,rival,asunto){
    const nivel=origen?ciudades[origen].nivel+1:0;
    ciudades[id]={id,nombre,x,y,origen,via,bando,bien,cantidad,modo,rival,asunto,nivel};
  }
  puerto('cali','Calípolis',20.85,39.17,null,[]);
  puerto('tarento','Tarento',17.2,40.55,'cali',[[19.45,38.85],[18.2,39.31],[17,39.92]],'montana','piedra',2,'ruptura','hastatus','Los canteros han quedado aislados. Abre el camino entre la cantera y los muelles.');
  puerto('siracusa','Siracusa',15.29,37.07,'cali',[[19,38],[17,37.23]],'llanura','grano',4,'noche','galo','Doce carros esperan para embarcar. La flota necesita al menos ocho para mantener la ruta del trigo.');
  puerto('atenas','Atenas',23.73,37.98,'cali',[[20.35,38],[21.5,36.45],[22.95,35.9],[24.05,36.9]],'costa','plata',3,'estandarte','hoplita','Dos ligas quieren cobrar el peaje del Pireo. Mantén el estandarte junto a las puertas del puerto.');
  puerto('roma','Roma',12.5,41.9,'tarento',[[16.7,39.4],[16.4,38.5],[15.65,38.1],[15.55,38.45],[14,40.1],[12.15,41.47]],'montana','plata',4,'duelo','triario','Los veteranos han propuesto un desafío. Un campeón por ciudad decidirá quién custodia la vía de la sal.');
  puerto('cartago','Cartago',10.3,36.85,'siracusa',[[15.35,36.3],[13.2,35.85],[11.3,36.7]],'costa','plata',4,'ruptura','triario','Un contingente mercenario bloquea los almacenes de púrpura. Haz que vuelva a circular la plata.');
  puerto('rodas','Rodas',28.22,36.43,'atenas',[[24.66,37.42],[26.5,36.6]],'costa','piedra',3,'duelo','hoplita','Los dos almirantes han acordado zanjar el litigio del mármol en combate singular.');
  puerto('alejandria','Alejandría',29.89,31.23,'rodas',[[27.77,34.2],[28.4,32.6]],'llanura','grano',6,'noche','hastatus','Los convoyes del delta sufren ataques al anochecer. Lleva ocho carros al embarcadero.');
  puerto('masalia','Masalia',5.37,43.3,'roma',[[11.1,42.15],[9.95,43.3],[8.65,43.35],[6.68,42.85]],'montana','concordia',2,'estandarte','galo','Las familias del puerto piden protección para el barrio de los artesanos. Mantén la plaza.');
  puerto('emporion','Emporion',3.1,42.15,'masalia',[[4.35,42.56]],'llanura','grano',5,'ruptura','galo','Los campesinos han cerrado el paso a los recaudadores. Abre una salida hacia el mar.');
  puerto('gadir','Gadir',-6.29,36.53,'cartago',[[10.9,37.45],[7.35,37.96],[3.25,38.13],[-.65,36.99],[-4.5,35.76],[-5.65,35.9]],'costa','plata',5,'duelo','galo','Los pilotos del estrecho exigen un garante para los viajes al océano. Gana su confianza en la arena.');
  puerto('mileto','Mileto',27.28,37.53,'rodas',[[27.5,36.55],[26.75,37.1]],'montana','concordia',2,'estandarte','hoplita','Los emisarios esperan una señal desde el santuario. Defiende el estandarte en la colina.');
  puerto('cirene','Cirene',21.86,32.82,'siracusa',[[16.4,35.6],[18.55,34.2],[20.7,33.15]],'llanura','grano',4,'noche','galo','Las caravanas se ocultan entre las rocas. Protege ocho carros para que los campesinos vuelvan a comerciar.');
  puerto('neap','Neápolis',14.25,40.84,'tarento',[[16.7,39.4],[15.65,38.2],[15.1,39.4],[14.5,40.5]],'montana','piedra',3,'ruptura','hastatus','Los cargadores se han atrincherado en la vía de los talleres. Despeja el acceso al puerto.');
  puerto('mesina','Mesina',15.55,38.19,'siracusa',[[15.58,37.5]],'costa','plata',3,'estandarte','hoplita','La aduana del estrecho ha cerrado el paso. Mantén el estandarte junto al faro.');
  puerto('panormo','Panormo',13.36,38.12,'mesina',[[15.1,38.43],[13.62,38.36]],'llanura','grano',5,'noche','galo','Los carros de los trigales de Sicilia esperan una escolta hasta los silos.');
  puerto('corinto','Corinto',22.93,37.94,'atenas',[[23.55,37.7],[23.15,37.8]],'montana','piedra',3,'duelo','hoplita','Los capitanes del istmo aceptan resolver la disputa en combate singular.');
  puerto('esparta','Esparta',22.43,37.08,'corinto',[[23.25,37.58],[22.96,36.37],[22.64,36.64]],'montana','concordia',3,'ruptura','hoplita','Los magistrados exigen una prueba de armas antes de abrir sus caminos.');
  puerto('cnosos','Cnosos',25.16,35.3,'atenas',[[24.35,37],[24.8,35.8]],'llanura','grano',4,'estandarte','hoplita','El paso de Creta da acceso a los depósitos de trigo. Asegura el promontorio.');
  puerto('ebuso','Ebuso',1.43,38.91,'emporion',[[2.5,40],[1.7,39.2]],'costa','plata',5,'duelo','galo','Un campeón de los mercaderes protege las salinas de la isla.');
  puerto('caralis','Caralis',9.11,39.22,'cartago',[[10.1,38],[9.3,38.91]],'llanura','grano',5,'noche','hastatus','Un convoy recoge la cosecha de Cerdeña. Asegura su regreso antes del alba.');
  const puertos=Object.values(ciudades).slice(1);
  const modos={
    noche:['Escolta','Protege al menos 8 de los 12 carros del convoy.'],
    ruptura:['Asalto','Gana 7 metros en 48 segundos o rompe la línea rival.'],
    estandarte:['Dominio','Mantén el estandarte al otro lado de la línea durante 15 segundos en total o fuerza la huida rival.'],
    duelo:['Duelo','Vence al campeón o termina con más vida a los 40 segundos.']
  };
  const tropa={
    hoplita:['Hoplitas','Falange · Cubren las flechas y empujan en bloque.'],
    galo:['Guerreros galos','Furia · Carga rápida a costa de la defensa.'],
    hastatus:['Legionarios','Muro · Absorben el choque y las flechas.'],
    triario:['Triarios','Anclar · Plantan sus lanzas para detener al rival.']
  };
  function inicial(semilla=1,turno=1,fin=null){
    const liga={v:3,ejercito:Ejercito.inicial(),socios:[],amenaza:null,ultima:0,triunfos:0,reveses:0,tratados:0,expedicion:null,parte:null};
    liga.gobierno=Aliadas.inicial(semilla);liga.politica=Senado.inicial();liga.mercado=Mercado.inicial();liga.ciudad=Civitas.inicial();
    Mundo.inicial({liga,semilla,turno,fin});
    return liga;
  }
  const aliada=(s,id)=>id==='cali'||s.liga.socios.includes(id);
  const nivel=(s,k)=>s.mapa.reduce((n,p)=>n+(p.tipo===k?p.nivel:0),0);
  const viable=(s,c)=>aliada(s,c.id)||!!Mundo.enlaceLiga(s,c.id);
  const limitar=n=>Math.min(100,Math.max(0,n));
  function anotar(s,texto){
    s.cronica.push({turno:s.turno,texto});if(s.cronica.length>180)s.cronica.shift();
  }
  function estado(s,c){
    if(c.id==='cali')return 'capital';
    if(c.id===s.liga.amenaza?.id)return 'peligro';
    if(aliada(s,c.id))return 'aliada';
    return viable(s,c)?'abierta':'lejana';
  }
  const reparto=Aliadas.reparto;
  const cierre=s=>Mundo.cierre(s);
  function fuerzas(s){
    return Object.keys(tropa).map(k=>{
      const falta=k==='hastatus'&&!aliada(s,'tarento')?'Requiere Tarento':
        k==='triario'&&!aliada(s,'roma')?'Requiere Roma':
        k==='galo'&&!aliada(s,'siracusa')?'Requiere Siracusa':'';
      return {id:k,nombre:tropa[k][0],ventaja:tropa[k][1],falta};
    });
  }
  function plan(s,id,via='pacto',unidad='hoplita',relevo=false,i=0,orden='vanguardia',campo=''){
    const c=ciudades[id],l=s.liga;
    if(!c||!c.origen||!['pacto','armas'].includes(via))return {ok:false,motivo:'Destino no válido.'};
    const intercepta=!!campo&&campo!=='plaza';
    if(campo&&(via!=='armas'||intercepta&&!Campal.amenazas(s,id).includes(campo)))return {ok:false,motivo:'El ejército ya no amenaza esta ruta.'};
    const guerra=via==='armas',defensa=intercepta||estado(s,c)==='peligro',j=c.nivel;
    const modo=campo?'campal':defensa?'estandarte':c.modo,personal=modo==='duelo';
    if(!Number.isInteger(i)||!l.ejercito.cuerpos[i]||!['vanguardia','proteger'].includes(orden))return {ok:false,motivo:'Destacamento no válido.'};
    const d=guerra?Ejercito.formar(s,i,modo,orden):null;
    const refuerzo=!!(guerra&&(relevo||d.relevo)&&!personal);
    const extra=refuerzo&&!d.relevo?3:0;
    const coste={acciones:1,plata:guerra?4+j+extra-d.ahorro:defensa?9:13+j*3,grano:guerra?(personal?2:4+j)+extra:defensa?3:2*j};
    if(campo){coste.grano+=3;coste.plata+=2}
    if(s.leyes.includes('cabotaje'))coste.plata=Math.max(0,coste.plata-2);
    if(!guerra)coste.plata=Math.max(1,coste.plata+Mundo.precio(s,id));
    const asamblea=Polis.asamblea(s);
    const bancadas=asamblea.grupos.map(g=>{
      const favor=(g.id===c.bando?18:0)+(defensa?16:0)+(guerra?(g.id==='montana'?5:-5):3)-2*j;
      const mando=guerra&&g.id===Ejercito.mandos[d.g].bando?d.votos:0;
      const memoria=Senado.influencia(s,g.id)-(guerra&&!defensa?Math.floor(l.politica.guerra/25):0);
      const votos=Math.max(0,Math.min(g.escanos,Math.round(g.escanos*limitar(g.apoyo+favor)/100)+(g.promesa.activa?4:0)+mando+memoria));
      return {id:g.id,nombre:g.nombre,votos,total:g.escanos};
    });
    const votos=bancadas.reduce((a,b)=>a+b.votos,0);
    const dotacion=fuerzas(s).find(f=>f.id===unidad);
    const motivo=s.fin?'El mandato ha terminado. Continúa en juego libre.':
      l.expedicion?'Termina la expedición en curso.':
      estado(s,c)==='aliada'&&!intercepta?'La alianza ya está vigente.':
      !viable(s,c)?'Primero asegura una conexión con '+c.nombre+'.':
      !nivel(s,'puerto')?'Construye un puerto en Calípolis.':
      l.ultima===s.turno?'Ya enviaste una misión esta estación.':
      !s.acciones?'Necesitas una acción.':
      guerra&&l.mundo.guardia?.i===i?'Esta compañía está de guarnición. Retírala desde Exterior o elige otra.':
      guerra&&Mundo.pacto(s,Mundo.opositor(s,id))&&!defensa?'El acuerdo de libre tránsito prohíbe atacar. Puedes negociar.':
      guerra&&(!dotacion||dotacion.falta)?dotacion?.falta||'Tropa desconocida.':
      guerra&&!d.ids.length?(personal?'Necesitas un campeón disponible.':'Necesitas al menos ocho soldados aptos en esta compañía.'):
      extra&&s.poblacion<30?'El relevo necesita 30 habitantes.':
      votos<16?'Faltan '+(16-votos)+' votos. Negocia un pacto en la asamblea.':
      s.plata<coste.plata||s.grano<coste.grano?'Falta '+[s.plata<coste.plata?'plata':'',s.grano<coste.grano?'grano':''].filter(Boolean).join(' y ')+'.':'';
    return {ok:!motivo,motivo,coste,votos,bancadas,defensa,modo,refuerzo,destacamento:d};
  }
  function unir(s,c,defensa,via){
    if(defensa)s.liga.amenaza=null;
    else{s.liga.socios.push(c.id);Aliadas.incorporar(s,c.id,via)}
    s.apoyo[c.bando]=limitar(s.apoyo[c.bando]+(defensa?5:3));
  }
  function enviar(s,id,via,unidad='hoplita',relevo=false,i=0,orden='vanguardia',campo=''){
    const a=plan(s,id,via,unidad,relevo,i,orden,campo);
    if(!a.ok)return a;
    const l=s.liga,c=ciudades[id];
    for(const [k,v] of Object.entries(a.coste))s[k]-=v;
    l.ultima=s.turno;
    if(via==='pacto'){
      Mundo.respuesta(s,id,via,true,a.defensa);
      l.tratados++;unir(s,c,a.defensa,'pacto');Senado.tratado(s,c,a.defensa);
      a.texto=a.defensa?'Se levanta el bloqueo de '+c.nombre+'.':'Tratado con '+c.nombre+'. La ruta queda abierta.';
    }else{
      l.ejercito.cuerpos[i].tropa=unidad;
      l.expedicion={id,defensa:a.defensa,modo:a.modo,propios:unidad,rival:Mundo.rival(s,c),destacamento:a.destacamento,
        semilla:(s.semilla+371*s.turno+133*puertos.indexOf(c))>>>0,
        guardia:a.refuerzo?'veteranos':'solos',noche:true,turno:0,ordenes:[]};
      if(campo){
        l.expedicion.grande=campo;
        if(campo!=='plaza')l.expedicion.rival=Mundo.potencias[campo].tropa;
      }
      a.texto=Ejercito.nombres[i]+' marcha hacia '+c.nombre+' con '+a.destacamento.ids.length+' efectivos.';
    }
    anotar(s,a.texto+' La asamblea dio '+a.votos+' votos a favor.');return a;
  }
  function resolver(s,r){
    const l=s.liga,e=l.expedicion;
    if(!e)return null;
    const c=ciudades[e.id],intercepta=e.grande&&e.grande!=='plaza';
    if(e.grande){
      r=Campal.resultado(s,e,r.motivo==='retirada');
      if(!r)return null;
    }
    const victoria=r.motivo!=='retirada'&&(e.modo==='noche'?r.carros>=8:!!r.victoria);
    const {muertos,heridos,bajas}=Ejercito.volver(s,e,r,victoria);
    const fatiga=Math.min(3,Math.floor(heridos/10));
    const cambio={concordia:limitar(s.concordia+(victoria?5:-5)-fatiga)-s.concordia,poblacion:bajas?-bajas:0,plata:victoria?6:0};
    for(const [k,n] of Object.entries(cambio))s[k]+=n;
    Mundo.respuesta(s,c.id,'armas',victoria,e.defensa,e.grande?r.campal:null);
    if(victoria){l.triunfos++;if(!intercepta)unir(s,c,e.defensa,'armas');else s.apoyo[c.bando]=limitar(s.apoyo[c.bando]+5)}
    else{l.reveses++;s.apoyo[c.bando]=limitar(s.apoyo[c.bando]-4)}
    const texto=(victoria?intercepta?'Ataque rechazado en ':e.defensa?'El bloqueo se levanta en ':'Se abre la ruta de ':r.motivo==='retirada'?'Retirada de ':'Derrota en ')+c.nombre+'.';
    l.parte={id:c.id,turno:s.turno,victoria,cambio,muertos,heridos,carros:e.modo==='noche'?r.carros:null,texto};
    anotar(s,texto+' '+muertos+(muertos===1?' caído y ':' caídos y ')+heridos+(heridos===1?' herido. ':' heridos. ')+(victoria?'El puerto vuelve a comerciar.':'El tesoro no recupera los gastos de la expedición.'));
    if(e.grande){
      l.parte.campal=r.campal;
      anotar(s,r.campal.terreno+' · '+r.campal.razon+'. '+ciudades[r.campal.k].nombre+' pierde '+r.campal.bajas+' efectivos de campaña y '+r.campal.plaza+' de defensa local.');
    }
    Senado.campana(s,e,l.parte);
    l.expedicion=null;
    return l.parte;
  }
  function validar(s){
    if(s.liga===undefined){s.liga=inicial(s.semilla,s.turno,s.fin);Civitas.fijar(s);return}
    const l=s.liga;
    const comprobar=v=>{if(!v)throw Error('La campaña guardada es incompatible.')};
    const natural=(n,lim)=>Number.isInteger(n)&&n>=0&&n<=lim;
    const destino=id=>puertos.some(c=>c.id===id);
    comprobar(l&&[1,2,3].includes(l.v)&&Array.isArray(l.socios)&&new Set(l.socios).size===l.socios.length);
    comprobar(l.socios.every(destino)&&Mundo.conectadas(s,true).size===l.socios.length+1);
    for(const k of ['ultima','triunfos','reveses','tratados'])comprobar(natural(l[k],s.turno));
    comprobar(!l.amenaza||(destino(l.amenaza.id)&&aliada(s,l.amenaza.id)&&natural(l.amenaza.vence,s.turno+(s.fin?2:1))&&l.amenaza.vence>=s.turno&&Mundo.conectadas(s,true,l.amenaza.id).size===l.socios.length));
    const antigua=l.v<3;
    const e=l.expedicion;
    if(e){
      comprobar(!s.fin&&l.ultima===s.turno&&destino(e.id)&&e.noche===true&&natural(e.semilla,4294967295));
      const inter=!!e.grande&&e.grande!=='plaza';
      comprobar(e.defensa===(inter||l.amenaza?.id===e.id)&&(!aliada(s,e.id)||e.defensa));
      comprobar(e.modo===(e.grande?'campal':e.defensa?'estandarte':ciudades[e.id].modo)&&Object.hasOwn(tropa,e.rival));
      comprobar(typeof e.propios==='string'&&Object.hasOwn(tropa,e.propios)&&['solos','veteranos'].includes(e.guardia));
      comprobar(natural(e.turno,1500)&&Array.isArray(e.ordenes)&&e.ordenes.length<=6000);
      if(!e.grande)comprobar(e.ordenes.every((o,i)=>Array.isArray(o)&&natural(o[0],e.turno)&&(!i||e.ordenes[i-1][0]<=o[0])&&['resistir','empujar','escudos','reserva','izq','der','centro','golpear','parar'].includes(o[1])));
    }
    Ejercito.validar(s,comprobar,natural,destino,l.v===1);
    Mundo.validar(s,comprobar,natural,antigua);
    Aliadas.validar(s,comprobar,natural);Senado.validar(s,comprobar,natural);Mercado.validar(s,comprobar,natural);Civitas.validar(s,comprobar,natural);
    if(e?.grande)Campal.validar(s,e,comprobar,natural);
    else if(e)comprobar(viable(s,ciudades[e.id])&&(e.rival===ciudades[e.id].rival||e.rival===Mundo.rival(s,ciudades[e.id])));
    if(l.parte){
      const p=l.parte;
      comprobar(destino(p.id)&&natural(p.turno,s.turno)&&typeof p.texto==='string'&&p.texto.length<180);
      comprobar(typeof p.victoria==='boolean'&&natural(p.muertos,500)&&natural(p.heridos,500)&&(p.carros===null||natural(p.carros,12)));
      for(const k of ['plata','poblacion','concordia'])comprobar(Number.isInteger(p.cambio[k])&&Math.abs(p.cambio[k])<=100);
      if(p.campal)Campal.validarParte(p.campal,comprobar,natural);
    }
  }
  return {ciudades,puertos,modos,tropa,estado,inicial,validar,plan,fuerzas,enviar,resolver,cierre,reparto};
})();
