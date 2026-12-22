// Este módulo se ejecuta dentro del marco autónomo de la batalla.
import {DefaultLoadingManager} from 'aqvila/js/vendor/three.module.min.js';
import {abrirPaso} from 'aqvila/js/atenas/mando.js';
import {audio} from 'aqvila/js/atenas/arte.js';
DefaultLoadingManager.setURLModifier(window.AQ_PORTATIL);
const enlace=parent.operacionPolis;
window.lugar=enlace.lugar;
const copia=structuredClone(enlace.datos),sonido=audio();
sonido.musica('batalla');
if(enlace.sonido)sonido.alternar();
let terminado=false,control;
// Las columnas rotan durante el combate. El identificador de nacimiento
// a:fila:columna sigue apuntando a la misma persona al reanudar.
function revista(){
  const campo=window.campoPolis;
  if(!campo)return copia.revista;
  const plazas=copia.destacamento.ids.map(()=>0);
  for(const h of campo.B.hombres){
    if(h.bando!=='a')continue;
    const [,f,c]=h.id.split(':');
    plazas[8*Number(f)+Number(c)]=!h.vivo?3:h.vida<.5?2:h.vida<.99?1:0;
  }
  // Las salvas descubiertas afectan al convoy sin herir figuras concretas.
  // Una herida leve por salva, solo en una plaza que siga ilesa.
  let salvas=Math.floor(campo.bajasFlechas/6);
  for(let i=plazas.length-1;i>=0&&salvas;i--)if(!plazas[i]){plazas[i]=1;salvas--}
  return plazas;
}
function guardar(){
  if(!terminado)enlace.guardar(copia.turno,structuredClone(copia.ordenes),revista());
}
function terminar(resultado){
  if(terminado)return;
  guardar();terminado=true;
  if(sonido.activo())sonido.alternar();
  if(!resultado)control?.cerrar();
  enlace.regresar(resultado?{...structuredClone(resultado),revista:revista()}:null);
}
function aviso(txt){
  const n=document.querySelector('#aviso');
  n.hidden=false;n.textContent=txt;
  setTimeout(()=>n.hidden=true,3200);
}
try{
  control=abrirPaso(document.querySelector('#campo'),copia,sonido,guardar,terminar,()=>terminar(null),aviso);
  window.addEventListener('pagehide',guardar);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!terminado)control.pausar()});
  const timer=setInterval(()=>{if(!terminado)guardar();else clearInterval(timer)},1200);
  enlace.listo();
  window.focus();
}catch(error){
  console.error(error);
  terminar(null);
}
