/* Vida de las ciudades aliadas. La cuenta devuelta por prever es también el
   asiento que se aplica al cierre, antes de mover los ejércitos del mundo. */
globalThis.Aliadas=(()=>{
  const regimenes={autonomia:'Autonomía',tributo:'Tributo',directo:'Gobierno directo'};
  const consejos={montana:'Consejo de artesanos',costa:'Consejo de armadores',llanura:'Asamblea de labradores'};
  const tipos=['socorro','cartago','campesinos','muelle','autonomia','tributo','directo'];
  const urgencia=tipo=>tipo==='cartago'||tipo==='campesinos';
  const opciones=f=>tipos.filter(k=>k!==f.v.regimen&&(!urgencia(k)||f.id==='siracusa'&&f.hambre));
  const cap=(n,max=100)=>Math.max(0,Math.min(n,max));
  const registro=s=>s.liga.gobierno;
  function inicial(semilla){
    const villas={};
    for(const [i,c] of Liga.puertos.entries()){
      const n=(semilla+31*i)>>>0;
      villas[c.id]={habitantes:26+n%17+(Mundo.ids.includes(c.id)?10:0),puerto:1,trigo:8+n%3,tesoro:10+n%6,
        regimen:'autonomia',lealtad:64+n%9,decision:'Nueva delegación',entregas:0,turno:0,escasez:0,origen:'pacto'};
    }
    return {v:1,villas,ultima:0,compromiso:null};
  }
  function incorporar(s,id,via){
    const v=registro(s).villas[id];
    v.regimen='autonomia';v.origen=via;v.entregas=0;v.decision=via==='armas'?'Acuerdo tras la campaña':'Tratado de amistad';
    v.lealtad=via==='armas'?52:68;v.trigo=Math.max(v.trigo,8);v.escasez=0;
  }
  const titulo=v=>regimenes[v.regimen];
  const regimen=(c,v)=>v.regimen==='directo'?'Gobernador de Calípolis':consejos[c.bando];
  function prever(s,id,v=registro(s).villas[id]){
    const c=Liga.ciudades[id],w=s.liga.mundo,p=w.p[id],t=s.turno,inv=t%4===0;
    const defensa=s.liga.amenaza?.id===id,aislada=Mundo.aislada(s,id);
    const sinPuerto=!s.mapa.some(p=>p.tipo==='puerto');
    const cierre=defensa?'Bloqueo militar':p.corte>=w.hoy?'Puerto saqueado':aislada?'Ruta cortada':sinPuerto?'Falta el puerto de Calípolis':'';
    const libre=!cierre,auto=v.regimen==='autonomia',directo=v.regimen==='directo';
    const tributo=v.regimen==='tributo',guarda=w.guardia?.id===id;
    const pan=c.bien==='grano',mala=inv&&(id==='siracusa'||(s.semilla+Math.abs(Math.round(c.x*10))+t/4)%4===0);
    const consumo=Math.ceil(v.habitantes/6)+(inv?2:0);
    const cosecha=Math.max(0,7+(pan?c.cantidad:0)+v.puerto+(t%4===3?3:0)-(inv?3:0)-(mala?6:0)-(defensa?3:0));
    const perdida=mala?Math.min(6,v.trigo):0;
    const disponible=v.trigo+cosecha-consumo-perdida;
    const demanda=c.cantidad+v.puerto-1+(directo?2:0);
    const reserva=directo?1:3;
    const hambre=disponible<reserva+(pan?demanda:0),huelga=v.lealtad<25;
    const motivo=cierre||(huelga?'Huelga del puerto':hambre?'Reserva de emergencia':'');
    const cantidad=motivo?0:demanda;
    const impuesto=tributo&&cantidad?Math.min(v.tesoro,2+v.puerto):0;
    const gasto=directo?2:0;
    const sig={...v,turno:t};
    let noticia='';
    let caja=v.tesoro+(libre?1+v.puerto:0)-impuesto-(defensa?2:0);
    let trigo=disponible-(pan?cantidad:0);
    const hambreReal=trigo<0;
    if(hambreReal||hambre){
      if(caja>=4&&!cierre){
        caja-=4;trigo+=5;sig.decision='Compra trigo para el vecindario';
      }else sig.decision='Raciona el pan';
    }else if(cierre)sig.decision='Refugia las mercancías';
    else if(huelga){sig.decision='Exige el fin de las cargas'}
    else if(auto&&v.puerto<3&&caja>=27&&v.lealtad>=60&&v.entregas>=4){
      caja-=16;sig.puerto++;sig.decision='Amplía los muelles';noticia='El consejo amplía el puerto al nivel '+sig.puerto+'.';
    }else if(v.lealtad<45&&caja>=6&&auto){
      caja-=6;sig.lealtad+=6;sig.decision='Abre comedores públicos';
    }else sig.decision=tributo?'Paga tributo':directo?'Cumple el cupo del gobernador':'Despacha la carga';
    if(trigo<0)sig.habitantes=Math.max(12,v.habitantes-2);
    else if(trigo>=7&&libre&&v.lealtad>=55&&t%2===1)sig.habitantes=Math.min(48+8*v.puerto,v.habitantes+1);
    sig.escasez=hambre?v.escasez+1:0;
    sig.trigo=cap(trigo,12+4*sig.puerto);sig.tesoro=cap(caja,60);
    sig.lealtad=cap(sig.lealtad+(auto?2:tributo?-5:-4)+(guarda?2:0)-(hambreReal?9: hambre?4:0)-(defensa?5:0));
    if(cantidad)sig.entregas++;
    if(sig.lealtad<25&&v.lealtad>=25)noticia='Los estibadores anuncian una huelga. Restablece la autonomía o envía socorro.';
    return {id,c,v,sig,consumo,cosecha,perdida,disponible,reserva,mala,hambre,huelga,libre,cierre,motivo,cantidad,impuesto,gasto,noticia};
  }
  function reparto(s,agregar,avisos,completo,respaldar){
    const cuentas=[],deuda=registro(s).compromiso;
    if(deuda?.vence===s.turno){
      if(deuda.tipo==='campesinos')agregar('Labradores en Siracusa',{grano:-6});
      if(completo)avisos.push(deuda.tipo==='campesinos'?'La movilización en Siracusa reduce la cosecha de Calípolis en 6.':'El compromiso con Cartago impide interceptar sus convoyes hasta el cierre.');
    }
    if(!s.mapa.some(p=>p.tipo==='puerto')&&s.liga.socios.length&&completo)avisos.push('Sin puerto en Calípolis no llegan las cargas de la liga.');
    for(const id of s.liga.socios){
      const f=prever(s,id),{c,cantidad,impuesto,gasto}=f;cuentas.push(f);
      if(id===s.liga.amenaza?.id){
        const vence=s.liga.amenaza.vence<=s.turno;
        if(completo)avisos.unshift('Bloqueo de '+c.nombre+'. '+(vence?'Sin ayuda hoy, perderás la alianza y 4 de concordia.':'Sin suministros. Tienes hasta el cierre de la próxima estación.'));
        if(vence)agregar('Pérdida de '+c.nombre,{concordia:-4});
      }
      if(cantidad)agregar('Ruta de '+c.nombre,{[c.bien]:cantidad});
      if(impuesto)agregar('Tributo de '+c.nombre,{plata:impuesto});
      if(gasto)agregar('Gobernador de '+c.nombre,{plata:-gasto});
      if(f.libre&&f.motivo){
        respaldar({[c.bando]:-2});
        if(completo)avisos.unshift(c.nombre+' · '+f.motivo+'. Se suspende la entrega. '+Polis.facciones[c.bando].nombre+' pierde 2 de apoyo.');
      }
      if(completo&&f.noticia)avisos.push(c.nombre+' · '+f.noticia);
    }
    return cuentas;
  }
  function cierre(s,cuentas){
    const deuda=registro(s).compromiso;
    if(deuda?.vence===s.turno){
      Senado.anotar(s,deuda.tipo==='campesinos'?'Regresan los labradores de Siracusa. La cosecha se redujo en 6.':'Cartago da por cumplida la promesa de paso a sus convoyes.');
      registro(s).compromiso=null;
    }
    for(const f of cuentas){
      registro(s).villas[f.id]=f.sig;
      if(f.noticia||f.libre&&f.motivo&&(!f.v.escasez||f.huelga&&s.turno%4===0)){
        const texto=f.c.nombre+' · '+(f.noticia||f.motivo+'. '+f.sig.decision+'.');
        Senado.anotar(s,texto);
      }
    }
  }
  function orden(s,id,tipo,aplicar=false){
    const r={ok:false,motivo:'',coste:{acciones:1},apoyo:{}};
    const no=t=>{r.motivo=t;return r};
    if(!s.liga.socios.includes(id)||!tipos.includes(tipo))return no('Selecciona una ciudad aliada y una decisión válida.');
    const f=prever(s,id),v={...f.v},c=f.c;
    let bloqueo='',favor=4;
    if(tipo==='socorro'){
      r.texto='Enviar socorro';r.efecto='Entrega 8 de grano y recupera 14 de lealtad.';
      r.coste.grano=8;r.coste.plata=2;r.apoyo={llanura:-2,costa:3,montana:2};
      if(v.trigo+8>12+4*v.puerto&&!f.hambre&&!f.huelga)bloqueo='Sus graneros tienen provisiones. Reserva el socorro para una crisis.';
      v.trigo=cap(v.trigo+8,32);v.lealtad=cap(v.lealtad+14);favor=f.hambre||f.huelga?18:6;
    }else if(urgencia(tipo)){
      if(id!=='siracusa'||!f.hambre)return no('Solo se puede solicitar durante una escasez en Siracusa.');
      if(tipo==='cartago'){
        const mercader=s.liga.mundo.f.cartago;
        r.texto='Pactar con Cartago';r.efecto='Cartago vende 8 de grano para Siracusa. Relación +8. Renuncias a interceptar sus convoyes esta estación y la siguiente.';
        r.coste.plata=6;r.apoyo={costa:4,montana:-4,llanura:1};
        if(mercader.grano<8)bloqueo='Cartago no dispone de 8 de grano.';
        else if(mercader.vetado>=s.turno||mercader.rel< -35||s.liga.amenaza?.autor==='cartago')bloqueo='Cartago ha suspendido las negociaciones.';
      }else{
        r.texto='Movilizar a los labradores';r.efecto='Los labradores recuperan 8 de grano para Siracusa. La próxima cosecha de Calípolis pierde 6 de grano.';
        r.apoyo={costa:2,montana:3,llanura:-5};
        if(!s.libre&&s.turno===Polis.turnos)bloqueo='No queda una cosecha dentro del mandato.';
      }
      if(registro(s).compromiso)bloqueo='Queda un compromiso pendiente con Siracusa.';
      v.trigo=cap(v.trigo+8,32);v.lealtad=cap(v.lealtad+6);favor=12;
    }else if(tipo==='muelle'){
      r.texto='Ampliar el puerto';r.efecto='Una unidad más por entrega. Más almacenes y mejor defensa local.';
      r.coste.plata=6;r.coste.piedra=4;r.apoyo={costa:3,montana:3,llanura:-2};
      if(v.puerto>=3)bloqueo='El puerto ya ha alcanzado el nivel 3.';
      v.puerto=Math.min(3,v.puerto+1);v.lealtad=cap(v.lealtad+6);
    }else{
      if(v.regimen===tipo)bloqueo='Es el gobierno actual.';
      v.regimen=tipo;
      if(tipo==='autonomia'){
        r.texto='Restituir la autonomía';r.efecto='El consejo invierte sus ingresos. Lealtad +15 ahora y +2 por estación.';
        r.coste.plata=3;v.lealtad=cap(v.lealtad+15);r.apoyo={costa:3,llanura:2,montana:-2};favor=12;
      }else if(tipo==='tributo'){
        r.texto='Exigir tributo';r.efecto='Cobra hasta '+(2+v.puerto)+' de plata de la caja local por entrega. Lealtad −5 por estación.';
        r.apoyo={llanura:3,costa:-3,montana:1};v.lealtad=cap(v.lealtad-5);
      }else{
        r.texto='Gobernar directamente';r.efecto='Dos unidades adicionales por entrega. Gasta 2 de plata y pierde 4 de lealtad por estación.';
        r.coste.plata=5;v.lealtad=cap(v.lealtad-8);r.apoyo={montana:4,llanura:1,costa:-4};favor=1;
      }
    }
    r.antes=structuredClone(f);r.despues=prever(s,id,v);
    r.bancadas=Senado.votacion(s,r.apoyo,c.bando,favor);
    r.votos=r.bancadas.reduce((n,g)=>n+g.votos,0);
    const falta=Object.keys(r.coste).filter(k=>s[k]<r.coste[k]);
    const motivo=s.fin?'El mandato ha terminado.':s.liga.expedicion?'Termina la expedición en curso.':
      registro(s).ultima===s.turno?'Ya hubo una decisión de gobierno esta estación.':
      !f.libre&&tipo!=='autonomia'?f.cierre+'. Restablece la comunicación.':bloqueo||
      (r.votos<16?'Necesitas '+(16-r.votos)+' votos más.':falta.length?'Falta '+falta.join(' y ')+'.':'');
    if(motivo)return no(motivo);
    r.ok=true;
    if(aplicar){
      for(const [k,n] of Object.entries(r.coste))s[k]-=n;
      for(const [k,n] of Object.entries(r.apoyo))s.apoyo[k]=cap(s.apoyo[k]+n);
      registro(s).ultima=s.turno;registro(s).villas[id]=v;
      if(tipo==='muelle')s.liga.mundo.p[id].def=cap(s.liga.mundo.p[id].def+3,25);
      if(urgencia(tipo)){
        registro(s).compromiso={tipo,vence:s.turno+1};
        if(tipo==='cartago'){
          const f=s.liga.mundo.f.cartago;
          f.grano-=8;f.plata=cap(f.plata+6);f.rel=Math.min(90,f.rel+8);
          if(s.liga.mundo.oferta?.k==='cartago'&&f.grano<(Mundo.contratos[s.liga.mundo.oferta.tipo].premio.grano||0))s.liga.mundo.oferta=null;
        }
      }
      Senado.alianza(s,c,tipo,r.apoyo);
      Senado.anotar(s,c.nombre+' · '+r.texto+' con '+r.votos+' votos. '+r.efecto);
    }
    return r;
  }
  function validar(s,ok,nat){
    const l=s.liga;
    if(l.gobierno===undefined){
      l.gobierno=inicial(s.semilla);
      for(const id of l.socios)incorporar(s,id,'pacto');
    }
    const a=registro(s);
    ok(a&&a.v===1&&nat(a.ultima,s.turno)&&a.villas&&!Array.isArray(a.villas)&&Object.keys(a.villas).length===20);
    if(a.compromiso===undefined)a.compromiso=null;
    const d=a.compromiso;
    ok(d===null||d&&urgencia(d.tipo)&&nat(d.vence,s.turno+1)&&d.vence>=s.turno);
    for(const id of Mundo.enclaves){
      const v=a.villas[id];
      ok(v&&nat(v.habitantes,72)&&v.habitantes>=12&&nat(v.puerto,3)&&v.puerto>0&&nat(v.trigo,32)&&nat(v.tesoro,60)&&nat(v.lealtad,100));
      ok(typeof v.regimen==='string'&&Object.hasOwn(regimenes,v.regimen)&&['pacto','armas'].includes(v.origen)&&nat(v.turno,s.turno)&&nat(v.escasez,s.turno)&&nat(v.entregas,s.turno));
      ok(typeof v.decision==='string'&&v.decision.length<=80&&!/[<>]/.test(v.decision));
    }
  }
  function invierno(){
    const s=Polis.nueva(37),tratado=Liga.enviar(s,'siracusa','pacto');
    if(!tratado.ok)throw Error(tratado.motivo);
    for(let i=0;i<3;i++){
      const r=Polis.hacer(s,{tipo:'pasar'});
      if(!r.ok)throw Error(r.motivo);
    }
    return s;
  }
  return {inicial,incorporar,titulo,regimen,prever,reparto,cierre,orden,opciones,validar,invierno};
})();
