// Botón de voz universal y nota hablada de 30 s sobre el vídeo para HERACLEA.
// Orden de respaldo: 1) dictado nativo de Claude (window.claude.use('dictation')) · 2) SpeechRecognition es-ES · 3) grabación de audio de 30 s (MediaRecorder) · 4) aviso limpio sin romper la hoja.

const OY={de:new WeakSet(),c:new WeakMap(),p:new Set(),f:new Set(),s:new Set()};
/** segundos → "0:04" */
export function fmtSeg(s){
 const n=Math.max(0,Math.floor(Number(s)||0));
 return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
}

/** junta las frases dictadas con sus marcas de segundo del vídeo (sin duplicar si no hay vídeo) */
export function formateaNotaVoz({texto='',marcas=[],segundoInicio=null,segundoFin=null}={}){
 const limpio=String(texto||'').trim();
 const listas=(Array.isArray(marcas)?marcas:[])
  .filter(m=>m&&String(m.texto||'').trim())
  .map(m=>({seg:Number.isFinite(m.seg)?Math.max(0,m.seg):null,texto:String(m.texto).trim()}));
 if(listas.length){
  return listas.map(m=>m.seg===null?m.texto:`[${fmtSeg(m.seg)}] ${m.texto}`).join(' ').trim();
 }
 if(!limpio)return '';
 if(Number.isFinite(segundoInicio)&&Number.isFinite(segundoFin)&&Math.abs(segundoFin-segundoInicio)>=1){
  return `[${fmtSeg(segundoInicio)}–${fmtSeg(segundoFin)}] ${limpio}`;
 }
 if(Number.isFinite(segundoInicio))return `[${fmtSeg(segundoInicio)}] ${limpio}`;
 return limpio;
}

/** elige qué modo de voz existe en este navegador (función pura para pruebas) */
export function detectaModoVoz(env=globalThis){
 if(env?.claudeDictation)return 'claude';
 if(env?.SpeechRecognition||env?.webkitSpeechRecognition)return 'speech';
 if(env?.MediaRecorder&&env?.navigator?.mediaDevices?.getUserMedia)return 'audio';
 return 'ninguno';
}

/** saca un fotograma ligero (máx. 560 px) de un <video> o <canvas>, igual que mesa.js */
export function capturaCuadro(fuente){
 if(!fuente)return null;
 const w=fuente.videoWidth||fuente.width||0,h=fuente.videoHeight||fuente.height||0;
 if(!w||!h)return null;
 try{
  const k=Math.min(1,560/w),c=document.createElement('canvas');
  c.width=Math.round(w*k);c.height=Math.round(h*k);
  c.getContext('2d').drawImage(fuente,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.68);
 }catch{return null}
}

/**
 * Conecta un botón de voz con límite de 30 s y marcas de tiempo de vídeo.
 * - boton: botón principal («Hablar» / «Grabar 30 s»)
 * - campo: textarea donde se vuelca el texto
 * - indicador: elemento opcional donde sale "0:12 / 0:30 · Escuchando…"
 * - getVideo: () => HTMLVideoElement | null (el vídeo que se está viendo)
 * - getCanvas: () => HTMLCanvasElement | null (respaldo visual)
 * - maxSeg: tope de grabación en segundos (por defecto 30)
 * - alCambio: () => void (para refrescar altura/sugerencias del campo)
 * - alTerminar: (resultado) => void
 * - alAviso: (texto) => void
 */
