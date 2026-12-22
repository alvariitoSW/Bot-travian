import {nueva,CLAVE,FLETE,distritos,tratos,balance,validar,ratificar,volver,desenlace} from './polis.js';
import {ico,aire,audio,recurso} from './arte.js';
import {abrirPaso} from './mando.js';
import {desplegar} from './despliegue.js';
import {configuracion} from '../batalla/reglas.js';
import {TROPAS} from '../batalla/tropas.js';
import {guardiaNocturna} from './escolta.js';

const $=id=>document.getElementById(id), panel=$('panel'), dialogo=$('dialogo'), sonido=audio();
const noche=(new URLSearchParams(location.search).get('reto')||document.body.dataset.reto)==='noche';
const clave=noche?'aqvila-noche-v1':CLAVE;
const empezar=opciones=>(noche?guardiaNocturna:nueva)(1+Math.floor(Math.random()*99999),opciones);
if(noche)document.title='Batallas del Ática · AQVILA';
let repeticion=false;
let s=empezar(),batalla=null,memoria=true,tiempoAviso,imagen='',enBarrio=false;
try{const previa=JSON.parse(localStorage.getItem(clave));if(validar(previa)&&!!previa.noche===noche)s=previa;}catch{memoria=false;}
function guardar(){
  try{localStorage.setItem(clave,JSON.stringify(s));memoria=true;}
  catch{memoria=false;}
  document.body.classList.toggle('sin-memoria',!memoria);
}
function aviso(msg){
  $('aviso').hidden=false;$('aviso').textContent=msg;clearTimeout(tiempoAviso);
  tiempoAviso=setTimeout(()=>$('aviso').hidden=true,3200);
}
function modal(titulo,contenido){
  dialogo.innerHTML=`<button class="icono cerrar" data-a="cancelar" aria-label="Cerrar">${ico('cerrar')}</button><span class="rubrica">AQVILA · Atenas</span><h2>${titulo}</h2>${contenido}`;
  if(!dialogo.open)dialogo.showModal();
}
const boton=(a,txt,i='ir',disabled=false,extra='')=>`<button class="principal ${extra}" data-a="${a}" ${disabled?'disabled':''}>${txt}${ico(i)}</button>`;
const icono=(a,n,i)=>`<button class="icono" data-a="${a}" title="${n}" aria-label="${n}">${ico(i)}</button>`;
const opcion=(a,n,d,on,coste=0,disabled=false)=>`<button class="opcion ${on?'elegida':''}" data-a="${a}" aria-pressed="${on}" ${disabled?'disabled':''}><span class="marca">${on?ico('si',16):''}</span><span><b>${n}</b><small>${d}</small></span>${coste?`<strong>${ico('moneda',16)}${coste}</strong>`:''}</button>`;
const cifra=(i,x,n)=>`<span class="dato" title="${n}">${ico(i)}<b>${x}</b><small>${n}</small></span>`;
function cabecera(){
  const b=balance(s),fin=s.fase==='final'?desenlace(s,s.fallo,s.ayuda):null;
  $('cabecera').innerHTML=`<button class="firma" data-a="menu" aria-label="Menú de Atenas">${ico('buho',34)}<span>AQVILA</span></button>
    <div class="recursos">${cifra('grano',(fin?.pan??b.pan)+' d','Pan')}${cifra('moneda',fin?.saldo??b.tesoro,'Dracmas')}${cifra('voto',(fin?.confianza??b.votos)+'/30','Apoyos')}</div>
    <div class="herr">${icono('audio',sonido.activo()?'Silenciar':'Activar sonido',sonido.activo()?'sonido':'mudo')}${icono('menu','Menú','menu')}</div>`;
}
function fondo(id,lugar,titulo){
  if(id!==imagen){
    imagen=id;$('pintura').src=recurso('assets/politeia/escena-'+id+'.webp');$('aire').dataset.tipo=id;
    $('pintura').alt=lugar;$('pintura').style.objectPosition=id==='ciudad'?'50% var(--cerro,29%)':id==='puerto'?'50% 60%':'50% 65%';
  }
  $('rotulo').innerHTML=`<div class="estacion">${lugar}</div><h1>${titulo}</h1>`;
  $('lugares').innerHTML='';
}
const cap=(n,txt,atras='')=>`<div class="cap">${atras?icono(atras,'Volver','atras'):''}<span>${n} &nbsp; / &nbsp; ${txt}</span><i></i></div>`;
const pie=(msg,txt)=>`<footer><small>${msg}</small>${txt}</footer>`;
function ciudad(){
  const d=distritos[s.zona],b=balance(s),ds=Object.entries(distritos);
  if(enBarrio){
    fondo(s.zona==='guardia'?'consejo':s.zona,s.zona==='guardia'?'Consejo de guerra':d.n,d.titulo);
    $('lugares').innerHTML=`<button class="mapa" data-a="mapa">${ico('atras',18)}Vista de Atenas</button>`;
  }else{
    fondo('ciudad','Ática · Otoño','El precio del pan');
    $('lugares').innerHTML=ds.map(([k,o])=>`<button class="sitio ${k} ${s.zona===k?'activo':''}" data-a="zona:${k}">${ico(o.i,17)}${o.n}</button>`).join('');
  }
  return cap('I','La ciudad')+`<h2>Atenas necesita trigo</h2><p>Doce carros esperan en el puerto. Los saqueadores han cortado el paso. Prepara la ciudad antes de pedir el voto de la Asamblea.</p>
    <nav>${ds.map(([k,o])=>`<button data-a="zona:${k}" aria-pressed="${s.zona===k}">${ico(o.i,18)}${o.n}</button>`).join('')}</nav>
    <blockquote>${d.voz}<cite>${d.autor}</cite></blockquote>
    <div class="lista">${d.opciones.map(([id,n,t,c])=>opcion('elige:'+id,n,t,s[s.zona]===id,c,balance({...s,[s.zona]:id}).tesoro<0)).join('')}</div>`
    +pie(b.hombres+' hombres · '+b.duracion+' s de escolta · '+b.votos+' apoyos',boton('asamblea','Ir a la Asamblea'));
}
function votos(n){
  let puntos='';
  for(const [radio,total] of [[48,7],[66,10],[84,13]]){
    for(let i=0;i<total;i++){
      const a=i*Math.PI/(total-1),lado=+(radio*Math.cos(a)).toFixed(2);
      const idx=(radio===48?0:radio===66?7:17)+i;
      puntos+=`<circle cx="${98-lado}" cy="${92-radio*Math.sin(a)}" r="5.6" class="${idx<n?'apoyo':''}"/>`;
    }
  }
  return `<svg class="hemiciclo" viewBox="0 0 196 104" aria-label="${n} votos de 30" role="img">${puntos}<text x="98" y="87" text-anchor="middle">${n}</text></svg>`;
}
function asamblea(){
  const b=balance(s),mar=s.via==='mar';
  fondo('asamblea','La colina de la Pnyx','La Asamblea');
  const aviso=mar&&!s.pactos.includes('filon')?'La ruta por mar exige el acuerdo de Filón.':b.votos<16?(b.votos===15?'Te falta un voto.':'Te faltan '+(16-b.votos)+' votos.')+' Negocia un pacto.':'Mayoría alcanzada · '+b.votos+' de 30 votos';
  return cap('II','La Asamblea','ciudad')+`<h2>¿Por tierra o por mar?</h2>
    <nav class="rutas"><button data-a="via:tierra" aria-pressed="${!mar}">${ico('lanzas')}Escolta</button><button data-a="via:mar" aria-pressed="${mar}">${ico('barco')}Por mar</button></nav>
    <div class="votos">${votos(b.votos)}<div><b>${b.votos>=16?'Tienes mayoría':'Necesitas 16 votos'}</b><small>${mar?'Evitas la batalla. Llegarán '+b.carga+' carros de trigo a la ciudad.':'Defiende el paso durante '+b.duracion+' s con '+b.hombres+' hombres.'}</small></div></div>
    ${mar?`<nav class="rutas flete" aria-label="Pago del transporte a Filón">
      <button data-a="flete:grano" aria-pressed="${s.flete==='grano'}">${ico('grano',17)}Ceder 3 carros</button>
      <button data-a="flete:plata" aria-pressed="${s.flete==='plata'}" ${s.flete!=='plata'&&b.tesoro<FLETE?'disabled':''}>${ico('moneda',17)}Pagar ${FLETE} dracmas</button>
    </nav>`:''}
    <div class="lista">${Object.entries(tratos).map(([k,t])=>opcion('pacto:'+k,t.n+' · +'+t.votos,t.promesa+(k==='filon'?' durante '+b.plazo+(b.plazo===1?' estación.':' estaciones.'):k==='demos'?' por 35 dracmas al volver.':' ahora.'),s.pactos.includes(k),t.coste,!s.pactos.includes(k)&&b.tesoro<(t.coste||0))).join('')}</div>`
    +pie(aviso,boton('votar',mar?'Votar el acuerdo naval':'Votar la escolta',mar?'barco':'lanzas',!b.aprobado));
}
function mar(){
  const b=balance(s);
  fondo('puerto','El Pireo · Amanecer','Los barcos de Filón');
  return cap('III','La travesía')+`<h2>La palabra dada</h2><p>Las naves rodean el paso al amparo de la noche. La guardia vuelve sin combatir. ${s.flete==='grano'?'Filón se cobra tres carros por el viaje. Quedan nueve para Atenas.':'Has pagado el viaje con plata. Los doce carros llegan a salvo.'}</p>
    <blockquote>«Te conseguí los votos y el pan. Ahora cumple lo que prometiste».<cite>Filón, armador</cite></blockquote>
    <h3>Los mercaderes protestan</h3><p>Los comerciantes quieren que anules la concesión de las tasas. Solo puedes complacer a un bando.</p>${concesion(b)}`+
    pie('La decisión quedará registrada en el ágora.',boton('desembarco','Repartir el trigo','grano',!s.fallo));
}
function concesion(b){
  return `<div class="lista">${opcion('fallo:cumplir','Cumplir el pacto','Filón cobrará '+20*b.plazo+' dracmas de los próximos ingresos.',s.fallo==='cumplir')}${opcion('fallo:romper','Recuperar las tasas','Filón te llevará a juicio y perderás seis apoyos.',s.fallo==='romper')}</div>`;
}
const causas={mar:'Los barcos llegan a puerto',cruzan:'El último carro está a salvo',rota:'La línea se ha roto',retirada:'La escolta se retira',huida:'Los saqueadores huyen'};
const repetir=()=>s.turno>0&&s.via==='tierra'?boton('repetir','Ver la repetición','play',false,'secundario'):'';
function parteNocturno(){
  const r=s.resultado;
  const cfg=configuracion(s);
  if(cfg.duelo){
    fondo('santuario','El Ática · Duelo',cfg.nombre);
    return cap('I','Combate singular')+`<h2>${r.empate?'Empate':r.victoria?'Victoria':r.motivo==='retirada'?'Retirada':'Derrota'}</h2>
      <p>${TROPAS[cfg.propios].nombre} contra ${TROPAS[cfg.rival].nombre} · ${r.segundos} s</p>
      <div class="cifras">${cifra('lanzas',r.golpes,'Aciertos')}${cifra('escudo',r.paradas,'Paradas')}${cifra('cura',r.objetivo+' %','Tu vida')}</div>
      <blockquote>${r.motivo==='caida'?(r.victoria?'Tu último golpe ha decidido el duelo.':'Tu rival ha encontrado un hueco en la guardia.'):r.motivo==='retirada'?'Has abandonado el duelo.':'Se ha agotado el tiempo.'} Vida del rival · ${r.rival} %</blockquote>
      <div class="lista">${boton('nuevo','Revancha','volver')}${repetir()}${boton('preparar','Elegir batalla y tropas','lanzas',false,'secundario')}
      <a class="enlace" href="?reto=atenas">Jugar el capítulo de Atenas</a>${window.AQ_PORTATIL?'':'<a class="enlace" href="index.html">Volver a AQVILA</a>'}</div>`;
  }
  if(!cfg.convoy){
    fondo('ciudad','El Ática · '+cfg.tipo,cfg.nombre);
    const causa=({rota:'Se ha roto tu formación',retirada:'Has ordenado la retirada',tiempo:'Se agotó el tiempo',meta:'Has alcanzado el objetivo',huida:'El rival se ha retirado'})[r.motivo];
    return cap('I',cfg.nombre)+`<h2>${r.victoria?'Victoria':'Derrota'}</h2><p>${causa} a los ${r.segundos} s.</p>
      <div class="cifras">${cifra('bandera',Math.min(cfg.meta,r.objetivo).toFixed(1),cfg.modo==='ruptura'?'Metros':'Segundos')}${cifra('escudo',r.caidos,'Caídos')}${cifra('lanzas',r.rivales,'Bajas rivales')}</div>
      <blockquote>${TROPAS[cfg.propios].nombre} contra ${TROPAS[cfg.rival].nombre}. ${r.heridos} heridos en tus filas.</blockquote>
      <div class="lista">${boton('preparar','Elegir batalla y tropas','lanzas')}${repetir()}${boton('nuevo','Revancha','volver',false,'secundario')}
      <a class="enlace" href="?reto=atenas">Jugar el capítulo de Atenas</a>${window.AQ_PORTATIL?'':'<a class="enlace" href="index.html">Volver a AQVILA</a>'}</div>`;
  }
  fondo('puerto','El Pireo · Amanecer','La noche de las flechas');
  return cap('I','Parte de batalla')+`<h2>${causas[r.motivo]}</h2>
    <div class="cifras">${cifra('carro',r.carros+'/12','Carros')}${cifra('cura',r.heridos,'Heridos')}${cifra('escudo',r.caidos,'Caídos')}</div>
    <blockquote>${r.carros===12?'«El puerto ya distingue las antorchas. Los doce han cruzado».':r.carros?'«Hemos rescatado parte del trigo. El resto del convoy quedó atrás».':'«Los hombres han vuelto sin el trigo. Volveremos a intentarlo».'
    }<cite>Lisias, estratego</cite></blockquote>
    <p>${r.segundos} s de resistencia · Descargas bloqueadas ${r.paradas}/${r.salvas}</p>
    <div class="lista">${boton('preparar','Elegir batalla y tropas','lanzas')}${repetir()}${boton('nuevo','Revancha','volver',false,'secundario')}
    <a class="enlace" href="?reto=atenas">Jugar el capítulo de Atenas</a>${window.AQ_PORTATIL?'':'<a class="enlace" href="index.html">Volver a AQVILA</a>'}</div>`;
}
function regreso(){
  const r=s.resultado,b=balance(s),filon=s.pactos.includes('filon')&&s.via==='tierra';
  fondo('agora','Atenas · Al día siguiente','El regreso');
  return cap('IV','El ágora')+`<h2>${causas[r.motivo]}</h2><div class="cifras">${cifra('carro',r.carros+'/12','Carros')}${cifra('cura',r.heridos,'Heridos')}${cifra('escudo',r.caidos,'Caídos')}</div>
    <p>${r.carros===12?'Hay pan en todos los barrios.':s.via==='mar'?'Tras pagar el viaje con trigo, quedan nueve días más de pan.':'Cada carro aporta un día de pan. '+(r.carros===11?'Se ha perdido un carro':'Se han perdido '+(12-r.carros))+' en el paso.'} ${s.pactos.includes('demos')?'Prometiste ayuda a las familias. Si les fallas perderás cuatro apoyos.':'Los vecinos te piden que decidas cómo gastar el tesoro.'}</p>
    ${filon?'<h3>El pacto con Filón</h3>'+concesion(b):''}
    <h3>Los fondos de la ciudad</h3><div class="lista">
    ${opcion('ayuda:familias','Ayudar a las familias',r.heridos?'Cuidados para hasta 16 heridos y dos apoyos más.':'Un jornal para los muelles y dos apoyos más.',s.ayuda==='familias',35,b.tesoro<35)}
    ${opcion('ayuda:pan','Comprar más trigo','Dos días adicionales de pan.',s.ayuda==='pan',25,b.tesoro<25)}
    ${opcion('ayuda:guardar','Conservar el tesoro','Reservar los fondos para el invierno.',s.ayuda==='guardar')}</div>`
    +pie(s.ayuda?'Quedarán '+desenlace(s,s.fallo,s.ayuda).saldo+' dracmas.':'Elige el destino del tesoro.',boton('final','Cerrar la estación','si',!s.ayuda||filon&&!s.fallo));
}
function final(){
  const d=desenlace(s,s.fallo,s.ayuda),r=s.resultado;
  fondo(d.rompe?'tribunal':d.pan>=10?'ciudad':'casa','Atenas · Invierno','El precio del pan');
  return cap('V','Crónica de la ciudad')+`<h2>${d.titulo}</h2><p>${d.futuro}</p>
    <div class="cifras">${cifra('grano',d.pan+' d','Pan')}${cifra('moneda',d.saldo,'Tesoro')}${cifra('voto',d.confianza+'/30','Apoyos')}</div>
    <div class="cronica"><p>${ico('carro')}<span>${r.carros===1?'Un carro salvado':r.carros+' carros salvados'} por ${s.via==='mar'?'mar':'tierra'}. ${r.caidos?r.caidos+' caídos. ':'Todos los hombres han vuelto. '}${d.heridos?'Quedan '+d.heridos+' heridos por atender.':''}</span></p>
    ${d.textos.map(t=>`<p>${ico('voto')}<span>${t}</span></p>`).join('')}</div>`
    +pie('Fin del capítulo · Tus otras partidas siguen intactas.',`<div class="lista">${repetir()}${boton('reiniciar','Jugar de nuevo','volver')}</div>`);
}
function pintar(arriba=true){
  guardar();
  const enPaso=s.fase==='paso'||repeticion;
  $('historia').hidden=enPaso;$('cabecera').hidden=enPaso;$('campo').hidden=!enPaso;
  if(enPaso){
    sonido.musica('batalla');
    if(!batalla)batalla=abrirPaso($('campo'),s,sonido,guardar,res=>{
      batalla=null;
      if(repeticion){repeticion=false;pintar();return;}
      volver(s,res);pintar();sonido.fx((res.victoria??res.carros>=10)?'aclamacion1':'cuerno2');
    },menu,aviso,repeticion);
    return;
  }
  sonido.musica(noche?((s.resultado.victoria??s.resultado.carros===12)?'victoria':'derrota'):s.fase==='final'?(balance(s).pan>=10?'victoria':'derrota'):'ciudad');
  cabecera();
  if(noche)$('cabecera').querySelector('.recursos').textContent='El paso del Ática';
  const y=panel.scrollTop;
  panel.innerHTML=noche?parteNocturno():({ciudad,asamblea,mar,regreso,final}[s.fase])();
  panel.scrollTop=arriba?0:y;
  if(arriba)window.scrollTo(0,0);
}
function menu(){
  batalla?.pausar();
  modal(noche?configuracion(s).nombre:'El precio del pan',`<p>Capítulo ficticio de Atenas. ${memoria?'La partida se guarda aquí, separada de tu campaña.':'El almacenamiento está bloqueado. La partida dura hasta cerrar la página.'}</p>
   <div class="lista">${boton('cancelar','Seguir jugando','play')}${boton('audio',sonido.activo()?'Silenciar':'Activar sonido','sonido',false,'secundario')}${boton('creditos','Arte y créditos','buho',false,'secundario')}
   ${boton('reiniciar','Empezar de nuevo','volver',false,'secundario')}
   <a class="enlace" href="?reto=${noche?'atenas':'noche'}">${noche?'Ir a la ciudad de Atenas':'Batallas del Ática'}</a>
   ${window.AQ_PORTATIL?'':'<a class="enlace" href="index.html">Volver a AQVILA</a>'}</div>`);
}
document.addEventListener('click',ev=>{
  const btn=ev.target.closest('[data-a]');if(!btn||btn.disabled)return;
  const [a,k]=btn.dataset.a.split(':');
  switch(a){
    case 'menu':menu();return;
    case 'cancelar':dialogo.close();return;
    case 'audio':sonido.alternar();if(dialogo.open)menu();else cabecera();return;
    case 'creditos':modal('Arte y créditos',`<p>Historia y reglas ficticias. Atenas y las ocho escenas de Politeia, arte de AQVILA, CC BY-SA 3.0. Cinzel, SIL OFL. Three.js, MIT.</p><p>Escenario y objetos de 0 A.D., Wildfire Games, CC BY-SA 3.0. Soldados de AQVILA sobre MakeHuman. Datos de movimiento de la CMU Graphics Lab Motion Capture Database, NSF EIA-0196217. Música y efectos según los créditos incluidos.</p><div id="licencias"></div>${boton('menu','Volver','atras')}`);
      for(const tema of ['politeia','static','units','soldados','musica','sonido','fuentes']){
        const details=document.createElement('details');details.innerHTML='<summary>'+tema+'</summary><pre></pre>';$('licencias').append(details);
        fetch('assets/'+tema+'/LICENSE.txt').then(r=>r.text()).then(t=>details.lastElementChild.textContent=t).catch(()=>{});
      }return;
    case 'preparar':
      if(!noche||repeticion)return;
      batalla?.pausar();
      desplegar(s,modal,dialogo,seleccion=>{
        dialogo.close();batalla?.cerrar();batalla=null;
        s=empezar(seleccion);pintar();
      });return;
    case 'repetir':repeticion=true;break;
    case 'reiniciar':modal(noche?'¿Reiniciar el desafío?':'¿Volver al otoño?',`<p>Se reemplazará únicamente esta partida. Tu campaña de AQVILA no se toca.</p>${boton('nuevo','Empezar de nuevo','volver')}${boton('cancelar','Cancelar','atras',false,'secundario')}`);return;
    case 'nuevo':dialogo.close();batalla?.cerrar();batalla=null;enBarrio=false;repeticion=false;s=empezar(s);break;
    case 'mapa':enBarrio=false;break;
    case 'zona':enBarrio=true;s.zona=k;break;
    case 'elige':s[s.zona]=k;sonido.fx('madera1',.16);break;
    case 'asamblea':s.fase='asamblea';break;
    case 'ciudad':enBarrio=false;s.fase='ciudad';s.pactos=[];s.via='tierra';break;
    case 'via':s.via=k;if(balance(s).tesoro<0)s.flete='grano';break;
    case 'flete':s.flete=k;break;
    case 'pacto':s.pactos=s.pactos.includes(k)?s.pactos.filter(x=>x!==k):[...s.pactos,k];sonido.fx('madera1',.2);break;
    case 'votar':{
      const b=balance(s);if(!b.aprobado)return;
      const deuda=s.pactos.includes('demos')&&b.tesoro<35;
      const acuerdo=s.via==='mar'?'Filón llevará '+b.carga+' carros a Atenas. El viaje cuesta '+(s.flete==='grano'?'tres carros de trigo.':FLETE+' dracmas.'):'Tendrás '+b.hombres+' hombres para proteger doce carros durante '+b.duracion+' segundos.';
      modal(b.votos+' votos a favor',`<p>${acuerdo}</p><p>${s.pactos.includes('filon')?'Filón reclama las tasas durante '+b.plazo+(b.plazo===1?' estación. ':' estaciones. '):''}${s.pactos.includes('demos')?'Las familias esperan 35 dracmas. ':''}${deuda?'El tesoro no alcanza para cumplir esa promesa.':''}</p>${boton('ratifica',s.via==='mar'?'Zarpar':'Ir al paso',s.via==='mar'?'barco':'lanzas')}${boton('cancelar','Revisar pactos','atras',false,'secundario')}`);return;}
    case 'ratifica':dialogo.close();ratificar(s);break;
    case 'fallo':s.fallo=k;break;
    case 'desembarco':volver(s);break;
    case 'ayuda':s.ayuda=k;break;
    case 'final':s.fase='final';break;
    default:return;
  }
  pintar(!['elige','pacto','via','flete','fallo','ayuda'].includes(a));
  if(a==='zona')panel.querySelector('nav')?.scrollIntoView({block:'nearest'});
});
window.addEventListener('pagehide',guardar);
document.addEventListener('visibilitychange',()=>{if(document.hidden){batalla?.pausar();guardar();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialogo.open&&!batalla){e.preventDefault();menu();}});
aire($('aire'));pintar();
if(!memoria)aviso('Sin almacenamiento disponible. No cierres la página para conservar tu partida.');
