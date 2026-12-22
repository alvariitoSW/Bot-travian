'use strict';
const $=id=>document.getElementById(id);
const P=globalThis.Polis, clave='aqvila.polis.calipolis.v1';
const recursos=['plata','grano','piedra','poblacion','concordia'];
const nombre={plata:'Plata',grano:'Grano',piedra:'Piedra',poblacion:'Habitantes',concordia:'Concordia',acciones:'Acciones',capacidad:'Plazas',reserva:'Almacén'};
const suelos={llano:'Llanura',costa:'Costa',fertil:'Suelo fértil',colina:'Colina'};
const obras=['casa','trigal','granero','olivar','cantera','taller','mercado','puerto','fuente','templo','teatro'];
const color={llanura:'#e9bf62',costa:'#65c5d5',montana:'#eb8870'};
const huella={
  acequias:['trigal','El agua corre por los bordes de los trigales.'],
  cabotaje:['puerto','Un mercante recorre la bahía mientras tengas puerto.'],
  deudas:['casa','Las familias levantan viviendas en los patios libres.'],
  tributo:['casa','Hay una vasija para el cobro a la puerta de cada casa.'],
  oficios:['taller','Los aprendices llevan carretas a talleres y canteras.'],
  liturgias:['agora','Los benefactores alzan estandartes dorados en el ágora.'],
  reparto:['agora','Se instala un puesto de reparto en el ágora.'],
  dionisias:['templo','Los teatros y templos se visten de rojo.']
};
const $ventana=$('ventana'),inspector=$('inspector');
let s=P.nueva(37),preparado=false,activo=null,obra='',capa=false,plegado=false,ley='',grupo='',
    vista='',memoria=true,mensajeInicial='',musica=false,instante,anterior=null,fotos={},efectoSonoro;
const html=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const signo=n=>n>0?'+'+n:String(n).replace('-','−');
const balance=n=>'<span class="'+(n>0?'bien':n<0?'mal':'neutro')+'">'+signo(n)+'</span>';
const sumas=(o,ceros=false)=>Object.keys(o).filter(k=>nombre[k]&&(o[k]||ceros)).map(k=>
  '<span class="importe" title="'+nombre[k]+'">'+recurso(k,19)+balance(o[k])+'<small>'+nombre[k]+'</small></span>').join('');
