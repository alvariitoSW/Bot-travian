import {TROPAS} from './tropas.js';
export const HZ=25, LIMITE=5.5;
export const MODOS={
  duelo:{nombre:'A un golpe de gloria',tipo:'Duelo',duracion:40,filas:1,rivales:1,duelo:true,noche:true,
    mision:'Lucha en persona. Derriba al rival o acaba con más vida cuando se agote el tiempo.'},
  noche:{nombre:'La noche de las flechas',tipo:'Escolta',duracion:60,filas:4,rivales:5,convoy:true,noche:true,
    mision:'Protege doce carros de trigo. Cubre cada descarga y contraataca.'},
  ruptura:{nombre:'Romper el cerco',tipo:'Asalto',duracion:48,filas:4,rivales:4,meta:7,
    mision:'Avanza siete metros hasta la línea dorada antes de que se agote el tiempo.'},
  estandarte:{nombre:'El estandarte',tipo:'Dominio',duracion:45,filas:2,rivales:2,meta:15,
    mision:'Acumula quince segundos con tu primera fila más allá de la línea dorada.'}
};
export const lado=i=>i<3?'izq':i>4?'der':'centro';
export function seleccionValida({modo='noche',propios='hoplita',rival='hoplita'}){
  return typeof modo==='string' && Object.hasOwn(MODOS,modo) &&
    [propios,rival].every(k=>typeof k==='string' && Object.hasOwn(TROPAS,k));
}
export function configuracion({modo='noche',propios='hoplita',rival='hoplita'}={}){
  if(!seleccionValida({modo,propios,rival}))throw new RangeError('Despliegue desconocido');
  return {...MODOS[modo],modo,propios,rival,reserva:true};
}
