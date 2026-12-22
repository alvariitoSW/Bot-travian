/* La distancia se mide desde los pies del atacante. Se interpola la primera
   llegada de la hoja durante la extensión, nunca la retirada del arma. */
import {TRAYECTORIAS} from './trayectorias.js';
export function contacto(modelo,gesto,distancia){
  const z=TRAYECTORIAS[modelo][gesto];
  let max=10;
  for(let i=11;i<=18;i++){
    if(z[i]>z[max])max=i;
    if(z[i]>=distancia&&z[i]>z[i-1])
      return (i-1+Math.max(0,(distancia-z[i-1])/(z[i]-z[i-1])))/30;
  }
  return max/30;
}
export function ataque(h,n=h.golpes){
  const golpes=h.tropa.golpes;
  return golpes[(n+Math.floor(h.semilla*113))%golpes.length];
}
