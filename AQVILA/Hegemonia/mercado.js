/* El precio de la paz. Las consultas calculan un parte nuevo. Solo una
   orden confirmada o el cierre de Polis pueden mover mercancías y dinero. */
globalThis.Mercado=(()=>{
  const m=s=>s.liga.mercado;
  const cap=(n,lo=0,hi=100)=>Math.min(hi,Math.max(lo,n));
  const nombre=id=>Liga.ciudades[id].nombre;
  const modos={amparo:'Amparo',normal:'Equilibrio',rivalidad:'Rivalidad'};
  const leyes={mutua:'Seguro de armadores',pan:'Pan subvencionado',aduana:'Derecho de aduana'};
  const bienes=['grano','piedra'];
  const lote={grano:12,piedra:8};
  function inicial(){
    return {v:1,modo:'normal',ultima:0,edicto:null,flete:null,deposito:null,
      inflacion:0,historial:[],plazas:Object.fromEntries(Mundo.enclaves.map(id=>[id,{onda:0,piedra:12}]))};
  }
  const rango=(s,id)=>s.mapa.reduce((n,p)=>p.tipo===id?n+p.nivel:n,0);
  const vigente=(s,tipo)=>m(s).edicto?.tipo===tipo&&m(s).edicto.fin>=s.turno;
  function guardia(s){
    const l=s.liga,w=l.mundo;
    let sanos=0;
    for(let i=0;i<l.ejercito.cuerpos.length;i++){
      const a=Ejercito.estado(s,i);
      if(w.guardia?.i===i||l.expedicion?.destacamento.i===i||a.c.ultima===s.turno)continue;
      sanos+=a.sanos;
    }
    const patrulla=Math.min(4,Math.floor(sanos/8));
    return {sanos,patrulla};
  }
  // Las vías abiertas al tráfico civil pueden atravesar puertos neutrales.
  // El coste es comercial. Las marchas militares conservan su propio reloj.
  function rutas(s,nodos){
    const pendientes=new Set(['cali',...Mundo.enclaves]),via={cali:{coste:0,pasos:['cali']}};
    while(pendientes.size){
      let a;
      for(const id of pendientes)if(via[id]&&(!a||via[id].coste<via[a].coste))a=id;
      if(!a)break;
      pendientes.delete(a);
      for(const [b,d] of Object.entries(Mundo.ady[a])){
        if(!pendientes.has(b)||nodos[b].cierre)continue;
        const coste=via[a].coste+d.t+nodos[b].riesgo;
        if(!via[b]||via[b].coste>coste)via[b]={coste,pasos:[...via[a].pasos,b]};
      }
    }
    return via;
  }
  function parte(s){
    const l=s.liga,w=l.mundo,q=m(s),inv=s.turno%4===0;
    const muelle=rango(s,'puerto'),mercados=rango(s,'mercado'),{sanos,patrulla}=guardia(s);
    const nodos={},socios=new Set(l.socios),conectadas=Mundo.conectadas(s);
    const libertad=Mundo.ids.filter(k=>Mundo.pacto(s,k)).length;
    const activas=l.socios.filter(id=>conectadas.has(id)&&Aliadas.prever(s,id).cantidad).length;
    const pactos=Math.min(3,activas+libertad);
    const seguro=vigente(s,'mutua'),pan=vigente(s,'pan'),aduana=vigente(s,'aduana');
    const infraestructura=Civitas.cobertura(s)+Math.min(2,Math.max(0,mercados-1))+(s.leyes.includes('escoltas')?1:0);
    const cobertura=patrulla+pactos+infraestructura+(seguro?4:0);
    let cortes=0,amenazas=0;
    for(const id of Mundo.enclaves){
      const p=w.p[id],k=p.dueno,f=w.f[k],c=Liga.ciudades[id],z=q.plazas[id];
      const cierre=!muelle?'Sin puerto en Calípolis':Mundo.cortada(s,id)?'Bloqueo o saqueo':
        f.vetado>=w.hoy?'Embargo':f.rel< -45?'Frontera cerrada':'';
      const ataque=Mundo.ataques(s,id).length;
      const aliada=socios.has(id),escasez=aliada&&Aliadas.prever(s,id).hambre;
      const cerca=aliada||!!Mundo.ady.cali[id];
      if(cerca&&cierre&&muelle)cortes++;
      if(cerca&&ataque)amenazas++;
      const riesgo=cap(ataque*3+Math.floor(z.onda/2)+(f.rel< -20?2:0)-(Mundo.pacto(s,k)?2:0)-(w.guardia?.id===id?4:0),0,8);
      nodos[id]={id,k,riesgo,ataque,cierre,aliada,escasez,onda:z.onda,grano:f.grano,piedra:z.piedra,plata:f.plata,
        especial:c.bien,shock:cap((cierre&&muelle?5:0)+(ataque?2:0)+(f.grano<8?3:0)+(escasez?4:0),0,8)};
    }
    const red=rutas(s,nodos);
    const escala=cap(Math.floor((s.poblacion-36)/12),0,4);
    const ajuste=q.modo==='rivalidad'?1:q.modo==='amparo'?-1:0;
    const presion=cap(escala+ajuste+(escala>0&&amenazas+cortes>=2?1:0)+(cortes?1:0),0,6);
    const expuesto=cap(presion-cobertura,0,4);
    const proteccion=muelle>=2?patrulla:0;
    const costeVida=cap(Math.floor(q.inflacion/8),0,3);
    const demanda=cap(Math.ceil(s.poblacion/3)-s.grano,-10,18);
    const local=cap(Math.round(demanda/5)+(inv?3:0)+expuesto+costeVida+(l.politica.guerra>=40?2:0)-
      (pan?3:0)-Math.min(2,Math.max(0,mercados-1)), -3,12);
    const filas=Object.values(nodos);
    for(const a of filas){
      const {id,k}=a,f=w.f[k],via=red[id];
      a.ruta=via?.pasos||[];a.coste=via?.coste??null;
      if(!via&&!a.cierre)a.cierre='Sin paso abierto';
      const trato=(a.aliada?1:0)+(Mundo.pacto(s,k)?1:0)+(f.rel>=25?1:0);
      a.porte=cap(Math.floor((via?.coste||0)/3)+1+(aduana?2:0)-Math.floor(patrulla/2)-trato-Number(Civitas.hecha(s,'faro')),0,9);
      for(const b of bienes){
        const cantidad=a[b],oferta=cantidad<lote[b]?5:cantidad<lote[b]*1.5?2:cantidad>=lote[b]*3?-2:0;
        const base=b==='grano'?11:12;
        const tension=b==='grano'?local+(a.escasez?5:0):costeVida+(s.piedra<8?2:0)+Math.floor(expuesto/2);
        const prima=(a.especial===b?-2:0)+Math.ceil(a.onda/2)+a.ataque+oferta;
        const valor=cap(base+prima+tension,6,30);
        const compra=valor+a.porte,venta=cap(valor-3-a.porte,2,28);
        a[b+'Precio']={compra,venta,oferta,tension,prima};
      }
    }
    const disponibles=filas.filter(a=>!a.cierre);
    const libro={};
    for(const b of bienes){
      const key=b+'Precio';
      const compra=disponibles.filter(a=>a[b]>=lote[b]&&(!a.escasez||b!=='grano')).sort((a,d)=>a[key].compra-d[key].compra||a.coste-d.coste)[0];
      const venta=disponibles.filter(a=>a.plata>=a[key].venta).sort((a,d)=>d[key].venta-a[key].venta||a.coste-d.coste)[0];
      libro[b]={compra:compra?.[key].compra??(b==='grano'?24:23)+costeVida,origen:compra?.id||null,
        venta:venta?.[key].venta??4,destino:venta?.id||null};
    }
    // El flete contrata capacidad. El grano o la piedra salen de su
    // proveedor real y el armador busca un sustituto si la escala falla.
    let envio=null;
    const h=q.flete;
    if(h){
      const b=h.bien,n=lote[b]/2,key=b+'Precio',primera=nodos[h.id];
      const sirve=a=>!a.cierre&&a[b]>=n&&!(b==='grano'&&a.escasez);
      const alt=sirve(primera)?primera:disponibles.filter(sirve).sort((a,d)=>a[key].compra-d[key].compra||a.coste-d.coste)[0];
      const coste=alt?Math.max(2,Math.ceil(alt[key].compra/2)-1+(alt.id===h.id?0:1)):0;
      const motivo=!alt?'No hay proveedor con existencias':s.plata<coste?'Falta plata para el flete':'';
      envio={id:alt?.id||null,origen:h.id,bien:b,n:motivo?0:n,coste,motivo,ruta:alt?.ruta||[],fin:h.fin};
    }
    const proxima=cap(q.inflacion+Math.min(4,cortes*2)+Math.min(2,amenazas)+expuesto+
      (s.grano<Math.ceil(s.poblacion/4)?3:0)+(inv?1:0)+(aduana?2:0)-2-(pan?4:0)-Math.min(2,pactos)-Civitas.alivio(s),0,30);
    const alivio=q.modo==='amparo'&&(s.concordia<40||s.grano<10||s.plata<8);
    const perdida=expuesto>0?{plata:-2*expuesto,grano:-expuesto,concordia:-Math.max(0,expuesto-1)}:null;
    const escolta=proteccion?{plata:Math.min(proteccion,amenazas+cortes?4:3),piedra:Math.floor(proteccion/2)}:null;
    return {nodos,filas,libro,envio,muelle,mercados,patrulla,sanos,pactos,infraestructura,seguro,pan,aduana,
      cobertura,presion,expuesto,costes:costeVida,amenazas,cortes,proxima,alivio,perdida,escolta,inv};
  }
  function balance(s,agregar,avisos,completo,respaldar,notas){
    const t=parte(s),h=t.envio;
    if(t.escolta)agregar('Patrullas · Escolta de canteros y mercaderes',t.escolta);
    if(t.perdida){
      agregar('Rutas sin protección',t.perdida);respaldar({costa:-t.expuesto});
      if(completo)avisos.unshift('Comercio · '+t.expuesto+(t.expuesto===1?' tramo':' tramos')+' sin cubrir. Pierdes '+(-t.perdida.plata)+' de plata y '+t.expuesto+' de grano. Contrata un seguro, abre rutas o llama a la reserva.');
    }
    if(t.seguro)agregar('Seguro de armadores',{plata:-2});
    if(t.pan)agregar('Pan subvencionado',{plata:-4,grano:3,concordia:1});
    if(t.aduana)agregar('Derecho de aduana',{plata:5+t.pactos,concordia:-1});
    if(t.alivio)agregar('Amparo de emergencia',{plata:3,grano:4});
    if(t.costes){
      agregar('Carestía del mercado',{plata:-t.costes,concordia:-t.costes});
      respaldar({montana:-t.costes});
      if(completo)avisos.push('El encarecimiento de la cesta cuesta '+t.costes+' de plata y concordia. La Montaña pierde '+t.costes+' de apoyo.');
    }
    if(h){
      if(h.n){
        agregar('Flete de '+nombre(h.id),{[h.bien]:h.n,plata:-h.coste});
        if(completo)notas.push((h.id!==h.origen?'Desvío desde '+nombre(h.origen)+' · ':'')+nombre(h.id)+' envía '+h.n+' de '+h.bien+' por '+h.coste+' de plata.');
      }else if(completo)avisos.unshift('Flete suspendido · '+h.motivo+'. Sin cobro.');
      if(completo&&h.fin===s.turno)avisos.push('Vence el flete con '+nombre(h.origen)+' al cierre.');
    }
    if(completo&&m(s).edicto?.fin===s.turno)avisos.push('Termina la medida «'+leyes[m(s).edicto.tipo]+'» al cierre.');
    return t;
  }
  function mover(s,id,bien,n,plata){
    if(!id)return;
    const w=s.liga.mundo,k=w.p[id].dueno,f=w.f[k],z=m(s).plazas[id];
    const origen=bien==='grano'?f:z;
    origen[bien]=cap(origen[bien]-n);
    f.plata=cap(f.plata+plata);
    f.rel=cap(f.rel+1,-90,90);
    if(w.oferta?.k===k){
      const o=Mundo.contratos[w.oferta.tipo];
      if(f.grano<(o.premio.grano||0)||f.plata<(o.premio.plata||0))w.oferta=null;
    }
  }
  function cierre(s,t){
    const q=m(s),h=t.envio;
    if(h?.n)mover(s,h.id,h.bien,h.n,h.coste);
    if(h&&h.fin<=s.turno)q.flete=null;
    if(q.edicto?.fin<=s.turno)q.edicto=null;
    const nuevo={};
    for(const a of t.filas){
      const vecinos=Object.keys(Mundo.ady[a.id]).filter(k=>k!=='cali');
      const contagio=Math.max(0,...vecinos.map(k=>Math.max(t.nodos[k].onda,t.nodos[k].shock)-2));
      const onda=cap(Math.max(a.shock,contagio,a.onda-2),0,8);
      const n=a.cierre?0:a.especial==='piedra'?5:2;
      nuevo[a.id]={onda,piedra:cap(q.plazas[a.id].piedra+n-1-(a.ataque?3:0),0,100)};
    }
    q.plazas=nuevo;
    const aviso=q.inflacion<8&&t.proxima>=8;
    q.inflacion=t.proxima;
    if(aviso)Senado.anotar(s,'Sube el coste de la vida. El Consejo de Comercio puede subvencionar el pan.');
    if(t.expuesto>=2)Senado.opinion(s,{costa:-2},'Pérdidas en las rutas desprotegidas');
    if(t.costes>=2)Senado.opinion(s,{montana:-2},'Protesta por el precio del pan');
    if(h?.n&&h.id!==h.origen)Senado.opinion(s,{costa:2},'Desvío del flete a '+nombre(h.id));
    q.historial.unshift({t:s.turno,grano:t.libro.grano.compra,piedra:t.libro.piedra.compra,indice:t.proxima,
      riesgo:t.expuesto,origen:h?.n?h.id:null,precio:h?.n?h.coste:0});
    q.historial.length=Math.min(12,q.historial.length);
  }
  const operaciones={comprar:['grano',12],vender:['grano',-14],piedra:['piedra',8],canteros:['piedra',-8]};
  function cotizar(s,id,puerto=null,t=parte(s)){
    if(!Object.hasOwn(operaciones,id))return null;
    const [bien,n]=operaciones[id],libro=t.libro[bien],compra=n>0;
    const lugar=puerto||(compra?libro.origen:libro.destino);
    if(puerto&&!Mundo.enclaves.includes(puerto))return {motivo:'Puerto desconocido.'};
    const a=t.nodos[lugar],precio=(a?a[bien+'Precio']:libro)[compra?'compra':'venta'];
    const motivo=a&&(a.cierre||(compra&&a[bien]<n?'Sin existencias':compra&&a.escasez&&bien==='grano'?'Reserva local':!compra&&a.plata<precio?'El comprador no tiene plata':''));
    const socio=lugar?nombre(lugar):'Mercado interior';
    const descripcion=socio+' · '+Math.abs(n)+' de '+bien+' por '+precio+' de plata.';
    const apoyo=bien==='grano'&&(compra?s.grano<Math.ceil(s.poblacion/3):s.grano+n<Math.ceil(s.poblacion/3))?
      (compra?{montana:3,llanura:-1}:{montana:-4,costa:2}):{};
    return {id,bien,n,lugar,precio,motivo:motivo||'',descripcion,apoyo,cambio:{[bien]:n,plata:compra?-precio:precio,...apoyo}};
  }
  function ejecutar(s,a){
    const o=cotizar(s,a.id,a.puerto);
    if(o){
      mover(s,o.lugar,o.bien,o.n,-o.cambio.plata);
      Senado.opinion(s,o.apoyo,o.n>0?'Trigo para las familias':'Exportación con reservas escasas');
    }
    if(a.id==='exaccion')m(s).inflacion=cap(m(s).inflacion+4,0,30);
  }
  function orden(s,tipo,id='',aplicar=false){
    const q=m(s),t=parte(s),r={ok:false,motivo:'',coste:{acciones:1},apoyo:{}};
    const no=msg=>{r.motivo=msg;return r};
    let hacer,bloqueo='',votar=false,trato=false,bando='costa';
    if(Object.hasOwn(leyes,tipo)){
      votar=true;r.texto=leyes[tipo];
      if(q.edicto)bloqueo='Hay una medida vigente hasta la estación '+q.edicto.fin+'.';
      if(tipo==='mutua'){
        r.efecto='Durante cuatro estaciones cubre 4 tramos por 2 de plata en cada cierre. Los armadores pagan las escoltas civiles.';
        r.apoyo={costa:5,llanura:-2,montana:1};
      }else if(tipo==='pan'){
        r.efecto='Cuatro cierres con 3 de grano y 1 de concordia por 4 de plata. Menor presión sobre los precios.';
        r.apoyo={costa:-3,montana:5,llanura:2};bando='montana';
      }else{
        r.efecto='Durante cuatro cierres recaudas de 5 a 8 de plata y pierdes 1 de concordia. El transporte se encarece y crece la inflación.';
        r.apoyo={costa:-5,montana:-2,llanura:5};bando='llanura';
      }
      hacer=()=>{q.edicto={tipo,fin:s.turno+3}};
    }else if(bienes.includes(tipo)){
      const p=t.nodos[id];if(!p||!Mundo.enclaves.includes(id))return no('Elige un puerto.');
      r.coste.plata=2;r.texto='Fletar desde '+nombre(id);r.apoyo={costa:3,llanura:tipo==='grano'?-2:1,montana:2};votar=true;
      r.efecto='Reserva tres entregas de '+(lote[tipo]/2)+' de '+tipo+' al precio de cada cierre. Los mercaderes buscan un desvío si falta la carga. Si no hay envío, no hay cobro.';
      if(q.flete)bloqueo='Ya tienes un flete contratado.';
      else if(p.cierre)bloqueo=p.cierre;
      else if(p[tipo]<lote[tipo]/2||tipo==='grano'&&p.escasez)bloqueo='No hay excedente para el primer envío.';
      else if(s.plata<2+Math.max(2,Math.ceil(p[tipo+'Precio'].compra/2)-1))bloqueo='No puedes cubrir el primer envío.';
      hacer=()=>{q.flete={id,bien:tipo,fin:s.turno+2}};
    }else if(tipo==='cancelar'){
      if(!q.flete)return no('No hay contrato.');
      r.texto='Rescindir el flete';r.coste={plata:2};r.apoyo={costa:-4};r.efecto='Cancelas los envíos pendientes y pagas una indemnización.';
      hacer=()=>{q.flete=null};
    }else if(tipo==='acopiar'){
      trato=true;r.texto='Apartar 14 de grano';r.coste.grano=14;r.apoyo={montana:-3,costa:2};
      r.efecto='Quedan fuera del reparto en un almacén privado. A partir de la próxima estación podrás venderlos o devolverlos al granero.';
      if(q.deposito)bloqueo='El almacén privado está ocupado.';
      hacer=()=>{q.deposito={t:s.turno,precio:t.libro.grano.venta};q.inflacion=cap(q.inflacion+2,0,30)};
    }else if(tipo==='soltar'||tipo==='liquidar'){
      if(!q.deposito)return no('No hay trigo en depósito.');
      trato=true;const vender=tipo==='liquidar',o=t.libro.grano;
      r.texto=vender?'Vender el depósito':'Abrir el almacén';r.apoyo=vender?{costa:3,montana:-4}:{montana:4,llanura:-1};
      r.efecto=vender?'Recibes '+o.venta+' de plata. Al apartarlo valía '+q.deposito.precio+'.':'Regresan 14 de grano al reparto. La inflación baja 3 puntos.';
      if(q.deposito.t>=s.turno)bloqueo='El depósito se abre la próxima estación.';
      hacer=()=>{
        if(vender){s.plata+=o.venta;mover(s,o.destino,'grano',-14,-o.venta)}
        else{s.grano+=14;q.inflacion=cap(q.inflacion-3,0,30)}
        q.deposito=null;
      };
    }else return no('Orden comercial desconocida.');
    if(votar){
      r.grupos=Senado.votacion(s,r.apoyo,bando,10);
      r.votos=r.grupos.reduce((n,g)=>n+g.votos,0);
    }
    const falta=Object.keys(r.coste).filter(k=>s[k]<r.coste[k]);
    const motivo=s.fin?'Terminó el mandato.':s.liga.expedicion?'Termina la expedición en curso.':bloqueo||
      (trato&&s.ultimoTrato===s.turno?'Ya hiciste un trato esta estación.':
      !trato&&q.ultima===s.turno?'Ya tomaste una medida comercial esta estación.':
      r.votos<16?'Faltan '+(16-r.votos)+' votos.':falta.length?'Falta '+falta.join(' y ')+'.':'');
    if(motivo)return no(motivo);
    r.ok=true;
    if(aplicar){
      for(const [k,n] of Object.entries(r.coste))s[k]-=n;
      for(const [k,n] of Object.entries(r.apoyo))s.apoyo[k]=cap(s.apoyo[k]+n);
      hacer();if(trato)s.ultimoTrato=s.turno;else q.ultima=s.turno;
      Senado.opinion(s,r.apoyo,r.texto);
      Senado.anotar(s,r.texto+' · '+(votar?r.votos+' votos. ':'')+r.efecto);
    }
    return r;
  }
  function validar(s,ok,nat){
    if(s.liga.mercado===undefined)s.liga.mercado=inicial();
    const q=m(s),lugar=id=>Mundo.enclaves.includes(id);
    ok(q&&q.v===1&&typeof q.modo==='string'&&Object.hasOwn(modos,q.modo)&&nat(q.inflacion,30)&&nat(q.ultima,s.turno));
    ok(q.plazas&&!Array.isArray(q.plazas)&&Object.keys(q.plazas).length===20);
    for(const id of Mundo.enclaves){
      const a=q.plazas[id];ok(a&&nat(a.onda,8)&&nat(a.piedra,100));
    }
    const e=q.edicto,h=q.flete,d=q.deposito,actual=s.turno+Number(!!s.fin);
    ok(e===null||e&&typeof e.tipo==='string'&&Object.hasOwn(leyes,e.tipo)&&nat(e.fin,s.turno+3)&&e.fin>=actual);
    ok(h===null||h&&lugar(h.id)&&bienes.includes(h.bien)&&nat(h.fin,s.turno+2)&&h.fin>=actual);
    ok(d===null||d&&nat(d.t,s.turno)&&d.t>0&&nat(d.precio,28)&&d.precio>0);
    ok(Array.isArray(q.historial)&&q.historial.length<=12);
    for(const [i,x] of q.historial.entries())ok(x&&x.t===actual-i-1&&x.t>0&&nat(x.grano,40)&&nat(x.piedra,40)&&nat(x.indice,30)&&nat(x.riesgo,4)&&(x.origen===null||lugar(x.origen))&&nat(x.precio,24));
  }
  function dificultad(s,id){
    if(!Object.hasOwn(modos,id)||typeof id!=='string'||s.fin||s.liga.expedicion||m(s).modo===id)return false;
    m(s).modo=id;Senado.anotar(s,'Presión comercial · '+modos[id]+'.');return true;
  }
  const activas=s=>s.liga.socios.filter(id=>s.liga.gobierno.villas[id].entregas>0).length;
  return {inicial,guardia,activas,parte,balance,cierre,cotizar,ejecutar,orden,validar,modos,leyes,dificultad};
})();
