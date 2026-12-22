/* Registro de servicio de Calípolis. Solo contiene datos de campaña.
   Las figuras del campo reciben su plaza por fila y columna al embarcar. */
globalThis.Ejercito=(()=>{
  'use strict';
  const nombres=['Guardia del Ágora','Lanzas de la Rada','Escudos del Olivo'];
  const mandos=[
    {nombre:'Dámon',bando:'montana',don:'Instructor',texto:'El adiestramiento da 2 de experiencia. Los talleres ahorran 1 de piedra en cada leva.'},
    {nombre:'Nerea',bando:'costa',don:'Navegante',texto:'El viaje cuesta 2 de plata menos. La compañía vuelve con menos fatiga.'},
    {nombre:'Lisia',bando:'llanura',don:'Sanadora',texto:'Las heridas leves se curan al regresar. Las graves tardan una estación menos.'}
  ];
  const labores={
    montana:{nombre:'Canteros',tipo:'cantera',bien:'piedra',rend:3},
    costa:{nombre:'Marineros',tipo:'puerto',bien:'plata',rend:3},
    llanura:{nombre:'Labradores',tipo:'trigal',bien:'grano',rend:4}
  };
  const bandas=Object.keys(labores);
  const pila='Alceo Antía Cleón Doro Evandro Filéo Glauco Helena Ión Janto Calias Leandro Melita Nicias Orestes Pirro Quirón Rodia Solón Teano Ulises Xantho Zenón Timón Fedra Ícaro Míron Píndaro Tais Héctor Lico Áyax'.split(' ');
  const casas='de Alopece del Pireo de Palene de Eleusis de Maratón de Tórico de File de Sunio de Acarnas de Colono de Anáfi de Mélite de Ramnunte de Braurón de Cefisia de Mirra'.split(/ (?=de[l]? )/);
  const nombre=id=>pila[(id-1)*13%32]+' '+casas[(Math.floor((id-1)/32)+id*7)%casas.length];
  const grado=h=>h.xp>=5?'Élite':h.xp>=2?'Veterano':h.xp?'Instruido':'Recluta';
  const mil=s=>s.liga.ejercito;
  const niveles=(s,k)=>s.mapa.reduce((n,p)=>p.tipo===k?n+p.nivel:n,0);
  const cap=n=>Math.min(100,Math.max(0,n));
  const anotar=(s,texto)=>{s.cronica.push({turno:s.turno,texto});if(s.cronica.length>180)s.cronica.shift()};
  const reaccion=(s,id,n)=>{s.apoyo[id]=cap(s.apoyo[id]+n)};
  const activos=c=>c.filas.filter(h=>!h.reserva);
  const listos=c=>activos(c).filter(h=>!h.cura);
  const limite=s=>Math.min(120,8*Math.floor(s.poblacion/4));
  function alta(m,c,b,n,t){
    for(let i=0;i<n;i++)c.filas.push({id:m.siguiente++,b,xp:0,cura:0,reserva:false,alta:t,misiones:0,heridas:0,ultima:null});
  }
  function inicial(turno=1){
    const m={siguiente:1,caidos:0,memorial:[],partes:[],duelos:[],nombramiento:0,
      generales:mandos.map(()=>({victorias:0,salidas:0,honores:0,control:0})),
      cuerpos:nombres.map((_,i)=>({general:i,tropa:'hoplita',moral:75,fatiga:0,ultima:0,orden:0,
        victorias:0,combates:0,bajas:0,filas:[]}))};
    const c=m.cuerpos[0];
    for(const b of ['montana','llanura','costa','montana'])alta(m,c,b,8,turno);
    return m;
  }
  function estado(s,i){
    const m=mil(s),c=m.cuerpos[i],enPie=listos(c),a=activos(c);
    return {i,c,nombre:nombres[i],mando:mandos[c.general],general:m.generales[c.general],
      sanos:enPie.length,activos:a.length,heridos:a.length-enPie.length,reserva:c.filas.length-a.length,
      veteranos:enPie.filter(h=>h.xp>=2).length,elite:enPie.filter(h=>h.xp>=5).length};
  }
  function revista(s){
    const m=mil(s),todas=m.cuerpos.flatMap(activos),total=todas.length;
    const heridos=todas.filter(h=>h.cura).length;
    const paga=Math.ceil(total/(s.leyes.includes('rotacion')?32:16))+(s.leyes.includes('amparo')&&total?1:0);
    const trabajo={};
    for(const b of bandas){
      const n=todas.filter(h=>h.b===b).length;
      const l=labores[b];
      const falta=Math.min(niveles(s,l.tipo)*l.rend,Math.ceil(n/8));
      trabajo[b]={n,falta};
    }
    const camas=4+4*niveles(s,'templo')+2*niveles(s,'fuente')+(s.leyes.includes('amparo')?6:0);
    return {total,heridos,sanos:total-heridos,limite:limite(s),paga,camas,trabajo};
  }
  // Reparte la falta de brazos por parcelas en orden de censo. La ficha y el
  // balance usan la misma deducción, acotada al rendimiento real del oficio.
  function trabajo(s,p,v){
    const b=bandas.find(k=>labores[k].tipo===p.tipo);
    if(!b||!s.liga?.ejercito)return null;
    const l=labores[b],n=revista(s).trabajo[b].falta;
    let faltan=n;
    for(const q of s.mapa){
      if(q.id===p.id)break;
      if(q.tipo===l.tipo)faltan-=l.rend*q.nivel;
    }
    const cantidad=Math.max(0,Math.min(faltan,l.rend*p.nivel,v[l.bien]));
    return cantidad?{bien:l.bien,cantidad,nombre:'Servicio en filas · '+l.nombre}:null;
  }
  function balance(s,agregar,avisos,completo,respaldar,notas){
    const m=mil(s),r=revista(s);
    if(r.paga)agregar('Soldada de la guarnición',{plata:-r.paga});
    if(r.total>r.limite){
      agregar('Exceso de levas',{concordia:-3});
      if(completo)avisos.push('Faltan brazos. Licencia tropas para volver al límite de '+r.limite+' en servicio.');
    }
    for(const d of m.duelos){
      if(d.vence<=s.turno){
        agregar('Duelo sin atender · '+Liga.ciudades[d.puerto].nombre,{concordia:-3});
        for(const b of d.bandos)respaldar({[b]:-5});
        notas.push('Las familias de '+Liga.ciudades[d.puerto].nombre+' se quedan sin ayuda. Pierdes 5 de apoyo en cada bando afectado.');
      }
      if(completo)avisos.push('Las familias de los caídos en '+Liga.ciudades[d.puerto].nombre+' esperan ayuda en Ejército · Consejo. '+(d.vence<=s.turno?'El plazo vence hoy.':'Queda una estación.'));
    }
    if(completo&&r.heridos)avisos.push('Enfermería · Se atenderá a '+Math.min(r.heridos,r.camas)+' de '+r.heridos+(r.heridos===1?' herido':' heridos')+' si hay pan y soldada.');
    if(completo&&m.generales.some(peticion))avisos.push('Un general solicita honores. Decide su futuro en Ejército · Consejo.');
  }
  const peticion=g=>g.victorias>=2*(g.honores+g.control+1);
  function cierre(s,escasez){
    const m=mil(s),r=revista(s);
    m.duelos=m.duelos.filter(d=>d.vence>s.turno);
    const espera=m.cuerpos.flatMap(activos).filter(h=>h.cura).sort((a,b)=>a.cura-b.cura||a.id-b.id);
    let altas=0;
    for(const h of espera.slice(0,escasez?Math.floor(r.camas/2):r.camas))if(!--h.cura)altas++;
    if(altas)anotar(s,'Enfermería · '+altas+(altas===1?' alta.':' altas.')+' El personal recuperado vuelve al servicio.');
    for(const c of m.cuerpos){
      if(!activos(c).length)continue;
      const descanso=c.ultima!==s.turno&&m.cuerpos[s.liga.mundo.guardia?.i]!==c;
      c.fatiga=Math.max(0,c.fatiga-(descanso?50:20));
      c.moral=cap(c.moral+(escasez?-12:(descanso?6:1)+(s.leyes.includes('amparo')?3:0))+(s.concordia<30?-5:0));
      if(descanso&&c.moral<40)c.moral=cap(c.moral+5);
    }
    if(escasez&&r.total)anotar(s,'Faltan víveres o soldada. La moral baja 12 puntos y la enfermería trabaja a media capacidad.');
  }
  function votos(s,b,extra=0){
    return Polis.asamblea(s).grupos.map(g=>{
      const favor=(g.id===b?-6:6)+extra;
      return {id:g.id,total:g.escanos,votos:Math.max(0,Math.min(g.escanos,Math.round(g.escanos*cap(g.apoyo+favor)/100)+(g.promesa.activa?4:0)+Senado.influencia(s,g.id)))};
    });
  }
  const suma=a=>a.reduce((n,g)=>n+g.votos,0);
  function orden(s,i,tipo,id,aplicar=false){
    const m=mil(s),c=m.cuerpos[i];
    const r={ok:false,motivo:'',coste:{},texto:'',efecto:''};
    const no=t=>{r.motivo=t;return r};
    if(!c||!Number.isInteger(i))return no('Compañía desconocida.');
    const guardia=s.liga.mundo?.guardia;
    const fuera=guardia&&((guardia.i===i&&['instruir','leva','llamar','licencia','general'].includes(tipo))||
      (tipo==='general'&&m.cuerpos[guardia.i].general===id));
    const a=estado(s,i),q=revista(s),g=c.general;
    const falta=s.fin?'El mandato ha terminado.':s.liga.expedicion?'Termina primero la expedición.':
      fuera?'La compañía está de guarnición en '+Liga.ciudades[guardia.id].nombre+'. Retírala desde Exterior.':'';
    const usada=c.orden===s.turno||c.ultima===s.turno;
    let ejecutar,bloqueo='',consume=false;
    const gasto=(plata,acciones=0,piedra=0,grano=0)=>{r.coste={plata,acciones,piedra,grano}};
    switch(tipo){
      case 'leva':{
        if(!bandas.includes(id))return no('Oficio desconocido.');
        const l=labores[id];
        const n=Math.min(16,40-a.activos,48-c.filas.length,q.limite-q.total);
        const grupos=Math.ceil(n/8);
        if(n<=0)return no(c.filas.length>=48?'El registro está lleno. Reincorpora la reserva.':a.activos>=40?'Compañía completa.':'Amplía la población o licencia otra compañía.');
        gasto(3*grupos,1,Math.max(0,grupos-(g===0&&niveles(s,'taller')?1:0)));
        r.bancadas=votos(s,id,s.leyes.includes('rotacion')?6:0);
        const pierde=grupos+(q.trabajo[id].n>=16?2:0);
        r.texto='Reclutar '+n+' '+l.nombre.toLowerCase();
        r.efecto='−'+pierde+' de apoyo en '+Polis.facciones[id].nombre+'. Hasta −'+grupos+' de '+l.bien+' por estación.';
        if(!niveles(s,l.tipo))bloqueo='Necesitas '+Polis.edificios[l.tipo].nombre+'.';
        ejecutar=()=>{alta(m,c,id,n,s.turno);reaccion(s,id,-pierde)};
        consume=true;break;
      }
      case 'licencia':{
        r.texto='Licenciar a '+a.sanos;
        r.efecto='Vuelven a su oficio y guardan su experiencia. Los heridos siguen en tratamiento.';
        if(!a.sanos)bloqueo='No hay soldados aptos para licenciar.';
        ejecutar=()=>{for(const h of listos(c))h.reserva=true};
        consume=true;break;
      }
      case 'llamar':{
        const n=Math.max(0,Math.min(a.reserva,q.limite-q.total,40-a.activos));
        r.texto='Reincorporar a '+n;
        r.efecto='La reserva vuelve al servicio con su antigüedad.';
        if(!n)bloqueo='Sin reservistas disponibles o sin plazas.';
        gasto(Math.ceil(n/8),1);
        ejecutar=()=>{for(const h of c.filas.filter(h=>h.reserva).slice(0,n))h.reserva=false};
        consume=true;break;
      }
      case 'instruir':{
        const xp=g===0?2:1,suben=listos(c).filter(h=>h.xp<2).length;
        r.texto='Adiestrar';
        r.efecto=(suben?'+'+xp+' de experiencia hasta veterano para '+suben+(suben===1?' soldado. ':' soldados. '):'Ejercicios de cohesión. ')+'+8 de moral y +15 de fatiga.';
        gasto(s.leyes.includes('oficios')?2:4,1,0,2);
        if(!a.sanos)bloqueo='No hay tropas disponibles.';
        if(!suben&&c.moral>=100)bloqueo='Instrucción y moral al máximo.';
        ejecutar=()=>{for(const h of listos(c))if(h.xp<2)h.xp=Math.min(2,h.xp+xp);c.moral=cap(c.moral+8);c.fatiga=cap(c.fatiga+15)};
        consume=true;break;
      }
      case 'curar':{
        const enfermos=c.filas.filter(h=>h.cura).sort((x,y)=>x.cura-y.cura).slice(0,q.camas);
        r.texto='Contratar médicos';
        r.efecto='Alta inmediata para '+enfermos.length+(enfermos.length===1?' herido.':' heridos.')+' No consume una acción.';
        if(!enfermos.length)bloqueo='La enfermería de la compañía está vacía.';
        gasto(2+Math.ceil(enfermos.length/2),0,0,Math.ceil(enfermos.length/4));
        ejecutar=()=>{for(const h of enfermos)h.cura=0};
        break;
      }
      case 'general':{
        const j=m.cuerpos.findIndex(d=>d.general===id);
        if(j<0||j===i)return no('Ya está al mando.');
        const anterior=mandos[g],nuevo=mandos[id];
        r.texto='Nombrar a '+nuevo.nombre;
        r.efecto=anterior.nombre+' pasa a '+nombres[j]+'. +2 de apoyo en '+Polis.facciones[nuevo.bando].nombre+' y −2 en '+Polis.facciones[anterior.bando].nombre+'.';
        r.bancadas=votos(s,anterior.bando,3);
        if(m.nombramiento===s.turno)bloqueo='Solo se permite un nombramiento por estación.';
        if(usada||m.cuerpos[j].ultima===s.turno||m.cuerpos[j].orden===s.turno)bloqueo='Ambas compañías deben estar libres de órdenes esta estación.';
        gasto(2);
        ejecutar=()=>{m.cuerpos[j].general=g;c.general=id;m.nombramiento=s.turno;reaccion(s,nuevo.bando,2);reaccion(s,anterior.bando,-2)};
        break;
      }
      case 'amparar':case 'honrar':{
        const d=m.duelos.find(d=>d.turno===id);
        if(!d)return no('La petición ya está resuelta.');
        const pan=tipo==='amparar';
        r.texto=pan?'Sostener a las familias':'Celebrar exequias';
        r.efecto=pan?'+4 de apoyo en los bandos afectados y +2 de concordia.':'+1 de apoyo en los bandos afectados. La compañía recupera 6 de moral.';
        gasto(pan?4:3,0,0,pan?Math.min(d.n,6):0);
        if(!pan&&!niveles(s,'templo'))bloqueo='Necesitas un templo.';
        ejecutar=()=>{m.duelos=m.duelos.filter(o=>o!==d);for(const b of d.bandos)reaccion(s,b,pan?4:1);
          if(pan)s.concordia=cap(s.concordia+2);else m.cuerpos[d.i].moral=cap(m.cuerpos[d.i].moral+6)};
        break;
      }
      case 'corona':case 'cuentas':{
        const gen=m.generales[id];
        if(!gen||!peticion(gen))return no('No hay honores pendientes.');
        const coro=tipo==='corona',b=mandos[id].bando;
        r.texto=coro?'Conceder el triunfo':'Rendir cuentas';
        r.efecto=coro?'+1 voto en futuras expediciones de este general y +5 de apoyo en su bando. Los otros dos pierden 4.':'+3 de apoyo en los otros bandos y −3 en el suyo. El tesoro recupera 4 de plata.';
        ejecutar=()=>{if(coro)gen.honores++;else{gen.control++;s.plata+=4}
          for(const k of bandas)reaccion(s,k,k===b?(coro?5:-3):(coro?-4:3))};
        break;
      }
      default:return no('Orden desconocida.');
    }
    if(r.bancadas)r.votos=suma(r.bancadas);
    const deficit=Object.entries(r.coste).filter(([k,n])=>n>s[k]).map(([k])=>k);
    const motivo=falta||bloqueo||(consume&&usada?'Ya ha recibido órdenes esta estación.':'')||
      (r.votos<16?'Faltan '+(16-r.votos)+' votos. Negocia en la Asamblea.':'')||
      (deficit.length?'Falta '+deficit.join(' y ')+'.':'');
    if(motivo)return no(motivo);
    r.ok=true;
    if(aplicar){
      for(const [k,n] of Object.entries(r.coste))s[k]-=n;
      const duelo=['amparar','honrar'].includes(tipo)?m.duelos.find(d=>d.turno===id):null;
      ejecutar();if(consume)c.orden=s.turno;
      Senado.cuartel(s,tipo,id,g,duelo);
      anotar(s,(tipo==='corona'||tipo==='cuentas'?mandos[id].nombre:tipo==='amparar'||tipo==='honrar'?'Familias de los caídos':a.nombre)+' · '+r.texto+'. '+r.efecto+(r.votos?' '+r.votos+' votos a favor.':''));
    }
    return r;
  }
  function formar(s,i,modo,orden='vanguardia'){
    const a=estado(s,i),c=a.c,duelo=modo==='duelo',max=duelo?1:modo==='estandarte'?16:32;
    const tropa=listos(c).sort((x,y)=>(orden==='proteger'?x.xp-y.xp:y.xp-x.xp)||x.id-y.id);
    // El cansancio y la desmoralización dejan una fila en tierra cada uno.
    const merma=duelo?0:(c.fatiga>=50?8:0)+(c.moral<40?8:0);
    const n=duelo?Math.min(1,tropa.length):Math.min(max,Math.floor(tropa.length/8)*8);
    const plazas=Math.max(Math.min(8,n),n-merma);
    const sale=tropa.slice(0,plazas),veteranos=sale.filter(h=>h.xp>=2).length,elite=sale.filter(h=>h.xp>=5).length;
    return {i,g:c.general,orden,ids:sale.map(h=>h.id),max,veteranos,elite,merma:n-plazas,
      relevo:!duelo&&veteranos>=8,ahorro:(c.general===1?2:0)+(elite>=Math.min(8,max)?1:0),
      votos:Math.min(3,a.general.honores)+(c.moral>=85?1:c.moral<40?-1:0)};
  }
  function volver(s,e,r,victoria){
    const m=mil(s),d=e.destacamento,c=m.cuerpos[d.i],g=m.generales[d.g],jefe=mandos[d.g];
    const hombres=d.ids.map(id=>c.filas.find(h=>h.id===id));
    const rec=r.revista||e.revista;
    const n=hombres.length;
    const muertos=Math.min(n,Math.max(0,Math.floor(r.caidos||0)));
    const enfermos=Math.min(n-muertos,Math.max(0,Math.floor(r.heridos||0)));
    // El adaptador proporciona el estado real de cada plaza. Para un parte
    // antiguo que solo da totales, ocupa primero las plazas de vanguardia.
    const plaza=rec?.length===n?rec:hombres.map((_,i)=>i<muertos?3:i<muertos+enfermos?2:0);
    const xp=victoria?2:r.motivo!=='retirada'?1:0;
    const previo=m.caidos,perdidos=[],heridos=[],ascensos=[],bandos=new Set();
    for(const [j,h] of hombres.entries()){
      h.misiones++;h.ultima=e.id;
      if(plaza[j]===3){
        perdidos.push(h.id);bandos.add(h.b);
        m.memorial.push({...h,i:d.i,turno:s.turno});
        m.caidos++;c.bajas++;continue;
      }
      const antes=grado(h);
      h.xp=Math.min(9,h.xp+xp);
      if(antes!==grado(h)&&h.xp>=2)ascensos.push(h.id);
      if(plaza[j]){
        h.heridas++;
        h.cura=Math.max(0,plaza[j]+1-(d.g===2?1:0));
        if(d.g===2&&plaza[j]===1)h.cura=0;
        if(h.cura)heridos.push(h.id);
      }
    }
    c.filas=c.filas.filter(h=>!perdidos.includes(h.id));
    if(m.memorial.length>400)m.memorial.splice(0,m.memorial.length-400);
    const nBajas=perdidos.length,amparo=s.leyes.includes('amparo');
    for(const b of bandos)reaccion(s,b,-(amparo?1:3));
    if(nBajas&&!amparo)m.duelos.push({turno:s.turno,vence:s.turno+1,i:d.i,puerto:e.id,n:nBajas,bandos:[...bandos]});
    c.ultima=s.turno;c.combates++;g.salidas++;
    if(victoria){c.victorias++;g.victorias++}
    const moralAntes=c.moral;
    c.moral=cap(c.moral+(victoria?10:-10)-Math.min(18,2*nBajas));
    c.fatiga=cap(c.fatiga+(e.modo==='duelo'?15:d.g===1?45:70));
    const p={turno:s.turno,i:d.i,g:d.g,puerto:e.id,tropa:e.propios,victoria,ids:d.ids.slice(),perdidos,heridos,ascensos,
      moral:c.moral-moralAntes,xp,bandos:[...bandos],amparo};
    m.partes.push(p);if(m.partes.length>48)m.partes.shift();
    anotar(s,nombres[d.i]+' · '+jefe.nombre+' vuelve de '+Liga.ciudades[e.id].nombre+'. '+ascensos.length+(ascensos.length===1?' ascenso, ':' ascensos, ')+heridos.length+' en tratamiento. '+(nBajas?amparo?'El erario protege a las familias.':'Las familias esperan la decisión del Consejo.':'Sin caídos.'));
    return {muertos:nBajas,heridos:heridos.length,bajas:Math.min(s.poblacion,Math.floor(m.caidos/8)-Math.floor(previo/8))};
  }
  function validar(s,ok,nat,destino,antigua){
    const l=s.liga,e=l.expedicion;
    if(antigua){
      l.v=2;l.ejercito=inicial(s.turno);
      if(e){
        l.ejercito.cuerpos[0].tropa=e.propios;
        e.destacamento=formar(s,0,e.modo);
      }
    }
    const m=mil(s),arr=(a,max)=>Array.isArray(a)&&a.length<=max;
    const idx=x=>nat(x,2),turno=t=>nat(t,s.turno),bando=b=>bandas.includes(b);
    const id=x=>nat(x,m.siguiente-1)&&x>0;
    const ids=(a,max=32)=>arr(a,max)&&a.every(id)&&new Set(a).size===a.length;
    const tropa=t=>typeof t==='string'&&Object.hasOwn(Liga.tropa,t);
    ok(m&&nat(m.siguiente,1e9)&&m.siguiente>=33&&nat(m.caidos,m.siguiente-1)&&turno(m.nombramiento));
    ok(arr(m.cuerpos,3)&&m.cuerpos.length===3&&new Set(m.cuerpos.map(c=>c.general)).size===3&&arr(m.generales,3)&&m.generales.length===3);
    const vistos=new Set();
    function persona(h){
      ok(h&&id(h.id)&&!vistos.has(h.id)&&bando(h.b)&&nat(h.xp,9)&&nat(h.cura,3)&&typeof h.reserva==='boolean'&&!(h.cura&&h.reserva));
      ok(turno(h.alta)&&h.alta>0&&turno(h.misiones)&&nat(h.heridas,h.misiones)&&(h.misiones?destino(h.ultima):h.ultima===null));
      vistos.add(h.id);
    }
    let total=0,bajas=0;
    for(const c of m.cuerpos){
      ok(c&&idx(c.general)&&tropa(c.tropa)&&nat(c.moral,100)&&nat(c.fatiga,100)&&turno(c.ultima)&&turno(c.orden));
      ok(turno(c.combates)&&nat(c.victorias,c.combates)&&nat(c.bajas,m.caidos)&&arr(c.filas,48));
      c.filas.forEach(persona);ok(activos(c).length<=40);total+=c.filas.length;bajas+=c.bajas;
    }
    ok(total+m.caidos===m.siguiente-1&&bajas===m.caidos);
    for(const g of m.generales)ok(g&&turno(g.salidas)&&nat(g.victorias,g.salidas)&&nat(g.honores,g.victorias)&&nat(g.control,g.victorias)&&2*(g.honores+g.control)<=g.victorias);
    const grupos=a=>arr(a,3)&&a.every(bando)&&new Set(a).size===a.length;
    ok(arr(m.duelos,2)&&arr(m.partes,48)&&arr(m.memorial,400)&&m.memorial.length===Math.min(m.caidos,400));
    for(const d of m.duelos)ok(d&&turno(d.turno)&&d.vence===d.turno+1&&d.vence>=s.turno&&idx(d.i)&&destino(d.puerto)&&nat(d.n,32)&&grupos(d.bandos));
    for(const h of m.memorial){persona(h);ok(idx(h.i)&&turno(h.turno)&&destino(h.ultima))}
    for(const p of m.partes){
      ok(p&&idx(p.i)&&idx(p.g)&&turno(p.turno)&&tropa(p.tropa)&&destino(p.puerto)&&typeof p.victoria==='boolean'&&ids(p.ids)&&nat(p.xp,2)&&Number.isInteger(p.moral)&&Math.abs(p.moral)<=100&&grupos(p.bandos)&&typeof p.amparo==='boolean');
      for(const a of [p.perdidos,p.heridos,p.ascensos])ok(ids(a)&&a.every(x=>p.ids.includes(x)));
    }
    if(e){
      const d=e.destacamento;
      ok(d&&idx(d.i)&&d.g===m.cuerpos[d.i].general&&['vanguardia','proteger'].includes(d.orden));
      const f=formar(s,d.i,e.modo,d.orden);
      ok(ids(d.ids)&&d.ids.length&&d.ids.join()===f.ids.join()&&m.cuerpos[d.i].tropa===e.propios);
      ok(e.revista===undefined||arr(e.revista,d.ids.length)&&e.revista.length===d.ids.length&&e.revista.every(x=>nat(x,3)));
    }
  }
  return {nombres,mandos,labores,bandas,nombre,grado,inicial,estado,revista,trabajo,balance,cierre,orden,formar,volver,validar,peticion};
})();
