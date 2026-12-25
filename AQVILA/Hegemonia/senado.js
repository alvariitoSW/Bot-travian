/* Trayectorias públicas. Se mantiene la identidad del mando al cambiar de compañía.
   Los recuerdos y el escrutinio sobreviven al guardado. Todo el azar viene de la campaña. */
globalThis.Senado=(()=>{
  const bandos=['llanura','costa','montana'],edades=[46,52,38,41,34,48];
  const cap=(n,max=100,min=0)=>Math.min(max,Math.max(min,n));
  const registro=s=>s.liga.politica;
  const anotar=(s,texto)=>{s.cronica.push({turno:s.turno,texto});if(s.cronica.length>180)s.cronica.shift()};
  function inicial(){
    return {v:1,ultima:0,guerra:0,campana:0,credito:null,pacto:null,inviernos:[],
      personas:edades.map((_,i)=>({prestigio:i<3?26:14,confianza:0,recuerdos:[]}))};
  }
  function nombre(i){return i<3?Polis.facciones[bandos[i]].portavoz:Ejercito.mandos[i-3].nombre}
  const bando=i=>i<3?bandos[i]:Ejercito.mandos[i-3].bando;
  function memoria(s,i,texto,confianza,prestigio){
    const p=registro(s).personas[i];
    p.confianza=cap(p.confianza+confianza,40,-40);p.prestigio=cap(p.prestigio+prestigio);
    p.recuerdos.unshift({t:s.turno,texto,confianza,prestigio});p.recuerdos.length=Math.min(8,p.recuerdos.length);
  }
  const aliado=(s,i)=>registro(s).pacto?.i===i&&registro(s).pacto.fin>=s.turno;
  function influencia(s,b){
    const i=bandos.indexOf(b),p=registro(s);
    const voz=p.personas[i],invitado=p.pacto;
    const esAliado=invitado&&invitado.fin>=s.turno&&bando(invitado.i)===b;
    return cap(Math.trunc(voz.confianza/10)+(esAliado?2:0),3,-3);
  }
  function votacion(s,apoyo,b,extra,peso=10){
    return Polis.asamblea(s).grupos.map(g=>{
      const favor=cap(g.apoyo+extra+(b===g.id?peso:0)+2*(apoyo[g.id]||0));
      return {id:g.id,votos:cap(Math.round(g.escanos*favor/100)+(g.promesa.activa?4:0)+influencia(s,g.id),g.escanos),total:g.escanos};
    });
  }
  function palabra(s,b,cumple){
    memoria(s,bandos.indexOf(b),cumple?'Cumpliste el pacto de obras':'Dejaste vencer el pacto de obras',cumple?10:-16,cumple?3:7);
  }
  function opinion(s,apoyo,texto){
    for(const [b,n] of Object.entries(apoyo))if(n&&bandos.includes(b))memoria(s,bandos.indexOf(b),texto,cap(n,5,-5),1);
  }
  function civil(s,tipo,id){
    if(tipo==='ley'){
      const ley=Polis.asamblea(s).leyes.find(o=>o.id===id);
      opinion(s,ley.apoyo,'Votación · '+ley.nombre);
    }
    if(tipo==='prometer')memoria(s,bandos.indexOf(id),'Diste tu palabra en la Asamblea',1,1);
  }
  function alianza(s,c,tipo,apoyos){
    const accion={socorro:'Socorro',cartago:'Acuerdo con Cartago',campesinos:'Movilización de labradores',muelle:'Nuevo muelle',autonomia:'Autonomía',tributo:'Tributo',directo:'Gobernador'};
    opinion(s,apoyos,accion[tipo]+' · '+c.nombre);
  }
  function tratado(s,c,defensa){
    const p=registro(s);p.guerra=cap(p.guerra-5);
    memoria(s,bandos.indexOf(c.bando),(defensa?'Salvoconducto de ':'Tratado de ')+c.nombre,4,4);
  }
  function diplomacia(s,k,tipo,apoyos){
    if(tipo==='volver')return;
    const p=registro(s);
    if(tipo==='paz')p.guerra=cap(p.guerra-10);
    if(tipo==='embargo')p.guerra=cap(p.guerra+4);
    opinion(s,apoyos,({paz:'Libre tránsito',ayuda:'Envío de trigo',embargo:'Embargo',proteger:'Guarnición',aceptar:'Contrato'})[tipo]+' · '+Liga.ciudades[k].nombre);
  }
  function cuartel(s,tipo,id,anterior,duelo){
    if(tipo==='corona'||tipo==='cuentas')memoria(s,3+id,tipo==='corona'?'Recibió la corona de la Asamblea':'Compareció ante los magistrados',tipo==='corona'?7:-8,tipo==='corona'?10:-9);
    if(tipo==='general'){
      memoria(s,3+anterior,'Relevado del mando',-6,1);
      memoria(s,3+id,'Nombramiento militar',5,4);
    }
    if(duelo){
      for(const b of duelo.bandos)memoria(s,bandos.indexOf(b),tipo==='amparar'?'Ayuda para los hogares':'Exequias públicas',tipo==='amparar'?5:2,2);
      registro(s).guerra=cap(registro(s).guerra-(tipo==='amparar'?7:3));
    }
  }
  function disputa(s,tipo){
    const p=registro(s),d=p.credito;if(!d)return;
    const i=d.i,j=bandos.indexOf(bando(i)),donde=Liga.ciudades[d.id].nombre;
    if(tipo==='compartir'){
      memoria(s,i,'Compartió el triunfo de '+donde,6,3);
      memoria(s,j,'Reconocimiento a las familias de '+donde,6,5);
      p.guerra=cap(p.guerra-6);
    }else if(tipo==='civil'){
      memoria(s,i,'El gobierno se atribuyó la victoria en '+donde,-14,-6);
      memoria(s,j,'Liderazgo civil en '+donde,4,6);
    }else{
      memoria(s,i,'Aclamación por '+donde,tipo==='honores'?10:-5,12);
      memoria(s,j,'El ejército acaparó los honores de '+donde,-5,1);
      if(tipo==='silencio')anotar(s,nombre(i)+' reclama el mérito de '+donde+' ante la Asamblea.');
    }
    p.credito=null;
  }
  function campana(s,e,r){
    const p=registro(s),i=3+e.destacamento.g,c=Liga.ciudades[e.id];
    const coste=(e.defensa?3:12)+(r.victoria?0:8)+2*r.muertos+Math.floor(r.heridos/4);
    p.guerra=cap(p.guerra+coste);p.campana=s.turno;
    memoria(s,i,(r.victoria?'Victoria en ':'Revés en ')+c.nombre,r.victoria?2:-5,r.victoria?16:-4);
    memoria(s,bandos.indexOf(c.bando),'Campaña de '+c.nombre,(r.victoria?3:-4)-Math.min(8,r.muertos),3);
    if(r.victoria){
      if(p.credito)disputa(s,'silencio');
      p.credito={i,id:e.id,vence:s.turno+1};
      const otro=3+(e.destacamento.g+1)%3;
      memoria(s,otro,'Rivalidad con '+nombre(i)+' tras '+c.nombre,-4,2);
    }
    anotar(s,'Desgaste de guerra · '+p.guerra+' de 100. '+(r.victoria?nombre(i)+' pide que se reconozca su victoria.':'El revés pesa sobre el gobierno.'));
  }
  function balance(s,agregar,avisos,completo,respaldar){
    const p=registro(s),n=Math.floor(p.guerra/25);
    if(n){
      agregar('Desgaste de guerra',{concordia:-n});
      respaldar({montana:-n,llanura:-Math.floor(n/2)});
      if(completo)avisos.push('Desgaste de guerra '+p.guerra+'/100. Concordia −'+n+' y protestas en la Asamblea.');
    }
    if(completo&&p.credito?.vence<=s.turno)avisos.push(nombre(p.credito.i)+' reclamará la victoria al cierre si no repartes el mérito.');
    if(completo&&!s.libre&&s.turno%4===0&&p.guerra>=60)avisos.unshift('Moción de censura en invierno. Necesitas 16 escaños o reducir el desgaste por debajo de 60.');
  }
  function ficha(s,i){
    const a=registro(s).personas[i],b=bando(i);
    const edad=edades[i]+Math.floor((s.turno-1)/4);
    const fuerza=cap(a.prestigio-a.confianza+Math.floor((edad-35)/5)+(i>=3?Math.floor(registro(s).guerra/5):0));
    return {...a,i,b,nombre:nombre(i),edad,fuerza,aliado:aliado(s,i),
      oficio:i<3?Polis.facciones[b].oficio:Ejercito.nombres[s.liga.ejercito.cuerpos.findIndex(c=>c.general===i-3)]};
  }
  function rivales(s){
    return edades.map((_,i)=>ficha(s,i)).filter(x=>!x.aliado).sort((a,b)=>b.fuerza-a.fuerza||a.i-b.i);
  }
  function escrutinio(s){
    const p=registro(s),r=rivales(s)[0];
    const servicios=Math.floor(6*Civitas.distrito(s).cubiertos/Math.max(1,s.poblacion));
    const grupos=Polis.asamblea(s).grupos.map(g=>{
      const voz=p.personas[bandos.indexOf(g.id)];
      const factores={servicios,apoyo:Math.round((g.apoyo-40)*.58),concordia:Math.round((s.concordia-45)*.24),
        memoria:Math.round(voz.confianza*.36),carestia:-Math.floor(s.liga.mercado.inflacion/(g.id==='montana'?2:4)),guerra:-Math.round(p.guerra*.43),pactos:cap(2*s.cumplidas-4*s.rotas,8,-14),
        alianzas:Math.min(9,Mercado.activas(s)*3),rival:-Math.round(Math.max(0,r.fuerza-30)*(r.b===g.id?.38:.13)),
        coalicion:p.pacto&&aliado(s,p.pacto.i)?(bando(p.pacto.i)===g.id?15:3):0};
      const porcentaje=cap(43+Object.values(factores).reduce((a,b)=>a+b,0));
      const votos=Math.round(g.escanos*porcentaje/100);
      return {id:g.id,nombre:g.nombre,total:g.escanos,votos,porcentaje,factores};
    });
    const votos=grupos.reduce((n,g)=>n+g.votos,0);
    return {grupos,votos,rival:r.i,mayoria:votos>=16,censura:p.guerra>=60&&votos<16};
  }
  function vias(s){
    const villas=s.liga.socios.map(id=>s.liga.gobierno.villas[id]);
    const leales=villas.filter(v=>v.lealtad>=50&&v.entregas>=2&&v.regimen==='autonomia').length;
    const firmes=villas.filter(v=>v.lealtad>=40&&v.entregas>=2&&v.origen==='armas').length;
    const base=[['Habitantes',s.poblacion,68],['Concordia',s.concordia,65],['Leyes',s.leyes.length,3],['Aliadas con entregas',Mercado.activas(s),3],['Apoyo mínimo',Math.min(...Object.values(s.apoyo)),40]];
    const metas=[
      ['Mandato de Calípolis',base],
      ['Liga de ciudades libres',[['Aliadas autónomas fieles',leales,4],['Tratados',s.liga.tratados,4],['Concordia',s.concordia,55],['Leyes',s.leyes.length,2]]],
      ['Prosperidad de la ciudad',[['Habitantes',s.poblacion,72],['Concordia',s.concordia,70],['Tesoro',s.plata,55],['Leyes',s.leyes.length,3],['Grano',s.grano,12]]],
      ['Conquistas duraderas',[['Plazas ganadas y estables',firmes,3],['Victorias',s.liga.triunfos,3],['Concordia',s.concordia,50],['Desgaste',registro(s).guerra,49,true]]]
    ];
    return metas.map(([nombre,objetivos])=>({nombre,objetivos,lista:objetivos.every(([,n,v,max])=>max?n<=v:n>=v)}));
  }
  function orden(s,tipo,i=0,aplicar=false){
    const p=registro(s),r={ok:false,motivo:'',coste:{acciones:1},apoyo:{}};
    const no=t=>{r.motivo=t;return r};
    if(!Number.isInteger(i)||i<0||i>5)return no('Representante desconocido.');
    let ejecutar,bloqueo='';
    const b=bando(i),voz=ficha(s,i),honor=['honores','compartir','civil'].includes(tipo);
    if(honor){
      if(!p.credito||p.credito.i!==i)return no('Ya se resolvieron los honores.');
      r.coste={};
      if(tipo==='honores'){
        r.texto='Aclamar a '+nombre(i);r.efecto='Prestigio +12 y confianza +10. El portavoz de su bando pierde 5 de confianza.';r.apoyo[b]=4;
      }else if(tipo==='compartir'){
        r.texto='Honrar al ejército y a las familias';r.efecto='Ambos dirigentes ganan 6 de confianza. Desgaste −6.';r.coste.plata=4;
      }else{
        r.texto='Reivindicar el mérito civil';r.efecto='El mando pierde 6 de prestigio y 14 de confianza. Su portavoz gana 6 de prestigio.';r.apoyo[b]=-2;
      }
      ejecutar=()=>disputa(s,tipo);
    }else if(tipo==='coalicion'){
      r.texto='Pactar una coalición';r.coste.plata=6;
      r.efecto=nombre(i)+' renuncia a competir durante tres estaciones y aporta hasta 2 votos legislativos en su bancada. Gana 6 de prestigio.';
      if(p.pacto&&p.pacto.fin>=s.turno)bloqueo='Tu coalición sigue vigente.';
      else if(voz.confianza< -9)bloqueo='Hace falta al menos −9 de confianza. Celebra una audiencia.';
      ejecutar=()=>{p.pacto={i,fin:s.turno+2};memoria(s,i,'Firmó la coalición de gobierno',4,6)};
    }else if(tipo==='audiencia'){
      r.texto='Conceder audiencia';r.coste.plata=3;r.apoyo[b]=3;
      r.efecto='Confianza +12 y prestigio +3. Otro dirigente de la misma bancada pierde 3 de confianza.';
      ejecutar=()=>{
        memoria(s,i,'Fue recibido en el Ágora',12,3);
        const j=edades.findIndex((_,j)=>j!==i&&bando(j)===b);
        memoria(s,j,'El gobierno prefirió a '+nombre(i),-3,1);
      };
    }else if(tipo==='licenciar'){
      r.texto='Tregua de campaña';r.coste.grano=4;r.coste.plata=4;
      r.efecto='Desgaste −20. Renuncias a enviar otra misión hasta la próxima estación. Los tres mandos pierden 3 de confianza.';
      r.apoyo={llanura:2,montana:4,costa:-2};
      if(s.liga.ultima===s.turno)bloqueo='Ya se envió una misión esta estación.';
      else if(!p.guerra)bloqueo='No hay desgaste de guerra.';
      ejecutar=()=>{p.guerra=cap(p.guerra-20);s.liga.ultima=s.turno;for(let j=3;j<6;j++)memoria(s,j,'Tregua de campaña',-3,0)};
    }else return no('Decisión desconocida.');
    const falta=Object.keys(r.coste).filter(k=>s[k]<r.coste[k]);
    const motivo=s.fin?'El mandato ha terminado.':s.liga.expedicion?'Termina antes la expedición.':
      !honor&&p.ultima===s.turno?'Ya hubo una iniciativa política esta estación.':bloqueo||(falta.length?'Falta '+falta.join(' y ')+'.':'');
    if(motivo)return no(motivo);
    r.ok=true;
    if(aplicar){
      for(const [k,n] of Object.entries(r.coste))s[k]-=n;
      for(const [k,n] of Object.entries(r.apoyo))s.apoyo[k]=cap(s.apoyo[k]+n);
      ejecutar();if(!honor)p.ultima=s.turno;
      anotar(s,r.texto+' · '+r.efecto);
    }
    return r;
  }
  function cerrar(s,escasez){
    const p=registro(s);
    if(p.credito&&(p.credito.vence<=s.turno||!s.libre&&s.turno===16))disputa(s,'silencio');
    if(p.campana!==s.turno)p.guerra=cap(p.guerra-4);
    if(escasez)memoria(s,0,'Faltaron víveres o soldada',-4,4);
    if(p.pacto&&p.pacto.fin<s.turno)p.pacto=null;
    if(s.turno%4===0){
      const a=escrutinio(s);
      p.inviernos.unshift({t:s.turno,votos:a.votos,rival:a.rival,guerra:p.guerra});
      p.inviernos.length=Math.min(8,p.inviernos.length);
      anotar(s,'Escrutinio de invierno · Gobierno '+a.votos+' de 30. '+nombre(a.rival)+' reúne '+(30-a.votos)+' escaños.');
    }
  }
  function dictamen(s,base){
    if(s.libre||!s.concordia||s.poblacion<8)return base;
    if(s.turno%4)return base;
    const a=escrutinio(s),r=nombre(a.rival),recuento=' Gobierno '+a.votos+' · '+r+' '+(30-a.votos)+'.';
    if(a.censura)return {titulo:'Moción de censura',texto:'El desgaste de guerra ha unido a la oposición. '+r+' toma el gobierno.'+recuento,puntos:base?.puntos??s.poblacion*3+s.concordia*2,victoria:false};
    if(!base)return null;
    const via=vias(s).find(x=>x.lista);
    if(!a.mayoria)return {...base,victoria:false,titulo:'Cambio de gobierno',texto:'Faltan votos para renovar el mandato. '+r+' encabeza la oposición.'+recuento};
    if(!via)return {...base,victoria:false,titulo:'Mandato incompleto',texto:'Conservas la mayoría, pero ninguna de las cuatro vías de victoria está completa.'+recuento};
    return {...base,victoria:true,titulo:base.victoria?base.titulo:via.nombre,texto:'La Asamblea ratifica tu mandato. Vía de victoria · '+via.nombre+'.'+recuento};
  }
  function validar(s,ok,nat){
    if(s.liga.politica===undefined){
      s.liga.politica=inicial();
      for(const [i,g] of s.liga.ejercito.generales.entries())if(g.salidas){
        memoria(s,i+3,'Historial anterior · '+g.victorias+' victorias',0,Math.min(60,g.victorias*10+g.honores*4));
      }
    }
    const p=registro(s),turno=t=>nat(t,s.turno),idx=i=>nat(i,5);
    ok(p&&p.v===1&&turno(p.ultima)&&turno(p.campana)&&nat(p.guerra,100)&&Array.isArray(p.personas)&&p.personas.length===6);
    for(const a of p.personas){
      ok(a&&nat(a.prestigio,100)&&Number.isInteger(a.confianza)&&Math.abs(a.confianza)<=40&&Array.isArray(a.recuerdos)&&a.recuerdos.length<=8);
      for(const m of a.recuerdos)ok(m&&turno(m.t)&&typeof m.texto==='string'&&m.texto.length<180&&!/[<>]/.test(m.texto)&&[m.confianza,m.prestigio].every(n=>Number.isInteger(n)&&Math.abs(n)<=100));
    }
    ok(p.pacto===null||p.pacto&&idx(p.pacto.i)&&nat(p.pacto.fin,s.turno+2)&&p.pacto.fin>=s.turno-1);
    ok(p.credito===null||p.credito&&idx(p.credito.i)&&p.credito.i>=3&&Mundo.enclaves.includes(p.credito.id)&&nat(p.credito.vence,s.turno+1)&&p.credito.vence>=s.turno);
    ok(Array.isArray(p.inviernos)&&p.inviernos.length<=8&&p.inviernos.every(a=>a&&turno(a.t)&&a.t%4===0&&nat(a.votos,30)&&idx(a.rival)&&nat(a.guerra,100)));
  }
  return {inicial,nombre,anotar,influencia,votacion,opinion,palabra,civil,alianza,tratado,diplomacia,cuartel,campana,balance,ficha,rivales,escrutinio,vias,orden,cerrar,dictamen,validar};
})();