const lista=xs=>xs.filter(Boolean).map(x=>'<p class="nota">'+html(x)+'</p>').join('');
const recurso=(k,n=26)=>{
  const dibujo={
    plata:'<path fill="#8f958e" d="M3 16v5c0 3 6 6 13 6s13-3 13-6v-5"/><path d="M6 17v6m4-4v6m4-5v6m5-6v6m4-7v6m4-8v6" stroke="#525651"/><ellipse cx="16" cy="15" rx="13" ry="10" fill="#e1dfcb"/><ellipse cx="16" cy="15" rx="10" ry="7.5" stroke="#848776" fill="#b9bbaf"/><path d="M11 18l3-4-1-2 2-2 4 1 1 3-2 2v3Z" fill="#ffffec" stroke="#8f9086"/>',
    grano:'<path d="M6 30L23 5M8 26l-1-13M11 22l16-6M13 18l-1-13M16 14l14-6" fill="none" stroke="#cc8c40" stroke-width="2"/><path d="M19 11Q18 4 27 1Q27 10 19 11M16 15Q9 11 15 3Q19 7 16 15M17 16Q22 10 30 12Q26 18 17 16M12 21Q5 17 9 9Q14 14 12 21M13 22Q20 16 26 19Q21 25 13 22M8 26Q2 24 4 16Q10 19 8 26M9 27Q16 22 21 25Q17 30 9 27" fill="#f3c052"/>',
    piedra:'<path d="M2 19l11-6 10 6-10 8L2 25Z" fill="#aea295"/><path d="M13 27l9-8 8 2-1 5-10 4Z" fill="#7c817e"/><path d="M9 7l12-3 8 7-11 5Z" fill="#e1dbbe"/><path d="M9 7l9 9v8l-11-7Z" fill="#b4ad99"/><path d="M18 16l11-5-2 9-9 4Z" fill="#858883"/>',
    poblacion:'<g fill="#c98754"><circle cx="7" cy="11" r="4"/><circle cx="25" cy="11" r="4"/><path d="M1 24v-4q5-10 12 0v4Zm18 0v-4q8-10 12 0v4Z"/></g><circle cx="16" cy="8" r="5.5" fill="#ffdfa1"/><path d="M7 28v-6q1-8 9-8t9 8v6Z" fill="#f3c884"/><path d="M11 15l8 13m-4-13 7 13" stroke="#b57f43"/>',
    concordia:'<path d="M15 28Q0 21 6 8M17 28q15-7 9-20" stroke="#b8d39b" fill="none" stroke-width="2"/><path d="M8 17Q1 14 1 8Q7 9 8 17M10 22Q1 21 1 15Q8 16 10 22M13 26Q5 29 3 23L13 26M7 11Q4 5 10 2Q11 7 7 11M8 18Q6 10 12 9Q13 13 8 18M10 23Q8 16 14 16Q14 20 10 23M24 17Q31 14 31 8Q25 9 24 17M22 22Q31 21 31 15L22 22M19 26Q27 29 29 23L19 26M25 11Q28 5 22 2Q21 7 25 11M24 18Q26 10 20 9Q19 13 24 18M22 23Q24 16 18 16Q18 20 22 23" fill="#9fc789"/>',
    acciones:'<path d="M16 2l11 14-11 14L5 16Z" fill="#dfaa50"/><path d="M16 3v24l-9-11Z" fill="#ffde8a"/>'
  };
  return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 32 32" stroke="#45351d" stroke-width=".85" stroke-linejoin="round">'+dibujo[k==='capacidad'?'poblacion':k==='reserva'?'grano':k]+'</svg>';
};
Object.assign(trazos,{
  pico:'M3 6Q10 1 21 12L15 10L11 6ZM14 8L4 21L2 19L12 7M14 13L20 21L22 19L17 12',
  sol:'M12 6a6 6 0 1 0 .01 0M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M20 4L18 6M6 18L4 20',
  mas:'M5 12H19M12 5V19',menos:'M5 12H19',
  izq:'M4 6V12H10M4 12A8 8 0 1 1 6 18',der:'M20 6V12H14M20 12A8 8 0 1 0 18 18',
  plano:'M2 8L12 3L22 8L12 13ZM2 12L12 17L22 12M2 16L12 21L22 16',
  libro:'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21M6 9L9 10M6 13L9 14M15 10L18 9M15 14L18 13',
  pergamino:'M7 4h13q3 0 2 5h-5V6q0-2 3-2M17 8v10q0 3-3 3H4q-3 0-2-5h10q-1 5 2 5M5 16V7q0-3 3-3M8 8h6M8 12h6',
  llanura:'M2 20Q7 8 20 5Q17 19 6 17M3 21L15 10',costa:trazos.barco,montana:'M1 19L9 5L17 19ZM13 11L17 7L23 19H17',
  ampliar:'M8 3H3V8M16 3H21V8M8 21H3V16M16 21H21V16',
  arriba:'M5 16L12 8L19 16',abajo:'M5 8L12 16L19 8',
  alerta:'M12 2L1 21H23ZM12 9V14M12 17V18',flecha:'M3 12H21M15 6L21 12L15 18',
  ruinas:'M3 7H21M5 7L7 21H17L19 7M8 7L9 3H15L16 7M10 11V17M14 11V17'
});
const btn=(a,t,cl='',extra='')=>'<button type="button" class="'+cl+'" data-a="'+a+'" '+extra+'>'+t+'</button>';
const icono=(a,k,t,cl='')=>btn(a,ico(k,21),'icono '+cl,'aria-label="'+t+'" title="'+t+'"');
const principal=(a,t,ok=true)=>btn(a,t,'principal',ok?'':'disabled');
const pagar=(coste,acciones=true)=>Object.entries(coste).filter(([k,v])=>v&&(acciones||k!=='acciones')).map(([k,v])=>
  '<span class="precio '+(s[k]<v?'mal':'')+'" title="'+nombre[k]+'">'+recurso(k,17)+v+'</span>').join('');
