import {ico} from './arte.js';
import {escolta,HZ,LIMITE} from './escolta.js';
const nombres=['General','A pie','Convoy','Cine'];
const alas={izq:'Izquierda',centro:'Centro',der:'Derecha'};
const control=(id,i,n,k='')=>`<button data-orden="${id}" aria-label="${n}" title="${n}${k?' ('+k+')':''}">${ico(i,21)}<span>${n}</span></button>`;
const sector=(id,n)=>`<button data-orden="${id}" aria-pressed="false"><span>${n}</span><i></i></button>`;
export function abrirPaso(root,s,sonido,guardar,terminar,menu,aviso,repetir=false){
  const e=escolta(s,repetir),{cfg}=e,hab=e.a.habilidad,guia=cfg.convoy,duelo=cfg.duelo;
  const camaras=nombres.slice(),unidad=cfg.modo==='ruptura'?'m':'s';
  if(!guia)camaras[2]='Cenital';
  root.className=(duelo?'singular ':'')+(e.noche?'nocturna ':'')+(repetir?'pelicula':'');
  let pausa=true,velocidad=1,vista=repetir||s.noche?3:0,giro=0,zoom=1,acum=0,ultimo=0,cerrado=false,renderer=null,raf=0,refrescar=true,manual=false;
  const abort=new AbortController(),opc={signal:abort.signal};
  root.innerHTML=`<canvas id="frente" aria-label="Paso del Ática. Arrastra para girar la cámara."></canvas>
    <div class="bat-cab">
      ${control('pausa','pausa','Pausa','Espacio')}
      <div id="convoy"><div>${ico(guia?'carro':'bandera',18)}<b id="num"></b><span id="reloj"></span></div><div class="progreso"></div></div>
      <div id="vigor"><div>${ico('escudo',16)}<span id="frontera"></span></div><div class="aliento"><i></i></div></div>
      <div class="grupo">${control('vista','vista',camaras[vista],'C')}<button data-orden="vel" title="Velocidad">×1</button>${control('audio',sonido.activo()?'sonido':'mudo','Sonido')}${control('menu','menu','Menú')}</div>
    </div>
    <button id="pantalla" data-orden="limpio" aria-label="Ocultar mandos" title="Ocultar mandos (H)">${ico('centro',21)}</button>
    <div id="hazana" aria-live="polite"></div>
    ${repetir?'<button id="fin-repeticion" data-orden="salir">Finalizar repetición</button>':''}
    <div class="bat-pie">
      <div class="alerta" id="parte" role="status"></div>
      ${duelo?`<div id="ordenes">${control('parar','escudo','Parar','A')}${control('golpear','lanzas','Atacar','E')}${control('retirada','bandera','Retirada')}</div>`:`
      <div id="alas" aria-label="Reforzar sector">${sector('izq','Izquierda')}${sector('centro','Centro')}${sector('der','Derecha')}</div>
      <div id="ordenes">
      ${control('resistir','escudo','Resistir','A')}${control('empujar','carga','Empujar','E')}${control('escudos','lanzas',hab.nombre,'F')}${s.guardia!=='solos'?control('reserva','relevo','Relevar','R'):''}${control('retirada','bandera','Retirada')}
      </div>`}
    </div>
    <div id="pausa-capa"><section><div class="rubrica">${repetir?'Repetición':s.noche?cfg.tipo:'III'} &nbsp; / &nbsp; El paso del Ática</div><h2>${s.noche?cfg.nombre:'Protege los doce carros'}</h2>
      ${s.noche?`<div class="contienda"><span>${e.a.tropa.nombre}</span> <i>contra</i> <span>${e.b.tropa.nombre}</span></div>`:''}
      ${repetir?'<p>Vuelve a ver tus órdenes desde cualquier ángulo. Usa el ojo para cambiar de cámara y la mira para ocultar los mandos.</p>':duelo?`
      <p>${cfg.mision}</p>
      <ol><li>Tu soldado lleva <b>azul</b>. Avanza solo hasta tener al rival a su alcance.</li>
      <li><b>Parar · A</b> levanta el escudo un instante. Espera al aviso rojo. El primer movimiento puede ser una finta.</li>
      <li><b>Atacar · E</b> devuelve el golpe. Si paras a tiempo, el rival queda expuesto.</li></ol>`:!guia?`
      <p>${cfg.mision} También ganas si el enemigo huye.</p>
      <ol><li>Los tuyos llevan escudos azules. <b>Empujar</b> gana terreno. <b>Resistir</b> recupera aliento.</li>
      <li>Refuerza el sector que parpadea cuando carguen.</li>
      <li><b>${hab.nombre} · ${hab.dura} s.</b> ${hab.texto}</li></ol>`:e.noche?`
      <p>Los de azul son tuyos. Protege los <b>doce carros</b> durante un minuto.</p>
      <ol><li>Cuando avisen de <b>flechas</b>, toca el sector indicado y mantén <b>Resistir</b>.</li>
      <li>Tras el impacto, <b>Empujar</b> aprovecha la ventaja. Vuelve a resistir para recuperar aliento.</li>
      <li><b>${hab.nombre} · ${hab.dura} s.</b> ${hab.texto}</li></ol>`:`
      <p>Tu línea lleva capas azules. Resiste <b>${e.total} segundos</b> sin que los saqueadores lleguen al camino.</p>
      <ul><li><b>Refuerza el sector</b> que parpadea antes de cada carga.</li><li><b>Empuja</b> durante el choque. Vuelve a <b>Resistir</b> para recuperar aliento.</li><li><b>Falange</b> cierra los escudos durante 14 s. ${e.reserva?'Usa el relevo una vez cuando te falte aliento.':'La retirada salva los carros que ya han pasado.'}</li></ul>`}
      <small>Arrastra para girar · Toca el ojo para cambiar de vista</small>
      <button class="principal" data-orden="seguir" disabled>Preparando tropas…</button>
      ${s.noche&&!repetir?'<button class="principal secundario preparar" data-a="preparar">Elegir batalla y tropas</button>':''}
      ${repetir?'<button class="salir" data-orden="salir">Volver al resultado</button>':'<button class="salir" data-orden="menu">Menú de Atenas</button>'}
    </section></div>`;
  const q=id=>root.querySelector('#'+id),ctrl=k=>root.querySelector('[data-orden="'+k+'"]');
  const progreso=root.querySelector('.progreso');
  progreso.innerHTML='<i></i>'.repeat(12);
  const franjas=[...progreso.children],capa=q('pausa-capa');
  function capaVisible(si){
    pausa=si;capa.hidden=!si;
    if(si&&renderer){ctrl('seguir').disabled=false;ctrl('seguir').textContent=repetir?'Ver la repetición':e.paso?'Reanudar batalla':guia?'Comenzar la escolta':'Comenzar batalla';}
    if(si)guardar();
    ultimo=performance.now();refrescar=true;
  }
  function cerrar(){
    cerrado=true;cancelAnimationFrame(raf);abort.abort();renderer?.cerrar();root.replaceChildren();
  }
  function salir(){
    if(!e.final||cerrado)return;
    const r=e.final;cerrar();terminar(r);
  }
  function retirada(){
    capaVisible(true);
    const d=document.getElementById('dialogo');
    d.innerHTML=`<div class="rubrica">Retirada</div><h2>¿Abandonar el paso?</h2><p>${guia?`Conservarás ${e.carros} de los 12 carros. Los demás se perderán.`:'La retirada concede la victoria al rival.'}</p><button class="principal" id="retirar">Ordenar la retirada</button><button class="principal secundario" id="quedar">Seguir defendiendo</button>`;
    d.querySelector('#retirar').onclick=()=>{d.close();e.mandar('retirada');salir();};
    d.querySelector('#quedar').onclick=()=>{d.close();capaVisible(false);};d.showModal();
  }
  function accion(k){
    if(cerrado)return;
    if(k==='salir'&&repetir){cerrar();terminar();return;}
    if(k==='menu'){menu();return;}
    if(k==='audio'){sonido.alternar();ctrl('audio').innerHTML=ico(sonido.activo()?'sonido':'mudo');return;}
    if(!renderer)return;
    if(k==='pausa'||k==='seguir'){capaVisible(!pausa);return;}
    if(pausa)return;
    if(k==='limpio'){
      const oculto=root.classList.toggle('limpio');
      ctrl(k).setAttribute('aria-label',oculto?'Mostrar mandos':'Ocultar mandos');
      ctrl(k).title=ctrl(k).getAttribute('aria-label')+' (H)';return;
    }
    if(k==='vista'){
      vista=(vista+1)%camaras.length;giro=0;zoom=1;ctrl(k).querySelector('span').textContent=camaras[vista];
      ctrl(k).setAttribute('aria-label','Vista '+camaras[vista]);return;
    }
    if(k==='vel'){velocidad=velocidad===1?2:velocidad===2?.5:1;ctrl(k).textContent='×'+velocidad;return;}
    if(repetir)return;
    if(k==='retirada'){retirada();return;}
    if(e.mandar(k)){sonido.fx(k==='reserva'?'cuerno2':duelo?'paso1':'orden1',duelo?.1:.32);guardar();pintarMandos();}
  }
  function pintarMandos(){
    if(duelo){
      q('num').textContent=e.salud+' %';q('reloj').textContent=Math.ceil(e.total-e.paso/HZ)+' s';
      q('frontera').textContent='Rival · '+e.enemigo+' %';
      franjas.forEach((f,i)=>f.classList.toggle('cruza',i<12*e.salud/100));
      root.querySelector('.aliento i').style.width=e.enemigo+'%';
      q('parte').textContent=e.pista;q('parte').classList.toggle('roja',e.ventana&&!e.yo.escudo.alzado);
      ctrl('golpear').disabled=!e.puedeAtacar;ctrl('parar').disabled=!e.puedeParar;
      ctrl('parar').setAttribute('aria-pressed',String(e.yo.escudo.alzado||e.ventana&&e.puedeParar));
      ctrl('golpear').setAttribute('aria-pressed',String(e.rival.d.fase==='abierto'&&e.puedeAtacar));
      q('hazana').hidden=true;
      return;
    }
    q('num').textContent=guia?e.carros+'/12':Math.floor(e.objetivo)+'/'+cfg.meta+' '+unidad;q('reloj').textContent=Math.ceil(e.total-e.paso/HZ)+' s';
    franjas.forEach((f,i)=>f.classList.toggle('cruza',i<(guia?e.carros:Math.floor(e.objetivo/cfg.meta*12))));
    q('frontera').textContent=guia?Math.max(0,LIMITE-e.a.z).toFixed(1)+' m de margen':
      e.b.postura!=='normal'?'Rival · '+e.b.habilidad.nombre:'Aliento '+Math.round(e.energia)+' %';
    const barra=root.querySelector('.aliento i');barra.style.width=e.energia+'%';barra.style.background=e.energia<22?'#ed885b':'#7fcdb7';
    q('vigor').title='Aliento '+Math.round(e.energia)+' %. '+(guia?'Retroceder hasta el camino rompe la escolta.':cfg.mision);
    for(const k of Object.keys(alas)){
      ctrl(k).setAttribute('aria-pressed',String(e.ala===k));ctrl(k).classList.toggle('peligro',!!e.aviso&&k===e.sector);
      const desde=k==='izq'?0:k==='der'?5:3,hasta=k==='izq'?3:k==='der'?8:5;
      let total=0;
      for(let i=desde;i<hasta;i++)for(const h of e.a.cols[i].ids)if(h.vivo)total+=h.vida;
      const salud=100*total/((hasta-desde)*e.a.filas);
      ctrl(k).querySelector('i').style.width=salud+'%';ctrl(k).title='Fuerza del sector · '+Math.round(salud)+' %';
    }
    for(const k of ['resistir','empujar'])ctrl(k).setAttribute('aria-pressed',String(e.accion===k));
    ctrl('empujar').disabled=e.energia<16&&e.accion!=='empujar';
    const cerrado=e.a.postura!=='normal',resto=cerrado?Math.ceil(hab.dura*e.B.recarga('a')):0;
    ctrl('escudos').setAttribute('aria-pressed',String(cerrado));
    const espera=Math.ceil(-hab.recarga*e.B.recarga('a'));
    ctrl('escudos').disabled=cerrado||espera>0;
    ctrl('escudos').querySelector('span').textContent=cerrado?hab.nombre+' '+resto:espera?'Espera '+espera:hab.nombre;
    if(ctrl('reserva')){ctrl('reserva').disabled=!e.reserva;ctrl('reserva').querySelector('span').textContent=e.reserva?'Relevar':e.frescos?'+'+Math.ceil(e.frescos)+' s':'Relevados';}
    const objetivo=cfg.modo==='estandarte'&&e.a.z<=e.metaZ?'¡En tu poder! Mantén la línea':
      'Faltan '+Math.max(0,e.a.z-e.metaZ).toFixed(1)+' m para la línea';
    const m=e.aviso?e.aviso+' · '+alas[e.sector]:e.energia<40?'Recupera aliento · Resistir':!guia?objetivo:e.a.z>3?'¡Protege los carros! Empuja':e.paso<3*HZ?'Defiende el camino':'Siguiente carro en '+Math.ceil((e.carros+1)*e.total/12-e.paso/HZ)+' s';
    const expuesto=e.flechas&&(e.ala!==e.sector||e.accion==='empujar'&&!(cerrado&&hab.cubre));
    q('parte').textContent=e.flechas?(expuesto?'¡Cubre! ':'Cubierto · ')+alas[e.sector]+' · '+e.aviso:e.replica&&e.accion==='resistir'?'¡Empuja! · '+Math.ceil(e.replica/HZ)+' s de ventaja':m;
    q('parte').classList.toggle('roja',expuesto||!!e.aviso&&e.sector!==e.ala);
    q('hazana').hidden=e.paso>=hastaAviso;
  }
  let anteriorGolpe=-1,ambiente=0,hastaAviso=0,vuelo=-1;
  function loop(ms){
    if(cerrado)return;
    const real=Math.max(0,(ms-ultimo)/1000);ultimo=ms;
    const dt=Math.min(.25,real),ev=[];
    if(!pausa){
      acum+=dt*velocidad;
      const antes=e.carros,alarma=e.aviso;
      while(acum>=1/HZ&&!e.final){ev.push(...e.avanza());acum-=1/HZ;}
      if(e.flechas&&e.tramo>=3.3&&vuelo!==e.oleada){sonido.fx('vuelo1',.5);vuelo=e.oleada;}
      const salva=ev.find(x=>x.tipo==='salva');
      if(salva){
        sonido.fx(salva.cubierta?'escudo1':'hierro3',.64);
        hastaAviso=e.paso+Math.round(HZ*1.65);
        q('hazana').textContent=salva.cubierta?'Descarga detenida':'Seis heridos';
        q('hazana').classList.toggle('herida',!salva.cubierta);
      }
      if(!repetir&&(antes!==e.carros||(!guia&&Math.floor(manual/(5*HZ))!==Math.floor(e.paso/(5*HZ)))))guardar();
      if(!alarma&&e.aviso)sonido.fx('cuerno1',.47);
      if(!duelo&&e.B.t>=ambiente){sonido.fx(ambiente?'masa1':'paso1',.17);ambiente=e.B.t+6;}
      if(e.B.t-anteriorGolpe>.32){
        const g=ev.find(x=>x.tipo==='golpe');
        if(g){
          const roza=g.res==='aire'||g.res==='falla';
          const ruido=g.res==='parada'||g.res==='bloqueo'?'escudo':'hierro';
          sonido.fx(roza?'vuelo1':ruido+(1+e.paso%3),roza?.14:duelo?.6:.2);
          anteriorGolpe=e.B.t;
        }
      }
      if(e.final){salir();return;}
      if(ev.length||real>.07||e.paso!==manual){pintarMandos();manual=e.paso;}
    }
    if(!pausa||refrescar){
      try{renderer.pintar(vista,giro,zoom,dt,ev);}
      catch(error){console.warn('Vista táctica de reserva',error);respaldo();return;}
      refrescar=false;
    }
    raf=requestAnimationFrame(loop);
  }
  function respaldo(){
    if(cerrado)return;
    cancelAnimationFrame(raf);
    renderer?.cerrar();
    const c=document.createElement('canvas');c.id='frente';q('frente').replaceWith(c);
    renderer=tactica(c,e);ctrl('vista').hidden=true;capaVisible(true);
    aviso('Vista táctica activa. Las reglas del combate se mantienen.');raf=requestAnimationFrame(loop);
  }
  root.addEventListener('click',ev=>{const b=ev.target.closest('[data-orden]');if(b&&!b.disabled)accion(b.dataset.orden);},opc);
  const teclas={a:'resistir',e:'empujar',f:'escudos',r:'reserva',c:'vista',h:'limpio','1':'izq','2':'centro','3':'der',' ':'pausa',escape:'pausa'};
  window.addEventListener('keydown',ev=>{
    if(document.getElementById('dialogo').open||ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey)return;
    const key=ev.key.toLowerCase(),k=duelo&&key==='a'?'parar':duelo&&key==='e'?'golpear':teclas[key];if(k){ev.preventDefault();accion(k);}
  },opc);
  const c=q('frente');let origen=null;
  c.addEventListener('webglcontextlost',()=>{if(!cerrado&&c===q('frente'))respaldo();},opc);
  c.addEventListener('pointerdown',ev=>{c.setPointerCapture(ev.pointerId);origen=[ev.clientX,ev.clientY,giro,zoom];},opc);
  c.addEventListener('pointermove',ev=>{
    if(!origen||!c.hasPointerCapture(ev.pointerId))return;
    giro=origen[2]+(ev.clientX-origen[0])*.008;zoom=Math.max(.65,Math.min(1.48,origen[3]+(ev.clientY-origen[1])*.003));
  },opc);
  c.addEventListener('wheel',ev=>{ev.preventDefault();zoom=Math.max(.65,Math.min(1.48,zoom+ev.deltaY*.001));},{...opc,passive:false});
  window.addEventListener('resize',()=>{refrescar=true;},opc);
  pintarMandos();
  import('./campo.js').then(m=>m.vista3D(c,e)).then(v=>{
    if(cerrado||c!==q('frente')){v.cerrar();return;}
    renderer=v;capaVisible(true);raf=requestAnimationFrame(loop);
  }).catch(err=>{if(!cerrado&&c===q('frente')){console.warn('No se pudo cargar el campo 3D',err);respaldo();}});
  return {cerrar,pausar:()=>capaVisible(true)};
}

