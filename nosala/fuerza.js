// Cuánto dibuja cada aparato: con qué empieza según su tarjeta y cómo sube o baja mientras se juega. Solo números: corre también en Node (test/nosala-fuerza.test.mjs).
const {min,max}=Math;
/** móviles que van sobrados: se les da la isla de ordenador desde el principio */
export const RECIO=/Immortalis|Mali-G7[1-9]\d|Mali-G[89]\d\d|Adreno \(TM\) (7[3-9]\d|8\d\d)|Apple (GPU|A1[5-9]|M\d)|Xclipse/i;
/** tarjeta = nombre; movil; nativo = líneas de la pantalla de verdad (más no se ven). Devuelve {calidad, base, techo} */
export function talla(tarjeta,movil,nativo=2000){const r=RECIO.test(tarjeta||'');const t=movil?(r?{calidad:.85,base:720,techo:960}:{calidad:.5,base:540,techo:720}):{calidad:.85,base:720,techo:1080};t.recio=!movil||r;t.techo=max(480,min(t.techo,nativo));t.base=min(t.base,t.techo);return t}
/** el vigilante de la fluidez. mira(m) = segundos por imagen, de media, en la última tanda; dice si ha cambiado algo.
 *  Si va justo: primero menos hierba, después menos puntos. Si va sobrado: primero la hierba, después más puntos. Lo que una vez no aguantó no se vuelve a probar. */
export function fuerza({base,techo,alto=base,det=.7,detx=1}){const F={exige:1/36,suelo:360,/* cada capítulo puede pedir otra cosa: a partir de cuántos segundos por imagen se baja, y hasta cuántas líneas */alto,det,detx,base,techo,mira(m){const a=F.alto,d=F.det;
  if(m>F.exige){bien=flojo=0;const mucho=m>F.exige*1.5;if(F.alto>base)F.techo=F.alto=max(base,F.alto-(mucho?240:120));else if(F.det>.45)F.det=mucho?.4:max(.4,F.det-.2);else if(F.alto>F.suelo)F.alto=max(F.suelo,F.alto-60);if(mucho&&F.alto>F.suelo+60)F.alto=max(F.suelo+60,F.alto-120)}
  // con puntos de más, no se le perdona un tropiezo: vuelve atrás y ahí se queda
  else if(m>1/52&&F.alto>base){bien=0;if(++flojo>1){flojo=0;F.techo=F.alto=max(base,F.alto-90)}}
  else if(m<1/(F.alto<base||F.det<F.detx?50:57)){flojo=0;if(++bien>3){bien=0;if(F.alto<base)F.alto=min(base,F.alto+60);else if(F.det<F.detx)F.det=min(F.detx,F.det+.2);else if(F.alto<F.techo)F.alto=min(F.techo,F.alto+90)}}else bien=0;
  F.det=+F.det.toFixed(2);return F.alto!==a||F.det!==d}};let bien=0,flojo=0;return F}
