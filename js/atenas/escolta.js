/* La historia de Atenas configura el mismo motor que las batallas libres. */
import {nueva,balance} from './polis.js';
import {configuracion} from '../batalla/reglas.js';
import {crearEncuentro} from '../batalla/encuentro.js';
export {HZ,LIMITE,lado} from '../batalla/reglas.js';
export function guardiaNocturna(semilla,seleccion={}){
  const {modo,propios,rival}=configuracion(seleccion);
  return {...nueva(semilla),noche:true,modo,propios,rival,fase:'paso',zona:'guardia',guardia:'veteranos',pactos:['demos']};
}
export function escolta(partida,repetir=false){
  const cfg=partida.noche?configuracion(partida):{...configuracion(),...balance(partida),noche:false,modo:'atenas'};
  return crearEncuentro(cfg,partida,repetir);
}