export function conectaVoz({
 boton,campo,indicador=null,getVideo=()=>null,getCanvas=()=>null,
 maxSeg=30,alCambio=()=>{},alTerminar=()=>{},alAviso=()=>{},
 usaClaude=null,alEstado=()=>{},env=globalThis
}={}){
 const W=env||globalThis;
 const tope=Math.max(5,Math.min(60,Number(maxSeg)||30));
 let modo='ninguno',claudeD=null,rec=null,mr=null,stream=null,chunks=[],limpiaOy=()=>{};
 let activo=false,t0=0,tick=0,base='',parcial='',marcas=[],sIni=null,fotoIni=null,audioUrl=null;

 const videoActual=()=>{const v=getVideo?.();return v&&v.readyState>=2?v:null};
 const segVideo=()=>{const v=videoActual();return v?Math.round(v.currentTime*10)/10:null};

 const pintaEstado=(txt='')=>{
  if(!indicador)return;
  indicador.textContent=txt;
  indicador.hidden=!txt;
 };

 const ponBoton=(oye)=>{
  activo=oye;alEstado(oye,`Parar · 0:00`);
  if(!boton)return;
  boton.setAttribute?.('aria-pressed',String(oye));
  boton.classList?.toggle('voz-on',oye);
  boton.textContent=oye?`Parar · 0:00/${fmtSeg(tope)}`:(modo==='audio'?'Grabar 30 s':'Hablar 30 s');
 };

 const limpiaTemporizador=()=>{if(tick){clearInterval(tick);tick=0}};

 const liberaAudio=()=>{
  if(stream){for(const tr of stream.getTracks())tr.stop();stream=null}
  mr=null;
 };

 const armaTexto=(extra='')=>{
  const previo=base.trim();
  const bloque=formateaNotaVoz({marcas})+(extra.trim()?(marcas.length?' ':'')+extra.trim():'');
  return bloque?(previo?`${previo} ${bloque}`:bloque):previo;
 };

 const cierra=(audioBlob=null)=>{
  if(!activo&&!audioBlob)return;
  limpiaTemporizador();
  const dur=Math.min(tope,Math.max(0,(Date.now()-t0)/1000));
  const sFin=segVideo();
  if(parcial.trim()){
   marcas.push({seg:sFin,texto:parcial.trim()});
   parcial='';
  }
  const finalTxt=armaTexto('');
  if(campo&&finalTxt){campo.value=finalTxt;alCambio()}
  const fotoFin=capturaCuadro(videoActual()||getCanvas?.());
  if(audioUrl){try{W.URL?.revokeObjectURL?.(audioUrl)}catch{}audioUrl=null}
  if(audioBlob&&W.URL?.createObjectURL)audioUrl=W.URL.createObjectURL(audioBlob);
  ponBoton(false);
  pintaEstado(audioBlob?`Nota de voz guardada (${fmtSeg(dur)}).`:marcas.length?`Dictado listo (${fmtSeg(dur)}).`:'');
  alTerminar({
   modo,texto:finalTxt,marcas:[...marcas],duracion:Math.round(dur*10)/10,
   segundoInicio:sIni,segundoFin:sFin,foto:fotoFin||fotoIni,
   audioBlob,audioUrl
  });
 };

 const arrancaReloj=()=>{
  t0=Date.now();
  limpiaTemporizador();
  tick=setInterval(()=>{
   const trans=(Date.now()-t0)/1000;
   const sv=segVideo();
   alEstado(true,`Parar · ${fmtSeg(trans)}`);
   if(boton)boton.textContent=`Parar · ${fmtSeg(trans)}/${fmtSeg(tope)}`;
   pintaEstado(sv!==null?`Grabando sobre el vídeo (${fmtSeg(sv)}) · ${fmtSeg(trans)} / ${fmtSeg(tope)}`:`Escuchando… ${fmtSeg(trans)} / ${fmtSeg(tope)}`);
   if(trans>=tope)para();
  },250);
 };

 async function prepara(){
  const k=W.claude||usaClaude;
  if(k){
   if(!OY.c.has(k)){
    const p=(usaClaude?usaClaude('dictation'):W.claude?.use?.('dictation'));
    OY.c.set(k,Promise.resolve(p).catch(()=>null));
   }
   claudeD=await OY.c.get(k);
  }
  modo=detectaModoVoz({
   claudeDictation:claudeD,
   SpeechRecognition:W.SpeechRecognition,
   webkitSpeechRecognition:W.webkitSpeechRecognition,
   MediaRecorder:W.MediaRecorder,
   navigator:W.navigator
  });
  if(boton){
   boton.hidden=false;
   boton.textContent=modo==='audio'?'Grabar 30 s':'Hablar 30 s';
   boton.title=modo==='ninguno'?'Dictado no disponible en este navegador':'Habla hasta 30 segundos mirando el barco';
  }
  limpiaOy();
  let onP=null,onF=null,onS=null;
  if(claudeD){
   /* hay un solo dictado y varios cuadros donde hablar: se apunta una vez y se reparte; escucha el que esté activo */
   if(!OY.de.has(claudeD)){OY.de.add(claudeD);claudeD.onPartial(e=>OY.p.forEach(f=>f(e)));claudeD.onFinal(e=>OY.f.forEach(f=>f(e)));claudeD.onState(e=>OY.s.forEach(f=>f(e)))}
   onP=({text})=>{
    if(!activo)return;
    parcial=String(text||'');
    if(campo){campo.value=armaTexto(parcial);alCambio()}
   };
   onF=({text})=>{
    if(!activo)return;
    const t=String(text||'').trim();
    parcial='';
    if(t)marcas.push({seg:segVideo(),texto:t});
    if(campo){campo.value=armaTexto('');alCambio()}
   };
   onS=({state})=>{
    if(state!=='listening'&&activo)cierra(null);
   };
   OY.p.add(onP);OY.f.add(onF);OY.s.add(onS);
   limpiaOy=()=>{OY.p.delete(onP);OY.f.delete(onF);OY.s.delete(onS)};
  }
  return modo;
 }

 async function empieza(){
  if(activo)return;
  if(modo==='ninguno')await prepara();
  if(modo==='ninguno'){
   alAviso('Este navegador no deja usar el micrófono aquí. Usa el dictado del teclado del móvil o escribe abajo.');
   return;
  }
  base=(campo?.value||'').trim();
  parcial='';marcas=[];
  sIni=segVideo();
  fotoIni=capturaCuadro(videoActual()||getCanvas?.());
  // si había vídeo pausado, sigue rodando para que puedas comentar encima
  const v=videoActual();if(v&&v.paused)v.play?.().catch(()=>{});

  if(modo==='claude'&&claudeD){
   try{
    ponBoton(true);arrancaReloj();
    await claudeD.start();
   }catch(e){
    limpiaTemporizador();ponBoton(false);pintaEstado('');
    alAviso('No se ha podido abrir el micrófono de Claude. Prueba con el teclado del móvil.');
   }
   return;
  }

  if(modo==='speech'){
   const SR=W.SpeechRecognition||W.webkitSpeechRecognition;
   try{
    rec=new SR();
    rec.lang='es-ES';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
    rec.onresult=ev=>{
     let tmp='';
     for(let i=ev.resultIndex;i<ev.results.length;i++){
      const tr=String(ev.results[i][0]?.transcript||'').trim();
      if(ev.results[i].isFinal){
       if(tr)marcas.push({seg:segVideo(),texto:tr});
      }else tmp+=tr+' ';
     }
     parcial=tmp.trim();
     if(campo){campo.value=armaTexto(parcial);alCambio()}
    };
    rec.onerror=ev=>{
     const cod=ev?.error||'';
     if(cod==='not-allowed'||cod==='service-not-allowed'){
      limpiaTemporizador();ponBoton(false);pintaEstado('');
      alAviso('Permiso de micrófono denegado. Actívalo en el navegador o usa el dictado del teclado.');
     }
    };
    rec.onend=()=>{if(activo)cierra(null)};
    ponBoton(true);arrancaReloj();
    rec.start();
   }catch{
    limpiaTemporizador();ponBoton(false);pintaEstado('');
    alAviso('No se ha podido iniciar el dictado aquí. Usa el dictado del teclado.');
   }
   return;
  }

  if(modo==='audio'){
   try{
    stream=await W.navigator.mediaDevices.getUserMedia({audio:true});
    chunks=[];
    const MR=W.MediaRecorder;
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>MR.isTypeSupported?.(m))||'';
    mr=mime?new MR(stream,{mimeType:mime}):new MR(stream);
    mr.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    mr.onstop=()=>{
     const blob=new Blob(chunks,{type:mr?.mimeType||'audio/webm'});
     liberaAudio();
     cierra(blob);
    };
    ponBoton(true);arrancaReloj();
    mr.start(500);
   }catch{
    liberaAudio();limpiaTemporizador();ponBoton(false);pintaEstado('');
    alAviso('No se ha podido grabar audio. Revisa el permiso del micrófono.');
   }
  }
 }

 function para(){
  if(!activo)return;
  if(modo==='claude'&&claudeD){try{claudeD.stop()}catch{}cierra(null);return}
  if(modo==='speech'&&rec){try{rec.stop()}catch{}return}
  if(modo==='audio'&&mr&&mr.state!=='inactive'){try{mr.stop()}catch{}return}
  cierra(null);
 }

 if(boton){
  boton.onclick=()=>{if(activo)para();else empieza()};
 }
 if(boton)prepara();

 return{
  empieza,para,prepara,
  get activo(){return activo},
  get modo(){return modo},
  destruye(){if(activo)para();limpiaOy();limpiaTemporizador();liberaAudio();if(audioUrl)URL.revokeObjectURL(audioUrl)}
 };
}