const retrato=(k,cl='')=>'<img alt="" class="'+cl+'" src="'+fotos[k]+'">';
const fecha=t=>['Primavera','Verano','Otoño','Invierno'][(t-1)%4]+' · Año '+Math.ceil(t/4);
const art=(lugar)=>'style="--imagen:url('+arte[lugar]+')"';
const audio=new Audio();audio.loop=true;audio.volume=.28;
function guardar(){
  try{localStorage.setItem(clave,JSON.stringify(s));memoria=true}catch{memoria=false}
}
function tono(f=520){
  if(!musica||!window.AudioContext)return;
  efectoSonoro??=new AudioContext();
  const t=efectoSonoro.currentTime,vol=efectoSonoro.createGain(),o=efectoSonoro.createOscillator();
  o.type='sine';o.frequency.value=f;vol.gain.setValueAtTime(.052,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.32);
  o.connect(vol);vol.connect(efectoSonoro.destination);o.start();o.stop(t+.32);
}
function aviso(txt){
  clearTimeout(instante);
  $('aviso').hidden=false;$('aviso').textContent=txt;
  instante=setTimeout(()=>$('aviso').hidden=true,4200);
}
function modal(tipo,titulo,sub,contenido,imagen='',ancho=''){
  vista=tipo;$('pista').hidden=true;$('aviso').hidden=true;
  $ventana.className=ancho;
  $ventana.innerHTML='<div class="portada '+(imagen?'conFoto':'')+'" '+(imagen?art(imagen):'')+'>'+icono('salir','cerrar','Cerrar')+
    '<div class="ceja">'+sub+'</div><h2 id="titular">'+titulo+'</h2></div><div class="contenido">'+contenido+'</div>';
  if(!$ventana.open)$ventana.showModal();
  $ventana.scrollTop=0;
}
function cerrar(){vista='';$ventana.close()}
function cabeza(){
  const q=P.resumen(s);
  $('cabecera').innerHTML=btn('menu','<span class="sello">'+ico('buho',33)+'</span><span class="marca">Polis<small>AQVILA</small></span>','logo','aria-label="Polis · Menú"')+
    '<div class="recursos">'+recursos.map(k=>btn('balance',recurso(k,32)+'<span><small>'+nombre[k]+'</small><b>'+s[k]+(k==='poblacion'?'<i>/'+q.capacidad+'</i>':'')+'</b> '+balance(q.balance[k])+'</span>','stat','aria-label="'+nombre[k]+' '+s[k]+', balance '+signo(q.balance[k])+'"')).join('')+'</div>'+
    '<div class="util">'+icono('sonido',musica?'sonido':'mudo',musica?'Silenciar':'Activar música')+icono('ayuda','ayuda','Cómo jugar')+icono('menu','menu','Menú de partida')+'</div>';
}
function barra(){
  const q=P.resumen(s),e=P.evento(s),metas=q.objetivos.filter(o=>o.cumplido).length;
  $('izquierda').innerHTML=btn('metas','<span class="medallon">'+ico('sol',28)+'</span><span><b>'+q.estacion+'</b><small>Año '+q.anio+' · '+(s.libre?'Juego libre':'Estación '+s.turno+'/'+P.turnos)+'</small></span>'+ico('ir',15),'fecha cristal','aria-label="Ver objetivos del mandato"')+
    (e?btn('evento','<span class="insignia">'+ico('pergamino',22)+'</span><span><small>Petición ciudadana</small><b>'+e.nombre+'</b></span>'+ico('ir',16),'evento cristal'): '')+
    (s.promesas.length?s.promesas.map(p=>btn('pacto:'+p.id,ico(p.id,17)+'<span>'+P.edificios[p.edificio].nombre+' · '+(P.asamblea(s).grupos.find(g=>g.id===p.id).promesa.valor>p.base?'Cumplida':p.vence===s.turno?'Vence hoy':'Próxima estación')+'</span>','pacto cristal')).join(''):'');
  $('accesos').innerHTML=btn('asamblea',ico('voto',23)+'<span>Asamblea</span>','nav','aria-label="Asamblea"')+
    btn('comercio',ico('barco',23)+'<span>Comercio</span>','nav','aria-label="Comercio"')+
    btn('cronica',ico('libro',22)+'<span>Crónica</span>','nav','aria-label="Crónica"')+
    btn('metas',ico('bandera',20)+'<span>'+(s.libre?'Libre':metas+'/'+q.objetivos.length)+'</span>','nav meta','title="Objetivos" aria-label="Objetivos"');
  $('camara').innerHTML=icono('plano','plano','Ver los barrios',capa?'on':'')+icono('izq','izq','Girar a la izquierda (Q)')+icono('der','der','Girar a la derecha (E)')+icono('centro','centro','Centrar la ciudad')+icono('menos','menos','Alejar')+icono('mas','mas','Acercar');
  const obrasVisibles=obras.map(k=>{
    const ed=P.edificios[k];
    const c={...ed.coste};if(s.leyes.includes('liturgias'))c.plata-=5;
    return btn('obra:'+k,retrato(k)+'<b>'+ed.nombre+'</b><span>'+pagar(c)+'</span>','obra '+(obra===k?'elegida':''),'aria-label="'+ed.nombre+'" aria-pressed="'+(obra===k)+'"');
  }).join('');
  const desplazamiento=$('obras').querySelector('.catalogo')?.scrollLeft||0;
  $('obras').innerHTML='<div class="construccion">'+btn('plegar',ico('pico',19)+'Construir'+ico(plegado?'arriba':'abajo',14),'lengueta','aria-expanded="'+(!plegado)+'"')+
    '<div class="catalogo">'+obrasVisibles+'</div></div><div class="turno"><div class="acciones">'+
    [1,2,3].map(n=>'<i class="'+(s.acciones>=n?'lleno':'')+'"></i>').join('')+'<b>'+s.acciones+' '+(s.acciones===1?'acción':'acciones')+'</b></div>'+
    principal(s.fin?'fin':'pasar',(s.fin?'Ver desenlace':'Pasar estación')+ico('flecha',18))+'</div>';
  $('obras').querySelector('.catalogo').scrollLeft=desplazamiento;
  document.body.classList.toggle('plegado',plegado);
  $('ayudaObra').hidden=!(obra||capa)||activo!==null;
  if(obra)$('ayudaObra').innerHTML='<b>'+P.edificios[obra].nombre+'</b><span>Elige un solar verde</span>'+icono('cancelar','cerrar','Cancelar obra');
  else if(capa)$('ayudaObra').innerHTML='<span class="leyenda">Barrios · Pulsa una parcela</span>'+icono('plano','cerrar','Ocultar barrios');
}
function rotular(){
  const etiquetas=capa?[[14,'Los surcos','llanura'],[18,'La acrópolis','montana'],[63,'La rada','barco'],[45,'El Cerámico','casa']]:
    [[45,'Ágora','voto'],[s.mapa.find(p=>p.tipo==='puerto')?.id,'Puerto','barco']];
  $('rotulos').innerHTML=etiquetas.filter(([id])=>id!=null).map(([id,n,k])=>btn('solar:'+id,ico(k,14)+n,'rotulo','data-id="'+id+'"')).join('');
  $('rotulos').hidden=!!obra||activo!==null;
  ciudad.posicionar=()=>{
    for(const el of $('rotulos').children){
      const id=+el.dataset.id;
      const [x,y]=ciudad.pantalla(id,capa?.46:id===45?.84:.68);
      el.style.transform='translate('+Math.round(x-el.offsetWidth/2)+'px,'+Math.round(y-el.offsetHeight)+'px)';
      el.style.visibility=x<30||x>ciudad.w-30||y<85||y>ciudad.h-85?'hidden':'visible';
    }
  };
  ciudad.posicionar();
}
function pantalla(){
  cabeza();barra();rotular();
  const validos=new Set(obra?s.mapa.filter(p=>!p.tipo&&P.edificios[obra].terrenos.includes(p.terreno)).map(p=>p.id):[]);
  ciudad.marcar(activo,obra,validos,capa);
  ciudad.panel=activo!==null;
  document.body.classList.toggle('ficha',ciudad.panel);
  inspector.hidden=!ciudad.panel;
  if(ciudad.panel)ficha();
  $('pista').hidden=true;
}
function apuntar(id,x,y){
  const el=$('pista');
  if(id===null||!preparado||$ventana.open){el.hidden=true;return}
  const p=s.mapa[id],info=P.parcela(s,id);
  const a=obra?P.prever(s,{tipo:'construir',edificio:obra,id}):null;
  el.innerHTML='<b>'+info.nombre+' · '+suelos[p.terreno]+'</b><small>'+P.barrios[p.barrio].nombre+'</small>'+
    (a?(!a.ok?'<small class="mal">'+a.motivo+'</small>':sumas(a.cambio)):p.tipo?sumas(info.produccion):'');
  el.hidden=false;
  el.style.left=Math.max(8,Math.min(x+15,innerWidth-el.offsetWidth-8))+'px';
  el.style.top=Math.max(8,Math.min(y+16,innerHeight-el.offsetHeight-8))+'px';
}
function seleccionar(id){
  if(!preparado)return;
  if(id===null){cancelar();return}
  activo=id;
  if(s.mapa[id].tipo)obra='';
  ciudad.encuadrar(id);pantalla();
}
function cancelar(){
  activo=null;obra='';pantalla();
}
function previa(a,titulo){
  const v=P.prever(s,a);
  return '<div class="prevision"><div class="ceja">Cambio por estación</div><div class="cambios">'+(sumas(v.cambio)||'Sin variación')+'</div>'+
    lista(v.efectos)+'<div class="fila"><b>Coste</b><div>'+pagar(v.coste)+'</div></div>'+
    (v.motivo?'<p class="mal">'+v.motivo+'</p>':'')+principal('confirmar:'+a.tipo,titulo,v.ok)+'</div>';
}
function ficha(){
  const p=s.mapa[activo],k=p.tipo||obra,info=P.parcela(s,p.id);
  const cab='<div class="cabFicha">'+icono('cancelar','cerrar','Cerrar ficha')+'<div class="ceja">'+P.barrios[p.barrio].nombre+' · '+suelos[p.terreno]+'</div>'+
    '<h2>'+(k?P.edificios[k].nombre:'Solar libre')+'</h2></div>';
  let contenido='';
  if(k){
    const ed=P.edificios[k];
    contenido='<div class="fachada">'+retrato(k)+'<div><b>'+(p.tipo?'Nivel '+p.nivel:'Nueva obra')+'</b>'+
      (ed.faccion?'<span style="color:'+color[ed.faccion]+'">'+ico(ed.faccion,17)+P.facciones[ed.faccion].nombre+'</span>':'')+'</div></div><p>'+ed.descripcion+'</p>';
    if(p.tipo){
      contenido+='<div class="ceja">Aporte actual</div>'+lista(info.efectos);
      if(k==='agora')contenido+=principal('asamblea','Ir a la asamblea');
      else{
        if(p.nivel<3)contenido+=previa({tipo:'mejorar',id:p.id},'Mejorar a nivel '+(p.nivel+1));
        else contenido+='<p class="bien">Ha alcanzado el nivel máximo.</p>';
        contenido+=btn('demoler',ico('ruinas',16)+'Demoler','discreto peligro');
      }
    }else contenido+=previa({tipo:'construir',id:p.id,edificio:k},'Construir aquí')+btn('recoger','Elegir otro solar','discreto');
  }else{
    contenido='<p>'+info.descripcion+'</p><div class="ceja">Obras disponibles</div><div class="alternativas">'+
      obras.filter(t=>P.edificios[t].terrenos.includes(p.terreno)).map(t=>btn('obra:'+t,retrato(t)+'<span>'+P.edificios[t].nombre+'<small>'+pagar(P.prever(s,{tipo:'construir',edificio:t,id:p.id}).coste,false)+'</small></span>')).join('')+'</div>';
  }
  inspector.innerHTML=cab+'<div class="dentroFicha">'+contenido+'</div>';inspector.scrollTop=0;
}
function asamblea(){
  const a=P.asamblea(s);
  const l=a.leyes.find(o=>o.id===ley)||a.leyes.find(o=>!o.vigente);
  ley=l.id;
  const pre=P.prever(s,{tipo:'ley',id:ley});
  const leyes=a.leyes.map((o,i)=>(i%2===0?'<div class="ceja">'+o.ambito+'</div>':'')+
    btn('ley:'+o.id,'<span>'+o.nombre+'</span><b class="'+(o.vigente||o.votos>=a.mayoria?'bien':'')+'">'+(o.vigente?'Vigente':o.votos+' votos')+'</b>',o.id===ley?'actual':'','aria-pressed="'+(o.id===ley)+'"')).join('');
  const grupos=a.grupos.map(g=>btn('pacto:'+g.id,'<div class="fila">'+ico(g.id,22)+'<b>'+g.nombre+'</b><strong>'+g.apoyo+'%</strong></div>'+
    '<div class="barra"><i style="width:'+g.apoyo+'%"></i></div><div class="fila"><small>'+g.escanos+' escaños</small><span>'+(g.promesa.activa?(g.promesa.valor>=g.promesa.meta?'Cumplida':'En curso'):'Negociar')+ico('ir',14)+'</span></div>','grupo','style="--grupo:'+color[g.id]+'"')).join('');
  let escaños='';
  for(const g of a.grupos)escaños+='<div class="bancada" style="--grupo:'+color[g.id]+'">'+
    '<div>'+Array.from({length:g.escanos},(_,i)=>'<i class="'+(l.porGrupo[g.id]>i?'favor':'')+'"></i>').join('')+'</div><small>'+g.nombre+' · '+l.porGrupo[g.id]+'</small></div>';
  const voto='<article class="voto"><h3>'+l.nombre+'</h3><p>'+l.descripcion+'</p>'+
    (l.vigente?'<p class="bien">Esta ley está en vigor.</p><p>'+huella[ley][1]+'</p>'+
    (s.mapa.some(p=>p.tipo===huella[ley][0])?btn('verLey:'+ley,ico('vista')+'Ver en la ciudad','secundario'):''):
    '<div class="escanos">'+escaños+'</div><div class="fila"><b>'+l.votos+' de 30 votos</b><span>Mayoría con 16</span></div>'+
    '<div class="cambios">'+sumas(pre.cambio)+'</div>'+lista(l.efectos)+
    (pre.motivo?'<p class="alerta">'+pre.motivo+'</p>':'')+
    '<div class="fila"><span>'+pagar(pre.coste)+'</span>'+principal('votar','Votar la ley',pre.ok)+'</div>')+'</article>';
  modal('asamblea','La asamblea','Calípolis · '+s.leyes.length+(s.leyes.length===1?' ley':' leyes')+' en vigor',
    '<div class="grupos">'+grupos+'</div><div class="debate"><div class="leyes">'+leyes+'</div>'+voto+'</div>','asamblea','grande');
}
function pacto(id){
  grupo=id;
  const g=P.asamblea(s).grupos.find(g=>g.id===grupo);
  const p=g.promesa,q=P.prever(s,{tipo:'prometer',id});
  const fin=p.valor>=p.meta;
  modal('pacto',g.portavoz+' · '+g.oficio,g.nombre+' · '+g.escanos+' escaños · '+g.apoyo+'% de apoyo',
    '<blockquote>«'+g.voz+'»</blockquote><p>'+g.descripcion+'</p><div class="acuerdo">'+(p.edificio?retrato(p.edificio):'')+
    '<div><div class="ceja">'+(p.activa?fin?'Palabra cumplida':'Compromiso pendiente':'El pacto')+'</div><p>'+p.texto+'</p></div></div>'+
    lista(q.efectos)+(p.activa?(fin?'<p class="bien">La asamblea reconocerá tu obra al cierre.</p>':principal('buscar:'+p.edificio,'Localizar solares')):lista([q.motivo])+principal('prometer','Dar mi palabra',q.ok))+
    btn('asamblea','Volver a la asamblea','discreto'),id==='costa'?'puerto':id==='montana'?'consejo':'casa');
}
function evento(){
  const e=P.evento(s);if(!e)return;
  modal('evento',e.nombre,'Petición ciudadana · Sin coste de acción',
    '<blockquote>«'+e.texto+'»</blockquote><p class="autor">'+e.autor+'</p><div class="opciones">'+e.opciones.map(o=>{
      const v=P.prever(s,{tipo:'evento',id:o.id});
      return btn('resolver:'+o.id,'<b>'+o.nombre+'</b><p>'+o.descripcion+'</p><small>'+o.efectos.join(' · ')+'</small>'+lista([v.motivo]),'',v.ok?'':'disabled');
    }).join('')+'</div><p class="nota">Si dejas pasar la estación se aplicará «'+e.opciones.at(-1).nombre+'».</p>','agora');
}
function comercio(){
  modal('comercio','Comercio','El puerto · Un trato por estación',
    '<div class="fila"><span>Coste por trato</span><strong>'+pagar({acciones:1})+'</strong></div>'+
    '<div class="opciones tratos">'+P.comercio(s).map(o=>{
      const v=P.prever(s,{tipo:'comercio',id:o.id});
      return btn('tratar:'+o.id,'<b>'+o.nombre+'</b><p>'+o.descripcion+'</p>'+lista([v.motivo]),'',v.ok?'':'disabled');
    }).join('')+'</div>','puerto');
}
function metas(){
  return '<div class="objetivos">'+P.resumen(s).objetivos.map(o=>'<div><div class="fila"><b>'+o.nombre+'</b><strong class="'+(o.cumplido?'bien':'')+'">'+o.valor+' / '+o.meta+'</strong></div><div class="barra"><i style="width:'+Math.min(100,100*o.valor/o.meta)+'%"></i></div></div>').join('')+'</div>';
}
function mandato(){
  modal('metas',s.libre?'Gobierno libre':'El mandato','Calípolis · '+fecha(s.turno),
    '<p>'+(s.libre?'El gobierno ya no tiene fecha de cierre. Estas son las metas originales.':'Gobiernas Calípolis durante cuatro años. Cumple las cuatro metas al cerrar el último invierno para que la asamblea ratifique tu mandato.')+'</p>'+
    metas()+'<p class="nota">El apoyo se mide sobre 100. Con menos de 8 habitantes o sin concordia pierdes el mandato.</p>'+
    principal('asamblea','Ver los apoyos')+btn('ayuda','Cómo jugar','discreto'),'ciudad');
}
function cronica(){
  modal('cronica','Crónica de Calípolis','Pactos · '+s.cumplidas+' cumplidos · '+s.rotas+' rotos',
    '<ol class="historia">'+s.cronica.slice().reverse().map(n=>'<li><small>'+fecha(n.turno)+'</small><p>'+html(n.texto)+'</p></li>').join('')+'</ol>','consejo');
}
function informe(){
  const r=P.resumen(s);
  const fila=x=>'<tr><th>'+html(x.nombre)+'</th>'+recursos.map(k=>'<td>'+(x[k]?balance(x[k]):'·')+'</td>').join('')+'</tr>';
  modal('balance','Balance de la ciudad',fecha(s.turno)+' · Previsión de cierre',
    '<p>Se pueden guardar '+r.reserva+' de grano. Hay sitio para '+r.capacidad+' habitantes.</p><div class="cuentas"><table><thead><tr><th>Origen</th>'+
    recursos.map(k=>'<th title="'+nombre[k]+'">'+recurso(k,23)+'<small>'+nombre[k]+'</small></th>').join('')+'</tr></thead><tbody>'+
    r.detalle.map(fila).join('')+'</tbody><tfoot>'+fila({...r.balance,nombre:'Saldo'})+'</tfoot></table></div>'+
    lista(r.avisos)+btn('pasar','Revisar el cierre','discreto'),'','medio');
}
function pasar(){
  if(s.fin)return fin();
  const r=P.resumen(s),e=P.evento(s),ultimo=!s.libre&&s.turno===P.turnos;
  modal('pasar',ultimo?'Última estación':'Cierre de estación',fecha(s.turno),
    '<div class="resumen">'+recursos.map(k=>'<div>'+recurso(k,25)+'<small>'+nombre[k]+'</small><b>'+(s[k]+r.balance[k])+'</b>'+balance(r.balance[k])+'</div>').join('')+'</div>'+
    (s.acciones?'<p class="alerta">Te quedan '+s.acciones+(s.acciones===1?' acción sin usar.':' acciones sin usar.')+'</p>':'')+
    lista(r.avisos)+(e?btn('evento',ico('pergamino',18)+'Resolver «'+e.nombre+'»','secundario'):'')+
    (ultimo?metas():'')+principal('cerrarTurno',ultimo?'Terminar el mandato':'Avanzar a '+fecha(s.turno+1))+
    btn('balance','Consultar el balance','discreto'));
}
function fin(){
  const f=s.fin;
  modal('fin',html(f.titulo),'Fin del mandato · '+f.puntos+' puntos',
    '<p>'+html(f.texto)+'</p>'+metas()+'<p>'+s.cumplidas+(s.cumplidas===1?' pacto cumplido':' pactos cumplidos')+' · '+s.rotas+(s.rotas===1?' pacto roto':' pactos rotos')+'</p>'+
    principal('continuar','Seguir en juego libre')+btn('nueva','Fundar otra ciudad','discreto')+btn('cronica','Leer la crónica','discreto'),f.victoria?'ciudad':'tribunal');
}
function ayuda(){
  modal('ayuda','Cómo jugar','Polis · Ciudad y política',
    '<p>La asamblea de Calípolis te concede cuatro años. Al final del cuarto invierno tendrás que cumplir los cuatro objetivos del mandato.</p>'+
    '<h3>Empieza por el pan</h3><p>Responde a Mélita en «El precio del pan». No consume acciones y volverás a oír de ella. Después puedes pactar con la Llanura, sembrar un trigal junto al granero y votar las acequias.</p>'+
    '<h3>Tres acciones por estación</h3><p>Escoge una obra y pulsa un solar verde, o abre un edificio para mejorarlo. Las parcelas comparten ventajas con sus cuatro vecinas directas. Cada obra, mejora, demolición, ley o trato consume una acción.</p>'+
    '<h3>Construir también da poder</h3><p>Cada bando conserva cinco escaños. Los otros quince dependen de los niveles de sus edificios. Una ley necesita 16 votos. Negocia un pacto gratis por estación y construye lo prometido antes del plazo.</p>'+
    '<h3>Antes de pasar</h3><p>Pulsa un recurso para ver las cuentas. Prepara grano para el invierno y casas cerca del agua para atraer familias. Podrás revisar la previsión antes de cerrar.</p>'+
    '<p class="nota">Arrastra para recorrer el mapa. Acerca con la rueda o dos dedos. Usa Q y E para girar, las flechas para moverte, Espacio para revisar el cierre y Escape para volver.</p>'+
    principal('metas','Ver objetivos'),'ciudad');
}
function menu(){
  modal('menu','Polis','AQVILA · Calípolis',
    '<p>'+(memoria?'La partida se guarda automáticamente en este navegador.':'El navegador no permite guardar aquí. Descarga una copia para conservar tu partida.')+'</p>'+
    btn('sonido',ico(musica?'sonido':'mudo')+(musica?'Silenciar':'Activar música'),'secundario')+
    '<div class="opciones menu">'+btn('metas',ico('bandera')+'Objetivos del mandato')+btn('ayuda',ico('ayuda')+'Cómo jugar')+
    btn('guardar',ico('abajo')+'Descargar partida')+btn('cargar',ico('arriba')+'Importar partida')+
    btn('ampliar',ico('ampliar')+(document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'))+
    btn('creditos',ico('libro')+'Créditos y licencias')+btn('nueva',ico('volver')+'Nueva partida')+'</div>','ciudad');
}
function creditos(){
  modal('creditos','Créditos','AQVILA · Polis',
    '<p>Polis es una ficción inspirada en la ciudad y la política de AQVILA. Sus personajes, leyes y cifras son reglas de juego.</p>'+
    '<p>Modelos, animaciones y texturas de 0 A.D., © Wildfire Games, adaptados por AQVILA. Escenas pintadas y vela de la nave, Proyecto AQVILA. Este arte y sus adaptaciones se comparten bajo CC BY-SA 3.0.</p>'+
    '<p>Música de Matthew Pablo, «Woodland Fantasy», <a href="https://opengameart.org/content/woodland-fantasy" target="_blank" rel="noopener">OpenGameArt</a>. Versión en bucle y compresión de AQVILA, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>.</p>'+
    '<p>Three.js · MIT. Cinzel · SIL OFL 1.1.</p><details><summary>Licencias completas de los archivos de origen</summary><pre>'+html(licencias)+'</pre></details>');
}
function ejecutar(a){
  const r=P.hacer(s,a);
  if(!r.ok){aviso(r.motivo);return false}
  guardar();cerrar();
  if(['pasar','continuar','construir','mejorar','demoler','ley'].includes(a.tipo))ciudad.refrescar(s);
  const turno=a.tipo==='pasar';
  tono(turno?660:a.tipo==='ley'?780:480);
  activo=null;obra='';pantalla();
  if(s.fin)fin();
  else if(turno){
    const novedades=s.cronica.filter(n=>n.turno===s.turno-1&&/Pacto (roto|cumplido)|Faltaron|dejó sin pagar/.test(n.texto));
    aviso(fecha(s.turno)+(novedades.length?' · '+novedades.map(n=>n.texto).join(' '):' · Tres acciones disponibles'));
  }else if(a.tipo==='prometer'||a.tipo==='ley'){
    asamblea();
    $ventana.querySelector('.contenido').insertAdjacentHTML('afterbegin','<p class="bien noticia">'+html(r.texto)+'</p>');
  }else aviso(r.texto);
  return true;
}
function elegirObra(k){
  if(activo!==null&&s.mapa[activo].tipo)activo=null;
  plegado=false;obra=obra===k?'':k;
  capa=false;pantalla();
}
function accion(a){
  const [k,v]=a.split(':');
  if(['mas','menos','izq','der','centro'].includes(k)){ciudad.comando(k);return}
  switch(k){
    case 'salir':cerrar();break;
    case 'menu':menu();break;
    case 'sonido':
      if(musica){audio.pause();musica=false}
      else{audio.src=arte.musica;audio.play().catch(()=>{musica=false;cabeza();aviso('No se pudo iniciar la música.')});musica=true;tono()}
      cabeza();if($ventana.open)menu();break;
    case 'metas':mandato();break;
    case 'balance':informe();break;
    case 'cronica':cronica();break;
    case 'ayuda':ayuda();break;
    case 'creditos':creditos();break;
    case 'plano':capa=!capa;activo=null;obra='';pantalla();break;
    case 'plegar':plegado=!plegado;obra='';pantalla();break;
    case 'obra':elegirObra(v);break;
    case 'cancelar':cancelar();break;
    case 'recoger':activo=null;pantalla();break;
    case 'solar':seleccionar(+v);break;
    case 'confirmar':ejecutar({tipo:v,id:activo,edificio:obra});break;
    case 'demoler':{
      const r=P.prever(s,{tipo:'demoler',id:activo});
      modal('demoler','Demoler '+P.edificios[s.mapa[activo].tipo].nombre,'Obras públicas',
        '<p>Esta decisión libera el solar y consume una acción.</p><div class="cambios">'+sumas(r.cambio)+'</div>'+lista([...r.efectos,r.motivo])+principal('confirmar:demoler','Confirmar demolición',r.ok));
      break;
    }
    case 'asamblea':asamblea();break;
    case 'pacto':pacto(v);break;
    case 'buscar':cerrar();activo=null;obra='';elegirObra(v);break;
    case 'prometer':ejecutar({tipo:'prometer',id:grupo});break;
    case 'ley':ley=v;asamblea();break;
    case 'verLey':{
      const destino=s.mapa.find(p=>p.tipo===huella[v][0]);
      cerrar();cancelar();ciudad.encuadrar(destino.id,true);aviso(huella[v][1]);break;
    }
    case 'votar':ejecutar({tipo:'ley',id:ley});break;
    case 'evento':evento();break;
    case 'resolver':ejecutar({tipo:'evento',id:v});break;
    case 'comercio':comercio();break;
    case 'tratar':ejecutar({tipo:'comercio',id:v});break;
    case 'pasar':pasar();break;
    case 'cerrarTurno':ejecutar({tipo:'pasar'});break;
    case 'fin':fin();break;
    case 'continuar':ejecutar({tipo:'continuar'});break;
    case 'ampliar':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>aviso('Pantalla completa no disponible.'));cerrar();break;
    case 'guardar':{
      const enlace=document.createElement('a');
      enlace.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));
      enlace.download='Calipolis-estacion-'+s.turno+'.json';enlace.click();
      setTimeout(()=>URL.revokeObjectURL(enlace.href),15000);break;
    }
    case 'cargar':$('archivo').click();break;
    case 'nueva':anterior=P.nueva(crypto.getRandomValues(new Uint32Array(1))[0]);sustituir('Nueva partida');break;
    case 'reemplazar':guardarNueva();break;
  }
}
function sustituir(titulo){
  modal('sustituir',titulo,'Partida de Polis',
    '<p>'+fecha(anterior.turno)+' · '+anterior.poblacion+' habitantes</p><p>La partida actual se sustituirá en este navegador. Puedes descargar una copia antes de continuar.</p>'+
    btn('guardar','Descargar la partida actual','secundario')+principal('reemplazar','Sustituir y jugar'));
}
function guardarNueva(){
  if(!anterior)return;
  s=anterior;anterior=null;guardar();
  // La semilla también determina el relieve de los barrios. Se regeneran todos los objetos de escena.
  cerrar();ciudad.reiniciar(s);activo=null;obra='';ley='';capa=false;plegado=false;pantalla();if(s.fin)fin();
}
$('archivo').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  e.target.value='';
  try{
    if(f.size>1000000)throw Error();
    anterior=P.cargar(await f.text());sustituir('Importar partida');
  }catch{anterior=null;modal('error','Archivo incompatible','Partida de Polis','<p>No se pudo leer la partida. Se conserva la ciudad actual.</p>'+principal('cargar','Elegir otro archivo'))}
};
document.addEventListener('click',e=>{
  if(!preparado)return;
  const b=e.target.closest('button[data-a]');
  if(b&&!b.disabled){accion(b.dataset.a);return}
  if(e.target===$ventana){const r=$ventana.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cerrar()}
});
document.addEventListener('keydown',e=>{
  if(!preparado||$ventana.open||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
  if(k==='escape'){capa=false;cancelar();return}
  if(k===' '&&document.activeElement?.matches('button:focus-visible'))return;
  const atajos={q:'izq',e:'der','+':'mas','-':'menos',' ':'pasar',a:'asamblea',m:'plano',c:'comercio'};
  const delta={arrowup:[0,-46],arrowdown:[0,46],arrowleft:[-46,0],arrowright:[46,0]};
  if(delta[k]){e.preventDefault();ciudad.mover(...delta[k])}
  else if(atajos[k]){e.preventDefault();accion(atajos[k])}
});
let ciudad;
async function inicio(){
  try{
    const previo=localStorage.getItem(clave);
    if(previo){try{s=P.cargar(previo)}catch{mensajeInicial='La partida anterior es incompatible. Se abre una ciudad nueva.'}}
  }catch{memoria=false;mensajeInicial='Guardado local no disponible. Descarga tu partida desde el menú.'}
  try{
    ciudad=new Costa($('mapa'),seleccionar,apuntar);
    fotos=await ciudad.iniciar(s);
    preparado=true;pantalla();$('carga').hidden=true;
    document.body.dataset.listo='si';
    if(mensajeInicial)aviso(mensajeInicial);
    if(s.fin)fin();
  }catch(e){
    console.error(e);
    $('carga').innerHTML='<h1>Polis</h1><p>No se pudo iniciar la vista 3D. Abre el juego con WebGL 2 y la aceleración gráfica activados en Edge o Chrome.</p>';
  }
}
inicio();