// Dibujo alternativo para equipos sin WebGL 2. Usa el mismo combate.
function tactica(c,e){
  const g=c.getContext('2d');
  return {cerrar(){},pintar(){
    const w=c.width=c.clientWidth,h=c.height=c.clientHeight,k=e.cfg.duelo?Math.min(w/6,h/11):Math.min(w/14,h/32);
    g.fillStyle='#75623d';g.fillRect(0,0,w,h);g.translate(w/2,h*.44);g.scale(k,k);
    if(e.cfg.duelo){g.rotate(Math.PI/2);g.translate(-(e.yo.x+e.rival.x)/2,-(e.yo.z+e.rival.z)/2);}
    g.fillStyle='#c39862';g.fillRect(-18,6,36,2);
    if(e.metaZ!=null){g.fillStyle='#ffdc73';g.fillRect(-6,e.metaZ,12,.12);}
    else if(e.cfg.convoy)for(let i=0;i<4;i++){g.fillStyle='#623a1e';g.fillRect((e.B.t/e.total*12%4-i)*4-2,6.42,1.8,1.17);}
    for(const v of e.B.hombres){
      if(!v.vivo)continue;
      g.save();g.translate(v.x,v.z);g.rotate(v.yaw);
      g.fillStyle=v.bando==='a'?'#164175':'#9d3626';g.strokeStyle='#ffda8a';g.lineWidth=.065;
      g.beginPath();g.arc(0,0,.4,0,Math.PI*2);g.fill();g.stroke();
      if(v.escudo.alzado){g.beginPath();g.arc(0,0,.53,Math.PI*1.14,Math.PI*1.86);g.stroke();}
      g.beginPath();g.moveTo(.27,0);g.lineTo(.27,v.d.fase==='golpe'?-v.tropa.alcance:-v.tropa.alcance*.52);g.stroke();g.restore();
    }
  }};
}
